#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Downloads, installs and registers the whole Science suite (NDSharp, PlotSharp, MatSharp, MathemaSharp,
    PySharp, JupyterSharp, QBSharp, FlowSharp, CodeSharp) from one place.

.DESCRIPTION
    Three independent stages; pick them with switches (default: -Download only, nothing is installed).

      -Download   Copies/downloads the newest version of every suite package into -Destination as .nupkg files.
      -Tools      Installs the suite's command-line tools as global dotnet tools (jupytersharp, pysharp, matsharp, ndsharp, plotsharp, mathema, qbs).
      -VsCode     Installs the suite's VS Code extensions (.vsix): JupyterSharp notebooks, PySharp, MatSharp and the ScienceSharp suite extension. Missing .vsix files are skipped with a warning.

    -Source is either a folder (a local NuGet feed, the default) or a NuGet v3 index URL such as
    https://api.nuget.org/v3/index.json. Nothing in the suite is published to nuget.org yet, so the default is the
    local feed. Use -WhatIf to see what would be installed without changing anything.

.EXAMPLE
    ./Install-Suite.ps1 -Download -Destination D:\Dev\SuitePackages
.EXAMPLE
    ./Install-Suite.ps1 -Tools -VsCode -WhatIf
#>
[CmdletBinding(SupportsShouldProcess)]
param(
    [string]$Source = 'D:\Dev\NuGetLocalFeed',
    [string]$Destination = (Join-Path $PSScriptRoot 'packages'),
    [string[]]$Vsix = @(
        (Join-Path $PSScriptRoot '..\JupyterSharp\vscode-extension\jupytersharp-notebook-win32-x64-0.2.3.vsix'),
        (Join-Path $PSScriptRoot '..\PySharp\vscode-extension\pysharp-0.1.0.vsix'),
        (Join-Path $PSScriptRoot '..\MatSharp\vscode-extension\matsharp-0.1.0.vsix'),
        (Join-Path $PSScriptRoot 'vscode-extension\sciencesharp-0.3.1.vsix')),
    [switch]$Download,
    [switch]$Tools,
    [switch]$VsCode,
    [switch]$IncludePrerelease = $true
)
$ErrorActionPreference = 'Stop'
if (-not ($Download -or $Tools -or $VsCode)) { $Download = $true }

# --- The suite manifest ---------------------------------------------------------------------------------------
# A package belongs to the suite when its id matches one of these prefixes. JupyterNet.* (the old name) is not part of it.
$suitePrefixes = 'NDSharp', 'PlotSharp', 'MatSharp', 'MathemaSharp', 'PySharp', 'JupyterSharp', 'QBSharp', 'FlowSharp', 'CodeSharp'
# Command-line tools: package id -> command.
$suiteTools = [ordered]@{ 'JupyterSharp.Cli' = 'jupytersharp'; 'PySharp' = 'pysharp'; 'MatSharp' = 'matsharp'; 'NDSharp.Cli' = 'ndsharp'; 'PlotSharp.Cli' = 'plotsharp'; 'MathemaSharp.Cli' = 'mathema'; 'QBSharp.Cli' = 'qbs' }

function Test-InSuite([string]$id) { foreach ($p in $suitePrefixes) { if ($id -eq $p -or $id.StartsWith("$p.", 'OrdinalIgnoreCase')) { return $true } }; $false }

# NuGet ordering: numeric core first, a release beats any prerelease, prerelease labels compare part by part.
function Get-VersionKey([string]$version) {
    $core, $pre = $version -split '-', 2
    $nums = ($core -split '\.') | ForEach-Object { '{0:D6}' -f [int]$_ }
    $label = if ($pre) { ($pre -split '[.-]' | ForEach-Object { if ($_ -match '^\d+$') { '{0:D6}' -f [int]$_ } else { $_ } }) -join '.' } else { '~' }
    ($nums -join '.') + '|' + $label
}

function Get-LatestFromFolder([string]$folder) {
    $latest = @{}
    foreach ($file in Get-ChildItem $folder -Filter '*.nupkg' -File) {
        if ($file.Name -notmatch '^(?<id>.+?)\.(?<ver>\d+\.\d+\.\d+(?:\.\d+)?(?:-[0-9A-Za-z.-]+)?)\.nupkg$') { continue }
        $id = $Matches.id; $ver = $Matches.ver
        if (-not (Test-InSuite $id)) { continue }
        if ($ver.Contains('-') -and -not $IncludePrerelease) { continue }
        if (-not $latest.ContainsKey($id) -or (Get-VersionKey $ver) -gt (Get-VersionKey $latest[$id].Version)) {
            $latest[$id] = [pscustomobject]@{ Id = $id; Version = $ver; Path = $file.FullName }
        }
    }
    $latest.Values | Sort-Object Id
}

function Get-LatestFromIndex([string]$indexUrl) {
    # NuGet v3: the index lists PackageBaseAddress (flat container) and SearchQueryService.
    $index = Invoke-RestMethod $indexUrl
    $search = ($index.resources | Where-Object { $_.'@type' -like 'SearchQueryService*' } | Select-Object -First 1).'@id'
    $flat = ($index.resources | Where-Object { $_.'@type' -eq 'PackageBaseAddress/3.0.0' } | Select-Object -First 1).'@id'
    $found = @{}
    foreach ($prefix in $suitePrefixes) {
        $url = "$search`?q=$prefix&take=100&prerelease=$($IncludePrerelease.ToString().ToLower())"
        foreach ($item in (Invoke-RestMethod $url).data) {
            if (Test-InSuite $item.id) { $found[$item.id] = [pscustomobject]@{ Id = $item.id; Version = $item.version; Path = "$flat$($item.id.ToLower())/$($item.version.ToLower())/$($item.id.ToLower()).$($item.version.ToLower()).nupkg" } }
        }
    }
    $found.Values | Sort-Object Id
}

# --- Resolve what the suite is ------------------------------------------------------------------------------------
$isFolder = Test-Path $Source -PathType Container
$packages = @(if ($isFolder) { Get-LatestFromFolder $Source } else { Get-LatestFromIndex $Source })
if (-not $packages) { throw "No suite packages found in '$Source'." }
Write-Host "Suite: $($packages.Count) packages in $Source" -ForegroundColor Cyan
$packages | ForEach-Object { Write-Host ("  {0,-34} {1}" -f $_.Id, $_.Version) }

# --- Stage 1: download ----------------------------------------------------------------------------------------------
if ($Download) {
    if ($PSCmdlet.ShouldProcess($Destination, "Download $($packages.Count) packages")) {
        New-Item -ItemType Directory -Force $Destination | Out-Null
        foreach ($p in $packages) {
            $target = Join-Path $Destination "$($p.Id).$($p.Version).nupkg"
            if (Test-Path $target) { continue }
            if ($isFolder) { Copy-Item $p.Path $target } else { Invoke-WebRequest $p.Path -OutFile $target }
        }
        Write-Host "Downloaded to $Destination" -ForegroundColor Green
    }
}

# --- Stage 2: global tools --------------------------------------------------------------------------------------------
if ($Tools) {
    $feed = if ($Download -and (Test-Path $Destination)) { $Destination } else { $Source }
    foreach ($id in $suiteTools.Keys) {
        $pkg = $packages | Where-Object Id -eq $id
        if (-not $pkg) { Write-Warning "$id is not in the suite source; skipped."; continue }
        if ($PSCmdlet.ShouldProcess($id, "dotnet tool install --global ($($pkg.Version))")) {
            $installed = dotnet tool list --global | Select-String "^$($id.ToLower())\s"
            $verb = if ($installed) { 'update' } else { 'install' }
            dotnet tool $verb --global $id --version $pkg.Version --add-source $feed
        }
    }
}

# --- Stage 3: VS Code extension -----------------------------------------------------------------------------------------
if ($VsCode) {
    $code = (Get-Command code -ErrorAction SilentlyContinue)?.Source ?? "$env:LOCALAPPDATA\Programs\Microsoft VS Code\bin\code.cmd"
    if (-not (Test-Path $code)) { throw 'VS Code CLI ("code") not found on PATH.' }
    foreach ($file in $Vsix) {
        $vsixPath = Resolve-Path $file -ErrorAction SilentlyContinue
        if (-not $vsixPath) { Write-Warning "VSIX not found, skipped: $file (build it with its project's packaging script)"; continue }
        if ($PSCmdlet.ShouldProcess($vsixPath.Path, 'code --install-extension')) {
            & $code --install-extension $vsixPath.Path --force
        }
    }
}
