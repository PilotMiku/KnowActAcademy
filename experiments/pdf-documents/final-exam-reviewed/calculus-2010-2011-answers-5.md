五、解微分方程
1. 设 $y'=p$，方程化为 $p'-\dfrac1xp=2x^2$。这是一阶线性方程，有 $p=x\left(\displaystyle\int 2x\,\mathrm dx+C_1\right)=x(x^2+C_1)$。
由 $y'(1)=2$ 得 $C_1=1$，即 $y'=x^3+x$，所以 $y=\dfrac{x^4}4+\dfrac{x^2}2+C_2$。
由 $y(1)=1$ 得 $C_2=\dfrac14$，即所求特解为 $y=\dfrac{x^4}4+\dfrac{x^2}2+\dfrac14$。
2. 由 $r^2-3r+2=0$ 得特征根 $r_1=1,r_2=2$，故齐次方程的通解是 $y_h=C_1e^x+C_2e^{2x}$。
设非齐次方程的特解为 $y_p=A\cos x+B\sin x$，代入原方程得 $(A-3B)\cos x+(3A+B)\sin x=\sin x$，解得 $A=\dfrac3{10},B=\dfrac1{10}$。
故所求通解为 $y=C_1e^x+C_2e^{2x}+\dfrac3{10}\cos x+\dfrac1{10}\sin x$。
六、设球心到底面的垂线长为 $x$，则圆锥体的高为 $1+x$，半径为 $\sqrt{1-x^2}$。
$V=\dfrac\pi3(1-x)(1+x)^2$（$0<x<1$），$V'=\dfrac\pi3(1+x)(1-3x)$。
令 $V'=0$，得 $x=\dfrac13$，$x=-1$（舍去）。由于在 $(0,1)$ 内只有一个驻点且所求的最大值存在，故最大值为 $V_{\max}=V\left(\dfrac13\right)=\dfrac{32\pi}{81}$，此时圆锥体的高为 $\dfrac43$。
七、设 $F(x)=e^{1-x^2}f(x)$，则 $F(1)=f(1)$。由积分中值定理，在 $\left[0,\dfrac12\right]$ 上至少有一点 $\eta$，使
$\displaystyle 2\int_0^{1/2}e^{1-x^2}f(x)\,\mathrm dx=e^{1-\eta^2}f(\eta)=F(\eta)$。
即 $F(1)=F(\eta)$。在 $[\eta,1]$ 上应用罗尔定理，存在 $\xi\in(\eta,1)\subset(0,1)$，使 $F'(\xi)=e^{1-\xi^2}[f'(\xi)-2\xi f(\xi)]=0$。整理后即得 $f'(\xi)=2\xi f(\xi)$。
