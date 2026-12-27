五、（续）$x\in(0,\sqrt2)$ 时，$f''(x)>0$。$x\in(\sqrt2,+\infty)$ 时，$f''(x)<0$。因此所求凹区间为 $(0,\sqrt2)$，凸区间为 $(\sqrt2,+\infty)$。
六、（8 分）令 $\displaystyle s(x)=\sum_{n=0}^\infty\frac{(-1)^n x^n}{n+1}$，则 $s(0)=1$，$\displaystyle\lim_{n\to\infty}\left|\frac{(-1)^{n+1}/(n+2)}{(-1)^n/(n+1)}\right|=1$，故 $R=1$。
当 $x=1$ 时，级数为 $\displaystyle\sum_{n=0}^\infty\frac{(-1)^n}{n+1}$，由莱布尼茨判别法知此级数收敛。当 $x=-1$ 时，级数为 $\displaystyle\sum_{n=0}^\infty\frac1{n+1}$，此级数发散。故收敛域为 $(-1,1]$。
当 $x\in(-1,1)$ 时，
$xs(x)=\sum_{n=0}^\infty\frac{(-1)^nx^{n+1}}{n+1},\quad[xs(x)]'=\sum_{n=0}^\infty(-x)^n=\frac1{1+x}.$
故 $xs(x)=\ln(1+x)$。当 $x=1$ 时，由连续性可得 $\displaystyle s(1)=\lim_{x\to1^-}s(x)=\ln2$。
$s(x)=\begin{cases}\dfrac{\ln(1+x)}x,&x\in(-1,0)\cup(0,1],\\1,&x=0.\end{cases}$
令 $x=-\dfrac12$，则 $\displaystyle s\left(-\frac12\right)=\sum_{n=0}^\infty\frac1{(n+1)2^n}=\frac{\ln(1/2)}{-1/2}=2\ln2$。
七、（8 分）原答案写作 $\displaystyle S=\int_{\pi/4}^{\pi/2}(\sin x-\cos x)\,dx=2\sqrt2-1$。
校注：代入上下限得 $S=[-\cos x-\sin x]_{\pi/4}^{\pi/2}=\sqrt2-1$，原答案多了系数 2。
$V=\pi\int_{\pi/4}^{\pi/2}(\sin^2x-\cos^2x)\,dx=-\pi\int_{\pi/4}^{\pi/2}\cos2x\,dx=\frac\pi2.$
八、（8 分）由泰勒公式，存在 $\xi$ 使得
$f(x^{2/3})=f\left(\frac35\right)+f'\left(\frac35\right)\left(x^{2/3}-\frac35\right)+\frac{f''(\xi)}2\left(x^{2/3}-\frac35\right)^2.$
由于 $f''(\xi)<0$，除 $x^{2/3}=3/5$ 外，末项为负，又 $\displaystyle\int_0^1(x^{2/3}-3/5)\,dx=0$。
