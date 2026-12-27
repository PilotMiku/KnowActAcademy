二、计算题（续）
3. $\displaystyle\lim_{x\to0}\frac{\cos x-e^{-x^2/2}}{x^4}=\lim_{x\to0}\frac{-x^4/12+o(x^4)}{x^4}=-\frac1{12}$。
4. 方程变形为 $\dfrac{\mathrm dy}{\mathrm dt}-ky=0$，其解为 $y=Ce^{kt}$，由 $\left.y\right|_{t=0}=y_0$ 得 $C=y_0$，故 $y=y_0e^{kt}$。（原答案混用了 $x$ 和 $t$，这里沿用题面的 $t$。）
5. $\displaystyle\int_{-a}^a f(x)\,\mathrm dx=\int_{-a}^0 f(x)\,\mathrm dx+\int_0^a f(x)\,\mathrm dx$。
令 $t=-x$，有 $\displaystyle\int_{-a}^0 f(x)\,\mathrm dx=\int_a^0 f(-t)(-\mathrm dt)=\int_0^a f(-x)\,\mathrm dx$。
则 $\displaystyle\int_{-a}^a f(x)\,\mathrm dx=\int_0^a[f(x)+f(-x)]\,\mathrm dx$。
$\displaystyle\int_{-\pi/4}^{\pi/4}\frac{\mathrm dx}{1+\sin x}=\int_0^{\pi/4}\left(\frac1{1+\sin x}+\frac1{1-\sin x}\right)\mathrm dx$
$\displaystyle=\int_0^{\pi/4}\frac2{\cos^2x}\,\mathrm dx=\left[2\tan x\right]_0^{\pi/4}=2$。
6. $f(x)$ 有任意阶导数，由五阶麦克劳林公式
$\sin x=x-\dfrac{x^3}{3!}+\dfrac{x^5}{5!}+o(x^5)$，
$\sin 2x=2x-\dfrac{(2x)^3}{3!}+\dfrac{(2x)^5}{5!}+o(x^5)$，
得 $f(x)=x-a\sin x-\dfrac b2\sin2x$
$=(1-a-b)x+\dfrac{a+4b}{3!}x^3+\dfrac{-a-16b}{5!}x^5+o(x^5)$。
要使 $f(x)$ 为当 $x\to0$ 时关于 $x$ 的 5 阶无穷小，就是要使极限 $\displaystyle\lim_{x\to0}\dfrac{f(x)}{x^5}$ 存在且不为 0。为此令 $\begin{cases}1-a-b=0\\a+4b=0\end{cases}$，解之得 $a=\dfrac43$，$b=-\dfrac13$。
7. 令 $f(x)=\sqrt[x]x=x^{1/x}$（$x>1$），则 $\ln f(x)=\dfrac1x\ln x$。
$\dfrac{f'(x)}{f(x)}=\dfrac{1-\ln x}{x^2}$，$f'(x)=x^{1/x-2}(1-\ln x)$。
令 $f'(x)=0$，得唯一驻点 $x=e$。当 $1<x<e$ 时 $f'(x)>0$，当 $x>e$ 时 $f'(x)<0$，所以 $x=e$ 为最大值点。
$2<e<3$，$\sqrt[3]3=9^{1/6}>8^{1/6}=\sqrt2$，因此所求最大项为 $\max\{\sqrt2,\sqrt[3]3\}=\sqrt[3]3$。
