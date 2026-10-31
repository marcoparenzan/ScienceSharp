# Language common core

One common core in MathemaSharp for the suite's languages — MatSharp, PySharp, C# and F# — so that the same question gets the same answer in every language, and each piece of maths is written, tested and optimised once. Status: proposal (ScienceSharp OPENPOINTS G15, ROADMAP P6b); nothing is implemented yet.

| Document | Content |
|---|---|
| [COMMON-CORE.md](COMMON-CORE.md) | The design: `GenericMath` (§2), scientific constants (§3), architecture (§4), every builtin matched by function (§5), tests per language and across languages (§6), risks (§7), order of work (§8) |
| [BUILTINS-COMPARISON.md](BUILTINS-COMPARISON.md) | Appendix A, **generated**: names from the running registries of MatSharp, PySharp and MathemaSharp, name matches, existing implementations, and the names §5 does not describe yet. Regenerate with [`tools/Builtins-Inventory/Update-BuiltinsInventory.ps1`](../../tools/Builtins-Inventory/Update-BuiltinsInventory.ps1) |
| [AGENT-RULES.md](AGENT-RULES.md) | Rules for AI coding agents doing this work, so that the result can be reviewed: branches, commits, tests and baselines, test log; a step plan updated after every step, an append-only journal and a hand-off report in `D:\Dev\BuildArtifacts\handoff\`; stop conditions; the review checklist |
