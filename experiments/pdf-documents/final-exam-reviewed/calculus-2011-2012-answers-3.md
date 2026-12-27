一、单项选择题
1. 应选择 A。因为函数可微，所以 $\Delta y-\mathrm dy=o(\Delta x)$。
2. 应选择 C。因为 $\displaystyle\lim_{x\to1}e^{1/|x-1|}=+\infty$，所以
$\displaystyle\lim_{x\to1}\frac{x^5-1}{x-1}e^{1/|x-1|}=\lim_{x\to1}(x^4+x^3+x^2+x+1)e^{1/|x-1|}=+\infty$。
3. 应选择 D。分子、分母同除以 $x$，
$\displaystyle\lim_{x\to0}\frac{a\tan x+b(1-\cos x)}{c\ln(1-2x)+d(1-e^{-x^2})}=\frac a{-2c}=2$，得 $a=-4c$。
二、计算题
1. 切点的横坐标和纵坐标分别为 $x_0=a\cos^3\dfrac\pi6=\dfrac{3\sqrt3}8a$ 和 $y_0=a\sin^3\dfrac\pi6=\dfrac a8$。
为求切线的斜率，先求 $\dfrac{\mathrm dy}{\mathrm dx}=\dfrac{3a\sin^2t\cos t}{-3a\cos^2t\sin t}=-\tan t$。
在 $t=\dfrac\pi6$ 时，切线斜率为 $-\tan\dfrac\pi6=-\dfrac{\sqrt3}3$，因此切线方程为
$y-\dfrac a8=-\dfrac{\sqrt3}3\left(x-\dfrac{3\sqrt3}8a\right)$。
2. 设 $x=a\tan t$，$-\dfrac\pi2<t<\dfrac\pi2$，那么
$\sqrt{x^2+a^2}=a\sqrt{1+\tan^2 t}=a\sec t$，$\mathrm dx=a\sec^2t\,\mathrm dt$。
于是 $\displaystyle\int\frac{\mathrm dx}{\sqrt{x^2+a^2}}=\int\sec t\,\mathrm dt=\ln|\sec t+\tan t|+C$。
由 $\sec t=\dfrac{\sqrt{x^2+a^2}}a$，$\tan t=\dfrac xa$，所以
$\displaystyle\int\frac{\mathrm dx}{\sqrt{x^2+a^2}}=\ln\left(\frac xa+\frac{\sqrt{x^2+a^2}}a\right)+C=\ln(x+\sqrt{x^2+a^2})+C_1$，其中 $C_1=C-\ln a$。
3. 分母是 $x^4$，只须将分子中的 $\cos x$ 与 $e^{-x^2/2}$ 写成四阶麦克劳林公式（用佩亚诺余项形式）。
$\cos x=1-\dfrac{x^2}{2!}+\dfrac{x^4}{4!}+o(x^5)$，
$e^{-x^2/2}=1-\dfrac{x^2}2+\dfrac1{2!}\left(\dfrac{x^2}2\right)^2+o(x^4)$。
