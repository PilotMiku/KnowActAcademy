（4）半角公式与乘积求导
原题 求 $\displaystyle\int_0^{\frac{\pi}{2}}\frac{x+\sin x}{1+\cos x}dx.$
解题思路 先将分子拆成 $x$ 和 $\sin x$ 两项，再用半角公式化简。
若第一项能写成 $xv'(x)$，第二项恰好是 $v(x)$，就可以反用乘积求导公式。
参考解答 由 $1+\cos x=2\cos^2(x/2)$ 和 $\sin x=2\sin(x/2)\cos(x/2)$，得
$\displaystyle\frac{x+\sin x}{1+\cos x}=\frac{x}{1+\cos x}+\frac{\sin x}{1+\cos x}=\frac{x}{2}\sec^2\frac x2+\tan\frac x2.$
令 $v(x)=\tan(x/2)$，则 $v'(x)=\frac12\sec^2(x/2)$。上式正好符合乘积求导公式
$xv'(x)+v(x)=[xv(x)]'.$
答案 $\displaystyle\int_0^{\pi/2}\frac{x+\sin x}{1+\cos x}dx=\left[x\tan\frac x2\right]_0^{\pi/2}=\frac{\pi}{2}.$
另一种解法 对第一项分部积分，所得的积分项恰好与第二项的积分相消。
$\displaystyle\int_0^{\pi/2}xv'(x)dx=[xv(x)]_0^{\pi/2}-\int_0^{\pi/2}v(x)dx.$
三、原函数、高阶导数与可导性（每题 6 分，共 18 分）
（1）从原函数反求被积函数
原题 已知 $f(x)$ 的一个原函数是 $e^{-x^2}$，求 $\int xf'(x)dx.$
解题思路 题目给出的是 $f$ 的一个原函数 $F$，所以 $F'=f$。
对 $xf'(x)$ 分部积分，就能把 $f'$ 降为 $f$，从而直接用上已知的 $F$。
参考解答 令 $F(x)=e^{-x^2}$，由题设和链式法则，
$f(x)=F'(x)=-2xe^{-x^2}.$
取 $u=x$，$dv=f'(x)dx$，则 $du=dx$，$v=f(x)$。代入分部积分公式，
$\displaystyle\int xf'(x)dx=xf(x)-\int f(x)dx=xf(x)-F(x)+C.$
答案 $\displaystyle\int xf'(x)dx=-2x^2e^{-x^2}-e^{-x^2}+C=-(2x^2+1)e^{-x^2}+C.$
验算 对 $xf(x)-F(x)$ 求导，得 $f(x)+xf'(x)-f(x)=xf'(x)$，可核对分部积分中的负号。
