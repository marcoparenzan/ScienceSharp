#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Installs the suite's notebook kernel plugins (PySharp, MatSharp, NDSharp) for JupyterSharp from a NuGet source.

.DESCRIPTION
    A JupyterSharp kernel plugin is a folder holding the plugin, everything it depends on and one .deps.json. A NuGet
    package of a plugin holds only the plugin itself, so this script restores it with its dependencies and lays that
    folder out under -Destination\<kernel>.

    JupyterSharp looks for plugins in its own kernels\ folder and in the folders listed in JUPYTERSHARP_KERNEL_PATHS.
    With -Register the installed folders are added to that variable for the current user; without it the script only
    prints them. A folder that already exists is moved aside, never deleted.

.EXAMPLE
    ./Install-Kernels.ps1 -Register
.EXAMPLE
    ./Install-Kernels.ps1 -Kernels pysharp -ExternalNatives -Source https://nuget.marcoparenzan.com/v3/index.json
#>
[CmdletBinding(SupportsShouldProcess)]
param(
    [ValidateSet('pysharp', 'matsharp', 'ndsharp')]
    [string[]]$Kernels = @('pysharp', 'matsharp', 'ndsharp'),
    # A folder feed or a NuGet v3 index that holds the suite's packages. Third-party dependencies come from nuget.org.
    [string]$Source = 'D:\Dev\NuGetLocalFeed',
    [string]$Destination = (Join-Path $env:LOCALAPPDATA 'Programs\JupyterSharp\kernels'),
    # An empty folder here makes the restore ignore the machine's package cache.
    [string]$PackagesFolder,
    # Leaves libtorch and OpenCV out of the PySharp kernel; Install-Natives.ps1 puts them in the NuGet cache.
    [switch]$ExternalNatives,
    [switch]$Register
)
$ErrorActionPreference = 'Stop'

$plugins = @{
    pysharp  = 'PySharp.JupyterSharp.Kernel'
    matsharp = 'MatSharp.JupyterSharp.Kernel'
    ndsharp  = 'NDSharp.JupyterSharp.Kernel'
}
$suitePrefixes = 'NDSharp', 'PlotSharp', 'MatSharp', 'MathemaSharp', 'PySharp', 'JupyterSharp', 'CodeSharp'
$isFolder = Test-Path $Source -PathType Container
if ($isFolder) { $Source = (Resolve-Path $Source).Path }

# NuGet ordering: numeric core first, a release beats any prerelease, numeric prerelease parts compare as numbers.
function Get-VersionKey([string]$version) {
    $core, $pre = $version -split '-', 2
    $nums = ($core -split '\.') | ForEach-Object { '{0:D6}' -f [int]$_ }
    $label = if ($pre) { ($pre -split '[.-]' | ForEach-Object { if ($_ -match '^\d+$') { '{0:D6}' -f [int]$_ } else { $_ } }) -join '.' } else { '~' }
    ($nums -join '.') + '|' + $label
}

function Get-LatestVersion([string]$id) {
    $versions = if ($isFolder) {
        Get-ChildItem $Source -Filter "$id.*.nupkg" -File |
            ForEach-Object { if ($_.Name -match "^$([regex]::Escape($id))\.(\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?)\.nupkg$") { $Matches[1] } }
    }
    else {
        $flat = ((Invoke-RestMethod $Source).resources | Where-Object { $_.'@type' -eq 'PackageBaseAddress/3.0.0' } | Select-Object -First 1).'@id'
        (Invoke-RestMethod "$($flat.TrimEnd('/'))/$($id.ToLower())/index.json").versions
    }
    if (-not $versions) { throw "$id is not in '$Source'." }
    $versions | Sort-Object { Get-VersionKey $_ } | Select-Object -Last 1
}

$work = Join-Path ([IO.Path]::GetTempPath()) "install-kernels-$(Get-Date -Format 'yyyyMMdd-HHmmss')"

# A project that references the given packages at exactly these versions.
function New-Shim([string]$folder, [hashtable]$references) {
    New-Item -ItemType Directory -Force $folder | Out-Null
    # The suite's ids are taken from -Source only, so that a package of the same name elsewhere cannot replace them.
    $patterns = ($suitePrefixes | ForEach-Object { "<package pattern=`"$_`" /><package pattern=`"$_.*`" />" }) -join ''
    Set-Content (Join-Path $folder 'nuget.config') @"
<configuration>
  <packageSources><clear /><add key="suite" value="$Source" /><add key="nuget.org" value="https://api.nuget.org/v3/index.json" /></packageSources>
  <packageSourceMapping><packageSource key="suite">$patterns</packageSource><packageSource key="nuget.org"><package pattern="*" /></packageSource></packageSourceMapping>
</configuration>
"@
    # Directory.Build.* files above the temporary folder must not change the build.
    foreach ($file in 'Directory.Build.props', 'Directory.Build.targets', 'Directory.Packages.props') { Set-Content (Join-Path $folder $file) '<Project />' }
    $items = ($references.Keys | Sort-Object | ForEach-Object { "<PackageReference Include=`"$_`" Version=`"$($references[$_])`" />" }) -join "`n    "
    Set-Content (Join-Path $folder 'shim.csproj') @"
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup><TargetFramework>net11.0</TargetFramework><EnableDynamicLoading>true</EnableDynamicLoading></PropertyGroup>
  <ItemGroup>
    $items
  </ItemGroup>
</Project>
"@
}

# Restores the project and returns the version of every package it resolved.
function Restore-Shim([string]$folder) {
    $arguments = @('restore', (Join-Path $folder 'shim.csproj'), '--nologo', '-v', 'q')
    if ($PackagesFolder) { $arguments += "-p:RestorePackagesPath=$PackagesFolder" }
    & dotnet @arguments | Out-Host
    if ($LASTEXITCODE -ne 0) { throw "Restore failed; the project is in $folder." }
    $resolved = @{}
    $assets = Get-Content (Join-Path $folder 'obj\project.assets.json') -Raw | ConvertFrom-Json -AsHashtable
    foreach ($key in $assets.libraries.Keys) { $name, $v = $key -split '/', 2; $resolved[$name] = $v }
    $resolved
}

# The plugins load into one process, so a package that two of them use must be the same version in both folders.
# Resolve all of them together (also those not being installed now), then pin each folder to that result.
$versions = @{}
foreach ($id in $plugins.Values) { $versions[$id] = Get-LatestVersion $id }
$all = @{}
foreach ($id in $plugins.Values) { $all[$id] = "[$($versions[$id])]" }
New-Shim (Join-Path $work 'all') $all
$common = Restore-Shim (Join-Path $work 'all')

$installed = @()
foreach ($kernel in $Kernels) {
    $id = $plugins[$kernel]
    $version = $versions[$id]
    $target = Join-Path $Destination $kernel
    if (-not $PSCmdlet.ShouldProcess($target, "Install $id $version")) { continue }

    $project = Join-Path $work $kernel
    $references = @{ $id = "[$version]" }
    New-Shim $project $references
    $own = Restore-Shim $project
    foreach ($name in $own.Keys) { if ($common.ContainsKey($name) -and $common[$name] -ne $own[$name]) { $references[$name] = $common[$name] } }
    New-Shim $project $references
    $publish = Join-Path $project 'publish'
    $arguments = @('publish', (Join-Path $project 'shim.csproj'), '-c', 'Release', '-o', $publish, '--nologo', '-v', 'q')
    if ($PackagesFolder) { $arguments += "-p:RestorePackagesPath=$PackagesFolder" }
    & dotnet @arguments
    if ($LASTEXITCODE -ne 0) { throw "Publishing $id failed; the project is in $project." }

    # JupyterSharp loads the one assembly of the folder that has a .deps.json: give the shim's list to the plugin.
    Move-Item (Join-Path $publish 'shim.deps.json') (Join-Path $publish "$id.deps.json") -Force
    Get-ChildItem $publish -Filter 'shim.*' | Remove-Item
    if ($ExternalNatives -and $kernel -eq 'pysharp') {
        Get-ChildItem $publish -Recurse -File -Include 'torch_cpu.*', 'libtorch_cpu.*', 'libtorch_python.*', 'OpenCvSharpExtern*', 'opencv_videoio_ffmpeg*' | Remove-Item
    }

    if (Test-Path $target) {
        # On a machine with the suite's quarantine folder the old copy goes there, otherwise it stays beside the work folder.
        $quarantine = 'D:\Dev\BuildArtifacts\trash'
        $aside = if (Test-Path $quarantine) { Join-Path $quarantine "kernel-$kernel-$(Get-Date -Format 'yyyyMMdd-HHmmss')" } else { Join-Path $work "previous-$kernel" }
        Move-Item $target $aside
        Write-Host "The previous $kernel kernel was moved to $aside"
    }
    New-Item -ItemType Directory -Force $Destination | Out-Null
    Move-Item $publish $target
    $installed += $target
    Write-Host "Installed $id $version in $target" -ForegroundColor Green
}

if (-not $installed) { return }
if ($Register) {
    $current = @([Environment]::GetEnvironmentVariable('JUPYTERSHARP_KERNEL_PATHS', 'User') -split ';' | Where-Object { $_ })
    $all = @($current) + @($installed | Where-Object { $_ -notin $current })
    if ($PSCmdlet.ShouldProcess('JUPYTERSHARP_KERNEL_PATHS (user)', "Set to $($all -join ';')")) {
        [Environment]::SetEnvironmentVariable('JUPYTERSHARP_KERNEL_PATHS', ($all -join ';'), 'User')
        Write-Host 'Registered. Open a new terminal (or restart VS Code) to see the kernels.'
    }
}
else {
    Write-Host "To use them, set JUPYTERSHARP_KERNEL_PATHS to (or add): $($installed -join ';')  (or run again with -Register)"
}
