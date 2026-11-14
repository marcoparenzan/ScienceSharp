# ScienceSharp for VS Code

The Science suite in one place: MathemaSharp, NDSharp, PlotSharp, PySharp, MatSharp, JupyterSharp, QBSharp, CodeSharp and FlowSharp.
It shows which suite tools and VS Code extensions are installed, which are out of date, installs or updates them, and runs the ecosystem gate. MIT.

It is an extension pack: installing it also offers the JupyterSharp notebook, PySharp and MatSharp extensions.

## What it does

An activity bar icon opens **Suite status**:

| Row | Source of "installed" | Source of "available" |
| --- | --- | --- |
| .NET SDK | `dotnet --version` | .NET 11 is required |
| Local feed | the feed folder | number of packages |
| Native libraries: libtorch, TorchSharp, OpenCV runtime | `Install-Natives.ps1 -Check` | the versions in that script |
| Global tools: `jupytersharp`, `pysharp`, `matsharp`, `ndsharp`, `plotsharp`, `mathema`, `qbs` | `dotnet tool list --global` | newest package in the feed folder |
| VS Code extensions: JupyterSharp notebooks, PySharp, MatSharp, ScienceSharp | the extension host | newest `.vsix` built in each project's `vscode-extension` folder |

A check mark means up to date, an arrow means an update is available (`installed → available`), a red cross means not installed. The status bar
shows `ScienceSharp n/7 tools` and a warning sign when something is missing or old.

| Command | Does |
| --- | --- |
| **ScienceSharp: Install / Update Suite...** | Asks which stages to run (download packages, tools, VS Code extensions), asks to confirm, then runs `ScienceSharp\Install-Suite.ps1` as a task. |
| **ScienceSharp: Preview Install / Update (no changes)** | The same with `-WhatIf`: shows what would happen and changes nothing. |
| **ScienceSharp: New File from Template...** | Pick a template, it is copied into your workspace folder (or a folder you choose) under a free name, and opened. Notebooks open in the JupyterSharp editor. |
| **ScienceSharp: Install Native Libraries (PySharp torch and OpenCV)...** | After a confirmation (several hundred MB), runs `Install-Natives.ps1` as a task. The Suite status view lists the packages under "Native libraries", read from the script's own `-Check` output. |
| **ScienceSharp: Run Ecosystem Gate** | After a confirmation, runs `dotnet run --file ops/ValidateEcosystem.cs -- --no-images` in MathemaSharp (over 10 minutes; rewrites notebooks' saved outputs). |
| **ScienceSharp: Open Latest Gate Report** | Opens `summary.txt` of the newest report folder. |
| **ScienceSharp: Refresh Status** | Re-reads everything. It also refreshes when a ScienceSharp task ends or an extension is installed. |

## Templates

| File | What it shows | Needs |
| --- | --- | --- |
| `ndsharp-tour.ipynb` | NDSharp arrays, a table read from CSV text, a PNG plot with `display(bytes)` | JupyterSharp extension; NDSharp, NDSharp.Frame, NDSharp.Plot packages |
| `plotsharp-chart.ipynb` | a two-series SVG chart with `display(HTML(svg))` | JupyterSharp extension; PlotSharp package |
| `mathemasharp-timeseries.ipynb` | mean, quantile, autocorrelation, naive/drift/SES forecasts | JupyterSharp extension; MathemaSharp.TimeSeries package |
| `pysharp-script.ipynb` | Python cells with a function, a list comprehension and NumPy | JupyterSharp extension with the PySharp kernel plugin |
| `pysharp-script.py` | a Python script (Fibonacci, `math`) for **PySharp: Run File** | `pysharp` tool, PySharp extension |
| `matsharp-script.m` | a linear system solved with `\`, and a plot, for **MatSharp: Run File** | `matsharp` tool, MatSharp extension |

The C# notebooks restore their packages with `#r "nuget: Id, Version"` (JupyterSharp `preview.4` or newer) at the exact versions in the local feed.
Every template was run before it was shipped: the four notebooks through the JupyterSharp CLI, the two scripts with `pysharp` and `matsharp`.

## Settings

| Setting | Default |
| --- | --- |
| `sciencesharp.scienceFolder` | `D:\Dev\Science` |
| `sciencesharp.feedFolder` | `D:\Dev\NuGetLocalFeed` |
| `sciencesharp.reportsFolder` | `D:\Dev\BuildArtifacts\ecosystem-validation` |
| `sciencesharp.powershell` | `pwsh` (PowerShell 7 is needed for the installer) |

## Limits

- **It works on this machine's layout.** The defaults are the paths of the suite repositories and the local feed. Nothing is published, so there is
  no online source to compare with: "available" means "in the local feed or built next to the source".
- **Templates are notebooks and scripts only.** `dotnet new` project templates are not built. A template pins the package versions that were in the feed when it was written; the notebooks need JupyterSharp `preview.4` or newer, which the currently installed tool and extension do not yet have (open point X6).
- **Windows only so far.** The `.vsix` list in the installer is the win32-x64 notebook extension.
- **The gate takes over 10 minutes** and the extension only starts it and opens the report; it does not parse step results.
- The version-reading and comparison code is unit-tested (15 tests, which also check every template file) and was run against this machine's real tool list, feed and `.vsix` files.
  The tree view, status bar and commands were **not** exercised inside VS Code.

## Build

```powershell
cd D:\Dev\Science\ScienceSharp\vscode-extension
npm install
npm test                       # compiles and runs the unit tests
npx --yes @vscode/vsce package # sciencesharp-0.3.1.vsix
code --install-extension sciencesharp-0.3.1.vsix
```
