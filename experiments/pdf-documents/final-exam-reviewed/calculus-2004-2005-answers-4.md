三、计算题（续）
4. 解法一（续）。令 $t=\dfrac1x$，原式 $=\displaystyle\lim_{t\to0}\frac{t-\ln(1+t)}{t^2}=\lim_{t\to0}\frac{1-1/(1+t)}{2t}=\frac12$。
解法二。原式 $=\displaystyle\lim_{x\to\infty}\frac{1/x-\ln(1+1/x)}{1/x^2}=\lim_{x\to\infty}\frac{x}{2(1+x)}=\frac12$。
四、解答题
1. 解法一。设圆柱体底半径为 $r$，高为 $2h$，体积为 $V$。则 $h^2+r^2=R^2$，$V=2\pi h(R^2-h^2)$。
令 $\dfrac{\mathrm dV}{\mathrm dh}=2\pi R^2-6\pi h^2=0$，得 $h=\dfrac{\sqrt3R}3$，此时 $r=\sqrt{\dfrac23}R$。由于驻点唯一，且 $\dfrac{\mathrm d^2V}{\mathrm dh^2}=-12\pi h<0$，故 $V_{\max}=\dfrac{4\pi}{3\sqrt3}R^3$。
解法二。直接设圆柱体的高为 $h$，则 $\left(\dfrac h2\right)^2+r^2=R^2$，$V=\pi\left(R^2h-\dfrac{h^3}4\right)$。
令 $\dfrac{\mathrm dV}{\mathrm dh}=\pi\left(R^2-\dfrac34h^2\right)=0$，得高 $h=\dfrac{2\sqrt3R}3$，底半径 $r=\sqrt{\dfrac23}R$。最大体积同上。
2. 解法一。设所求面积为 $A$，体积为 $V$，则
$\displaystyle A=4\int_0^a\frac ba\sqrt{a^2-x^2}\,\mathrm dx=4\cdot\frac ba\cdot\frac14\pi a^2=\pi ab$。
$\displaystyle V=2\pi\frac{b^2}{a^2}\int_0^a(a^2-x^2)\,\mathrm dx=2\pi\frac{b^2}{a^2}\left[a^2x-\frac{x^3}3\right]_0^a=\frac{4\pi}3ab^2$。
解法二。令 $x=a\cos t$，$y=b\sin t$，$0\le t\le\dfrac\pi2$。
