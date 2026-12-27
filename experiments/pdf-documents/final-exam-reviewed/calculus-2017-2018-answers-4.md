四、2. （续）当 $x=-3$ 时，由连续性可得 $\displaystyle s(-3)=\lim_{x\to-3^+}s(x)=\lim_{x\to-3^+}(\ln3-\ln(3-x))=\ln\frac12$，满足 $s(x)$ 在 $(-3,3)$ 处的表达式。故 $s(x)=\ln3-\ln(3-x)$，$x\in[-3,3)$。
五、由于 $\displaystyle\lim_{x\to0}\frac{\int_0^x tf(t)\,\mathrm dt}{x^2}=\lim_{x\to0}\frac{xf(x)}{2x}=\frac{f(0)}2=0$，故当 $a=0$ 时，$F(x)$ 在 $x=0$ 处连续。
当 $x\ne0$ 时，$\displaystyle F'(x)=\left(\frac{\int_0^x tf(t)\,\mathrm dt}{x^2}\right)'=\frac{x^2f(x)-2\int_0^x tf(t)\,\mathrm dt}{x^3}$。
$\displaystyle F'(0)=\lim_{x\to0}\frac{F(x)-F(0)}{x-0}=\lim_{x\to0}\frac{\int_0^x tf(t)\,\mathrm dt}{x^3}=\lim_{x\to0}\frac{xf(x)}{3x^2}=\lim_{x\to0}\frac{f(x)}{3x}=\frac{f'(0)}3$。
$\displaystyle\lim_{x\to0}F'(x)=\lim_{x\to0}\frac{f(x)}x-2\lim_{x\to0}\frac{\int_0^x tf(t)\,\mathrm dt}{x^3}=f'(0)-\frac23f'(0)=\frac{f'(0)}3=F'(0)$。
故 $F'(x)$ 在 $x=0$ 处连续。
六、曲线 $y=f(x)$ 与 $x=1,y=0$ 围成图形 $S$ 的面积为 2，即
$\displaystyle S=\int_0^1(y-0)\,\mathrm dx=\int_0^1(ax^2+bx)\,\mathrm dx=\left.\left(\frac13ax^3+\frac12bx^2\right)\right|_0^1=\frac13a+\frac12b=2$，
所以 $f(x)=ax^2+bx=ax^2+\left(4-\dfrac23a\right)x$，$x\in[0,1]$。因为函数 $f(x)$ 在闭区间 $[0,1]$ 上连续，在开区间 $(0,1)$ 内大于零，所以，图形 $S$ 绕 $x$ 轴旋转一周所得旋转体的体积为（续下页）
