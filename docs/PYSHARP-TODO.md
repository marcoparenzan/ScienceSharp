# PySharp: things to do

Request written on 2026-12-17, after a check of the script limits ([SCRIPT-LIMITS.md](SCRIPT-LIMITS.md)) from the
work on `IndustrialSimExperiments` (folder `D:\Dev\AzureIoTHarness`). To be processed in the Science suite.

**Processed on 2026-12-17** in `PySharp.Interpreter` `2.6.1-net11-preview.8`. Items 1 and 2 are done. Item 3 was done by
the same author as the limits, so a review by someone else is still worth having.

| Item | Result |
| --- | --- |
| 1. `contextvars.Token.MISSING` | fixed; a test walks the attributes of the allowed modules (and of pandas, sqlite3, matplotlib, socket, datetime, pathlib, os) and finds no .NET null |
| 2. .NET exceptions | they become Python exceptions; the contract is in PySharp `USAGE.md`, "What the host has to catch" |
| 3. Second review | found and fixed: stack overflow from deep nesting (it ended the host process, limits or not); time limit ignored by native loops, regular expressions, huge integers and `factorial`. Held: .NET objects given by the host (no reflection types), imports, `open` |

Still open after the review: one long operation on data already in memory, memory use, `.py` files and add-on modules
were only tested as far as the tests show, and what a host object's own methods do is the host's business.

## The request

Checked state: PySharp `main` at `7aa70d3`, `PySharp.Interpreter` `2.6.1-net11-preview.7`. All tests passed
(1778 passed, 14 skipped). Nothing in PySharp was changed by the check.

## 1. `contextvars.Token.MISSING` is a .NET null

A two-line script makes the host receive a `NullReferenceException`:

```python
import contextvars
type(contextvars.Token.MISSING)
```

It happens with `AllowHostAccess = false` (`contextvars` is an allowed module). The script's
`except BaseException` does not catch it: the exception leaves `PyEngine.Run`, from `PyOps.TypeName`.

**Cause** (`src/PySharpLib/Modules/ContextVarsModule.cs`): static fields are initialised in the order they are
written. `TokenClass = BuildTokenClass()` comes before `MissingSentinel`, so `cls.Dict["MISSING"]` stores null.

**To do**

- Declare `MissingSentinel` before `TokenClass`.
- Add a test with the two lines above.
- Add a test that reads every attribute of the modules allowed by default, and of their classes, and finds no .NET
  null. In the check this was the only one found (down to three levels).
- Search the other modules for the same pattern: a static field used by a builder that runs before it is set.

The defect is probably older than the limits.

## 2. A .NET exception inside the interpreter reaches the host

Item 1 shows it: an internal error is not a Python exception, so the script cannot catch it and the host gets a .NET
type it may not expect.

**To do:** decide the contract and write it in `USAGE.md`. Either the interpreter turns unexpected .NET exceptions
into a Python exception (keeping the original as the cause, and never catching `PyTimeLimitException`), or the
documentation tells the host to catch every exception around `Run`.

## 3. A second review of the limits

The check was short and is not a security review. It ran one script with `AllowHostAccess = false`:

| Tried | Result |
| --- | --- |
| `open` | refused (`PermissionError`) |
| `import os` | refused (`ModuleNotFoundError`) |
| `eval("__import__('subprocess')")` | refused |
| `object.__subclasses__()` | refused (`PermissionError`) |
| `io.open`, `io.FileIO` | not present |
| walk of the attributes of the allowed modules, three levels, looking for forbidden modules | none reached |

Not tried: .NET objects given by the host, pickled data, the add-on modules other than NumPy, async code, `.py`
files in the host's search folders, very deep recursion, memory use.

**To do:** a review by someone who tries to break the limits, covering at least the points not tried.

## Found after the review (2026-12-17)

The ecosystem gate, which runs the tests in Release, ended with a stack overflow: `except RecursionError` did not catch
the error of the new stack guard, and recursive `try` blocks could end the process. Fixed in PySharp.Interpreter
2.6.1-net11-preview.9 (tool 2.5.1-net11-preview.15), with tests. This is one more reason for the review above.
