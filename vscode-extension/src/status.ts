// Pure logic of the suite status view. No vscode import, so node's test runner can load it.

export type State = "ok" | "update" | "missing" | "unknown";

/** Parses the table printed by `dotnet tool list --global` into package id (lower case) -> version. */
export function parseToolList(text: string): Map<string, string> {
    const tools = new Map<string, string>();
    for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
        const match = /^(\S+)\s+(\d+\.\d+\.\d+(?:\.\d+)?(?:-\S+)?)\s/.exec(line + " ");
        if (match) tools.set(match[1].toLowerCase(), match[2]);
    }
    return tools;
}

interface Parsed { nums: number[]; pre: string[] | undefined }

function parse(version: string): Parsed {
    const dash = version.indexOf("-");
    const core = dash < 0 ? version : version.slice(0, dash);
    const pre = dash < 0 ? undefined : version.slice(dash + 1).split(/[.-]/);
    const nums = core.split(".").map(Number);
    while (nums.length < 4) nums.push(0);
    return { nums, pre };
}

/** NuGet-style comparison: numbers first, a release beats any prerelease of the same numbers, prerelease labels part by part. */
export function compareVersions(a: string, b: string): number {
    const x = parse(a), y = parse(b);
    for (let i = 0; i < 4; i++) if (x.nums[i] !== y.nums[i]) return x.nums[i] < y.nums[i] ? -1 : 1;
    if (!x.pre && !y.pre) return 0;
    if (!x.pre) return 1;
    if (!y.pre) return -1;
    for (let i = 0; i < Math.max(x.pre.length, y.pre.length); i++) {
        const p = x.pre[i], q = y.pre[i];
        if (p === undefined) return -1;
        if (q === undefined) return 1;
        const pn = /^\d+$/.test(p), qn = /^\d+$/.test(q);
        if (pn && qn) { if (Number(p) !== Number(q)) return Number(p) < Number(q) ? -1 : 1; }
        else if (pn !== qn) return pn ? -1 : 1;
        else if (p !== q) return p < q ? -1 : 1;
    }
    return 0;
}

/** The newest version of a package among the file names of a NuGet folder feed (case-insensitive id match, exact id). */
export function newestPackage(fileNames: readonly string[], id: string): string | undefined {
    let best: string | undefined;
    for (const name of fileNames) {
        const m = /^(.+?)\.(\d+\.\d+\.\d+(?:\.\d+)?(?:-[0-9A-Za-z.-]+)?)\.nupkg$/i.exec(name);
        if (!m || m[1].toLowerCase() !== id.toLowerCase()) continue;
        if (best === undefined || compareVersions(m[2], best) > 0) best = m[2];
    }
    return best;
}

/** The newest version of a packaged extension among file names such as "pysharp-0.1.0.vsix" or "jupytersharp-notebook-win32-x64-0.2.0.vsix". */
export function newestVsix(fileNames: readonly string[], prefix: string): string | undefined {
    let best: string | undefined;
    for (const name of fileNames) {
        const m = /^(.+)-(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\.vsix$/i.exec(name);
        if (!m || !m[1].toLowerCase().startsWith(prefix.toLowerCase())) continue;
        if (best === undefined || compareVersions(m[2], best) > 0) best = m[2];
    }
    return best;
}

/** missing: not installed; update: installed is older than available; ok: same or newer; unknown: nothing to compare with. */
export function classify(installed: string | undefined, available: string | undefined): State {
    if (installed === undefined) return available === undefined ? "unknown" : "missing";
    if (available === undefined) return "unknown";
    return compareVersions(installed, available) < 0 ? "update" : "ok";
}

/** Which Install-Suite.ps1 switches to pass, from the user's picks. Throws if nothing is picked. */
export function installSwitches(picks: readonly string[]): string[] {
    const allowed = new Set(["-Download", "-Tools", "-VsCode"]);
    const chosen = picks.filter(p => allowed.has(p));
    if (chosen.length === 0) throw new Error("Pick at least one stage: -Download, -Tools or -VsCode.");
    return [...new Set(chosen)];
}

/** Picks the newest folder name of the gate's report folder; names are timestamps (yyyyMMdd-HHmmss), so plain ordering works. */
export function newestReport(folderNames: readonly string[]): string | undefined {
    const stamps = folderNames.filter(n => /^\d{8}-\d{6}$/.test(n)).sort();
    return stamps.length ? stamps[stamps.length - 1] : undefined;
}

export interface NativeRow { component: string; id: string; version: string; status: "installed" | "missing" | "unsupported" }

/** Parses the table printed by `Install-Natives.ps1 -Check`: `  torch   libtorch-cpu-win-x64   2.10.0   installed`. */
export function parseNativeCheck(text: string): NativeRow[] {
    const rows: NativeRow[] = [];
    for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
        const m = /^\s+(torch|opencv)\s+(\S+)\s+(\S+)\s+(installed|missing|unsupported)\s*$/.exec(line);
        if (m) rows.push({ component: m[1], id: m[2], version: m[3], status: m[4] as NativeRow["status"] });
    }
    return rows;
}
