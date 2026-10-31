# Language common core

One common core in MathemaSharp for the suite's languages — MatSharp, PySharp, C# and F# — so that the same question gets the same answer in every language, and each piece of maths is written, tested and optimised once. Status: step 0 has a scoped source implementation and a successful post-change ecosystem gate; reviewer acceptance is pending (ScienceSharp OPENPOINTS G15, ROADMAP P6b). Steps 1–7 remain proposals.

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
not implied by the passing source gate. No scalar layer or reductions migration
has started.

| Document | Content |
|---|---|
| [COMMON-CORE.md](COMMON-CORE.md) | The design: `GenericMath` (§2), scientific constants (§3), architecture (§4), every builtin matched by function (§5), tests per language and across languages (§6), risks (§7), order of work (§8) |
| [BUILTINS-COMPARISON.md](BUILTINS-COMPARISON.md) | Appendix A, **generated**: names from the running registries of MatSharp, PySharp and MathemaSharp, name matches, existing implementations, and the names §5 does not describe yet. Regenerate with [`tools/Builtins-Inventory/Update-BuiltinsInventory.ps1`](../../tools/Builtins-Inventory/Update-BuiltinsInventory.ps1) |
| [AGENT-RULES.md](AGENT-RULES.md) | Rules for AI coding agents doing this work, so that the result can be reviewed: branches, commits, tests and baselines, test log; a step plan updated after every step, an append-only journal and a hand-off report in `D:\Dev\BuildArtifacts\handoff\`; stop conditions; the review checklist |
