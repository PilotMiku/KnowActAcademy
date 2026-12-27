三、3. 利用公式 $\displaystyle\int_{-a}^a f(x)\,\mathrm dx=\int_0^a[f(x)+f(-x)]\,\mathrm dx$ 可得
$\displaystyle\int_{-\pi/2}^{\pi/2}\frac{\sin^2x}{1+e^{-x}}\,\mathrm dx=\int_0^{\pi/2}\left(\frac{\sin^2x}{1+e^{-x}}+\frac{\sin^2x}{1+e^x}\right)\mathrm dx$
$\displaystyle =\int_0^{\pi/2}\sin^2x\,\mathrm dx=\int_0^{\pi/2}\frac{1-\cos2x}2\,\mathrm dx=\left.\left(\frac12x-\frac14\sin2x\right)\right|_0^{\pi/2}=\frac\pi4$。
四、求解下列各题
1. 因为 $\displaystyle\lim_{x\to0}\frac{(a+bx^2)\cos x-1}{x^4}=c\ne0$，所以 $\displaystyle\lim_{x\to0}[(a+bx^2)\cos x-1]=0$，即 $a-1=0$，得 $a=1$。
$\displaystyle\lim_{x\to0}\frac{(a+bx^2)\cos x-1}{x^4}=\lim_{x\to0}\frac{(1+bx^2)[1-\frac{x^2}2+\frac1{24}x^4+o(x^4)]-1}{x^4}$
$\displaystyle =\lim_{x\to0}\frac{(\frac1{24}-\frac b2)x^4+(b-\frac12)x^2+o(x^4)}{x^4}=c\ne0$，
于是有 $b-\dfrac12=0$，即 $b=\dfrac12$，故 $c=-\dfrac5{24}$。
2. 设 $a_n=\dfrac1{n3^n}$，则 $\displaystyle\rho=\lim_{n\to\infty}\left|\frac{a_{n+1}}{a_n}\right|=\lim_{n\to\infty}\frac{n\cdot3^n}{(n+1)\cdot3^{n+1}}=\frac13$，所以收敛半径 $R=3$。
当 $x=3$ 时，级数 $\displaystyle\sum_{n=1}^\infty\frac1n$ 发散；当 $x=-3$ 时，级数 $\displaystyle\sum_{n=1}^\infty\frac{(-1)^n}n$ 收敛，故收敛域为 $[-3,3)$。
设 $\displaystyle s(x)=\sum_{n=1}^\infty\frac{x^n}{n3^n}$，$x\in[-3,3)$，则
$\displaystyle s'(x)=\sum_{n=1}^\infty\frac{x^{n-1}}{3^n}=\frac13\sum_{n=1}^\infty\left(\frac x3\right)^{n-1}=\frac13\cdot\frac1{1-\frac x3}=\frac1{3-x}$，$x\in(-3,3)$。
因此，$\displaystyle s(x)=\int_0^x\frac1{3-t}\,\mathrm dt=-\left.\ln(3-t)\right|_0^x=\ln3-\ln(3-x)$，$x\in(-3,3)$。
