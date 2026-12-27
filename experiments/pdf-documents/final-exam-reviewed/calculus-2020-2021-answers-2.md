二、计算题（每题 5 分，共 10 分）
1. 原式 $\displaystyle=\exp\left(\lim_{x\to0}\frac{\ln(e^x+3x)}{\ln(1+x)}\right)=\exp\left(\lim_{x\to0}\frac{e^x+3x-1}x\right)=\exp\left(\lim_{x\to0}(e^x+3)\right)=e^4$。
2. $\ln y=x\ln x$，$\dfrac{y'}y=1+\ln x$，故 $y'=x^x(1+\ln x)$，$y''=x^{x-1}+x^x(1+\ln x)^2$，则 $y''(1)=2$。
三、（每题 6 分，共 18 分）
1. 令 $x=\sin t$，$t\in[0,\pi/2]$，再令 $y=\cos t$，则
$\int_0^{\pi/2}\sin^3 t\,dt=\int_0^{\pi/2}(1-\cos^2 t)\,d(-\cos t)=\int_0^1(1-y^2)\,dy=\left.\left(y-\frac{y^3}3\right)\right|_0^1=\frac23.$
2. $\displaystyle\lim_{n\to\infty}\frac{a^{n+1}(n+1)!/(n+1)^{n+1}}{a^n n!/n^n}=a\lim_{n\to\infty}\left(1-\frac1{n+1}\right)^n=\frac ae$。
由比值判别法可知，若 $0<a<e$，则级数收敛。若 $a>e$，则级数发散。
若 $a=e$，则相邻两项之比为 $\dfrac{e}{(1+1/n)^n}>1$，级数通项单调递增，又首项为 $e>0$，故通项的极限不为 $0$，级数发散。
综上所述，若 $0<a<e$，则级数收敛。若 $a\ge e$，则级数发散。
3. 等价于证明当 $x>0$ 时，$e^x-1>(1+x)\ln(1+x)$。
令 $f(x)=e^x-1-(1+x)\ln(1+x)$，则 $f'(x)=e^x-1-\ln(1+x)>x-\ln(1+x)>0$。
