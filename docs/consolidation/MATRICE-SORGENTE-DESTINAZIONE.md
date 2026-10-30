# Matrice sorgente → destinazione (R02)

Rilevata il 2026-10-29 sui **repository attivi**, non sugli snapshot `PlotSharp/src/imports/` (l'inventario CSV di PlotSharp, 148 file, descrive solo quelli). Metodo: lettura dei sorgenti e ricerche lessicali con conteggi misurati; nessuna analisi semantica API per API.

**Classi:** **Condiviso** = il codice vive in PlotSharp e il consumatore lo chiama; **Adattato** = facade che conserva la firma storica sopra PlotSharp; **Locale** = resta nel repository di origine, con motivazione; **Escluso** = fuori perimetro; **Da decidere** = serve una tua decisione (R03/R14), con proposta.

## 1. Anomalie emerse (da leggere per prime)

| # | Evidenza | Impatto | Voce |
|---|---|---|---|
| A1 | `JupyterSharp/vscode-extension/host/kernels/pysharp` contiene `NDSharp.Plot.dll` e `PySharpLib.Matplotlib.dll` **v2.5.0.0 (2026-10-24)**; i sorgenti sono 2.6.3-net11-preview.2 e 2.5.1-net11-preview.2. Nessuna `PlotSharp.dll` nel runtime. | Il runtime dell'estensione non contiene nessuno dei contour condivisi: i risultati del gate non lo riguardano. `host/` è ignorato da git (artefatto di build). | R11, R12 |
| A2 | `Articoli/.../notebooks/NavierStokes.ipynb` contiene 6 SVG salvati e referenzia `NavierStokes.Core.dll` in `bin/Release/net11.0`. Nessun passo del gate lo esegue. | Gli output potrebbero essere precedenti alla migrazione a PlotSharp. Non verificato. | R09 |
| A3 | Cinque notebook (`Core/01,02,04,06`, `NDSharp/01`) caricano `MathemaSharp.csx`, che carica il renderer legacy `Charts.csx`, ma non chiamano mai `Chart.Lines/Panels/Stems`. | Caricamento morto: candidato alla rimozione. `PlotSharpCharts.csx` dichiara però che il legacy "remains for custom ticks and other helpers": verificare prima di togliere. | R10 |
| A4 | `NDSharp.Notebooks` genera 13 notebook; solo `11-line-plot` e `12-heatmap` disegnano (Figure/Line2D/ImageArtist). Nessuno copre i contour. | Il notebook contour reale è un altro, sotto `MathemaSharp/notebooks/NDSharp/pysharp/`. R08 deve coprire entrambi. | R08 |
| A5 | `NavierStokes.Core/Charts.cs:116` commenta "local field/PNG renderers remain below/above", ma lo stesso file delega a `NodeFieldPlot`, `BilinearRgbSampler`, `RgbPngEncoder`. | Commento di codice stantio, non un difetto funzionale. | R01 |
| A6 | `PlotSharp/ops/inventory/*.csv` (strumento `PlotSharp.Inventory`) analizza gli snapshot, non i repository attivi. | Questa matrice è manuale. Se serve rigenerabile, va esteso lo strumento. | R02 |

## 2. PlotSharp (destinazione condivisa)

Dipendenze: solo BCL, versione `0.1.1-net11-preview.1`. Componenti **verificati nei sorgenti**: `Charts` (LineChart, `MarchingSquares`, `NodeFieldPlot`), `RectilinearContours`, `ContourKernel`, `RectilinearFieldSampler`, `ContourBands`, `ColorPalette`, `FieldColorLimits`, `BilinearRgbSampler`, `RgbPngEncoder`, `NodeFieldOptions`. Layout nodi, overlay frecce e colorbar a gradiente sono documentati in `PlotSharp/ROADMAP.md`, non riverificati qui.

Non presenti: Figure/Axes/Artists, backend Skia, 3D, istogrammi, barre raggruppate, adattamento NDArray (vedi §4).

## 3. NavierStokes (`Articoli/2026.10 NavierStokes`)

| Elemento | Classe | Evidenza / motivazione |
|---|---|---|
| `Charts.LineChart`, `Series`, opzioni | Adattato | `Charts.cs:116-126` → `PlotSharp.Charts.LineChart/Series`. Clip/layout e validazione differiscono per scelta (roadmap PlotSharp). |
| `Charts.FieldPlot`, `FieldPlotOptions` | Adattato | `Charts.cs:74-78` → `PlotSharp.Charts.NodeFieldPlot`. |
| `Charts.ColorMap` | Adattato | `Charts.cs:29-33` → `PlotSharp.ColorPalette`. |
| `FieldToPng` | Condiviso | `Charts.cs:47-51`: limiti colore, sampler bilineare, encoder RGB8 di PlotSharp. |
| `Charts.MarchingSquares` (tuple) | Adattato | `Charts.cs:89-93`, con `preserveDegenerateSegments: true` per compatibilità. |
| `Reports.cs` (88 righe) | Consumatore | Chiama `Charts.FieldPlot`. |
| `CavitySolver`, `CylinderLbm`, `Scenarios`, `SimulationGrids` | Escluso | Numerica, non grafica. Verificata dal selftest, non dal gate grafico. |
| `Web/Shared/Chart.razor` (9 righe), `Kpi.razor` (6) | Locale | Host UI Blazor: mostra SVG, non lo genera. Kpi non è motore grafico. |
| Pagine Web (`Home`, `Tubo`, `Vento`, `Quadro`, `Fischio`) | Consumatore | Coperte da smoke UI/mobile/cancellazione nel gate; non è un audit di accessibilità. |
| `Cli/Program.cs`, `SelfTest.cs` | Consumatore | Selftest numerico nel gate. |
| `notebooks/NavierStokes.ipynb` | **Non verificato** | Vedi A2. |

## 4. NDSharp.Plot (`NDSharp/src/NDSharp.Plot`, v2.6.3-net11-preview.2)

Dipendenze: PlotSharp (ProjectReference), SkiaSharp 3.119.0 con asset nativi Linux/macOS, font DejaVu (licenza distinta).

| File (righe) | Classe | Motivazione / proposta |
|---|---|---|
| `Contour.cs` (115) – geometria linee | Condiviso | `:70` → `RectilinearContours.Trace`. Convenzioni ND (coordinate fisiche non uniformi, segmenti nulli) preservate. |
| `Contour.cs` – sampler e selezione bande | Condiviso | `:88-89` → `RectilinearFieldSampler`, `ContourBands`. |
| `Contour.cs` – palette, alpha, bitmap, Skia | Locale | Dipendono dal backend Skia; PlotSharp non ha backend raster completo. |
| `Ticks.cs` (118) – `AutoLevels` | Locale | Forma matplotlib (`fineSteps`); il contratto avverte di non sostituirla con `NiceTicks`. |
| `Colormap.cs` (130), `Colormaps.g.cs` (66) | Da decidere (R03) | Registry in stile matplotlib; `ColorPalette` di PlotSharp ha preset a 4/8/9 stop. Proposta: Locale. |
| `Figure.cs` (225), `FigureExtensions.cs` (37), `Axes.cs` (623), `Artists.cs` (691) | Da decidere (R03) | Modello Figure/Axes/Artists e renderer PNG su Skia: PlotSharp non ha equivalente. Proposta: Locale nel backend consumatore. |
| `Quiver.cs` (89) | Da decidere (R14) | PlotSharp ha un quiver di base con unità pixel; qui punti/DPI. |
| `Plot3D.cs` (378) | Da decidere (R14) | PlotSharp non ha 3D. Proposta: Locale o escluso. |
| `Text.cs` (139) e font | Locale | Metriche testo su Skia; licenza DejaVu da conservare (R04). |
| Test: `ContourBaselineTests` (76), `HighLevelTests` (124), `TickBaselineTests` (17) | Locale | 19 test passati nel contratto del 2026-10-28; non riverificati separatamente oggi (il gate li include). |
| `NDSharp.Notebooks` (`Program.cs`, `Validation.g.cs`) | Locale | Vedi A4. |

## 5. Adattatori a valle di NDSharp.Plot

| Componente | Dimensione | Classe | Note |
|---|---|---|---|
| `PySharp/src/PySharpLib.Matplotlib` | 5 file, 2162 righe, 257 riferimenti a tipi NDSharp.Plot | Locale | API tipo matplotlib sopra NDSharp.Plot. Referenzia sia il sorgente sia il pacchetto (`PackageReference` e `ProjectReference`): è la doppia strategia di R12. |
| `MatSharp/src/MatSharpLib.Plot` | 3 file, 929 righe, 112 riferimenti | Locale | API MATLAB-like sopra NDSharp.Plot (`PackageReference`). |
| Notebook PySharp con matplotlib | 0 trovati sotto `PySharp/` | n/a | I due notebook gemelli matplotlib stanno in MathemaSharp (§6). |

## 6. MathemaSharp

39 notebook: **11** con grafici PlotSharp, **2** con matplotlib (PySharp), **26** senza grafici.

| Elemento | Classe | Evidenza / motivazione |
|---|---|---|
| Otto notebook del manifest (`Core/03`, `TimeSeries/06–10`, scenari A1, D1; 43 SVG) | Condiviso (via facade source-build) | `ops/migrated-notebooks.json`; caricano `MathemaSharp.PlotSharp.csx`. |
| `Ecosystem/01`, `Ecosystem/03` | Condiviso | Piloti: `01` da pacchetto NuGet, `03` con facade opt-in. |
| `NDSharp/pysharp/02-contours-kernel` | Condiviso | Contour reale nel kernel source-build. |
| `PlotSharpCharts.csx` (11), `MathemaSharp.PlotSharp.csx` (8), `PlotSharpSpectrum.csx` (5) | Adattato | Facade: `Chart.Lines/Panels/Stems` delegano a PlotSharp; mantengono la firma storica. |
| `Presentation.csx` (62): `Table`, `Kpi`, `Tile` | Locale | Presentazione host, non motore grafico; caricata da legacy e nuovo bootstrap. |
| `Charts.csx` legacy (122): `Chart.Lines/Panels/Stems` | Locale-legacy | Usato solo come helper per ticks personalizzati (dichiarato). 5 notebook lo caricano senza usarlo (A3). Proposta: rimuovere il caricamento morto, poi decidere sui ticks. |
| `A1/D1-*-pysharp.ipynb` | Locale | Gemelli PySharp/matplotlib: la concordanza numerica C#↔PySharp è protetta da test. |
| Altri 26 notebook | Escluso | Nessun grafico. |
| App `Lab` (2 file), `Docs` (11) | Escluso | Nessun renderer locale (scan lessicale, non certificazione degli asset). |

## 7. JupyterSharp

| Elemento | Classe | Evidenza |
|---|---|---|
| `Display.Image(byte[], mime)` (`Kernels.CSharp/Display.cs:17`), costanti MIME `image/png` e `image/svg+xml` (`Protocol/Messages.cs`) | Locale | Meccanismo generico: nessun riferimento a PlotSharp nei sorgenti. |
| 8 notebook in `samples/` | Escluso | Nessuno disegna grafici. |
| Runtime `vscode-extension/host/kernels/pysharp` | Anomalia | Vedi A1. |

## 8. Esclusi

`PlotSharp/src/imports/**` (copie immutabili di MathemaSharp, NavierStokes, NDSharp), `**/.ralfai/undo/**`, `refs/` di MathemaSharp.

## 9. Limiti di questa matrice

- Granularità **file/componente**, non API pubblica per API: Artists.cs (691 righe) non è scomposto nei suoi tipi. La revisione semantica completa resta aperta in P01.
- I conteggi di righe e riferimenti sono misure lessicali, non prova di uso a runtime.
- Le classi "Da decidere" sono proposte; la decisione sul perimetro è R03/R14.
- Gli elementi dichiarati in roadmap ma non riverificati qui sono indicati come tali (§2).
