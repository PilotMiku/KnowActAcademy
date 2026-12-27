二、求极限
原极限 $=\displaystyle\lim_{n\to\infty}2^{\frac13+\frac{2}{3^2}+\cdots+\frac n{3^n}}=2^{\lim_{n\to\infty}(\frac34-(\frac n2+\frac34)\frac1{3^n})}=2^{3/4}$。
三、
$V_1=\displaystyle\int_0^{\pi/2}\pi y^2\,\mathrm dx=\pi A^2\displaystyle\int_0^{\pi/2}\sin^2 x\,\mathrm dx=\left(\dfrac{\pi A}2\right)^2$，
$V_2=\displaystyle\int_0^{\pi/2}2\pi xy\,\mathrm dx=-2\pi A\displaystyle\int_0^{\pi/2}x\,\mathrm d\cos x=2\pi A$。由 $V_1=V_2$，得 $A=\dfrac8{\pi}$。
四、
由已知取对数，得 $\displaystyle\lim_{x\to0}\dfrac{\ln(1+x+f(x)/x)}x=3$，所以 $\displaystyle\lim_{x\to0}(x+f(x)/x)=0$，即 $\displaystyle\lim_{x\to0}\dfrac{f(x)}x=0$。
由连续性及导数定义，$f(0)=0$，$f'(0)=0$。又 $\displaystyle\lim_{x\to0}(1+\dfrac{f(x)}{x^2})=3$，故 $\displaystyle\lim_{x\to0}\dfrac{f(x)}{x^2}=2$。由二阶泰勒展开得 $f''(0)=4$。
五、
设下水点在 $A$ 点以南 2 千米、以东 $x$ 千米处，则所需时间为 $t=\dfrac{\sqrt{4+x^2}}{18}+\dfrac{\sqrt{9+(7-x)^2}}6$。
原答案列出方程 $8x^4-112x^3+347x^2-504x+1764=0$，给出 $x=\dfrac{1720}{413}\approx4.16$。
校注：原答案求导后的方程有误。由 $t'(x)=\dfrac{x}{18\sqrt{4+x^2}}-\dfrac{7-x}{6\sqrt{9+(7-x)^2}}$ 可得 $t'(6)=0$，且 $t''(x)>0$。应在 $A$ 点以南 2 千米、以东 6 千米处下水。
六、
1. 证明　令 $g(x)=f(x)-\arctan x$，则 $g'(x)=f'(x)-\dfrac1{1+x^2}$。因为 $g(0)=g(1)=0$，由罗尔定理，存在 $\xi\in(0,1)$，使 $g'(\xi)=0$，即 $(1+\xi^2)f'(\xi)=1$，故原方程在 $(0,1)$ 内至少有一个实根。
2. 证明　由 $\displaystyle\lim_{x\to0}\dfrac{f(x)}x=a>0$ 知 $f(0)=0$，$f'(0)=a>0$。因导数连续，$f$ 在 0 的某邻域内递增，故 $f(1/n)$ 最终单调递减趋于 0，由莱布尼茨判别法知 $\displaystyle\sum_{n=1}^\infty(-1)^n f(1/n)$ 收敛。
又 $\displaystyle\lim_{n\to\infty}\dfrac{f(1/n)}{1/n}=a>0$，所以 $\displaystyle\sum_{n=1}^\infty f(1/n)$ 发散，故原级数条件收敛。
