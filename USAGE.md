# ScienceSharp — Usage

## Installation

### Prerequisites

- **.NET 11 SDK** (the suite is tested on 11.0.100-rc.3). Everything targets `net11.0` only.
- **VS Code** with the `code` command on PATH, for the extensions.
- **Windows x64** is the only tested platform. Linux x64 (Ubuntu, Omarchy: any glibc x86_64 distro) and macOS arm64 are
  built but untested; there is no Intel Mac or 32-bit build.
- On the author's machine the packages come from the local NuGet feed `D:\Dev\NuGetLocalFeed` (a source in NuGet.Config). Elsewhere use
  `https://nuget.marcoparenzan.com/v3/index.json`. Nothing is on nuget.org.

### Notebook kernels (PySharp, MatSharp, NDSharp)

`jupytersharp` ships the C#, F#, PowerShell and Power Fx kernels. The other three are NuGet packages, installed with:

```powershell
./Install-Kernels.ps1 -Register          # all three, into %LOCALAPPDATA%\Programs\JupyterSharp\kernels
jupytersharp kernels                     # in a new terminal
```

`-Kernels pysharp` installs one only; `-Source` takes another folder or a NuGet v3 index; `-ExternalNatives` leaves libtorch and OpenCV out
(see `Install-Natives.ps1`). Without `-Register` the script prints the folders to put in `JUPYTERSHARP_KERNEL_PATHS`. The plugins load into one
process, so run the script again for all of them after a package update: it gives every folder the same version of each shared package.
Checked on Windows only; the PySharp folder is about 1.3 GB with the natives.

### Common-core development branch

The common-core APIs are source-only. Use the sibling source checkouts; exact final
heads and acceptance evidence are in
`D:\Dev\BuildArtifacts\handoff\20261101-133221-authorized-final-consolidation`.
The installed package/tool set is not updated. PySharp cancellation changes are now
reviewed and committed as 9765f45, not an implicit uncommitted prerequisite. The bundle
records source-specific dependencies and remaining work; this is not a clean-machine
package or cross-platform proof.
See [contracts, APIs, evidence and remaining work](docs/language-common-core/README.md).

To repeat the complete source check from MathemaSharp:

```powershell
dotnet run --file ops/ValidateEcosystem.cs -- --no-images
```

This keeps graphical checks active without new review screenshots. Source tests
include 28 dtype byte cases and a real Python transpose round-trip of Mat host storage.

### One command

```powershell
cd D:\Dev\Science\ScienceSharp
./Install-Suite.ps1 -Download -Tools -VsCode
```

| Switch | Does |
| --- | --- |
| `-Download` | Copies the newest version of every package from all nine suite project prefixes into `-Destination` (default `ScienceSharp\packages`). |
| `-Tools` | Installs or updates the seven global tools: `jupytersharp`, `pysharp`, `matsharp`, `ndsharp`, `plotsharp`, `mathema`, `qbs`. |
| `-VsCode` | Installs the suite's VS Code extensions from `.vsix` files. |
| `-Source` | A folder feed (default) or a NuGet v3 index URL. |
| `-WhatIf` | Shows what would be done and changes nothing. |

With no switch it only downloads. Nothing is installed globally unless `-Tools` or `-VsCode` is given.

### What ends up on the machine

| Command | Package | Project |
| --- | --- | --- |
| `jupytersharp` | `JupyterSharp.Cli` | Run `.ipynb` notebooks headless |
| `pysharp` | `PySharp` | Run Python scripts, REPL, install pure-Python packages |
| `matsharp` | `MatSharp` | Run MATLAB/Octave scripts, REPL |
| `ndsharp` | `NDSharp.Cli` | Describe, show and convert CSV tables (JSON, CSV out) |
| `plotsharp` | `PlotSharp.Cli` | Render a CSV to an SVG line or scatter chart |
| `mathema` | `MathemaSharp.Cli` | Statistics, autocorrelation, differences and reference forecasts on a CSV column |
| `qbs` | `QBSharp.Cli` | Run BASIC programs, use the REPL and open the console editor |

The libraries behind the tools are also NuGet packages. The downloaded suite set additionally includes CodeSharp's language contract,
the CodeSharp adapters and FlowSharp packages. Reference one with `dotnet add package <Id> --source D:\Dev\NuGetLocalFeed --prerelease`.

Check the installation:

```powershell
dotnet tool list --global
jupytersharp run "D:\Dev\Science\Articoli\2026.10 NavierStokes\notebooks\NavierStokes.ipynb" --output NavierStokes.out.ipynb
```

### VS Code extensions

| Extension | State |
| --- | --- |
| `marcoparenzan.jupytersharp-notebook` | Built and installed (0.2.3, win32-x64, 43 MB; bundles host `preview.4`, so it runs `#r "nuget:"` notebooks). libtorch and OpenCV are **not** bundled: see "Native libraries" below. Notebook editor and kernels. |
| `marcoparenzan.pysharp` (run file, run selection, REPL, install package, status bar) | Built and installed (0.1.0). No debugger, IntelliSense or editor diagnostics yet. |
| `marcoparenzan.matsharp` (run file, run and show figures, run selection, REPL, status bar) | Built and installed (0.1.0). No debugger, IntelliSense or editor diagnostics yet. |
| `marcoparenzan.sciencesharp` (suite status view, install / update, templates, native libraries, run the gate) | Built and installed (0.3.1), also an extension pack for the three above. `dotnet new` project templates are not built. |

The JupyterSharp extension is a per-platform package (`win32-x64`, `linux-x64`, `darwin-arm64`). Build them with
`JupyterSharp/build/package-extension.ps1 -Runtime <rid>`.

### Native libraries (PySharp `import torch` and `import cv2`)

The big native libraries are not inside the VS Code extension. Install them once; they go into the NuGet cache (`~\.nuget\packages`) and are shared:

```powershell
cd D:\Dev\Science\ScienceSharp
./Install-Natives.ps1 -Check     # what is installed (exit 1 when something is missing)
./Install-Natives.ps1            # torch and opencv: libtorch-cpu-<rid>, TorchSharp, OpenCvSharp4.runtime.win
./Install-Natives.ps1 -Components torch
```

The first run downloads several hundred MB (about 2 minutes here). Restart the notebook kernel afterwards. The VS Code command
**ScienceSharp: Install Native Libraries** runs the same script, and the Suite status view lists the packages under "Native libraries".
If you use `torch` or `cv2` before installing, the cell says so and names this script instead of showing a stack trace.
OpenCV natives exist for Windows only. Details and limits: [OPENPOINTS.md](OPENPOINTS.md) S1, X7.

## Validating the suite

```powershell
cd D:\Dev\Science\MathemaSharp
dotnet run --file ops/ValidateEcosystem.cs -- --no-images
```

32 steps plus `skip-report`, over 10 minutes. Last run: all exit 0 (report `D:\Dev\BuildArtifacts\ecosystem-validation\20261030-125833`).
The gate builds from source and does not need the tools installed.

## Uninstall

```powershell
dotnet tool uninstall --global JupyterSharp.Cli   # also PySharp, MatSharp
code --uninstall-extension marcoparenzan.jupytersharp-notebook
```

## Keeping the machine tidy

Everything generated lives in two places and nowhere else: the local NuGet feed `D:\Dev\NuGetLocalFeed` and the output root
`D:\Dev\BuildArtifacts` (build output per project, gate reports, `logs\`, `tmp\`, and `trash\` for what was moved away).
Two scripts keep them small. Both print a plan first and change nothing without `-Apply`; neither deletes anything except the NuGet-cache copies.

| Script | Does |
| --- | --- |
| `Clean-Feed.ps1` | Keeps the newest version of every package in the feed, every version a project, script or notebook still pins (the notebooks pin `NDSharp*` 2.5.0), and the dependency minimums of the kept packages. Moves the rest, and every `JupyterNet.*` / `Numbers.*` (old names) package, to `BuildArtifacts\trash\feed-<time>`. |
| `Clean-Workspace.ps1` | Keeps the newest 5 timestamped report folders of each gate family (`-Keep N`), moves older ones to `trash`; moves loose logs into `logs\`; moves stray `artifacts\` package folders in the repos to `trash`; removes NuGet-cache copies of suite versions that are no longer in the feed. |

```powershell
cd D:\Dev\Science\ScienceSharp
./Clean-Feed.ps1               # plan
./Clean-Feed.ps1 -Apply
./Clean-Workspace.ps1 -Apply
```

Undo: move the files back from `trash`. When you are sure, delete `BuildArtifacts\trash` yourself.
After a feed clean-up, run the gate (see below) once to prove that every restore still works.
