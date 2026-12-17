# ScienceSharp — Suite state

How to reproduce the suite. The repositories are linked only by sibling folders under `D:\Dev\Science` (no submodules), so a checkout of one repo needs the others at
the commits below. Generated on 2026-10-30 by reading git and GitHub; nothing in this file is typed by hand except the gate line.

## Repositories

The commit-plan work was done on the branch `consolidation-2026-10` and fast-forwarded into the base branch, so each repo is now on `main` (`master` for JupyterSharp).
`dirty` is the number of uncommitted files at generation time; `tag` is the local tag `suite-2026-10-30`.

| Repo | Branch | HEAD | Commits | GitHub | tag | dirty |
| --- | --- | --- | --- | --- | --- | --- |
| JupyterSharp | `master` | `9d2e1a0` Add the project logo from the ScienceSharp logo set | 32 | marcoparenzan/JupyterSharp (**public**), origin at `2c2f8af` | `d522bb4` | 0 |
| PySharp | `main` | `8f47e73` Add the project logo from the ScienceSharp logo set | 123 | marcoparenzan/PySharp (**public**), origin at `09e9b01` | `3c9d2d1` | 0 |
| NDSharp | `main` | `441a446` Add the project logo from the ScienceSharp logo set | 11 | marcoparenzan/NDSharp (**private**), origin at `d0d986a` | `b34ea4b` | 0 |
| PlotSharp | `main` | `df9b7e4` Add the project logo from the ScienceSharp logo set | 11 | marcoparenzan/PlotSharp (**private**), origin at `113deec` | `b6845aa` | 0 |
| MatSharp | `main` | `74ff650` Open point M-12: a standard test suite for MatSharp (Octave's) | 9 | marcoparenzan/MatSharp (**private**), origin at `075b87e` | `d6a22ce` | 0 |
| MathemaSharp | `main` | `de459a6` Open point MA-13: the old logo was removed | 19 | marcoparenzan/MathemaSharp (**private**), origin at `d6d8dc5` | `d1152db` | 0 |
| ScienceSharp | `main` | `605767b` Add the project logo from the ScienceSharp logo set | 13 | no remote | `0ef858f` | 2 |
| Articoli/2026.10 NavierStokes | `main` | `aa2a935` Pin LF line endings in the working tree (eol=lf) | 6 | marcoparenzan/NavierStokes (**private**), origin at `8416212` | `60198bd` | 0 |
| Articoli/2026.10 DecimalInDotNet11 | `main` | `d56b323` Pin LF line endings in the working tree (eol=lf) | 5 | marcoparenzan/DecimalInDotNet11 (**private**), origin at `5c5fc6f` | `15ab9a7` | 0 |

The ScienceSharp row is the commit before the one that adds this file. MathemaSharp's history was rewritten once, before its first push, to remove third-party images
(see COMMITS.md section 8): its commit hashes differ from those in earlier notes.

## Verification at this state

- **Ecosystem gate:** run from LF working trees after the line-ending fixes: 32 steps plus `skip-report`, all exit 0 (33 lines); every repo showed 0 changed files afterwards. Commits made after that run are documentation, logos, and open points only — report `D:\Dev\BuildArtifacts\ecosystem-validation\20261030-162422`.
- Each repo's own tests were run on its committed state before the gate (COMMITS.md section 7); MathemaSharp's were run again after the image removal.

## Local NuGet feed (`D:\Dev\NuGetLocalFeed`), suite packages

- JupyterSharp.Cli 0.3.1-net11-preview.5
- JupyterSharp.Engine 0.3.1-net11-preview.5
- JupyterSharp.Host 0.3.1-net11-preview.5
- JupyterSharp.Kernels.Abstractions 0.3.1-net11-preview.5
- JupyterSharp.Kernels.CSharp 0.3.1-net11-preview.5
- JupyterSharp.Kernels.FSharp 0.3.1-net11-preview.5
- JupyterSharp.Kernels.PowerFx 0.3.1-net11-preview.5
- JupyterSharp.Kernels.PowerShell 0.3.1-net11-preview.5
- JupyterSharp.Protocol 0.3.1-net11-preview.5
- MatSharp 0.1.1-net11-preview.5
- MatSharp.Interpreter 0.1.1-net11-preview.3
- MatSharp.NDSharp 0.1.1-net11-preview.3
- MatSharp.Plot 0.1.1-net11-preview.3
- MathemaSharp.Cli 0.1.0-net11-preview.1
- MathemaSharp.Core 0.2.1-net11-preview.1
- MathemaSharp.LinearAlgebra 0.2.1-net11-preview.1
- MathemaSharp.NDSharp 0.2.1-net11-preview.1
- MathemaSharp.Quantum 0.2.1-net11-preview.1
- MathemaSharp.TimeSeries 0.2.1-net11-preview.1
- NDSharp 2.8.0
- NDSharp 2.8.1-net11-preview.1
- NDSharp.Cli 0.1.0-net11-preview.1
- NDSharp.Frame 2.5.1-net11-preview.1
- NDSharp.Image 2.5.1-net11-preview.1
- NDSharp.Plot 2.6.3-net11-preview.2
- NDSharp.Wavelets 2.5.1-net11-preview.1
- PlotSharp 0.1.1-net11-preview.2
- PlotSharp.Cli 0.1.0-net11-preview.1
- PySharp 2.5.1-net11-preview.4
- PySharp.Cv2 2.5.1-net11-preview.1
- PySharp.Interpreter 2.6.1-net11-preview.1
- PySharp.Interpreter 2.6.1-net11-preview.2
- PySharp.Matplotlib 2.5.1-net11-preview.2
- PySharp.Numpy 2.5.1-net11-preview.1
- PySharp.Pandas 2.5.1-net11-preview.1
- PySharp.Pip 2.5.1-net11-preview.1
- PySharp.Psycopg2 2.5.1-net11-preview.1
- PySharp.Pyodbc 2.5.1-net11-preview.2
- PySharp.Pywt 2.5.1-net11-preview.1
- PySharp.Sqlite3 2.5.1-net11-preview.1
- PySharp.Torch 2.5.1-net11-preview.1

## Reproduce

```powershell
# 1. clone the repositories above into D:\Dev\Science (the private ones need access), each at the commit shown
# 2. provide the feed holding the packages above (nothing is on nuget.org)
# 3. from MathemaSharp:
dotnet run --file ops/ValidateEcosystem.cs -- --no-images     # about 13 minutes
```

## Update 2026-11-14: QBSharp, FlowSharp, CodeSharp, adapters, .NET 11 sweep

Read from git and GitHub on 2026-11-14 (the table above is the 2026-10-30 state and is left as it was; several repos have moved on since, for example NDSharp, PlotSharp and MathemaSharp are now public). `dirty` was 0 for every repo before the two commits that add this section and the gate steps.

| Repo | Branch | HEAD | Commits | GitHub |
| --- | --- | --- | --- | --- |
| JupyterSharp | `main` | `2b8c608` PowerShell kernel: System.Security.Cryptography.Pkcs/Xml 11.0.0, preview.7 | 40 | marcoparenzan/JupyterSharp (**public**) |
| PySharp | `main` | `fe50147` Add PySharp.CodeSharp: CodeSharp language adapter with contract tests | 144 | marcoparenzan/PySharp (**public**) |
| NDSharp | `main` | `4dfe9a2` Delegate 3D projection and painter order to Geometry | 26 | marcoparenzan/NDSharp (**public**) |
| PlotSharp | `main` | `3152134` Tests: use the generic Navier-Stokes article API | 18 | marcoparenzan/PlotSharp (**public**) |
| MatSharp | `main` | `f5c7b3d` Add MatSharp.CodeSharp: CodeSharp language adapter with contract tests | 30 | marcoparenzan/MatSharp (**private**) |
| MathemaSharp | `main` | `1f8ad8d` Central package list: Microsoft.Extensions.Hosting 11.0.0 (+ gate steps, next commit) | 117 | marcoparenzan/MathemaSharp (**public**) |
| ScienceSharp | `main` | `69a907d` Roadmap and open points (+ this section, next commit) | 45 | marcoparenzan/ScienceSharp (**private**) |
| QBSharp | `main` | `8239b8b` Add QBSharp.CodeSharp: CodeSharp language adapter with contract tests | 3 | marcoparenzan/QBSharp (**private**) |
| FlowSharp | `main` | `c9d50f8` FlowSharp: rename from FlowerSharp, .NET 11, QBSharp.Core net11 preview | 1 | marcoparenzan/FlowSharp (**private**) |
| CodeSharp | `main` | `cf025ad` Document what the MatSharp, PySharp and QBSharp adapters showed about the contract | 2 | marcoparenzan/CodeSharp (**private**) |

New packages in the local feed: `CodeSharp 0.1.0-net11-preview.1`; `QBSharp.Core`, `QBSharp.Cli` (tool `qbs`), `QBSharp.CodeSharp` at `0.7.0-net11-preview.2`; `MatSharp.CodeSharp` and `PySharp.CodeSharp` at `0.1.0-net11-preview.1`; `PySharp.Sqlite3 2.5.1-net11-preview.2`, `PySharp.Pyodbc 2.5.1-net11-preview.3`, `JupyterSharp.Kernels.PowerShell 0.3.1-net11-preview.7`. `Install-Suite.ps1` now includes the QBSharp, FlowSharp and CodeSharp prefixes and the `qbs` tool (dry run checked with `-WhatIf`; nothing installed).

Verification: the ecosystem gate (`MathemaSharp/ops/ValidateEcosystem.cs`) has four new steps, `codesharp-test`, `qbsharp-test`, `flowsharp-test` and `matsharp-codesharp-adapter`. Each was run on its own with the gate's arguments and exited 0 (CodeSharp 10, QBSharp 725, FlowSharp 421 in four assemblies, MatSharp adapter 8). **The full gate was not re-run** after adding them; the last full run is still the one of 2026-10-30. The PySharp adapter is covered by the existing `pysharp-trx` step.

## Update 2026-12-08: QBSharp moved into Screen9

QBSharp is no longer developed in `D:/Dev/Science/QBSharp`; it lives in `D:/Dev/2026/MarcoSoft/Screen9` (`src/QBSharp.*`, merged into `main`), on
.NET 11, with a `Math` library on `MathemaSharp.Core`. The gate step `qbsharp-test` points there (not run since the move).
The QBSharp rows above describe the old repository. Tests in Screen9: QBSharp 738 passed, 4 failed (the same four failed before the move).

**2026-12-09:** QBSharp is part of Screen9, not a project of its own: the standalone QBSharp repository was deleted (GitHub `marcoparenzan/QBSharp` and, once VS Code releases it, `D:/Dev/Science/QBSharp`). QBSharp lives only in Screen9. A bundle with its full history (5 commits) is in `D:/Dev/BuildArtifacts/trash/QBSharp-repo-20261209`. The `QBSharp.*` package ids and the `qbs` tool are unchanged.

## Update 2026-12-17: publication, generic FFT, notebook kernels

- Packages are on `https://nuget.marcoparenzan.com/v3/index.json` since 2026-12-13; "nothing is on nuget.org" above still holds.
- `MathemaSharp.Arrays 0.1.0-net11-preview.2` (generic FFT) and `NDSharp 2.8.1-net11-preview.5` (NumPy 2 dtypes).
- JupyterSharp `0.3.1-net11-preview.6` (PowerShell kernel `preview.8`) and the three kernel plugins packed; `Install-Kernels.ps1`.
- FlowSharp moved to the latest adapters; `QBSharp.Core` and `QBSharp.CodeSharp 0.7.0-net11-preview.3` packed from Screen9 (742 QBSharp tests pass).
- Leftovers moved to `D:\Dev\BuildArtifacts\trash\science-cleanup-20261217-004154`: the old `Science\QBSharp` folder and the one-off scripts in `Science\ops`.
- L10: the five tool packages with third-party binaries carry `THIRD-PARTY-NOTICES.md` (`notices/ThirdPartyNotices.targets`).
- Superseded suite versions were removed from both feeds (moved to `D:\Dev\BuildArtifacts\trash\old-packages-20261217`). The libraries that depended on them got a new preview number, so the newest versions depend only on newest versions. `MathemaSharp.NDSharp` (renamed to `NDSharp.Mathema`) left the local feed. One old version stays: `QBSharp.Core 0.7.0-alpha.4.1`, a dependency of `CyberQuest.Engine`.
- Script limits (`AllowHostAccess`, `CallTimeLimit`): in MatSharp and published; PySharp too (a list of allowed modules). See `docs/SCRIPT-LIMITS.md`.
