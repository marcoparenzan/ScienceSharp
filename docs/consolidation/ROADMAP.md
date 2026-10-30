# Science — lavori rimanenti e piano di completamento

> **Superseded as the suite plan by [ScienceSharp/ROADMAP.md](../../ROADMAP.md)** (2026-10-30). This file is the detailed record of the consolidation items R01–R16; global open points are in [OPENPOINTS.md](../../OPENPOINTS.md). **Moved on 2026-10-30** from `D:DevScience` into this folder; paths to project files inside it are written relative to `D:DevScience`, not to this folder.

## Scopo e attendibilità

Questo documento raccoglie il lavoro residuo trasversale dell’ecosistema Science, con particolare attenzione al consolidamento grafico in PlotSharp. Non sostituisce le roadmap dei singoli repository e non è una dichiarazione di completamento dell’intero ecosistema scientifico.

Baseline **rieseguita il 2026-10-29**: gate `--no-images`, **31/31 passi con exit code 0** più `skip-report`, report `D:\Dev\BuildArtifacts\ecosystem-validation\20261028-230541` (la baseline precedente, `20261028-215324`, è storica). `PlotSharp.Tests` riverificato a parte: 227/227. PySharp: 1507 passati, 0 falliti, **13 sospesi** (12 richiedono PostgreSQL, 1 il download di pesi pretrained): non contati come passati.

Il gate dura oltre 10 minuti. Il gate certifica lo stato della working tree a quel momento; non chiude nessuna voce R01–R16.

Controllo di versione: dal 2026-10-29 anche MathemaSharp, MatSharp, NDSharp e PlotSharp sono repository git, con un commit di baseline ciascuno (JupyterSharp e PySharp lo erano già). Target framework confermato: .NET 11 RC3, senza retargeting; restano `net10.0` solo `Ecosystem.Validation` e `Ecosystem.Validation.Tests` (vedi R06).

## 1. Punto di partenza

| Area | Risultato documentato | Cosa non è ancora completato |
|---|---|---|
| MathemaSharp | Otto notebook applicativi, 43 SVG e due dashboard migrati; helper di presentazione separati | Inventario e copertura completa dei consumatori, asset, compatibilità e precisione |
| NavierStokes | Line/scatter e FieldPlot delegati a PlotSharp; componenti campo condivisi; CLI/Web e selftest verificati | Certificazione di tutta la famiglia, notebook dell’articolo, copertura UI/accessibilità e distribuzione |
| NDSharp.Plot | Contour lineari, sampler bilineare fisico e selezione bande condivisi | Figure/Axes, palette/alpha, rendering Skia, altre categorie e distribuzione |
| PySharp/kernel | Notebook contour reale verificato; source-build opt-in separata dai pacchetti | Pacchetti aggiornati, portabilità e integrazione nativa JupyterSharp |
| JupyterSharp | Piloti e percorsi notebook esistenti verificati | Adozione completa del display e distribuzione runtime di tutte le nuove dipendenze |
| PlotSharp | Nucleo SVG e componenti campo/raster condivisi, con test di compatibilità | Contratto pubblico definitivo, inventario, licenze e release |

**Nessuna famiglia va dichiarata interamente migrata solo perché un suo renderer o notebook funziona. Nessun nuovo pacchetto è stato pubblicato nelle tranche documentate.**

## 2. Priorità e lavori da fare

Priorità: **P0** = chiarire prima di estendere il lavoro o distribuire; **P1** = chiusura dell’integrazione attuale; **P2** = estensioni successive, solo con perimetro approvato.

### P0 — perimetro, contratti e blocchi

- [ ] **R01 — Allineare le roadmap locali.** Correggere le tabelle ancora storiche: campi NavierStokes indicati come locali, NDSharp descritto prima delle ultime estrazioni, integrazioni indicate come non iniziate e conteggi obsoleti.
  - Completato quando: ogni roadmap distingue chiaramente baseline corrente, storia e residui, senza affermazioni contraddittorie.
  - **Stato 2026-10-29: eseguito per PlotSharp, MathemaSharp e MatSharp.** PlotSharp: blocco di stato corrente, D02/D03/D04, P05, dipendenze e conteggi test (70/94 → 227, verificato). MathemaSharp: baseline riconfermata e eccezione `net10.0` dichiarata. MatSharp: destinazione del contour corretta (PlotSharp, non NDSharp.Plot). Restano sezioni storiche esplicitamente etichettate (non modificate) in MathemaSharp. **Non riesaminati:** MathemaSharp dalla riga 368, PySharp/ROADMAP.md (solo ricerche mirate, nessuna voce stantia trovata), README dei progetti (es. NDSharp/README.md usa `net10.0` in un esempio). NDSharp non ha una ROADMAP propria. Spunta la casella dopo la tua revisione.
- [ ] **R02 — Chiudere la matrice sorgente → destinazione.** Inventariare API, renderer, asset, notebook e dipendenze effettive nei repository attivi; gli snapshot importati non bastano.
  - Completato quando: ogni elemento del perimetro è classificato come condiviso, adattato, mantenuto locale o escluso con motivazione.
  - **Stato 2026-10-29: matrice prodotta** in `MATRICE-SORGENTE-DESTINAZIONE.md`, a granularità file/componente su tutti i repository attivi. Non è ancora per singola API pubblica (es. `Artists.cs`, 691 righe, non scomposto) e le voci "Da decidere" attendono R03/R14. Anomalie trovate, assegnate a R09–R12: runtime VS Code con NDSharp.Plot 2.5.0 e senza PlotSharp (A1), notebook Navier con SVG salvati non rieseguiti dal gate (A2), caricamento morto del renderer legacy in 5 notebook (A3).
- [ ] **R03 — Definire il perimetro minimo di NDSharp.** Stabilire quali geometrie appartengono al core e quali capacità Figure/Axes/Skia devono restare nel backend consumatore.
  - Completato quando: esiste una lista finita di deliverable e residui intenzionali; non si continua a estrarre helper senza un obiettivo di chiusura.
  - **Stato 2026-10-29: opzione A adottata** (vedi `PERIMETRO-NDSHARP.md`); Quiver/3D da decidere in R14. Casella da spuntare dopo la tua conferma. Proposta originale: Regola in tre condizioni (funzione pura senza Skia, almeno due consumatori reali, test fissati prima), deliverable finiti N1–N6 e residui locali motivati. Raccomandata l'opzione A: il modello Figure/Axes/Artists resta in NDSharp.Plot, perché è il contratto di PySharp.Matplotlib e MatSharp.Plot e PlotSharp è solo BCL/SVG.
- [ ] **R04 — Verificare licenze e attribuzioni.** Codice estratto, font, Skia e componenti native; identificare autorizzazioni mancanti e notice necessari.
  - Completato quando: provenienza e diritto di distribuzione sono documentati per tutti gli elementi del pacchetto previsto. Autorizzare lo sviluppo non risolve automaticamente i diritti di terzi.
  - **Stato 2026-10-29: inventario prodotto in `LICENZE-ATTRIBUZIONI.md`, R04 NON chiuso.** Blocchi: PlotSharp senza licenza (L1), NavierStokes/MathemaSharp senza LICENSE (L2), MatSharp senza file LICENSE (L3), notice matplotlib/ColorBrewer/Yorick/Wistia assenti in NDSharp.Plot (L4–L5). DejaVu conforme. Servono tre decisioni dell'autore (D-L1–D-L3) e la verifica a monte delle licenze viridis/turbo.
- [ ] **R05 — Stabilizzare i contratti pubblici.** Coordinate a nodi/celle/fisiche, non finiti, maschere, limiti dimensionali/numerici, ordinamento assi e livelli, arrotondamenti e compatibilità dei default.
  - Completato quando: contratti documentati e coperti da test; restrizioni nuove e differenze accettate esplicite.
  - **Stato 2026-10-29: documentato e testato per il perimetro contour; R05 NON chiuso.** Contratti in `PlotSharp/CONTRATTI.md` (coordinate, non finiti/maschere, limiti, ordine assi/livelli, aritmetica, default, differenze da matplotlib verificate sull'oracolo). Nuovi `ContourContractTests` (12 casi; NDSharp.Plot.Tests 42/42) fissano le differenze righe/riempito. **Una correzione di codice:** `ContourArtist` righe con Z tutta non finita lanciava `InvalidOperationException` accidentale, ora non disegna nulla (come il riempito). Incoerenze trovate e **non modificate**: livelli non crescenti, assi decrescenti rifiutati solo dal riempito (matplotlib li accetta), livello `+Inf` ignorato nelle righe ma rifiutato nel riempito. Servono la tua decisione (a/b/c in §7) e, per chiudere, i contratti di Quiver/3D (R14) e la verifica della geometria/colori contro l'oracolo.
- [ ] **R06 — Chiarire target framework e precisione.** I documenti locali indicano .NET 11 RC3: verificare i target effettivi e deliberare la piattaforma supportata, senza retargeting implicito. Distinguere precisione numerica conservata da conversione double per visualizzazione.
  - Completato quando: matrice framework/host/pacchetti e policy di conversione sono pubblicate e verificate con consumer isolati.
  - **Stato 2026-10-29: matrice e politica scritte in `PlotSharp/PIATTAFORME-PRECISIONE.md`; R06 NON chiuso.** Target confermati: tutto `net11.0` (SDK RC3) tranne `Ecosystem.Validation(+Tests)` `net10.0`; nessun retargeting. Consumer isolato (feed e cache temporanei, nessun artefatto preesistente): `net11.0` su Windows x64 OK con PlotSharp risolto in transitiva; `net10.0` rifiutato (NU1202); nativi Skia presenti nel grafo per win/osx/linux ma **non eseguiti** fuori da win-x64. Politica di conversione fissata da 4 test (`PrecisionPolicyTests`: interi esatti fino a 2^53, arrotondati oltre; float32 esatto). **Scoperta:** il pacchetto `NDSharp.Plot 2.6.3-net11-preview.2` del feed locale non dipende da PlotSharp, quindi MatSharp.Plot e PySharp.Matplotlib non usano ancora il kernel condiviso (N4/R12). `PlotSharp 0.1.1` nel feed ha autore "PlotSharp" e nessuna licenza (R04/L1). **Decisioni dell'autore:** D-F1 solo `net11.0`; D-F2 provare tutte le piattaforme in futuro (R15); D-F3 (ripubblicare NDSharp.Plot con PlotSharp) rinviata. **Generic Math** applicato ai kernel di PlotSharp (`RectilinearContours<T>`, `RectilinearFieldSampler<T>`, `ContourBands<T>`, vincolo `INumber<T>`), API `double` invariate; PlotSharp.Tests 234/234 (da 227), NDSharp.Plot.Tests 46/46, NavierStokes selftest OK; `ContourArtist` e disegno restano `double`/`float` (motivi in `PIATTAFORME-PRECISIONE.md` §8). Per chiudere R06 resta l'esecuzione su Linux/macOS (futura, D-F2).

### P1 — completamento delle integrazioni

- [ ] **R07 — Chiudere NDSharp contour nel perimetro minimo.** Consolidare l’adattatore dei contour lineari e riempiti, documentando palette/alpha/raster locali e verificando livelli automatici, ripetuti, estremi, non finiti e coordinate non uniformi.
  - Completato quando: test originali e di compatibilità passano, notebook reale è eseguito, residui locali sono motivati e non duplicano il kernel condiviso.
  - **Stato 2026-10-29 (N1): test estesi, R07 NON chiuso.** `ContourBaselineTests` passa da 5 a 16 test (NDSharp.Plot.Tests 30/30). Aggiunti: livelli automatici contro l'oracolo matplotlib 3.11.2 (`MaxNLocator(n+1, min_n_ticks=1)`, 7 casi, tutti identici), livelli ripetuti (linee e riempito), alpha del riempimento, campioni non finiti nel riempito. **Differenza di contratto trovata (→ R05):** matplotlib rifiuta livelli non crescenti (`ValueError: Contour levels must be increasing`), NDSharp li accetta; nel riempito una banda a larghezza zero consuma un indice colore. Comportamento fissato da test, non modificato: decisione se rifiutare o documentare spetta a te. Restano: documentazione di palette/alpha/raster locali e la scelta su Levels non crescenti.
- [ ] **R08 — Verificare NDSharp.Notebooks e gli esempi pertinenti.** Non limitarsi al piccolo notebook contour; identificare ed eseguire gli esempi che consumano le API migrate.
  - Completato quando: build/test e output funzionali dei notebook selezionati sono verificati con report e dipendenze registrate.
  - **Stato 2026-10-29 (N2): parziale, R08 NON chiuso.** `NDSharp.Notebooks.Tests` 15/15, ma verifica solo `Validation.SampleN` compilati e che i 14 `.ipynb` abbiano output vuoti: **non esegue i notebook**. I 14 notebook dichiarano `#r "nuget: NDSharp.Plot, 2.5.0"` (versione senza PlotSharp: A1) e il kernel C# di JupyterNet ignora `#r nuget:`, quindi non sono eseguibili lì così come sono. Prova eseguita (non certificazione dell'host dichiarato): celle di `11-line-plot` e `12-heatmap` su copie temporanee con i `#r nuget` sostituiti da riferimenti alla build corrente (NDSharp.Plot, NDSharp, PlotSharp, SkiaSharp 3.119.0 + nativo win-x64), kernel C# JupyterNet: exit 0, nessun errore; i PNG prodotti (640×480, firma valida) sono stati poi eliminati e non ispezionati visivamente. Notebook contour (`02-contours-kernel`) già eseguito dal gate nel kernel PySharp reale. **Manca:** eseguire i notebook nell'host dichiarato (Polyglot Notebooks/VS Code, non pilotabile da qui) con la versione di pacchetto corretta, e decidere se aggiornare i pin 2.5.0 (A1/R12).
- [x] **R09 — Chiudere la certificazione NavierStokes.** Inventario dei report e notebook dell’articolo, API pubbliche residue, input fuori contratto e percorsi UI non coperti.
  - Completato quando: tutto il perimetro concordato ha prove di integrazione; smoke UI e selftest numerico restano evidenze distinte. Avvio/stop non certifica convergenza o frequenza di shedding.
  - **Status 2026-10-29 (closed within the agreed perimeter):** `Articoli/2026.10 NavierStokes/CERTIFICATION.md`. Separate evidence: `ns selftest` (cavity RMSE 0.0207 vs Ghia, Strouhal 0.188, 12 new input-rejection checks); live Web smoke (4 Playwright scenarios, exit 0, no screenshots); unmodified notebook executed in JupyterSharp (exit 0, 0 error outputs; needed new `display`/`HTML` helpers in the JupyterSharp C# kernel). Out-of-range input in the Core API and CLI now fails fast (author-approved). No convergence or accuracy claim. Residuals: not run in Polyglot Notebooks (declared host), saved notebook outputs not refreshed (A2 open), no Reynolds upper bound for the cylinder.
- [ ] **R10 — Completare il perimetro MathemaSharp.** Classificare notebook, helper legacy e asset rimasti; migrare quelli pertinenti o motivarne la conservazione. Lab/Docs non richiedono dipendenze artificiali dove non esiste un renderer locale.
  - Completato quando: inventario completo, output e tabelle/KPI preservati, renderer duplicati rimossi o delegati nel perimetro.
- [ ] **R11 — Integrare display/runtime JupyterSharp.** Verificare caricamento assembly, MIME SVG/HTML/PNG, host, kernel, sample e runtime dell’estensione VS Code.
  - Completato quando: esecuzione nell’host JupyterSharp reale con dipendenze coerenti e output verificati. Il notebook JupyterNet/PySharp source-build non è una prova equivalente.
- [ ] **R12 — Rendere riproducibile la distribuzione delle dipendenze.** Mantenere separati pacchetti e source-build, evitare DLL vecchie o copie divergenti, verificare restore e consumer isolato.
  - Completato quando: una build pulita funziona con una sola strategia dichiarata per ogni percorso, senza affidarsi ad artefatti locali preesistenti.
- [ ] **R13 — Completare la matrice host e accessibilità concordata.** Renderer VS Code, altri browser previsti, tooltip nativi e campioni sovrapposti; contrasto SVG, focus, navigazione tastiera, stati UI e dispositivi touch.
  - Completato quando: casi supportati e limitazioni sono espliciti e verificati. I controlli a 360×800 e sui testi HTML selezionati non sono un audit completo né una prova su telefoni reali.

### P2 — estensioni e release

- [ ] **R14 — Decidere sulle altre categorie NDSharp.** Barre raggruppate/stacked, istogrammi, quiver avanzato, layout/tick/font, artist e 3D: conservarli, adattarli o escluderli esplicitamente.
  - Completato quando: ogni categoria ha una decisione e, se inclusa, test e consumer dimostrati. Non è richiesto migrare tutto solo per uniformità.
- [ ] **R15 — Verificare il backend raster sulle piattaforme supportate.** Dipendenze native, font, DPI e alpha; distinguere encoder RGB8 già condiviso da un backend Skia/Figure completo.
  - Completato quando: installazione ed export funzionano sulle piattaforme dichiarate, con confronti pixel e tolleranze motivate.
- [ ] **R16 — Preparare CI e release.** Versionamento, policy breaking changes, notice, documentazione installazione, audit dipendenze e smoke del pacchetto.
  - Completato quando: tutti i blocchi del perimetro di release sono chiusi e un consumer pulito usa il pacchetto previsto. Pubblicazione e installazione globale restano attività separate da eseguire su richiesta esplicita.

## 3. Ordine operativo consigliato

1. R01–R03: riallineare lo stato e fissare il perimetro NDSharp.
2. R04–R06 in parallelo alla documentazione dei contratti, senza distribuire codice con diritti irrisolti.
3. R07–R08: chiudere la famiglia contour e gli esempi pertinenti.
4. R09–R10: chiudere il perimetro dei consumatori già migrati.
5. R11–R13: host, dipendenze e qualità d’uso.
6. R14–R16: solo le estensioni deliberate, poi preparazione della release.

Ogni tranche deve indicare quali checkbox chiude. Una nuova API o un nuovo test, da soli, non chiudono una famiglia.

## 4. Criterio comune di completamento di un consumatore

- [ ] Repository attivo, baseline e componenti identificati.
- [ ] API usate e differenze di compatibilità inventariate.
- [ ] Dipendenza o facade inserita senza dipendenze inverse dal core verso host/numerica.
- [ ] Build e test del consumatore riusciti.
- [ ] Esempio reale eseguito nell’host dichiarato.
- [ ] Output numerici, grafici e di presentazione verificati nel perimetro.
- [ ] Duplicati rimossi/delegati oppure residui locali deliberati.
- [ ] Installazione e dipendenze riproducibili.
- [ ] Roadmap e istruzioni aggiornate con report e limitazioni.

## 5. Modalità di lavoro e verifiche

- Una modifica circoscritta per tranche, con build/test mirati dopo ogni correzione.
- Gate completo ai punti di consolidamento, non dopo ogni piccolo helper.
- Default operativo **senza nuove immagini di revisione**: verifiche geometriche, pixel e raster in memoria, report JSON e controlli browser.
- Solo se serve una valutazione visiva: uno o due esempi rappresentativi, non gallery massicce. Gli output funzionali incorporati nei notebook sono distinti dagli screenshot di revisione.
- Conservare evidenze recenti; non usare output salvati o report obsoleti come prova di una nuova esecuzione.
- Test sospesi e warning sempre dichiarati: quelli PostgreSQL/download pretrained richiedono un ambiente dedicato, non vanno contati come passati.

Gate documentato, da eseguire nella cartella `MathemaSharp`:

```powershell
dotnet run --file ops/ValidateEcosystem.cs -- --no-images
```

## 5-bis. Punti da discutere (rinviati dall'autore, 2026-10-29)

D-L1, D-L2 e D-L3 sono stati decisi e applicati lo stesso giorno (MIT su tutto, titolare Marco Parenzan, attribuzione matplotlib; vedi `LICENZE-ATTRIBUZIONI.md` §7). Gli altri punti non sono decisi e non è stata fatta alcuna modifica in attesa.

- ~~**D-L1/D-L2/D-L3**~~ — fatti: LICENSE nei repository mancanti, metadati MIT, `THIRD-PARTY-NOTICES.md` in NDSharp.Plot. Residui: cividis/twilight non verificate, audit di `src/imports/*`, notice OpenCvSharp4.
- **Livelli e assi non standard** — deciso (c): lasciare com'è e dichiarare le differenze (`PlotSharp/CONTRATTI.md` §7). Nessuna modifica al codice.
- **D-F3** — deciso: non ora. Nessuna ripubblicazione di NDSharp.Plot; N4/R12 restano aperti.
- **Pin notebook** — era: lasciare `NDSharp.Plot 2.5.0` finché D-F3 non è sciolta. **Cambiato il 2026-10-30:** nessun pacchetto NDSharp è su nuget.org (verificato), quindi il pin a 2.5.0 non proteggeva nessuna compatibilità pubblica ed era solo una vecchia versione del feed locale. I 14 notebook ora puntano alle versioni correnti del feed (NDSharp 2.8.1, Frame 2.5.1, Plot 2.6.3, Image 2.5.1, Wavelets 2.5.1, tutte `-net11-preview`), impostate in `NDSharp.Notebooks/Program.cs`; tutti e 14 passano, `12-heatmap` incluso. D-F3 (ripubblicare) resta non decisa.
- **Checkbox R01/R02/R03** — ancora da discutere.
- **Prossimo passo** — deciso: R09 (certificazione NavierStokes).

## 6. Riferimenti

- `PlotSharp/ROADMAP.md`: milestone prodotto P01–P09 e famiglie D01–D04; le note di baseline recenti prevalgono sulle tabelle storiche non ancora riallineate.
- `MathemaSharp/ROADMAP.md`: gate e integrazioni scientifiche.
- `MathemaSharp/ops/inventory/ndsharp-plot-contract.json`: inventario/contratto NDSharp.
- `MathemaSharp/ops/validation/ndsharp-contour-notebook/report.json`: verifica del notebook contour nel kernel reale.
- Roadmap dei singoli progetti: lavoro scientifico e linguistico fuori dal perimetro di questo consolidamento grafico.
