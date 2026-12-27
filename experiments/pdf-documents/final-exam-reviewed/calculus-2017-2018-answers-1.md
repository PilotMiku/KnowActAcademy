一、解答下列各题
1. 容易得出 $4<(2^n+3^n+4^n)^{1/n}<3^{1/n}\times4$，由 $\displaystyle\lim_{n\to\infty}3^{1/n}=1$ 知 $\displaystyle\lim_{n\to\infty}3^{1/n}\times4=4$，因此 $\displaystyle\lim_{n\to\infty}(2^n+3^n+4^n)^{1/n}=4$。
2. $\displaystyle\lim_{x\to0}\frac{\tan x-\sin x}{x^3}=\lim_{x\to0}\frac{\tan x(1-\cos x)}{x^3}=\lim_{x\to0}\frac{x\cdot\frac12x^2}{x^3}=\frac12$。
3. 函数 $f(x)$ 在 $x=0$ 处无定义，因此 $x=0$ 为函数的间断点。
因为 $\displaystyle\lim_{x\to0^+}f(x)=\lim_{x\to0^+}\frac{2^{1/x}-1}{2^{1/x}+1}=1$，$\displaystyle\lim_{x\to0^-}f(x)=\lim_{x\to0^-}\frac{2^{1/x}-1}{2^{1/x}+1}=-1$，所以 $x=0$ 为函数 $f(x)$ 的跳跃间断点。
4. 设 $u_n=\dfrac{2^nn!}{n^n}$，于是
$\displaystyle\lim_{n\to\infty}\frac{u_{n+1}}{u_n}=2\lim_{n\to\infty}\left(\frac n{n+1}\right)^n=\lim_{n\to\infty}\frac2{(1+\frac1n)^n}=\frac2e<1$，由比值收敛法知，级数收敛。
5. 易得 $\displaystyle f'_+(0)=\lim_{x\to0^+}\frac{f(x)-f(0)}{x-0}=\lim_{x\to0^+}\frac{\sin x}x=1$，
$\displaystyle f'_-(0)=\lim_{x\to0^-}\frac{f(x)-f(0)}{x-0}=\lim_{x\to0^-}\frac{x^2+ax}x=\lim_{x\to0^-}(a+x)=a$。
因为 $f(x)$ 在 $x=0$ 处可导，所以 $f'_+(0)=f'_-(0)$，即 $a=1$，故 $f'(0)=f'_+(0)=f'_-(0)=1$。
二、解答下列各题
1. 易得 $\dfrac{\mathrm dx}{\mathrm dt}=-2t$，$\dfrac{\mathrm dy}{\mathrm dt}=1-3t^2$，则 $\dfrac{\mathrm dy}{\mathrm dx}=\dfrac{\mathrm dy/\mathrm dt}{\mathrm dx/\mathrm dt}=\dfrac{3t^2-1}{2t}$。
