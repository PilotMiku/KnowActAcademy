二、2. 因为 $\displaystyle\lim_{x\to\infty}\left(\frac{x+c}{x-c}\right)^x=\exp\left(\lim_{x\to\infty}x\ln\left(\frac{2c}{x-c}+1\right)\right)=\exp\left(\lim_{x\to\infty}\frac{2cx}{x-c}\right)=e^{2c}$，
$\displaystyle\lim_{x\to\infty}[f(x)-f(x-1)]=\lim_{x\to\infty}f'(\xi)=e$，$\xi\in(x-1,x)$，故 $e^{2c}=e\Rightarrow c=\dfrac12$。
3. $\displaystyle\text{原式}=\int_0^{+\infty}\frac1{(x+2)(x+3)}\,\mathrm dx=\int_0^{+\infty}\left(\frac1{x+2}-\frac1{x+3}\right)\mathrm dx$
$\displaystyle =\left.\ln\left(\frac{x+2}{x+3}\right)\right|_0^{+\infty}=\ln3-\ln2$。
4. $\displaystyle\int_0^1[bx+a(1-x)]^t\,\mathrm dx=\int_a^b\frac{u^t}{b-a}\,\mathrm du=\frac{b^{t+1}-a^{t+1}}{(b-a)(t+1)}$。
$\displaystyle\lim_{t\to0}\left[\frac{b^{t+1}-a^{t+1}}{(b-a)(t+1)}\right]^{1/t}=\exp\left(\lim_{t\to0}\frac{b^{t+1}-a^{t+1}-(b-a)(t+1)}{(b-a)t(t+1)}\right)$，
$\displaystyle\lim_{t\to0}\frac{b^{t+1}-a^{t+1}-(b-a)(t+1)}{(b-a)t(t+1)}=\frac{b\ln b-a\ln a}{b-a}-1$。
故原极限 $=e^{-1}\left(\dfrac{b^b}{a^a}\right)^{1/(b-a)}$。
5. 由于 $g(x)$ 为单调递增函数，所以 $f(x)=g(x^p+(1-x)^p)$ 与 $h(x)=x^p+(1-x)^p$ 有相同的最值点。由 $h'(x)=px^{p-1}-p(1-x)^{p-1}=0\Rightarrow x=\dfrac12$。
比较 $h(0),h(1),h(\frac12)$ 可得最大值点为 $x=0,x=1$，最小值点为 $x=\dfrac12$，故 $f(x)$ 的最大值为 $f(0)=f(1)=2$，最小值为 $f(\frac12)=\dfrac1{2^{p-1}}$。
三、以正方形中心为原点，平行一条边的直线为 $x$ 轴建立坐标系。由对称性可知，$D=8D_1$，其中 $D_1$ 为第一象限内位于 $y=x$ 下方的部分。
区域 $D$ 的边界在 $D_1$ 中的部分的方程为 $\sqrt{x^2+y^2}=2-x$，即 $y^2=4-4x$。$y=x$ 与边界的交点为 $(2\sqrt2-2,2\sqrt2-2)$，所以
$\displaystyle D_1=\int_0^{2\sqrt2-2}\left(\frac{4-y^2}4-y\right)\mathrm dy=\frac{2(4\sqrt2-5)}3\Rightarrow D=8D_1=\frac{16(4\sqrt2-5)}3$。
