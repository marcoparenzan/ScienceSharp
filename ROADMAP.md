# ScienceSharp — Suite roadmap

How to complete the suite. Tick boxes only when verified. Project-level plans are in each project's ROADMAP.md; the older
consolidation plan R01–R16 is in [docs/consolidation/ROADMAP.md](docs/consolidation/ROADMAP.md) and is mapped to the phases below.

## Where the suite stands (updated 2026-12-17)

- All projects target .NET 11 only. MIT on every project. The full ecosystem gate passes on 2026-12-17 (report `20261216-235837`).
- **Published on the author's own NuGet feed**, `https://nuget.marcoparenzan.com/v3/index.json` (first on 2026-12-13). Nothing is on nuget.org or the VS Code Marketplace.
- The suite repositories are on GitHub. CodeSharp is private; the others, FlowSharp included, are public.
- QBSharp is part of [Screen9](../../2026/MarcoSoft/Screen9) (`src/QBSharp.*`), not a project of its own. FlowSharp and CodeSharp are suite projects.
- Every notebook runs in JupyterSharp. The PySharp, MatSharp and NDSharp kernels install from a feed with `Install-Kernels.ps1`.
- Four VS Code extensions are built (win32-x64 where platform-specific). None has been clicked through in VS Code.

## Phases

### P0 — Foundations (done)

- [x] .NET 11 only (D-F1). Gate green. R09 NavierStokes certification. R04 licensing resolution (MIT, notices).
- [x] Notebooks run in JupyterSharp; PySharp kernel plugin renamed and rebuilt on JupyterSharp abstractions.
- [x] Installer script `Install-Suite.ps1`.

### P1 — Documentation baseline (this pass)

- [x] The same five documents (README, USAGE, ARCHITECTURE, ROADMAP, OPENPOINTS) in every project; USAGE starts with installation.
- [x] Suite-level documents and LICENSING.md. (Maps to R01.)
- [x] Translate the Italian documents, articles, notebooks and code strings to English (done 2026-10-30). OPENPOINTS G13.

### P2 — Make every project installable the same way

- [x] CLI for the library projects: `ndsharp`, `plotsharp`, `mathema` (OPENPOINTS G1, done; extensions are G9).
- [x] The PySharp, MatSharp and NDSharp kernel plugins are packages and install with `Install-Kernels.ps1` (2026-12-17).
- [ ] Pack every suite package at a consistent version (the installer unifies the versions inside the plugin folders).
- [ ] `Install-Suite.ps1` verifies the installation afterwards (each tool answers `--version`, each extension is listed).
- [ ] A clean-machine test: new user profile, only the SDK installed, run the installer, run the sample of each project. (R12)

### P3 — Close the consolidation plan

- [ ] R01 roadmaps aligned, R02 source→destination matrix, R03 NDSharp perimeter, R05 public contracts, R06 platforms and precision.
- [ ] R07/R08 NDSharp contours and notebooks, R10 MathemaSharp perimeter, R11 JupyterSharp display/runtime, R13 accessibility, R14 other chart categories.
- [ ] R15 raster backend on Linux and macOS (D-F2).

### P4 — VS Code extensions for the interpreters

- [x] **PySharp extension** (0.1.0, installed): `.pys` language with Python highlighting, run file, run selection or line, REPL terminal, install package, status bar version. Still open: diagnostics from `pysharp` errors, IntelliSense, debugger, a click-through test in VS Code.
- [x] **MatSharp extension** (0.1.0, installed): `.msharp` language with MATLAB/Octave highlighting, run file, run file and show figures, run selection or line, REPL terminal, status bar version. Needs `matsharp` `0.1.1-net11-preview.5` (added `--version`). Still open: diagnostics, IntelliSense, debugger, a click-through test in VS Code.
- [ ] Both register their cell languages with the JupyterSharp notebook extension instead of duplicating notebook support.
- [ ] Decide whether they are one extension each or part of the suite extension (OPENPOINTS S2).

### P5 — The ScienceSharp suite extension

- [x] Skeleton (0.1.0, installed): activity bar view "Suite status", status bar item `ScienceSharp n/7 tools`, command "Install / Update Suite..." (with a no-change preview).
- [x] Status view: .NET SDK, local feed, seven global tools and four extensions, each installed versus available.
- [x] Run the ecosystem gate from VS Code and open the latest report (`summary.txt`).
- [x] Extension pack: JupyterSharp, PySharp and MatSharp extensions.
- [ ] Last gate result in the status view (today only the report file is opened, step results are not parsed).
- [x] Templates (0.2.0): "New File from Template...", six templates (4 notebooks, a `.py`, a `.m`), each run before shipping. Still open: `dotnet new` project templates.
- [ ] A click-through test in VS Code (tree view, status bar and commands were not exercised; the version logic is unit-tested and was run on this machine).

### P6 — Distribution size and platforms

- [x] Native libraries (libtorch, OpenCV) out of the package (2026-10-30): `Install-Natives.ps1` restores them into the NuGet cache, the PySharp plugin finds them there and explains when they are missing, the extension commands and status view cover it. Windows verified from a clean cache. win32-x64 package 153 MB → 43 MB.
- [ ] Test win-x64, linux-x64 (Ubuntu and Omarchy) and osx-arm64 for real, not only build them. Windows is tested; Linux and macOS are built and never run. Linux/macOS also need `Install-Natives.ps1` checked for the libtorch packages, and have no OpenCV (P-14).
- [x] Per-platform `.vsix` set produced by one script: `JupyterSharp/build/package-extension.ps1 -Runtime win-x64|linux-x64|osx-arm64` (43-46 MB each; `-BundleNatives` for a self-contained one).

### P6b — A common core (partial implementation, final review snapshot 2026-11-01)

- [x] Function-by-function design: [COMMON-CORE.md](docs/language-common-core/COMMON-CORE.md); generated inventory as Appendix A, every registered MatSharp and PySharp name described in §5 at the last run.
- [x] Start authorised: typed NDSharp view and optional MatSharp/PySharp host adapters implemented; source suite gate 33/33 after changes (`20261031-082005`, `--no-images`).
- [ ] Accept step 0 after review: Mat zero-copy perimeter, source deployment references, and missing pre-change full gate explicitly documented in [the status page](docs/language-common-core/README.md).
- [x] Scoped step-1 work: 10 scalar function names / 11 scalar and 11 span overloads; 13 generated mathematical values/metadata; CODATA source, coherent-SI dimensions and 13 physical definitions; C#/F# source corpus (624 rows).
- [x] Authorized consolidation gate 33/33 (`20261101-133722`, `--no-images`); original pending patches retained in the reviewer bundle.
- [x] PySharp cancellation changes reviewed against CPython 3.12.10 and committed as 9765f45 under explicit user authorization. Exact final source heads and acceptance rerun are in `BuildArtifacts/handoff/20261101-133221-authorized-final-consolidation`; current-machine source verification is not clean-machine package acceptance.
- [ ] Complete steps 1/1b: remaining scalar/complex/policy surface, full independent per-type accuracy, full physical/edition/unit catalog and F# package/units of measure.
- [x] Step 2 pilot (2026-11-02): `MathemaSharp.Kernels`, reductions and scans for the MatSharp bridge and the PySharp numpy binding; see the common-core README. Partial: rest of §5.3, MatSharpLib itself not switched (MatSharp M-14).
- [ ] Steps 3–7 remain unimplemented by this work: sorting/polynomials, shared services, unified factorizations/FFT, variable exchange and ReproducibleMath.
- [ ] Discuss the design choices and acceptance boundaries listed in the [final status page](docs/language-common-core/README.md).

### P7 — Release (only on explicit request)

- [x] Publication (D-F3): the author's own feed (2026-12-13).
- [ ] Decide on nuget.org and the VS Code Marketplace.
- [ ] Version policy and breaking-change policy (R16); CI.
- [ ] Complete the licensing items in OPENPOINTS L1–L6: still open although the packages are on the public feed.

## Order of work

P2 → P4 → P5 are the user-visible path to "the suite is complete"; P3 is the quality path and can run in parallel. P6 is
needed before any public extension. P7 is a decision, not a task.

## New projects (2026-11-14)

- [x] **QBSharp** (history: moved back into Screen9 on 2026-12-09, repository deleted): imported from Screen9 as its own repository (git, `Directory.Build.props`, net11, MIT). Screen9 consumed as package 1.0.0; the Screen9 script bindings are in `QBSharp.Screen9Bindings`. 725 tests pass. Packages `QBSharp.Core`, `QBSharp.Cli`, `QBSharp.CodeSharp` at `0.7.0-net11-preview.2` in the local feed.
- [x] **FlowSharp**: renamed from FlowerSharp (projects, namespaces, `FLOWSHARP_CONFIG`, `D:\Configurations\FlowSharp`). Own git repository. 421 tests pass.
- [x] **CodeSharp**: common language contract (`ILanguage`, `ILanguageSession`, diagnostics, registry), `0.1.0-net11-preview.1`. Proven on QBSharp only.
- [x] CodeSharp adapters for QBSharp, MatSharp and PySharp. Next: **CSSharp** (Roslyn scripting), **FSSharp** (FSharp.Compiler.Service) and **PSSharp** / PowerShellSharp (PowerShell SDK), starting from the engines in `JupyterSharp.Kernels.CSharp/FSharp/PowerShell`. See `CodeSharp/ROADMAP.md`.
- [x] Add QBSharp, FlowSharp and CodeSharp to `Install-Suite.ps1`, the gate and `SUITE-STATE.md`; their individual gate steps pass, but the full expanded gate still needs a rerun.

## .NET 11 sweep (2026-11-14)

- [x] Updated to 11.0.0: `Microsoft.Data.Sqlite` (PySharp.Sqlite3, now `2.5.1-net11-preview.2`), `System.Security.Cryptography.Pkcs` (PySharp.Pyodbc `2.5.1-net11-preview.3`, JupyterSharp.Kernels.PowerShell), `System.Security.Cryptography.Xml` (JupyterSharp.Kernels.PowerShell `0.3.1-net11-preview.7`), `Microsoft.AspNetCore.Mvc.Testing` (PySharp tests), `Microsoft.Extensions.Hosting` in MathemaSharp's central package list. QBSharp: all Microsoft.Extensions 11.0.0. All tests green (PySharp 1700, JupyterSharp 73, MathemaSharp 10 assemblies, QBSharp 725, FlowSharp 421).
- Not changed on purpose: `Npgsql 10.0.3` (latest stable; no 11 release), `Screen9` (net10 package, outside this workspace, to be done with the Screen9 reorganisation), and the `src/imports/*` snapshots in PlotSharp and MathemaSharp (provenance copies with SHA manifest, not built).

- [x] CodeSharp adapters for MatSharp and PySharp (MatSharp.CodeSharp, PySharp.CodeSharp, 0.1.0-net11-preview.1): contract unchanged; MatSharp 331 and PySharp 1709 tests pass. Next: CSSharp, FSSharp, PSSharp.
