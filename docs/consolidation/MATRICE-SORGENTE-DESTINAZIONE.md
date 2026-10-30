# Source → destination matrix (R02)

Taken on 2026-10-29 on the **active repositories**, not on the `PlotSharp/src/imports/` snapshots (PlotSharp's CSV inventory, 148 files, describes only those). Method: reading the sources and lexical searches with measured counts; no API-by-API semantic analysis.

**Classes:** **Shared** = the code lives in PlotSharp and the consumer calls it; **Adapted** = facade that keeps the historical signature on top of PlotSharp; **Local** = stays in the repository of origin, with a reason; **Excluded** = outside the perimeter; **To decide** = needs a decision from you (R03/R14), with a proposal.

## 1. Anomalies that emerged (read first)

| # | Evidence | Impact | Item |
|---|---|---|---|
| A1 | `JupyterSharp/vscode-extension/host/kernels/pysharp` contains `NDSharp.Plot.dll` and `PySharpLib.Matplotlib.dll` **v2.5.0.0 (2026-10-24)**; the sources are 2.6.3-net11-preview.2 and 2.5.1-net11-preview.2. No `PlotSharp.dll` in the runtime. | The extension's runtime contains none of the shared contours: the gate results do not concern it. `host/` is ignored by git (build artifact). | R11, R12 |
| A2 | `Articoli/.../notebooks/NavierStokes.ipynb` contains 6 saved SVGs and references `NavierStokes.Core.dll` in `bin/Release/net11.0`. No gate step runs it. | The outputs might predate the migration to PlotSharp. Not verified. | R09 |
| A3 | Five notebooks (`Core/01,02,04,06`, `NDSharp/01`) load `MathemaSharp.csx`, which loads the legacy renderer `Charts.csx`, but never call `Chart.Lines/Panels/Stems`. | Dead loading: candidate for removal. `PlotSharpCharts.csx` however declares that the legacy "remains for custom ticks and other helpers": verify before removing. | R10 |
| A4 | `NDSharp.Notebooks` generates 13 notebooks; only `11-line-plot` and `12-heatmap` draw (Figure/Line2D/ImageArtist). None covers contours. | The real contour notebook is another one, under `MathemaSharp/notebooks/NDSharp/pysharp/`. R08 must cover both. | R08 |
| A5 | `NavierStokes.Core/Charts.cs:116` comments "local field/PNG renderers remain below/above", but the same file delegates to `NodeFieldPlot`, `BilinearRgbSampler`, `RgbPngEncoder`. | Stale code comment, not a functional defect. | R01 |
| A6 | `PlotSharp/ops/inventory/*.csv` (`PlotSharp.Inventory` tool) analyses the snapshots, not the active repositories. | This matrix is manual. If it needs to be regenerable, the tool must be extended. | R02 |

## 2. PlotSharp (shared destination)

Dependencies: only BCL, version `0.1.1-net11-preview.1`. Components **verified in the sources**: `Charts` (LineChart, `MarchingSquares`, `NodeFieldPlot`), `RectilinearContours`, `ContourKernel`, `RectilinearFieldSampler`, `ContourBands`, `ColorPalette`, `FieldColorLimits`, `BilinearRgbSampler`, `RgbPngEncoder`, `NodeFieldOptions`. Node layout, arrow overlay and gradient colorbar are documented in `PlotSharp/ROADMAP.md`, not reverified here.

Not present: Figure/Axes/Artists, Skia backend, 3D, histograms, grouped bars, NDArray adaptation (see §4).

## 3. NavierStokes (`Articoli/2026.10 NavierStokes`)

| Element | Class | Evidence / reason |
|---|---|---|
| `Charts.LineChart`, `Series`, options | Adapted | `Charts.cs:116-126` → `PlotSharp.Charts.LineChart/Series`. Clip/layout and validation differ by choice (PlotSharp roadmap). |
| `Charts.FieldPlot`, `FieldPlotOptions` | Adapted | `Charts.cs:74-78` → `PlotSharp.Charts.NodeFieldPlot`. |
| `Charts.ColorMap` | Adapted | `Charts.cs:29-33` → `PlotSharp.ColorPalette`. |
| `FieldToPng` | Shared | `Charts.cs:47-51`: colour limits, bilinear sampler, PlotSharp's RGB8 encoder. |
| `Charts.MarchingSquares` (tuple) | Adapted | `Charts.cs:89-93`, with `preserveDegenerateSegments: true` for compatibility. |
| `Reports.cs` (88 lines) | Consumer | Calls `Charts.FieldPlot`. |
| `CavitySolver`, `CylinderLbm`, `Scenarios`, `SimulationGrids` | Excluded | Numerics, not graphics. Verified by the selftest, not by the graphics gate. |
| `Web/Shared/Chart.razor` (9 lines), `Kpi.razor` (6) | Local | Blazor UI host: shows SVG, does not generate it. Kpi is not a graphics engine. |
| Web pages (`Home`, `Tubo`, `Vento`, `Quadro`, `Fischio`) | Consumer | Covered by UI/mobile/cancellation smoke in the gate; not an accessibility audit. |
| `Cli/Program.cs`, `SelfTest.cs` | Consumer | Numerical selftest in the gate. |
| `notebooks/NavierStokes.ipynb` | **Not verified** | See A2. |

## 4. NDSharp.Plot (`NDSharp/src/NDSharp.Plot`, v2.6.3-net11-preview.2)

Dependencies: PlotSharp (ProjectReference), SkiaSharp 3.119.0 with Linux/macOS native assets, DejaVu fonts (separate licence).

| File (lines) | Class | Reason / proposal |
|---|---|---|
| `Contour.cs` (115) – line geometry | Shared | `:70` → `RectilinearContours.Trace`. ND conventions (non-uniform physical coordinates, null segments) preserved. |
| `Contour.cs` – sampler and band selection | Shared | `:88-89` → `RectilinearFieldSampler`, `ContourBands`. |
| `Contour.cs` – palette, alpha, bitmap, Skia | Local | Depend on the Skia backend; PlotSharp has no complete raster backend. |
| `Ticks.cs` (118) – `AutoLevels` | Local | matplotlib form (`fineSteps`); the contract warns against replacing it with `NiceTicks`. |
| `Colormap.cs` (130), `Colormaps.g.cs` (66) | To decide (R03) | matplotlib-style registry; PlotSharp's `ColorPalette` has 4/8/9-stop presets. Proposal: Local. |
| `Figure.cs` (225), `FigureExtensions.cs` (37), `Axes.cs` (623), `Artists.cs` (691) | To decide (R03) | Figure/Axes/Artists model and PNG renderer on Skia: PlotSharp has no equivalent. Proposal: Local in the consumer backend. |
| `Quiver.cs` (89) | To decide (R14) | PlotSharp has a basic quiver with pixel units; here points/DPI. |
| `Plot3D.cs` (378) | To decide (R14) | PlotSharp has no 3D. Proposal: Local or excluded. |
| `Text.cs` (139) and fonts | Local | Text metrics on Skia; DejaVu licence to keep (R04). |
| Tests: `ContourBaselineTests` (76), `HighLevelTests` (124), `TickBaselineTests` (17) | Local | 19 tests passed in the 2026-10-28 contract; not reverified separately today (the gate includes them). |
| `NDSharp.Notebooks` (`Program.cs`, `Validation.g.cs`) | Local | See A4. |

## 5. Adapters downstream of NDSharp.Plot

| Component | Size | Class | Notes |
|---|---|---|---|
| `PySharp/src/PySharpLib.Matplotlib` | 5 files, 2162 lines, 257 references to NDSharp.Plot types | Local | matplotlib-like API on top of NDSharp.Plot. References both the source and the package (`PackageReference` and `ProjectReference`): this is R12's double strategy. |
| `MatSharp/src/MatSharpLib.Plot` | 3 files, 929 lines, 112 references | Local | MATLAB-like API on top of NDSharp.Plot (`PackageReference`). |
| PySharp notebooks with matplotlib | 0 found under `PySharp/` | n/a | The two twin matplotlib notebooks are in MathemaSharp (§6). |

## 6. MathemaSharp

39 notebooks: **11** with PlotSharp charts, **2** with matplotlib (PySharp), **26** without charts.

| Element | Class | Evidence / reason |
|---|---|---|
| Eight manifest notebooks (`Core/03`, `TimeSeries/06–10`, scenarios A1, D1; 43 SVGs) | Shared (via source-build facade) | `ops/migrated-notebooks.json`; they load `MathemaSharp.PlotSharp.csx`. |
| `Ecosystem/01`, `Ecosystem/03` | Shared | Pilots: `01` from the NuGet package, `03` with an opt-in facade. |
| `NDSharp/pysharp/02-contours-kernel` | Shared | Real contour in the source-build kernel. |
| `PlotSharpCharts.csx` (11), `MathemaSharp.PlotSharp.csx` (8), `PlotSharpSpectrum.csx` (5) | Adapted | Facade: `Chart.Lines/Panels/Stems` delegate to PlotSharp; they keep the historical signature. |
| `Presentation.csx` (62): `Table`, `Kpi`, `Tile` | Local | Host presentation, not a graphics engine; loaded by the legacy and the new bootstrap. |
| Legacy `Charts.csx` (122): `Chart.Lines/Panels/Stems` | Local-legacy | Used only as a helper for custom ticks (declared). 5 notebooks load it without using it (A3). Proposal: remove the dead loading, then decide on the ticks. |
| `A1/D1-*-pysharp.ipynb` | Local | PySharp/matplotlib twins: the numerical agreement C#↔PySharp is protected by tests. |
| Other 26 notebooks | Excluded | No charts. |
| `Lab` (2 files), `Docs` (11) apps | Excluded | No local renderer (lexical scan, not an asset certification). |

## 7. JupyterSharp

| Element | Class | Evidence |
|---|---|---|
| `Display.Image(byte[], mime)` (`Kernels.CSharp/Display.cs:17`), MIME constants `image/png` and `image/svg+xml` (`Protocol/Messages.cs`) | Local | Generic mechanism: no reference to PlotSharp in the sources. |
| 8 notebooks in `samples/` | Excluded | None draws charts. |
| Runtime `vscode-extension/host/kernels/pysharp` | Anomaly | See A1. |

## 8. Excluded

`PlotSharp/src/imports/**` (immutable copies of MathemaSharp, NavierStokes, NDSharp), `**/.ralfai/undo/**`, MathemaSharp's `refs/`.

## 9. Limits of this matrix

- Granularity **file/component**, not API-by-API: Artists.cs (691 lines) is not decomposed into its types. The complete semantic review remains open in P01.
- The counts of lines and references are lexical measures, not proof of use at runtime.
- The "To decide" classes are proposals; the decision on the perimeter is R03/R14.
- Elements declared in the roadmap but not reverified here are indicated as such (§2).
