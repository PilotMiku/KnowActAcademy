五、（1）由题可知 $y_0=\dfrac1{x_0}$，$ax_0(b-x_0)=y_0$，$-\dfrac1{x_0^2}=ab-2ax_0$。
解得 $\sqrt[3]a\,b=\dfrac3{\sqrt[3]4}$，$\displaystyle A=\int_0^b(abx-ax^2)\,dx=\frac{ab^3}6=\frac98$。
（2）当 $b=1$ 时，$a=\dfrac{27}4$，最高点纵坐标为 $\dfrac{27}{16}$。原答案写作
$V=\int_0^{27/16}\pi\left(2\sqrt{27^2-16\times27y}\right)^2\,dy=\frac{19683\pi}{8}.$
校注：绕 $y$ 轴旋转应计算圆环面积。用柱壳法也可得 $\displaystyle V=2\pi\int_0^1 x\cdot\frac{27}4x(1-x)\,dx=\frac{9\pi}8$。
六、$f(x)=(x-1-1)e^{-(x-1)-1}=e^{-1}[(x-1)e^{-(x-1)}-e^{-(x-1)}]$。
利用已有的展开公式，得
$f(x)=\frac1e\left[-1+\sum_{n=0}^\infty\frac{(-1)^n(n+2)}{(n+1)!}(x-1)^{n+1}\right],\quad-\infty<x<+\infty.$
校注：原答案写作 $f^{(100)}(1)=-101$，漏乘了前面的 $1/e$，应为 $-101/e$。
七、取 $g(x)=x^3$，则 $f(x),g(x)$ 在 $[a,b]$ 上连续，在 $(a,b)$ 内可导。由柯西中值定理存在 $\eta\in(a,b)$，使得
$3\eta^2[f(b)-f(a)]=(b^3-a^3)f'(\eta).$
对 $f$ 应用拉格朗日中值定理，得 $f(b)-f(a)=(b-a)f'(\xi)$，从而 $3\eta^2f'(\xi)=(a^2+ab+b^2)f'(\eta)$。
校注：原解额外假定 $0<a$。使用上面的乘积形式无须除以 $3\eta^2$。
