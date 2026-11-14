#:package SkiaSharp@3.119.0
#:property TargetFramework=net11.0
// Generates the ScienceSharp logo set: one icon and one wordmark per project, from one grid and one palette.
// Everything is drawn from the same primitives, written as SVG (the wordmark's text is converted to outlines, so the SVG needs no font)
// and rasterised to PNG with SkiaSharp. The only font is DejaVu Sans Bold (NDSharp/src/NDSharp.Plot/Fonts, free licence in LICENSE_DEJAVU).
//
//   dotnet run --file Generate-Logos.cs -- [outputFolder]          (default: this folder)
using System.Globalization;
using System.Text;
using SkiaSharp;

var here = AppContext.BaseDirectory;
var outDir = args.Length > 0 ? Path.GetFullPath(args[0]) : Path.GetFullPath(@"D:\Dev\Science\ScienceSharp\branding");
var fontFile = @"D:\Dev\Science\NDSharp\src\NDSharp.Plot\Fonts\DejaVuSans-Bold.ttf";
Directory.CreateDirectory(Path.Combine(outDir, "svg"));
Directory.CreateDirectory(Path.Combine(outDir, "png"));

const string Navy = "#0B2F6B", NavyOnDark = "#14418F", Teal = "#17A8A8", TealOnDark = "#46D1D1", Accent = "#35C7C7", White = "#FFFFFF";
var inv = CultureInfo.InvariantCulture;
string N(double v) => Math.Round(v, 2).ToString("0.##", inv);

// ---- primitives: every drawing is a list of these, written to SVG and drawn to PNG from the same data ----

static Shape PathShape(string d, string? fill = null, string? stroke = null, double sw = 0) => new("path", D: d, Fill: fill, Stroke: stroke, Sw: sw);
static Shape Dot(double x, double y, double r, string fill) => new("circle", X: x, Y: y, R: r, Fill: fill);
static Shape Box(double x, double y, double w, double h, double r, string? fill = null, string? stroke = null, double sw = 0) => new("rect", X: x, Y: y, W: w, H: h, R: r, Fill: fill, Stroke: stroke, Sw: sw);
static string Poly(params (double x, double y)[] p) => "M" + string.Join("L", p.Select(q => $"{Math.Round(q.x, 2).ToString("0.##", CultureInfo.InvariantCulture)} {Math.Round(q.y, 2).ToString("0.##", CultureInfo.InvariantCulture)}"));
static string Ellipse(double cx, double cy, double rx, double ry, double deg)
{
    var a = deg * Math.PI / 180; var pts = new List<(double, double)>();
    for (int i = 0; i < 72; i++)
    {
        var t = i * 2 * Math.PI / 72; double x = rx * Math.Cos(t), y = ry * Math.Sin(t);
        pts.Add((cx + x * Math.Cos(a) - y * Math.Sin(a), cy + x * Math.Sin(a) + y * Math.Cos(a)));
    }
    return Poly(pts.ToArray()) + "Z";
}

// ---- the family: a navy badge, white line glyph, one teal accent ----
List<Shape> Icon(string name, bool dark)
{
    var s = new List<Shape> { Box(8, 8, 112, 112, 26, fill: dark ? NavyOnDark : Navy) };
    switch (name)
    {
        case "sciencesharp": // an atom: three orbits and a nucleus
            foreach (var deg in new[] { 0.0, 60, 120 }) s.Add(PathShape(Ellipse(64, 64, 38, 15, deg), stroke: White, sw: 4.5));
            s.Add(Dot(64, 64, 8, Accent)); s.Add(Dot(100, 64, 4.5, White)); s.Add(Dot(46, 33, 4.5, White)); s.Add(Dot(46, 95, 4.5, White));
            break;
        case "mathemasharp": // an integral sign and an M made of nodes (the original idea, drawn again)
            s.Add(PathShape("M28 94C27 102 37 103 38 94L45 44C47 32 55 28 57 33", stroke: Accent, sw: 5));
            s.Add(PathShape(Poly((60, 92), (64, 44), (80, 66), (96, 44), (100, 92)), stroke: White, sw: 4.5));
            foreach (var p in new[] { (60.0, 92.0), (64.0, 44.0), (96.0, 44.0), (100.0, 92.0) }) s.Add(Dot(p.Item1, p.Item2, 6.5, White));
            s.Add(Dot(80, 66, 7.5, Accent));
            break;
        case "ndsharp": // an n-dimensional array: a cube of nodes
            var hex = new[] { (64.0, 30.0), (93.4, 47.0), (93.4, 81.0), (64.0, 98.0), (34.6, 81.0), (34.6, 47.0) };
            s.Add(PathShape(Poly(hex) + "Z", stroke: White, sw: 4.5));
            s.Add(PathShape(Poly((64, 64), (34.6, 47)) + Poly((64, 64), (93.4, 47)) + Poly((64, 64), (64, 98)), stroke: White, sw: 4.5));
            foreach (var p in hex) s.Add(Dot(p.Item1, p.Item2, 5.5, White));
            s.Add(Dot(64, 64, 7.5, Accent));
            break;
        case "plotsharp": // axes and a line with points
            s.Add(PathShape(Poly((34, 32), (34, 94), (96, 94)), stroke: White, sw: 4.5));
            s.Add(PathShape(Poly((42, 84), (58, 62), (74, 72), (92, 42)), stroke: White, sw: 4.5));
            foreach (var p in new[] { (42.0, 84.0), (58.0, 62.0), (74.0, 72.0) }) s.Add(Dot(p.Item1, p.Item2, 5.5, White));
            s.Add(Dot(92, 42, 7.5, Accent));
            break;
        case "matsharp": // a matrix in brackets
            s.Add(PathShape("M46 32H35V96H46M82 32H93V96H82", stroke: White, sw: 4.5));
            foreach (var x in new[] { 50.0, 64, 78 }) foreach (var y in new[] { 46.0, 64, 82 }) s.Add(Dot(x, y, x == 64 && y == 64 ? 7 : 4.5, x == 64 && y == 64 ? Accent : White));
            break;
        case "pysharp": // a prompt: the REPL
            s.Add(PathShape(Poly((38, 46), (64, 66), (38, 86)), stroke: White, sw: 6));
            s.Add(PathShape(Poly((72, 88), (98, 88)), stroke: Accent, sw: 6));
            break;
        case "jupytersharp": // notebook cells, one with a run triangle
            s.Add(Box(32, 32, 64, 28, 7, stroke: White, sw: 4.5)); s.Add(Box(32, 68, 64, 28, 7, stroke: White, sw: 4.5));
            s.Add(PathShape("M43 39V53L56 46Z", fill: Accent));
            s.Add(PathShape(Poly((43, 77), (82, 77)) + Poly((43, 87), (68, 87)), stroke: White, sw: 4));
            break;
        case "codesharp": // a shared language contract: code brackets converging on one node
            s.Add(PathShape(Poly((48, 38), (30, 64), (48, 90)), stroke: White, sw: 5));
            s.Add(PathShape(Poly((80, 38), (98, 64), (80, 90)), stroke: White, sw: 5));
            s.Add(PathShape(Poly((52, 48), (64, 64), (52, 80)) + Poly((76, 48), (64, 64), (76, 80)), stroke: White, sw: 4.5));
            s.Add(Dot(64, 64, 7.5, Accent));
            break;
        case "flowsharp": // a directed flow graph
            s.Add(PathShape(Poly((34, 42), (62, 42), (62, 64), (91, 64)) + Poly((62, 64), (62, 88), (91, 88)), stroke: White, sw: 4.5));
            s.Add(PathShape("M84 56L96 64L84 72", stroke: Accent, sw: 5));
            s.Add(Dot(34, 42, 7, White)); s.Add(Dot(62, 42, 6, White)); s.Add(Dot(62, 64, 6, White)); s.Add(Dot(62, 88, 6, White)); s.Add(Dot(91, 88, 7, White));
            break;
        case "qbsharp": // a compact Q monogram for the BASIC interpreter
            s.Add(PathShape(Ellipse(62, 61, 30, 30, 0), stroke: White, sw: 5));
            s.Add(PathShape(Poly((65, 67), (94, 96)), stroke: Accent, sw: 6));
            s.Add(Dot(62, 61, 5.5, White));
            break;
        default: throw new ArgumentException(name);
    }
    return s;
}

// (file name, text before "Sharp"). The wordmark is the name in two tones: the project in navy, "Sharp" in teal.
var projects = new (string File, string Prefix)[]
{
    ("sciencesharp", "Science"), ("mathemasharp", "Màthema"), ("ndsharp", "ND"), ("plotsharp", "Plot"),
    ("matsharp", "Mat"), ("pysharp", "Py"), ("jupytersharp", "Jupyter"), ("codesharp", "Code"),
    ("flowsharp", "Flow"), ("qbsharp", "QB"),
};

using var typeface = SKTypeface.FromFile(fontFile) ?? throw new FileNotFoundException(fontFile);
using var font = new SKFont(typeface, 60) { Edging = SKFontEdging.SubpixelAntialias, Subpixel = true };
font.MeasureText("H", out var capBounds);
double baseline = 64 + (-capBounds.Top) / 2; // one baseline for the whole family: the cap height is centred on the icon

(List<Shape> shapes, double width) Lockup(string prefix, bool dark)
{
    var shapes = new List<Shape>();
    double x = 128 + 22;
    foreach (var (text, color) in new[] { (prefix, dark ? White : Navy), ("Sharp", dark ? TealOnDark : Teal) })
    {
        using var path = font.GetTextPath(text, new SKPoint((float)x, (float)baseline));
        shapes.Add(PathShape(path.ToSvgPathData(), fill: color));
        x += font.MeasureText(text);
    }
    return (shapes, x + 8);
}

string Svg(IEnumerable<(IEnumerable<Shape> shapes, double dx)> parts, double w, double h, string title, string? background = null)
{
    var sb = new StringBuilder();
    sb.Append($"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 {N(w)} {N(h)}\" width=\"{N(w)}\" height=\"{N(h)}\" role=\"img\" aria-label=\"{title}\">\n<title>{title}</title>\n");
    if (background is not null) sb.Append($"<rect width=\"{N(w)}\" height=\"{N(h)}\" fill=\"{background}\"/>\n");
    foreach (var (shapes, dx) in parts)
    {
        sb.Append(dx == 0 ? "<g>\n" : $"<g transform=\"translate({N(dx)} 0)\">\n");
        foreach (var s in shapes) sb.Append("  " + Write(s) + "\n");
        sb.Append("</g>\n");
    }
    return sb.Append("</svg>\n").ToString();

    static string Write(Shape s)
    {
        string paint = (s.Fill is null ? " fill=\"none\"" : $" fill=\"{s.Fill}\"") + (s.Stroke is null ? "" : $" stroke=\"{s.Stroke}\" stroke-width=\"{Math.Round(s.Sw, 2).ToString("0.##", CultureInfo.InvariantCulture)}\" stroke-linecap=\"round\" stroke-linejoin=\"round\"");
        string n(double v) => Math.Round(v, 2).ToString("0.##", CultureInfo.InvariantCulture);
        return s.Kind switch
        {
            "path" => $"<path d=\"{s.D}\"{paint}/>",
            "circle" => $"<circle cx=\"{n(s.X)}\" cy=\"{n(s.Y)}\" r=\"{n(s.R)}\"{paint}/>",
            "rect" => $"<rect x=\"{n(s.X)}\" y=\"{n(s.Y)}\" width=\"{n(s.W)}\" height=\"{n(s.H)}\" rx=\"{n(s.R)}\"{paint}/>",
            _ => throw new ArgumentException(s.Kind),
        };
    }
}

void Png(string file, IEnumerable<(IEnumerable<Shape> shapes, double dx)> parts, double w, double h, double scale, string? background = null)
{
    using var bitmap = new SKBitmap((int)Math.Ceiling(w * scale), (int)Math.Ceiling(h * scale));
    using var canvas = new SKCanvas(bitmap);
    canvas.Clear(background is null ? SKColors.Transparent : SKColor.Parse(background));
    canvas.Scale((float)scale);
    foreach (var (shapes, dx) in parts)
    {
        canvas.Save(); canvas.Translate((float)dx, 0);
        foreach (var s in shapes)
        {
            foreach (var (style, color, width) in new[] { (SKPaintStyle.Fill, s.Fill, 0.0), (SKPaintStyle.Stroke, s.Stroke, s.Sw) })
            {
                if (color is null) continue;
                using var paint = new SKPaint { IsAntialias = true, Style = style, Color = SKColor.Parse(color), StrokeWidth = (float)width, StrokeCap = SKStrokeCap.Round, StrokeJoin = SKStrokeJoin.Round };
                switch (s.Kind)
                {
                    case "path": using (var p = SKPath.ParseSvgPathData(s.D)) canvas.DrawPath(p, paint); break;
                    case "circle": canvas.DrawCircle((float)s.X, (float)s.Y, (float)s.R, paint); break;
                    case "rect": canvas.DrawRoundRect(new SKRect((float)s.X, (float)s.Y, (float)(s.X + s.W), (float)(s.Y + s.H)), (float)s.R, (float)s.R, paint); break;
                }
            }
        }
        canvas.Restore();
    }
    using var image = SKImage.FromBitmap(bitmap);
    using var data = image.Encode(SKEncodedImageFormat.Png, 100);
    File.WriteAllBytes(file, data.ToArray());
}

var sheet = new List<(string name, List<Shape> icon, List<Shape> light, List<Shape> dark, double width)>();
foreach (var (file, prefix) in projects)
{
    var title = prefix + "Sharp";
    var icon = Icon(file, false); var iconDark = Icon(file, true);
    var (wordLight, width) = Lockup(prefix, false); var (wordDark, _) = Lockup(prefix, true);

    File.WriteAllText(Path.Combine(outDir, "svg", $"{file}-icon.svg"), Svg([(icon, 0)], 128, 128, title));
    File.WriteAllText(Path.Combine(outDir, "svg", $"{file}-logo.svg"), Svg([(icon, 0), (wordLight, 0)], width, 128, title));
    File.WriteAllText(Path.Combine(outDir, "svg", $"{file}-logo-dark.svg"), Svg([(iconDark, 0), (wordDark, 0)], width, 128, title));
    Png(Path.Combine(outDir, "png", $"{file}-icon-128.png"), [(icon, 0)], 128, 128, 1);
    Png(Path.Combine(outDir, "png", $"{file}-icon-512.png"), [(icon, 0)], 128, 128, 4);
    Png(Path.Combine(outDir, "png", $"{file}-logo.png"), [(icon, 0), (wordLight, 0)], width, 128, 2);
    Png(Path.Combine(outDir, "png", $"{file}-logo-dark.png"), [(iconDark, 0), (wordDark, 0)], width, 128, 2);
    sheet.Add((file, icon, wordLight, wordDark, width));
}

// GitHub social preview images, 1280x640 (Settings > Social preview accepts only an upload; the API cannot set it): dark background, the dark logo, one tagline.
var taglines = new Dictionary<string, string>
{
    ["sciencesharp"] = "Scientific computing in C# and .NET 11",
    ["mathemasharp"] = "Generic Math, time series, linear algebra and quantum on .NET 11",
    ["ndsharp"] = "NumPy-style n-dimensional arrays for .NET",
    ["plotsharp"] = "SVG charts for .NET with no dependencies",
    ["matsharp"] = "A MATLAB/Octave interpreter in C#",
    ["pysharp"] = "A Python interpreter in C#",
    ["jupytersharp"] = "Jupyter notebooks for .NET 11",
    ["codesharp"] = "One language contract for the ScienceSharp suite",
    ["flowsharp"] = "Composable flows and automation for .NET 11",
    ["qbsharp"] = "A modern BASIC interpreter for .NET 11",
};
Directory.CreateDirectory(Path.Combine(outDir, "social"));
foreach (var (file, prefix) in projects)
{
    using var bitmap = new SKBitmap(1280, 640);
    using var canvas = new SKCanvas(bitmap);
    canvas.Clear(SKColor.Parse("#0E1726"));
    var (word, width) = Lockup(prefix, true);
    float f = (float)Math.Min(3.2, 1040 / width); // as large as fits in 1040 px, at most 3.2x
    float top = (float)((640 - 128 * f) / 2 - 50);
    canvas.Save(); canvas.Translate((float)((1280 - width * f) / 2), top); canvas.Scale(f);
    foreach (var s in Icon(file, true).Concat(word))
        foreach (var (style, color, w) in new[] { (SKPaintStyle.Fill, s.Fill, 0.0), (SKPaintStyle.Stroke, s.Stroke, s.Sw) })
        {
            if (color is null) continue;
            using var paint = new SKPaint { IsAntialias = true, Style = style, Color = SKColor.Parse(color), StrokeWidth = (float)w, StrokeCap = SKStrokeCap.Round, StrokeJoin = SKStrokeJoin.Round };
            switch (s.Kind)
            {
                case "path": using (var p = SKPath.ParseSvgPathData(s.D)) canvas.DrawPath(p, paint); break;
                case "circle": canvas.DrawCircle((float)s.X, (float)s.Y, (float)s.R, paint); break;
                case "rect": canvas.DrawRoundRect(new SKRect((float)s.X, (float)s.Y, (float)(s.X + s.W), (float)(s.Y + s.H)), (float)s.R, (float)s.R, paint); break;
            }
        }
    canvas.Restore();
    using var tagFont = new SKFont(typeface, 40) { Edging = SKFontEdging.SubpixelAntialias, Subpixel = true };
    while (tagFont.MeasureText(taglines[file]) > 1100) tagFont.Size -= 1;
    using var tagPaint = new SKPaint { IsAntialias = true, Color = SKColor.Parse("#9FB3CC") };
    var text = taglines[file];
    canvas.DrawText(text, (float)(1280 - tagFont.MeasureText(text)) / 2, top + 128 * f + 100, SKTextAlign.Left, tagFont, tagPaint);
    using var image = SKImage.FromBitmap(bitmap);
    File.WriteAllBytes(Path.Combine(outDir, "social", $"{file}-social.png"), image.Encode(SKEncodedImageFormat.Png, 100).ToArray());
}

// a contact sheet: every logo on a light and on a dark background, for checking the family at a glance
double rowH = 168, sheetW = 1700, sheetH = rowH * sheet.Count + 24;
{
    using var bitmap = new SKBitmap((int)sheetW, (int)sheetH);
    using var canvas = new SKCanvas(bitmap);
    canvas.Clear(SKColor.Parse("#FFFFFF"));
    using (var darkHalf = new SKPaint { Color = SKColor.Parse("#0E1726") }) canvas.DrawRect(new SKRect((float)(sheetW / 2), 0, (float)sheetW, (float)sheetH), darkHalf);
    for (int i = 0; i < sheet.Count; i++)
    {
        var (name, icon, wordLight, wordDark, width) = sheet[i];
        var iconDark = Icon(name, true);
        foreach (var (shapes, ox, oy) in new[] { (icon.Concat(wordLight), 12.0, 12 + i * rowH), (iconDark.Concat(wordDark), sheetW / 2 + 12, 12 + i * rowH) })
        {
            canvas.Save(); canvas.Translate((float)ox, (float)oy); canvas.Scale(1.1f);
            foreach (var s in shapes)
                foreach (var (style, color, w) in new[] { (SKPaintStyle.Fill, s.Fill, 0.0), (SKPaintStyle.Stroke, s.Stroke, s.Sw) })
                {
                    if (color is null) continue;
                    using var paint = new SKPaint { IsAntialias = true, Style = style, Color = SKColor.Parse(color), StrokeWidth = (float)w, StrokeCap = SKStrokeCap.Round, StrokeJoin = SKStrokeJoin.Round };
                    switch (s.Kind)
                    {
                        case "path": using (var p = SKPath.ParseSvgPathData(s.D)) canvas.DrawPath(p, paint); break;
                        case "circle": canvas.DrawCircle((float)s.X, (float)s.Y, (float)s.R, paint); break;
                        case "rect": canvas.DrawRoundRect(new SKRect((float)s.X, (float)s.Y, (float)(s.X + s.W), (float)(s.Y + s.H)), (float)s.R, (float)s.R, paint); break;
                    }
                }
            canvas.Restore();
        }
    }
    using var image = SKImage.FromBitmap(bitmap);
    File.WriteAllBytes(Path.Combine(outDir, "overview.png"), image.Encode(SKEncodedImageFormat.Png, 100).ToArray());
}
Console.WriteLine($"Logos for {projects.Length} projects written to {outDir}: {Directory.GetFiles(Path.Combine(outDir, "svg")).Length} SVG, {Directory.GetFiles(Path.Combine(outDir, "png")).Length} PNG, overview.png");

record Shape(string Kind, string D = "", double X = 0, double Y = 0, double W = 0, double H = 0, double R = 0, string? Fill = null, string? Stroke = null, double Sw = 0);
