# Appendix A — Builtins inventory of MatSharp, PySharp and MathemaSharp

> **Generated, do not edit.** Regenerate with `ScienceSharp/tools/Builtins-Inventory/Update-BuiltinsInventory.ps1`.
> This is the appendix of [COMMON-CORE.md](COMMON-CORE.md): the facts (names, name matches, what MathemaSharp and the BCL already provide, and which names §5 of COMMON-CORE does not describe yet). Semantics, differences and the design are in COMMON-CORE.md.

Generated on 2026-11-01 from the running registries: MatSharp's `Interp.Builtins` (core, NDSharp bridge, Plot), PySharp's `dir()` of the builtins and the numeric modules, MathemaSharp's public API by reflection. The match is by name (case and underscores ignored) plus a table of known equivalents (`fix`/`trunc`, `repmat`/`tile`, `asin`/`arcsin`, ...); a match by name does not mean the same behaviour.

## A.1 Numbers

| Set | Names |
|---|---:|
| MatSharp core | 381 |
| MatSharp NDSharp bridge | 12 |
| MatSharp Plot | 44 |
| PySharp `bisect` | 6 |
| PySharp `builtins` | 135 |
| PySharp `collections` | 6 |
| PySharp `decimal` | 5 |
| PySharp `functools` | 10 |
| PySharp `heapq` | 5 |
| PySharp `itertools` | 9 |
| PySharp `math` | 46 |
| PySharp `mathema` | 3 |
| PySharp `numpy` | 252 |
| PySharp `numpy.fft` | 12 |
| PySharp `numpy.linalg` | 14 |
| PySharp `numpy.random` | 14 |
| PySharp `operator` | 31 |
| PySharp `random` | 10 |
| PySharp modules not found | `cmath`, `statistics`, `fractions` |
| MathemaSharp public methods | 170 static, 88 instance |

## A.2 Coverage of COMMON-CORE.md §5

Names that appear in the running registries but nowhere in the tables of COMMON-CORE.md §5. Each one needs a row (or an explicit mention) there.

**MatSharp** (0 of 437): none

**PySharp `builtins`** (0 of 67): none

**PySharp `math`** (0 of 46): none

**PySharp `numpy`** (0 of 243): none

**PySharp `numpy.linalg`** (0 of 13): none

**PySharp `numpy.fft`** (0 of 12): none

**PySharp `numpy.random`** (0 of 13): none

**PySharp `random`** (0 of 10): none

## A.3 MatSharp builtins by family, with the PySharp name match and the existing implementation

| Family | COMMON-CORE | MatSharp names | With a PySharp name | With an implementation in MathemaSharp or the BCL |
|---|---|---:|---:|---:|
| Elementwise functions | §5.1 | 76 | 64 | 44 |
| Number theory and combinatorics | §5.2 | 7 | 3 | 2 |
| Reductions, scans, differences | §5.3 | 22 | 16 | 5 |
| Sorting, sets, search | §5.4 | 9 | 4 | 0 |
| Linear algebra | §5.5 | 28 | 12 | 9 |
| Polynomials, interpolation, signals | §5.6 | 17 | 9 | 4 |
| Array construction and shape | §5.7 | 48 | 25 | 2 |
| Types, conversion, constants | §5.8 and §3 | 54 | 29 | 7 |
| Strings, formatting, regular expressions | §5.9 | 47 | 2 | 0 |
| Random numbers | §5.10 | 5 | 5 | 0 |
| Time, cells/structs, errors, system | §5.11 | 80 | 6 | 0 |
| Plotting | §5.12 | 44 | 3 | 0 |

### Elementwise functions (COMMON-CORE §5.1)

| MatSharp | Registered in | PySharp name | MathemaSharp / BCL |
|---|---|---|---|
| `abs` | MathFns | `abs`, `numpy.abs`, `math.fabs`, `numpy.fabs` | BCL T.Abs |
| `acos` | MathFns | `math.acos`, `numpy.arccos` | BCL T.Acos |
| `acosh` | MathFns | `numpy.arccosh` | BCL T.Acosh |
| `and` | MathFns | `operator.and_`, `numpy.logical_and` | — |
| `angle` | MathFns | `numpy.angle` | BCL Complex<T>.Phase |
| `arg` | MathFns | `numpy.angle` | BCL Complex<T>.Phase |
| `asin` | MathFns | `math.asin`, `numpy.arcsin` | BCL T.Asin |
| `asinh` | MathFns | `numpy.arcsinh` | BCL T.Asinh |
| `atan` | MathFns | `math.atan`, `numpy.arctan` | BCL T.Atan |
| `atan2` | MathFns | `math.atan2`, `numpy.arctan2` | BCL T.Atan2 |
| `atanh` | MathFns | `numpy.arctanh` | BCL T.Atanh |
| `bitand` | MathFns | `numpy.bitwise_and` | — |
| `bitor` | MathFns | `numpy.bitwise_or` | — |
| `bitshift` | MathFns | — | — |
| `bitxor` | MathFns | `numpy.bitwise_xor` | — |
| `cbrt` | MathFns | `numpy.cbrt` | BCL T.Cbrt |
| `ceil` | MathFns | `math.ceil`, `numpy.ceil` | BCL T.Ceiling |
| `conj` | MathFns | `numpy.conj` | BCL Complex<T>.Conjugate |
| `cos` | MathFns | `math.cos`, `numpy.cos` | BCL T.Cos |
| `cosd` | MathFns | — | — |
| `cosh` | MathFns | `math.cosh`, `numpy.cosh` | BCL T.Cosh |
| `cot` | MathFns | — | — |
| `csc` | MathFns | — | — |
| `deg2rad` | MathFns | `numpy.deg2rad`, `math.radians`, `numpy.radians` | BCL T.DegreesToRadians |
| `eq` | MathFns | `operator.eq`, `numpy.equal` | — |
| `erf` | MathFns | `math.erf` | — |
| `erfc` | MathFns | — | — |
| `erfinv` | OctaveFns | — | — |
| `exp` | MathFns | `math.exp`, `numpy.exp` | BCL T.Exp |
| `expm1` | MathFns | `math.expm1`, `numpy.expm1` | BCL T.ExpM1 |
| `fix` | MathFns | `math.trunc`, `numpy.trunc` | BCL T.Truncate |
| `floor` | MathFns | `math.floor`, `numpy.floor` | BCL T.Floor |
| `gamma` | MathFns | `math.gamma` | — |
| `gammaln` | MathFns | `math.lgamma` | MathemaSharp SpecialFunctions.LogGamma |
| `ge` | MathFns | `operator.ge`, `numpy.greater_equal` | — |
| `gt` | MathFns | `operator.gt`, `numpy.greater` | — |
| `hypot` | MathFns | `math.hypot`, `numpy.hypot` | BCL T.Hypot |
| `idivide` | MathFns | — | — |
| `imag` | MathFns | `numpy.imag` | BCL Complex<T>.Imaginary |
| `isfinite` | CoreFns | `math.isfinite`, `numpy.isfinite` | BCL T.IsFinite |
| `isinf` | CoreFns | `math.isinf`, `numpy.isinf` | BCL T.IsInfinity |
| `isnan` | CoreFns | `math.isnan`, `numpy.isnan` | BCL T.IsNaN |
| `ldivide` | MathFns | — | — |
| `le` | MathFns | `operator.le`, `numpy.less_equal` | — |
| `lgamma` | MathFns | `math.lgamma` | MathemaSharp SpecialFunctions.LogGamma |
| `log` | MathFns | `math.log`, `numpy.log` | BCL T.Log |
| `log10` | MathFns | `math.log10`, `numpy.log10` | BCL T.Log10 |
| `log1p` | MathFns | `math.log1p`, `numpy.log1p` | BCL T.LogP1 |
| `log2` | MathFns | `math.log2`, `numpy.log2` | BCL T.Log2 |
| `lt` | MathFns | `operator.lt`, `numpy.less` | — |
| `minus` | MathFns | `numpy.subtract` | — |
| `mod` | MathFns | `numpy.mod`, `operator.mod`, `numpy.remainder` | BCL operator % |
| `ne` | MathFns | `operator.ne`, `numpy.not_equal` | — |
| `not` | MathFns | `operator.not_`, `numpy.logical_not`, `numpy.invert`, `operator.invert` | — |
| `nthroot` | MathFns | — | BCL T.RootN |
| `or` | MathFns | `operator.or_`, `numpy.logical_or` | — |
| `plus` | MathFns | `numpy.add`, `operator.add` | — |
| `power` | MathFns | `numpy.power`, `pow`, `math.pow`, `operator.pow` | BCL T.Pow |
| `rad2deg` | MathFns | `numpy.rad2deg`, `math.degrees`, `numpy.degrees` | BCL T.RadiansToDegrees |
| `rdivide` | MathFns | `numpy.divide`, `numpy.true_divide` | — |
| `real` | MathFns | `numpy.real` | BCL Complex<T>.Real |
| `rem` | MathFns | `math.fmod`, `numpy.fmod`, `numpy.remainder` | BCL operator % |
| `round` | MathFns | `round`, `numpy.round`, `numpy.around`, `numpy.rint` | BCL T.Round |
| `sec` | MathFns | — | — |
| `sign` | MathFns | `numpy.sign` | BCL T.Sign |
| `sin` | MathFns | `math.sin`, `numpy.sin` | BCL T.Sin |
| `sind` | MathFns | — | — |
| `sinh` | MathFns | `math.sinh`, `numpy.sinh` | BCL T.Sinh |
| `sqrt` | MathFns | `math.sqrt`, `numpy.sqrt` | BCL T.Sqrt |
| `tan` | MathFns | `math.tan`, `numpy.tan` | BCL T.Tan |
| `tand` | MathFns | — | — |
| `tanh` | MathFns | `math.tanh`, `numpy.tanh` | BCL T.Tanh |
| `times` | MathFns | `numpy.multiply` | — |
| `uminus` | MathFns | `numpy.negative` | — |
| `uplus` | MathFns | `numpy.positive` | — |
| `xor` | MathFns | `operator.xor`, `numpy.logical_xor` | — |

### Number theory and combinatorics (COMMON-CORE §5.2)

| MatSharp | Registered in | PySharp name | MathemaSharp / BCL |
|---|---|---|---|
| `factor` | MathFns | — | — |
| `factorial` | MathFns | `math.factorial` | MathemaSharp NumericAlgorithms.Factorial |
| `gcd` | MathFns | `math.gcd` | MathemaSharp NumericAlgorithms.Gcd; BCL BigInteger.GreatestCommonDivisor |
| `isprime` | MathFns | — | — |
| `lcm` | MathFns | `math.lcm` | — |
| `nchoosek` | MathFns | — | — |
| `primes` | MathFns | — | — |

### Reductions, scans, differences (COMMON-CORE §5.3)

| MatSharp | Registered in | PySharp name | MathemaSharp / BCL |
|---|---|---|---|
| `all` | ReduceFns | `all`, `numpy.all` | — |
| `any` | ReduceFns | `any`, `numpy.any` | — |
| `cummax` | ReduceFns | — | — |
| `cummin` | ReduceFns | — | — |
| `cumprod` | ReduceFns | `numpy.cumprod` | — |
| `cumsum` | ReduceFns | `numpy.cumsum` | — |
| `cumtrapz` | ReduceFns | — | — |
| `diff` | ReduceFns | `numpy.diff` | MathemaSharp SeriesStatistics.Difference |
| `histc` | ReduceFns | `numpy.bincount` | — |
| `max` | ReduceFns | `max`, `numpy.max`, `numpy.amax`, `numpy.maximum` | BCL T.Max |
| `mean` | ReduceFns | `numpy.mean` | MathemaSharp NumericAlgorithms.Mean |
| `median` | ReduceFns | `numpy.median` | — |
| `min` | ReduceFns | `min`, `numpy.min`, `numpy.amin`, `numpy.minimum` | BCL T.Min |
| `mode` | ReduceFns | — | — |
| `nnz` | CoreFns | `numpy.count_nonzero` | — |
| `prod` | ReduceFns | `numpy.prod` | — |
| `range` | ReduceFns | `range`, `numpy.ptp` | — |
| `std` | ReduceFns | `numpy.std` | — |
| `sum` | ReduceFns | `sum`, `numpy.sum` | MathemaSharp NumericAlgorithms.Sum / KahanSum |
| `sumsq` | OctaveFns | — | — |
| `trapz` | ReduceFns | — | — |
| `var` | ReduceFns | `numpy.var` | — |

### Sorting, sets, search (COMMON-CORE §5.4)

| MatSharp | Registered in | PySharp name | MathemaSharp / BCL |
|---|---|---|---|
| `accumarray` | ReduceFns | `numpy.bincount` | — |
| `find` | ReduceFns | `numpy.nonzero`, `numpy.where` | — |
| `intersect` | ReduceFns | — | — |
| `ismember` | ReduceFns | — | — |
| `setdiff` | ReduceFns | — | — |
| `sort` | ReduceFns | `numpy.sort`, `sorted` | — |
| `sortrows` | OctaveFns | — | — |
| `union` | ReduceFns | — | — |
| `unique` | ReduceFns | `numpy.unique` | — |

### Linear algebra (COMMON-CORE §5.5)

| MatSharp | Registered in | PySharp name | MathemaSharp / BCL |
|---|---|---|---|
| `chol` | LinAlgFns | — | — |
| `cond` | LinAlgFns | — | — |
| `cross` | ReduceFns | `numpy.cross` | — |
| `det` | LinAlgFns | `numpy.linalg.det` | MathemaSharp LuFactorization (Determinant) |
| `diag` | CoreFns | `numpy.diag` | — |
| `dot` | ReduceFns | `numpy.dot` | MathemaSharp NumericAlgorithms.Dot |
| `eig` | LinAlgFns | `numpy.linalg.eig` | MathemaSharp QuantumAlgorithms.DiagonalizeHermitian2 (2×2 Hermitian only) |
| `expm` | LinAlgFns | — | MathemaSharp QuantumAlgorithms.MatrixExp |
| `inv` | LinAlgFns | `numpy.linalg.inv`, `operator.inv` | MathemaSharp LuFactorization (Inverse) |
| `isdiag` | OctaveFns | — | — |
| `issymmetric` | LinAlgFns | — | — |
| `kron` | CoreFns | — | — |
| `lu` | LinAlgFns | — | MathemaSharp LuFactorization |
| `mathema_rcond` | NDSharp bridge | — | — |
| `mathema_solve` | NDSharp bridge | — | — |
| `mldivide` | MathFns | — | MathemaSharp LinearSystemDiagnostics.Solve |
| `mpower` | MathFns | — | — |
| `mrdivide` | MathFns | — | — |
| `mtimes` | MathFns | `numpy.matmul` | MathemaSharp MatrixAlgebra.Multiply |
| `norm` | LinAlgFns | `numpy.norm`, `numpy.linalg.norm` | MathemaSharp MatrixAlgebra.NormL1 / NormL2 / NormInfinity / FrobeniusNorm |
| `pinv` | LinAlgFns | `numpy.linalg.pinv` | — |
| `qr` | LinAlgFns | — | — |
| `rank` | LinAlgFns | `numpy.linalg.matrix_rank` | — |
| `rcond` | OctaveFns | — | — |
| `svd` | LinAlgFns | `numpy.linalg.svd` | — |
| `trace` | LinAlgFns | `numpy.trace` | — |
| `tril` | CoreFns | — | — |
| `triu` | CoreFns | — | — |

### Polynomials, interpolation, signals (COMMON-CORE §5.6)

| MatSharp | Registered in | PySharp name | MathemaSharp / BCL |
|---|---|---|---|
| `conv` | ReduceFns | `numpy.convolve` | — |
| `deconv` | OctaveFns | — | — |
| `fft` | NDSharp bridge | `numpy.fft`, `numpy.fft.fft` | MathemaSharp Signals.Fft |
| `fft2` | NDSharp bridge | `numpy.fft.fft2` | — |
| `fftn` | NDSharp bridge | `numpy.fft.fftn` | — |
| `fftshift` | NDSharp bridge | `numpy.fft.fftshift` | — |
| `ifft` | NDSharp bridge | `numpy.fft.ifft` | MathemaSharp Signals.Ifft |
| `ifft2` | NDSharp bridge | `numpy.fft.ifft2` | — |
| `ifftn` | NDSharp bridge | `numpy.fft.ifftn` | — |
| `ifftshift` | NDSharp bridge | `numpy.fft.ifftshift` | — |
| `interp1` | ReduceFns | — | — |
| `poly` | NDSharp bridge | — | — |
| `polyder` | OctaveFns | — | — |
| `polyfit` | ReduceFns | — | MathemaSharp MatrixAlgebra.LeastSquares |
| `polyint` | OctaveFns | — | — |
| `polyval` | ReduceFns | — | MathemaSharp NumericAlgorithms.Horner |
| `roots` | NDSharp bridge | — | — |

### Array construction and shape (COMMON-CORE §5.7)

| MatSharp | Registered in | PySharp name | MathemaSharp / BCL |
|---|---|---|---|
| `cat` | CoreFns | `numpy.concatenate` | — |
| `circshift` | CoreFns | `numpy.roll` | — |
| `colon` | CoreFns | `numpy.arange` | — |
| `columns` | CoreFns | — | — |
| `ctranspose` | MathFns | `numpy.conjugate` | — |
| `eye` | CoreFns | `numpy.eye` | MathemaSharp MatrixAlgebra.Identity |
| `flip` | CoreFns | `numpy.flip` | — |
| `fliplr` | CoreFns | `numpy.fliplr` | — |
| `flipud` | CoreFns | `numpy.flipud` | — |
| `full` | OctaveFns | `numpy.full`, `numpy.array` | — |
| `horzcat` | CoreFns | `numpy.hstack` | — |
| `ind2sub` | CoreFns | `numpy.unravel_index` | — |
| `iscolumn` | CoreFns | — | — |
| `isempty` | CoreFns | — | — |
| `ismatrix` | CoreFns | — | — |
| `isrow` | CoreFns | — | — |
| `isscalar` | CoreFns | `numpy.isscalar` | — |
| `issparse` | OctaveFns | — | — |
| `issquare` | CoreFns | — | — |
| `isvector` | CoreFns | — | — |
| `length` | CoreFns | `len` | — |
| `linspace` | CoreFns | `numpy.linspace` | — |
| `logspace` | CoreFns | — | — |
| `magic` | CoreFns | — | — |
| `meshgrid` | CoreFns | `numpy.meshgrid` | — |
| `ndgrid` | CoreFns | — | — |
| `ndims` | CoreFns | `numpy.ndim` | — |
| `numel` | CoreFns | `numpy.size` | — |
| `nzmax` | OctaveFns | — | — |
| `ones` | CoreFns | `numpy.ones` | — |
| `permute` | CoreFns | — | — |
| `repmat` | CoreFns | `numpy.tile` | — |
| `reshape` | CoreFns | `numpy.reshape` | — |
| `rot90` | CoreFns | — | — |
| `rows` | CoreFns | — | — |
| `size` | CoreFns | `numpy.size`, `numpy.shape` | — |
| `size_equal` | OctaveFns | — | — |
| `sparse` | OctaveFns | — | — |
| `speye` | OctaveFns | — | — |
| `spones` | OctaveFns | — | — |
| `sprand` | OctaveFns | — | — |
| `sprandn` | OctaveFns | — | — |
| `squeeze` | CoreFns | `numpy.squeeze` | — |
| `sub2ind` | CoreFns | — | — |
| `toeplitz` | OctaveFns | — | — |
| `transpose` | MathFns | `numpy.transpose` | MathemaSharp MatrixAlgebra.Transpose |
| `vertcat` | CoreFns | `numpy.vstack` | — |
| `zeros` | CoreFns | `numpy.zeros` | — |

### Types, conversion, constants (COMMON-CORE §5.8 and §3)

| MatSharp | Registered in | PySharp name | MathemaSharp / BCL |
|---|---|---|---|
| `bin2dec` | StringFns | — | — |
| `cast` | CoreFns | — | — |
| `char` | StringFns | `str`, `chr` | — |
| `class` | CoreFns | `type` | — |
| `complex` | MathFns | `complex`, `numpy.complex_` | — |
| `dec2bin` | StringFns | `bin` | — |
| `dec2hex` | StringFns | `hex` | — |
| `decimal128` | operator / class | — | — |
| `decimal32` | operator / class | — | — |
| `decimal64` | operator / class | — | — |
| `double` | CoreFns | `numpy.double`, `numpy.float64`, `float`, `numpy.float_` | — |
| `e` | CoreFns | `math.e`, `numpy.e` | BCL T.E |
| `eps` | CoreFns | — | — |
| `false` | CoreFns | `False` | — |
| `flintmax` | CoreFns | — | — |
| `hex2dec` | StringFns | — | — |
| `i` | CoreFns | — | — |
| `I` | CoreFns | — | — |
| `inf` | CoreFns | `math.inf`, `numpy.Inf`, `numpy.inf` | — |
| `Inf` | CoreFns | `math.inf`, `numpy.Inf`, `numpy.inf` | BCL T.PositiveInfinity |
| `int16` | CoreFns | `numpy.int16` | — |
| `int2str` | StringFns | — | — |
| `int32` | CoreFns | `numpy.int32` | — |
| `int64` | CoreFns | `numpy.int64` | — |
| `int8` | CoreFns | `numpy.int8` | — |
| `intmax` | CoreFns | — | BCL T.MaxValue |
| `intmin` | CoreFns | — | BCL T.MinValue |
| `isa` | CoreFns | `isinstance` | — |
| `isbool` | CoreFns | — | — |
| `ischar` | CoreFns | — | — |
| `iscomplex` | CoreFns | `numpy.iscomplex` | — |
| `isfloat` | CoreFns | — | — |
| `isinteger` | CoreFns | — | — |
| `islogical` | CoreFns | — | — |
| `isnumeric` | CoreFns | — | — |
| `isreal` | CoreFns | `numpy.isreal` | — |
| `j` | CoreFns | — | — |
| `J` | CoreFns | — | — |
| `logical` | CoreFns | `bool`, `numpy.bool`, `numpy.bool_` | — |
| `NA` | CoreFns | — | — |
| `nan` | CoreFns | `math.nan`, `numpy.NAN`, `numpy.NaN`, `numpy.nan` | — |
| `NaN` | CoreFns | `math.nan`, `numpy.NAN`, `numpy.NaN`, `numpy.nan` | BCL T.NaN |
| `num2str` | StringFns | `str` | — |
| `pi` | CoreFns | `math.pi`, `numpy.pi` | BCL T.Pi |
| `realmax` | CoreFns | — | BCL T.MaxValue |
| `realmin` | CoreFns | — | — |
| `single` | CoreFns | `numpy.single`, `numpy.float32` | — |
| `str2double` | StringFns | `float`, `numpy.float_` | — |
| `str2num` | StringFns | — | — |
| `true` | CoreFns | `True` | — |
| `uint16` | CoreFns | `numpy.uint16` | — |
| `uint32` | CoreFns | `numpy.uint32` | — |
| `uint64` | CoreFns | `numpy.uint64` | — |
| `uint8` | CoreFns | `numpy.uint8` | — |

### Strings, formatting, regular expressions (COMMON-CORE §5.9)

| MatSharp | Registered in | PySharp name | MathemaSharp / BCL |
|---|---|---|---|
| `blanks` | StringFns | — | — |
| `cellstr` | StringFns | — | — |
| `contains` | StringFns | `operator.contains` | — |
| `datestr` | StringFns | — | — |
| `deblank` | StringFns | — | — |
| `disp` | StringFns | `print` | — |
| `display` | StringFns | — | — |
| `endsWith` | StringFns | — | — |
| `fdisp` | StringFns | — | — |
| `fprintf` | StringFns | — | — |
| `fputs` | StringFns | — | — |
| `index` | StringFns | — | — |
| `isalnum` | StringFns | — | — |
| `isalpha` | StringFns | — | — |
| `iscellstr` | CoreFns | — | — |
| `isdigit` | StringFns | — | — |
| `isletter` | StringFns | — | — |
| `islower` | StringFns | — | — |
| `ispunct` | StringFns | — | — |
| `isspace` | StringFns | — | — |
| `isupper` | StringFns | — | — |
| `isvarname` | SystemFns | — | — |
| `lower` | StringFns | — | — |
| `mat2str` | StringFns | — | — |
| `ostrsplit` | StringFns | — | — |
| `printf` | StringFns | — | — |
| `puts` | StringFns | — | — |
| `regexp` | StringFns | — | — |
| `regexpi` | StringFns | — | — |
| `regexprep` | StringFns | — | — |
| `sprintf` | StringFns | — | — |
| `startsWith` | StringFns | — | — |
| `strcat` | StringFns | — | — |
| `strcmp` | StringFns | — | — |
| `strcmpi` | StringFns | — | — |
| `strfind` | StringFns | — | — |
| `strjoin` | StringFns | — | — |
| `strncmp` | StringFns | — | — |
| `strncmpi` | StringFns | — | — |
| `strrep` | StringFns | — | — |
| `strsplit` | StringFns | — | — |
| `strtrim` | StringFns | — | — |
| `strvcat` | StringFns | — | — |
| `substr` | StringFns | — | — |
| `tolower` | StringFns | — | — |
| `toupper` | StringFns | — | — |
| `upper` | StringFns | — | — |

### Random numbers (COMMON-CORE §5.10)

| MatSharp | Registered in | PySharp name | MathemaSharp / BCL |
|---|---|---|---|
| `rand` | CoreFns | `numpy.random.rand`, `numpy.random`, `numpy.random.random`, `random.random` | — |
| `randi` | CoreFns | `numpy.random.randint`, `random.randint` | — |
| `randn` | CoreFns | `numpy.random.randn` | — |
| `randperm` | CoreFns | `numpy.random.permutation` | — |
| `rng` | CoreFns | `numpy.random.seed`, `random.seed`, `numpy.random.default_rng` | — |

### Time, cells/structs, errors, system (COMMON-CORE §5.11)

| MatSharp | Registered in | PySharp name | MathemaSharp / BCL |
|---|---|---|---|
| `addpath` | SystemFns | — | — |
| `arrayfun` | CellStructFns | `map` | — |
| `assert` | SystemFns | — | — |
| `beep` | SystemFns | — | — |
| `cd` | SystemFns | — | — |
| `cell` | CoreFns | — | — |
| `cell2mat` | CellStructFns | — | — |
| `cell2struct` | CellStructFns | — | — |
| `cellfun` | CellStructFns | `map` | — |
| `clc` | SystemFns | — | — |
| `clear` | SystemFns | — | — |
| `clearvars` | SystemFns | — | — |
| `clock` | SystemFns | — | — |
| `close` | SystemFns | — | — |
| `computer` | SystemFns | — | — |
| `cputime` | SystemFns | — | — |
| `date` | SystemFns | — | — |
| `deal` | CellStructFns | — | — |
| `drawnow` | SystemFns | — | — |
| `error` | SystemFns | — | — |
| `eval` | SystemFns | `eval`, `exec` | — |
| `exist` | SystemFns | — | — |
| `exit` | SystemFns | — | — |
| `fail` | OctaveFns | — | — |
| `feval` | SystemFns | — | — |
| `fflush` | SystemFns | — | — |
| `fieldnames` | CellStructFns | — | — |
| `format` | SystemFns | `format` | — |
| `func2str` | SystemFns | — | — |
| `genpath` | SystemFns | — | — |
| `getenv` | SystemFns | — | — |
| `getfield` | CellStructFns | — | — |
| `getReport` | SystemFns | — | — |
| `is_function_handle` | CoreFns | — | — |
| `isargout` | SystemFns | — | — |
| `iscell` | CoreFns | — | — |
| `isdeployed` | SystemFns | — | — |
| `isequal` | CoreFns | `numpy.array_equal` | — |
| `isfield` | CellStructFns | — | — |
| `ismac` | SystemFns | — | — |
| `ispc` | SystemFns | — | — |
| `isstruct` | CoreFns | — | — |
| `isunix` | SystemFns | — | — |
| `keyboard` | SystemFns | — | — |
| `lasterr` | SystemFns | — | — |
| `MException` | SystemFns | — | — |
| `more` | SystemFns | — | — |
| `nargin` | SystemFns | — | — |
| `narginchk` | SystemFns | — | — |
| `nargout` | SystemFns | — | — |
| `nargoutchk` | SystemFns | — | — |
| `now` | SystemFns | — | — |
| `num2cell` | CellStructFns | — | — |
| `numfields` | CellStructFns | — | — |
| `OCTAVE_VERSION` | SystemFns | — | — |
| `pause` | SystemFns | — | — |
| `pkg` | SystemFns | — | — |
| `print_usage` | SystemFns | — | — |
| `pwd` | SystemFns | — | — |
| `quit` | SystemFns | — | — |
| `rethrow` | SystemFns | — | — |
| `rmfield` | CellStructFns | — | — |
| `rmpath` | SystemFns | — | — |
| `run` | SystemFns | — | — |
| `setfield` | CellStructFns | — | — |
| `source` | SystemFns | — | — |
| `stderr` | SystemFns | — | — |
| `stdout` | SystemFns | — | — |
| `str2func` | SystemFns | — | — |
| `struct` | CellStructFns | — | — |
| `struct2cell` | CellStructFns | — | — |
| `structfun` | CellStructFns | — | — |
| `throw` | SystemFns | — | — |
| `tic` | SystemFns | — | — |
| `time` | SystemFns | — | — |
| `toc` | SystemFns | — | — |
| `validateattributes` | SystemFns | — | — |
| `version` | SystemFns | — | — |
| `warning` | SystemFns | `Warning` | — |
| `who` | SystemFns | — | — |

### Plotting (COMMON-CORE §5.12)

| MatSharp | Registered in | PySharp name | MathemaSharp / BCL |
|---|---|---|---|
| `axis` | Plot | — | — |
| `bar` | Plot | — | — |
| `box` | Plot | — | — |
| `caxis` | Plot | — | — |
| `cla` | Plot | — | — |
| `clf` | Plot | — | — |
| `clim` | Plot | — | — |
| `colorbar` | Plot | — | — |
| `colormap` | Plot | — | — |
| `contour` | Plot | — | — |
| `contourf` | Plot | — | — |
| `exportgraphics` | Plot | — | — |
| `figure` | Plot | — | — |
| `fill` | Plot | `numpy.fill` | — |
| `gca` | Plot | — | — |
| `gcf` | Plot | — | — |
| `grid` | Plot | — | — |
| `hist` | Plot | — | — |
| `histogram` | Plot | — | — |
| `hold` | Plot | — | — |
| `image` | Plot | — | — |
| `imagesc` | Plot | — | — |
| `imshow` | Plot | — | — |
| `ishandle` | Plot | — | — |
| `ishold` | Plot | — | — |
| `legend` | Plot | — | — |
| `loglog` | Plot | — | — |
| `plot` | Plot | — | — |
| `print` | Plot | `print` | — |
| `quiver` | Plot | — | — |
| `saveas` | Plot | — | — |
| `scatter` | Plot | — | — |
| `semilogx` | Plot | — | — |
| `semilogy` | Plot | — | — |
| `set` | Plot | `set` | — |
| `sgtitle` | Plot | — | — |
| `shading` | Plot | — | — |
| `subplot` | Plot | — | — |
| `text` | Plot | — | — |
| `title` | Plot | — | — |
| `xlabel` | Plot | — | — |
| `xlim` | Plot | — | — |
| `ylabel` | Plot | — | — |
| `ylim` | Plot | — | — |

## A.4 PySharp numeric names with no MatSharp name

**`math`** (7 of 46): `copysign`, `frexp`, `isclose`, `ldexp`, `modf`, `nextafter`, `tau`

**`numpy`** (95 of 252): `allclose`, `argmax`, `argmin`, `argsort`, `array2string`, `array_repr`, `array_str`, `asanyarray`, `asarray`, `ascontiguousarray`, `astype`, `atleast_1d`, `atleast_2d`, `bitwise_not`, `broadcast_to`, `byte`, `cdouble`, `clip`, `complex128`, `complex64`, `complexfloating`, `copy`, `corrcoef`, `cov`, `csingle`, `datetime64`, `diagonal`, `dstack`, `dtype`, `empty`, `empty_like`, `euler_gamma`, `exp2`, `expand_dims`, `fill_diagonal`, `flatten`, `float16`, `floating`, `floor_divide`, `frombuffer`, `full_like`, `generic`, `get_printoptions`, `gradient`, `half`, `identity`, `inexact`, `inner`, `int_`, `intc`, `integer`, `intp`, `isclose`, `iscomplexobj`, `isnat`, `item`, `left_shift`, `longlong`, `mgrid`, `moveaxis`, `ndarray`, `newaxis`, `number`, `ones_like`, `outer`, `pad`, `percentile`, `product`, `quantile`, `ravel`, `reciprocal`, `repeat`, `right_shift`, `s_`, `set_printoptions`, `short`, `signbit`, `signedinteger`, `sort_complex`, `square`, `stack`, `swapaxes`, `take`, `timedelta64`, `tobytes`, `tolist`, `tostring`, `ubyte`, `uint`, `uintc`, `uintp`, `ulonglong`, `unsignedinteger`, `ushort`, `zeros_like`

**`numpy.linalg`** (6 of 14): `eigh`, `eigvals`, `eigvalsh`, `lstsq`, `slogdet`, `solve`

**`numpy.fft`** (4 of 12): `fftfreq`, `irfft`, `rfft`, `rfftfreq`

**`numpy.random`** (5 of 14): `choice`, `normal`, `sample`, `shuffle`, `uniform`

**`random`** (7 of 10): `choice`, `choices`, `getrandbits`, `randrange`, `sample`, `shuffle`, `uniform`

## A.5 MathemaSharp public API

| Type | Static methods |
|---|---|
| `Core.CodataParser` | `Parse` |
| `Core.Decimal128Interop` | `Parse`, `Format`, `Equal`, `Add`, `Subtract`, `Sum`, `Copy`, `Complex`, `Real`, `Imaginary`, `HermitianDot` |
| `Core.GenericMath` | `Sqrt`, `Exp`, `Log`, `Floor`, `Ceiling`, `Truncate`, `Round`, `Sin`, `Cos`, `Tan` |
| `Core.MathematicalConstants` | `Get` |
| `Core.NumericAlgorithms` | `Sum`, `SumChecked`, `Dot`, `Horner`, `Mean`, `KahanSum`, `Gcd`, `Factorial` |
| `Core.PhysicalConstants` | `Get` |
| `Core.Precision` | `NearlyEqual`, `InvoiceTotal`, `DecimalScale` |
| `Core.SiUnitDimensions` | `Parse`, `TryParse` |
| `Core.Signals` | `Dft`, `HermitianDot`, `VectorDot`, `Fft`, `Ifft` |
| `LinearAlgebra.LinearSystemDiagnostics` | `Solve` |
| `LinearAlgebra.LuFactorization` | `Create` |
| `LinearAlgebra.MatrixAlgebra` | `NormL1`, `NormL2`, `NormInfinity`, `FrobeniusNorm`, `Determinant2x2`, `Inverse2x2`, `Multiply`, `Transpose`, `Identity`, `LeastSquares` |
| `NDSharp.NDArrayBridge` | `ToVector`, `ToMatrix`, `ToComplexVector`, `ToNDArray`, `ToTypedNDArray` |
| `NDSharp.TypedLinearAlgebraBridge` | `ToMatrix`, `ToTypedNDArray`, `FactorizeLu`, `Solve`, `LeastSquares`, `SolveWithDiagnostics` |
| `Quantum.ComplexMatrix` | `Identity`, `Zero` |
| `Quantum.QuantumAlgorithms` | `InnerProduct`, `Norm`, `Normalize`, `OuterProduct`, `Apply`, `ExpectationValue`, `Projector`, `Commutator`, `CheckEigenstate`, `DiagonalizeHermitian2`, `MatrixExp`, `TimeEvolution`, `DensityMatrix`, `Purity`, `BlochVector` |
| `Quantum.QubitStates` | `Superposition` |
| `TimeSeries.Accuracy` | `Mae`, `Rmse`, `Mape`, `Mase`, `PinballLoss`, `IntervalCoverage` |
| `TimeSeries.ArModel` | `FitYuleWalker` |
| `TimeSeries.Arima` | `FitYuleWalker`, `FitHannanRissanen`, `Model` |
| `TimeSeries.ArimaModel` | `FitHannanRissanen` |
| `TimeSeries.Decomposition` | `Stl`, `Loess` |
| `TimeSeries.ExponentialSmoothing` | `Ses`, `Holt`, `HoltWinters`, `FitSesAlpha`, `GoldenSection` |
| `TimeSeries.Forecasts` | `Mean`, `Naive`, `SeasonalNaive`, `Drift` |
| `TimeSeries.Garch` | `Model`, `FitVarianceTargeting` |
| `TimeSeries.Garch11` | `FitVarianceTargeting` |
| `TimeSeries.HistoryPatches` | `Extract` |
| `TimeSeries.Kalman` | `LocalLevel`, `LocalLinearTrend`, `SteadyStateGain`, `Filter` |
| `TimeSeries.KalmanFilter` | `LocalLevel`, `LocalLinearTrend`, `LocalLevelSteadyStateGain` |
| `TimeSeries.Linear` | `LeastSquares` |
| `TimeSeries.Metrics` | `Mae`, `Rmse`, `Mape`, `Mase`, `PinballLoss`, `IntervalCoverage` |
| `TimeSeries.ReferenceForecasts` | `Mean`, `Naive`, `SeasonalNaive`, `Drift` |
| `TimeSeries.RollingOrigin` | `Evaluate` |
| `TimeSeries.SeriesStatistics` | `Mean`, `Quantile`, `Autocovariance`, `Acf`, `LevinsonDurbin`, `Pacf`, `Difference`, `LjungBox` |
| `TimeSeries.Simulate` | `Normal`, `Arma`, `RandomWalk`, `Garch` |
| `TimeSeries.Simulation` | `StandardNormal`, `Arma`, `RandomWalk`, `Garch`, `Var` |
| `TimeSeries.Smoothing` | `Ses`, `Holt`, `HoltWinters`, `FitSesAlpha` |
| `TimeSeries.SpecialFunctions` | `LogGamma`, `RegularizedGammaQ`, `ChiSquareSurvival` |
| `TimeSeries.Statistics` | `Mean`, `Autocovariance`, `Acf`, `Pacf`, `Difference`, `LevinsonDurbin`, `LjungBox`, `Quantile`, `LogGamma`, `ChiSquareSurvival` |
| `TimeSeries.Stl` | `Decompose`, `Loess` |
| `TimeSeries.Var` | `Fit`, `Forecast`, `Coefficient`, `ResidualCovariance`, `IsStableOrder1Bivariate` |
| `TimeSeries.VarModel` | `Fit` |
