# Minimum perimeter of NDSharp.Plot (R03) — proposal to approve

Status: **option A adopted on 2026-10-29** (on the author's "proceed" after the proposal; Quiver and 3D remain "local" pending R14). No code changed for R03. Data taken on 2026-10-29 on the active sources (see `MATRICE-SORGENTE-DESTINAZIONE.md`).

## 1. The problem

The extractions made so far (linear contours, sampler, bands) succeeded, but without a declared boundary one can keep extracting helpers without an end point. A rule is needed that says what goes into PlotSharp, what stays in NDSharp.Plot and when to stop.

## 2. What the data says

NDSharp.Plot exposes 40 public types. Uses measured in the consumers (lexical occurrences, not runtime calls):

| Group | Types | PySharp.Matplotlib | MatSharp.Plot | ND tests/notebooks |
|---|---|---|---|---|
| Figure/Axes model | `Figure`, `Axes`, `GridCell`, `Legend`, `Colorbar`, `SubplotParams` | 25 / 31 / 15 / 7 / 9 / 1 | 6 / 9 / 3 / 7 / 2 / 0 | used |
| Artists | `Line2D`, `Scatter`, `Patch` and derivatives, `TextArtist`, `ImageArtist`, `FancyArrow`, `CoordSpace` | 13–42 each | 1–7 | `Line2D`, `ImageArtist` |
| Colour | `Colormap`, `Colors` | 24 / 16 | 7 / 6 | used |
| Contour | `ContourArtist` | 5 | 5 | 6 |
| Quiver | `Quiver` | 0 | 3 | 3 |
| 3D | `Line3D`, `Scatter3D`, `Poly3D`, `Text3D`, `Artist3D` | 1 each | 0 | 0 |
| Text/ticks | `Fonts`, `TextMetrics`, `MathText`, `Ticks`, `Labels` | 0–2 | 0 | 1 |

Consequences:

1. **The Figure/Axes/Artists model is NDSharp.Plot's contract**, not a detail: PySharp.Matplotlib (5 files, 2162 lines) and MatSharp.Plot (3 files, 929 lines) are built on top of it. Moving it would change two downstream libraries.
2. **PlotSharp cannot host it without changing nature.** Today it is BCL only, independent of host and Skia, with SVG/HTML output. NDSharp's model renders on Skia (SkiaSharp 3.119.0 plus native assets).
3. 3D is used only by PySharp, once per type. `Ticks.AutoLevels` has the matplotlib form and the contract forbids replacing it with `NiceTicks`.

## 3. Proposed rule

A component goes into PlotSharp **only if it satisfies all three** conditions:

1. It is a pure function from numerical data to geometric primitives or bytes: no `SKColor`, no model object, no dependency on Skia or the host.
2. It has **at least two real consumers today** (not hypothetical).
3. It has compatibility tests fixed **before** the move, with the same arithmetic as the legacy.

Everything else stays in the consumer repository. A new extraction requires a written objective that demonstrates the three conditions.

## 4. Application to the components

| Component | Outcome | Reason |
|---|---|---|
| Linear contours, physical sampler, band selection | **Already shared** | They satisfy the rule (NavierStokes and NDSharp). |
| `Ticks` / `AutoLevels` | Local | A single consumer (`Contour`); matplotlib algorithm distinct from `NiceTicks` by contract. |
| `Colormap`, `Colors` | Local | Named matplotlib-style registry, 24 uses in PySharp; `ColorPalette` has only 4/8/9-stop presets. Different semantics, not overlappable. |
| `Figure`, `Axes`, `GridCell`, `Legend`, `Colorbar`, `SubplotParams` | Local | Contract of the two downstream adapters; requires Skia. |
| `Artist` and derivatives (`Line2D`, `Scatter`, `Patch*`, `TextArtist`, `ImageArtist`, `FancyArrow`) | Local | As above. |
| `Text`, `Fonts`, `TextMetrics`, `MathText` | Local | Metrics on Skia and DejaVu fonts with a separate licence. |
| `Quiver` | Local, reassessable in R14 | A single effective consumer (MatSharp); points/DPI units different from PlotSharp's pixel ones. |
| `Plot3D` and 3D types | Local; **excluded from PlotSharp** | Only PySharp, one use per type; PlotSharp has no 3D. |
| Skia backend / PNG with alpha | Local | PlotSharp shares only the RGB8 encoder. |

## 5. Finite deliverables to close NDSharp

When all are completed, the NDSharp family is closed within the perimeter; the leftovers of §4 are intentional.

| ID | Deliverable | Roadmap item |
|---|---|---|
| N1 | Linear and filled contours: automatic, repeated, extreme, non-finite levels, non-uniform coordinates covered by tests; local palette/alpha/raster documented | R07 |
| N2 | Execution and verification of `NDSharp.Notebooks` `11-line-plot` and `12-heatmap` plus the contour notebook in `MathemaSharp/notebooks/NDSharp/pysharp/`, with report | R08 |
| N3 | Public contract of the shared kernels used by NDSharp (axes, levels, non-finite, ordering) documented and tested | R05 |
| N4 | The NDSharp.Plot package declares PlotSharp as a dependency; restore and use in an isolated consumer | R12 |
| N5 | Notices for Skia and DejaVu font; provenance of the extracted code | R04 |
| N6 | The boundary of §3–§4 written in `PlotSharp/ARCHITECTURE.md` and in NDSharp's README | this item |

No other helper is extracted until N1–N6 are closed.

Progress 2026-10-29: **N1 partial** (extended tests 5 → 16, automatic levels aligned with matplotlib; remaining: palette/alpha/raster documentation and the choice on non-increasing levels), **N2 partial** (cells of 11/12 run in JupyterNet against the current build; execution in the declared host is missing), **N3 partial** (levels/non-finite/coordinates covered; axis order and roundings not), N4–N6 not started (N5 inventoried in `LICENZE-ATTRIBUZIONI.md`).

## 6. Decision requested

- **A. Boundary as proposed (recommended).** NDSharp.Plot keeps the model and the Skia backend; PlotSharp remains the geometry and SVG core. Low cost, no change for PySharp.Matplotlib and MatSharp.Plot.
- **B. Bring Figure/Axes/Artists into PlotSharp.** Requires a new SVG backend for the whole model or Skia entering the core. High cost and changes two downstream libraries; breaks the declared independence from Skia.
- **C. As A, plus a future separate package** `PlotSharp.Skia` for the raster backend. Postponed: to be assessed in R15 with data on platforms and fonts.

What remains to be decided regardless: whether `Quiver` and 3D are to be declared "excluded" or only "local" (R14).

## 7. Limits

- The uses are lexical counts of type names; two types with the same name in other contexts could inflate the numbers.
- I did not measure how many PySharp.Matplotlib classes pass from the public surface to reflection.
- Condition 3 of the rule presupposes being able to freeze the tests before a move; for `Quiver` this is to be verified in R14.
