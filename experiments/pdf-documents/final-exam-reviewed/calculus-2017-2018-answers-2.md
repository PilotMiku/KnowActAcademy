二、1. （续）当 $t=\dfrac{\sqrt2}2$ 时，$\dfrac{\mathrm dy}{\mathrm dx}=\dfrac{3(\sqrt2/2)^2-1}{2\times\sqrt2/2}=\dfrac{\sqrt2}4$。
2. 两边取对数得 $y\ln x=x\ln y$，两边同时对 $x$ 求导数，得 $y'\ln x+\dfrac yx=\ln y+\dfrac xy\cdot y'$，整理得 $\dfrac{\mathrm dy}{\mathrm dx}=\dfrac{\ln y-\frac yx}{\ln x-\frac xy}$。
3. $\left[f\left(\dfrac{\ln x}x\right)\right]'=f'\left(\dfrac{\ln x}x\right)\cdot\left(\dfrac{\ln x}x\right)'=f'\left(\dfrac{\ln x}x\right)\cdot\dfrac{1-\ln x}{x^2}$，
$\left[f\left(\dfrac{\ln x}x\right)\right]''=f''\left(\dfrac{\ln x}x\right)\cdot\left(\dfrac{1-\ln x}{x^2}\right)^2+f'\left(\dfrac{\ln x}x\right)\cdot\dfrac{2\ln x-3}{x^3}$。
4. $\displaystyle\int_0^\infty xe^{-x}\,\mathrm dx=-\int_0^\infty x\,\mathrm de^{-x}=-\left.xe^{-x}\right|_0^\infty+\int_0^\infty e^{-x}\,\mathrm dx=-\left.(xe^{-x}+e^{-x})\right|_0^\infty=1$。
三、计算下列各题
1. 令 $\sin x=A(\sin x+\cos x)+B(\sin x+\cos x)'=(A-B)\sin x+(A+B)\cos x$，
所以有 $\begin{cases}A-B=1\\A+B=0\end{cases}$，解得 $A=\dfrac12,B=-\dfrac12$。
$\displaystyle\int\frac{\sin x}{\sin x+\cos x}\,\mathrm dx=\int\frac12\,\mathrm dx-\frac12\int\frac{\mathrm d(\sin x+\cos x)}{\sin x+\cos x}=\frac12x-\frac12\ln|\sin x+\cos x|+C$。
2. 令 $x=\sin t$，则 $t=\arcsin x,\mathrm dx=\cos t\,\mathrm dt$。
$\displaystyle\int_0^1x^2\sqrt{1-x^2}\,\mathrm dx=\int_0^{\pi/2}\sin^2t\cos^2t\,\mathrm dt=\frac14\int_0^{\pi/2}\sin^22t\,\mathrm dt$
$\displaystyle =\frac14\int_0^{\pi/2}\frac{1-\cos4t}2\,\mathrm dt=\left.\left(\frac18t-\frac1{32}\sin4t\right)\right|_0^{\pi/2}=\frac\pi{16}$。
