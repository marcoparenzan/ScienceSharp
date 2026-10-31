#:property TargetFramework=net11.0
#:property PublishAot=false
#:project ../../../MathemaSharp/src/libs/MathemaSharp.Core/MathemaSharp.Core.csproj
#:project ../../../MathemaSharp/src/libs/MathemaSharp.LinearAlgebra/MathemaSharp.LinearAlgebra.csproj
#:project ../../../MathemaSharp/src/libs/MathemaSharp.TimeSeries/MathemaSharp.TimeSeries.csproj
#:project ../../../MathemaSharp/src/libs/MathemaSharp.Quantum/MathemaSharp.Quantum.csproj
#:project ../../../MathemaSharp/src/libs/MathemaSharp.NDSharp/MathemaSharp.NDSharp.csproj
// Lists MathemaSharp's public methods by reflection: library|type|method (instance methods prefixed with a dot).
//   dotnet run --file ListMathemaSharp.cs -- <output folder>
using System.Reflection;

var outDir = args.Length > 0 ? args[0] : @"D:\Dev\BuildArtifacts\ScienceSharp\builtins-inventory";
Directory.CreateDirectory(outDir);
var lines = new List<string>();
foreach (var lib in new[] { "MathemaSharp.Core", "MathemaSharp.LinearAlgebra", "MathemaSharp.TimeSeries", "MathemaSharp.Quantum", "MathemaSharp.NDSharp" })
{
    var asm = Assembly.Load(lib);
    foreach (var t in asm.GetExportedTypes().Where(t => !t.IsNested).OrderBy(t => t.Name, StringComparer.Ordinal))
    {
        foreach (var n in t.GetMethods(BindingFlags.Public | BindingFlags.Static | BindingFlags.DeclaredOnly).Where(m => !m.IsSpecialName).Select(m => m.Name).Distinct())
            lines.Add($"{lib}|{t.Name}|{n}");
        if (!t.IsAbstract || !t.IsSealed)
            foreach (var n in t.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly).Where(m => !m.IsSpecialName).Select(m => m.Name).Distinct())
                lines.Add($"{lib}|{t.Name}|.{n}");
    }
}
File.WriteAllLines(Path.Combine(outDir, "mathema-api.txt"), lines);
Console.WriteLine($"MathemaSharp: {lines.Count} public methods");
