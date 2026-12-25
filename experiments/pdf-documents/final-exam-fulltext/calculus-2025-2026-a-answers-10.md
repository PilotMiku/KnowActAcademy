七、变上限积分的分段表达式（7 分）
原题 设函数 $f(x)=\begin{cases}\sin x, & x>0,\\ x, & x\le0,\end{cases}$ $\Phi(x)=\int_{-1}^{x}f(t)dt$，求 $\Phi(x)$，并计算 $\int_{-\pi}^{\pi}\Phi(x)dx.$
解题思路 被积函数在 $t=0$ 处分段，积分却从 $-1$ 开始。先算出积分累积到 0 时的值。
当上限 $x$ 越过零点后，这一部分仍要计入。
1 根据积分上限确定分段表达式
当 $x\le0$ 时，积分区间内始终有 $t\le0$，故 $f(t)=t$。于是
$\displaystyle\Phi(x)=\int_{-1}^{x}t\,dt=\left[\frac{t^2}{2}\right]_{-1}^{x}=\frac{x^2-1}{2}.$
特别地，$\Phi(0)=-1/2$。当 $x>0$ 时，积分区间经过分界点，需在 $t=0$ 处拆开。
$\displaystyle\Phi(x)=\int_{-1}^{0}t\,dt+\int_0^{x}\sin t\,dt=-\frac12+[-\cos t]_0^x=\frac12-\cos x.$
答案 $\Phi(x)=\begin{cases}\dfrac{x^2-1}{2}, & x\le0,\\ \dfrac12-\cos x, & x>0.\end{cases}$
验算 由积分下限可知 $\Phi(-1)=0$。在零点处，左段的函数值和右段的极限都是 $-1/2$。
若漏掉从 $-1$ 到 0 的积分，两段在零点就接不上。
2 分别计算零点两侧的积分
需要积分的是刚求出的 $\Phi(x)$。先分别计算两段，注意左段的下限是 $-\pi$。
$\displaystyle\int_{-\pi}^{0}\Phi(x)dx=\left[\frac{x^3}{6}-\frac{x}{2}\right]_{-\pi}^{0}=\frac{\pi^3}{6}-\frac{\pi}{2}.$
$\displaystyle\int_0^{\pi}\Phi(x)dx=\left[\frac x2-\sin x\right]_0^{\pi}=\frac{\pi}{2}.$
两段相加，$-\pi/2$ 与 $\pi/2$ 恰好抵消。
答案 $\displaystyle\int_{-\pi}^{\pi}\Phi(x)dx=\frac{\pi^3}{6}.$
另一种验算 将负半轴上的积分作换元 $x=-u$。由于 $\Phi(-u)+\Phi(u)=u^2/2-\cos u$（$0\le u\le\pi$），只需把这个和从 0 积到 $\pi$，同样得到 $\pi^3/6$。
