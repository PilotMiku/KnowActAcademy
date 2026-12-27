三、3. 只考虑 $x=0$ 处。由连续性，
$\lim_{x\to0^-}(e^{ax}-1)=0,\qquad\lim_{x\to0^+}[b(1+\sin x)+a+2]=b+a+2.$
故 $a+b+2=0$。再由可导性，
$f'_-(0)=\lim_{x\to0^-}\frac{e^{ax}-1}{x}=a,\qquad f'_+(0)=\lim_{x\to0^+}\frac{b(1+\sin x)+a+2}{x}=b.$
所以 $a=b$，从而 $a=b=-1$。
四、（7 分）由对称性，星形线所围图形的面积为
$A=4\int_0^a y\,dx=12a^2\int_0^{\frac\pi2}(\sin^4 t-\sin^6 t)\,dt=\frac38\pi a^2.$
绕 $x$ 轴旋转所得体积为
$V_x=2\pi\int_0^a y^2\,dx=6\pi a^3\int_0^{\frac\pi2}(\sin^7 t-\sin^9 t)\,dt=\frac{32}{105}\pi a^3.$
五、（7 分）定义域为 $(-\infty,+\infty)$，$y'=\dfrac{2(1-x)(1+x)}{(1+x^2)^2}$，则极大值为 $1$，极小值为 $-1$。
原答案写作 $y''=\dfrac{-8x}{(1+x^2)^3}$，给出的拐点为 $(0,0)$。
校注：对上式求导应得 $y''=\dfrac{4x(x^2-3)}{(1+x^2)^3}$。除 $(0,0)$ 外，还有拐点 $\left(-\sqrt3,-\dfrac{\sqrt3}2\right)$ 和 $\left(\sqrt3,\dfrac{\sqrt3}2\right)$。
六、（7 分）将 $f(x)=\ln\dfrac{x}{1+x}$ 展开成 $x-1$ 的幂级数。先求导，
$f'(x)=\frac1x-\frac1{1+x}=\frac1{1+(x-1)}-\frac12\cdot\frac1{1+\frac{x-1}2}.$
