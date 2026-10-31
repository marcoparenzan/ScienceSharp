<#
.SYNOPSIS
    Appends one line to the permanent record of test runs: D:\Dev\BuildArtifacts\logs\test-runs.log
.DESCRIPTION
    Every test, gate, harness or notebook run is recorded here: when, in which repository, what was run, the command, and the result.
    The log lives in BuildArtifacts (not in a repository); one line per run, tab-separated, so it can be filtered with any text tool.
.EXAMPLE
    ./Log-TestRun.ps1 -Repo MatSharp -What 'unit tests' -Command 'dotnet test src/MatSharpLib.Tests' -Result 'Passed 149/149'
#>
param(
    [Parameter(Mandatory)] [string]$Repo,
    [Parameter(Mandatory)] [string]$What,
    [Parameter(Mandatory)] [string]$Command,
    [Parameter(Mandatory)] [string]$Result,
    [string]$Log = 'D:\Dev\BuildArtifacts\logs\test-runs.log'
)
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force -Path (Split-Path $Log) | Out-Null
if (-not (Test-Path $Log)) { "when`trepo`twhat`tcommand`tresult" | Set-Content -Path $Log -Encoding utf8 }
$line = @((Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Repo, $What, $Command, $Result) -join "`t"
Add-Content -Path $Log -Value ($line -replace "[\r\n]+", ' ') -Encoding utf8
