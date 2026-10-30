#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Tidies the generated output of the Science suite: old reports, loose logs, stray package folders and stale NuGet-cache copies.

.DESCRIPTION
    All generated output of the suite lives under ONE root, -Root (D:\Dev\BuildArtifacts):

      <Root>\<Project>\bin, obj     build output (set by each repo's Directory.Build.props, ArtifactsPath)
      <Root>\ecosystem-validation   one timestamped folder per gate run
      <Root>\migrated-notebooks, security-audit, MathemaSharp\baseline   timestamped runs of the gate's steps
      <Root>\logs                   loose logs and console captures
      <Root>\tmp                    scratch space for scripts
      <Root>\trash                  quarantine: whatever this script or Clean-Feed.ps1 moved away (delete it when you are sure)

    This script, in order:
      1. keeps the newest -Keep timestamped folders of each report family and moves the older ones to trash;
      2. moves loose *.txt / *.log files from the root into logs\;
      3. moves stray package folders inside the repositories (for example NDSharp\artifacts) to trash;
      4. removes copies in the NuGet cache (~\.nuget\packages) of suite packages whose version is no longer in the feed,
         and of the obsolete jupyternet.* / numbers.* packages. The cache is only a copy: packages in the feed or in trash can be restored.

    Without -Apply it only prints what it would do. Nothing is deleted except the NuGet-cache copies in step 4.

.EXAMPLE
    ./Clean-Workspace.ps1          # plan
    ./Clean-Workspace.ps1 -Apply
#>
[CmdletBinding()]
param(
    [string]$Root = 'D:\Dev\BuildArtifacts',
    [string]$Feed = 'D:\Dev\NuGetLocalFeed',
    [string]$ScienceRoot = 'D:\Dev\Science',
    [int]$Keep = 5,
    [switch]$Apply
)
$ErrorActionPreference = 'Stop'
$trash = Join-Path $Root ("trash\workspace-" + (Get-Date -Format 'yyyyMMdd-HHmmss'))
$moves = [System.Collections.Generic.List[object]]::new()
$deletes = [System.Collections.Generic.List[string]]::new()

function Get-Size([string]$path) {
    $sum = (Get-ChildItem $path -Recurse -File -Force -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum
    [math]::Round(($sum ?? 0) / 1MB, 1)
}

# 1. Timestamped report families ---------------------------------------------------------------------------------------
foreach ($family in 'ecosystem-validation', 'migrated-notebooks', 'security-audit', 'MathemaSharp\baseline') {
    $dir = Join-Path $Root $family
    if (-not (Test-Path $dir)) { continue }
    $stamped = Get-ChildItem $dir -Directory | Where-Object Name -match '^\d{8}-\d{6}' | Sort-Object Name
    $old = @($stamped | Select-Object -SkipLast $Keep)
    foreach ($d in $old) { $moves.Add([pscustomobject]@{ Why = "old $family"; From = $d.FullName; To = (Join-Path $trash (Join-Path $family $d.Name)) }) }
    Write-Host ("{0,-28} {1} folders, keeping the newest {2}, moving {3}" -f $family, $stamped.Count, [math]::Min($Keep, $stamped.Count), $old.Count)
}

# 2. Loose logs in the root --------------------------------------------------------------------------------------------
foreach ($f in Get-ChildItem $Root -File -ErrorAction SilentlyContinue | Where-Object { $_.Extension -in '.txt', '.log' }) {
    $moves.Add([pscustomobject]@{ Why = 'loose log'; From = $f.FullName; To = (Join-Path $Root "logs\$($f.Name)") })
}

# 3. Stray package folders in the repositories --------------------------------------------------------------------------
foreach ($d in Get-ChildItem $ScienceRoot -Directory) {
    $stray = Join-Path $d.FullName 'artifacts'
    if ((Test-Path $stray) -and (Get-ChildItem $stray -Filter *.nupkg -File -ErrorAction SilentlyContinue)) {
        $moves.Add([pscustomobject]@{ Why = 'stray package folder'; From = $stray; To = (Join-Path $trash "$($d.Name)-artifacts") })
    }
}

# 4. NuGet cache -----------------------------------------------------------------------------------------------------------
$cache = Join-Path $HOME '.nuget\packages'
$inFeed = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
Get-ChildItem $Feed -Filter *.nupkg -File | ForEach-Object { [void]$inFeed.Add($_.BaseName) }
$suite = '^(pysharp|ndsharp|plotsharp|matsharp|mathemasharp|jupytersharp)(\.|$)'
foreach ($id in Get-ChildItem $cache -Directory -ErrorAction SilentlyContinue) {
    if ($id.Name -match '^(jupyternet|numbers)\.') { $deletes.Add($id.FullName); continue }
    if ($id.Name -notmatch $suite) { continue }
    foreach ($v in Get-ChildItem $id.FullName -Directory) {
        if (-not $inFeed.Contains("$($id.Name).$($v.Name)")) { $deletes.Add($v.FullName) }
    }
}

# Report -------------------------------------------------------------------------------------------------------------------
$moveMb = ($moves | ForEach-Object { Get-Size $_.From } | Measure-Object -Sum).Sum
$delMb = ($deletes | ForEach-Object { Get-Size $_ } | Measure-Object -Sum).Sum
Write-Host ("`nMove to trash/logs: {0} items, {1} MB" -f $moves.Count, [math]::Round($moveMb, 1)) -ForegroundColor Cyan
$moves | Group-Object Why | ForEach-Object { Write-Host ("  {0,-32} {1}" -f $_.Name, $_.Count) }
Write-Host ("Delete from the NuGet cache: {0} folders, {1} MB" -f $deletes.Count, [math]::Round($delMb, 1)) -ForegroundColor Cyan
$deletes | Select-Object -First 25 | ForEach-Object { Write-Host "  $($_.Replace($cache, '~\.nuget\packages'))" }
if ($deletes.Count -gt 25) { Write-Host "  ... and $($deletes.Count - 25) more" }

if (-not $Apply) { Write-Host "`nPlan only. Run with -Apply to do it." -ForegroundColor Yellow; return }

foreach ($m in $moves) {
    New-Item -ItemType Directory -Force (Split-Path $m.To) | Out-Null
    Move-Item $m.From $m.To
}
foreach ($d in $deletes) { Remove-Item $d -Recurse -Force }
Write-Host "Done. Quarantine: $trash" -ForegroundColor Green
