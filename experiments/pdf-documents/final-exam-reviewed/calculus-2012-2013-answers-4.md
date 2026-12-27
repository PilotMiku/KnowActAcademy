八、（8 分）证明
（1）由 $S_1=S_2$ 得所需等式 $x_0f(x_0)=\displaystyle\int_{x_0}^1f(x)\,\mathrm dx$。
设 $F(x)=x\displaystyle\int_x^1f(t)\,\mathrm dt$，则 $F(x)$ 在 $[0,1]$ 上连续，在 $(0,1)$ 上可导，$F(0)=0=F(1)$。
由罗尔定理，存在 $x_0\in(0,1)$ 使 $F'(x_0)=0$，即 $F'(x_0)=\displaystyle\int_{x_0}^1f(x)\,\mathrm dx-x_0f(x_0)=0$，得证。
（2）设 $g(x)=\displaystyle\int_x^1f(t)\,\mathrm dt-xf(x)$，则 $g'(x)=-2f(x)-xf'(x)$。
而 $f'(x)>-\dfrac{2f(x)}x$，故 $2f(x)+xf'(x)>0$，所以 $g'(x)<0$。
$g(x)$ 单调减少，从而满足 $x_0f(x_0)=\displaystyle\int_{x_0}^1f(x)\,\mathrm dx$ 的 $x_0$ 是唯一的。
