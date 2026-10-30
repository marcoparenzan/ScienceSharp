# ScienceSharp — Logos

One consistent set for the suite and its six projects. Everything is generated from one program, [Generate-Logos.cs](Generate-Logos.cs), so the set
cannot drift: change a colour or a stroke there and every logo follows.

![All logos, on a light and a dark background](overview.png)

| Project | File prefix | Glyph | Meaning |
| --- | --- | --- | --- |
| ScienceSharp | `sciencesharp` | an atom | the suite |
| MàthemaSharp | `mathemasharp` | an integral sign and an M made of nodes | the mathematics libraries |
| NDSharp | `ndsharp` | a cube of nodes | n-dimensional arrays |
| PlotSharp | `plotsharp` | axes and a line with points | charts |
| MatSharp | `matsharp` | a matrix in brackets | the MATLAB/Octave interpreter |
| PySharp | `pysharp` | a `>_` prompt | the Python interpreter |
| JupyterSharp | `jupytersharp` | notebook cells with a run triangle | notebooks |

## Files

In `svg/` and `png/`, for each prefix:

| File | Use |
| --- | --- |
| `<prefix>-logo.svg`, `<prefix>-logo.png` | icon and wordmark, for light backgrounds |
| `<prefix>-logo-dark.svg`, `<prefix>-logo-dark.png` | the same for dark backgrounds (white wordmark, lighter badge) |
| `<prefix>-icon.svg`, `<prefix>-icon-128.png`, `<prefix>-icon-512.png` | the icon alone: extensions, avatars, favicons |

The SVGs are self-contained: the wordmark's text is converted to outlines, so no font is needed. The PNGs have a transparent background.
Each repository carries its own copy under `branding/` (as `logo.svg`, `logo-dark.svg`, `icon.svg`, `icon-128.png`, `icon-512.png`).

## Construction

- **Grid:** the icon is drawn in a 128 × 128 box: a navy rounded square (112 × 112, corner radius 26) holding a white line glyph.
- **One accent:** every glyph has exactly one teal element (the nucleus, the middle node, the last point, the prompt's cursor, the run triangle).
- **Line:** round caps and joins; 4.5 units (6 for the prompt, whose strokes are straight and few).
- **Wordmark:** DejaVu Sans Bold at 60 units. The project name is navy (white on dark), `Sharp` is teal. The cap height is centred on the icon, on
  one baseline for the whole family.
- **Clear space:** keep at least a quarter of the icon's height (32 units) free around a logo.
- **Smallest size:** the icon is legible down to about 24 px; below that use the 16 px badge without its glyph detail (do not scale the wordmark under 96 px wide).

| Colour | Light background | Dark background |
| --- | --- | --- |
| Badge | `#0B2F6B` | `#14418F` |
| Wordmark | navy `#0B2F6B` | white `#FFFFFF` |
| `Sharp` | teal `#17A8A8` | light teal `#46D1D1` |
| Glyph accent | `#35C7C7` | `#35C7C7` |

## Rules

- Do not recolour, stretch, rotate or add effects, and do not put the wordmark on a busy picture.
- Use the dark variants on dark backgrounds; the badge colour is the only thing that changes.
- Use the project's own logo for a project page and the ScienceSharp logo for anything about the suite as a whole.

## Regenerate

```powershell
cd D:\Dev\Science\ScienceSharp\branding
dotnet run --file Generate-Logos.cs
```

It needs the .NET 11 SDK and downloads SkiaSharp from NuGet. The output folder can be given as an argument.

## Licensing and independence

The logos and the generator are MIT, like everything in the suite. The wordmarks use **DejaVu Sans Bold**, a free font whose licence
(`NDSharp/src/NDSharp.Plot/Fonts/LICENSE_DEJAVU`) allows this; no proprietary font is used. The glyphs are generic shapes drawn for this set.
They do not copy the logo of Python, Jupyter, MATLAB, NumPy or any other product, and the projects are not affiliated with or endorsed by their
owners. If you think a glyph is too close to an existing mark, please open an issue.

## History

The previous MàthemaSharp logo (`refs/branding/mathemasharp-logo.png`) still spelled the old name, **MàthemaNet**. It was replaced by this set.
