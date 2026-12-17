# Limits for hosted scripts

Request written on 2026-12-17 from the work on `IndustrialSimExperiments` (folder `D:\Dev\AzureIoTHarness`), to be
processed in the Science suite.

## The point

An application that embeds an interpreter runs scripts that act with the rights of the application. The limit belongs in
the interpreters, so that every host gets it the same way.

## Where it applies

| Project | Runs scripts of others | State |
| --- | --- | --- |
| MatSharp | yes | done in the working copy, see below |
| PySharp | yes | done |
| CodeSharp (C# scripts) | yes | cannot be restricted inside the process; say so in its documents |
| FlowSharp | runs script steps | takes what the engines offer; to be checked |
| MathemaSharp, NDSharp, PlotSharp | no: libraries called by scripts | functions they register for a script must obey the host's setting |
| JupyterSharp | the user's own notebooks | stays unrestricted |

## The rule

An interpreter that a host can embed offers two limits under the same names, both off by default:

- `AllowHostAccess = false`: the script cannot reach the computer (environment, current folder, files, processes,
  network). A refused function raises the language's ordinary error and says that the host does not allow it.
- `CallTimeLimit`: each call from the host has that long. The script cannot catch the error.

A plug-in that registers functions for scripts asks the interpreter before it reaches the computer
(`Interp.DemandHostAccess(name)` in MatSharp).

## What MatSharp has

Done, committed, pushed and on the public feed (2026-12-17): `MatSharp.Interpreter` `0.1.1-net11-preview.11`,
`MatSharp.Plot` preview.7, `MatSharp.NDSharp` preview.8, `MatSharp.CodeSharp` `0.1.0-net11-preview.5`,
`MatSharp.JupyterSharp.Kernel` `0.1.0-net11-preview.4`, tool `MatSharp` preview.8. Code:
`src/MatSharpLib/Interpretation/ExecutionLimits.cs`; how to use it: MatSharp `USAGE.md`.

`MatSharp.NDSharp` and the kernel were searched for file, environment, process and network access: none found.

Known: a `for` over more steps than a 32 bit integer holds runs no iteration, without an error (older than the limits).

`IndustrialSimExperiments` uses preview.11 in its working copy (not committed).

## What PySharp has

Done on 2026-12-17: `PySharp.Interpreter` `2.6.1-net11-preview.7` and the packages built on it. The model is a list of
allowed modules (`Interp.AllowedModules`), not a list of refused functions. How to use it: PySharp `USAGE.md`; tests:
`src/PySharp.Tests/ExecutionLimitsTests.cs`. Without host access: only listed modules and `.py` files of the host
folders, no `open`, no file or database functions in the add-on modules, no `__subclasses__`, no .NET reflection types.
Tested, not reviewed by a second person.

## To do

Nothing from this request. Possible later: a second review of the PySharp limits by someone who tries to break them.

## What no setting here gives

Memory limits, interruption of one long vectorised or native operation, and isolation of the process. Hostile code needs a
separate process or container.
