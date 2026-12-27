一、（5 分）给定 $R^3$ 的两组基 $\varepsilon_1=(1,-1,1)^T$，$\varepsilon_2=(0,1,1)^T$，$\varepsilon_3=(1,0,1)^T$ 与 $\eta_1=(0,1,2)^T$，$\eta_2=(1,1,-1)^T$，$\eta_3=(2,4,0)^T$。定义线性变换 $\mathcal A$：
$\mathcal A(\varepsilon_1)=\eta_1-\eta_2+2\eta_3$，$\mathcal A(\varepsilon_2)=3\eta_1+\eta_2+\eta_3$，$\mathcal A(\varepsilon_3)=2\eta_1-3\eta_2+4\eta_3$。
求线性变换 $\mathcal A$ 在基 $\eta_1,\eta_2,\eta_3$ 下的矩阵。
解　$\mathcal A(\varepsilon_1,\varepsilon_2,\varepsilon_3)=(\eta_1,\eta_2,\eta_3)\begin{pmatrix}1&3&2\\-1&1&-3\\2&1&4\end{pmatrix}$，
$(\varepsilon_1,\varepsilon_2,\varepsilon_3)=(\eta_1,\eta_2,\eta_3)\begin{pmatrix}0&1&2\\1&1&4\\2&-1&0\end{pmatrix}^{-1}\begin{pmatrix}1&0&1\\-1&1&0\\1&1&1\end{pmatrix}$，
$\mathcal A(\eta_1,\eta_2,\eta_3)=(\eta_1,\eta_2,\eta_3)\begin{pmatrix}1&3&2\\-1&1&-3\\2&1&4\end{pmatrix}\begin{pmatrix}1&0&1\\-1&1&0\\1&1&1\end{pmatrix}^{-1}\begin{pmatrix}0&1&2\\1&1&4\\2&-1&0\end{pmatrix}$
$=(\eta_1,\eta_2,\eta_3)\begin{pmatrix}5&-1&4\\4&-11&-20\\0&8&18\end{pmatrix}$。
二、（5 分）已知 $A$ 和 $B$ 都是 $6\times6$ 阶矩阵，满足 $R(A)=3$，$R(B)=2$。矩阵 $M$ 是由 $A$ 和 $B$ 按列排出的矩阵，如下：$M=(A\ \ B)$。现以矩阵 $M$ 作为系数矩阵构成齐次线性方程组 $Mx=\mathbf{0}$，试估计其解空间维数 $d$ 的范围。
解　因为 $\max(R(A),R(B))\le R(M)\le R(A)+R(B)$，所以 $3\le R(M)\le 5$。
由于齐次线性方程组 $Mx=\mathbf{0}$ 有 12 个未知数，同时解空间的维数等于 $12-R(M)$，
因此齐次线性方程组 $Mx=\mathbf{0}$ 解空间维数满足 $7\le d\le 9$。
三、（5 分）试利用二次型理论求解在满足 $x$ 为单位向量时二次型 $f(x_1,x_2,x_3)=x^TAx=x_1^2+2x_2^2+3x_3^2-4x_1x_2-4x_2x_3$ 的最大值，同时写出 $x$。
解　$A=\begin{pmatrix}1&-2&0\\-2&2&-2\\0&-2&3\end{pmatrix}$，令 $x=\begin{pmatrix}1/3&-2/3&2/3\\-2/3&1/3&2/3\\2/3&2/3&1/3\end{pmatrix}y$，
于是原二次型可化为 $f=5y_1^2+2y_2^2-y_3^2$。
取 $y=\begin{pmatrix}1\\0\\0\end{pmatrix}$，从而，当 $x=\begin{pmatrix}1/3\\-2/3\\2/3\end{pmatrix}$ 时，$f$ 有最大值 5。
