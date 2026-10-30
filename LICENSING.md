# ScienceSharp — Licensing

Not legal advice. This is the consolidated state; the detailed inventory is `docs/consolidation/LICENZE-ATTRIBUZIONI.md` (Italian, with the
English resolution in section 7).

## Decision

**MIT, Copyright (c) 2026 Marco Parenzan, on every project** (MathemaSharp, NDSharp, PlotSharp, PySharp, MatSharp,
JupyterSharp, ScienceSharp, NavierStokes). Every repo has a `LICENSE` file and the packages declare
`PackageLicenseExpression` MIT with the author.

The code was written with generative AI only; no third-party contributors were reported.

## What is not the author's own code

| Component | Licence | Where | State |
| --- | --- | --- | --- |
| matplotlib-derived behaviour and colormaps | matplotlib License (PSF-style): keep copyright, licence text and a summary of changes | NDSharp.Plot | Done: full text and summary in `NDSharp/src/NDSharp.Plot/THIRD-PARTY-NOTICES.md`, packed in the package |
| ColorBrewer maps | Apache-style | NDSharp.Plot | Text in the notice; Apache-2.0 full text by URL (L2) |
| `gist_gray` and related maps (Yorick/Gist) | BSD-style, entire notice required | NDSharp.Plot | Done in the notice |
| Wistia | MIT | NDSharp.Plot | Done |
| viridis, plasma, magma, inferno | CC0 (BIDS) | NDSharp.Plot | Done |
| turbo | Apache-2.0 (Google LLC) | NDSharp.Plot | Done, URL only (L2) |
| cividis, twilight | not verified | NDSharp.Plot | **Open (L1)** |
| DejaVu fonts | DejaVu licence | NDSharp.Plot | Packed as `LICENSE_DEJAVU` |
| SkiaSharp | MIT | NDSharp.Plot | Dependency |
| OpenCvSharp4 / OpenCV | Apache-2.0 | NDSharp.Image, PySharp.Cv2 | Notices missing (L4) |
| TorchSharp / libtorch | MIT / BSD-style | PySharp.Torch | Not collected in a notice file (L6) |
| Roslyn, FSharp.Compiler.Service, PowerShell SDK, Power Fx | MIT | JupyterSharp | Not collected for the `.vsix` (L6) |
| `src/imports/*` snapshots | unknown | PlotSharp, MathemaSharp | **Not audited (L3)** |

## Rules going forward

1. A file derived from another project keeps that project's notice and gets a line in the project's `THIRD-PARTY-NOTICES.md`.
2. A new dependency is added to the table above in the same change.
3. A package that bundles native code carries a notice file for it.
4. Nothing is published until L1–L6 are closed or accepted in writing.
5. A decision to publish (D-F3) is the author's.

## Before the first public package

Close L1 (verify cividis/twilight), L3 (audit imports), L4 and L6 (collect notices), add the Apache-2.0 text (L2), and rewrite the
outdated "blocked" statements (L5). See [OPENPOINTS.md](OPENPOINTS.md).
