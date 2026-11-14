import * as cp from "child_process";
import * as fs from "fs";
import * as path from "path";
import * as vscode from "vscode";
import { classify, installSwitches, newestPackage, newestReport, newestVsix, parseNativeCheck, parseToolList, State } from "./status";
import { TEMPLATES, uniqueName } from "./templates";

function config() { return vscode.workspace.getConfiguration("sciencesharp"); }
const scienceFolder = () => config().get<string>("scienceFolder", "D:\\Dev\\Science");
const feedFolder = () => config().get<string>("feedFolder", "D:\\Dev\\NuGetLocalFeed");
const reportsFolder = () => config().get<string>("reportsFolder", "D:\\Dev\\BuildArtifacts\\ecosystem-validation");
const powershell = () => config().get<string>("powershell", "pwsh") || "pwsh";
const installerScript = () => path.join(scienceFolder(), "ScienceSharp", "Install-Suite.ps1");

/** The seven global tools: command and NuGet package id. */
const TOOLS = [
    { command: "jupytersharp", id: "JupyterSharp.Cli" },
    { command: "pysharp", id: "PySharp" },
    { command: "matsharp", id: "MatSharp" },
    { command: "ndsharp", id: "NDSharp.Cli" },
    { command: "plotsharp", id: "PlotSharp.Cli" },
    { command: "mathema", id: "MathemaSharp.Cli" },
    { command: "qbs", id: "QBSharp.Cli" },
];

/** The VS Code extensions of the suite and where their .vsix files are built. */
const EXTENSIONS = [
    { label: "JupyterSharp notebooks", id: "marcoparenzan.jupytersharp-notebook", folder: ["JupyterSharp", "vscode-extension"], prefix: "jupytersharp-notebook-win32" },
    { label: "PySharp", id: "marcoparenzan.pysharp", folder: ["PySharp", "vscode-extension"], prefix: "pysharp" },
    { label: "MatSharp", id: "marcoparenzan.matsharp", folder: ["MatSharp", "vscode-extension"], prefix: "matsharp" },
    { label: "ScienceSharp (this extension)", id: "marcoparenzan.sciencesharp", folder: ["ScienceSharp", "vscode-extension"], prefix: "sciencesharp" },
];

interface Row { label: string; installed?: string; available?: string; state: State; detail?: string }
interface Model { sdk: Row; tools: Row[]; extensions: Row[]; feed: Row; natives: Row[] }

function run(file: string, args: string[]): Promise<string | undefined> {
    return new Promise(resolve => cp.execFile(file, args, { timeout: 30000, windowsHide: true }, (e, out) => resolve(e ? undefined : String(out))));
}

function listDir(dir: string): string[] {
    try { return fs.readdirSync(dir); } catch { return []; }
}

async function collect(): Promise<Model> {
    const sdkText = (await run("dotnet", ["--version"]))?.trim();
    const sdkMajor = sdkText ? Number(sdkText.split(".")[0]) : NaN;
    const sdk: Row = { label: ".NET SDK", installed: sdkText, available: "11", state: sdkText === undefined ? "missing" : sdkMajor >= 11 ? "ok" : "update", detail: "The suite needs .NET 11." };

    const installedTools = parseToolList((await run("dotnet", ["tool", "list", "--global"])) ?? "");
    const feedFiles = listDir(feedFolder());
    const tools = TOOLS.map<Row>(t => {
        const installed = installedTools.get(t.id.toLowerCase());
        const available = newestPackage(feedFiles, t.id);
        return { label: t.command, installed, available, state: classify(installed, available), detail: t.id };
    });

    const extensions = EXTENSIONS.map<Row>(x => {
        const installed = vscode.extensions.getExtension(x.id)?.packageJSON?.version as string | undefined;
        const dir = path.join(scienceFolder(), ...x.folder);
        const available = newestVsix(listDir(dir), x.prefix);
        return { label: x.label, installed, available, state: classify(installed, available), detail: x.id };
    });

    const feed: Row = {
        label: "Local feed", state: feedFiles.length ? "ok" : "missing", detail: feedFolder(),
        installed: feedFiles.length ? `${feedFiles.filter(f => f.endsWith(".nupkg")).length} packages` : undefined,
    };
    // The native libraries PySharp needs for torch and cv2: the script's own -Check output is the single source of truth.
    const nativeScript = path.join(scienceFolder(), "ScienceSharp", "Install-Natives.ps1");
    const check = fs.existsSync(nativeScript) ? await run(powershell(), ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", nativeScript, "-Check"]) : undefined;
    const natives = parseNativeCheck(check ?? "").map<Row>(n => ({
        label: `${n.component}: ${n.id}`, installed: n.status === "installed" ? n.version : undefined, available: n.version,
        state: n.status === "installed" ? "ok" : n.status === "missing" ? "missing" : "unknown",
        detail: n.status === "unsupported" ? "Not available on this platform." : "Restored into the NuGet cache by Install-Natives.ps1.",
    }));
    return { sdk, tools, extensions, feed, natives };
}

const ICONS: Record<State, vscode.ThemeIcon> = {
    ok: new vscode.ThemeIcon("check", new vscode.ThemeColor("testing.iconPassed")),
    update: new vscode.ThemeIcon("arrow-up", new vscode.ThemeColor("list.warningForeground")),
    missing: new vscode.ThemeIcon("error", new vscode.ThemeColor("testing.iconFailed")),
    unknown: new vscode.ThemeIcon("question"),
};

class Node extends vscode.TreeItem {
    constructor(label: string, public readonly children?: Node[], row?: Row) {
        super(label, children ? vscode.TreeItemCollapsibleState.Expanded : vscode.TreeItemCollapsibleState.None);
        if (!row) return;
        this.iconPath = ICONS[row.state];
        this.description = describe(row);
        this.tooltip = `${row.detail ?? row.label}\n${describe(row)}`;
    }
}

function describe(r: Row): string {
    switch (r.state) {
        case "ok": return r.installed ?? "";
        case "update": return `${r.installed} → ${r.available}`;
        case "missing": return r.available ? `not installed (${r.available} available)` : "not installed";
        default: return r.installed ?? "no data";
    }
}

class StatusProvider implements vscode.TreeDataProvider<Node> {
    private readonly changed = new vscode.EventEmitter<void>();
    readonly onDidChangeTreeData = this.changed.event;
    model: Model | undefined;

    async refresh(): Promise<void> {
        this.model = await collect();
        this.changed.fire();
        updateStatusBar(this.model);
    }

    getTreeItem(node: Node): vscode.TreeItem { return node; }

    getChildren(node?: Node): Node[] {
        if (node) return node.children ?? [];
        const m = this.model;
        if (!m) return [new Node("Checking...")];
        const leaf = (r: Row) => new Node(r.label, undefined, r);
        return [
            leaf(m.sdk),
            leaf(m.feed),
            new Node("Global tools", m.tools.map(leaf)),
            new Node("VS Code extensions", m.extensions.map(leaf)),
            ...(m.natives.length ? [new Node("Native libraries (PySharp torch, cv2)", m.natives.map(leaf))] : []),
        ];
    }
}

let statusBar: vscode.StatusBarItem;
let provider: StatusProvider;

function updateStatusBar(m: Model): void {
    const ok = m.tools.filter(t => t.state === "ok").length;
    const needsWork = [...m.tools, ...m.extensions].some(r => r.state === "update" || r.state === "missing");
    statusBar.text = `${needsWork ? "$(warning)" : "$(beaker)"} ScienceSharp ${ok}/${m.tools.length} tools`;
    statusBar.tooltip = needsWork ? "Some suite tools or extensions are missing or out of date. Click to see." : "All suite tools are up to date. Click to see.";
    statusBar.command = "sciencesharp.status.focus";
    statusBar.show();
}

async function runTask(label: string, exe: string, args: string[], cwd: string): Promise<void> {
    const task = new vscode.Task({ type: "sciencesharp" }, vscode.TaskScope.Workspace, label, "ScienceSharp", new vscode.ProcessExecution(exe, args, { cwd }));
    task.presentationOptions = { reveal: vscode.TaskRevealKind.Always, panel: vscode.TaskPanelKind.Shared, clear: true, focus: false };
    await vscode.tasks.executeTask(task);
}

async function installNatives(): Promise<void> {
    const script = path.join(scienceFolder(), "ScienceSharp", "Install-Natives.ps1");
    if (!fs.existsSync(script)) {
        void vscode.window.showErrorMessage(`ScienceSharp: Install-Natives.ps1 not found: ${script}. Set 'sciencesharp.scienceFolder'.`);
        return;
    }
    const ok = await vscode.window.showWarningMessage(
        "Install the native libraries for PySharp (libtorch for torch, OpenCV for cv2)? They are restored from NuGet into your NuGet cache; the first time this downloads several hundred MB. Restart the notebook kernel afterwards.",
        { modal: true }, "Install");
    if (ok !== "Install") return;
    await runTask("install native libraries", powershell(), ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script], path.dirname(script));
}

async function install(preview: boolean): Promise<void> {
    const script = installerScript();
    if (!fs.existsSync(script)) {
        void vscode.window.showErrorMessage(`ScienceSharp: installer not found: ${script}. Set 'sciencesharp.scienceFolder'.`);
        return;
    }
    const picks = await vscode.window.showQuickPick(
        [
            { label: "Download packages", description: "-Download: copy the newest suite packages into ScienceSharp\\packages", flag: "-Download", picked: false },
            { label: "Install / update global tools", description: "-Tools: jupytersharp, pysharp, matsharp, ndsharp, plotsharp, mathema, qbs", flag: "-Tools", picked: true },
            { label: "Install VS Code extensions", description: "-VsCode: JupyterSharp, PySharp, MatSharp, ScienceSharp from their .vsix files", flag: "-VsCode", picked: true },
        ],
        { canPickMany: true, title: preview ? "Preview: what would Install-Suite.ps1 do?" : "Install / update the suite", placeHolder: "Choose the stages to run" });
    if (!picks || picks.length === 0) return;
    let switches: string[];
    try { switches = installSwitches(picks.map(p => p.flag)); } catch (e) { void vscode.window.showWarningMessage((e as Error).message); return; }
    if (!preview) {
        const ok = await vscode.window.showWarningMessage(
            `Run Install-Suite.ps1 ${switches.join(" ")}? This changes global dotnet tools and VS Code extensions.`, { modal: true }, "Run");
        if (ok !== "Run") return;
    }
    const args = ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script, ...switches, ...(preview ? ["-WhatIf"] : [])];
    await runTask(preview ? "preview install" : "install", powershell(), args, path.dirname(script));
}

async function runGate(): Promise<void> {
    const folder = path.join(scienceFolder(), "MathemaSharp");
    if (!fs.existsSync(path.join(folder, "ops", "ValidateEcosystem.cs"))) {
        void vscode.window.showErrorMessage(`ScienceSharp: the gate script was not found under ${folder}. Set 'sciencesharp.scienceFolder'.`);
        return;
    }
    const ok = await vscode.window.showWarningMessage(
        "Run the ecosystem gate? It builds and tests every project and runs all notebooks. It takes over 10 minutes and rewrites the notebooks' saved outputs in place.",
        { modal: true }, "Run");
    if (ok !== "Run") return;
    await runTask("ecosystem gate", "dotnet", ["run", "--file", "ops/ValidateEcosystem.cs", "--", "--no-images"], folder);
}

async function openGateReport(): Promise<void> {
    const root = reportsFolder();
    const newest = newestReport(listDir(root));
    if (!newest) { void vscode.window.showInformationMessage(`ScienceSharp: no gate report found in ${root}. Run the gate first.`); return; }
    const summary = path.join(root, newest, "summary.txt");
    if (!fs.existsSync(summary)) { void vscode.window.showWarningMessage(`ScienceSharp: ${newest} has no summary.txt (the run may still be going).`); return; }
    await vscode.window.showTextDocument(await vscode.workspace.openTextDocument(summary), { preview: false });
}

/** Copies a template into a folder you pick (the workspace folder first) under a name that is not taken, and opens it. */
async function newFromTemplate(context: vscode.ExtensionContext): Promise<void> {
    const pick = await vscode.window.showQuickPick(
        TEMPLATES.map(t => ({ label: t.title, description: t.file, detail: t.description, template: t })),
        { title: "ScienceSharp: new file from a template", placeHolder: "Choose a template", matchOnDescription: true, matchOnDetail: true });
    if (!pick) return;

    let folder = vscode.workspace.workspaceFolders?.[0]?.uri;
    if (!folder || vscode.workspace.workspaceFolders!.length > 1) {
        const chosen = await vscode.window.showOpenDialog({ canSelectFolders: true, canSelectFiles: false, canSelectMany: false, openLabel: "Create here", defaultUri: folder, title: "Folder for the new file" });
        if (!chosen) return;
        folder = chosen[0];
    }

    const source = vscode.Uri.joinPath(context.extensionUri, "templates", pick.template.file);
    const name = uniqueName(pick.template.file, n => fs.existsSync(path.join(folder!.fsPath, n)));
    const target = vscode.Uri.joinPath(folder, name);
    await vscode.workspace.fs.copy(source, target, { overwrite: false });

    if (pick.template.editor) {
        try { await vscode.commands.executeCommand("vscode.openWith", target, pick.template.editor); }
        catch { await vscode.commands.executeCommand("vscode.open", target); }
    } else {
        await vscode.commands.executeCommand("vscode.open", target);
    }
    void vscode.window.showInformationMessage(`Created ${name}. It needs: ${pick.template.needs}.`);
}

export function activate(context: vscode.ExtensionContext): void {
    statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 50);
    provider = new StatusProvider();
    const view = vscode.window.createTreeView("sciencesharp.status", { treeDataProvider: provider });
    context.subscriptions.push(
        statusBar, view,
        vscode.commands.registerCommand("sciencesharp.refresh", () => provider.refresh()),
        vscode.commands.registerCommand("sciencesharp.install", () => install(false)),
        vscode.commands.registerCommand("sciencesharp.installPreview", () => install(true)),
        vscode.commands.registerCommand("sciencesharp.newFromTemplate", () => newFromTemplate(context)),
        vscode.commands.registerCommand("sciencesharp.installNatives", installNatives),
        vscode.commands.registerCommand("sciencesharp.runGate", runGate),
        vscode.commands.registerCommand("sciencesharp.openGateReport", openGateReport),
        vscode.tasks.onDidEndTaskProcess(e => { if (e.execution.task.definition.type === "sciencesharp") void provider.refresh(); }),
        vscode.extensions.onDidChange(() => void provider.refresh()),
        vscode.workspace.onDidChangeConfiguration(e => { if (e.affectsConfiguration("sciencesharp")) void provider.refresh(); }),
    );
    void provider.refresh();
}

export function deactivate(): void { /* nothing to clean up */ }
