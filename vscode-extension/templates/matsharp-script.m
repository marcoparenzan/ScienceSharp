% MatSharp script. Run it with "MatSharp: Run File" (or "Run File and Show Figures"), or: matsharp run matsharp-script.m
A = [4 -2 1; -2 4 -2; 1 -2 4];
disp(A)

b = [11; -16; 17];
x = A \ b;                 % solves A*x = b; the answer is [1 -2 3]
printf("x = %s\n", mat2str(x', 4));

t = linspace(0, 2*pi, 100);
plot(t, sin(t));
title("sin(t)");
