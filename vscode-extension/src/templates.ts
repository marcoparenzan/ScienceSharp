// Pure logic of the template catalog. No vscode import, so node's test runner can load it.

export interface Template {
    /** File name inside the extension's templates folder; also the default name of the new file. */
    file: string;
    title: string;
    description: string;
    /** What must be installed for the new file to run, shown after it is created. */
    needs: string;
    /** The VS Code custom editor the file opens in, if not the default text editor. */
    editor?: string;
}

export const TEMPLATES: readonly Template[] = [
    { file: "ndsharp-tour.ipynb", title: "NDSharp tour (notebook)", description: "Arrays, a table from CSV text and a plot", needs: "the JupyterSharp notebook extension; NDSharp packages from the local feed or nuget.org", editor: "jupytersharp-notebook" },
    { file: "plotsharp-chart.ipynb", title: "PlotSharp chart (notebook)", description: "A two-series SVG line chart", needs: "the JupyterSharp notebook extension; the PlotSharp package", editor: "jupytersharp-notebook" },
    { file: "mathemasharp-timeseries.ipynb", title: "MàthemaSharp time series (notebook)", description: "Statistics, autocorrelation and reference forecasts", needs: "the JupyterSharp notebook extension; the MathemaSharp.TimeSeries package", editor: "jupytersharp-notebook" },
    { file: "pysharp-script.ipynb", title: "PySharp (notebook)", description: "Python cells on PySharp, with a NumPy cell", needs: "the JupyterSharp notebook extension with the PySharp kernel plugin", editor: "jupytersharp-notebook" },
    { file: "pysharp-script.py", title: "PySharp script (.py)", description: "A Python script to run with PySharp: Run File", needs: "the pysharp tool and the PySharp extension" },
    { file: "matsharp-script.m", title: "MatSharp script (.m)", description: "A MATLAB/Octave script with a linear system and a plot", needs: "the matsharp tool and the MatSharp extension" },
];

/** A file name that does not exist yet: "a.ipynb" becomes "a-2.ipynb", "a-3.ipynb", ... when the earlier names are taken. */
export function uniqueName(file: string, exists: (name: string) => boolean): string {
    if (!exists(file)) return file;
    const dot = file.lastIndexOf(".");
    const stem = dot < 0 ? file : file.slice(0, dot);
    const ext = dot < 0 ? "" : file.slice(dot);
    for (let i = 2; i < 10000; i++) {
        const candidate = `${stem}-${i}${ext}`;
        if (!exists(candidate)) return candidate;
    }
    throw new Error(`Could not find a free name for ${file}.`);
}

/** The `#r "nuget: Id, Version"` requests found in a notebook's code cells (a missing version is returned as undefined). */
export function nugetRequests(notebookJson: string): { id: string; version: string | undefined }[] {
    const nb = JSON.parse(notebookJson) as { cells: { cell_type: string; source: string | string[] }[] };
    const found: { id: string; version: string | undefined }[] = [];
    for (const cell of nb.cells) {
        if (cell.cell_type !== "code") continue;
        const text = Array.isArray(cell.source) ? cell.source.join("") : cell.source;
        for (const m of text.matchAll(/^[ \t]*#r[ \t]+"nuget:[ \t]*([A-Za-z0-9_.\-]+)[ \t]*(?:,[ \t]*([^"]+?))?[ \t]*"/gm))
            found.push({ id: m[1], version: m[2] });
    }
    return found;
}
