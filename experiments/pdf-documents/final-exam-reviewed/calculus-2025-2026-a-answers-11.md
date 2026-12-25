八、用泰勒公式证明绝对收敛（5 分）
证明 由已知极限及 $f$ 在零点处的连续性，$f(0)=\displaystyle\lim_{x\to0}[f(x)/x]\cdot x=0$。再由导数定义，
$\displaystyle f'(0)=\lim_{x\to0}\frac{f(x)-f(0)}{x}=\lim_{x\to0}\frac{f(x)}{x}=0.$
取充分小的 $\delta>0$，使 $f''$ 在 $[-\delta,\delta]$ 上连续。由闭区间上连续函数的有界性，存在常数 $M>0$，
使得该区间上恒有 $|f''(x)|\le M$。
取正整数 $N$ 使 $1/N<\delta$。当 $n\ge N$ 时，在零点应用带拉格朗日余项的泰勒公式，存在 $\theta_n\in(0,1/n)$，使得
$\displaystyle f\left(\frac1n\right)=f(0)+\frac{f'(0)}{n}+\frac{f''(\theta_n)}{2n^2}=\frac{f''(\theta_n)}{2n^2}.$
由于 $\theta_n\in(0,\delta)$，对所有 $n\ge N$ 都有
$\displaystyle\left|f\left(\frac1n\right)\right|\le\frac{M}{2n^2},\qquad \sum_{n=N}^{\infty}\frac{M}{2n^2}<+\infty.$
由比较判别法，$\displaystyle\sum_{n=1}^{\infty}\left|f\left(\frac1n\right)\right|$ 收敛，故原级数绝对收敛。
