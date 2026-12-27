二、2. 定积分（续）
$\int_0^{\frac\pi2}\frac{\sin x}{3+\sin^2 x}\,dx=-\int_0^{\frac\pi2}\frac{d\cos x}{4-\cos^2 x}=-\left.\frac14\ln\frac{2+\cos x}{2-\cos x}\right|_0^{\frac\pi2}=\frac14\ln3.$
3. 曲线 $y=x\ln(e+1/x)$ 的斜渐近线
$a=\lim_{x\to\infty}\frac yx=\lim_{x\to\infty}\ln\left(e+\frac1x\right)=1.$
$b=\lim_{x\to\infty}(y-ax)=\lim_{x\to\infty}\left[x\ln\left(e+\frac1x\right)-x\right]=\frac1e.$
故斜渐近线方程为 $y=x+\dfrac1e$。
4. 级数 $\displaystyle\sum_{n=1}^\infty\frac{(-1)^nn}{1+n^2}$ 是交错级数，令 $u_n=\dfrac{n}{1+n^2}$，有 $\displaystyle\lim_{n\to\infty}u_n=0$。
设 $f(x)=\dfrac{x}{1+x^2}$，当 $x>1$ 时，$f'(x)=\dfrac{1-x^2}{(1+x^2)^2}<0$，从而 $u_{n+1}<u_n$，由交错级数判别法知级数收敛。
三、解答题（每题 6 分）
1. $\displaystyle\frac{dy}{dx}=\frac{t\sin(t^2)\cdot2t}{-\sin(t^2)\cdot2t}=-t$，
$\frac{d^2y}{dx^2}=\frac{-1}{-\sin(t^2)\cdot2t}=\frac1{2t\sin(t^2)}.$
2. 令 $\sqrt[4]x=t$，则
$\int_0^1\frac{\sqrt x}{1+\sqrt[4]{x^3}}\,dx=\int_0^1\frac{t^2}{1+t^3}\cdot4t^3\,dt=\frac43\int_0^1\frac{t^3}{1+t^3}\,d(t^3)=\frac43(1-\ln2).$
