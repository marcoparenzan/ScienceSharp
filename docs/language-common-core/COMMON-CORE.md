# A common core for MatSharp, PySharp, C# and F# in MathemaSharp

Status: design with partial implementation, consolidated for review on 2026-11-01.
Step 0 is scoped; scalar/span and mathematical/physical catalog portions of steps 1/1b
are implemented and tested; step 2 (reductions and scans) has a pilot with MatSharp and PySharp adapters. Steps 3–7 remain unimplemented by this work. The current
implementation, deviations and evidence are in [README.md](README.md); the remaining
sections are the full design, not claims that every listed API already exists.
This document matches the builtins **by function**: what each one computes, how MatSharp (MATLAB/Octave semantics) and PySharp (Python/NumPy semantics) differ, and which single shared implementation could serve both.

**Appendix A**, [BUILTINS-COMPARISON.md](BUILTINS-COMPARISON.md), is generated from the running registries by `ScienceSharp/tools/Builtins-Inventory/Update-BuiltinsInventory.ps1`: the full name lists, the name matches, what MathemaSharp and the BCL already implement, and the names that §5 does not describe yet (none at the last run). Regenerate it after adding builtins to MatSharp or PySharp; a name listed in its section A.2 needs a row in §5.

## 1. Goal

The suite has two language front ends, MatSharp and PySharp, over one numerical stack (MathemaSharp, NDSharp, PlotSharp). Today each front end implements its own maths, its own string formatting, its own random numbers and its own array plumbing. The goal is:

1. **Factor out** everything that is not language syntax into MathemaSharp (or NDSharp for arrays), once, generic over the number type `T`.
2. **Interoperability**: a value computed in MatSharp can be handed to PySharp (and back, and to NDSharp, PlotSharp and JupyterSharp) without copying and without changing meaning.
3. **Maintainability and performance**: one implementation to fix, test against Octave and NumPy, and optimise (SIMD, `TensorPrimitives`, parallelism) for both languages.

Non-mathematical builtins (strings, formatting, regular expressions, random numbers, dates, cells/structs, errors) are in scope as an *opportunity*: they are not maths, but sharing them gives the same benefits.

The audience of the core is not only the two interpreters: **C# and F# programs use the same library directly**, and must get the same results as MatSharp and PySharp when they ask the same question. This document is also an exercise in organising the basic concepts of mathematics and science once, cleanly: functions (§2), constants (§3), arrays and kernels (§4–5), and the proof that every language agrees (§6).

## 2. `GenericMath`: a generic `System.Math`, done properly

### 2.1 Why a façade and not a rewrite

.NET already has generic math: since .NET 7 the operations are static abstract members of interfaces (`T.Sin(x)` for `T : ITrigonometricFunctions<T>`, `T.Sqrt` for `IRootFunctions<T>`, `T.Round(x, MidpointRounding)` for `IFloatingPoint<T>`, ...), and `System.Numerics.Complex<T>` is generic in .NET 11 (MathemaSharp already uses it 216 times). `double`, `float`, `Half` and, in .NET 11, `Decimal32/64/128` all implement `IFloatingPointIeee754<T>`.

Rewriting `System.Math` would duplicate the BCL. What is missing is the layer above it: **one static class, `MathemaSharp.GenericMath`, with a written contract for every function**. It forwards to the BCL where the BCL is right, adds what the BCL does not have, and makes every semantic choice explicit.

### 2.2 Design rules

1. **BCL first.** Where `T.X` exists, `GenericMath.X<T>` is an `[AggressiveInlining]` forward. For value types the JIT specialises it, so the façade costs nothing.
2. **Weakest constraint.** Each function asks only for the interface that makes it meaningful: `Abs` needs `INumberBase<T>`, `Gcd` needs `IBinaryInteger<T>`, `Sin` needs `ITrigonometricFunctions<T>`, `Erf` needs `IFloatingPointIeee754<T>`. So `Gcd` works on `int`, `long`, `Int128` and `BigInteger`, and `Sin` on user types that implement the interface.
3. **A contract per function**, written in the XML documentation and in the reference pages: mathematical definition, domain, special values (IEEE 754-2019 §9 and C23 Annex F: `Sin(-0) = -0`, `Pow(x, 0) = 1` even for NaN, ...), branch cuts for complex arguments (C23 Annex G), accuracy bound per profile (§2.4).
4. **No hidden choice.** Where two conventions exist the choice is a parameter (§2.5). The *language* defaults live only in the MatSharp and PySharp adapters.
5. **Precision follows `T`.** Algorithms never hard-code `double`: series stop on `MachineEpsilon<T>()`, coefficients are constants converted from decimal strings to `T` (§3), so the same code is right for `Half` and for `Decimal128`.
6. **Numeric domain errors return NaN, never throw.** Raising (Python's `math.sqrt(-1)`) or returning a complex result (MATLAB's `sqrt(-1)`) is the adapter's job.
7. **Three call shapes, one contract:** scalar `Sin<T>(T)`, span `Sin<T>(ReadOnlySpan<T>, Span<T>)`, complex `Sin<T>(Complex<T>)`. A test checks that the span result equals the scalar result element by element.
8. **No allocation** on any path.

### 2.3 Surface

| Group | Functions | Constraint |
|---|---|---|
| Sign and comparison | `Abs`, `Sign`, `CopySign`, `Min`, `Max` (with `NanPolicy`: IEEE `minimum` propagates NaN, `minimumNumber` ignores it), `Clamp`, `IsClose(x, y, relative, absolute)` | `INumberBase<T>` / `INumber<T>` |
| Rounding | `Round(x, RoundingMode)`, `Round(x, digits, RoundingMode)`, `Floor`, `Ceiling`, `Truncate`, `Modf` | `IFloatingPoint<T>` |
| Division | `Mod(x, y, ModSign)`, `IeeeRemainder`, `DivRem(x, y, RoundingMode)` | `INumber<T>` |
| Powers and roots | `Sqrt`, `Cbrt`, `NthRoot` (real for odd n and negative x), `Pow`, `Hypot` (2 arguments and span), `FusedMultiplyAdd` | `IRootFunctions<T>`, `IPowerFunctions<T>` |
| Exponentials and logarithms | `Exp`, `Exp2`, `Exp10`, `ExpM1`, `Log`, `Log2`, `Log10`, `LogP1`, `Log(x, base)` | `IExponentialFunctions<T>`, `ILogarithmicFunctions<T>` |
| Trigonometric | `Sin Cos Tan Sec Csc Cot`, `SinPi CosPi TanPi`, `SinDegrees CosDegrees TanDegrees` (exact at multiples of 90°), `Asin Acos Atan Atan2`, `AsinPi AcosPi AtanPi` | `ITrigonometricFunctions<T>` |
| Hyperbolic | `Sinh Cosh Tanh Asinh Acosh Atanh` | `IHyperbolicFunctions<T>` |
| Special functions | `Gamma`, `LogGamma`, `Beta`, `Digamma`, `Erf`, `Erfc`, `ErfInv`, `ErfcInv` (Bessel functions later) | `IFloatingPointIeee754<T>` |
| Integers and combinatorics | `Gcd`, `ExtendedGcd`, `Lcm`, `Factorial`, `Binomial`, `IsPrime`, `ModPow` | `IBinaryInteger<T>` |
| IEEE inspection | `Frexp`, `Ldexp`, `ILogB`, `NextUp`, `NextDown`, `NextAfter`, `Spacing` (MATLAB `eps(x)`), `IsNaN IsInfinity IsFinite IsNegativeZero` | `IFloatingPointIeee754<T>` |
| Conversion | `Convert<TFrom, TTo>(x, OverflowPolicy, RoundingMode)` (MATLAB `int8(200) = 127`, NumPy wraps) | `INumberBase<T>` |
| Type constants | `MachineEpsilon<T>()` (careful: `double.Epsilon` is the smallest subnormal, not MATLAB's `eps`), `FlintMax<T>()`, `RealMax<T>()`, `RealMin<T>()` | `IFloatingPointIeee754<T>` |

### 2.4 Two accuracy profiles: fast and reproducible

Interoperability needs a precise definition of "same result". Two profiles share one surface:

| Profile | Class | Accuracy | Same bits everywhere? |
|---|---|---|---|
| Fast (default) | `GenericMath` | the BCL's (or `TensorPrimitives`') documented bound, measured per function and type | **No guarantee.** Several BCL functions on `double` call the platform C runtime, and vectorised paths can differ from scalar ones, so results can differ by an ULP between Windows, Linux, macOS, x64 and Arm64 (to be measured, not assumed) |
| Reproducible | `ReproducibleMath` | **correctly rounded** (error ≤ 0.5 ULP), so the result is unique by definition | **Yes**: same bits on every OS, CPU and language. Slower. Candidate source: the CORE-MATH project (licence to check against the suite's MIT) |

The surfaces are identical (a test compares them by reflection), so code switches profile by changing one name. Reductions follow the same idea: the reproducible profile fixes the summation order (fixed-size pairwise blocks), so SIMD width or the number of threads cannot change the result.

### 2.5 Policies

| Enum | Values | Where the languages differ |
|---|---|---|
| `RoundingMode` | `HalfToEven`, `HalfAwayFromZero`, `TowardZero`, `TowardNegative`, `TowardPositive` | `round(2.5)`: 3 in MATLAB, 2 in Python |
| `ModSign` | `Divisor`, `Dividend` | `mod` (and Python `%`) vs `rem` (and `fmod`) |
| `NanPolicy` | `Propagate`, `Omit` | `max([1 NaN])`: 1 in MATLAB, NaN in NumPy |
| `OverflowPolicy` | `Saturate`, `Wrap`, `Throw` | integer arithmetic: MATLAB saturates, NumPy wraps, Python `int` never overflows |

### 2.6 Shape of the code

```csharp
namespace MathemaSharp;

public static partial class GenericMath
{
    /// <summary>Sine of x (radians). Special values: Sin(±0) = ±0, Sin(±∞) = NaN. Fast profile: BCL bound.</summary>
    [MethodImpl(MethodImplOptions.AggressiveInlining)]
    public static T Sin<T>(T x) where T : ITrigonometricFunctions<T> => T.Sin(x);

    public static void Sin<T>(ReadOnlySpan<T> x, Span<T> destination) where T : ITrigonometricFunctions<T>
    {
        // TensorPrimitives where it supports T and matches the scalar contract, otherwise a scalar loop
    }

    public static T Round<T>(T x, RoundingMode mode) where T : IFloatingPoint<T> => mode switch
    {
        RoundingMode.HalfToEven => T.Round(x, MidpointRounding.ToEven),
        RoundingMode.HalfAwayFromZero => T.Round(x, MidpointRounding.AwayFromZero),
        RoundingMode.TowardZero => T.Truncate(x),
        RoundingMode.TowardNegative => T.Floor(x),
        _ => T.Ceiling(x),
    };

    /// <summary>x mod y with the sign of the divisor or of the dividend; Mod(x, 0) = NaN (MATLAB's mod(x, 0) = x is applied by its adapter).</summary>
    public static T Mod<T>(T x, T y, ModSign sign) where T : IFloatingPointIeee754<T>
    {
        var r = x % y;
        return sign == ModSign.Divisor && r != T.Zero && T.IsNegative(r) != T.IsNegative(y) ? r + y : r;
    }
}
```

**F#** calls the same methods directly: F# 7 and later understand static abstract interface constraints, so `GenericMath.Sin (Decimal128.Parse "0.5")` and `GenericMath.Round(2.5, RoundingMode.HalfToEven)` work without wrappers. An optional `MathemaSharp.FSharp` package adds idiomatic lowercase `inline` functions and units of measure for the physical constants (§3.4). A source-only F# runner is now implemented and verifies constants plus Sin/Cos/Tan/Sqrt/Exp/Log on the current runtime. The idiomatic package, units of measure and the complete function surface remain planned; the rounding examples here are not yet exercised by that runner.

The scalar layer (about 110 functions) is the precondition for the kernels in §5: a kernel written over `T` calls `GenericMath`, never `Math`.

## 3. Scientific constants with an absolute value

### 3.1 Principle

A constant is a fact about mathematics or nature, not about a programming language. It is defined **once**, with its exact or best-known value, its unit, its status and its source; every language reads that one definition. A language may expose its own **variant** (another name, a value from an older edition, a value rounded for its own type), but the variant is declared as such and tested against the absolute value.

### 3.2 The definition record

| Field | Content |
|---|---|
| `Id` | stable key. For physical constants the NIST name (`"speed of light in vacuum"`), which is also the key used by `scipy.constants.physical_constants` |
| `Symbol` | `c`, `h`, `ħ`, `π`, ... |
| `Status` | `Mathematical` (exact by definition, usually irrational), `ExactSi` (one of the seven defining constants of the SI since 2019), `ExactDerived` (an exact formula of exact constants, such as ħ = h/2π), `Measured` (with a standard uncertainty) |
| `Value` | a decimal string: exact for `ExactSi`; at least 50 significant digits for `Mathematical` and `ExactDerived` (computed with mpmath); the recommended value for `Measured` |
| `Uncertainty` | standard uncertainty and relative standard uncertainty (zero for exact constants) |
| `Unit` | SI unit as text and as a vector of exponents of the seven base units (m, kg, s, A, K, mol, cd), so dimensions can be checked |
| `Source` | `CODATA 2022` (or `SI 2019`, or `mathematics`), with the date of the table |

For any floating type `T`, `Value<T>()` is the decimal string **correctly rounded** to `T`. This is the precise meaning of "absolute": the stored value is exact, and each type gets the nearest representable number, so every language that uses the same `T` gets the same bits. Exact SI definitions have terminating decimal values, but representability depends on the type's precision and range. A runtime probe on 2026-11-01 confirmed that `h = 6.62607015e-34` rounds in Decimal32 and is preserved in Decimal64/128; binary floating types may also approximate or underflow/overflow. Exact source status is not a claim of exact typed representation. See the implementation/evidence snapshot in [README.md](README.md).

### 3.3 The contents

| Family | Constants |
|---|---|
| Mathematical | π, τ = 2π, e, √2, √3, ln 2, ln 10, log₂ e, log₁₀ e, γ (Euler–Mascheroni), φ (golden ratio), Catalan's G, ζ(3) (Apéry) |
| SI defining (exact) | Δν_Cs = 9 192 631 770 Hz, c = 299 792 458 m/s, h = 6.626 070 15 × 10⁻³⁴ J s, e = 1.602 176 634 × 10⁻¹⁹ C, k = 1.380 649 × 10⁻²³ J/K, N_A = 6.022 140 76 × 10²³ mol⁻¹, K_cd = 683 lm/W |
| Exact derived | ħ = h/2π, R = N_A k, F = N_A e, K_J = 2e/h, R_K = h/e², σ = 2π⁵k⁴/(15h³c²), the electron volt in joules (= e numerically), ... |
| Measured (CODATA) | G, α, mₑ, mₚ, mₙ, μ₀, ε₀, R∞, a₀, and the rest of the CODATA table (about 350 entries) |

Two traps the tests must cover: since 2019 **μ₀ is no longer exactly 4π × 10⁻⁷ N/A²** (it is measured, through α), and **CODATA editions change measured values** (2018 → 2022), so the edition is part of the identity of a measured value. The default is the latest edition; an older one can be requested explicitly for reproducing published results.

The measured values are **not typed by hand**: a generator reads NIST's machine-readable table of the edition (the `allascii.txt` file) and writes the data file with its checksum. The tests check the exact constants against the SI definition, the derived ones against their formula (at 50 digits), and the mathematical ones against mpmath.

### 3.4 How each language sees them

| Language | Mathematical | Physical | Variant rules |
|---|---|---|---|
| C# | `MathConstants<T>.Pi`, `.E`, `.EulerGamma` (static readonly per `T`, constant after JIT) | `PhysicalConstants.SpeedOfLight` (`double`), `PhysicalConstants.Get<T>("speed of light in vacuum")` → `PhysicalConstant<T>` (value, unit, uncertainty, source) | — |
| F# | same as C# | same, plus units of measure: `PhysicalConstants.c : float<m/s>` | — |
| PySharp | `math.pi e tau inf nan`, `numpy.pi e euler_gamma` as today | a `scipy.constants`-compatible module: `c h hbar G k N_A e ...`, `physical_constants[name] → (value, unit, uncertainty)`, `value() unit() precision()`; notebooks written for SciPy run unchanged | if SciPy's edition differs, the module follows CODATA latest and says so |
| MatSharp | `pi e eps` as today (`e` is Euler's number in Octave) | neither MATLAB nor Octave core has physical constants: a `mathema_constant(name)` builtin returning `[value, unit, uncertainty]`, plus the Octave-compatible names where a package defines them | `eps` stays MATLAB's (`MachineEpsilon`, not a constant of nature) |

Constants and `GenericMath` reinforce each other: `MathConstants<T>.Pi` is what `SinPi`, `DegreesToRadians` and every kernel use, so no file of the suite writes `3.14159...` or `Math.PI` again.

## 4. The architecture that makes sharing possible

```
 MatSharp builtins          PySharp numpy / math / builtins
 (1-based, column-major,    (0-based, row-major, keyword
  nargout, dim argument)     arguments, axis, ddof)
        │  thin adapters: translate conventions into options  │
        └───────────────────────────┬──────────────────────────┘
                 MathemaSharp.Kernels  (lane kernels over T, options records)
                 MathemaSharp.GenericMath (scalar functions over T)
                 MathemaSharp.Text / .Random / .Time (non-maths shared services)
                            │
                 NDSharp ArrayView<T>  (shape, strides, offset — no copy)
```

Three decisions carry the whole design:

1. **One array contract.** A strided view (`shape`, `strides`, `offset`, element type) is enough to describe both a MatSharp `Mat` (column-major `double[]` plus `Im`) and an NDSharp `NDArray` (row-major). Kernels receive views, so a column-major matrix and its row-major transpose are the same buffer with swapped strides. This gives zero-copy interop between the two languages and NDSharp.
2. **Lane kernels.** Every reduction, scan, sort or set operation along a dimension is the same loop over "lanes" (length, stride, count), which is what MatSharp's `Lane(Len, Inner, Outer)` helper already does. The kernel never knows whether the language said `dim=1` or `axis=0`.
3. **Options instead of language flags.** Where MATLAB and NumPy differ, the kernel takes an explicit option (`Ddof`, `NanPolicy`, `RoundingMode`, `SortStability`, `IndexBase`), and each adapter passes its language's default. No kernel has a "MATLAB mode".

**Dependencies.** Two streams (decision M-14, 2026-11-06). Base: `MatSharpLib` references `MathemaSharp.Core` and `MathemaSharp.LinearAlgebra` (BCL only) and nothing else. Optional: the kernels live in a package without dependencies of its own (`MathemaSharp.Kernels`, BCL only) and reach MatSharp only through the optional `MatSharpLib.Kernels` (a hook; MatSharp works the same without it) and numpy through `NDSharp`, which references them for its fast path (allowed by Marco on 2026-11-06). Nothing needs Jupyter. See `docs/DEPENDENCIES.md`.

## 5. Function by function

Legend for the *Share* column: **K** shared kernel in MathemaSharp, **G** `GenericMath` scalar function (BCL forward or new), **V** NDSharp view operation (no arithmetic, only shape/strides), **S** shared non-maths service, **A** stays in the language adapter.
Semantics are those of the languages (MATLAB/Octave documentation, Python/NumPy documentation); the behaviour of our implementations was checked in code only where stated.

### 5.1 Elementwise functions (G)

All take an array and apply a scalar function; the adapter only handles broadcasting (implicit expansion in MATLAB, broadcasting in NumPy: same rules for trailing dimensions, leading in NumPy) and the result class.

| Function | MatSharp | PySharp | Difference to handle | Shared implementation |
|---|---|---|---|---|
| absolute value | `abs` | `abs`, `math.fabs`, `numpy.abs absolute fabs` | `abs` of an integer: MATLAB saturates `abs(int8(-128))=127`, NumPy wraps to -128 | `G Abs<T>` + saturation policy |
| sign | `sign` | `numpy.sign` | complex: both `z/abs(z)` (NumPy ≥2); NaN → NaN in both | `G Sign<T>` |
| square root | `sqrt` | `math.sqrt`, `numpy.sqrt` | negative real: MATLAB returns complex, `math.sqrt` raises, `numpy.sqrt` gives NaN + warning | `G Sqrt<T>`; domain policy in adapter |
| cube / n-th root | `cbrt`, `nthroot` | `numpy.cbrt` | `nthroot(-8,3) = -2` (real); no NumPy equivalent for general n | `G Cbrt`, `G NthRoot` (BCL `RootN`) |
| exp, log family | `exp expm1 log log2 log10 log1p` | `math.exp expm1 log log2 log10 log1p`, `numpy.exp exp2 expm1 log log2 log10 log1p` | `log` of negative: complex (MATLAB) vs NaN (NumPy) vs error (`math`); `[f,e]=log2(x)` in MATLAB is `frexp` | `G Exp ExpM1 Log Log2 Log10 LogP1 Exp2`; `G Frexp` |
| power | `power`, `.^` | `pow`, `math.pow`, `numpy.power`, `**` | integer overflow; negative base with fractional exponent (complex in MATLAB) | `G Pow` + domain policy |
| trigonometric | `sin cos tan sec csc cot` | `math.sin cos tan`, `numpy.sin cos tan` | `sec csc cot` only in MATLAB | `G Sin Cos Tan` (BCL), `G Sec Csc Cot` (new) |
| trigonometric in degrees | `sind cosd tand` | — | exact zeros at multiples of 180/90 | `G SinDegrees ...` (new) |
| inverse trigonometric | `asin acos atan atan2` | `math.asin acos atan atan2`, `numpy.arcsin arccos arctan arctan2` | `asin(2)` complex in MATLAB, NaN in NumPy | `G Asin Acos Atan Atan2` |
| hyperbolic | `sinh cosh tanh asinh acosh atanh` | `math.sinh cosh tanh`, `numpy.sinh cosh tanh arcsinh arccosh arctanh` | `acosh(0.5)` complex vs NaN | `G Sinh Cosh Tanh Asinh Acosh Atanh` |
| hypotenuse | `hypot` | `math.hypot` (n arguments), `numpy.hypot` | — | `G Hypot` |
| rounding | `round floor ceil fix` | `round`, `numpy.round/around/rint`, `math.floor ceil trunc`, `numpy.floor ceil trunc` | **`round(2.5)` is 3 in MATLAB, 2 in Python and NumPy** (checked: MatSharp `MidpointRounding.AwayFromZero` in `MathFns.cs:73`, PySharp `ToEven` in `Builtins.cs:511`); `round(x,n)` digits in both; Python `round` returns `int` | `G Round(x, digits, RoundingMode)` |
| remainder | `mod`, `rem` | `numpy.mod/remainder`, `math.fmod`, `numpy.fmod`, `%`, `divmod` | `mod` = sign of divisor = Python `%`; `rem` = sign of dividend = `fmod`; `mod(x,0)=x` in MATLAB, NaN in NumPy for floats | `G Mod(x, y, ModSign)` |
| integer division | `idivide` (`fix`, `round`, `floor`, `ceil` options) | `//`, `numpy.floor_divide` | MATLAB default rounds toward zero, Python floors | `G Divide(x, y, RoundingMode)` |
| complex parts | `real imag conj angle arg complex` | `numpy.real imag conj conjugate angle`, `complex` | — | `G` on `Complex<T>` (BCL) |
| degrees/radians | `deg2rad rad2deg` | `math.radians degrees`, `numpy.deg2rad rad2deg radians degrees` | — | `G` (BCL `DegreesToRadians`) |
| special functions | `gamma gammaln lgamma erf erfc erfinv` | `math.gamma lgamma erf` | `erfc erfinv` missing in PySharp (`math.erfc` exists in CPython, not in PySharp) | `G Gamma LogGamma Erf Erfc ErfInv` (new; MathemaSharp has `SpecialFunctions.LogGamma` in TimeSeries, to move) |
| IEEE helpers | — | `math.copysign frexp ldexp modf nextafter isclose`, `numpy.signbit isclose allclose` | missing in MatSharp | `G CopySign Frexp Ldexp Modf NextAfter IsClose` |
| reciprocal, square | — | `numpy.reciprocal square` | — | `G` |
| arithmetic, comparison and logic in functional form | `plus minus times rdivide ldivide uminus uplus eq ne lt le gt ge and or not xor` (and the operators `+ - .* ./ .\ == ~= < <= > >= & ~`) | `numpy.add subtract multiply divide true_divide negative positive equal not_equal less less_equal greater greater_equal logical_and logical_or logical_not logical_xor`, `operator.add sub mul truediv neg pos eq ne lt le gt ge and_ or_ not_ xor` | `ldivide` (`b.\a`) has no NumPy form; comparisons return `logical` (MATLAB) or `bool` arrays; integer `./` rounds in MATLAB, `/` gives float in Python; `and`/`or` on arrays are elementwise in MATLAB, `and`/`or` keywords are not in Python | `G` operators of `INumber<T>`; broadcasting in the view layer |
| equality of whole arrays | `isequal` | `numpy.array_equal`, `==` on lists | `isequal` ignores class (`isequal(1, int8(1))` is true) and treats NaN as different | `K ArrayEqual(NanPolicy, CompareClass)` |
| clip | — | `numpy.clip` | MATLAB has `max(min(x,hi),lo)` (and `clip` in recent versions) | `K Clip` |
| floating predicates | `isnan isinf isfinite` | `math.isnan isinf isfinite`, `numpy.isnan isinf isfinite isnat` | — | `G IsNaN IsInfinity IsFinite` (BCL) |
| bitwise | `bitand bitor bitxor bitshift` | `&`, `\|`, `^`, `<<`, `>>`, `numpy.bitwise_and bitwise_or bitwise_xor bitwise_not invert left_shift right_shift` | MATLAB works on non-negative integer values stored as double; `bitshift(a,n)` with signed n | `K Bitwise<T>` over `IBinaryInteger<T>` |

### 5.2 Number theory and combinatorics (G/K)

| Function | MatSharp | PySharp | Difference | Shared |
|---|---|---|---|---|
| greatest common divisor | `gcd` (elementwise, `[g,c,d]=gcd` Bézout) | `math.gcd` (n arguments) | Bézout only in MATLAB | `G Gcd`, `G ExtendedGcd` (MathemaSharp has `NumericAlgorithms.Gcd`) |
| least common multiple | `lcm` | `math.lcm` | — | `G Lcm` |
| factorial | `factorial` (double, `Inf` above 170) | `math.factorial` (exact big integer) | exactness | `G Factorial<T>`; MathemaSharp has `NumericAlgorithms.Factorial(int) → BigInteger` |
| binomial | `nchoosek(n,k)`; `nchoosek(v,k)` = combinations | `math.comb` (not in PySharp yet), `itertools.combinations` | the vector form is a combinations generator | `G Binomial`, `K Combinations` |
| primes | `primes isprime factor` | — | — | `K Sieve`, `G IsPrime`, `K Factor` |
| permutations | `randperm`, `perms` (missing) | `itertools.permutations`, `numpy.random.permutation` | — | `K Permutations` |

### 5.3 Reductions, scans, differences (K — first pilot)

All are lane kernels: `Reduce(view, axis, options) → view`. The adapter maps MATLAB's `dim` (first non-singleton by default) or NumPy's `axis` (all elements by default) to the axis, and `'all'` to a flattened view.

| Function | MatSharp | PySharp | Difference | Kernel options |
|---|---|---|---|---|
| sum, product | `sum prod` (`'omitnan'`, `'native'/'double'` class) | `sum`, `numpy.sum prod product`, `math.fsum` (missing) | MATLAB sums integers in double unless `'native'`; NumPy keeps a widened integer type; `fsum` is exactly rounded | `Sum(axis, Accumulator, NanPolicy, Compensated)`; MathemaSharp has `KahanSum` |
| sum of squares | `sumsq` | — | — | `SumSquares` |
| mean | `mean` (`'omitnan'`) | `numpy.mean`, `statistics.mean` (module missing) | integer input gives double in both | `Mean(axis, NanPolicy)` |
| median | `median` | `numpy.median`, `statistics.median` | NaN: MATLAB returns NaN unless `'omitnan'`, same in NumPy (`nanmedian` missing) | `Median(axis, NanPolicy)` (selection, not full sort) |
| mode | `mode` (smallest of ties; `[m,f,c]`) | `statistics.mode` (first seen; missing) | tie rule differs | `Mode(axis, TieRule)` |
| variance, standard deviation | `var std` (`w=0` → N-1, `w=1` → N, weights) | `numpy.var std` (`ddof=0` → N) | **default normalisation N-1 in MATLAB, N in NumPy** (checked: PySharp accepts `ddof`) | `Variance(axis, Ddof, Weights, NanPolicy)` (Welford, one pass) |
| range | `range` (max-min) | `numpy.ptp` | the Python `range` is an unrelated sequence type | `Range(axis)` |
| min, max | `min max` with `[m,i]`, two-array form, `'omitnan'` (default) / `'includenan'` | `min max` (iterables), `numpy.min max amin amax argmin argmax maximum minimum` | **MATLAB ignores NaN by default, NumPy propagates**; index 1-based vs 0-based; complex compared by abs in MATLAB, lexicographic in NumPy | `Extremum(axis, NanPolicy, ComplexOrder) → (value, index)`; adapter adds the index base |
| any, all | `any all` | `any all`, `numpy.any all` | — | `Any All(axis)` |
| count non-zero | `nnz` | `numpy.count_nonzero` | — | `CountNonZero(axis)` |
| cumulative | `cumsum cumprod cummax cummin` (`'reverse'`, `'omitnan'`) | `numpy.cumsum cumprod`, `numpy.maximum.accumulate` (missing), `itertools.accumulate` | — | `Scan(op, axis, Direction, NanPolicy)` |
| differences | `diff(x, n, dim)` | `numpy.diff(x, n, axis)` | default axis differs (first non-singleton vs last) | `Difference(axis, order)` (MathemaSharp has `SeriesStatistics.Difference`) |
| gradient | — | `numpy.gradient` | missing in MatSharp | `Gradient(axis, spacing)` |
| integration | `trapz cumtrapz` | `numpy.trapezoid` (missing) | — | `Trapezoid(axis, x)`, `CumulativeTrapezoid` |
| histogram count | `histc` | `numpy.bincount`, `numpy.histogram` (missing) | edges inclusive rules differ | `Histogram(edges, EdgeRule)` |
| quantiles | — (`quantile prctile` missing) | `numpy.quantile percentile` | method names differ (MATLAB method 5 vs NumPy `linear` = type 7) | `Quantile(axis, Method)` (MathemaSharp has `SeriesStatistics.Quantile`) |
| covariance, correlation | — (`cov corrcoef` missing) | `numpy.cov corrcoef` | rows vs columns as variables | `Covariance(VariablesAxis, Ddof)` |

### 5.4 Sorting, sets, search (K)

| Function | MatSharp | PySharp | Difference | Kernel |
|---|---|---|---|---|
| sort | `sort` (`[s,i]`, `'descend'`, stable, NaN last) | `sorted`, `list.sort`, `numpy.sort argsort sort_complex` | stability (NumPy default quicksort is not stable), NaN position in descending order, complex by abs/angle in MATLAB | `Sort(axis, Order, Stable, NanPlacement, ComplexOrder) → (values, permutation)` |
| sort rows | `sortrows` (columns, negative = descending) | `numpy.lexsort` (missing) | key order reversed in `lexsort` | `SortRows(keys)` |
| unique | `unique` (`[c,ia,ic]`, `'rows'`, `'stable'`, last occurrence by default in Octave) | `numpy.unique` (`return_index/inverse/counts`, `axis`) | first vs last index; `'stable'` | `Unique(Order, Occurrence) → (values, first, inverse, counts)` |
| set operations | `union intersect setdiff ismember` (with indices, `'rows'`) | `set`, `frozenset`, `numpy.union1d intersect1d setdiff1d isin in1d` (missing in PySharp `numpy`) | — | `K Union Intersect Difference Member` over sorted keys |
| find | `find(x, n, 'first'/'last')`, `[r,c,v]` | `numpy.nonzero flatnonzero where` | linear indices column-major and 1-based vs per-axis 0-based tuples | `FindNonZero(limit, Direction) → linear indices`; adapter converts |
| accumulate by index | `accumarray` | `numpy.bincount`, `numpy.add.at` | arbitrary function in MATLAB | `Accumulate(indices, values, op)` |
| binary search | — | `bisect`, `numpy.searchsorted` (missing) | — | `SearchSorted` |
| heap | — | `heapq` | — | language (Python lists) |

### 5.5 Linear algebra (K, on NDSharp/LAPACK-style kernels)

| Function | MatSharp | PySharp | Difference | Shared |
|---|---|---|---|---|
| matrix product | `mtimes`, `*` | `numpy.matmul dot inner outer`, `@` | `dot` of matrices is a matrix product in NumPy, column-wise dot in MATLAB | `K MatMul` (blocked, SIMD) |
| dot, cross, Kronecker | `dot cross kron` | `numpy.dot cross`, `numpy.kron` (missing) | see above | `K Dot Cross Kron` |
| solve | `mldivide mrdivide mathema_solve mathema_rcond` (the last two from the NDSharp bridge; `\`, `/`: square LU, rectangular QR least squares, triangular detection) | `numpy.linalg.solve lstsq` | MATLAB selects the algorithm from the matrix; NumPy has separate functions | `K Solve(SolverPolicy)`; MathemaSharp `LinearSystemDiagnostics.Solve`, `LuFactorization` |
| inverse, pseudo-inverse | `inv pinv` | `numpy.linalg.inv pinv` | MATLAB warns on singular, NumPy raises | `K Inverse PseudoInverse` |
| determinant | `det` | `numpy.linalg.det slogdet` | — | `K Determinant` (exists: `LuFactorization.Determinant`) |
| factorizations | `lu chol qr svd` | `numpy.linalg.svd`, `qr cholesky` (missing in PySharp) | output shapes and permutation forms (`[L,U,P]`, economy size `0`/`'econ'` vs `mode='reduced'`); sign conventions of Q, U, V | `K Lu Cholesky Qr Svd` with a canonical sign rule |
| eigenvalues | `eig` (general via the NDSharp bridge) | `numpy.linalg.eig eigh eigvals eigvalsh` | ordering and normalisation of eigenvectors | `K Eigen(Hermitian?)`; MathemaSharp has only `DiagonalizeHermitian2` |
| norms, condition | `norm cond rcond rank` | `numpy.linalg.norm cond matrix_rank`, `numpy.norm` | `norm(A)` of a matrix is the 2-norm in MATLAB, Frobenius in `numpy.linalg.norm` by default | `K Norm(NormKind)`; MathemaSharp `MatrixAlgebra.NormL1/L2/Infinity/Frobenius` |
| matrix functions | `expm`, `mpower` | `scipy.linalg.expm` (no SciPy) | — | `K MatrixExp` (MathemaSharp `QuantumAlgorithms.MatrixExp`, to generalise) |
| structure | `trace diag tril triu isdiag issymmetric` | `numpy.trace diag diagonal`, `numpy.tril triu` (missing), `fill_diagonal` | `diag(v,k)` same in both | `V Diagonal`, `K Triangular` |

### 5.6 Polynomials, interpolation, signals (K)

| Function | MatSharp | PySharp | Difference | Kernel |
|---|---|---|---|---|
| evaluate | `polyval` | `numpy.polyval` (missing) | both highest power first | `Horner` (exists: `NumericAlgorithms.Horner`) |
| fit | `polyfit` (`[p,S,mu]`) | `numpy.polyfit` (missing) | — | `PolyFit` on `MatrixAlgebra.LeastSquares` |
| roots, from roots | `roots poly` (bridge) | `numpy.roots poly` (missing) | — | `PolyRoots` (companion eigenvalues) |
| derivative, integral | `polyder polyint` | `numpy.polyder polyint` (missing) | — | `PolyDerivative PolyIntegral` |
| convolution | `conv deconv` (`'full'/'same'/'valid'`) | `numpy.convolve` (`mode`) | `'same'` centring rule | `Convolve(Mode)` (FFT above a size threshold), `Deconvolve` |
| 1-D interpolation | `interp1` (linear, nearest, previous, next, pchip, spline, extrap) | `numpy.interp` (linear only; clamps) | out-of-range: NaN (MATLAB) vs end values (NumPy) | `Interpolate1(Method, Extrapolation)` |
| FFT | `fft ifft fft2 ifft2 fftn ifftn fftshift ifftshift` (bridge) | `numpy.fft.fft ifft fft2 ifft2 fftn ifftn fftshift ifftshift rfft irfft fftfreq rfftfreq` | MATLAB `fft(x,n,dim)` along first non-singleton, NumPy along last axis | `K Fft(axis, n, Normalisation)`; MathemaSharp `Signals.Fft/Ifft/Dft` (Bluestein included) |

### 5.7 Array construction and shape (V — NDSharp views)

These are not arithmetic: on a strided view most are metadata changes. Sharing them in NDSharp gives interop for free.

| Function | MatSharp | PySharp | Difference | Shared |
|---|---|---|---|---|
| filled arrays | `zeros ones eye` (`'like'`, class argument), `Inf NaN NA true false` as constructors | `numpy.zeros ones eye identity empty full *_like` | `zeros(3)` is 3×3 in MATLAB, length 3 in NumPy | `V Filled(shape, value)` |
| ranges | `colon`, `a:s:b`, `linspace logspace` | `range`, `numpy.arange linspace` | `a:b` includes `b`; `arange` excludes it; floating-point end rule | `K Range(start, step, stop, Inclusive)`, `K Linspace` |
| grids | `meshgrid ndgrid` | `numpy.meshgrid` (`indexing='xy'/'ij'`), `mgrid` | `meshgrid` = `xy`, `ndgrid` = `ij` | `V Grid(Indexing)` |
| special matrices | `magic toeplitz` | — | — | `K Magic Toeplitz` |
| reshape | `reshape` (column-major order) | `numpy.reshape ravel flatten` (C order by default) | **element order**: same buffer read in different order | `V Reshape(shape, Order)` |
| permute | `permute transpose ctranspose`, `'` and `.'` | `numpy.transpose swapaxes moveaxis`, `.T` | axis numbering | `V Permute` (zero copy) |
| concatenation | `cat horzcat vertcat`, `[a b; c d]` | `numpy.concatenate stack hstack vstack dstack` | `hstack` of 1-D joins along axis 0 | `K Concatenate(axis)` |
| repetition | `repmat` | `numpy.tile repeat` | `repeat` repeats elements, `tile` blocks | `K Tile`, `K Repeat` |
| flips, rotations | `flip fliplr flipud rot90 circshift` | `numpy.flip fliplr flipud roll`, `rot90` (missing) | — | `V Flip` (negative stride), `K Roll` |
| singleton dimensions | `squeeze` | `numpy.squeeze expand_dims atleast_1d atleast_2d`, `newaxis` | MATLAB never goes below 2-D | `V Squeeze ExpandDims` |
| sizes | `size numel length ndims rows columns size_equal` | `len`, `numpy.size shape ndim` | `length` = max dimension; MATLAB minimum 2 dimensions | adapter over `view.Shape` |
| shape predicates | `isempty isscalar isvector isrow iscolumn ismatrix issquare` | `numpy.isscalar`, `a.size == 0`, `a.ndim` | `numpy.isscalar` is false for a 0-d array; MATLAB has no 0-d or 1-d arrays | adapter over `view.Shape` |
| arrays from data, copies, conversion | `[a, b; c, d]`, `double()`, `full`, `cell2mat` | `numpy.array asarray asanyarray ascontiguousarray copy frombuffer zeros_like ones_like empty_like full_like fill fill_diagonal astype item tolist tobytes tostring` | **value semantics**: MATLAB copies on write, NumPy slices are views that share data; `tolist` turns arrays into Python lists | `V` copy/view explicit in the contract; `frombuffer`/`tobytes` are the zero-copy bridge to C# `Span<T>` |
| index helpers | `end`, `:` | `numpy.mgrid s_ newaxis`, `numpy.ndarray` (the type itself) | syntax, not functions | adapter |
| index conversion | `sub2ind ind2sub` | `numpy.ravel_multi_index unravel_index` | 1-based column-major vs 0-based row-major | `V LinearIndex(Order, IndexBase)` |
| broadcasting | implicit expansion | broadcasting, `numpy.broadcast_to` | same rule after right-aligning (MATLAB aligns left: dimensions are trailing singletons) | `V Broadcast` |
| padding, taking | — | `numpy.pad take` | — | `K Pad Take` |
| sparse | `sparse speye spones sprand sprandn full nzmax issparse` (emulated, dense storage) | — (`scipy.sparse` absent) | — | future `CSC<T>` storage in NDSharp, shared |

### 5.8 Types, conversion, constants (G/S)

| Function | MatSharp | PySharp | Difference | Shared |
|---|---|---|---|---|
| float types | `double single` | `float`, `numpy.float64 float32 float16 double single half` | — | element type of the view |
| integer types | `int8 int16 int32 int64 uint8 uint16 uint32 uint64` | `int` (big integer), `numpy.int8 int16 int32 int64 uint8 uint16 uint32 uint64` | **conversion: MATLAB rounds and saturates (`int8(200)=127`, `int8(2.5)=3`); NumPy truncates and wraps; arithmetic: MATLAB saturates, NumPy wraps** | `G Convert<TFrom,TTo>(OverflowPolicy, RoundingMode)`; BCL `CreateSaturating/CreateTruncating` |
| decimal types | `decimal32 decimal64 decimal128` | `mathema.decimal32/64/128`, `decimal.Decimal` | Python `Decimal` is arbitrary-precision with context; IEEE Decimal128 is fixed 34 digits | one MathemaSharp decimal value type for both |
| logical | `logical true false isbool` | `bool`, `numpy.bool bool_` | `logical(NaN)` is an error in MATLAB | view of `bool` |
| complex | `complex` | `complex`, `numpy.complex128 complex64` | MATLAB keeps a separate `Im` array; NumPy interleaves | interop needs a conversion between split and interleaved storage (or one storage) |
| NumPy type names and hierarchy | — | `numpy.byte short intc int_ intp longlong ubyte ushort uintc uint uintp ulonglong float_ complex_ cdouble csingle`, `numpy.generic number integer signedinteger unsignedinteger inexact floating complexfloating` | C-style aliases and abstract classes for `isinstance`/`issubdtype` | element type metadata of the view (`S`) |
| class queries | `class isa cast isfloat isinteger isnumeric isreal islogical ischar` | `type isinstance`, `numpy.dtype astype iscomplexobj isreal iscomplex` | — | adapter over element type |
| limits | `eps flintmax realmax realmin intmax intmin` | `numpy.finfo iinfo` (missing), `sys.float_info` | `eps(x)` spacing at x | `G MachineEpsilon<T> Spacing<T>(x) FlintMax<T>`, `T.MaxValue` |
| constants | `pi e Inf NaN NA i j I J` | `math.pi e tau inf nan`, `numpy.pi e inf nan euler_gamma`, `1j` | `NA` is an Octave-specific NaN payload | `MathConstants<T>` (§3); `NA` stays an Octave variant |
| numeric parsing, base conversion | `str2double str2num num2str int2str dec2bin bin2dec dec2hex hex2dec` | `float() int(s, base) bin hex oct`, `format` | `str2double` returns NaN on failure, `float()` raises | `S NumberParser`, `S BaseConversion` |

### 5.9 Strings, formatting, regular expressions (S — opportunity)

| Function | MatSharp | PySharp | Difference | Shared service |
|---|---|---|---|---|
| printf-style formatting | `sprintf fprintf printf num2str mat2str disp display fdisp` | `%` operator, `str.format`, f-strings, `print`, `numpy.array2string array_str array_repr` | MATLAB recycles the format over all arguments; C99 conversions are the same (`%d %g %e %f %s`) | `S PrintfFormatter` (C99 conversions, recycling as an option); today each language has its own implementation (MatSharp: `StringFns`, `SystemFns`, `Display`) |
| number display | `format short/long`, display of matrices with a common scale factor | `repr`, `numpy.set_printoptions get_printoptions` | genuinely different layouts | keep per language; share the shortest round-trip formatting (`R` / Ryu) |
| case, trimming | `upper lower toupper tolower strtrim deblank blanks` | `str.upper lower strip rstrip` | `deblank` only trailing | `S` (thin; BCL) |
| comparison | `strcmp strcmpi strncmp strncmpi` | `==`, `str.casefold` | MATLAB compares cells elementwise | adapter |
| search, replace | `strfind strrep contains startsWith endsWith index substr` | `str.find replace startswith endswith`, `in` | 1-based vs 0-based, overlap rule of `strfind` | `S` |
| split, join | `strsplit ostrsplit strjoin strcat strvcat cellstr char` | `str.split join`, `+` | `strsplit` collapses delimiters only with option; `strcat` trims trailing blanks of char arrays | `S Split(CollapseDelimiters)` |
| regular expressions | `regexp regexpi regexprep` (`'tokens'`, `'names'`, `'once'`) | `re` (`match search findall sub split`) | dialects: `(?<name>)` in MATLAB vs `(?P<name>)` in Python; replacement `$1` vs `\1`; both run on .NET `Regex` | `S RegexDialect` translator (MATLAB ↔ .NET ↔ Python) |
| characters and codes | `char double` (`double('A') = 65`, `char(65)`) | `chr ord str` | MATLAB char arrays are UTF-16 code units, Python `str` is code points | `S` (BCL `Rune`) |
| bytes | `uint8` arrays, `typecast` (missing) | `bytes bytearray memoryview` | — | `V` over `Span<byte>` |
| character classes | `isalpha isalnum isdigit isletter islower isupper isspace ispunct isvarname` | `str.isalpha isalnum isdigit islower isupper isspace`, `str.isidentifier` | elementwise on char arrays in MATLAB; `isvarname` = `str.isidentifier` plus keyword check | `S` (BCL `char`/`Rune`) |

### 5.10 Random numbers (S — interop)

| Function | MatSharp | PySharp | Difference | Shared |
|---|---|---|---|---|
| seeding | `rng(seed)` | `random.seed`, `numpy.random.seed default_rng` | checked in code: MatSharp uses `System.Random(seed)` (`CoreFns.cs:59`, default 42); PySharp's NumPy random is not bit-compatible yet (`NumpyRandom.cs` notes a planned MT19937/PCG64) | `S Random`: MT19937 and PCG64, bit-compatible with MATLAB/Octave `twister` and NumPy, so the same seed gives the same numbers as the original languages and across MatSharp and PySharp |
| uniform | `rand` | `random.random uniform`, `numpy.random.rand random random_sample sample uniform` | both use the 53-bit `genrand_res53` construction on MT19937 (to verify against Octave and NumPy outputs) | `K Uniform` |
| normal | `randn` | `numpy.random.randn normal standard_normal` | MATLAB ziggurat, NumPy legacy polar method: the streams differ even with the same generator | `K Normal(Method)` |
| integers, permutations, choice | `randi randperm` | `random.randint randrange choice choices sample shuffle getrandbits`, `numpy.random.randint permutation choice shuffle` | inclusive vs exclusive upper bound | `K` over the shared generator |

### 5.11 Time, cells/structs, errors, system (S/A)

| Area | MatSharp | PySharp | Shared opportunity |
|---|---|---|---|
| timing | `tic toc cputime clock` | `time.time perf_counter` | `S Stopwatch` (trivial) |
| dates | `now date datestr time clock` | `datetime`, `time`, `numpy.datetime64 timedelta64` | `S DateConversions`: MATLAB serial date number (days since year 0) ↔ `DateTime` ↔ NumPy `datetime64` |
| cells and structs | `cell cell2mat cell2struct struct2cell num2cell struct fieldnames getfield setfield rmfield isfield numfields cellfun structfun arrayfun deal iscell iscellstr isstruct` | `list`, `tuple`, `dict`, `map`, comprehensions | **interop value model**: cell ↔ list, struct ↔ dict, struct array ↔ list of dicts. One mapping in a shared module lets JupyterSharp pass variables between a MatSharp and a PySharp kernel |
| errors | `error warning MException throw rethrow getReport lasterr assert fail` | exceptions, `assert`, `warnings` | map MATLAB identifiers (`Octave:some-id`) to exception types when crossing languages |
| argument checking | `nargin nargout narginchk nargoutchk validateattributes print_usage isargout` | `inspect`, keyword arguments | language (A) |
| evaluation, functions | `eval feval func2str str2func is_function_handle exist who clear clearvars run source` | `eval exec compile callable globals locals` | language (A) |
| environment | `cd pwd getenv addpath rmpath genpath computer version OCTAVE_VERSION ispc isunix ismac isdeployed pkg` | `os`, `sys` | `S Environment` (thin) |
| console | `disp puts fputs fflush clc more beep pause keyboard input stdout stderr` | `print input`, `sys.stdout stderr` | language (A) |
| files | `fopen fread fwrite fclose` (missing), `load save` (missing) | `open` | `S` file I/O, and shared readers/writers for `.mat`, `.npy`/`.npz`, CSV — the data-exchange half of interop |
| iteration and functional tools | `for` over columns, `cellfun arrayfun` | `iter next enumerate zip reversed filter map aiter anext slice`, `itertools`, `functools` | MATLAB iterates over columns, Python over the first axis | language (A) |
| objects and attributes | `fieldnames isfield getfield setfield`, `classdef` (missing) | `getattr setattr hasattr delattr dir vars id hash object super property classmethod staticmethod issubclass` | — | language (A); the interop value model maps struct fields to attributes |
| exit | `exit quit` | `sys.exit` | language (A) |

### 5.12 Plotting (already shared)

Checked in the project files: both `MatSharpLib.Plot` and `PySharpLib.Matplotlib` reference **NDSharp.Plot** (`2.6.3-net11-preview.2`). The 44 MatSharp functions (`plot scatter bar hist histogram contour contourf quiver image imagesc imshow fill text loglog semilogx semilogy subplot figure hold axis xlim ylim clim caxis colorbar colormap shading grid box legend title xlabel ylabel sgtitle gca gcf cla clf set ishandle ishold print saveas exportgraphics drawnow close`) and matplotlib's `pyplot` are two adapters over the same figure model. This is the pattern the rest of this document proposes for the maths.

## 6. Tests: each language on its own, and all languages together

### 6.1 Three levels

| Level | Question | Reference | Exists today |
|---|---|---|---|
| A. Language conformance | Does MatSharp behave like Octave/MATLAB, PySharp like CPython/NumPy, with *their* defaults? | Octave's own test suite and the differential test; CPython/NumPy outputs | MatSharp: yes (Octave suite, 525-case differential test); PySharp: its own tests |
| B. Core correctness | Is each `GenericMath` function, kernel and constant right for each `T`? | mpmath at 50 digits, exact SI definitions, LAPACK results | no |
| C. Cross-language equivalence | Do C#, F#, MatSharp and PySharp give **the same bits** for the same function, options and `T`? | each other, and level B | no |

Level A keeps each language honest about its own semantics; level C proves interoperability. They do not conflict because **level C always passes the options explicitly** (`ddof`, rounding mode, NaN policy), while level A checks the defaults.

### 6.2 One corpus, four runners

The cases of levels B and C live in one language-neutral data file in MathemaSharp (for example `conformance/cases/*.tsv`), one line per case:

| Field | Example |
|---|---|
| case id | `round.half.0003` |
| function and options | `Round`, `RoundingMode=HalfToEven` |
| type | `double` (also `float`, `Half`, `Decimal32/64/128`, `Complex<double>`) |
| inputs | as IEEE bit patterns (`0x4004000000000000`) and as readable decimals (`2.5`) |
| expected | bit pattern of the reference result |
| tolerance | 0 ULP in the reproducible profile; the documented bound in the fast profile |
| source | `mpmath 50 digits`, `exact`, `SI 2019`, `CODATA 2022` |

Four runners read the same file and write results in the same format:

| Runner | How it calls the core | How it reads bits |
|---|---|---|
| C# | xUnit, calls `GenericMath`/`ReproducibleMath` directly | `BitConverter` |
| F# | an F# test project calling the same methods | `BitConverter` |
| MatSharp | a script generated from the case, calling the builtin with explicit options (`round(x)` is checked only for its default; the explicit form goes through a `mathema_*` builtin) | `num2hex` (exists in MATLAB and Octave) |
| PySharp | a script generated from the case | `float.hex()`, `struct.pack` |

A comparer then checks (1) every runner against the expected value and (2) every pair of runners against each other, bit for bit, and writes one report with a row per function × type × runner. Comparing **bits, not text**, matters: each language prints numbers differently, and text would hide differences in the last digit, the sign of zero and NaN payloads.

### 6.3 What "same result" guarantees

| Situation | Guarantee |
|---|---|
| Reproducible profile, same `T`, same options | identical bits in C#, F#, MatSharp and PySharp, on every OS and CPU |
| Fast profile, same machine | identical bits across the four languages (same code path); to be confirmed by level C |
| Fast profile, different machines | within the documented ULP bound per function |
| Language defaults | different by design (`round`, `std`, `max` with NaN, ...); covered by level A, never by level C |
| Constants | identical bits per `T` everywhere, because each is the correctly rounded value of one decimal string |

Traps the corpus must contain: `-0` against `+0`, NaN inputs, subnormals, overflow at `RealMax`, halfway cases for rounding, `Decimal128` values with trailing zeros (same value, different cohort), complex branch cuts, and reductions long enough to be vectorised and parallelised.

Every run of every level is appended to `D:\Dev\BuildArtifacts\logs\test-runs.log`, as the suite already does.

## 7. Risks

1. **Silent change of meaning.** The rows marked with a difference above (`round`, `std/var`, `min/max` with NaN, `mod`, integer conversion, `norm`, `reshape` order, `a:b` vs `arange`) are where a shared kernel with the wrong default changes results without an error. Mitigation: every kernel takes the option explicitly, with no default; adapters are the only place where defaults live, and both conformance suites (Octave for MatSharp, NumPy for PySharp) gate each move.
2. **Complex storage.** MatSharp stores real and imaginary parts in two arrays, NumPy/NDSharp interleave them (`Complex<T>`). Zero-copy interop for complex arrays needs one of the two to change, or a strided view that can address split storage.
3. **MatSharpLib limited to Core and LinearAlgebra.** Solved by a dependency-free kernels package reached through optional adapter packages; that is two more packages to version (`x.y.z-net11-preview.n`) and to keep in the local feed (`MathemaSharp.Kernels`, `MatSharp.Kernels`), one hook to keep in step with the kernel API, and every NDSharp consumer now restores `MathemaSharp.Kernels`.
4. **Decimal accuracy.** Generic code compiles for `Decimal128` but its `Sin`, `Exp`, `Log` are not yet measured. No accuracy claim until the mpmath inventory exists.
5. **Performance.** A generic kernel is as fast as a hand-written one only when the JIT specialises it (value-type `T`). Each family needs a benchmark (MathemaSharp has a benchmarks project) before and after.
6. **Scope.** About 390 MatSharp names and 560 PySharp names. Without an order, the work never ends; with the order in §8 each step is small and testable.
7. **PySharp is public.** Changes there need an explicit go-ahead.
8. **Platform maths.** The fast profile inherits the platform C runtime for some functions; only the reproducible profile can promise identical bits across machines, and it is slower.
9. **Correctly rounded implementations are hard.** Writing them is research-grade work; reuse an existing MIT-compatible implementation rather than inventing one, and only for the functions where reproducibility is required.
10. **A new language.** F# adds a project type, a test project and a way of thinking to maintain. Its value is units of measure and a functional audience; keep the F# layer thin.
11. **CODATA editions.** A new edition changes measured values; results published with the old edition must remain reproducible, so editions are versioned, never overwritten.

## 8. Order of work

### Step 0 source implementation — pending review (2026-10-31)

The NDSharp typed view and two optional host adapters are implemented on
`agent/core-step0-arrayview-contract`; see [the status and evidence](README.md).
The scope is shared element storage with snapshot metadata, not arithmetic migration.
NDArray supports validated signed/zero strides and exact CLR types. Mat export is
real dense class-double only; import requires whole-buffer column-major storage
and zero offset. Complex, sparse-flagged and other Mat classes are rejected rather
than coerced. Rank-one imports are explicitly rows. PySharp accepts ndarray wrappers,
not scalar coercions. Base/Tag identity is not transferred, and shared writes require
synchronization and bypass Mat copy-on-write.

The adapters live in MatSharpLib.NDSharp and PySharpLib.Numpy, not MatSharpLib.
Both optional adapters reference NDSharp source because the new API has not been
packed. This changes array dependency selection in the default Python kernel too;
the source-plot switch still selects plotting, not array interop. Test-only MatSharp
references exist in PySharp.Tests; production Python does not depend on MatSharp.

28 dtype byte checks and a direct Mat API/Python transpose round-trip pass; the full
post-change gate passes 33/33 with no review images. No pre-change full gate was
recorded, and no cross-platform/arithmetic equivalence claim is made. Step 0 remains
pending review of the perimeter and evidence gap. Subsequent steps 1/1b now have
partial scalar/span, constant/catalog and F# implementations; step 2 has a pilot
(`MathemaSharp.Kernels`, MatSharp bridge and PySharp numpy adapters, 2026-11-02); steps 3–7 remain
unimplemented by this work. The current scope, remaining work and working-tree
provenance are documented in [README.md](README.md), updated 2026-11-01.

### Planned sequence

| Step | Content | Gate |
|---|---|---|
| 0 | `ArrayView<T>` contract in NDSharp, adapters `Mat ↔ view` and `NDArray ↔ view` (no copy for real data) | round-trip tests, MatSharp and PySharp suites unchanged |
| 1 | `GenericMath` scalar layer (BCL forwards + missing functions + explicit `Round`/`Mod`/conversion policies) and `MathConstants<T>` | mpmath accuracy table per type; level B corpus with the C# runner |
| 1b | Physical constants from the CODATA 2022 table, generator and checksum; F# runner and `MathemaSharp.FSharp` | exact/derived/measured checks; C# and F# identical bits (level C) |
| 2 | Pilot: reductions and scans (§5.3) moved to kernels, both adapters switched | Octave suite ≥ 3209 blocks, differential ≥ 515/525, PySharp numpy tests, benchmark |
| 3 | Sorting and sets (§5.4), polynomials and interpolation (§5.6) | same |
| 4 | Shared services: printf formatter, regex dialect, MT19937/PCG64 random | outputs equal to Octave and CPython/NumPy for the same seeds and formats |
| 5 | Linear algebra (§5.5) on one set of factorizations with canonical signs; FFT unified with `Signals` | same, plus LAPACK reference results |
| 6 | Interop value model (cells/structs ↔ lists/dicts) for JupyterSharp variable exchange | cross-kernel notebook test |
| 7 | `ReproducibleMath` for the functions where bit-identical results are needed (start with `Exp`, `Log`, `Sin`, `Cos`, `Pow`) | level C at 0 ULP across Windows and Linux |

Each step updates ARCHITECTURE, ROADMAP and OPENPOINTS of the projects it touches.
