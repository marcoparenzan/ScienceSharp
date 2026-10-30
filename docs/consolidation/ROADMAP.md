# Science — remaining work and completion plan

> **Superseded as the suite plan by [ScienceSharp/ROADMAP.md](../../ROADMAP.md)** (2026-10-30). This file is the detailed record of the consolidation items R01–R16; global open points are in [OPENPOINTS.md](../../OPENPOINTS.md). **Moved on 2026-10-30** from `D:DevScience` into this folder; paths to project files inside it are written relative to `D:DevScience`, not to this folder.

## Purpose and reliability

This document gathers the cross-cutting remaining work of the Science ecosystem, with particular attention to the graphics consolidation in PlotSharp. It does not replace the roadmaps of the individual repositories and is not a declaration of completion of the whole scientific ecosystem.

Baseline **rerun on 2026-10-29**: `--no-images` gate, **31/31 steps with exit code 0** plus `skip-report`, report `D:\BuildArtifacts\ecosystem-validation\20261028-230541` (the previous baseline, `20261028-215324`, is historical). `PlotSharp.Tests` reverified separately: 227/227. PySharp: 1507 passed, 0 failed, **13 suspended** (12 require PostgreSQL, 1 the download of pretrained weights): not counted as passed.

The gate takes over 10 minutes. The gate certifies the state of the working tree at that moment; it closes none of the items R01–R16.

Version control: since 2026-10-29 MathemaSharp, MatSharp, NDSharp and PlotSharp are also git repositories, with one baseline commit each (JupyterSharp and PySharp already were). Target framework confirmed: .NET 11 RC3, without retargeting; only `Ecosystem.Validation` and `Ecosystem.Validation.Tests` remain `net10.0` (see R06).

## 1. Starting point

| Area | Documented result | What is not yet completed |
|---|---|---|
| MathemaSharp | Eight application notebooks, 43 SVGs and two dashboards migrated; presentation helpers separated | Inventory and complete coverage of the consumers, assets, compatibility and precision |
| NavierStokes | Line/scatter and FieldPlot delegated to PlotSharp; shared field components; CLI/Web and selftest verified | Certification of the whole family, the article's notebook, UI/accessibility coverage and distribution |
| NDSharp.Plot | Linear contours, physical bilinear sampler and band selection shared | Figure/Axes, palette/alpha, Skia rendering, other categories and distribution |
| PySharp/kernel | Real contour notebook verified; opt-in source-build separate from the packages | Updated packages, portability and native JupyterSharp integration |
| JupyterSharp | Existing pilots and notebook paths verified | Complete adoption of the display and runtime distribution of all the new dependencies |
| PlotSharp | SVG core and shared field/raster components, with compatibility tests | Final public contract, inventory, licences and release |

**No family is to be declared entirely migrated just because one of its renderers or notebooks works. No new package was published in the documented tranches.**

## 2. Priorities and work to do

Priorities: **P0** = clarify before extending the work or distributing; **P1** = closure of the current integration; **P2** = later extensions, only with an approved perimeter.

### P0 — perimeter, contracts and blockers

- [ ] **R01 — Align the local roadmaps.** Correct the still-historical tables: NavierStokes fields indicated as local, NDSharp described before the latest extractions, integrations indicated as not started and obsolete counts.
  - Completed when: each roadmap clearly distinguishes current baseline, history and leftovers, without contradictory statements.
  - **State 2026-10-29: done for PlotSharp, MathemaSharp and MatSharp.** PlotSharp: current-state block, D02/D03/D04, P05, dependencies and test counts (70/94 → 227, verified). MathemaSharp: baseline reconfirmed and the `net10.0` exception declared. MatSharp: contour destination corrected (PlotSharp, not NDSharp.Plot). Historical sections explicitly labelled (not modified) remain in MathemaSharp. **Not re-examined:** MathemaSharp from line 368, PySharp/ROADMAP.md (only targeted searches, no stale item found), the projects' READMEs (e.g. NDSharp/README.md uses `net10.0` in an example). NDSharp has no ROADMAP of its own. Tick the box after your review.
- [ ] **R02 — Close the source → destination matrix.** Inventory APIs, renderers, assets, notebooks and effective dependencies in the active repositories; the imported snapshots are not enough.
  - Completed when: every element of the perimeter is classified as shared, adapted, kept local or excluded with a reason.
  - **State 2026-10-29: matrix produced** in `MATRICE-SORGENTE-DESTINAZIONE.md`, at file/component granularity on all the active repositories. It is not yet per single public API (e.g. `Artists.cs`, 691 lines, not decomposed) and the "To decide" items await R03/R14. Anomalies found, assigned to R09–R12: VS Code runtime with NDSharp.Plot 2.5.0 and without PlotSharp (A1), Navier notebook with saved SVGs not rerun by the gate (A2), dead loading of the legacy renderer in 5 notebooks (A3).
- [ ] **R03 — Define the minimum perimeter of NDSharp.** Establish which geometries belong to the core and which Figure/Axes/Skia capabilities must stay in the consumer backend.
  - Completed when: there is a finite list of deliverables and intentional leftovers; helpers are not extracted further without a closing objective.
  - **State 2026-10-29: option A adopted** (see `PERIMETRO-NDSHARP.md`); Quiver/3D to decide in R14. Box to tick after your confirmation. Original proposal: a rule of three conditions (pure function without Skia, at least two real consumers, tests fixed beforehand), finite deliverables N1–N6 and motivated local leftovers. Option A recommended: the Figure/Axes/Artists model stays in NDSharp.Plot, because it is the contract of PySharp.Matplotlib and MatSharp.Plot and PlotSharp is BCL/SVG only.
- [ ] **R04 — Verify licences and attributions.** Extracted code, fonts, Skia and native components; identify missing authorisations and necessary notices.
  - Completed when: provenance and right of distribution are documented for all the elements of the planned package. Authorising development does not automatically resolve third-party rights.
  - **State 2026-10-29: inventory produced in `LICENZE-ATTRIBUZIONI.md`, R04 NOT closed.** Blockers: PlotSharp without licence (L1), NavierStokes/MathemaSharp without LICENSE (L2), MatSharp without a LICENSE file (L3), matplotlib/ColorBrewer/Yorick/Wistia notices absent in NDSharp.Plot (L4–L5). DejaVu compliant. Three decisions of the author (D-L1–D-L3) and the upstream verification of the viridis/turbo licences are needed.
- [ ] **R05 — Stabilise the public contracts.** Node/cell/physical coordinates, non-finite values, masks, dimensional/numerical limits, axis and level ordering, roundings and default compatibility.
  - Completed when: contracts documented and covered by tests; new restrictions and accepted differences explicit.
  - **State 2026-10-29: documented and tested for the contour perimeter; R05 NOT closed.** Contracts in `PlotSharp/CONTRATTI.md` (coordinates, non-finite/masks, limits, axis/level order, arithmetic, defaults, differences from matplotlib verified against the oracle). New `ContourContractTests` (12 cases; NDSharp.Plot.Tests 42/42) fix the lines/filled differences. **One code correction:** `ContourArtist` lines with Z entirely non-finite threw an accidental `InvalidOperationException`, now it draws nothing (like filled). Inconsistencies found and **not modified**: non-increasing levels, decreasing axes rejected only by filled (matplotlib accepts them), `+Inf` level ignored in lines but rejected in filled. Your decision (a/b/c in §7) is needed and, to close, the Quiver/3D contracts (R14) and verification of geometry/colours against the oracle.
- [ ] **R06 — Clarify target framework and precision.** The local documents indicate .NET 11 RC3: verify the effective targets and deliberate the supported platform, without implicit retargeting. Distinguish preserved numerical precision from double conversion for display.
  - Completed when: framework/host/package matrix and conversion policy are published and verified with isolated consumers.
  - **State 2026-10-29: matrix and policy written in `PlotSharp/PIATTAFORME-PRECISIONE.md`; R06 NOT closed.** Targets confirmed: everything `net11.0` (SDK RC3) except `Ecosystem.Validation(+Tests)` `net10.0`; no retargeting. Isolated consumer (temporary feed and cache, no pre-existing artifact): `net11.0` on Windows x64 OK with PlotSharp resolved transitively; `net10.0` rejected (NU1202); Skia natives present in the graph for win/osx/linux but **not run** outside win-x64. Conversion policy fixed by 4 tests (`PrecisionPolicyTests`: exact integers up to 2^53, rounded beyond; exact float32). **Discovery:** the `NDSharp.Plot 2.6.3-net11-preview.2` package in the local feed does not depend on PlotSharp, so MatSharp.Plot and PySharp.Matplotlib do not yet use the shared kernel (N4/R12). `PlotSharp 0.1.1` in the feed has author "PlotSharp" and no licence (R04/L1). **Author's decisions:** D-F1 only `net11.0`; D-F2 try all platforms in the future (R15); D-F3 (republish NDSharp.Plot with PlotSharp) postponed. **Generic Math** applied to PlotSharp's kernels (`RectilinearContours<T>`, `RectilinearFieldSampler<T>`, `ContourBands<T>`, constraint `INumber<T>`), `double` APIs unchanged; PlotSharp.Tests 234/234 (from 227), NDSharp.Plot.Tests 46/46, NavierStokes selftest OK; `ContourArtist` and drawing remain `double`/`float` (reasons in `PIATTAFORME-PRECISIONE.md` §8). To close R06, execution on Linux/macOS remains (future, D-F2).

### P1 — completion of the integrations

- [ ] **R07 — Close NDSharp contour within the minimum perimeter.** Consolidate the adapter of linear and filled contours, documenting local palette/alpha/raster and verifying automatic, repeated, extreme, non-finite levels and non-uniform coordinates.
  - Completed when: original and compatibility tests pass, a real notebook is run, local leftovers are motivated and do not duplicate the shared kernel.
  - **State 2026-10-29 (N1): extended tests, R07 NOT closed.** `ContourBaselineTests` goes from 5 to 16 tests (NDSharp.Plot.Tests 30/30). Added: automatic levels against the matplotlib 3.11.2 oracle (`MaxNLocator(n+1, min_n_ticks=1)`, 7 cases, all identical), repeated levels (lines and filled), fill alpha, non-finite samples in filled. **Contract difference found (→ R05):** matplotlib rejects non-increasing levels (`ValueError: Contour levels must be increasing`), NDSharp accepts them; in filled a zero-width band consumes a colour index. Behaviour fixed by tests, not modified: the decision whether to reject or document is yours. Remaining: documentation of local palette/alpha/raster and the choice on non-increasing Levels.
- [ ] **R08 — Verify NDSharp.Notebooks and the relevant examples.** Do not limit yourself to the small contour notebook; identify and run the examples that consume the migrated APIs.
  - Completed when: build/test and functional output of the selected notebooks are verified with reports and recorded dependencies.
  - **State 2026-10-29 (N2): partial, R08 NOT closed.** `NDSharp.Notebooks.Tests` 15/15, but it verifies only compiled `Validation.SampleN` and that the 14 `.ipynb` have empty outputs: **it does not run the notebooks**. The 14 notebooks declare `#r "nuget: NDSharp.Plot, 2.5.0"` (version without PlotSharp: A1) and JupyterNet's C# kernel ignores `#r nuget:`, so they are not runnable there as they are. Test run (not a certification of the declared host): cells of `11-line-plot` and `12-heatmap` on temporary copies with the `#r nuget` replaced by references to the current build (NDSharp.Plot, NDSharp, PlotSharp, SkiaSharp 3.119.0 + win-x64 native), JupyterNet C# kernel: exit 0, no errors; the PNGs produced (640×480, valid signature) were then deleted and not visually inspected. Contour notebook (`02-contours-kernel`) already run by the gate in the real PySharp kernel. **Missing:** run the notebooks in the declared host (Polyglot Notebooks/VS Code, not drivable from here) with the correct package version, and decide whether to update the 2.5.0 pins (A1/R12).
- [x] **R09 — Close the NavierStokes certification.** Inventory of the reports and the article's notebook, residual public APIs, out-of-contract inputs and uncovered UI paths.
  - Completed when: the whole agreed perimeter has integration evidence; UI smoke and numerical selftest remain distinct evidence. Start/stop does not certify convergence or shedding frequency.
  - **Status 2026-10-29 (closed within the agreed perimeter):** `Articoli/2026.10 NavierStokes/CERTIFICATION.md`. Separate evidence: `ns selftest` (cavity RMSE 0.0207 vs Ghia, Strouhal 0.188, 12 new input-rejection checks); live Web smoke (4 Playwright scenarios, exit 0, no screenshots); unmodified notebook executed in JupyterSharp (exit 0, 0 error outputs; needed new `display`/`HTML` helpers in the JupyterSharp C# kernel). Out-of-range input in the Core API and CLI now fails fast (author-approved). No convergence or accuracy claim. Residuals: not run in Polyglot Notebooks (declared host), saved notebook outputs not refreshed (A2 open), no Reynolds upper bound for the cylinder.
- [ ] **R10 — Complete the MathemaSharp perimeter.** Classify notebooks, legacy helpers and remaining assets; migrate the relevant ones or justify keeping them. Lab/Docs do not require artificial dependencies where no local renderer exists.
  - Completed when: complete inventory, outputs and tables/KPIs preserved, duplicated renderers removed or delegated within the perimeter.
- [ ] **R11 — Integrate JupyterSharp display/runtime.** Verify assembly loading, SVG/HTML/PNG MIME, host, kernel, samples and the VS Code extension's runtime.
  - Completed when: execution in the real JupyterSharp host with consistent dependencies and verified outputs. The JupyterNet/PySharp source-build notebook is not an equivalent proof.
- [ ] **R12 — Make the distribution of dependencies reproducible.** Keep packages and source-build separate, avoid old DLLs or diverging copies, verify restore and isolated consumer.
  - Completed when: a clean build works with a single declared strategy for each path, without relying on pre-existing local artifacts.
- [ ] **R13 — Complete the agreed host and accessibility matrix.** VS Code renderer, other planned browsers, native tooltips and overlapping samples; SVG contrast, focus, keyboard navigation, UI states and touch devices.
  - Completed when: supported cases and limitations are explicit and verified. The checks at 360×800 and on selected HTML texts are not a full audit nor a test on real phones.

### P2 — extensions and release

- [ ] **R14 — Decide on the other NDSharp categories.** Grouped/stacked bars, histograms, advanced quiver, layout/ticks/fonts, artists and 3D: keep them, adapt them or exclude them explicitly.
  - Completed when: each category has a decision and, if included, tests and demonstrated consumer. Migrating everything just for uniformity is not required.
- [ ] **R15 — Verify the raster backend on the supported platforms.** Native dependencies, fonts, DPI and alpha; distinguish the already shared RGB8 encoder from a complete Skia/Figure backend.
  - Completed when: installation and export work on the declared platforms, with pixel comparisons and motivated tolerances.
- [ ] **R16 — Prepare CI and release.** Versioning, breaking-changes policy, notices, installation documentation, dependency audit and package smoke.
  - Completed when: all the blockers of the release perimeter are closed and a clean consumer uses the planned package. Publication and global installation remain separate activities to be carried out on explicit request.

## 3. Recommended operating order

1. R01–R03: realign the state and fix the NDSharp perimeter.
2. R04–R06 in parallel with the documentation of the contracts, without distributing code with unresolved rights.
3. R07–R08: close the contour family and the relevant examples.
4. R09–R10: close the perimeter of the consumers already migrated.
5. R11–R13: host, dependencies and quality of use.
6. R14–R16: only the deliberate extensions, then release preparation.

Each tranche must indicate which checkboxes it closes. A new API or a new test, alone, does not close a family.

## 4. Common completion criterion of a consumer

- [ ] Active repository, baseline and components identified.
- [ ] APIs used and compatibility differences inventoried.
- [ ] Dependency or facade inserted without reverse dependencies from the core towards host/numerics.
- [ ] Consumer build and tests successful.
- [ ] Real example run in the declared host.
- [ ] Numerical, graphical and presentation outputs verified within the perimeter.
- [ ] Duplicates removed/delegated or local leftovers deliberated.
- [ ] Installation and dependencies reproducible.
- [ ] Roadmap and instructions updated with reports and limitations.

## 5. Working mode and checks

- One circumscribed change per tranche, with targeted build/tests after each fix.
- Full gate at the consolidation points, not after every small helper.
- Operational default **without new review images**: geometric checks, pixels and in-memory raster, JSON reports and browser checks.
- Only if a visual assessment is needed: one or two representative examples, not massive galleries. The functional outputs embedded in the notebooks are distinct from review screenshots.
- Keep recent evidence; do not use saved outputs or obsolete reports as proof of a new execution.
- Suspended tests and warnings always declared: the PostgreSQL/pretrained-download ones require a dedicated environment and must not be counted as passed.

Documented gate, to be run in the `MathemaSharp` folder:

```powershell
dotnet run --file ops/ValidateEcosystem.cs -- --no-images
```

## 5-bis. Points to discuss (postponed by the author, 2026-10-29)

D-L1, D-L2 and D-L3 were decided and applied the same day (MIT on everything, holder Marco Parenzan, matplotlib attribution; see `LICENZE-ATTRIBUZIONI.md` §7). The other points are not decided and no change has been made pending them.

- ~~**D-L1/D-L2/D-L3**~~ — done: LICENSE in the missing repositories, MIT metadata, `THIRD-PARTY-NOTICES.md` in NDSharp.Plot. Residuals: cividis/twilight not verified, audit of `src/imports/*`, OpenCvSharp4 notice.
- **Non-standard levels and axes** — decided (c): leave as is and declare the differences (`PlotSharp/CONTRATTI.md` §7). No code change.
- **D-F3** — decided: not now. No republication of NDSharp.Plot; N4/R12 remain open.
- **Notebook pin** — was: leave `NDSharp.Plot 2.5.0` until D-F3 is resolved. **Changed on 2026-10-30:** no NDSharp package is on nuget.org (verified), so the 2.5.0 pin protected no public compatibility and was only an old version of the local feed. The 14 notebooks now point to the current feed versions (NDSharp 2.8.1, Frame 2.5.1, Plot 2.6.3, Image 2.5.1, Wavelets 2.5.1, all `-net11-preview`), set in `NDSharp.Notebooks/Program.cs`; all 14 pass, `12-heatmap` included. D-F3 (republish) remains undecided.
- **Checkboxes R01/R02/R03** — still to be discussed.
- **Next step** — decided: R09 (NavierStokes certification).

## 6. References

- `PlotSharp/ROADMAP.md`: product milestones P01–P09 and families D01–D04; the recent baseline notes prevail over the historical tables not yet realigned.
- `MathemaSharp/ROADMAP.md`: gate and scientific integrations.
- `MathemaSharp/ops/inventory/ndsharp-plot-contract.json`: NDSharp inventory/contract.
- `MathemaSharp/ops/validation/ndsharp-contour-notebook/report.json`: verification of the contour notebook in the real kernel.
- Roadmaps of the individual projects: scientific and linguistic work outside the perimeter of this graphics consolidation.
