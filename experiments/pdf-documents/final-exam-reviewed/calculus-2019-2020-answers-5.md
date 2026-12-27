八、解析　$\displaystyle F(x)=\int_a^x f(t)\,\mathrm dt$，不妨令 $h>0$，$h<0$ 可以类似证明。那么对函数
$\displaystyle F(x+h)-F(x)=\int_x^{x+h}f(t)\,\mathrm dt$
使用积分中值定理（这里用到了 $f$ 的连续性），存在 $x\le\xi\le x+h$ 满足
$\displaystyle\int_x^{x+h}f(t)\,\mathrm dt=f(\xi)(x+h-x)=f(\xi)h$。
由导函数的定义，$\displaystyle F'(x)=\lim_{h\downarrow0}\frac{F(x+h)-F(x)}h=\lim_{h\downarrow0}f(\xi)=f(x)$，最后一个等号又用到了 $f$ 的连续性。因为 $f$ 连续，所以 $F\in C^1$，即连续可导。
校注：原答案积分下限写作 $a$，题面下限为 $0$。
九、解析　$\displaystyle\text{原式}=\lim_{n\to\infty}\left[f\left(\frac1{n^2}\right)-f(0)+f\left(\frac2{n^2}\right)-f(0)+\cdots+f\left(\frac n{n^2}\right)-f(0)\right]$
$\displaystyle =\lim_{n\to\infty}\left[f'(0)\frac1{n^2}+o\left(\frac1{n^2}\right)+\cdots+f'(0)\frac n{n^2}+o\left(\frac n{n^2}\right)\right]$
$\displaystyle =\lim_{n\to\infty}\left[\frac{f'(0)}{n^2}+\frac{2f'(0)}{n^2}+\cdots+\frac{nf'(0)}{n^2}\right]=\frac12f'(0)$。
