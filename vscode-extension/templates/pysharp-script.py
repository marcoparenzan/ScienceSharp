# PySharp script. Run it with "PySharp: Run File", or: pysharp run pysharp-script.py
import math

def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a

print([fib(i) for i in range(10)])
print(math.sqrt(2))
