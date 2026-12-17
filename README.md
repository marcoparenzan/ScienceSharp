<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="branding/logo-dark.svg">
    <img alt="ScienceSharp" src="branding/logo.svg" height="72">
  </picture>
</p>

# ScienceSharp

**The Science suite:** a family of native .NET 11 libraries, interpreters, language contracts, flow automation and notebook tooling
for scientific computing — no Python, MATLAB or Octave runtime required.

| Project | What it is | Form |
| --- | --- | --- |
| [MathemaSharp](../MathemaSharp) | Generic-Math numeric libraries: core, linear algebra, time series, quantum | NuGet libraries + `mathema` global tool |
| [NDSharp](../NDSharp) | NumPy-style n-dimensional arrays, DataFrame, plotting, image, wavelets | NuGet libraries + `ndsharp` global tool |
| [PlotSharp](../PlotSharp) | Shared SVG/HTML charts (contours, fields, lines) used by the others | NuGet library + `plotsharp` global tool |
| [PySharp](../PySharp) | Python 3 interpreter written in C# | `pysharp` global tool + libraries |
| [MatSharp](../MatSharp) | MATLAB/Octave interpreter written in C# | `matsharp` global tool + libraries |
| [JupyterSharp](../JupyterSharp) | Notebook kernel host and runner (C#, F#, PowerShell, Power Fx, PySharp) | `jupytersharp` global tool + VS Code extension |
| [Screen9](../../2026/MarcoSoft/Screen9) | Cell and pixel canvas engine, with the QBSharp modern BASIC interpreter and console editor (part of Screen9, `src/QBSharp.*`) | `qbs` global tool + libraries, web site |
| [CodeSharp](../CodeSharp) | Common contract for language engines and sessions | NuGet library + adapters in QBSharp, PySharp and MatSharp |
| [FlowSharp](../FlowSharp) | Headless YAML flow engine with pluggable connectors and QBSharp scripting | libraries + host application |
| ScienceSharp (this folder) | The suite: installer, shared roadmap, open points, licensing, VS Code suite extension | scripts, docs, VS Code extension `marcoparenzan.sciencesharp` |

Status: **preview.** Packages are published on the author's feed `https://nuget.marcoparenzan.com/v3/index.json` (not on nuget.org) and in the local feed `D:\Dev\NuGetLocalFeed`; the version scheme is
`x.y.z-net11-preview.n`. The suite targets **.NET 11** only (decision D-F1).

## Documentation

Every project has the same five documents, with the same meaning:

| File | Answers |
| --- | --- |
| README.md | What is it, what state is it in, where is everything |
| USAGE.md | How do I install and use it (installation is always the first section) |
| ARCHITECTURE.md | How is it built, and why |
| ROADMAP.md | What is planned, in what order |
| OPENPOINTS.md | What is undecided, unverified or known to be wrong |

Suite-level documents in this folder: [USAGE.md](USAGE.md) (install the whole suite), [ARCHITECTURE.md](ARCHITECTURE.md)
(how the projects depend on each other), [ROADMAP.md](ROADMAP.md) (how to complete the suite), [OPENPOINTS.md](OPENPOINTS.md)
(global open points) and [LICENSING.md](LICENSING.md).

The language common core (one core in MathemaSharp for MatSharp, PySharp, C# and F#: `GenericMath`, scientific
constants, shared kernels, cross-language tests) is documented in [docs/language-common-core/](docs/language-common-core/README.md).
The common core has scoped views/adapters, partial scalar/span APIs, generated
mathematical/physical constant subsets and a C#/F# corpus. Final consolidation passed
33 ecosystem steps (`20261101-133722`, no images). The formerly uncommitted PySharp
cancellation patch was reviewed against CPython 3.12.10 and committed as `9765f45`
under explicit user authorization; its original patch is retained in the reviewer bundle.
Exact final source heads and the committed-source acceptance rerun are recorded in
`D:\Dev\BuildArtifacts\handoff\20261101-133221-authorized-final-consolidation`.
This is a consolidated review milestone, not completion of all common-core steps.
Kernels and broad builtin migration remain unimplemented; see the linked status page.

## Quick start

```powershell
cd D:\Dev\Science\ScienceSharp
./Install-Suite.ps1 -Download -Tools -VsCode -WhatIf   # see what would happen
./Install-Suite.ps1 -Download -Tools -VsCode           # do it
```

## License

MIT, Copyright (c) 2026 Marco Parenzan, for all projects. Third-party notices: [LICENSING.md](LICENSING.md).
The code was written with the help of generative AI only; see the AI-assistance note in each README.

## Housekeeping

`Clean-Feed.ps1` and `Clean-Workspace.ps1` keep the local feed (`D:\Dev\NuGetLocalFeed`) and the output root (`D:\Dev\BuildArtifacts`) small.
They show a plan first and move, never delete, into `BuildArtifacts\trash`. See [USAGE.md](USAGE.md#keeping-the-machine-tidy).

## A note on licensing

This is a development exercise, not a commercial effort and not a way to take anything from anyone. It tries to show that .NET and C# can do the same kind of
scientific work as Python, in the hope that someone will try it. Its licensing, including the third-party material it adapts or credits, was reviewed with the help
of generative AI, with the aim of the greatest respect for the rights of the owners. That is not legal advice, and some points are still open: they are listed in
[LICENSING.md](LICENSING.md). If you own material that is used here and have a concern, please open an issue: it will be discussed and, if needed, fixed or removed.
