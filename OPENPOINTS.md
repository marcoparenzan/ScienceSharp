# ScienceSharp — Global open points

Everything undecided, unverified or known to be wrong across the suite. Each project's OPENPOINTS.md has its own items; this
file holds the cross-cutting ones and links to the rest. Status: **open**, **decided** (waiting for work), **closed**.

## G — Global decisions

| # | Point | Status | Notes |
| --- | --- | --- | --- |
| G1 | Which projects get a CLI / global tool? | **decided and built** | Every library project has one: `ndsharp` (info, head, describe, convert), `plotsharp` (line, scatter to SVG), `mathema` (stats, acf, diff, forecast). Small real commands on CSV files, each with `selftest`, exit codes 0/1/2 and xUnit tests (9, 10, 13). Packed in the local feed at `0.1.0-net11-preview.1`; installed by `Install-Suite.ps1 -Tools`. |
| G2 | Publish at all? nuget.org, VS Code Marketplace, or private feed only (D-F3). | **decided in part** | Packages are on the author's own feed `nuget.marcoparenzan.com` since 2026-12-13. nuget.org and the Marketplace are not decided; the latter waits for the licensing items below. |
| G3 | Platforms: Windows x64 is tested. Linux x64 and macOS arm64 are built, not run (D-F2). | **decided** | Try all in the future. No Intel Mac, no 32-bit, no musl. |
| G4 | Versioning and breaking-change policy; CI (R16). | open | Today every change is a new `-preview.n`. |
| G5 | Where does the old R01–R16 plan live now? It moved to `docs/consolidation/ROADMAP.md` on 2026-10-30; the suite roadmap maps to it. | open | Either merge into this folder or keep both and link. |
| G6 | The old `jupyternet` global tool (0.3.0) and the `marcoparenzan.jupyternet-notebook` extension (0.2.0) were removed from this machine on 2026-10-30. The `JupyterNet.*` and `Numbers.*` packages were moved out of the feed to `BuildArtifacts\trash` the same day. | closed | |
| G7 | Italian text in PlotSharp, MathemaSharp and PySharp documents. **Done 2026-10-30:** translated in place, see G13. | done | Replaced by G13. |
| G8 | Commits, merges and pushes are done (2026-10-30): every repo is on `main` / `master` and on GitHub; state in [SUITE-STATE.md](SUITE-STATE.md), history and decisions in [COMMITS.md](COMMITS.md). | done |
| G9 | What the three new CLIs deliberately do not do: no NumPy/MATLAB-style expressions (that is PySharp/MatSharp), no 2-D plots (contour, heatmap, field), no ARIMA/STL/Kalman commands, no Parquet/Excel. Which of these to add next? | open | Candidates: `plotsharp heatmap/contour`, `mathema arima/stl`, `ndsharp` reading NPY. Not requested yet. |
| G10 | `MathemaSharp/src/tools/Ecosystem.Validation`, its tests and the `ops/*.cs` scripts targeted `net10.0` against the net11-only rule (D-F1). **Done 2026-10-30:** all target `net11.0`; the 66 unit tests pass. The Playwright scripts in `ops` were not run after the change. | done |
| G11 | `Articoli/2026.10 DecimalInDotNet11` lacked ARCHITECTURE, ROADMAP and OPENPOINTS. **Done 2026-10-30:** the three documents were written, from the code and the tests; its own open points are DN-1 to DN-9 (prerelease SDK, no benchmark, not proofread, no solution file or CI, article still a draft). | done |
| G12 | Which repositories are public. There is no CI. | open | On 2026-12-17: CodeSharp is private; the other suite library repositories, FlowSharp and ScienceSharp included, are public. FlowSharp was created private: confirm that public is intended. The article repositories are private. |
| G13 | **Everything in English.** Requested 2026-10-30; **done the same day** for documents, articles, notebooks and code. Every tracked Markdown file was translated in place; so were the Markdown and code cells and the saved outputs of the MathemaSharp and NavierStokes notebooks (re-executed with the JupyterSharp CLI, C# and PySharp), the comments, XML docs, exception and UI messages in the C# sources (MathemaSharp libraries, apps, tools, tests and scripts; NavierStokes Core, CLI and web app; PlotSharp; PySharp; DecimalInDotNet11 examples) and the shared notebook helpers. The Italian originals are in git (tag `pre-english-translation` in NavierStokes, DecimalInDotNet11, PlotSharp, MathemaSharp, ScienceSharp and PySharp). The translation is by an AI and was not proofread by a native speaker of both languages. **Not translated, on purpose:** the `PlotSharp/src/imports` and `MathemaSharp/src/imports` snapshots (archive, hashed); the author's own Italian prompts quoted verbatim in `PySharp/FASTAPI_PLAN.md` (the conversation transcripts `JupyterSharp/CONVERSATION.md` and `NavierStokes/chat/conversazione.md` were removed on 2026-10-30); the RalfAI session logs (`.ralfai`); the generated evidence reports in `MathemaSharp/ops/visual` and the colour-bar baseline (`ops/compatibility/colorbar-baseline.json`, whose label is part of a hashed visual baseline); folder and file names such as `00-formule-e-libreria`, `CONTRATTI.md`, `PIATTAFORME-PRECISIONE.md`, `ATLANTE.md`, `scenari/`, `cella_1min.csv`, `impianto_orario.csv`, the keys of `verita.json`, the NavierStokes output files `cavita_*.svg` and web page addresses `/quadro`, `/tubo`, `/fischio`, `/vento` (renaming would break links, scripts and the Docs viewer). **Changed behaviour:** NavierStokes CLI option values are now English (`--fluid water`, `--shape panel`); the labels printed by the scenario notebooks were renamed (for example `haccp_observed_min`), the cross-language tests read them from the saved outputs. | done, with the exceptions listed |
| G14 | **Logos:** a consistent set (the suite plus 9 projects, light and dark, SVG and PNG, generated from one program) is in `branding/` and in every project repo; CodeSharp, FlowSharp and QBSharp were added on 2026-11-14. It replaces the MàthemaSharp logo that still read MàthemaNet. **2026-10-30:** `icon.png` (128 px) added and set as `icon` in the manifests of the four extensions (JupyterSharp, PySharp, MatSharp, ScienceSharp); the `.vsix` files were not rebuilt, so the icon shows only after the next packaging. **Social preview images** (1280×640, `branding/social/`, copy in each repository as `branding/social.png`) are generated; GitHub accepts them only as an upload (Settings → General → Social preview), which has to be done by hand. **Favicons** (`favicon.svg` and `favicon.png`) were added to the NavierStokes web app and the Docs viewer. Left: the manual social-preview upload. | done except the manual upload |
| G15 | **Common core for MatSharp, PySharp, C# and F#** (2026-10-31): proposal in `docs/language-common-core/COMMON-CORE.md`, with the generated Appendix A `docs/language-common-core/BUILTINS-COMPARISON.md` (`tools/Builtins-Inventory/Update-BuiltinsInventory.ps1`). Step 0 has scoped source implementation: NDSharp ArrayView, optional MatSharp and PySharp host adapters; 28 dtype byte cases and a direct Mat/Python transpose round-trip pass. Post-change gate 33/33 (`20261031-082005`, no-images). Acceptance pending: real-double whole-buffer Mat perimeter, source dependency selection and missing pre-change full gate. See the common-core README and external hand-off. Subsequent scalar/span APIs, 13 mathematical constants and metadata, CODATA source/dimension subset, 13 physical definitions and a 624-row C#/F# source corpus are implemented. Authorized consolidation gate 33/33 (`20261101-133722`); PySharp cancellation changes reviewed against CPython 3.12.10 and committed as 9765f45, with original pending patches preserved. Final source heads/acceptance rerun are in the authorized-final reviewer bundle; source acceptance is not a release or clean-machine package proof. **Step 2 pilot added 2026-11-02:** `MathemaSharp.Kernels` with reductions and scans, a MatSharp adapter in the optional `MatSharpLib.Kernels` and numpy reductions in NDSharp itself (`KernelPath`; NDSharp now references `MathemaSharp.Kernels`; P-18); **2026-11-06 dependency decision (M-14):** `MatSharpLib` depends on `MathemaSharp.Core` and `MathemaSharp.LinearAlgebra` only, kernels are a separate optional stream, everything works without kernels and without Jupyter (see `docs/DEPENDENCIES.md`); the rest of §5.3 and steps 3–7 remain unimplemented; full common-core work is incomplete. No new release. See the final review status page and hand-off. Not verified yet: how much BCL results differ between Windows and Linux; the licence of CORE-MATH (candidate for correctly rounded functions); which `TensorPrimitives` functions support the decimal types; that MATLAB `rand` and NumPy produce the same stream for equivalent seeds. The semantic differences in §5 come from the MATLAB/Octave and Python/NumPy documentation; only the few marked "checked" were read in our code. PySharp adapter changes were explicitly authorised in this task (public repo); future scope changes still need approval. | partial implementation; review and clean-checkout acceptance pending |

## S — Suite extension and packaging

| # | Point | Status | Notes |
| --- | --- | --- | --- |
| S1 | Native libraries (libtorch 253 MB on Windows, OpenCV about 100 MB): bundle, or fetch from NuGet? | **decided and built** | Not bundled. `ScienceSharp\Install-Natives.ps1` restores them into the NuGet cache; the PySharp plugin finds them there (TorchSharp by itself, OpenCV through `NativeSupport`) and, when they are missing, says what to run instead of a stack trace. The win32-x64 notebook extension went from 153 MB to 43 MB. |
| S2 | Are the PySharp and MatSharp VS Code extensions separate, or part of the suite extension? | decided | Separate extensions; `marcoparenzan.sciencesharp` is an extension pack that lists them. |
| S3 | Extension identifiers and publisher. | decided | Publisher `marcoparenzan`; ids `jupytersharp-notebook`, `pysharp`, `matsharp`, `sciencesharp`. Not published to the Marketplace. |
| S4 | The Ontly kernel plugin (another repo) referenced the old JupyterNet package. Migrated on 2026-12-13 to `JupyterSharp.Kernels.Ontly`; RalfAI's was migrated on 2026-12-05. Neither is bundled in the extension. | done | — |
| S5 | Extension was installed for win32-x64 but not exercised: no notebook was opened in VS Code with it. | open | Needs one manual check. |
| S6 | The packaged notebook extension bundled an older host than the installed tool. | closed | Rebuilt on 2026-10-30: extension 0.2.1 bundles host `0.3.1-net11-preview.4`, the same as the installed tool. |
| S7 | Notebook kernel plugins in the feed. | **closed** 2026-12-17 | PySharp, MatSharp and NDSharp plugins are packed against Abstractions `preview.6`; `Install-Kernels.ps1` installs them. The plugins share one process, so the script gives all folders the same version of each shared package: a plugin folder updated alone can fail to load another. Checked with `jupytersharp run` on Windows, not in VS Code. |

## L — Licensing

Decided: MIT, Copyright (c) 2026 Marco Parenzan, on every project. See [LICENSING.md](LICENSING.md).

| # | Point | Status |
| --- | --- | --- |
| L1 | Licence of `cividis` (Battelle, BSD-style) and `twilight` (via matplotlib) in the notice of `NDSharp.Plot`. | closed 2026-12-17 |
| L2 | Apache-2.0 full text in the notice. | closed 2026-12-17 |
| L3 | `src/imports/*` snapshots removed from PlotSharp and MathemaSharp. | closed 2026-12-17 |
| L4 | Notices in `NDSharp.Image` and `PySharp.Cv2`. | closed 2026-12-17 |
| L5 | Old statements that distribution is "blocked for rights" in PlotSharp ARCHITECTURE.md and ROADMAP.md (licences paragraph, P02, B01, distribution row) were rewritten on 2026-10-30 to match the MIT decision of 2026-10-29: the code is the author's own; only the font notices and the audit of the `src/imports` snapshots (L3) remain. | closed |
| L6 | `THIRD-PARTY-NOTICES.md` generated into the JupyterSharp `.vsix`; the other three extensions hold only own code. | closed 2026-12-17 |
| L7 | AI-generated code: copyright status is uncertain; practical risk is provenance. Attribution of matplotlib-derived parts stays. This is not legal advice. | accepted risk |
| L8 | Texts that followed or quoted third-party infographics rewritten; the story character taken from them replaced. The old versions remain in the public git history. | closed 2026-12-17 |
| L9 | Statement of intent in the READMEs and LICENSING.md, shortened and with a working link. | known |
| L10 | The global tool packages with third-party binaries (`JupyterSharp.Cli`, `JupyterSharp.Host`, `PySharp`, `MatSharp`, `QBSharp.Cli`) now pack `THIRD-PARTY-NOTICES.md`, written by `notices/ThirdPartyNotices.targets`. `NDSharp.Cli`, `PlotSharp.Cli` and `MathemaSharp.Cli` carry none. | done 2026-12-17 |

## V — Verification not done

| # | Point | Status |
| --- | --- | --- |
| V1 | NavierStokes notebook not run in Polyglot Notebooks; its saved outputs are old (anomaly A2). | open |
| V2 | Generated figures have not been looked at, only checked structurally. | open |
| V3 | A clean-machine installation test (new profile, SDK only). | open |
| V4 | Linux and macOS: nothing run. | open |

## Per-project open points

[MathemaSharp](../MathemaSharp/OPENPOINTS.md) · [NDSharp](../NDSharp/OPENPOINTS.md) · [PlotSharp](../PlotSharp/OPENPOINTS.md) ·
[PySharp](../PySharp/OPENPOINTS.md) · [MatSharp](../MatSharp/OPENPOINTS.md) · [JupyterSharp](../JupyterSharp/OPENPOINTS.md) ·
[NavierStokes](../Articoli/2026.10%20NavierStokes/OPENPOINTS.md)

## X — Extensions

| # | Point | Status |
| --- | --- | --- |
| X1 | The four VS Code extensions (JupyterSharp notebooks, PySharp, MatSharp, ScienceSharp) were built, installed and unit-tested where they have logic, but **none has been clicked through in VS Code**: tree view, status bar, commands, figure panel, highlighting. The command-line argument lists were run against the real tools. | open |
| X2 | Diagnostics (errors underlined in the editor), IntelliSense and a debugger do not exist for PySharp or MatSharp. | open |
| X3 | The suite extension compares against the local feed and locally built `.vsix` files; it does not read the public feed. | known |
| X4 | Extension defaults are this machine's paths (`D:\Dev\Science`, `D:\Dev\NuGetLocalFeed`, `D:\Dev\BuildArtifacts`). Another machine must change the settings. | known |
| X5 | The suite extension cannot yet show the last gate result per step; it only opens the report file. `dotnet new` project templates are not built (notebook and script templates exist since 0.2.0). | open |
| X6 | JupyterSharp `preview.4` adds `#r "nuget:"` and top-level `using var`. Tool `preview.4` and extension `0.2.1` are installed on this machine (2026-10-30). | closed |
| X8 | The global tool `jupytersharp.cli` was updated from `preview.4` to `0.3.1-net11-preview.5` from the local feed (2026-10-30) and ran a notebook successfully. The installed extension 0.2.3 still bundles host `preview.4`. | closed |
| X7 | Native libraries for PySharp: built (see S1). Verified on Windows with a clean NuGet cache: the script installs, the stripped plugin runs `import torch` and `import cv2`; with an empty cache both cells show the explanation. **Not verified: Linux and macOS** (libtorch packages for those platforms are named in the script but never downloaded or run). | partly done |
| X9 | Limits for hosted scripts (access to the computer, time for each call): done in MatSharp and PySharp. Request and state in [docs/SCRIPT-LIMITS.md](docs/SCRIPT-LIMITS.md). | done 2026-12-17 |
| X10 | PySharp after the script limits: a .NET null in `contextvars.Token.MISSING` reaches the host as `NullReferenceException`; contract for internal errors; second review of the limits. See [docs/PYSHARP-TODO.md](docs/PYSHARP-TODO.md). | done (2026-12-17): the three items; deep-exception crash fixed afterwards. An independent review of the limits is still not done. |

## C — Clean-up

| # | Point | Status |
| --- | --- | --- |
| C1 | The feed was cut from 252 packages (3.7 GB) to 65 (560 MB) on 2026-10-30. 187 files (3.2 GB) are in `BuildArtifacts\trash\feed-20261030-122614`; more in `trash\workspace-20261030-122811`. Empty `trash` yourself once the gate has passed on the slimmed feed. | open — you decide |
| C2 | The gate was re-run after the feed clean-up and the pin changes: 31 steps plus `skip-report`, all exit 0 (report `BuildArtifacts\ecosystem-validation\20261030-112906`); run again after the `preview.4` and template changes (report `20261030-120909`) and after the native-library work (report `20261030-123623`), both all exit 0 (31 steps); with the NDSharp notebooks added as a step it is 32 steps, all exit 0 (report `20261030-125833`), and again after the notebook pins moved off 2.5.0 and the feed was cleaned (report `20261030-133355`). Do the same after any later clean-up. | closed for 2026-10-30 |
| C3 | Pins that keep an older version in the feed: only `NDSharp` 2.8.0 (the historical script `MathemaSharp/ops/ReleaseGenericPackages.cs`; repoint it to drop it) and three dependency minimums of other projects' packages (PySharp.Interpreter, RalfAI, ThingRetroEmu). The `NDSharp*` 2.5.0 pins of the notebooks were removed on 2026-10-30 and the five 2.5.0 packages moved to `trash`. | open |
| C4 | `ops/validation` (gate evidence) and the `.ralfai` undo folders stay inside the repos. Moving them under `BuildArtifacts` means changing the gate's relative paths and the RalfAI tool's settings. | open |
| C5 | `BuildArtifacts\<Project>\bin,obj` is the largest part of the output root (the PySharp torch natives). `dotnet clean` per project would shrink it; not done. | open |
| C6 | Packages of other projects in the same feed (CyberQuest, FlowLib, Screen9, ThingMOS, ThingRetroEmu, Ontly, RalfAI, QBSharp) were reduced to their newest version too. If a repo outside the suite pins an older one, move it back from `trash`. | known |

### Geometry phase 4 distribution follow-up
PlotSharp now references MathemaSharp.Geometry from source. Source fingerprint and tests pass; prebuilt-feed consumers, package distribution and full ecosystem gate are not yet verified. No publication.

### Geometry source delivery
Contour and camera migrations verified by identical fingerprints and source suites. NDSharp.Plot now directly references Geometry. Packaging/prebuilt consumer loading/full ecosystem gate remain pending; no publication.

## N — New projects (QBSharp, FlowSharp, CodeSharp)

| # | Point | Status | Notes |
| --- | --- | --- | --- |
| N1 | Screen9 is still a net10 package (1.0.0) that QBSharp consumes. | open | To be ported when Screen9 is reorganised. QBSharp.QBasic still uses Screen9 types directly (devices, sprite codec). |
| N2 | `D:\Configurations\FlowerSharp` was renamed to `D:\Configurations\FlowSharp` (the tests read the demo flow from there). | known | If another tool still points at the old path, update it. |
| N3 | The old FlowerSharp build output was moved to `BuildArtifacts\trash\FlowerSharp-old-output`. FlowSharp history in `.ralfai`/`undo` still says FlowerSharp on purpose. | known | |
| N4 | FlowSharp referenced old QBSharp and adapter packages. | closed 2026-12-17 | Now `QBSharp.Core`/`QBSharp.CodeSharp 0.7.0-net11-preview.3` (packed from Screen9), `PySharp.CodeSharp .2`, `MatSharp.CodeSharp .3`; 613 tests pass, 1 skipped. |
| N5 | The CodeSharp contract is checked against QBSharp, MatSharp and PySharp adapters. | done | See `CodeSharp/OPENPOINTS.md`. |
| N6 | Added to the gate, installer and `SUITE-STATE.md`; individual new gate steps pass. | partial | The full expanded ecosystem gate has not been rerun. |
| N7 | Remaining net10 items: Screen9 (outside the workspace) and the `src/imports` snapshots (PlotSharp, MathemaSharp). Npgsql has no 11.x release. | known | See ROADMAP, .NET 11 sweep. |

| N8 | **Feed repair (2026-11-14).** The CodeSharp adapters (`PySharp.CodeSharp`, `MatSharp.CodeSharp`) had been packed without the interpreter packages they depend on, so no project could restore them. Packed at their current project versions (all new, nothing overwritten): `PySharp.Interpreter 2.6.1-net11-preview.4`, `MatSharp.Interpreter 0.1.1-net11-preview.7`, `MathemaSharp.Core 0.2.1-net11-preview.35`. A clean-room project that restores and runs the three adapters passes. | closed | Found by the agent that continued FlowSharp step 5. |
| N9 | **Mistake and undo.** Packing `MathemaSharp.LinearAlgebra` produced `0.2.1-net11-preview.1`, a version already in the feed, and `dotnet pack` overwrote it silently (the library had changed since, without a version bump). The original file was restored from the NuGet global cache after checking its recorded SHA-512, and the rebuilt file was moved to `BuildArtifacts\trash\MathemaSharp.LinearAlgebra.0.2.1-net11-preview.1.REBUILT-by-mistake-2026-11-14.nupkg`. An audit of every feed file written that day against the cache found no other overwrite. | closed | |
| N10 | **Version debt left by N9: closed.** `MathemaSharp.LinearAlgebra` had content newer than its only feed version. Bumped to `0.2.1-net11-preview.2` and packed; `MatSharp.Interpreter 0.1.1-net11-preview.8` (depends on LinearAlgebra >= .2) and `MatSharp.CodeSharp 0.1.0-net11-preview.2` packed after it. The old `.1`/`.7` files were not touched (hash-identical to the NuGet cache copies); the old `MatSharp.CodeSharp .1` still resolves to `Interpreter .7` and the old `LinearAlgebra .1`. Use **`MatSharp.CodeSharp .2`**. A clean-room restore resolves LinearAlgebra .2 / Interpreter .8 / Core .35, and det, inv, solve, norm and Python erf give the right values. | closed | Other packages built against LinearAlgebra before the bump (for example MathemaSharp.TimeSeries, NDSharp) still declare `.1`; repack them when they are next released. |
