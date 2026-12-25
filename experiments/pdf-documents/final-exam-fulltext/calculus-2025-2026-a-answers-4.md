（2）两个变上限积分的隐式求导
原题 设函数 $y=y(x)$ 由方程 $\int_0^y e^{t^2}dt+\int_1^{x^2}\frac{\sin t}{t}dt=1$ 确定，求 $\frac{dy}{dx}$
解题思路 两个积分的上限都随 $x$ 变化。把上限代入被积函数后，还要乘以上限的导数。
参考解答 记 $g(t)=\sin t/t$（$t\ne0$），按极限定义 $g(0)=1$。由变上限积分求导公式，
$\displaystyle\frac{d}{dx}\int_0^y e^{t^2}dt=e^{y^2}y',\qquad \frac{d}{dx}\int_1^{x^2}g(t)dt=2xg(x^2).$
等式右端为常数，故 $e^{y^2}y'+2xg(x^2)=0$。解出 $y'$，再代回 $g$ 的表达式。
答案 $\displaystyle\frac{dy}{dx}=-2xe^{-y^2}g(x^2)=\begin{cases}-\dfrac{2\sin(x^2)}{xe^{y^2}}, & x\ne0,\\ 0, & x=0.\end{cases}$
零点处理 在约分前代入 $x=0$，得 $e^{y(0)^2}y'(0)=0$。因指数函数恒正，故 $y'(0)=0$。
（3）参数方程的二阶导数
原题 设参数方程 $\begin{cases}x=\frac13\cos^3t,\\ y=\frac13\sin^3t,\end{cases}$（$t$ 为参数），求 $\left.\dfrac{d^2y}{dx^2}\right|_{t=\frac{\pi}{4}}$
解题思路 二阶导数是斜率对 $x$ 的变化率。先将斜率对 $t$ 求导，再除以 $x'(t)$。
参考解答 对参数方程的两式分别求导，得
$x'(t)=-\cos^2t\sin t,\qquad y'(t)=\sin^2t\cos t.$
在 $t=\pi/4$ 附近，$x'(t)\ne0$，所以
$\displaystyle\frac{dy}{dx}=\frac{y'(t)}{x'(t)}=-\tan t.$
由链式法则，$\frac{d}{dt}\left(\frac{dy}{dx}\right)=\frac{d^2y}{dx^2}x'(t)$，因此
$\displaystyle\frac{d^2y}{dx^2}=\frac{(-\tan t)'}{x'(t)}=\frac{-\sec^2t}{-\cos^2t\sin t}=\frac{1}{\cos^4t\sin t}.$
答案 $\displaystyle\left.\frac{d^2y}{dx^2}\right|_{t=\pi/4}=\frac{1}{(1/4)(\sqrt2/2)}=4\sqrt2.$
验算 在 $t=\pi/4$ 处，$(-\tan t)'=-2$，$x'(t)=-\sqrt2/4$。两者相除，结果为正。
