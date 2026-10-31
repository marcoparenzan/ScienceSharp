// Writes ScienceSharp/docs/language-common-core/BUILTINS-COMPARISON.md (Appendix A of COMMON-CORE.md) from the name lists produced by
// ListMatSharp.cs, ListPySharp.cs and ListMathemaSharp.cs. Facts only: names, name matches, coverage. The assessment is in COMMON-CORE.md.
//   node Generate-Inventory.js <input folder> <folder of COMMON-CORE.md>
const fs = require("fs");
const path = require("path");
const inDir = process.argv[2] || "D:/Dev/BuildArtifacts/ScienceSharp/builtins-inventory";
const docsDir = process.argv[3] || path.join(__dirname, "..", "..", "docs", "language-common-core");
const rd = f => fs.readFileSync(path.join(inDir, f), "utf8").split(/\r?\n/).filter(Boolean);

const matCore = rd("mat-core.txt"), matBridge = rd("mat-bridge.txt"), matPlot = rd("mat-plot.txt");
const fileOf = Object.fromEntries(rd("mat-files.txt").map(l => l.split("|")));
const pyAll = rd("py-names.txt");
const pyMissing = pyAll.filter(l => l.startsWith("MISSING:")).map(l => l.slice(8));
const py = {};
for (const l of pyAll.filter(l => !l.startsWith("MISSING:"))) { const i = l.indexOf(":"); (py[l.slice(0, i)] ??= []).push(l.slice(i + 1)); }
const api = rd("mathema-api.txt").map(l => l.split("|"));

// ---------------------------------------------------------------- MatSharp families, aligned with COMMON-CORE.md §5
const L = s => new Set(s.split(/\s+/).filter(Boolean));
const FAMILIES = [
  ["Elementwise functions", "5.1", L("abs sign sqrt cbrt exp expm1 log log2 log10 log1p sin cos tan sec csc cot asin acos atan sinh cosh tanh asinh acosh atanh sind cosd tand atan2 hypot floor ceil round fix mod rem idivide nthroot real imag conj angle arg gamma gammaln lgamma erf erfc erfinv deg2rad rad2deg bitand bitor bitxor bitshift plus minus times rdivide ldivide power uminus uplus eq ne lt le gt ge and or not xor isnan isinf isfinite")],
  ["Number theory and combinatorics", "5.2", L("gcd lcm factor primes isprime nchoosek factorial")],
  ["Reductions, scans, differences", "5.3", L("sum prod mean median mode var std range min max cumsum cumprod cummax cummin sumsq any all diff trapz cumtrapz histc nnz")],
  ["Sorting, sets, search", "5.4", L("sort sortrows unique union intersect setdiff ismember find accumarray")],
  ["Linear algebra", "5.5", L("mtimes mrdivide mldivide mpower det inv pinv rank rcond cond norm trace chol lu qr svd eig kron cross dot expm tril triu diag isdiag issymmetric mathema_solve mathema_rcond")],
  ["Polynomials, interpolation, signals", "5.6", L("poly roots polyfit polyval polyder polyint conv deconv interp1 fft fft2 fftn ifft ifft2 ifftn fftshift ifftshift")],
  ["Array construction and shape", "5.7", L("zeros ones eye magic linspace logspace colon repmat reshape permute transpose ctranspose squeeze cat horzcat vertcat meshgrid ndgrid toeplitz sub2ind ind2sub size numel length ndims rows columns size_equal flip fliplr flipud circshift rot90 sparse speye spones sprand sprandn full nzmax issparse isempty isscalar isvector isrow iscolumn ismatrix issquare")],
  ["Types, conversion, constants", "5.8 and §3", L("double single int8 int16 int32 int64 uint8 uint16 uint32 uint64 logical char cast class isa decimal32 decimal64 decimal128 complex pi e Inf NaN NA eps flintmax realmax realmin intmax intmin i j I J inf nan true false isfloat isinteger isnumeric isreal iscomplex islogical isbool ischar str2double str2num num2str int2str dec2bin bin2dec dec2hex hex2dec")],
  ["Random numbers", "5.10", L("rand randn randi randperm rng")],
];
function family(n) {
  for (const [name, sec, set] of FAMILIES) if (set.has(n)) return [name, sec];
  const f = fileOf[n];
  if (f === "StringFns" || /^is(alpha|alnum|digit|letter|lower|upper|space|punct|cellstr|varname)$/.test(n)) return ["Strings, formatting, regular expressions", "5.9"];
  if (f === "CellStructFns" || ["cell", "iscell", "isstruct", "isfield"].includes(n)) return ["Time, cells/structs, errors, system", "5.11"];
  return ["Time, cells/structs, errors, system", "5.11"];
}
const mat = {};
for (const n of matCore) mat[n] = { fam: family(n), where: "core" };
for (const n of matBridge) mat[n] = { fam: family(n), where: "NDSharp bridge" };
for (const n of matPlot) mat[n] = { fam: ["Plotting", "5.12"], where: "Plot" };

// ---------------------------------------------------------------- name matching MATLAB -> Python
const norm = s => s.toLowerCase().replace(/_/g, "");
const ALIAS = {
  fix: ["trunc"], rem: ["fmod", "remainder"], mod: ["remainder"], max: ["amax", "maximum"], min: ["amin", "minimum"], find: ["nonzero", "flatnonzero", "where"],
  circshift: ["roll"], repmat: ["tile"], interp1: ["interp"], rank: ["matrix_rank"], gammaln: ["lgamma"], histc: ["histogram", "bincount"], nnz: ["count_nonzero"],
  horzcat: ["hstack"], vertcat: ["vstack"], cat: ["concatenate"], isequal: ["array_equal"], deg2rad: ["radians"], rad2deg: ["degrees"], arg: ["angle"],
  sub2ind: ["ravel_multi_index"], ind2sub: ["unravel_index"], colon: ["arange"], randn: ["standard_normal"], rand: ["random", "random_sample"], randi: ["randint", "integers"],
  randperm: ["permutation"], rng: ["seed", "default_rng"], trapz: ["trapezoid"], accumarray: ["bincount"], range: ["ptp"], conv: ["convolve"], full: ["array"],
  not: ["logical_not", "invert"], and: ["logical_and"], or: ["logical_or"], xor: ["logical_xor"], plus: ["add"], minus: ["subtract"], times: ["multiply"],
  rdivide: ["divide", "true_divide"], mtimes: ["matmul"], eq: ["equal"], ne: ["not_equal"], lt: ["less"], le: ["less_equal"], gt: ["greater"], ge: ["greater_equal"],
  uminus: ["negative"], uplus: ["positive"], ctranspose: ["conjugate"], sort: ["sorted"], intersect: ["intersect1d"], union: ["union1d"], setdiff: ["setdiff1d"],
  ismember: ["isin", "in1d"], round: ["around", "rint"], abs: ["fabs", "absolute"], asin: ["arcsin"], acos: ["arccos"], atan: ["arctan"], atan2: ["arctan2"],
  asinh: ["arcsinh"], acosh: ["arccosh"], atanh: ["arctanh"], numel: ["size"], ndims: ["ndim"], size: ["shape"], length: ["len"], bitand: ["bitwise_and"],
  bitor: ["bitwise_or"], bitxor: ["bitwise_xor"], power: ["pow"], double: ["float64", "float"], single: ["float32"], logical: ["bool"], char: ["str", "chr"],
  num2str: ["str"], str2double: ["float"], dec2hex: ["hex"], dec2bin: ["bin"], class: ["type"], isa: ["isinstance"], disp: ["print"], eval: ["eval", "exec"],
  cellfun: ["map"], arrayfun: ["map"], error: [], tic: [], toc: [],
};
const PY_SOURCES = ["builtins", "math", "numpy", "numpy.linalg", "numpy.fft", "numpy.random", "random", "operator"];
const pyIndex = {};
for (const src of PY_SOURCES) for (const n of (py[src] || [])) (pyIndex[norm(n)] ??= []).push(src === "builtins" ? n : src + "." + n);
const pyMatches = n => [...new Set([n, ...(ALIAS[n] || [])].flatMap(a => pyIndex[norm(a)] || []))];

// ---------------------------------------------------------------- what MathemaSharp and the BCL already offer
const mathemaWhere = {};
for (const a of api) if (!a[2].startsWith(".")) (mathemaWhere[norm(a[2])] ??= new Set()).add(a[1].replace(/`\d+$/, "") + "." + a[2]);
const BCL = {
  abs: "T.Abs", sign: "T.Sign", sqrt: "T.Sqrt", cbrt: "T.Cbrt", exp: "T.Exp", expm1: "T.ExpM1", log: "T.Log", log2: "T.Log2", log10: "T.Log10", log1p: "T.LogP1",
  sin: "T.Sin", cos: "T.Cos", tan: "T.Tan", asin: "T.Asin", acos: "T.Acos", atan: "T.Atan", sinh: "T.Sinh", cosh: "T.Cosh", tanh: "T.Tanh", asinh: "T.Asinh",
  acosh: "T.Acosh", atanh: "T.Atanh", atan2: "T.Atan2", hypot: "T.Hypot", floor: "T.Floor", ceil: "T.Ceiling", round: "T.Round", fix: "T.Truncate",
  power: "T.Pow", real: "Complex<T>.Real", imag: "Complex<T>.Imaginary", conj: "Complex<T>.Conjugate", angle: "Complex<T>.Phase", arg: "Complex<T>.Phase",
  min: "T.Min", max: "T.Max", isnan: "T.IsNaN", isinf: "T.IsInfinity", isfinite: "T.IsFinite", mod: "operator %", rem: "operator %",
  deg2rad: "T.DegreesToRadians", rad2deg: "T.RadiansToDegrees", nthroot: "T.RootN", pi: "T.Pi", e: "T.E", Inf: "T.PositiveInfinity", NaN: "T.NaN",
  intmax: "T.MaxValue", intmin: "T.MinValue", realmax: "T.MaxValue", gcd: "BigInteger.GreatestCommonDivisor",
};
const MATHEMA = {
  sum: "NumericAlgorithms.Sum / KahanSum", dot: "NumericAlgorithms.Dot", mean: "NumericAlgorithms.Mean", gcd: "NumericAlgorithms.Gcd", factorial: "NumericAlgorithms.Factorial",
  polyval: "NumericAlgorithms.Horner", fft: "Signals.Fft", ifft: "Signals.Ifft", norm: "MatrixAlgebra.NormL1 / NormL2 / NormInfinity / FrobeniusNorm",
  det: "LuFactorization (Determinant)", inv: "LuFactorization (Inverse)", lu: "LuFactorization", mldivide: "LinearSystemDiagnostics.Solve", mtimes: "MatrixAlgebra.Multiply",
  transpose: "MatrixAlgebra.Transpose", eye: "MatrixAlgebra.Identity", polyfit: "MatrixAlgebra.LeastSquares", diff: "SeriesStatistics.Difference",
  gammaln: "SpecialFunctions.LogGamma", lgamma: "SpecialFunctions.LogGamma", expm: "QuantumAlgorithms.MatrixExp", eig: "QuantumAlgorithms.DiagonalizeHermitian2 (2×2 Hermitian only)",
};
function cover(n) {
  const out = [];
  if (MATHEMA[n]) out.push("MathemaSharp " + MATHEMA[n]);
  if (BCL[n]) out.push("BCL " + BCL[n]);
  return out.join("; ") || "—";
}

// ---------------------------------------------------------------- coverage of COMMON-CORE.md §5
const core = fs.readFileSync(path.join(docsDir, "COMMON-CORE.md"), "utf8");
const s5 = core.slice(core.indexOf("## 5. Function by function"), core.indexOf("## 6."));
const bare = new Set(), qualified = new Set();
for (const m of s5.matchAll(/`([^`]+)`/g)) {
  let prefix = null;
  for (let tok of m[1].split(/[\s,()\/]+/)) {
    tok = tok.replace(/^[\[\]'"%]+|[\[\]'"=:;]+$/g, "");
    if (!/^[A-Za-z_][\w.]*$/.test(tok)) continue;
    const dot = tok.lastIndexOf(".");
    if (dot > 0) { prefix = tok.slice(0, dot); qualified.add(tok); bare.add(tok.slice(dot + 1)); }
    else { bare.add(tok); if (prefix) qualified.add(prefix + "." + tok); }
  }
}
const matUndescribed = Object.keys(mat).filter(n => !bare.has(n)).sort();
const SUBMODULES = new Set(["linalg", "fft", "random", "exceptions"]);
const isNumericPy = (mod, n) => !(mod === "numpy" && SUBMODULES.has(n)) && !/^[A-Z]/.test(n) && !/(Error|Warning|Exception|Exit|Interrupt|Iteration)$/.test(n);
const pyUndescribed = {};
for (const mod of ["builtins", "math", "numpy", "numpy.linalg", "numpy.fft", "numpy.random", "random"])
  pyUndescribed[mod] = (py[mod] || []).filter(n => isNumericPy(mod, n) && !(mod === "builtins" ? bare.has(n) : qualified.has(mod + "." + n)));

// ---------------------------------------------------------------- the appendix
const out = [], P = s => out.push(s), code = n => "`" + n + "`";
P("# Appendix A — Builtins inventory of MatSharp, PySharp and MathemaSharp");
P("");
P("> **Generated, do not edit.** Regenerate with `ScienceSharp/tools/Builtins-Inventory/Update-BuiltinsInventory.ps1`.");
P("> This is the appendix of [COMMON-CORE.md](COMMON-CORE.md): the facts (names, name matches, what MathemaSharp and the BCL already provide, and which names §5 of COMMON-CORE does not describe yet). Semantics, differences and the design are in COMMON-CORE.md.");
P("");
P(`Generated on ${new Date().toISOString().slice(0, 10)} from the running registries: MatSharp's \`Interp.Builtins\` (core, NDSharp bridge, Plot), PySharp's \`dir()\` of the builtins and the numeric modules, MathemaSharp's public API by reflection. The match is by name (case and underscores ignored) plus a table of known equivalents (\`fix\`/\`trunc\`, \`repmat\`/\`tile\`, \`asin\`/\`arcsin\`, ...); a match by name does not mean the same behaviour.`);
P("");
P("## A.1 Numbers");
P("");
P("| Set | Names |"); P("|---|---:|");
P(`| MatSharp core | ${matCore.length} |`); P(`| MatSharp NDSharp bridge | ${matBridge.length} |`); P(`| MatSharp Plot | ${matPlot.length} |`);
for (const k of Object.keys(py).sort()) P(`| PySharp \`${k}\` | ${py[k].length} |`);
P(`| PySharp modules not found | ${pyMissing.map(code).join(", ") || "—"} |`);
P(`| MathemaSharp public methods | ${api.filter(a => !a[2].startsWith(".")).length} static, ${api.filter(a => a[2].startsWith(".")).length} instance |`);
P("");
P("## A.2 Coverage of COMMON-CORE.md §5");
P("");
P("Names that appear in the running registries but nowhere in the tables of COMMON-CORE.md §5. Each one needs a row (or an explicit mention) there.");
P("");
P(`**MatSharp** (${matUndescribed.length} of ${Object.keys(mat).length}): ${matUndescribed.map(code).join(", ") || "none"}`);
P("");
for (const [mod, names] of Object.entries(pyUndescribed)) { P(`**PySharp \`${mod}\`** (${names.length} of ${(py[mod] || []).filter(n => isNumericPy(mod, n)).length}): ${names.map(code).join(", ") || "none"}`); P(""); }
P("## A.3 MatSharp builtins by family, with the PySharp name match and the existing implementation");
P("");
const byFam = {};
const secKey = s => s.split(/[ .]/).slice(0, 2).map(Number);
for (const [n, v] of Object.entries(mat)) (byFam[v.fam[0]] ??= { sec: v.fam[1], rows: [] }).rows.push(n);
const famOrder = Object.entries(byFam).sort((a, b) => { const x = secKey(a[1].sec), y = secKey(b[1].sec); return x[0] - y[0] || x[1] - y[1]; });
P("| Family | COMMON-CORE | MatSharp names | With a PySharp name | With an implementation in MathemaSharp or the BCL |"); P("|---|---|---:|---:|---:|");
for (const [f, { sec, rows }] of famOrder) P(`| ${f} | §${sec} | ${rows.length} | ${rows.filter(n => pyMatches(n).length).length} | ${rows.filter(n => cover(n) !== "—").length} |`);
P("");
for (const [f, { sec, rows }] of famOrder) {
  P(`### ${f} (COMMON-CORE §${sec})`); P("");
  P("| MatSharp | Registered in | PySharp name | MathemaSharp / BCL |"); P("|---|---|---|---|");
  for (const n of rows.sort((a, b) => a.localeCompare(b))) {
    const where = mat[n].where === "core" ? (fileOf[n] || "operator / class") : mat[n].where;
    P(`| ${code(n)} | ${where} | ${pyMatches(n).slice(0, 4).map(code).join(", ") || "—"} | ${cover(n)} |`);
  }
  P("");
}
P("## A.4 PySharp numeric names with no MatSharp name");
P("");
const matNorm = new Set(Object.keys(mat).map(norm)), aliasNorm = new Set(Object.values(ALIAS).flat().map(norm));
for (const mod of ["math", "numpy", "numpy.linalg", "numpy.fft", "numpy.random", "random"]) {
  const o = (py[mod] || []).filter(n => isNumericPy(mod, n) && !matNorm.has(norm(n)) && !aliasNorm.has(norm(n)));
  P(`**\`${mod}\`** (${o.length} of ${(py[mod] || []).length}): ${o.map(code).join(", ") || "—"}`); P("");
}
P("## A.5 MathemaSharp public API");
P("");
const byType = {};
for (const a of api) if (!a[2].startsWith(".")) (byType[a[0].replace("MathemaSharp.", "") + "." + a[1].replace(/`\d+$/, "")] ??= new Set()).add(a[2]);
P("| Type | Static methods |"); P("|---|---|");
for (const t of Object.keys(byType).sort()) P(`| ${code(t)} | ${[...byType[t]].map(code).join(", ")} |`);
P("");
fs.writeFileSync(path.join(docsDir, "BUILTINS-COMPARISON.md"), out.join("\n"));
console.log(`Appendix written: MatSharp ${Object.keys(mat).length} names (${matUndescribed.length} not in COMMON-CORE §5), PySharp not in §5: ` +
  Object.entries(pyUndescribed).map(([m, v]) => `${m} ${v.length}`).join(", "));
