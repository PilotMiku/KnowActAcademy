八、积分方程（续）
$a=\left.2\arctan\left(\sin\frac x2\right)\right|_0^\pi+\left.2a\sin\frac x2\right|_0^\pi=2\arctan1+2a.$
由此 $a=-2\arctan1=-\dfrac\pi2$，最后回代得 $f(x)=\dfrac1{1+\sin^2\frac x2}-\dfrac\pi2$。
九、广义积分（5 分）
$I=\int_0^{+\infty}\frac{x}{1+e^x}\,dx=\lim_{b\to+\infty}\int_0^b\frac{xe^{-x}}{1+e^{-x}}\,dx.$
代入 $d(e^{-x})=-e^{-x}\,dx$，分部积分得
$I=\lim_{b\to+\infty}\left[-x\ln(1+e^{-x})\big|_0^b+\int_0^b\ln(1+e^{-x})\,dx\right]=\int_0^{+\infty}\ln(1+e^{-x})\,dx.$
设 $t=e^{-x}$，则 $\displaystyle dx=-\frac{dt}t$，$\displaystyle\ln(1+t)=\sum_{n=1}^\infty\frac{(-1)^{n+1}t^n}n$。
