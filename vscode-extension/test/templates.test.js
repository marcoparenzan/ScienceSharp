// Run with: npm test   (compiles first; uses node's built-in test runner, no extra packages)
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { TEMPLATES, uniqueName, nugetRequests } = require("../out/templates.js");

const dir = path.join(__dirname, "..", "templates");

test("every catalog entry has a file, and every template file is in the catalog", () => {
    for (const t of TEMPLATES) assert.ok(fs.existsSync(path.join(dir, t.file)), `${t.file} is missing`);
    const listed = new Set(TEMPLATES.map(t => t.file));
    for (const f of fs.readdirSync(dir)) assert.ok(listed.has(f), `${f} is not in the catalog`);
    assert.equal(new Set(TEMPLATES.map(t => t.title)).size, TEMPLATES.length, "titles must be unique");
});

test("notebook templates are nbformat 4 with a code cell, no outputs, and a language on every code cell", () => {
    for (const t of TEMPLATES.filter(x => x.file.endsWith(".ipynb"))) {
        const nb = JSON.parse(fs.readFileSync(path.join(dir, t.file), "utf8"));
        assert.equal(nb.nbformat, 4, t.file);
        const code = nb.cells.filter(c => c.cell_type === "code");
        assert.ok(code.length >= 1, `${t.file} has no code cell`);
        for (const c of code) {
            assert.deepEqual(c.outputs, [], `${t.file} ships with outputs`);
            assert.equal(c.execution_count, null, t.file);
            assert.ok(["csharp", "pysharp"].includes(c.metadata?.vscode?.languageId), `${t.file}: cell has no language`);
        }
        assert.equal(t.editor, "jupytersharp-notebook", `${t.file} should open in the JupyterSharp editor`);
    }
});

test("every nuget directive in a template names a package and an exact version", () => {
    let total = 0;
    for (const t of TEMPLATES.filter(x => x.file.endsWith(".ipynb"))) {
        for (const r of nugetRequests(fs.readFileSync(path.join(dir, t.file), "utf8"))) {
            total++;
            assert.match(r.id, /^[A-Za-z][A-Za-z0-9_.]*$/, t.file);
            assert.match(r.version ?? "", /^\d+\.\d+\.\d+/, `${t.file}: ${r.id} needs an exact version`);
        }
    }
    assert.ok(total >= 5, "expected the C# templates to reference packages");
});

test("plain script templates are not notebooks", () => {
    for (const t of TEMPLATES.filter(x => !x.file.endsWith(".ipynb"))) {
        assert.equal(t.editor, undefined);
        assert.ok(fs.readFileSync(path.join(dir, t.file), "utf8").trim().length > 20, t.file);
    }
});

test("uniqueName leaves a free name alone and numbers a taken one", () => {
    assert.equal(uniqueName("a.ipynb", () => false), "a.ipynb");
    assert.equal(uniqueName("a.ipynb", n => n === "a.ipynb"), "a-2.ipynb");
    assert.equal(uniqueName("a.ipynb", n => ["a.ipynb", "a-2.ipynb", "a-3.ipynb"].includes(n)), "a-4.ipynb");
    assert.equal(uniqueName("noext", n => n === "noext"), "noext-2");
});

test("nugetRequests reads ids and versions from code cells only", () => {
    const nb = JSON.stringify({ cells: [
        { cell_type: "markdown", source: ["#r \"nuget: Ignored, 1.0.0\""] },
        { cell_type: "code", source: ["#r \"nuget: A.B, 1.2.3\"\n", "#r \"nuget: C\"\n", "var x = 1;"] },
    ] });
    assert.deepEqual(nugetRequests(nb), [{ id: "A.B", version: "1.2.3" }, { id: "C", version: undefined }]);
});
