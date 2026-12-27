八、（续）即 $\displaystyle\int_0^1f(x^{2/3})\,dx<f\left(\frac35\right)$，得证。
九、（4 分）令 $\displaystyle F(y)=\int_0^y f(x)\,dx$，$G(y)=\dfrac{y^2}2$。则 $F,G$ 满足柯西中值定理的条件，存在 $\xi\in(0,a)$ 使得
$\frac{F(a)-F(0)}{G(a)-G(0)}=\frac{\int_0^a f(x)\,dx}{a^2/2}=\frac{F'(\xi)}{G'(\xi)}=\frac{f(\xi)}\xi.$
故 $\displaystyle\xi\cdot\int_0^a f(x)\,dx=\frac{a^2}2 f(\xi)$。
校注：原答案将区间误写为 $(a,b)$，分母中的 $G(a)$ 误写为 $G(y)$。
十、（4 分）记 $\displaystyle I_n=\int_0^\pi\ln(1+x^2)\cos nx\,dx$，由分部积分公式有
$I_n=\left.\ln(1+x^2)\frac{\sin nx}n\right|_0^\pi-\int_0^\pi\frac{\sin nx}n\frac{2x}{1+x^2}\,dx=-\frac2n\int_0^\pi\frac{x\sin nx}{1+x^2}\,dx.$
原解将求和与积分交换顺序，利用 $x$ 的傅里叶展开 $\displaystyle x=\sum_{n=1}^\infty(-1)^{n+1}\frac2n\sin nx$（$0<x<\pi$），得
$\sum_{n=1}^\infty(-1)^n I_n=\int_0^\pi\frac{x}{1+x^2}\left[\sum_{n=1}^\infty(-1)^{n+1}\frac2n\sin nx\right]dx$
$=\int_0^\pi\frac{x^2}{1+x^2}\,dx=\int_0^\pi\left(1-\frac1{1+x^2}\right)dx=\pi-\arctan\pi.$
校注：原答案用有界性和 Abel 定理断言闭区间上一致收敛，依据不足。可用傅里叶部分和在 $L^2(0,\pi)$ 中的收敛性与柯西不等式说明积分可取极限。
