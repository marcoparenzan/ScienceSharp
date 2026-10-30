# Perimetro minimo di NDSharp.Plot (R03) — proposta da approvare

Stato: **opzione A adottata il 2026-10-29** (su indicazione dell'autore "procedi" dopo la proposta; Quiver e 3D restano "locali" in attesa di R14). Nessun codice modificato per R03. Dati rilevati il 2026-10-29 sui sorgenti attivi (vedi `MATRICE-SORGENTE-DESTINAZIONE.md`).

## 1. Il problema

Le estrazioni fatte finora (contour lineari, sampler, bande) sono riuscite, ma senza un confine dichiarato si può continuare a estrarre helper senza un punto di arrivo. Serve una regola che dica cosa va in PlotSharp, cosa resta in NDSharp.Plot e quando ci si ferma.

## 2. Cosa dicono i dati

NDSharp.Plot espone 40 tipi pubblici. Usi misurati nei consumatori (occorrenze lessicali, non chiamate a runtime):

| Gruppo | Tipi | PySharp.Matplotlib | MatSharp.Plot | Test/notebook ND |
|---|---|---|---|---|
| Modello Figure/Axes | `Figure`, `Axes`, `GridCell`, `Legend`, `Colorbar`, `SubplotParams` | 25 / 31 / 15 / 7 / 9 / 1 | 6 / 9 / 3 / 7 / 2 / 0 | usati |
| Artists | `Line2D`, `Scatter`, `Patch` e derivati, `TextArtist`, `ImageArtist`, `FancyArrow`, `CoordSpace` | 13–42 ciascuno | 1–7 | `Line2D`, `ImageArtist` |
| Colore | `Colormap`, `Colors` | 24 / 16 | 7 / 6 | usati |
| Contour | `ContourArtist` | 5 | 5 | 6 |
| Quiver | `Quiver` | 0 | 3 | 3 |
| 3D | `Line3D`, `Scatter3D`, `Poly3D`, `Text3D`, `Artist3D` | 1 ciascuno | 0 | 0 |
| Testo/tick | `Fonts`, `TextMetrics`, `MathText`, `Ticks`, `Labels` | 0–2 | 0 | 1 |

Conseguenze:

1. **Il modello Figure/Axes/Artists è il contratto di NDSharp.Plot**, non un dettaglio: PySharp.Matplotlib (5 file, 2162 righe) e MatSharp.Plot (3 file, 929 righe) sono costruiti sopra. Spostarlo cambierebbe due librerie a valle.
2. **PlotSharp non può ospitarlo senza cambiare natura.** Oggi è solo BCL, indipendente da host e da Skia, con output SVG/HTML. Il modello di NDSharp renderizza su Skia (SkiaSharp 3.119.0 più asset nativi).
3. Il 3D è usato solo da PySharp, una volta per tipo. `Ticks.AutoLevels` ha forma matplotlib e il contratto vieta di sostituirla con `NiceTicks`.

## 3. Regola proposta

Un componente va in PlotSharp **solo se soddisfa tutte e tre** le condizioni:

1. È una funzione pura da dati numerici a primitive geometriche o a byte: nessun `SKColor`, nessun oggetto di modello, nessuna dipendenza da Skia o dall'host.
2. Ha **almeno due consumatori reali oggi** (non ipotetici).
3. Ha test di compatibilità fissati **prima** dello spostamento, con la stessa aritmetica del legacy.

Tutto il resto resta nel repository consumatore. Una nuova estrazione richiede un obiettivo scritto che dimostri le tre condizioni.

## 4. Applicazione ai componenti

| Componente | Esito | Motivo |
|---|---|---|
| Contour lineari, sampler fisico, selezione bande | **Già condiviso** | Soddisfano la regola (NavierStokes e NDSharp). |
| `Ticks` / `AutoLevels` | Locale | Un solo consumatore (`Contour`); algoritmo matplotlib distinto da `NiceTicks` per contratto. |
| `Colormap`, `Colors` | Locale | Registry nominale in stile matplotlib, 24 usi in PySharp; `ColorPalette` ha solo preset a 4/8/9 stop. Semantiche diverse, non sovrapponibili. |
| `Figure`, `Axes`, `GridCell`, `Legend`, `Colorbar`, `SubplotParams` | Locale | Contratto dei due adattatori a valle; richiede Skia. |
| `Artist` e derivati (`Line2D`, `Scatter`, `Patch*`, `TextArtist`, `ImageArtist`, `FancyArrow`) | Locale | Come sopra. |
| `Text`, `Fonts`, `TextMetrics`, `MathText` | Locale | Metriche su Skia e font DejaVu con licenza distinta. |
| `Quiver` | Locale, rivalutabile in R14 | Un solo consumatore effettivo (MatSharp); unità punti/DPI diverse da quelle in pixel di PlotSharp. |
| `Plot3D` e tipi 3D | Locale; **escluso da PlotSharp** | Solo PySharp, un uso per tipo; PlotSharp non ha 3D. |
| Backend Skia / PNG con alpha | Locale | PlotSharp condivide solo l'encoder RGB8. |

## 5. Deliverable finiti per chiudere NDSharp

Quando sono tutti completati, la famiglia NDSharp è chiusa nel perimetro; i residui di §4 sono intenzionali.

| ID | Deliverable | Voce roadmap |
|---|---|---|
| N1 | Contour lineari e riempiti: livelli automatici, ripetuti, estremi, non finiti, coordinate non uniformi coperti da test; palette/alpha/raster locali documentati | R07 |
| N2 | Esecuzione e verifica di `NDSharp.Notebooks` `11-line-plot` e `12-heatmap` più il notebook contour in `MathemaSharp/notebooks/NDSharp/pysharp/`, con report | R08 |
| N3 | Contratto pubblico dei kernel condivisi usati da NDSharp (assi, livelli, non finiti, ordinamento) documentato e testato | R05 |
| N4 | Il pacchetto NDSharp.Plot dichiara PlotSharp come dipendenza; restore e uso in un consumer isolato | R12 |
| N5 | Notice per Skia e font DejaVu; provenienza del codice estratto | R04 |
| N6 | Il confine di §3–§4 scritto in `PlotSharp/ARCHITECTURE.md` e nel README di NDSharp | questa voce |

Nessun altro helper viene estratto finché N1–N6 non sono chiusi.

Avanzamento 2026-10-29: **N1 parziale** (test estesi 5 → 16, livelli automatici allineati a matplotlib; restano documentazione palette/alpha/raster e la scelta sui livelli non crescenti), **N2 parziale** (celle di 11/12 eseguite in JupyterNet contro la build corrente; manca l'esecuzione nell'host dichiarato), **N3 parziale** (livelli/non finiti/coordinate coperti; ordinamento assi e arrotondamenti no), N4–N6 non iniziati (N5 inventariato in `LICENZE-ATTRIBUZIONI.md`).

## 6. Decisione richiesta

- **A. Confine come proposto (consigliata).** NDSharp.Plot mantiene modello e backend Skia; PlotSharp resta il nucleo di geometria e SVG. Costo basso, nessun cambio per PySharp.Matplotlib e MatSharp.Plot.
- **B. Portare Figure/Axes/Artists in PlotSharp.** Richiede un nuovo backend SVG per l'intero modello o l'ingresso di Skia nel core. Costo alto e cambia due librerie a valle; rompe l'indipendenza da Skia dichiarata.
- **C. Come A, più un futuro pacchetto separato** `PlotSharp.Skia` per il backend raster. Rimandato: si valuta in R15 con dati su piattaforme e font.

Cosa resta da decidere a prescindere: se `Quiver` e 3D vanno dichiarati "esclusi" o solo "locali" (R14).

## 7. Limiti

- Gli usi sono conteggi lessicali dei nomi di tipo; due tipi con lo stesso nome in altri contesti potrebbero gonfiare i numeri.
- Non ho misurato quante classi di PySharp.Matplotlib passano dalla superficie pubblica alla reflection.
- La condizione 3 della regola presuppone di poter congelare i test prima di uno spostamento; per `Quiver` va verificato in R14.
