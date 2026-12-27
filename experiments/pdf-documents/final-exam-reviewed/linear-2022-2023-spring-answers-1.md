一、1. 解　$D=\begin{vmatrix}2&2&3\\1&1&2\\2&a&b\end{vmatrix}=\begin{vmatrix}1&1&1\\1&1&2\\2&a&b\end{vmatrix}=M_{11}-M_{12}+M_{13}=1$。
注：解法不唯一。或由已知条件可得 $a=1$，代入得 $D=1$。
2. 解　$(3A)^{-1}-2A^*=\dfrac13A^{-1}-2|A|A^{-1}=-\dfrac23A^{-1}$，
所以 $\left|(3A)^{-1}-2A^*\right|=\left|-\dfrac23A^{-1}\right|=\left(-\dfrac23\right)^3|A^{-1}|=-\dfrac8{27}\cdot\dfrac1{|A|}=-\dfrac{16}{27}$。
二、1. 解　$XA-AB=2X-2B\Rightarrow X=(A-2E)B(A-2E)^{-1}$。
$X^{2020}=(A-2E)B^{2020}(A-2E)^{-1}$
$=\begin{bmatrix}1&0&0\\2&-1&0\\2&1&1\end{bmatrix}\begin{bmatrix}1&&\\&0&\\&&-1\end{bmatrix}^{2020}\begin{bmatrix}1&0&0\\2&-1&0\\-4&1&1\end{bmatrix}=\begin{bmatrix}1&0&0\\2&0&0\\-2&1&1\end{bmatrix}$。
2. 解　矩阵 $B$ 为 3 阶非零矩阵，$0<R(B)\le3$，$AB=O$，$R(A)+R(B)\le3$，
所以 $R(A)\le3-R(B)\le2$，又 $R(A)\ge2$，所以 $R(A)=2$。所以 $|A|=0$，$t=-3$。
三、1. 解　对任意 $\alpha\in R^n$，由于 $T(\alpha)=A\alpha\in R^n$，且对任意 $\alpha,\beta\in R^n$，$k\in R$ 都有
$T(\alpha+\beta)=A(\alpha+\beta)=A\alpha+A\beta=T(\alpha)+T(\beta)$，
$T(k\alpha)=A(k\alpha)=k(A\alpha)=kT(\alpha)$，
所以，$T$ 是线性空间 $R^n$ 的线性变换。
