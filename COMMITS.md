# ScienceSharp — Commit plan

Status: **executed and published on 2026-10-30. All 9 repos are committed and merged into `main` / `master`, and pushed to GitHub (section 8).** The state is recorded in [SUITE-STATE.md](SUITE-STATE.md). Written 2026-10-30 from a read-only survey of every repository; the six decisions of section 3 were answered the
same day, and the go-ahead was given. Related open point: [OPENPOINTS.md](OPENPOINTS.md) G8.

## 1. What the survey found

| Repo | Branch | History | Remote | Changed | What the changes are |
| --- | --- | --- | --- | --- | --- |
| NDSharp | `main` | 1 commit ("Baseline iniziale") | none | 21 modified, 7 new | licensing and notices, contour/precision work, new `ndsharp` CLI, notebook pins and regeneration, docs |
| PlotSharp | `main` | 1 commit | none | 11 modified, 7 new | contour/field library work, new `plotsharp` CLI, contracts and docs, LICENSE |
| MatSharp | `main` | 1 commit | none | 4 modified, 4 new | CLI fixes (`--version`, missing file), VS Code extension, USAGE/OPENPOINTS, LICENSE |
| MathemaSharp | `main` | 1 commit | none | 67 modified, 5 new | gate scripts moved to JupyterSharp, `ndsharp-notebooks` step, new `mathema` CLI, **plus 50 generated files** (13 gate evidence files and 37 notebooks whose outputs the gate rewrote; see D4) |
| PySharp | `main` | 112 commits | `origin` (GitHub), 0 ahead | 46 modified, 55 new, **99 deleted** | the 99 deletions are `src/NDSharp*`, moved to the NDSharp repo; kernel plugin renamed to `JupyterSharp.Kernels.PySharp` with tests; extension; docs |
| JupyterSharp | `csharp-console-capture-relative-paths` | 21 commits | `origin` = `JupyterNet.git`, default `master` | 31 modified, 15 new, **37 deleted** | the rename JupyterNet → JupyterSharp (deleted old names, new names untracked), `display`/`HTML`/`#r "nuget:"`, extension, docs |
| ScienceSharp | — | **not a repo** | — | all of it | suite docs, installer and clean-up scripts, templates, three VS Code extensions' suite counterpart |
| Articoli/2026.10 NavierStokes, DecimalInDotNet11 | — | **not repos** | — | — | the article projects |
| `D:\Dev\Science` root | — | **not a repo** | — | 5 loose files (moved into `ScienceSharp/docs/consolidation/` on 2026-10-30) | `ROADMAP.md`, `LICENZE-ATTRIBUZIONI.md`, `MATRICE-SORGENTE-DESTINAZIONE.md`, `PERIMETRO-NDSHARP.md`, `PROMPTS.md` |

Risk checks:

- **Secrets:** none. The scan matched five PySharp lines; all are placeholders (`<hub>`, `...`, a 4-character test value) in files that are already tracked.
  `config.json`, which holds a device key, is gitignored and does not exist.
- **Large files:** nothing over 2 MB would be committed, **except** `MatSharp/vscode-extension/node_modules` (13 MB): MatSharp's `.gitignore` does not ignore
  `node_modules`, `out` or `*.vsix`. Fix first (section 4, step 0). PySharp and JupyterSharp already ignore them.
- **Line endings:** `core.autocrlf=true` and no `.gitattributes`. Git will warn "LF will be replaced by CRLF" for the working files; harmless, but every repo
  would benefit from a `.gitattributes`.
- **`.ralfai` folders:** ignored in four repos; MatSharp and PySharp have none.
- **Identity:** the global git identity is `Marco Parenzan <marco.parenzan@1nn0va.it>`, not the email of your Claude account.
- **Cross-repo coupling:** the gate and several scripts reach into sibling folders by relative path (`../JupyterSharp/src/JupyterSharp.Cli`,
  `../NDSharp/src/notebooks`), and the PySharp plugin pins JupyterSharp `preview.4`. There are no submodules, so a checkout of one repo at its new commit
  needs the others at theirs. Section 5 handles that with a snapshot file.

## 2. Principles

1. **One branch per repo, `main`/`master` untouched.** Work on `consolidation-2026-10`; you merge when satisfied. Easy to abandon.
2. **No blind `git add -A`.** Every commit stages an explicit path list, so generated files and strays cannot slip in.
3. **Logical commits**, each building and passing its own tests. About 30 in total.
4. **Dependency order** (section 4): JupyterSharp → PySharp → NDSharp → PlotSharp → MatSharp → MathemaSharp → ScienceSharp.
5. **Prove that committed = tested:** after the last commit, check out clean and run the full gate again (about 13 minutes).
6. **No push, no history rewrite, no force.** The two repos with a remote stay unpushed until you say so.
7. Commit messages in English, imperative, **without** a Claude co-author trailer (D6). The author is the configured identity (D1).

## 3. Decisions (answered 2026-10-30)

| # | Question | Decision |
| --- | --- | --- |
| D1 | Author identity | `Marco Parenzan <marco.parenzan@1nn0va.it>`, as already configured globally. |
| D2 | JupyterSharp base | Branch from `csharp-console-capture-relative-paths` (keeps its unpushed commit). The remote is still `JupyterNet.git`; renaming it on GitHub is decided when you push. |
| D3 | Scope | **ScienceSharp becomes its own repo.** The 5 loose root files move into `ScienceSharp/docs/consolidation/`. **NavierStokes and DecimalInDotNet11 each get their own repo.** |
| D4 | Gate output | **Stop tracking the gate evidence; commit the notebooks without outputs.** *Revised the same day with evidence: commit the notebooks WITH outputs and make the outputs reproducible* (section 7). |
| D5 | Branches | A `consolidation-2026-10` branch per repo; `main`/`master` untouched. |
| D6 | Co-author trailer | **None.** |

## 4. The plan per repository

Each numbered item is one commit. File lists are what the survey found; they are re-verified with `git status` immediately before staging.

### 4.0 Before the first commit

1. Fix `MatSharp/.gitignore`: add `node_modules/`, `out/`, `*.vsix`, and `.ralfai/`. Same `.ralfai/` line for PySharp.
2. Add a `.gitattributes` (`* text=auto`, `*.ps1 text eol=crlf`, `*.sh text eol=lf`) to each repo, as its own first commit.
3. Run the gate on the final working tree (done 2026-10-30: report `20261030-133355`, 32 steps, all exit 0) and keep its report id.
4. Create `consolidation-2026-10` in every repo (JupyterSharp from `csharp-console-capture-relative-paths`, D2). The two article projects and ScienceSharp are `git init`ed first (D3).

### 4.1 JupyterSharp (rename plus features)

1. **Rename JupyterNet to JupyterSharp** — `src/JupyterNet.*` → `src/JupyterSharp.*`, `tests/JupyterNet.Tests` → `tests/JupyterSharp.Tests`, solution and
   `Directory.Build.*`. The new files already contain this session's code changes (`display`, `HTML`, `#r "nuget:"`, `using var`, native resolver, the CLI), so
   the rename and the features cannot be separated into two clean commits; it goes in as one, and `git log --follow` still tracks the files (rename detection).
2. VS Code extension: `vscode-extension/*`, `build/package-extension.ps1` (per-platform packages, native libraries left out, `-BundleNatives`).
3. Packaging: `build/pack.ps1`, `samples/*`, `Directory.Build.props`.
4. Docs: `README`, `USAGE`, `ARCHITECTURE`, `CHANGELOG`, `OPENPOINTS`, `ROADMAP`, `docs/*`, `CONVERSATION`, `PROMPTS`.

### 4.2 PySharp

1. **Remove the NDSharp sources** — the 99 deletions under `src/NDSharp*`. They live in the NDSharp repo and PySharp consumes the packages.
2. net11 and library work: `src/PySharpLib*`, `src/PySharp*`, `tools/*`, `src/PySharp.slnx`, with the new `src/PySharp.Tests/*` (M11 interop, M23 concurrency, Oracle numpy cases).
3. Kernel plugin: `src/JupyterSharp.Kernels.PySharp` and `.Tests` (renamed from `JupyterNet.Kernels.PySharp`, `NativeSupport`, `PySharpExternalNatives`).
4. VS Code extension: `vscode-extension/`.
5. Docs and licence: `README`, `USAGE`, `OPENPOINTS`, `ROADMAP`, `Directory.Build.props`.

### 4.3 NDSharp

1. Licensing: `src/NDSharp.Plot/THIRD-PARTY-NOTICES.md`, `src/NDSharp.Plot/NDSharp.Plot.csproj` (notice packed, description).
2. Contours and precision: `src/NDSharp.Plot/Contour.cs`, `ContourBaselineTests.cs`, `ContourContractTests.cs`, `PrecisionPolicyTests.cs`.
   (The `.csproj` mixes this with commit 1; both are staged with `git add -p` or go together.)
3. The `ndsharp` tool: `src/NDSharp.Cli`, `src/NDSharp.Cli.Tests`, `src/NDSharp.slnx`.
4. Notebooks: `src/NDSharp.Notebooks/Program.cs` (`PackageVersions`) and the 14 regenerated `src/notebooks/*.ipynb`.
5. Docs: `README`, `USAGE`, `OPENPOINTS`, `ROADMAP`.

### 4.4 PlotSharp

1. Library: `ContourBands`, `ContourKernel`, `FieldOverlays`, `RectilinearContours`, `RectilinearFieldSampler`, `PlotSharp.csproj`, `GenericMathKernelTests.cs`.
2. The `plotsharp` tool: `src/PlotSharp.Cli`, `src/PlotSharp.Cli.Tests`, `src/PlotSharp.slnx`.
3. Docs and licence: `LICENSE`, `README`, `USAGE`, `ARCHITECTURE`, `ROADMAP`, `OPENPOINTS`, `CONTRATTI`, `PIATTAFORME-PRECISIONE`.

### 4.5 MatSharp

1. `.gitignore` fix (4.0).
2. CLI: `src/MatSharp/Program.cs` (`--version`, missing file exits 2), `MatSharp.csproj` (version `preview.5`).
3. VS Code extension: `vscode-extension/` (sources, templates, README; not `node_modules`, `out`, `*.vsix`).
4. Docs and licence: `LICENSE`, `README`, `ROADMAP`, `USAGE`, `OPENPOINTS`.

### 4.6 MathemaSharp (last of the libraries: it hosts the gate)

1. Gate scripts: `ops/ValidateEcosystem.cs`, `RunNDSharpNotebooks.cs`, `RunMigratedCoreNotebook.cs`, `RunNDSharpContourNotebook.cs`, `BuildPySharpKernel.cs`,
   `ReadPySharpKernel.cs`, `VerifyNet11Packages.cs`, `Version*Packages.cs`, `validate-baseline.ps1`, `scripts/run-notebooks.ps1`, `.config/dotnet-tools.json`.
2. The `mathema` tool: `src/tools/MathemaSharp.Cli`, `src/tests/MathemaSharp.Cli.Tests`, `src/MathemaSharp.slnx`, `src/Directory.Build.props`, the kernelspec test change.
3. **Gate output (D4).** Done before the notebooks are committed, in this order:
   a. `.gitignore` gets `ops/validation/` and `git rm --cached` removes the 13 tracked evidence files. The scripts keep writing there (the gate reads it by relative
      path), so no code change is needed for this half; moving the evidence under `BuildArtifacts` stays a later tidy-up (open point C4).
   b. The three runners that execute tracked notebooks in place are changed to write the executed copy under `BuildArtifacts` instead:
      `scripts/run-notebooks.ps1` (`--in-place`), `ops/validate-baseline.ps1` (`--in-place`) and `ops/RunMigratedCoreNotebook.cs` /
      `ops/RunNDSharpContourNotebook.cs` (they blank the outputs, run in place and read the saved file back). Their checks (SVG counts, PNG sizes, no error output)
      then read the copy. Verified by running the gate and checking that `git status` shows no notebook change afterwards.
   c. The 37 notebooks are committed **with outputs emptied**; the same empty form is what the gate leaves behind from then on.
4. Docs and licence: `LICENSE`, `USAGE`, `OPENPOINTS`, `ROADMAP`.

### 4.7 ScienceSharp (new repo, per D3)

`git init`, a `.gitignore` (`node_modules/`, `out/`, `*.vsix`, `packages/`), then: 1. docs; 2. scripts (`Install-Suite`, `Clean-Feed`, `Clean-Workspace`,
`Install-Natives`); 3. the suite extension with its templates; 4. the five root files under `docs/consolidation/`.

## 5. After the last commit

1. Every repo must show a clean `git status` (no uncommitted file).
2. Run the full gate from that state. If it passes, **committed = tested**.
3. Write `SUITE-STATE.md` in ScienceSharp: each repo's branch and HEAD hash, the gate report id, the feed's package versions. This is how to reproduce the suite,
   since the repos are linked only by sibling folders. Tag each repo `suite-2026-10-30` (local tags only).
4. Merge or discard each `consolidation-2026-10` branch when you decide; push only on request.

## 6. Effort

About 30 commits across 7 repos. The commits themselves are quick; most of the time is the checks: a build and the repo's own tests after each repo
(minutes), and the final gate (about 13 minutes). D4 is the only item that needs a code change (3 runners, 4.6.3b), roughly an hour with its verification; D3 adds three `git init`s and moving five files.

## 7. Execution (2026-10-30)

Every repo is on `consolidation-2026-10`; `main`/`master` are untouched; nothing is pushed. Each repo's own tests were run on the committed state.

| Repo | Commits on the branch | Tests on the committed state |
| --- | --- | --- |
| JupyterSharp | 6 (on top of the existing feature-branch commit) | 66 pass |
| PySharp | 6 | 1507 pass, 13 skipped (12 PostgreSQL, 1 model download); plugin 8 pass, 1 skipped with its reason |
| NDSharp | 7 | 467 + 6 + 46 + 62 + 9 + 15 pass |
| PlotSharp | 7 (including deterministic SVG ids) | 242 + 10 pass |
| MatSharp | 4 | 133 pass |
| MathemaSharp | 8 (including the evidence untracking and the 37 notebooks) | 66 + 100 + 58 + 146 + 7 + 13 + 16 pass |
| ScienceSharp (new repo) | 4 + an initial commit on `main` | extension 15 pass |
| NavierStokes (new repo) | 3 + initial | `ns selftest`: all checks pass |
| DecimalInDotNet11 (new repo) | 2 + initial | 31 pass |
| PySharp and MatSharp extensions | (inside their repos) | 8 pass each |

Things that did not go as planned:

- **D4 changed twice.** The plan ("commit the notebooks without outputs") would have meant changing nine gate scripts, because they run the notebooks in place and
  read the results back from the same files. Measuring first showed that the real noise was one source of randomness: PlotSharp named SVG clip paths and
  gradients with random GUIDs, so 10 of 37 notebooks changed on every run (27 were already identical). With your agreement the decision became: **make the ids
  deterministic and commit the notebooks with their outputs.** PlotSharp `preview.2` hashes each id from the chart (with an `IdSeed` for charts that share a
  document; `IndexedCharts.Panels` uses the panel index, because an existing test requires unique clip ids). Two consecutive gate runs then gave identical notebooks,
  and **after the final gate run every repo was clean**. The two Ecosystem notebooks load the packaged PlotSharp by a hardcoded path and needed that path moved too.
  The gate evidence (14 files in `ops/validation`) is untracked and ignored.
- **A flaky PySharp test surfaced.** `Condition_notify_and_wait_work_correctly_across_different_worker_threads` asserted the order of two prints from two threads and
  failed once under load (12 of 12 passes alone). It now compares the lines without their order.
- **JupyterSharp:** the old `JupyterNet.slnx` deletion was not staged with the rename and got its own commit. A scratch `git stash` I used while fixing that was
  checked to be identical to the working tree, then dropped; nothing was lost.
- **The rename and the features are one commit** in JupyterSharp (as warned in 4.1); git tracks the files as renames.
- **DecimalInDotNet11 had no LICENSE**; the MIT licence of the suite decision was added in its initial commit.
- The five root files moved into `docs/consolidation/`; the NDSharp roadmap link to them was fixed in its own commit.
- Extra releases that came out of the work: PlotSharp `0.1.1-net11-preview.2` (in the feed), ScienceSharp extension 0.3.1 (installed).

## 8. Publishing (2026-10-30)

After the commits you asked to merge the work branches and to create remotes for every repo. What was done, and what was decided on the way:

- **Merges:** each `consolidation-2026-10` branch was fast-forwarded into `main` (`master` for JupyterSharp) and deleted. No merge commits, no force.
- **Licensing statement:** added, at your request, to every README (a "note on licensing") and, in full, to LICENSING.md: a development exercise, not commercial, aiming to
  show that .NET and C# can do what Python does; licensing reviewed with the help of generative AI, which is not legal advice; owners are invited to open an issue.
- **Third-party images removed from MathemaSharp, including its history.** `1793027138639.jpg` is credited in LINEAR-ALGEBRA.md to Greg Coquillo, `1793009984138.jpg` shows a
  portrait, and `refs/` held 37 more images (infographics of unknown provenance and the row crops made from them): 40 files, 4.3 MB. They were copied to
  `D:\Dev\ReferenceMaterial\MathemaSharp` (outside any repository, with a README) and removed from the repository with `git filter-branch` over every commit and tag,
  then the old objects were purged. A bundle of the repository as it was before is in `D:\Dev\ReferenceMaterial\MathemaSharp-before-image-removal.bundle` (it still contains the
  images: keep it outside any repository). 0 images are reachable from any ref now; the author's own logo stays. The documents keep their text; embedded images and links
  were replaced by a note. This was the only history rewrite, done before MathemaSharp's first push, so no published commit changed.
- **A test depended on untracked evidence.** Untracking `ops/validation` made `NDSharpContourNotebookHasExecutedLineAndFilledEvidence` fail on a fresh checkout (it read the
  generated report). The notebook assertions always run now and the report assertions only when the gate has produced it. I committed once before noticing the failure;
  it was fixed in the next commit.
- **Remotes** (plain fast-forward pushes, no force):

| Repo | GitHub | Visibility | What happened |
| --- | --- | --- | --- |
| JupyterSharp | marcoparenzan/JupyterSharp | public (already) | origin repointed from the old `JupyterNet.git`; master fast-forwarded by 9 commits |
| PySharp | marcoparenzan/PySharp | public (already) | main fast-forwarded by 8 commits |
| MathemaSharp | marcoparenzan/MathemaSharp | **private** (was a public empty shell) | made private; the shell's `Initial commit` merged with strategy `ours` (no file changed) and main pushed |
| NDSharp, PlotSharp, MatSharp, NavierStokes, DecimalInDotNet11 | marcoparenzan/<name> | **private** (new) | created and pushed |
| ScienceSharp | marcoparenzan/ScienceSharp | **private** (new) | created and pushed last |

- **Why private:** you did not choose a visibility, so the reversible one was taken. To publish a repo: `gh repo edit marcoparenzan/<name> --visibility public --accept-visibility-change-consequences`.
  Before doing so for NDSharp and MathemaSharp, close or accept the licensing items in OPENPOINTS L1 to L8.
- **Git credentials:** plain `git` got a 403 on the private repos, so these repos have a local (not global) `credential.helper = '!gh auth git-credential'`.
- Tags `suite-2026-10-30` were moved to the final commit of each repo and pushed.

## 9. After publishing (2026-10-30)

Work that followed the first publication, found by running the gate again from the committed state:

- **A test failed on a Windows checkout.** `PickleTests.Round_trips_scalars_and_containers` expects `\n` but a CRLF source file made its raw string literal `\r\n`.
  Git, with `core.autocrlf=true`, had rewritten 83 of PySharp's 298 C# files to CRLF while merging, so the gate had been testing a mixed working tree and **a fresh
  Windows clone would have failed**. Fix: `.gitattributes` in every repo is now `* text=auto eol=lf` (committed), and every repo's files were re-checked-out as LF.
- **Notebooks written by JupyterSharp had CRLF line breaks** (the JSON writer used the OS newline), so git showed 37 notebooks modified after every gate run with no
  content change. `NotebookDocument` now writes LF only (JupyterSharp `preview.5`, with a test) and the packaged pilot's CLI is kept at the pinned version
  (it had stayed at `preview.2`). After the final gate run, **all repos showed 0 changed files**.
- **Logos:** the set in `branding/` (README there) and a copy plus README header in each project repo; the MàthemaSharp logo that read "MàthemaNet" was removed.
- **MatSharp question (a standard test suite):** answered in MatSharp OPENPOINTS M-12; no code yet.
- **Translation to English (2026-10-30):** every tracked Markdown document of NavierStokes, DecimalInDotNet11, PlotSharp, MathemaSharp, ScienceSharp and PySharp was translated in place; tag `pre-english-translation` marks the last Italian commit of each. All `PROMPTS.md` files were removed (the RalfAI request logs, kept in history). The notebooks (cells and outputs, re-executed) and the code (comments, messages, UI) were translated the same day; see OPENPOINTS G13 for what was left on purpose.
