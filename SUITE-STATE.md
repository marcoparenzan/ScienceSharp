# ScienceSharp — Suite state

How to reproduce the suite. The repositories are linked only by sibling folders under `D:\Dev\Science` (no submodules), so a checkout of one repo needs the others at
the commits below. Generated on 2026-10-30 by reading git; nothing in this file is typed by hand except the gate line.

## Repositories

All work is on the branch `consolidation-2026-10` (nothing is pushed; the base branches are untouched). `dirty` is the number of uncommitted files at generation time.

| Repo | Branch | HEAD | Commits on the base branch | Base | dirty |
| --- | --- | --- | --- | --- | --- |
| JupyterSharp | `consolidation-2026-10` | `d522bb4` Close open point J-12: gate runs no longer change the notebooks | 8 | `master` at `3903e77` | 0 |
| PySharp | `consolidation-2026-10` | `3c9d2d1` Make the Condition notify/wait test independent of print order | 7 | `main` at `76e8d7c` | 0 |
| NDSharp | `consolidation-2026-10` | `b34ea4b` Point the roadmap at the relocated consolidation plan | 7 | `main` at `b14bc1f` | 0 |
| PlotSharp | `consolidation-2026-10` | `b6845aa` Document reproducible SVG ids and IdSeed | 7 | `main` at `dfc7b2b` | 0 |
| MatSharp | `consolidation-2026-10` | `d6a22ce` Add the MIT licence and document installation, the tool and open points | 4 | `main` at `0f3b647` | 0 |
| MathemaSharp | `consolidation-2026-10` | `417635f` Document the reproducible gate output (MA-12) | 8 | `main` at `13341d3` | 0 |
| ScienceSharp | `consolidation-2026-10` | `5fcff08` Pin the PlotSharp template to preview.2 and release extension 0.3.1 | 6 | `main` at `d655936` | 3 |
| Articoli/2026.10 NavierStokes | `consolidation-2026-10` | `60198bd` Add the article, the certification record and open points | 3 | `main` at `0be5966` | 0 |
| Articoli/2026.10 DecimalInDotNet11 | `consolidation-2026-10` | `15ab9a7` Add the article draft, usage notes and prompts | 2 | `main` at `5c75d75` | 0 |

The ScienceSharp row is the commit before the one that adds this file.

## Verification at this state

- **Ecosystem gate:** run from the committed state, 32 steps plus `skip-report`, all exit 0 — report `D:\Dev\BuildArtifacts\ecosystem-validation\20261030-152230`.
  After the run every repo above was clean (0 changed files).
- Each repo's own tests were run on its committed state before the gate (see COMMITS.md section 7).
- Later commits changed only documentation (open points, one usage note) after that gate run.

## Local NuGet feed (`D:\Dev\NuGetLocalFeed`), suite packages

- JupyterSharp.Cli 0.3.1-net11-preview.4
- JupyterSharp.Engine 0.3.1-net11-preview.4
- JupyterSharp.Host 0.3.1-net11-preview.4
- JupyterSharp.Kernels.Abstractions 0.3.1-net11-preview.4
- JupyterSharp.Kernels.CSharp 0.3.1-net11-preview.4
- JupyterSharp.Kernels.FSharp 0.3.1-net11-preview.4
- JupyterSharp.Kernels.PowerFx 0.3.1-net11-preview.4
- JupyterSharp.Kernels.PowerShell 0.3.1-net11-preview.4
- JupyterSharp.Protocol 0.3.1-net11-preview.4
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
# 1. every repo at the commits above (branch consolidation-2026-10)
# 2. the feed holding the packages above
# 3. from MathemaSharp:
dotnet run --file ops/ValidateEcosystem.cs -- --no-images     # about 13 minutes
```
