三、椭球体可以看成是由上半椭圆 $y=\dfrac ba\sqrt{a^2-x^2}$（$-a\le x\le a$）与 $x$ 轴所围平面图形绕 $x$ 轴旋转一周所得的立体。
取 $x$ 为积分变量，过 $[-a,a]$ 上任一点 $x$ 作垂直于 $x$ 轴的平面，截旋转体所得的截面面积为 $A(x)=\pi y^2(x)$。于是
$\displaystyle V=\int_{-a}^a A(x)\,\mathrm dx=2\int_0^a\pi y^2\,\mathrm dx=2\pi\frac{b^2}{a^2}\int_0^a(a^2-x^2)\,\mathrm dx$
$=2\pi\dfrac{b^2}{a^2}\left[a^2x-\dfrac13x^3\right]_0^a=\dfrac43\pi ab^2$。
四、$\displaystyle f'(0)=\lim_{x\to0}\frac{e^{-1/x^2}-0}x=\lim_{t\to\infty}\frac{t}{e^{t^2}}=0$。
$x\ne0$ 时，$f'(x)=2x^{-3}e^{-1/x^2}$。
$\displaystyle f''(0)=\lim_{x\to0}\frac{f'(x)-f'(0)}x=\lim_{x\to0}\frac{2x^{-4}}{e^{1/x^2}}=0$。
可以猜测 $f^{(n)}(0)=0$。（原答案把零点处的导数写成了 $f^{(n)}(x)$，此处按题意标明求值点。）
五、设时刻 $t$ 物体 $B$ 位于 $P(x,y)$ 处，$y=y(x)$ 为轨迹方程，则 $A$ 的位置在 $Q(0,vt+1)$，过 $P(x,y)$ 的切线方程为 $Y-y=y'(X-x)$。
将 $Q$ 点坐标代入，得 $vt+1-y=y'(0-x)$，即 $vt=y-1-xy'$。
又 $\displaystyle 2vt=\int_{-1}^x\sqrt{1+(y')^2}\,\mathrm dx$，代入上式，两边再求导，得所求的方程
$\begin{cases}2xy''+\sqrt{1+(y')^2}=0\\y(-1)=0\\y'(-1)=1\end{cases}$。
六、原答案用 $\ln x$ 的积分估计奇数乘积。原式中积分前的系数有误，按相同方法整理如下。
记 $S=\ln[1\times3\times5\times\cdots\times(2n-1)]=\ln1+\ln3+\cdots+\ln(2n-1)$。
由 $\ln x$ 单调递增，有 $\displaystyle\int_1^{2n-1}\ln x\,\mathrm dx\le2S\le\int_3^{2n+1}\ln x\,\mathrm dx$。
左端为 $(2n-1)[\ln(2n-1)-1]+1>(2n-1)\ln\dfrac{2n-1}e$。
右端为 $(2n+1)[\ln(2n+1)-1]-3[\ln3-1]<(2n+1)\ln\dfrac{2n+1}e$。
因此 $\dfrac{2n-1}2\ln\dfrac{2n-1}e<S<\dfrac{2n+1}2\ln\dfrac{2n+1}e$，取指数即得所证不等式。
七、反证法。设存在一点 $x_0$，$f(x_0)<0$。
