四、解答题（续）
2. 解法二（续）。$\displaystyle A=4ab\int_0^{\pi/2}\sin^2 t\,\mathrm dt=\pi ab$。
$\displaystyle V=2\pi\int_0^b2y\cdot\frac ab\sqrt{b^2-y^2}\,\mathrm dy=\frac{4\pi}3ab^2$。
$3^*$. 设曲线过 $M(x,y)$ 的切线方程为 $Y-y=y'(X-x)$，令 $X=0$，得 $Y_b=y-xy'$。由题设得 $\begin{cases}y-xy'=2xy^2\\y(1)=2\end{cases}$。
解法一。令 $z=y^{-1}$，得 $\dfrac{\mathrm dz}{\mathrm dx}+\dfrac1xz=2$，解得 $z=x+\dfrac Cx$。代入 $y(1)=2$，得 $C=-\dfrac12$，所求曲线为 $y=\dfrac{2x}{2x^2-1}$。
解法二。令 $u=\dfrac yx$，得 $\dfrac{\mathrm du}{\mathrm dx}=-2xu^2$，解得 $\dfrac1u=x^2+C$，即 $\dfrac xy=x^2+C$。代入初值，结果同上。
3. 平面束方程为 $(2x+y-3z+2)+\lambda(5x+5y-4z+3)=0$。（原答案首式的常数项印为 13，此处依题面及下式订正为 3。）
代入点 $(4,-3,1)$ 得 $\lambda=-1$，回代得过已知点的平面为 $3x+4y-z+1=0$。
记 $\boldsymbol n_1=(3,4,-1)$，$\boldsymbol n_2=(2+5\lambda,1+5\lambda,-3-4\lambda)$，令 $\boldsymbol n_1\cdot\boldsymbol n_2=0$ 得 $\lambda=-\dfrac13$，回代得另一平面为 $x-2y-5z+3=0$。
（原答案此后另列一段与 $x+y+z=0$ 垂直的平面计算，不属于本题。）
五、设 $\varphi(x)=xf(x)$，则 $\varphi(x)$ 在 $[0,3]$ 上连续，在 $(0,3)$ 内可导，由已知条件得 $\displaystyle\varphi(3)=3f(3)=\int_0^1xf(x)\,\mathrm dx$。
由积分中值定理，存在 $\eta\in[0,1]$，使 $\displaystyle\int_0^1xf(x)\,\mathrm dx=\eta f(\eta)=\varphi(\eta)$。
于是 $\varphi(\eta)=\varphi(3)$。在 $[\eta,3]$ 上应用罗尔定理，存在 $\xi\in(\eta,3)\subset(0,3)$，使 $\varphi'(\xi)=0$，即 $f'(\xi)=-\dfrac{f(\xi)}{\xi}$。
