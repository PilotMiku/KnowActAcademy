六、（10 分）点 $A$ 的坐标为 $(t,t^2)$，故
![第六题，抛物线与直线在 A 点相交，阴影分为左右两部分](pdf:343,121,501,254)
$\displaystyle S_1=t\cdot t^2-\int_0^t x^2\,\mathrm dx=\frac23t^3$，
$\displaystyle S_2=\int_t^1x^2\,\mathrm dx-(1-t)t^2=\frac13+\frac23t^3-t^2$。
$S=S_1+S_2=\dfrac43t^3-t^2+\dfrac13$，$S'(t)=2t(2t-1)$。令 $S'(t)=0$ 得 $t=0,t=\dfrac12$。
比较 $S(0)=\dfrac13$，$S\left(\dfrac12\right)=\dfrac14$，$S(1)=\dfrac23$，可知 $t=\dfrac12$ 时 $S(t)$ 最小。（原答案题干另问最大值，对应 $t=1$。）
此时所求体积为
$\displaystyle V=\pi\left(\frac14\right)^2\cdot\frac12-\pi\int_0^{1/2}x^4\,\mathrm dx+\pi\int_{1/2}^1x^4\,\mathrm dx-\pi\left(\frac14\right)^2\cdot\frac12=\frac{3\pi}{16}$。
七、因为 $f(a)=f(b)$，$f(x)$ 在 $[a,b]$ 上不恒为常数，必有 $c\in(a,b)$ 使 $f(c)\ne f(a)$。
若 $f(c)>f(a)$，则在 $[a,c]$ 上使用拉格朗日中值定理，存在 $\xi\in(a,c)$ 使 $f'(\xi)=\dfrac{f(c)-f(a)}{c-a}>0$。
若 $f(c)<f(b)$，则在 $[c,b]$ 上同理可得 $f'(\xi_0)=\dfrac{f(b)-f(c)}{b-c}>0$，其中 $\xi_0\in(c,b)$。
