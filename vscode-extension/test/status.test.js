// Run with: npm test   (compiles first; uses node's built-in test runner, no extra packages)
const test = require("node:test");
const assert = require("node:assert/strict");
const { parseToolList, compareVersions, newestPackage, newestVsix, classify, installSwitches, newestReport } = require("../out/status.js");

const TOOL_LIST = `Package Id                                         Version                    Commands
---------------------------------------------------------------------------------------------
jupyternet.cli                                     0.3.0                      jupyternet
jupytersharp.cli                                   0.3.1-net11-preview.3      jupytersharp
PySharp                                            2.5.1-net11-preview.4      pysharp
`;

test("parseToolList reads ids (lower case) and versions, skipping the header", () => {
    const tools = parseToolList(TOOL_LIST);
    assert.equal(tools.size, 3);
    assert.equal(tools.get("jupytersharp.cli"), "0.3.1-net11-preview.3");
    assert.equal(tools.get("pysharp"), "2.5.1-net11-preview.4");
    assert.equal(tools.has("package"), false);
});

test("parseToolList handles CRLF and empty text", () => {
    assert.equal(parseToolList(TOOL_LIST.replace(/\n/g, "\r\n")).size, 3);
    assert.equal(parseToolList("").size, 0);
});

test("compareVersions orders numbers, releases and prerelease labels", () => {
    assert.ok(compareVersions("2.5.1", "2.5.0") > 0);
    assert.ok(compareVersions("0.1.10", "0.1.9") > 0);
    assert.ok(compareVersions("1.0.0", "1.0.0-preview.1") > 0);
    assert.ok(compareVersions("0.3.1-net11-preview.3", "0.3.1-net11-preview.2") > 0);
    assert.ok(compareVersions("0.3.1-net11-preview.10", "0.3.1-net11-preview.9") > 0);
    assert.equal(compareVersions("2.5.1.0", "2.5.1"), 0);
    assert.ok(compareVersions("2.5.1-net11-preview.4", "2.5.1") < 0);
});

test("newestPackage matches the exact id and picks the highest version", () => {
    const files = [
        "PySharp.2.5.0.nupkg", "PySharp.2.5.1-net11-preview.4.nupkg", "PySharp.2.5.1-net11-preview.3.nupkg",
        "PySharp.Interpreter.2.6.1-net11-preview.2.nupkg", "MatSharp.0.1.1-net11-preview.5.nupkg", "readme.txt",
    ];
    assert.equal(newestPackage(files, "PySharp"), "2.5.1-net11-preview.4");
    assert.equal(newestPackage(files, "pysharp.interpreter"), "2.6.1-net11-preview.2");
    assert.equal(newestPackage(files, "MatSharp"), "0.1.1-net11-preview.5");
    assert.equal(newestPackage(files, "Nope"), undefined);
});

test("newestVsix finds versions by file prefix", () => {
    const files = ["jupytersharp-notebook-win32-x64-0.2.0.vsix", "jupytersharp-notebook-linux-x64-0.2.0.vsix", "pysharp-0.1.0.vsix", "pysharp-0.1.1.vsix", "notes.txt"];
    assert.equal(newestVsix(files, "pysharp"), "0.1.1");
    assert.equal(newestVsix(files, "jupytersharp-notebook-win32"), "0.2.0");
    assert.equal(newestVsix(files, "matsharp"), undefined);
});

test("classify", () => {
    assert.equal(classify(undefined, "1.0.0"), "missing");
    assert.equal(classify("1.0.0", "1.0.1"), "update");
    assert.equal(classify("1.0.1", "1.0.1"), "ok");
    assert.equal(classify("1.1.0", "1.0.1"), "ok");
    assert.equal(classify("1.0.0", undefined), "unknown");
    assert.equal(classify(undefined, undefined), "unknown");
});

test("installSwitches keeps known switches once and rejects an empty pick", () => {
    assert.deepEqual(installSwitches(["-Tools", "-Tools", "-VsCode", "--evil"]), ["-Tools", "-VsCode"]);
    assert.throws(() => installSwitches([]), /at least one/);
    assert.throws(() => installSwitches(["--evil"]), /at least one/);
});

test("newestReport picks the latest timestamp folder", () => {
    assert.equal(newestReport(["20261030-084854", "20261030-095009", "20261029-230541", "latest", "tmp"]), "20261030-095009");
    assert.equal(newestReport(["x"]), undefined);
});

const { parseNativeCheck } = require("../out/status.js");

test("parseNativeCheck reads the rows printed by Install-Natives.ps1 -Check", () => {
    const text = `Platform win-x64, package cache C:/cache/packages
  torch   libtorch-cpu-win-x64         2.10.0             installed
  torch   TorchSharp                   0.107.0            missing
  opencv  OpenCvSharp4.runtime.win     4.11.0.20250507    unsupported
  (unsupported: not available on linux-x64.)
`;
    assert.deepEqual(parseNativeCheck(text), [
        { component: "torch", id: "libtorch-cpu-win-x64", version: "2.10.0", status: "installed" },
        { component: "torch", id: "TorchSharp", version: "0.107.0", status: "missing" },
        { component: "opencv", id: "OpenCvSharp4.runtime.win", version: "4.11.0.20250507", status: "unsupported" },
    ]);
    assert.deepEqual(parseNativeCheck(""), []);
    assert.deepEqual(parseNativeCheck(text.replace(/\n/g, "\r\n")).length, 3);
});
