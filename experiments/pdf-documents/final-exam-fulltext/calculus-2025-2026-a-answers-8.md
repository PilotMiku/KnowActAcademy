五、收敛域与逐项求和（7 分）
原题 求幂级数 $\displaystyle\sum_{n=1}^{\infty}\frac{x^{n-1}}{n(n+1)}$ 的和函数。
解题思路 将 $1/[n(n+1)]$ 拆成 $1/n-1/(n+1)$，就能与对数级数联系起来。乘以 $x^2$ 可把 $x^{n-1}$ 变为 $x^{n+1}$，正好与第二项的分母 $n+1$ 对应。
1 确定收敛域
记通项为 $u_n=x^{n-1}/[n(n+1)]$。当 $x\ne0$ 时，
$\displaystyle\lim_{n\to\infty}\left|\frac{u_{n+1}}{u_n}\right|=\lim_{n\to\infty}|x|\frac{n}{n+2}=|x|.$
故 $0<|x|<1$ 时绝对收敛，$|x|>1$ 时发散。$x=0$ 时只剩首项。当 $x=\pm1$ 时，
$\displaystyle\sum_{n=1}^{\infty}|u_n|=\sum_{n=1}^{\infty}\left(\frac1n-\frac{1}{n+1}\right)=1.$
两个端点都绝对收敛。因此收敛域为 $[-1,1]$。
2 把幂次与分母配对
设和函数为 $S(x)$。当 $0<|x|<1$ 时，记 $L(x)=\sum_{n=1}^{\infty}x^n/n=-\ln(1-x)$。裂项可得
$\displaystyle x^2S(x)=\sum_{n=1}^{\infty}x^{n+1}\left(\frac1n-\frac{1}{n+1}\right)=xL(x)-\sum_{n=1}^{\infty}\frac{x^{n+1}}{n+1}$
第一项提出一个 $x$ 后，剩下的级数就是 $L(x)$。第二项从 $n=1$ 开始写出前几项，可以看出它比 $L(x)$ 少了首项 $x$。
$\displaystyle\sum_{n=1}^{\infty}\frac{x^{n+1}}{n+1}=\frac{x^2}{2}+\frac{x^3}{3}+\frac{x^4}{4}+\cdots=L(x)-x.$
$x^2S(x)=xL(x)-[L(x)-x]=x+(1-x)\ln(1-x).$
3 单独核对零点与端点
由原级数得 $S(0)=1/2$，$S(1)=1$。当 $x=-1$ 时，用交错调和级数求和。
$\displaystyle S(-1)=\left(1-\frac12+\frac13-\cdots\right)-\left(\frac12-\frac13+\frac14-\cdots\right)=\ln2-(1-\ln2)=2\ln2-1.$
答案 $\displaystyle S(x)=\begin{cases}\dfrac{x+(1-x)\ln(1-x)}{x^2}, & -1\le x<1,\ x\ne0,\\ \dfrac12, & x=0,\\ 1, & x=1.\end{cases}$
