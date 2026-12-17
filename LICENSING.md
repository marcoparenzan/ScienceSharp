# ScienceSharp — Licensing

Not legal advice. This is the consolidated state; the detailed inventory is `docs/consolidation/LICENZE-ATTRIBUZIONI.md` (Italian, with the
English resolution in section 7).

## Statement of intent

This is a personal, non-commercial development exercise: it explores how far .NET and C# can go in the scientific work usually done in
Python. The code is MIT-licensed and was written with generative AI. Third-party material keeps its own licence: the list, and the points
still open, are here and in [OPENPOINTS.md](OPENPOINTS.md). This is not legal advice. If something here is yours and should not be, please open an
issue: it will be fixed or removed.

## Decision

**MIT, Copyright (c) 2026 Marco Parenzan, on every project** (MathemaSharp, NDSharp, PlotSharp, PySharp, MatSharp,
JupyterSharp, QBSharp, CodeSharp, FlowSharp, ScienceSharp, NavierStokes). Every repo has a `LICENSE` file and the packages declare
`PackageLicenseExpression` MIT with the author.

The code was written with generative AI only; no third-party contributors were reported.

## What is not the author's own code

| Component | Licence | Where | State |
| --- | --- | --- | --- |
| matplotlib-derived behaviour and colormaps | matplotlib License (PSF-style): keep copyright, licence text and a summary of changes | NDSharp.Plot | Done: full text and summary in `NDSharp/src/NDSharp.Plot/THIRD-PARTY-NOTICES.md`, packed in the package |
| ColorBrewer maps | Apache-style | NDSharp.Plot | Done: Apache-2.0 full text in the notice |
| `gist_gray` and related maps (Yorick/Gist) | BSD-style, entire notice required | NDSharp.Plot | Done in the notice |
| Wistia | MIT | NDSharp.Plot | Done |
| viridis, plasma, magma, inferno | CC0 (BIDS) | NDSharp.Plot | Done |
| turbo | Apache-2.0 (Google LLC) | NDSharp.Plot | Done |
| cividis | BSD-style (Battelle Memorial Institute) | NDSharp.Plot | Done: text in the notice |
| twilight | as distributed by matplotlib (its own repository has no licence file) | NDSharp.Plot | Done: attributed in the notice |
| DejaVu fonts | DejaVu licence | NDSharp.Plot | Packed as `LICENSE_DEJAVU` |
| SkiaSharp | MIT | NDSharp.Plot | Dependency |
| OpenCvSharp4 / OpenCV | Apache-2.0 | NDSharp.Image, PySharp.Cv2 | Done: notice in both packages, which declare the dependency and bundle no binaries |
| TorchSharp / libtorch | MIT / BSD-style | PySharp.Torch | Dependency of PySharp.Torch; listed in the notices of the VS Code extension and of the tool packages that carry it |
| Roslyn, FSharp.Compiler.Service, PowerShell SDK, Power Fx | MIT | JupyterSharp | In the notices of the JupyterSharp `.vsix` and tool packages |
| Infographics once used as reference material | not the author's | MathemaSharp | Images removed on 2026-10-30; texts that followed or quoted them rewritten on 2026-12-17 (L8). Earlier versions are in the git history |

## Rules going forward

1. A file derived from another project keeps that project's notice and gets a line in the project's `THIRD-PARTY-NOTICES.md`.
2. A new dependency is added to the table above in the same change.
3. A package that bundles third-party code carries a notice file for it. `ScienceSharp/notices/New-ThirdPartyNotices.ps1` writes it from what a
   published folder really holds; a .NET tool imports `notices/ThirdPartyNotices.targets`, which runs it at pack time.
4. Publication happens on the author's decision. Open points are listed in OPENPOINTS.md.

## History

The packages have been on the author's public feed since 2026-12-13, while some points were still open. L1 to L6 and L8 were closed on
2026-12-17 (the notices of L1, L2 and L4 are in the package versions published from that day; earlier versions were removed from both feeds the same day). L10, the notices of the tool packages, was closed on 2026-12-17.
