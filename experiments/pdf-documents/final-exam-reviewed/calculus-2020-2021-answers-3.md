三、3.（续）故 $f(x)$ 单调递增，$f(x)>f(0)=0$，即 $e^x-1>(1+x)\ln(1+x)$，不等式得证。
四、（每题 7 分，共 21 分）
1. 设长方形在第一象限的顶点坐标为 $(x,y)$，则长方形面积为 $S=4xy$。问题转化为在条件 $\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$ 下，求 $xy$ 的最大值。
构造拉格朗日函数 $L(x,y,\lambda)=xy+\lambda\left(\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}-1\right)$，则由
$\begin{cases}L_x=y+\lambda\dfrac{2x}{a^2}=0,\\L_y=x+\lambda\dfrac{2y}{b^2}=0,\\L_\lambda=\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}-1=0\end{cases}\Rightarrow\begin{cases}x=\dfrac{a}{\sqrt2},\\y=\dfrac{b}{\sqrt2}.\end{cases}$
此时长方形面积最大，最大值为 $2ab$。
2. 令 $t=x-1$，则 $dt=dx$，
$\int_0^2f(x-1)\,dx=\int_{-1}^1f(t)\,dt=\int_{-1}^0\frac{dt}{1+e^t}+\int_0^1\frac{dt}{1+t}=\ln(1+e).$
3. 作变量替换，用 $-x$ 替换 $x$，有
$\int_{-\pi/2}^{\pi/2}\frac{\sin^2x}{1+e^{-x}}\,dx=\int_{-\pi/2}^{\pi/2}\frac{\sin^2x}{1+e^x}\,dx.$
两式相加得 $\displaystyle 2\int_{-\pi/2}^{\pi/2}\frac{\sin^2x}{1+e^{-x}}\,dx=\int_{-\pi/2}^{\pi/2}\sin^2x\,dx$。
故原式 $\displaystyle=\int_{-\pi/2}^{\pi/2}\sin^2x\,dx=\int_0^{\pi/2}(1-\cos2x)\,dx=\frac\pi2$。
五、（8 分）由题可得 $f'(x)=\dfrac ax+2bx+1$，$f'(1)=a+2b+1=0$，$f'(2)=\dfrac a2+4b+1=0$。
解得 $a=-\dfrac23,b=-\dfrac16$，$f''(x)=-\dfrac a{x^2}+2b=\dfrac2{3x^2}-\dfrac13$。令 $f''(x)=0$ 得 $x=\sqrt2$（$x>0$，舍去 $-\sqrt2$）。
