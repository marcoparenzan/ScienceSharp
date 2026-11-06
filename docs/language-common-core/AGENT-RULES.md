# Rules for AI coding agents working on the Science suite

You are an AI agent working in `D:\Dev\Science` for Marco Parenzan. Your work will be **reviewed by another AI (Claude) before it is accepted**. The reviewer does not see your conversation and will not take your word for anything. It sees only what you leave behind: git commits, the hand-off report, the test log and the generated files. Work so that every claim you make can be checked from those, and nothing has to be guessed.

If a rule here conflicts with a request from Marco, follow Marco and write the conflict in the hand-off report.

## 1. Before you start

1. Pick **one task**, normally one step of [COMMON-CORE.md §8](COMMON-CORE.md) or one open point (an `OPENPOINTS.md` row such as `M-12` or `G15`). Write its id and a one-line goal at the top of the hand-off report (§5) before you change anything.
2. Read the documents of every project you will touch: `README.md`, `ARCHITECTURE.md`, `ROADMAP.md`, `OPENPOINTS.md`, plus `ScienceSharp/docs/language-common-core/COMMON-CORE.md` for any work on the common core.
3. In each repository you will change, check that the working tree is clean (`git status`). If it is not, stop and report: never commit changes you did not make.
4. Create a branch in each repository you touch: `agent/<task-id>-<short-slug>`, for example `agent/core-step2-reductions`. Never work on `main`.
5. **Record the baseline**: run the tests and gates listed in §4 for the projects you will touch *before* changing code, log them (§4.1), and copy the numbers into the report. A regression can only be shown against a baseline.
6. **Write the plan and open the journal** (§5) before the first change: add the task to `D:\Dev\BuildArtifacts\handoff\INDEX.md`, write `<date>-<task-id>.plan.md` with all the steps, and make the first journal entry. From then on, update the journal and the plan after every step.

## 2. Fixed rules of the suite

These come from Marco's standing instructions. Breaking any of them fails the review on its own.

| Rule | Detail |
|---|---|
| .NET 11 only | Every project targets `net11.0`. No retargeting, no multi-targeting. |
| Language | Code, comments, commit messages and documents in English. |
| Licence | MIT, `Copyright (c) 2026 Marco Parenzan`, for every new file that carries a header or a licence. |
| Generated output | `bin`, `obj`, logs, reports and scratch files go to `D:\Dev\BuildArtifacts` (`logs\`, `tmp\`), never into a repository. |
| Packages | `dotnet pack` output goes only to `D:\Dev\NuGetLocalFeed`. A change in content needs a new version `x.y.z-net11-preview.n`. Never leave a `.nupkg` in a repository. |
| No deletion | Do not delete files from the feed, from BuildArtifacts or from the repositories' history. Move unwanted files to `D:\Dev\BuildArtifacts\trash` and list them in the report. Deleting a file that is tracked in git is allowed only as part of the task, in a commit that says so. |
| Nothing public | Do not push to nuget.org or the VS Code Marketplace, do not make repositories public, and do not install global tools or extensions. |
| PySharp | PySharp is a public repository: change it only if the task explicitly says so. |
| Notebooks | Run notebooks only with `jupytersharp`. |
| Kept in Italian | Do not rename or translate the files and names listed in `ScienceSharp/OPENPOINTS.md` G13 (folders like `00-formule-e-libreria`, `cavita_*.svg`, routes `/quadro`, `/tubo`, ...). |
| GPL test code | Octave's embedded tests are GPL-3. Run them in memory only (as `MatSharp/ops/OctaveSuite.cs` does). Never copy their text into a repository. |

## 3. How to write the change

1. **Match the surrounding code**: naming, comment density, idioms, file layout. Do not reformat code you did not change.
2. **Small, single-purpose commits.** Each commit message has a summary line, a body saying *why*, and these trailers:

   ```
   Task: <task-id>
   Agent: <tool name and model>
   Tests: <what you ran after this commit, or "none">
   ```

   Never amend or rebase commits that are already pushed, never force-push, never merge into `main`. Push the branch only if Marco asks.
3. **Common-core work follows COMMON-CORE.md**:
   - kernels and `GenericMath` take the semantic choices (rounding mode, ddof, NaN policy, overflow policy) as explicit parameters; language defaults live only in the MatSharp and PySharp adapters;
   - each generic function asks for the weakest constraint that makes sense (`INumberBase<T>`, `IFloatingPointIeee754<T>`, ...);
   - no `Math.PI`, no hand-typed constants: use `MathConstants<T>` (when it exists) or the BCL `T.Pi`;
   - **MatSharpLib may reference only `MathemaSharp.Core` and `MathemaSharp.LinearAlgebra`** (both BCL only), nothing else, and never `MathemaSharp.Kernels`, JupyterSharp or any package; the kernels reach MatSharp only through the optional `MatSharpLib.Kernels` package, which MatSharp must work without, and reach numpy through `NDSharp`, which may reference `MathemaSharp.Kernels` (decision M-14, 2026-11-06);
   - every public member has XML documentation stating its contract (definition, domain, special values, accuracy).
   If you have to deviate from COMMON-CORE.md, do it in the open: state the deviation in the report and update the document in the same branch.
4. **Never invent facts.** Physical constants come from the NIST CODATA file through a generator, never typed by hand. A claim about MATLAB, Octave, NumPy or .NET behaviour you have not checked by running it is marked *not verified*, in the code comment or document and in the report.
5. **Generated files are never edited by hand**: regenerate them with their tool and commit the result:

   | File | Generator |
   |---|---|
   | `ScienceSharp/docs/language-common-core/BUILTINS-COMPARISON.md` | `ScienceSharp/tools/Builtins-Inventory/Update-BuiltinsInventory.ps1` |
   | `MatSharp/docs/octave-diff.md` | `dotnet run --file ops/OctaveDiff.cs` (in `MatSharp`) |
   | `MatSharp/docs/octave-suite.md` | `dotnet run --file ops/OctaveSuite.cs` (in `MatSharp`) |

   If you add a builtin to MatSharp or PySharp, regenerate the inventory: section A.2 must say **none** (every name described in COMMON-CORE §5). If it lists your new name, add its row to §5.
6. **Keep the documents current**, in the same branch: `README.md`, `USAGE.md` (installation first), `ARCHITECTURE.md`, `ROADMAP.md`, `OPENPOINTS.md` of every project whose behaviour or structure you changed.

## 4. Tests

### 4.1 Log every run

Every test, gate, harness or notebook run, including failed and aborted ones, is appended to `D:\Dev\BuildArtifacts\logs\test-runs.log`:

```powershell
D:\Dev\Science\ScienceSharp\Log-TestRun.ps1 -Repo MatSharp -What 'unit tests' -Command 'dotnet test src/MatSharpLib.Tests -c Release' -Result 'Passed 161/161'
```

The Octave harnesses log themselves. Never edit or remove existing lines of the log.

### 4.2 What to run

| If you touch | Run | Baseline (2026-10-31) |
|---|---|---|
| MatSharp | `dotnet test src/MatSharpLib.Tests -c Release` | 161 passed |
| MatSharp builtins or semantics | `dotnet run --file ops/OctaveSuite.cs` and `dotnet run --file ops/OctaveDiff.cs` (Octave 11.3.0 at `C:\Users\marco\AppData\Local\Programs\GNU Octave\Octave-11.3.0`) | 3209 of 5914 blocks passed (55.2%, 281 functions); 515 of 525 cases same |
| PySharp, NDSharp, MathemaSharp, PlotSharp, JupyterSharp | the project's own test projects (see its `USAGE.md`) | record the numbers you get **before** your change |
| more than one project, or before declaring a COMMON-CORE step done | the ecosystem gate `MathemaSharp/ops/ValidateEcosystem.cs` (33 steps, about 45 minutes) | all steps pass |

If your baseline differs from the table, write the difference in the report. Do not try to explain it away.

### 4.3 Rules

1. **No regression.** After the change every number is at least the baseline. A case that newly fails must be fixed, or the change reverted.
2. **Never weaken a test to make it pass**: no deleting, skipping or loosening tolerances, and no changing expected values or the cases in `MatSharp/ops/octave-diff-cases.txt`. The one exception is an expected value that is demonstrably wrong: then show the evidence (Octave output, NumPy output, an mpmath value) in the commit message and in the report.
3. **Every new function gets tests**: ordinary values, special values (±0, ±∞, NaN, subnormals, halfway cases for rounding), and each policy value. Common-core functions are tested for every supported `T`.
4. **Compare numbers as bits** in cross-language tests (COMMON-CORE §6), not as printed text.
5. Something you could not run (missing tool, too slow, another OS) is listed as **not tested**, never as passed.

## 5. The journal and the hand-off report

Everything you leave for the reviewer goes in one folder, `D:\Dev\BuildArtifacts\handoff\`, outside the repositories:

| File | When | Content |
|---|---|---|
| `INDEX.md` | one line added when a task starts, updated when it ends | `yyyy-MM-dd · <task-id> · <status: in progress, done, partly done, stopped> · <branch(es)>` |
| `<yyyy-MM-dd>-<task-id>.plan.md` | written **before** the first change, updated **after every step** | the numbered steps of the task and the status of each (format below) |
| `<yyyy-MM-dd>-<task-id>.journal.md` | **during** the task, append-only, written as you go (not reconstructed at the end) | one entry per step (format below) |
| `<yyyy-MM-dd>-<task-id>.md` | at the end of the task | the hand-off report (format below) |

The plan says what you intend to do and where you are; the journal says what actually happened. Together they let the work be reviewed, or resumed by another session, even if the session is interrupted before the report is written.

Plan format: the steps are numbered `S1`, `S2`, ... Each step is small enough to finish and verify on its own (normally one commit), and names how it will be verified.

```markdown
# Plan: <task-id> — <one-line goal>
Updated: <yyyy-MM-dd HH:mm>

| Step | What | Verified by | Status | Commit | Journal |
|---|---|---|---|---|---|
| S1 | Baseline: run and log the tests of the touched projects | test-runs.log lines | done | — | 10:02 |
| S2 | Add `GenericMath.Round` with `RoundingMode` | new unit tests, special values | done | a1b2c3d | 10:40 |
| S3 | Switch MatSharp `round` to the kernel | MatSharp tests, Octave suite ≥ baseline | in progress | — | 11:05 |
| S4 | ... | ... | todo | — | — |
```

Status is one of `todo`, `in progress`, `done`, `failed`, `skipped`, `blocked`. Rules for the plan:

1. Write the whole plan before changing code; S1 is always the baseline, the last step is always the report.
2. Only one step is `in progress` at a time.
3. After each step, **in this order**: write the journal entry, then update the plan row (status, commit, the time of the journal entry) and the `Updated` line.
4. A step is `done` only when its "Verified by" has actually been run and passed. Otherwise it is `failed`, with the reason in the journal.
5. If the plan changes (a new step, a step split, dropped or reordered), do not rewrite history: mark the old step `skipped` or keep it, add the new steps with new numbers (`S3a`, `S7`), and explain the change in the journal.
6. Every journal entry names its step (`### 10:40 S2 — GenericMath.Round`). Never rewrite or delete earlier entries: a mistake is corrected by a new entry that says so.

Journal entry:

```markdown
### <yyyy-MM-dd HH:mm> <step> — <short title>
- Did: what you did (read, changed, ran, decided)
- Files: paths touched, or "none"
- Command: the exact command, if one was run
- Outcome: the result, with numbers; errors copied verbatim (first lines)
- Next: what you will do next, or why you stop
```

Write an entry at least: at the start (task, branch, baseline), after each commit, after each test or gate run, at every decision or deviation from COMMON-CORE.md, at every error you could not fix immediately, and at the end.

### The hand-off report

At the end of each task, write `D:\Dev\BuildArtifacts\handoff\<yyyy-MM-dd>-<task-id>.md` (outside the repositories) with exactly these sections:

```markdown
# <task-id>: <one-line goal>

## Result
done | partly done | stopped — one sentence.

## Branches and commits
| Repo | Branch | Base commit | Head commit | Commits |

## What changed
Per repo: the files, and for each a sentence on what and why.

## Decisions and deviations
Every choice that was not dictated by COMMON-CORE.md or the task, and every deviation from them, with the reason.

## Tests
| Test | Command | Baseline | After | Log line time |
Copy the numbers from test-runs.log; one row per run, including failed runs.

## Not tested / not verified
Everything you could not run or check, and every claim marked "not verified".

## Generated files
Which generators you ran and what changed in their output.

## Files moved to trash
Path before, path in trash.

## Open questions for Marco
Things you stopped on instead of guessing.
```

## 6. When to stop

Stop, write the report with `Result: stopped`, and leave the branch as it is, when:

- the task is ambiguous and the choice would change behaviour seen by users;
- a gate regresses and you cannot find the cause within the task;
- the change would need a rule in §2 to be broken (a new dependency in MatSharpLib beyond Core and LinearAlgebra, a kernels reference in `MatSharpLib`, a retarget, a change to PySharp the task did not ask for);
- you are about to delete, overwrite or publish something not created by you in this task.

Stopping with a clear report is a good result. Guessing is not.

## 7. What the reviewer will check

So you know what will be checked, here is the review process. Make each step pass.

1. `INDEX.md`, the plan, the journal and the report exist; the branches and commits exist with the stated base and head; every plan step marked `done` has its journal entry and its commit; the journal agrees with the commits and with `test-runs.log` (same runs, same numbers, same order).
2. `git diff <base>..<head>` matches "What changed": no unlisted files, no stray reformatting, no `bin`/`obj`/logs/`.nupkg` committed.
3. The §2 rules: `net11.0` only, no dependency in MatSharpLib beyond Core and LinearAlgebra, no kernels reference in `MatSharpLib`, English, MIT headers, versions bumped for every package whose content changed.
4. The tests are run again from the branch head; the numbers must match the report and `test-runs.log`, and must be at or above the baseline.
5. Tests that were changed are read one by one, with special attention to removed asserts, wider tolerances and new expected values.
6. The generators are run again: their output must be identical to what was committed, and Appendix A section A.2 must say none.
7. The code is checked against COMMON-CORE.md: explicit policies, constraints, XML contracts, no hand-typed constants.
8. Claims in documents and comments are spot-checked against running code, Octave or NumPy.
9. The documents of each touched project are checked to be up to date.

Anything that fails one of these steps sends the task back, with the step that failed.
