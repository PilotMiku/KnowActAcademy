三、2. 解析　$\displaystyle\text{原式}=\int_0^{\pi/4}x\,\mathrm d\tan x=\left.x\tan x\right|_0^{\pi/4}-\int_0^{\pi/4}\tan x\,\mathrm dx$
$\displaystyle =\left.x\tan x\right|_0^{\pi/4}+\left.\ln|\cos x|\right|_0^{\pi/4}=\frac\pi4+\ln\frac{\sqrt2}2$。
3. 解析　$f(x)=\dfrac{x-4}{(x+2)(x+4)}=-\dfrac3{x+2}+\dfrac4{x+4}=\dfrac3{1-(x+3)}+\dfrac4{1+x+3}$
$\displaystyle =3\sum_{n=0}^\infty(x+3)^n+4\sum_{n=0}^\infty(-1)^n(x+3)^n=\sum_{n=0}^\infty(3+4(-1)^n)(x+3)^n$，$-4<x<-2$。
四、1. 解析　令 $f(x)=(1+x)\ln(1+x)-\arctan x$（$x\ge0$），
则 $f'(x)=\ln(1+x)+1-\dfrac1{1+x^2}$。当 $x>0$ 时，$\ln(1+x)>\ln1=0$，所以 $\ln(1+x)+1>\dfrac1{1+x^2}$，即 $f'(x)>0$。
故 $f(x)$ 在 $x\ge0$ 时是增函数，$f(x)\ge f(0)=0$，所以 $(1+x)\ln(1+x)\ge\arctan x$，除以 $1+x$ 得证。
2. 解析　$f(x)=\begin{cases}\dfrac x6,&0\le x<3\\2-\dfrac x2,&3\le x\le4\end{cases}$。
积分后得，在 $[0,3)$ 上 $F(x)=\dfrac{x^2}{12}+C_1$；在 $[3,4]$ 上 $F(x)=-\dfrac{x^2}4+2x+C_2$。
令 $x=0$，得 $C_1=0$，再由 $F(x)$ 连续性可得 $\dfrac{3^2}{12}=-\dfrac{3^2}4+2\times3+C_2\Rightarrow C_2=-3$。
