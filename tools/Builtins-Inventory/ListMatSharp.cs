#:property TargetFramework=net11.0
#:project ../../../MatSharp/src/MatSharpLib/MatSharpLib.csproj
#:project ../../../MatSharp/src/MatSharpLib.NDSharp/MatSharpLib.NDSharp.csproj
#:project ../../../MatSharp/src/MatSharpLib.Plot/MatSharpLib.Plot.csproj
// Lists MatSharp's builtins from the running registry: core, NDSharp bridge, Plot, and the source file that registers each core builtin.
//   dotnet run --file ListMatSharp.cs -- <output folder> <MatSharp source root>
using System.Text.RegularExpressions;
using MatSharpLib;

var outDir = args.Length > 0 ? args[0] : @"D:\Dev\BuildArtifacts\ScienceSharp\builtins-inventory";
var srcRoot = args.Length > 1 ? args[1] : @"D:\Dev\Science\MatSharp\src\MatSharpLib\Builtins";
Directory.CreateDirectory(outDir);

var e = new MatEngine();
var core = e.Interp.Builtins.Keys.OrderBy(k => k, StringComparer.Ordinal).ToList();
MatSharpLib.NDSharpBridge.NDSharpFunctions.Register(e);
var withBridge = e.Interp.Builtins.Keys.ToHashSet();
MatSharpLib.Plot.PlotFunctions.Register(e);
var all = e.Interp.Builtins.Keys.ToHashSet();
File.WriteAllLines(Path.Combine(outDir, "mat-core.txt"), core);
File.WriteAllLines(Path.Combine(outDir, "mat-bridge.txt"), withBridge.Except(core).OrderBy(k => k, StringComparer.Ordinal));
File.WriteAllLines(Path.Combine(outDir, "mat-plot.txt"), all.Except(withBridge).OrderBy(k => k, StringComparer.Ordinal));

// name -> registering file: the first file, in BuiltinRegistry.RegisterAll order, whose string literals contain the name
string[] order = ["CoreFns", "MathFns", "ReduceFns", "LinAlgFns", "StringFns", "CellStructFns", "SystemFns", "OctaveFns"];
var coreSet = core.ToHashSet();
var fileOf = new SortedDictionary<string, string>(StringComparer.Ordinal);
foreach (var f in order)
{
    var path = Path.Combine(srcRoot, f + ".cs");
    if (!File.Exists(path)) continue;
    foreach (Match m in Regex.Matches(File.ReadAllText(path), "\"([A-Za-z_][A-Za-z0-9_]*)\""))
        if (coreSet.Contains(m.Groups[1].Value)) fileOf.TryAdd(m.Groups[1].Value, f);
}
File.WriteAllLines(Path.Combine(outDir, "mat-files.txt"), fileOf.Select(kv => kv.Key + "|" + kv.Value));
Console.WriteLine($"MatSharp: core {core.Count}, bridge {withBridge.Count - core.Count}, plot {all.Count - withBridge.Count}, located {fileOf.Count}");
