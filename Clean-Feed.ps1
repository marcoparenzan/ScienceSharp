#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Cleans the local NuGet feed: keeps the latest version of every package and anything that is still needed, and moves the rest away.

.DESCRIPTION
    A package version is KEPT when it is
      - the newest version of its id (NuGet ordering: a release beats a prerelease of the same numbers), or
      - pinned by a project, props file, file-based app (#:package) or notebook (#r "nuget: Id, Version") under -ScienceRoot, or
      - the minimum version of a dependency of a package that is kept (so a restore of a kept package still finds it).
    Every version of an id that matches -ObsoleteIds (the old JupyterNet.* and Numbers.* names) is MOVED.
    Everything else is MOVED.

    Nothing is deleted. Moved files go to <QuarantineRoot>\feed-<timestamp>\ so the clean-up can be undone by moving them back.
    Without -Apply the script only prints the plan.

.EXAMPLE
    ./Clean-Feed.ps1            # plan only
    ./Clean-Feed.ps1 -Apply     # move the files
#>
[CmdletBinding()]
param(
    [string]$Feed = 'D:\Dev\NuGetLocalFeed',
    [string]$ScienceRoot = 'D:\Dev\Science',
    [string]$QuarantineRoot = 'D:\Dev\BuildArtifacts\trash',
    [string[]]$ObsoleteIds = @('JupyterNet.*', 'Numbers.*'),
    [switch]$Apply
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem

function Test-Obsolete([string]$id) { foreach ($p in $ObsoleteIds) { if ($id -like $p) { return $true } }; return $false }

function Get-VersionKey([string]$version) {
    $core, $pre = $version -split '-', 2
    $nums = ($core -split '\.') | ForEach-Object { '{0:D6}' -f [int]$_ }
    while ($nums.Count -lt 4) { $nums += '000000' }
    $label = if ($pre) { ($pre -split '[.-]' | ForEach-Object { if ($_ -match '^\d+$') { '{0:D6}' -f [int]$_ } else { $_ } }) -join '.' } else { '~' }
    ($nums -join '.') + '|' + $label
}

# --- Inventory -------------------------------------------------------------------------------------------------------
$files = Get-ChildItem $Feed -File | Where-Object { $_.Name -match '\.s?nupkg$' }
$items = foreach ($f in $files) {
    if ($f.Name -notmatch '^(?<id>.+?)\.(?<ver>\d+\.\d+\.\d+(?:\.\d+)?(?:-[0-9A-Za-z.-]+)?)\.(?<ext>s?nupkg)$') { Write-Warning "Not a package name, left alone: $($f.Name)"; continue }
    [pscustomobject]@{ Id = $Matches.id; Version = $Matches.ver; File = $f; Key = (Get-VersionKey $Matches.ver); Keep = $false; Why = '' }
}
$byId = $items | Group-Object { $_.Id.ToLowerInvariant() }

# --- Pins ------------------------------------------------------------------------------------------------------------
$pins = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
$sources = Get-ChildItem $ScienceRoot -Recurse -File -Include *.csproj, *.props, *.targets, *.proj, *.cs, *.csx, *.fsx, *.ipynb -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notmatch '\\(node_modules|obj|bin|out|\.git|\.ralfai|imports)\\' }
foreach ($s in $sources) {
    $text = Get-Content $s.FullName -Raw -ErrorAction SilentlyContinue
    if (-not $text) { continue }
    foreach ($m in [regex]::Matches($text, '(?:PackageReference|PackageVersion)[^>]*?Include="(?<id>[^"]+)"[^>]*?Version="(?<v>[^"$]+)"')) { [void]$pins.Add("$($m.Groups['id'].Value)|$($m.Groups['v'].Value)") }
    foreach ($m in [regex]::Matches($text, '#:package\s+(?<id>[A-Za-z0-9_.-]+)@(?<v>[0-9][0-9A-Za-z.\-+]*)')) { [void]$pins.Add("$($m.Groups['id'].Value)|$($m.Groups['v'].Value)") }
    foreach ($m in [regex]::Matches($text, 'nuget:\s*(?<id>[A-Za-z0-9_.-]+),\s*(?<v>[0-9][0-9A-Za-z.\-+]*)')) { [void]$pins.Add("$($m.Groups['id'].Value)|$($m.Groups['v'].Value)") }
}

# --- Decide ----------------------------------------------------------------------------------------------------------
foreach ($g in $byId) {
    if (Test-Obsolete $g.Group[0].Id) { foreach ($i in $g.Group) { $i.Why = 'obsolete name' }; continue }
    $latest = $g.Group | Where-Object { $_.File.Extension -eq '.nupkg' } | Sort-Object Key | Select-Object -Last 1
    if ($latest) { $latest.Keep = $true; $latest.Why = 'latest' }
}
foreach ($i in $items) {
    if (-not $i.Keep -and -not (Test-Obsolete $i.Id) -and $pins.Contains("$($i.Id)|$($i.Version)")) { $i.Keep = $true; $i.Why = 'pinned' }
}
# dependency minimums of kept packages, until nothing new is added
do {
    $added = $false
    foreach ($i in ($items | Where-Object { $_.Keep -and $_.File.Extension -eq '.nupkg' })) {
        $zip = [System.IO.Compression.ZipFile]::OpenRead($i.File.FullName)
        try {
            $entry = $zip.Entries | Where-Object { $_.FullName -like '*.nuspec' } | Select-Object -First 1
            if (-not $entry) { continue }
            $reader = [System.IO.StreamReader]::new($entry.Open()); $xml = [xml]$reader.ReadToEnd(); $reader.Dispose()
        } finally { $zip.Dispose() }
        foreach ($d in $xml.SelectNodes("//*[local-name()='dependency']")) {
            $range = ($d.version -replace '[\[\]\(\)\s]', '') -split ',' | Select-Object -First 1
            if (-not $range) { continue }
            $hit = $items | Where-Object { $_.Id -eq $d.id -and $_.Version -eq $range -and -not $_.Keep -and -not (Test-Obsolete $_.Id) } | Select-Object -First 1
            if ($hit) { $hit.Keep = $true; $hit.Why = "dependency of $($i.Id)"; $added = $true }
        }
    }
} while ($added)

# --- Report ----------------------------------------------------------------------------------------------------------
$keep = @($items | Where-Object Keep)
$move = @($items | Where-Object { -not $_.Keep })
$mb = { param($set) [math]::Round((($set | ForEach-Object { $_.File.Length } | Measure-Object -Sum).Sum) / 1MB, 1) }
Write-Host ("Feed {0}: {1} packages, {2} MB" -f $Feed, $items.Count, (& $mb $items)) -ForegroundColor Cyan
Write-Host ("  keep {0} ({1} MB): {2} latest, {3} pinned, {4} dependencies" -f $keep.Count, (& $mb $keep),
    @($keep | Where-Object Why -eq 'latest').Count, @($keep | Where-Object Why -eq 'pinned').Count, @($keep | Where-Object { $_.Why -like 'dependency*' }).Count)
Write-Host ("  move {0} ({1} MB)" -f $move.Count, (& $mb $move))
Write-Host "Pinned versions kept (not the latest):" -ForegroundColor Cyan
$keep | Where-Object { $_.Why -ne 'latest' } | Sort-Object Id, Key | ForEach-Object { Write-Host ("  {0} {1}  [{2}]" -f $_.Id, $_.Version, $_.Why) }
Write-Host "To move, by id:" -ForegroundColor Cyan
$move | Group-Object Id | Sort-Object Name | ForEach-Object { Write-Host ("  {0,-38} {1} version(s){2}" -f $_.Name, $_.Count, $(if ($_.Group[0].Why -eq 'obsolete name') { '  (obsolete name)' } else { '' })) }

if (-not $Apply) { Write-Host "`nPlan only. Run with -Apply to move the files to $QuarantineRoot." -ForegroundColor Yellow; return }

$target = Join-Path $QuarantineRoot ("feed-" + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Force $target | Out-Null
foreach ($i in $move) { Move-Item $i.File.FullName (Join-Path $target $i.File.Name) }
Write-Host "Moved $($move.Count) files to $target" -ForegroundColor Green
