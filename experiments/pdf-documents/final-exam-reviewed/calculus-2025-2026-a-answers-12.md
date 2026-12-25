九、积分中值定理与罗尔定理（5 分）
证明 令 $G(x)=xe^{1-x}f(x)$，则 $G$ 在 $[0,1]$ 上连续，在 $(0,1)$ 内可导，且 $G(1)=f(1)$。
由题设和积分中值定理，存在 $\eta\in[0,1/k]$，使
$\displaystyle G(1)=k\int_0^{1/k}G(x)dx=k\cdot\frac1k G(\eta)=G(\eta).$
由 $k>1$ 得 $0\le\eta\le1/k<1$，故 $\eta$ 与 1 是两个不同的点。在 $[\eta,1]$ 上对 $G$ 应用罗尔定理，存在 $\xi\in(\eta,1)\subseteq(0,1)$，使
$0=G'(\xi)=e^{1-\xi}[(1-\xi)f(\xi)+\xi f'(\xi)].$
因为 $\xi>0$ 且 $e^{1-\xi}>0$，所以两边同除以 $\xi e^{1-\xi}$，整理得
$\displaystyle f'(\xi)=\left(1-\frac1\xi\right)f(\xi)=(1-\xi^{-1})f(\xi).$
