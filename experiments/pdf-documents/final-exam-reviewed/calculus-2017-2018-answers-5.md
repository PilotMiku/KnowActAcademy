六、（续）$\displaystyle V=\int_0^1\pi y^2\,\mathrm dx=\pi\int_0^1\left[ax^2+\left(4-\frac23a\right)x\right]^2\mathrm dx$
$\displaystyle =\pi\int_0^1\left[a^2x^4+2ax^3\left(4-\frac23a\right)+\left(4-\frac23a\right)^2x^2\right]\mathrm dx$
$\displaystyle =\pi\left(\frac2{135}a^2+\frac29a+\frac{16}3\right)=\frac{2\pi}{135}(a^2+15a+360)=\frac{2\pi}{135}\left(a+\frac{15}2\right)^2+\frac{9\pi}2$。
所以，当 $a=-\dfrac{15}2$ 时，$S$ 绕 $x$ 轴旋转一周所得旋转体的体积最小，最小体积为 $\dfrac{9\pi}2$。
七、1. 证明　构造函数 $g(x)=e^x[f(x)-x]$，则 $g(x)$ 在 $[0,1]$ 上连续，在 $(0,1)$ 内可导。
因为 $g(0)=e^0f(0)=0$，$g(1)=e[f(1)-1]=0$，所以 $g(x)$ 在 $[0,1]$ 上满足罗尔中值定理条件。因此，存在 $\xi\in(0,1)$，使 $g'(\xi)=0$。
而 $g'(x)=e^x[f(x)-x]+e^x[f'(x)-1]$，则有 $e^\xi[f(\xi)-\xi]+e^\xi[f'(\xi)-1]=0$。
整理得 $e^\xi[f'(\xi)+f(\xi)]=e^\xi(\xi+1)$，因为 $e^\xi\ne0$，所以 $f'(\xi)+f(\xi)=1+\xi$。结论得证。
2. 证明　由幂级数 $\displaystyle\sum_{n=0}^\infty a_nx^n$ 在 $x=x_0$ 处收敛可得 $\displaystyle\lim_{n\to\infty}a_nx_0^n=0$，于是存在 $M>0$，对所有的 $n$，有 $|a_nx_0^n|\le M$。
当 $|x|<|x_0|$ 时，$\left|\dfrac x{x_0}\right|<1$，所以 $\displaystyle\sum_{n=0}^\infty\left|\frac x{x_0}\right|^n$ 收敛。
由 $|a_nx^n|=|a_nx_0^n|\left|\dfrac x{x_0}\right|^n\le M\left|\dfrac x{x_0}\right|^n$ 知，幂级数 $\displaystyle\sum_{n=0}^\infty a_nx^n$ 绝对收敛。
定理的后一部分用反证法，若幂级数在 $x=x_0$ 处发散，设有一点 $x_1$ 满足 $|x_1|>|x_0|$，级数 $\displaystyle\sum_{n=0}^\infty a_nx_1^n$ 收敛，则根据定理的前一部分，幂级数 $\displaystyle\sum_{n=0}^\infty a_nx^n$ 在 $x=x_0$ 处绝对收敛，这与已知矛盾。
故若幂级数 $\displaystyle\sum_{n=0}^\infty a_nx^n$ 在 $x_0\ne0$ 处发散，则对任一满足 $|x|>|x_0|$ 的 $x$，级数 $\displaystyle\sum_{n=0}^\infty a_nx^n$ 发散。
校注：原答案比较式的系数误印为 $a_0$，末句的不等号印反。此处按题面及证明过程整理。
