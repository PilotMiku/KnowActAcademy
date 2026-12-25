八、用泰勒公式证明绝对收敛（5 分）
原题 设函数 $f(x)$ 在 $x=0$ 的某个邻域内二阶连续可导，且 $\displaystyle\lim_{x\to0}\frac{f(x)}{x}=0$，
证明 $\displaystyle\sum_{n=1}^{\infty}f\left(\frac1n\right)$ 绝对收敛。
为什么用到二阶导数
令 $x=1/n$，已知极限给出 $n|f(1/n)|\to0$。这说明 $|f(1/n)|$ 比 $1/n$ 更快地趋于零。
但 $\sum1/n$ 发散，单靠这个比较无法证明收敛。例如，$1/(n\ln n)$ 也比 $1/n$ 更快地趋于零，可是由积分判别法，从 $n=2$ 起求和仍发散，因为
$\displaystyle\int_2^{R}\frac{dx}{x\ln x}=\ln(\ln R)-\ln(\ln2)\to+\infty\quad(R\to+\infty).$
再看“二阶连续可导”这个条件。若能消去泰勒展开中的常数项和一次项，余项就含有因子 $x^2$。
代入 $x=1/n$ 后，便可与收敛级数 $\sum1/n^2$ 比较。
证明
由已知极限及 $f$ 在零点处的连续性，$f(0)=\displaystyle\lim_{x\to0}[f(x)/x]\cdot x=0$。再由导数定义，
$\displaystyle f'(0)=\lim_{x\to0}\frac{f(x)-f(0)}{x}=\lim_{x\to0}\frac{f(x)}{x}=0.$
取充分小的 $\delta>0$，使 $f''$ 在 $[-\delta,\delta]$ 上连续。由闭区间上连续函数的有界性，存在常数 $M>0$，
使得该区间上恒有 $|f''(x)|\le M$。
取正整数 $N$ 使 $1/N<\delta$。当 $n\ge N$ 时，在零点应用带拉格朗日余项的泰勒公式，存在 $\theta_n\in(0,1/n)$，使得
$\displaystyle f\left(\frac1n\right)=f(0)+\frac{f'(0)}{n}+\frac{f''(\theta_n)}{2n^2}=\frac{f''(\theta_n)}{2n^2}.$
由于 $\theta_n\in(0,\delta)$，对所有 $n\ge N$ 都有
$\displaystyle\left|f\left(\frac1n\right)\right|\le\frac{M}{2n^2},\qquad \sum_{n=N}^{\infty}\frac{M}{2n^2}<+\infty.$
结论 由比较判别法，$\displaystyle\sum_{n=1}^{\infty}\left|f\left(\frac1n\right)\right|$ 收敛，故原级数绝对收敛。
证明要点 只需估计充分大的 $n$，因为有限个已定义的首项不影响级数的敛散性。
