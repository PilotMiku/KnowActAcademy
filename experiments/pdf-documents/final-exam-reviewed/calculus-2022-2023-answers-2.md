二、4. $\displaystyle\lim_{n\to\infty}\frac{\sqrt[3]n\ln(1+\frac2{n^2})}{1/\sqrt[3]{n^5}}=\lim_{n\to\infty}\frac{2/n^2}{1/n^2}=2$。
而级数 $\displaystyle\sum_{n=1}^\infty\frac1{\sqrt[3]{n^5}}$ 收敛，所以级数 $\displaystyle\sum_{n=1}^\infty\sqrt[3]n\ln\left(1+\frac2{n^2}\right)$ 收敛。
三、解答题（每题 6 分）
1. $\displaystyle\lim_{x\to0}\frac{\left(\frac{2+\cos x}3\right)^x-1}{x^3}=\lim_{x\to0}\frac{e^{x\ln\frac{2+\cos x}3}-1}{x^3}$
$\displaystyle=\lim_{x\to0}\frac{\ln\left(1+\frac{\cos x-1}3\right)}{x^2}=\lim_{x\to0}\frac{\cos x-1}{3x^2}=-\frac16.$
2. $\displaystyle\int_{-2}^3(|x|+x)e^{|x|}\,dx=2\int_0^2 xe^x\,dx+2\int_2^3 xe^x\,dx=\left.2(x-1)e^x\right|_0^3=4e^3+2$。
3. 已知 $f(x)=1$ 时，$x=4$，即 $f(4)=1$。方程两边求导得 $g(f(x))f'(x)=\dfrac12x^{\frac12}$，故 $f'(x)=\dfrac1{2\sqrt x}$。
$f(x)=\sqrt x+C$，代入条件得 $C=-1$，即 $f(x)=\sqrt x-1$。
四、（7 分）设 $f(x)=x^3-3ax+2b$，显然 $f(x)$ 在 $(-\infty,+\infty)$ 上连续可导，且 $\displaystyle\lim_{x\to-\infty}f(x)=-\infty$，$\displaystyle\lim_{x\to+\infty}f(x)=+\infty$。
由 $f'(x)=3x^2-3a$ 得驻点 $x=\pm\sqrt a$。$f''(x)=6x$，所以有极大值 $f(-\sqrt a)=2(b+a\sqrt a)>0$，极小值 $f(\sqrt a)=2(b-a\sqrt a)<0$。
故方程在区间 $(-\infty,-\sqrt a),(-\sqrt a,\sqrt a),(\sqrt a,+\infty)$ 各有一个实根，从而有三个实根。
