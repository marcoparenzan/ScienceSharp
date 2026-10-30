#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Installs the native libraries that PySharp needs for `import torch` and `import cv2`, which are not bundled in the VS Code extension.

.DESCRIPTION
    The libraries come from NuGet packages and are restored into the NuGet package cache (~\.nuget\packages, or NUGET_PACKAGES):

      torch    libtorch-cpu-<rid> and TorchSharp   what TorchSharp loads: it looks for exactly these two packages in the cache
      opencv   OpenCvSharp4.runtime.win            what OpenCvSharp loads through PySharp's resolver (Windows only: NDSharp.Image
                                                   references only this runtime package)

    The versions below must match what the PySharp libraries reference: TorchSharp-cpu 0.107.0 depends on libtorch-cpu 2.10.0, and
    NDSharp.Image 2.5.1 on OpenCvSharp4.runtime.win 4.11.0.20250507. -Check verifies the state without installing and exits 1 when something
    is missing. Restart the notebook kernel (or reload VS Code) after installing.

    Note: the first time `import torch` runs, TorchSharp copies the native files from the cache into a `cpu` folder next to its own
    TorchSharp.dll (inside the extension folder). That is TorchSharp's own mechanism and uses about 250 MB per extension version.

.EXAMPLE
    ./Install-Natives.ps1 -Check
    ./Install-Natives.ps1                      # torch and opencv
    ./Install-Natives.ps1 -Components torch
    ./Install-Natives.ps1 -WhatIf
#>
[CmdletBinding(SupportsShouldProcess)]
param(
    [ValidateSet('torch', 'opencv')]
    [string[]]$Components = @('torch', 'opencv'),
    [string]$Packages = $(if ($env:NUGET_PACKAGES) { $env:NUGET_PACKAGES } else { Join-Path $HOME '.nuget\packages' }),
    [string]$WorkRoot = 'D:\Dev\BuildArtifacts\tmp',
    [switch]$Check
)
$ErrorActionPreference = 'Stop'

$os = if ($IsWindows) { 'win' } elseif ($IsMacOS) { 'osx' } else { 'linux' }
$rid = "$os-" + [System.Runtime.InteropServices.RuntimeInformation]::ProcessArchitecture.ToString().ToLowerInvariant()

function New-Package([string]$id, [string]$version, [string]$markerFilter) {
    [pscustomobject]@{ Id = $id; Version = $version; MarkerFilter = $markerFilter }
}

# Packages per component, each with a file name pattern that proves the package is really there.
# Keep in sync with the PySharp libraries (see .DESCRIPTION).
$table = @{
    torch  = @{
        Supported = @('win-x64', 'linux-x64', 'osx-arm64')
        Packages  = @((New-Package "libtorch-cpu-$rid" '2.10.0' '*torch_cpu.*'), (New-Package 'TorchSharp' '0.107.0' '*LibTorchSharp.*'))
    }
    opencv = @{
        Supported = @('win-x64')
        Packages  = @((New-Package 'OpenCvSharp4.runtime.win' '4.11.0.20250507' 'OpenCvSharpExtern.dll'))
    }
}

# One row per package. Status is installed, missing, or unsupported (not available on this platform).
function Get-State([string]$name) {
    $component = $table[$name]
    foreach ($p in $component.Packages) {
        $status = 'unsupported'
        if ($rid -in $component.Supported) {
            $dir = Join-Path $Packages (Join-Path $p.Id.ToLowerInvariant() $p.Version)
            $found = (Test-Path $dir) -and (Get-ChildItem (Join-Path $dir 'runtimes') -Recurse -File -Filter $p.MarkerFilter -ErrorAction SilentlyContinue | Select-Object -First 1)
            $status = if ($found) { 'installed' } else { 'missing' }
        }
        [pscustomobject]@{ Name = $name; Id = $p.Id; Version = $p.Version; Status = $status }
    }
}

Write-Host "Platform $rid, package cache $Packages" -ForegroundColor Cyan
$states = @($Components | ForEach-Object { Get-State $_ })
foreach ($s in $states) {
    $color = switch ($s.Status) { 'installed' { 'Green' } 'missing' { 'Yellow' } default { 'DarkGray' } }
    Write-Host ("  {0,-7} {1,-28} {2,-18} {3}" -f $s.Name, $s.Id, $s.Version, $s.Status) -ForegroundColor $color
}
if ($states | Where-Object Status -eq 'unsupported') {
    Write-Host "  (unsupported: not available on $rid. OpenCV natives exist only for Windows in this suite, so cv2 will not work here.)" -ForegroundColor DarkGray
}
$missing = @($states | Where-Object Status -eq 'missing')
if ($Check) { if ($missing) { exit 1 } else { return } }
if (-not $missing) { Write-Host 'Nothing to install.' -ForegroundColor Green; return }

# Restore the missing packages with a throw-away project: NuGet downloads them into the package cache.
$references = ($missing | ForEach-Object { "    <PackageReference Include=`"$($_.Id)`" Version=`"$($_.Version)`" />" }) -join "`n"
$project = @"
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup><TargetFramework>net11.0</TargetFramework></PropertyGroup>
  <ItemGroup>
$references
  </ItemGroup>
</Project>
"@
$work = Join-Path $WorkRoot 'natives-restore'
if ($PSCmdlet.ShouldProcess(($missing.Id -join ', '), "dotnet restore into $Packages")) {
    New-Item -ItemType Directory -Force $work | Out-Null
    Set-Content (Join-Path $work 'restore.csproj') $project
    Write-Host ("Restoring {0} (this downloads several hundred MB the first time)..." -f ($missing.Id -join ', ')) -ForegroundColor Cyan
    dotnet restore (Join-Path $work 'restore.csproj') --packages $Packages --verbosity minimal
    if ($LASTEXITCODE -ne 0) { throw "dotnet restore failed (exit $LASTEXITCODE). Check the network and the NuGet sources (dotnet nuget list source)." }

    $after = @($Components | ForEach-Object { Get-State $_ })
    $still = @($after | Where-Object Status -eq 'missing')
    if ($still) { throw "Restored, but these are still not where PySharp looks: $($still.Id -join ', ')." }
    Write-Host 'Installed. Restart the notebook kernel (or reload VS Code) so PySharp picks them up.' -ForegroundColor Green
}
