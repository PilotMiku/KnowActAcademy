三、解答题（续）
1. 原极限 $=\displaystyle\frac12\left(\lim_{x\to0}\frac{1-\cos x}{x^2}+\lim_{x\to0}\frac{\sin x}x\right)=\frac34$。
2. $f'_+(0)=\displaystyle\lim_{x\to0^+}\frac{\sin x-\sin0}{x}=1$，$f'_-(0)=\displaystyle\lim_{x\to0^-}\frac{\ln(1-x)-\sin0}x=-1$。
左右导数不相等，故 $f'(0)$ 不存在。其余各点 $f'(x)=\begin{cases}\dfrac1{x-1},&x<0\\\cos x,&x>0\end{cases}$。（原答案前两行把区间写反，此处与题面及答案末式一致。）
3. $\dfrac{\mathrm dy}{\mathrm dx}=\dfrac{1-1/(1+t^2)}{2t/(1+t^2)}=\dfrac t2$，
$\dfrac{\mathrm d^2y}{\mathrm dx^2}=\dfrac{t^2+1}{4t}$，所以 $\left.\dfrac{\mathrm d^2y}{\mathrm dx^2}\right|_{t=1}=\dfrac12$。
4. $f'(x)=(x-1)(x-2)^2$，$f''(x)=(3x-4)(x-2)$。令 $f''(x)=0$，得 $x_1=\dfrac43,x_2=2$。
当 $x<\dfrac43$ 或 $x>2$ 时，$f''(x)>0$，曲线为凹弧。当 $\dfrac43<x<2$ 时，$f''(x)<0$，曲线为凸弧。
由 $\displaystyle f(x)=\int_0^x(t-1)(t-2)^2\,\mathrm dt=\frac{x^4}4-\frac53x^3+4x^2-4x$，得拐点 $\left(\dfrac43,-\dfrac{112}{81}\right)$ 和 $\left(2,-\dfrac43\right)$。（原答案将第一个纵坐标印为 $-\dfrac{121}{81}$。）
四、求积分
1. $\displaystyle\int x^2\cos x\,\mathrm dx=x^2\sin x-\int2x\sin x\,\mathrm dx=x^2\sin x+2x\cos x-2\sin x+C$。
2. 令 $x=\sin t$，则 $\displaystyle\int_0^1x^4\sqrt{1-x^2}\,\mathrm dx=\int_0^{\pi/2}(\sin^4t-\sin^6t)\,\mathrm dt$
$=\dfrac34\cdot\dfrac12\cdot\dfrac\pi2-\dfrac56\cdot\dfrac34\cdot\dfrac12\cdot\dfrac\pi2=\dfrac\pi{32}$。
