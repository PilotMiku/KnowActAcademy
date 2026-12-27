一、（1）D　（2）B　（3）B　（4）D　（5）B
二、（1）$\dfrac nm$　（2）$\dfrac12\ln(1+x^2)+\dfrac13(\arctan x)^3+C$
（3）$e^{-18}$　（4）$0$　（5）$-\dfrac32,\ \dfrac92$
三、解答题
1. $\displaystyle\lim_{x\to0}\frac{\tan x-x}{x^2\sin x}=\lim_{x\to0}\frac{\tan x-x}{x^3}=\lim_{x\to0}\frac{\sec^2 x-1}{3x^2}=\frac13$。
2. $y'=\arcsin\dfrac x2+\dfrac{x/2}{\sqrt{1-x^2/4}}-\dfrac x{\sqrt{4-x^2}}=\arcsin\dfrac x2$。
3. $\dfrac{\mathrm dy}{\mathrm dx}=-\dfrac1t$，$\dfrac{\mathrm d^2y}{\mathrm dx^2}=\left(-\dfrac1t\right)'_t\cdot\dfrac{\mathrm dt}{\mathrm dx}=\dfrac1{t^2}\cdot\dfrac1t=\dfrac1{t^3}$。
4. $y'+y'e^y-\dfrac{\sin\sqrt x}{\cos\sqrt x}\cdot\dfrac1{2\sqrt x}=0$，故 $\mathrm dy=\dfrac{\tan\sqrt x}{2\sqrt x(1+e^y)}\,\mathrm dx$。
5. $\displaystyle\int\frac{\ln x}{\sqrt{x+1}}\,\mathrm dx=2\sqrt{x+1}\ln x-2\int\frac{\sqrt{x+1}}x\,\mathrm dx$。
令 $\sqrt{x+1}=t$，有 $\displaystyle\int\frac{\sqrt{x+1}}x\,\mathrm dx=2\sqrt{x+1}+\ln\frac{\sqrt{x+1}-1}{\sqrt{x+1}+1}+C$。
所以原式 $=2\sqrt{x+1}\ln x-4\sqrt{x+1}-2\ln\dfrac{\sqrt{x+1}-1}{\sqrt{x+1}+1}+C$。
6. 原式 $=\displaystyle 2\int_0^{\pi/2}\sin x\sqrt{\cos x}\,\mathrm dx=-2\int_0^{\pi/2}\sqrt{\cos x}\,\mathrm d(\cos x)=\frac43$。
7. $\displaystyle\int_1^{+\infty}\frac{\mathrm dx}{x(1+x^2)}=\int_1^{+\infty}\left(\frac1x-\frac{x}{1+x^2}\right)\mathrm dx=\left[\ln\frac{x}{\sqrt{1+x^2}}\right]_1^{+\infty}=\frac12\ln2$。
四、应用题
（1）$\displaystyle V=2\pi\int_0^a y^2(x)\,\mathrm dx=2\pi\int_0^a(a^{2/3}-x^{2/3})^3\,\mathrm dx$
$\displaystyle=2\pi\int_0^a(a^2-3a^{4/3}x^{2/3}+3a^{2/3}x^{4/3}-x^2)\,\mathrm dx=\frac{32}{105}\pi a^3$。
（2）设所求的切点为 $M\left(t,\dfrac1{t^2}\right)$，显然 $t\ne0$，切线方程为 $y-\dfrac1{t^2}=-\dfrac2{t^3}(x-t)$。（原答案的切点纵坐标和切线斜率有误，此处依题面及原解的截距订正。）
两截距分别为 $\dfrac{3t}2,\dfrac3{t^2}$，于是线段长为 $l=\sqrt{\left(\dfrac{3t}2\right)^2+\left(\dfrac3{t^2}\right)^2}$。
由对称性，问题等价于求 $f(t)=\dfrac{t^2}4+\dfrac1{t^4}$ 在 $(0,+\infty)$ 内的最小值点。
由 $f'(t)=\dfrac t2-\dfrac4{t^5}=0$ 得唯一驻点 $t=\sqrt2$，且 $f''(\sqrt2)>0$，故 $t=\sqrt2$ 为最小值点。所求的点为 $\left(\pm\sqrt2,\dfrac12\right)$，最短距离为 $\dfrac{3\sqrt3}2$。
