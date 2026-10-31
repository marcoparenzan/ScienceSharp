<#
.SYNOPSIS
    Regenerates docs/language-common-core/BUILTINS-COMPARISON.md (Appendix A of COMMON-CORE.md) from the running registries.
.DESCRIPTION
    Runs the three listers (MatSharp registry, PySharp dir(), MathemaSharp reflection), writing the name lists to
    D:\Dev\BuildArtifacts\ScienceSharp\builtins-inventory, then Generate-Inventory.js, which writes the appendix.
    Needs the .NET 11 SDK and Node.js. Builds MatSharp, PySharp and MathemaSharp from source (first run takes a few minutes).
.EXAMPLE
    .\Update-BuiltinsInventory.ps1
#>
param(
    [string]$Science = 'D:\Dev\Science',
    [string]$Output = 'D:\Dev\BuildArtifacts\ScienceSharp\builtins-inventory'
)
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
New-Item -ItemType Directory -Force $Output | Out-Null

Push-Location $here
try {
    dotnet run --file ListMatSharp.cs -- $Output (Join-Path $Science 'MatSharp\src\MatSharpLib\Builtins')
    if ($LASTEXITCODE -ne 0) { throw 'ListMatSharp.cs failed' }
    dotnet run --file ListPySharp.cs -- $Output
    if ($LASTEXITCODE -ne 0) { throw 'ListPySharp.cs failed' }
    dotnet run --file ListMathemaSharp.cs -- $Output
    if ($LASTEXITCODE -ne 0) { throw 'ListMathemaSharp.cs failed' }
    node Generate-Inventory.js $Output (Join-Path $Science 'ScienceSharp\docs\language-common-core')
    if ($LASTEXITCODE -ne 0) { throw 'Generate-Inventory.js failed' }
}
finally { Pop-Location }
