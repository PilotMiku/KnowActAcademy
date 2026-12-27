十、证明　设 $\displaystyle\varphi(x)=\int_a^x sf(s)\,\mathrm ds-\frac{a+x}2\int_a^x f(s)\,\mathrm ds$，
则由积分中值定理，
$\displaystyle\varphi'(x)=xf(x)-\frac{a+x}2f(x)-\frac12\int_a^x f(s)\,\mathrm ds=\frac{x-a}2f(x)-\frac{x-a}2f(\xi)$，其中 $\xi\in(a,x)$。
由于 $f(x)$ 在 $[a,b]$ 上单调增加，从而 $\varphi'(x)>0$，$x\in(a,b)$。
又由于 $\varphi(a)=0$，$\varphi(x)$ 在 $[a,b]$ 上连续，则 $\varphi(x)\ge\varphi(a)=0$。
特别有 $\varphi(b)\ge0$，即 $\displaystyle\int_a^b xf(x)\,\mathrm dx\ge\frac{a+b}2\int_a^b f(x)\,\mathrm dx$。故得证。
