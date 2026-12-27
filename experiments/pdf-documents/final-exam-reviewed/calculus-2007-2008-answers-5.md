六、由于图形关于极轴对称，故所求面积是极轴上方图形面积的二倍。解 $a(1+\cos\theta)=3a\cos\theta$ 得 $\theta=\dfrac\pi3$。
$\displaystyle A=2\left[\frac12\int_0^{\pi/3}a^2(1+\cos\theta)^2\,\mathrm d\theta+\frac12\int_{\pi/3}^{\pi/2}9a^2\cos^2\theta\,\mathrm d\theta\right]$
$\displaystyle=a^2\left\{\left[\frac32\theta+2\sin\theta+\frac14\sin2\theta\right]_0^{\pi/3}+\frac92\left[\theta+\frac12\sin2\theta\right]_{\pi/3}^{\pi/2}\right\}=\frac54\pi a^2$。
七、1. 所给等式变形为 $\displaystyle(x+1)f'(x)+(x+1)f(x)-\int_0^x f(t)\,\mathrm dt=0$。
两端对 $x$ 求导得 $(x+1)f''(x)=-(x+2)f'(x)$。令 $u=f'(x)$，则 $\dfrac{\mathrm du}{\mathrm dx}=-\dfrac{x+2}{x+1}u$，解得 $u=\dfrac{Ce^{-x}}{1+x}$。
由 $f(0)=1$ 及 $f(0)+f'(0)=0$ 知 $f'(0)=-1$，从而 $C=-1$，因此 $f'(x)=-\dfrac{e^{-x}}{1+x}$。
2. 设 $\varphi(x)=f(x)-e^{-x}$，则 $\varphi(0)=0$，$\varphi'(x)=f'(x)+e^{-x}=\dfrac{xe^{-x}}{1+x}$。当 $x\ge0$ 时 $\varphi'(x)\ge0$，故 $\varphi(x)\ge\varphi(0)=0$，即 $f(x)\ge e^{-x}$。
八、记 $m=\dfrac{a+b}2$，$f(x)$ 在 $m$ 处的一阶泰勒公式为
$f(x)=f(m)+f'(m)(x-m)+\dfrac12f''(\xi)(x-m)^2$，$\xi$ 在 $x$ 与 $m$ 之间。
因 $f''(x)>0$，所以 $f(x)\ge f(m)+f'(m)(x-m)$。两边在 $[a,b]$ 上积分得
$\displaystyle\int_a^b f(x)\,\mathrm dx\ge\int_a^b[f(m)+f'(m)(x-m)]\,\mathrm dx=(b-a)f\left(\frac{a+b}2\right)$。
