五、（9 分）
$f'(x)=-\dfrac1{1-x}=-\displaystyle\sum_{n=0}^\infty x^n$，故 $f(x)=-\displaystyle\sum_{n=0}^\infty\dfrac{x^{n+1}}{n+1}=-\displaystyle\sum_{n=1}^\infty\dfrac{x^n}n$。
$I=-\displaystyle\int_0^1\displaystyle\sum_{n=1}^\infty\dfrac{x^{n-1}}n\,\mathrm dx=-\displaystyle\sum_{n=1}^\infty\left.\dfrac{x^n}{n^2}\right|_0^1=-\displaystyle\sum_{n=1}^\infty\dfrac1{n^2}=-\dfrac{\pi^2}6$。
六、证明题（每小题 5 分，共 10 分）
1. 证明　由积分中值定理，存在 $a\in(-1,0)$ 使 $af(a)=\displaystyle\int_{-1}^0xf(x)\,\mathrm dx>0$，故 $f(a)<0$；存在 $b\in(0,1)$ 使 $\sin b\,f(b)=\displaystyle\int_0^1\sin x\,f(x)\,\mathrm dx>0$，故 $f(b)>0$。
因为 $f(a)f(b)<0$，存在 $\eta\in(a,b)$ 使 $f(\eta)=0$。又 $f(2)=0$，由罗尔定理，存在 $\xi\in(\eta,2)\subseteq(-1,2)$ 使 $f'(\xi)=0$。
2. 证明　分部积分得 $\displaystyle\int_0^{+\infty}\dfrac{\sin^2x}{x^2}\,\mathrm dx=-\left.\dfrac{\sin^2x}x\right|_0^{+\infty}+\displaystyle\int_0^{+\infty}\dfrac{2\sin x\cos x}x\,\mathrm dx$
$=\displaystyle\int_0^{+\infty}\dfrac{\sin2x}{2x}\,\mathrm d(2x)=\dfrac{\pi}2$。
