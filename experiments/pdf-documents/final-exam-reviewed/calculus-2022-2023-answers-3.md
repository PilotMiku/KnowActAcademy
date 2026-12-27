五、（7 分）由过原点得 $c=0$。由已知条件得
$\frac43=\int_0^1(ax^2+bx)\,dx=\frac a3+\frac b2,\quad b=\frac{8-2a}3.$
$f(x)=ax^2+\dfrac{8-2a}3x$，于是
$V(a)=\pi\int_0^1 f^2(x)\,dx=\pi\left[\frac15a^2+\frac13a(4-a)+\frac4{27}(4-a)^2\right].$
$V'(a)=\pi\left[\frac25a+\frac43-\frac23a-\frac8{27}(4-a)\right].$
由 $V'(a)=0$ 得驻点 $a=-5$。又 $V''(a)=\dfrac{4\pi}{135}>0$，所以当 $a=-5,b=6,c=0$ 时，旋转体的体积最小。
六、（8 分）已知 $\displaystyle\lim_{x\to0}\frac{f(x)}x=A$，得 $f(0)=0,\varphi(0)=0$。
当 $x\ne0$ 时，令 $u=xt$，有 $\displaystyle\varphi(x)=\int_0^1f(xt)\,dt=\frac1x\int_0^xf(u)\,du$。
$\varphi'(0)=\lim_{x\to0}\frac{\varphi(x)-\varphi(0)}x=\lim_{x\to0}\frac{\int_0^xf(u)\,du}{x^2}=\lim_{x\to0}\frac{f(x)}{2x}=\frac A2.$
$\varphi'(x)=\begin{cases}\dfrac{xf(x)-\int_0^xf(u)\,du}{x^2},&x\ne0,\\\dfrac A2,&x=0.\end{cases}$
$\displaystyle\lim_{x\to0}\varphi'(x)=A-\lim_{x\to0}\frac{f(x)}{2x}=\frac A2$，所以 $\varphi'(x)$ 在 $x=0$ 处连续。
七、（8 分）当 $|x|<1$ 时，
$s(x)=\sum_{n=1}^\infty\frac{n}{n+1}x^{n+1}=\sum_{n=1}^\infty x^{n+1}-\sum_{n=1}^\infty\frac{x^{n+1}}{n+1}.$
$\sum_{n=1}^\infty x^{n+1}=\frac{x^2}{1-x},\quad\sum_{n=1}^\infty\frac{x^{n+1}}{n+1}=\int_0^x\frac t{1-t}\,dt=-x-\ln|1-x|.$
所以 $s(x)=\dfrac{x^2}{1-x}+x+\ln|1-x|$（$|x|<1$），
$\sum_{n=1}^\infty\frac{n}{(n+1)3^n}=3s\left(\frac13\right)=\frac32+3\ln\frac23.$
