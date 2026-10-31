#:property TargetFramework=net11.0
#:project ../../../PySharp/src/PySharpLib/PySharpLib.csproj
#:project ../../../PySharp/src/PySharpLib.Numpy/PySharpLib.Numpy.csproj
// Lists the public names of PySharp's builtins and numeric modules, as dir() sees them at run time.
//   dotnet run --file ListPySharp.cs -- <output folder>
using PySharpLib;

var outDir = args.Length > 0 ? args[0] : @"D:\Dev\BuildArtifacts\ScienceSharp\builtins-inventory";
Directory.CreateDirectory(outDir);
var sw = new StringWriter();
var console = Console.Out;
Console.SetOut(sw);
var engine = new PyEngine();
PySharpLib.Numpy.NumpyRegistration.Register(engine.Importer);
string code = @"import builtins
mods = []
missing = []
def add(label, name):
    try:
        m = __import__(name)
        for part in name.split(""."")[1:]:
            m = getattr(m, part)
        mods.append((label, m))
    except Exception as e:
        missing.append(label)
mods.append((""builtins"", builtins))
for label in [""math"", ""cmath"", ""statistics"", ""random"", ""decimal"", ""fractions"", ""numpy"", ""numpy.linalg"", ""numpy.fft"", ""numpy.random"", ""mathema"", ""itertools"", ""operator"", ""bisect"", ""heapq"", ""collections"", ""functools""]:
    add(label, label)
for label, m in mods:
    for n in sorted(dir(m)):
        if not n.startswith(""_""):
            print(label + "":"" + n)
for label in missing:
    print(""MISSING:"" + label)
";
try { engine.Run(code); } catch (Exception ex) { Console.Error.WriteLine(ex.Message); }
Console.SetOut(console);
File.WriteAllText(Path.Combine(outDir, "py-names.txt"), sw.ToString());
Console.WriteLine($"PySharp: {sw.ToString().Split('\n', StringSplitOptions.RemoveEmptyEntries).Length} names");
