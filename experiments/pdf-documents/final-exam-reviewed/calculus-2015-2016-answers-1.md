一、解答下列各题（每题 6 分，共 54 分）
1. 设 $F(x)=f(x)+g(x)$，则 $F(x)=\begin{cases}x+b,&x<0\\2x+2,&0\le x<1\\x+2+a,&x\ge1\end{cases}$。
由 $F(0^+)=F(0^-),F(1^+)=F(1^-)$ 得 $b=2,\ 4=3+a$，所以 $a=1,b=2$。
2. $\displaystyle\lim_{x\to0}\dfrac{(x-2)e^x+x+2}{\sin^3 x}=\displaystyle\lim_{x\to0}\dfrac{(x-2)e^x+x+2}{x^3}=\displaystyle\lim_{x\to0}\dfrac{(x-1)e^x+1}{3x^2}=\displaystyle\lim_{x\to0}\dfrac{xe^x}{6x}=\dfrac16$。
3. 方法一　原积分 $=\displaystyle\int\left(1+\dfrac2x-\dfrac{2\sqrt{x+1}}x\right)\,\mathrm dx$。令 $t=\sqrt{x+1}$，得
$x+2\ln|x|-4\displaystyle\int\dfrac{t^2}{t^2-1}\,\mathrm dt=x-4\sqrt{x+1}+4\ln|1+\sqrt{x+1}|+C$。
方法二　设 $\sqrt{x+1}=\tan^2t$，$0\le t<\dfrac{\pi}2$，则 $x=\tan^4t-1$。原式 $=4\displaystyle\int\tan^5t\,\mathrm dt-4\displaystyle\int\tan^3t\,\mathrm dt$。
由 $\displaystyle\int\tan^nt\,\mathrm dt=\displaystyle\int\tan^{n-2}t\,\mathrm d\tan t-\displaystyle\int\tan^{n-2}t\,\mathrm dt$，代回得 $x-4\sqrt{x+1}+4\ln|1+\sqrt{1+x}|+C$。
4. 令 $t=\dfrac{\sin x-1}{\sin x+1}$。
