二、填空题（续）
3. 另解。由 $f(-x)=f(x)$ 得 $-f'(-x)=f'(x)$，即 $f'(x)$ 为奇函数。而 $f'(3)=-2$，故 $f'(-3)=2$。
4. 对 $\displaystyle\int_0^x f(t)\,\mathrm dt=\frac12x^4$ 两端求导得 $f(x)=2x^3$，令 $x=1$ 得 $f(1)=2$。
5. 令 $F(x)=f(x)-f(-x)$，则 $F(-x)=-F(x)$。由奇偶性得 $\displaystyle\int_{-\pi/2}^{\pi/2}[f(x)-f(-x)]\sin^2x\,\mathrm dx=0$。
6. 解一阶线性方程得 $y=\cos x\left[-2\displaystyle\int\frac{2\cos^2x-1}{\cos x}\,\mathrm dx+C\right]$。
代入 $f(0)=0$ 得 $C=0$，故 $f(x)=-4\cos x\sin x+2\cos x\ln|\sec x+\tan x|$，$\displaystyle\lim_{x\to0}\frac{f(x)}x=-2$。
三、计算题
1. $\dfrac{\mathrm dy}{\mathrm dx}=\dfrac12\sqrt{a^2-x^2}-\dfrac{x^2}{2\sqrt{a^2-x^2}}+\dfrac{a^2}{2\sqrt{a^2-x^2}}=\sqrt{a^2-x^2}$。
2. 令 $t=\dfrac1x$，则
$\displaystyle\lim_{x\to\infty}\left(x^2-x^3\sin\frac1x\right)=\lim_{t\to0}\frac{t-\sin t}{t^3}=\lim_{t\to0}\frac{1-\cos t}{3t^2}=\frac16$。（原答案将换元前的 $x\to\infty$ 误印为 $x\to0$。）
3. 解法一。分部积分得 $\displaystyle\int(\arcsin x)^2\,\mathrm dx=x(\arcsin x)^2+2\int\arcsin x\,\mathrm d\sqrt{1-x^2}$
$=x(\arcsin x)^2+2\sqrt{1-x^2}\arcsin x-2x+C$。
解法二。设 $t=\arcsin x$，$x=\sin t$，则 $\displaystyle\int(\arcsin x)^2\,\mathrm dx=\int t^2\cos t\,\mathrm dt$。
