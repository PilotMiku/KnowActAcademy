一、单项选择题
1. A。$f(0-)=2-1=1$，$f(0+)=0+1=1$，左右极限相等，所以 $x=0$ 是 $f(x)$ 的可去间断点。
2. B。$\displaystyle\lim_{n\to\infty}\frac{\ln[f(1)f(2)\cdots f(n)]}{n^2}=\lim_{n\to\infty}\sum_{k=1}^n\frac1n\ln 2^{k/n}=\int_0^1\ln 2^x\,\mathrm dx=\frac{\ln2}2$。
3. C。$\displaystyle f(x)=\int_{x-\pi}^{x+\pi}e^{\sin t}\cos t\,\mathrm dt=[e^{\sin t}]_0^{2\pi}=1-1=0$。
也可先求导，$f'(x)=e^{\sin(x+\pi)}\cos(x+\pi)-e^{\sin(x-\pi)}\cos(x-\pi)=0$，于是 $f(x)=f(\pi)=0$。
4. D。$y=C_1y_1+C_2y_2$ 为通解的充要条件是 $y_1,y_2$ 线性无关，即 $y_1'y_2-y_1y_2'\ne0$。
5. D。$f(b)(b-a)$ 是以 $b-a$ 为底、$f(b)$ 为高的矩形面积，$\displaystyle\int_a^b f(x)\,\mathrm dx$ 是曲边梯形面积，$(b-a)\dfrac{f(a)+f(b)}2$ 是以 $f(a),f(b)$ 为上、下底，$b-a$ 为高的梯形面积。
二、填空题
1. 在 $x=0$ 处连续，故 $a=f(0)=\displaystyle\lim_{x\to0}(1+x)^{1/x}=e$。
2. $f'(x)=\dfrac12-\cos x$，令 $f'(x)=0$，得驻点 $x=\dfrac\pi3$。$f''\left(\dfrac\pi3\right)=\dfrac{\sqrt3}2>0$，故极小值为 $f\left(\dfrac\pi3\right)=\dfrac\pi6$。
3. $f(x)$ 是可导的偶函数，$f(-x)=f(x)$，因此 $1=\displaystyle\lim_{x\to0}\frac{f(x-3)-f(-3)}{2x}=\dfrac12f'(-3)$，即 $f'(-3)=2$。
