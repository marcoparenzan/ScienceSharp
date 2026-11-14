# ScienceSharp — Architecture

How the suite fits together. Each project's own ARCHITECTURE.md has the internals.

## Common-core source branch

Step 0 adds NDSharp `ArrayView<T>` and optional MatSharp/PySharp host adapters.
Bindings reference sibling NDSharp source until the new API is packaged; MatSharpLib
remains dependency-free. PySharp.Tests alone references the MatSharp bridge for
storage round-trip coverage. Later MathemaSharp branches add 10 scalar function names,
11 scalar and 11 span signatures, 13 mathematical constants/metadata, a checksummed
355-row CODATA source, coherent-SI dimension subset and 13 physical definitions.
F# has a source runner with 624 same-runtime comparison rows; it is not a packaged
language library. Arithmetic builtins and lane kernels have not been migrated.
The PySharp cancellation work was adopted by explicit user authorization, reviewed
against live CPython 3.12.10 and committed as 9765f45; original pending patches and
untracked files are preserved externally. Consolidation gate 20261101-133722 passed
33/33. Final source heads and acceptance rerun are recorded in the authorized-final
reviewer bundle. This remains current-machine source evidence, not a packaged
clean-machine or cross-platform release proof.
See [the exact perimeter and evidence](docs/language-common-core/README.md), including
Mat layout restrictions, wrapper identity and synchronization requirements.

## Layers

```text
 Tools / editors      jupytersharp   pysharp   matsharp   qbs   FlowSharp host   VS Code
                            │           │          │       │          │
 Hosts / languages     JupyterSharp   PySharp   MatSharp  QBSharp ◄── FlowSharp
                            │           └──────────┼───────┘
 Language contract         │                 CodeSharp
                            │
 Array / data layer        └────────────── NDSharp (arrays, Frame, Image, Wavelets, Plot)
                                                  │
 Shared charts                                PlotSharp
                                                  │
 Numerics              MathemaSharp (Core, LinearAlgebra, TimeSeries, Quantum, NDSharp bridge)
```

## Dependencies that exist today

| Consumer | Depends on | How |
| --- | --- | --- |
| NDSharp.Plot | PlotSharp | package/project reference (contours, field sampling, colour bands) |
| PySharp.Numpy, .Pandas, .Matplotlib, .Cv2, .Pywt | NDSharp.* | package references; `ScienceUseSourcePlots=true` switches Matplotlib to the source NDSharp.Plot |
| MatSharp (Lib.NDSharp, Lib.Plot) | NDSharp, NDSharp.Plot | package references |
| NDSharp.Mathema | NDSharp | bridge package |
| PySharp.JupyterSharp.Kernel | PySharp libs, JupyterSharp.Kernels.Abstractions | the plugin lives in the PySharp repo |
| QBSharp.CodeSharp, PySharp.CodeSharp, MatSharp.CodeSharp | CodeSharp and the corresponding interpreter | adapters expose each language through the common contract |
| FlowSharp.Scripting.QBSharp | FlowSharp.Core, QBSharp.Core | package reference embeds BASIC scripts in flows |
| NavierStokes (article) | PlotSharp | project reference |

## Conventions that hold across the suite

- **One target:** `net11.0`. No multi-targeting.
- **Versions:** `x.y.z-net11-preview.n`, packed to the local feed. A change in content needs a new version, because the NuGet
  global cache keeps the old one.
- **Build output:** `D:\Dev\BuildArtifacts`, never inside the repos.
- **No Python/MATLAB runtime:** PySharp and MatSharp are interpreters written from scratch. Native code only where unavoidable
  (SkiaSharp, OpenCV, libtorch).
- **Tools:** the suite ships seven dotnet global tools (`jupytersharp`, `pysharp`, `matsharp`, `ndsharp`, `plotsharp`, `mathema`, `qbs`) plus the FlowSharp host. CodeSharp is a library contract rather than an executable. The data-oriented tools (`ndsharp`, `plotsharp`, `mathema`) share a convention: `--version`, `--help`, `selftest`, and exit codes 0 ok, 1 unknown command, 2 usage or input error.
- **Plugins:** kernel plugins implement `JupyterSharp.Kernels.Abstractions` and are loaded by assembly identity, so the plugin and
  the host must reference the same Abstractions version line.

## Where generated files go

```text
D:\Dev\NuGetLocalFeed          the one local NuGet feed (a source in the user NuGet.Config)
D:\Dev\BuildArtifacts\
  <Project>\bin, obj          build output (each repo's Directory.Build.props sets ArtifactsPath)
  ecosystem-validation\       one timestamped folder per gate run; also migrated-notebooks, security-audit, MathemaSharp\baseline
  logs\  tmp\  trash\         loose logs · scratch for scripts · quarantine for what a clean-up moved away
D:\Dev\Science\               source only
```

Exceptions that stay inside a repo on purpose: the gate's evidence JSON in `MathemaSharp/ops/validation` (the gate reads it by relative
path) and each VS Code extension's compiled `out\` folder. The `.ralfai` folders are the RalfAI tool's own undo history. The same rules are
written in the user-level `~\.claude\CLAUDE.md`. The clean-up scripts are `Clean-Feed.ps1` and `Clean-Workspace.ps1` (see USAGE.md).

## How validation works

`MathemaSharp/ops/ValidateEcosystem.cs` is the single gate: build and test every repo, audit packages, build the kernel,
run all notebooks in JupyterSharp, run the NavierStokes web and CLI checks, and write a JSON report per step. It is the
only place where the projects are tested together.

## Distribution

Per platform (`win-x64`, `linux-x64`, `osx-arm64`) the VS Code extension packages are 43-46 MB. The big native libraries (libtorch, OpenCV) are not inside: `Install-Natives.ps1` restores them into the NuGet cache, TorchSharp finds libtorch there, and the PySharp plugin's `NativeSupport` gives OpenCvSharp a resolver for the same cache and turns a missing library into a message that names the script. `JupyterSharp/build/package-extension.ps1 -BundleNatives` makes a self-contained package instead. The default build of the plugin (the gate's) still bundles everything. Only Windows has been run. See OPENPOINTS S1 and X7.
