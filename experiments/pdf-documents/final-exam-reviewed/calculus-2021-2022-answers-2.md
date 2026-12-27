一、4.（续）原答案写作 $\dfrac12(\arccos x)^2-2\arccos x+3\ln(2+\arccos x)+C$。
校注：按上一页换元，结果应为 $\dfrac12\cos^2 x-2\cos x+3\ln(2+\cos x)+C$。
二、解答题
1. 将 $x=1$ 代入式中得到 $y=-2$。对 $x$ 求导得
$3y^2y'-6x^2+9y+9(x-1)y'=0.$
将 $x=1,y=-2$ 代入解得 $y'(1)=2$。原答案再次求导得 $6yy'+3y^2y''-12x+18y'+9(x-1)y''=0$，写出 $y''(1)=0$。
校注：上式第一项应为 $6y(y')^2$，代入得 $-48+12y''(1)-12+36=0$，故 $y''(1)=2$。
2. 原答案对通项取极限，认为 $0-(\pi/4)^n$ 不趋于零，从而判为发散。
校注：按无穷级数理解，因 $0<\arctan\dfrac{n}{n+1}<\dfrac\pi4<1$，通项绝对值不超过 $\dfrac1{n^2}+\left(\dfrac\pi4\right)^n$，所以级数绝对收敛。
3. 设 $f(x)=f(-x)$，令 $t=-u$，则
$\varphi(-x)=\int_0^{-x}(-x-2t)f(t)\,dt=\int_0^x(x-2u)f(u)\,du=\varphi(x).$
4. 令 $x=\tan u$，$dx=\sec^2u\,du$，$u\in(-\pi/2,\pi/2)$。
$\int\frac{dx}{(2x^2+1)\sqrt{1+x^2}}=\int\frac{d\sin u}{1+\sin^2u}=\arctan\left(\frac{x}{\sqrt{1+x^2}}\right)+C.$
