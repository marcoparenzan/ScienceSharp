# Language common core

One common core in MathemaSharp for the suite's languages — MatSharp, PySharp, C# and F# — so that the same question gets the same answer in every language, and each piece of maths is written, tested and optimised once. Status: **partial implementation, consolidated for review (2026-11-01)**. Step 0 has a scoped implementation; steps 1 and 1b are partly implemented; step 2 has a pilot (reductions and scans, 2026-11-02); steps 3–7 have not been implemented by this work. This is a review delivery, not a completed common core or a release.

## Consolidated review entry point — 2026-11-01

Consolidation gate passed **33/33** with `--no-images`:
`D:\Dev\BuildArtifacts\ecosystem-validation\20261101-133722`.
Final source heads, patches, test logs and the committed-source acceptance rerun are
in `D:\Dev\BuildArtifacts\handoff\20261101-133221-authorized-final-consolidation`,
starting with `REPORT.md` and `SOURCE-AFTER.json`.

**Provenance resolved:** after being informed of overlapping uncommitted work, the
user explicitly confirmed continuation to final delivery. Existing pending changes
were backed up, reviewed and consolidated on separate local branches; their original
authorship is not claimed by the consolidator. PySharp cancellation support is now
committed as `9765f45`, reviewed against live CPython **3.12.10**, with **1546 passed /
13 skipped**. The original pending patches and untracked files are retained in the
bundle. There is no longer an implicit uncommitted cancellation prerequisite.

The earlier read-only review `2026-11-01-common-core-final-review.md` and failing gate
`20261101-120319` remain historical evidence, not overwritten or waived. Final
acceptance is current-machine source verification, not a fresh-machine package,
public release or cross-platform reproducibility proof.

### Implemented and verified

| Area | What exists | Evidence / exact scope |
|---|---|---|
| Typed views | NDSharp `ArrayView<T>` and NDArray adapters; optional MatSharp/PySharp host adapters | 28 dtype byte-preservation cases; real Mat/Python host round-trip; Mat import is whole-buffer column-major real dense double only |
| Scalar facade | `Round` (two overloads), `Floor`, `Ceiling`, `Truncate`, `Sin`, `Cos`, `Tan`, `Sqrt`, `Exp`, `Log` | 10 function names, 11 scalar signatures; six IEEE formats, plus BCL decimal for rounding; BCL fast profile |
| Span facade | The same currently implemented scalar families | 11 span overloads; scalar bit parity, in-place and pre-write overlap/length checks; warmed-double allocation tests for tested families |
| Mathematical constants | All 13 values listed in COMMON-CORE §3.3 | 100-digit generated values stable at 160/200 mpmath digits; 78 format references |
| Mathematical metadata | Immutable catalog, symbols, source, unit vectors, lookup and typed value conversion | 13 dimensionless records; measured uncertainty zero is not finite-decimal approximation error |
| CODATA source | Checksummed NIST CODATA 2022 import | 355 source records, 81 exact markers, 62 printed truncated values; raw source retained externally |
| Unit dimensions | Coherent SI products and integer powers | 293 CODATA rows recognized, 62 explicitly unsupported; no scale or non-SI conversion |
| Physical catalog | 7 exact SI definitions, 3 measured values (G/alpha/mu0), 3 regenerated formulas (R/F/hbar) | 13 entries, not all 355 source rows; finite/nonzero representability required; source uncertainty retained |
| Independent accuracy samples | Sqrt/Exp/Log for binary64 | 40 references via Python decimal at 100/200 digits; measured max 0 ULP on recorded runtime; sample acceptance 1 ULP, not a universal bound |
| F# integration | Separate net11 runner and C# process test | 624 matching rows: 78 mathematical values, 468 scalar calls, 78 physical values/errors; both languages use the common algorithms |
| MatSharp engine state | Warning routing, implicit timer origin, command-window format | Per-engine during synchronous Run execution; direct runtime fallbacks remain shared; same-engine concurrency not supported |

Current suites in the successful gate: MathemaSharp solution **541 passed** (Core
234 and one C#/F# integration test), NDSharp core **473 passed**, MatSharp **175
passed**, PySharp current working tree **1546 passed / 13 skipped**. These are separate
suite counts, not a sum of all ecosystem tests. Warnings and skips are not waived.

### Remaining work, mapped to the original plan

| Step | State | Work still required before acceptance |
|---|---|---|
| 0 | Scoped implementation, review pending | Accept/revise Mat layout and class restrictions, wrapper identity and source dependency strategy; acknowledge missing pre-change full-gate evidence |
| 1 | Partial | Remaining scalar surface (about 110 planned functions), Mod/conversion/NaN policies, complex call shapes, full per-type independent reference corpus and actual language adapters |
| 1b | Partial | Remaining CODATA measured and derived records, non-SI/prefix/scale support, edition/variant policy, independent physical rounding/uncertainty checks, F# package and units of measure |
| 2 | Pilot done, partial | Remaining §5.3 functions (selection-based median and quantile, complex ordering; covariance/correlation and the matrix product are done in NDSharp, 2026-11-06; `nan*` and float16 are done in NDSharp, 2026-11-06; done 2026-11-06: quantile with 13 methods, mode, histogram, trapezoid and gradient kernels, integer element types and multi-axis reductions in NDSharp, `median`/`percentile` in NDSharp, `quantile`/`prctile` in MatSharp; `gradient` in MatSharp and `gradient`, `trapezoid`, `histogram` in NDSharp/numpy done; MatSharp `mode`, `trapz`, `histc`, `median` stay in MatSharpLib by design); MatSharp reaches the kernels through the optional `MatSharpLib.Kernels` and numpy through `NDSharp` (which references `MathemaSharp.Kernels`) (decision M-14 closed 2026-11-06: MatSharpLib depends on MathemaSharp.Core and LinearAlgebra only); PySharp covers float64 contiguous one-axis calls only; no comparison with CPython/NumPy |
| 3 | Started 2026-11-06 | Sort, argsort and searchsorted are kernels, used by NDSharp (numpy); MatSharp keeps its own `sort`/`unique`/`sortrows`. Done for numpy: complex ordering, `partition`, `argpartition`, `lexsort`. Still to do: sets (`union`, `intersect`, `setdiff`), polynomials, interpolation, MATLAB-style `sort` in the adapter, conformance with Octave and NumPy |
| 4 | Not started | Shared formatter, regex dialect and reproducible RNG services with real language comparisons |
| 5 | Not started by this work | Unify factorizations/canonical signs and FFT on shared kernels; existing libraries are not evidence of this migration being complete |
| 6 | Not started | Shared cells/structs/lists/dicts value exchange and cross-kernel notebook proof |
| 7 | Not started | ReproducibleMath implementation, source licensing review and Windows/Linux zero-ULP evidence |

No Python/MATLAB arithmetic builtin was switched to GenericMath by these tranches.
Source libraries and installed preview packages remain separate. No public package,
global tool or extension publication/installation was performed by this work.

### Decisions worth discussing

1. Can the narrow Mat zero-copy import contract stand, or must arbitrary layouts
   have an explicit copying adapter and class/complex model?
2. Should mathematical/physical definitions share one metadata type and dimension
   representation, instead of the current separately scoped models?
3. Is strict physical value/uncertainty underflow rejection the right default, or
   should it become an explicit conversion policy?
4. Which currently duplicated reductions should be the first end-to-end pilot,
   rather than indefinitely expanding scalar wrappers before adapter adoption?
5. How should source references and the SDK-coupled F# runner become reproducible
   package dependencies? No clean-machine release proof exists yet.
6. What independent accuracy and cross-platform acceptance thresholds are required?
   BCL forwarding, same-runtime bit equality and correctly rounded math are distinct.

**Precision correction verified at runtime:** the exact SI Planck value rounds in
Decimal32, but is preserved in Decimal64/128. Exact source status never guarantees
exact representation in every type. The probe and numbers are in the reviewer bundle.

### Practical review commands

From `MathemaSharp`:

```powershell
dotnet build src/MathemaSharp.slnx -c Release
dotnet test src/MathemaSharp.slnx -c Release
dotnet test src/tests/CommonCore.Language.Tests -c Release
dotnet run --file ops/ValidateEcosystem.cs -- --no-images
```

Generator prerequisites and commands are in MathemaSharp/USAGE.md. Generated data
must not be hand-edited. The builtin inventory was regenerated twice against the
current snapshot with identical output; Appendix A.2 reports no uncovered registered
names. Name coverage does not mean implementation sharing or numerical parity.

The step-0 section below is historical implementation evidence; the snapshot above
is the current delivery status.

## Step 2 — reductions and scans pilot (2026-11-02)

New library `MathemaSharp.Kernels` (BCL only): `Lane(Length, Inner, Outer)` over a contiguous buffer, `NanPolicy`, `SumMethod` (Sequential, Compensated,
Pairwise = `numpy.add.reduce`), `VarianceMethod` (Welford, TwoPass = NumPy); `Reductions` (Sum, SumOfSquares, Product, Mean, Variance, StandardDeviation, Range,
Min, Max with indices, Median, Any, All, CountNonZero) and `Scans` (Scan: sum, product, max, min, forward or reverse; Difference). 38 unit tests.

| Adapter | What is routed | Defaults it chooses | Evidence |
|---|---|---|---|
| MatSharp, `MatSharpLib.NDSharp/ReductionFunctions.cs` (bridge `0.1.1-net11-preview.5`) | plain real-double calls of sum prod mean median range var std max min cumsum cumprod cummax cummin diff; everything else, and every call with more than one output except `[m,i]=max/min`, goes to the previous builtin | MATLAB: NaN propagates in sum/prod/mean/median, is omitted by min/max/cummax/cummin; N−1 or N for var/std, one element gives 0; 1-based indices | `MatSharpLib.Tests` 175 → 301 passed (119 expressions compared with and without the bridge); `OctaveDiff` 515/525 same, same ten differing lines; Octave embedded tests with the bridge registered, block by block against the unbridged run: see the hand-off report |
| PySharp, `PySharpLib.Numpy/NumpyReductions.cs` (`2.5.1-net11-preview.3`) | float64, C-contiguous, non-empty, axis `None` or one axis, no `dtype=`/`out=`: sum prod max min mean std var cumsum cumprod | NumPy: NaN propagates, `ddof=0`, pairwise sum, two-pass variance | `PySharp.Tests` 1546 → 1634 passed, 13 skipped; 88 expressions bit-identical to NDSharp with the kernel path off and on |

* **Deviation from the plan** ("both adapters switched"): the default `MatEngine` still uses the original builtins; MatSharpLib may not reference the kernels (AGENT-RULES 3.3). Decision needed: keep it so, copy the lane kernels into MatSharpLib, or add an optional hook (MatSharp OPENPOINTS M-14).
* **Behaviour change:** `median([realmax realmax])` is `realmax` (it was `Inf`: the sum overflowed); the median of values of opposite sign near `realmax` is 0.
* NDSharp is unchanged. Benchmarks: `MathemaSharp/src/benchmarks/MathemaSharp.Benchmarks/ReductionBenchmarks.cs`; results in the hand-off report.
* Branches `agent/core-step2-reductions-20261102` in MathemaSharp, MatSharp and PySharp (PySharp: local, not pushed). Nothing packed, installed or published.

## Step 0 — implemented perimeter (2026-10-31)

| Layer | Source API | Contract |
|---|---|---|
| NDSharp | `ArrayView<T>`, `NDArray.AsArrayView<T>()`, `NDArray.FromArrayView(view, dtype)` | Shared CLR element storage, copied shape/stride metadata, validated bounds, negative/zero element strides; explicit dtype and exact CLR type |
| MatSharp optional bridge | `MatArrayViews.ToView`, `FromView` | Real dense class-double storage; import requires whole-buffer column-major layout and zero offset. Complex, other classes and sparse flags are rejected. Existing copying bridge remains available. |
| PySharp optional numpy binding | `NumpyArrayViews.ToView<T>`, `FromView(view, dtype)` | ndarray wrappers only, no scalar coercion; shared storage and snapshot metadata. Rank-zero imports remain ndarrays. |

Shared writes require synchronization with interpreter execution and bypass Mat
copy-on-write. Original wrapper `Base`/`Tag` identity is not transferred. Mat rank-one
imports explicitly become row vectors; arbitrary strided Mat imports do not silently
copy. These are host interop APIs, not migrated arithmetic builtins.

### Evidence and remaining work

- NDSharp core: 467 → 473 passed; MatSharp: 161 → 166 passed.
- PySharp: 1507 → 1541 passed, with the same 13 skipped tests.
- 28 dtype byte-preservation cases and a direct Mat host API → actual Python
  transpose → Mat host API round-trip pass. This is not Mat interpreter execution
  or a cross-language arithmetic equivalence corpus.
- Post-change gate: **33/33 steps**, `--no-images`, report
  `D:\Dev\BuildArtifacts\ecosystem-validation\20261031-082005`.
- No pre-change full gate was recorded; full-gate baseline parity is not claimed.
- Branch: `agent/core-step0-arrayview-contract`. Implementation commits: NDSharp
  `7608a8a`, MatSharp `270fe5e`, PySharp `13dbe03` and `0c74221`.
- Source versions: NDSharp `2.8.1-net11-preview.2`, MatSharp.NDSharp
  `0.1.1-net11-preview.4`, PySharp.Numpy `2.5.1-net11-preview.2`. No new packages
  were produced. The optional bindings reference sibling NDSharp source; the
  Python test project alone also references the MatSharp bridge.
- Reviewer hand-off: `D:\Dev\BuildArtifacts\handoff\2026-10-31-core-step0-arrayview.md`.

Before closing step 0, review its explicit Mat perimeter, source deployment choice
and missing pre-change full-gate evidence. Packaging and cross-platform checks are
not implied by that step-0 gate. The later scalar/constants/F# work is summarized
above; reductions migration has still not started.

| Document | Content |
|---|---|
| [COMMON-CORE.md](COMMON-CORE.md) | The design: `GenericMath` (§2), scientific constants (§3), architecture (§4), every builtin matched by function (§5), tests per language and across languages (§6), risks (§7), order of work (§8) |
| [BUILTINS-COMPARISON.md](BUILTINS-COMPARISON.md) | Appendix A, **generated**: names from the running registries of MatSharp, PySharp and MathemaSharp, name matches, existing implementations, and the names §5 does not describe yet. Regenerate with [`tools/Builtins-Inventory/Update-BuiltinsInventory.ps1`](../../tools/Builtins-Inventory/Update-BuiltinsInventory.ps1) |
| [AGENT-RULES.md](AGENT-RULES.md) | Rules for AI coding agents doing this work, so that the result can be reviewed: branches, commits, tests and baselines, test log; a step plan updated after every step, an append-only journal and a hand-off report in `D:\Dev\BuildArtifacts\handoff\`; stop conditions; the review checklist |

**2026-11-06, NDSharp:** the reductions, scans, statistics, products, covariance, sorting and searching of NDSharp (the numpy engine) run only on `MathemaSharp.Kernels`; its own general engine was deleted. Also on MathemaSharp since then: the FFT (`Fourier` kernel). Still only in NDSharp (not yet on MathemaSharp): the elementwise functions (whose scalar math is .NET generic math already), the rest of linear algebra, random generation, complex sums and products at numpy's grouping.
