一、（5 分）已知 3 阶矩阵 $A$ 满足 $R(\dfrac13 A+E)=2$ 和 $R(A-2E)=1$，$E$ 为 3 阶单位矩阵，$A^*$ 为 $A$ 的伴随矩阵，$A^{-1}$ 为 $A$ 的逆矩阵，试求行列式 $|A+A^*+A^{-1}|$ 的值。
解　因为 $R(\dfrac13 A+E)=2$，所以 $\lambda_1=-3$ 是矩阵 $A$ 的一个特征值；因为 $R(A-2E)=1$，所以 $\lambda_2=\lambda_3=2$。
于是，$|A|=(-3)\cdot2\cdot2=-12$。进而，矩阵 $A^{-1}$ 有特征值 $-\dfrac13,\ \dfrac12,\ \dfrac12$；矩阵 $A^*$ 有特征值 $4,-6,-6$。
因此，矩阵 $A+A^*+A^{-1}$ 有特征值 $\dfrac23,\ -\dfrac72,\ -\dfrac72$，
所以行列式 $|A+A^*+A^{-1}|=\dfrac23\cdot(-\dfrac72)\cdot(-\dfrac72)=\dfrac{49}6$。
二、（5 分）已知 $A=\begin{pmatrix}\alpha_1\\\alpha_2\\\alpha_3\\\alpha_4\end{pmatrix}$，$B=\begin{pmatrix}\alpha_1+\alpha_2\\\alpha_2+\alpha_3\\\alpha_3+\alpha_4\\\alpha_4+\alpha_1\end{pmatrix}$，其中 $\alpha_i,i=1,2,3,4$ 是 4 个线性无关的 $n$ 维行向量。问：矩阵 $A$ 能否经过初等行变换化为矩阵 $B$？若能，请写出所用的初等矩阵；否则，请说明理由。
解　矩阵 $A$ 不能经过初等行变换化为矩阵 $B$。
因为 $(\alpha_1+\alpha_2)+(\alpha_3+\alpha_4)-(\alpha_2+\alpha_3)-(\alpha_4+\alpha_1)=\mathbf{0}$，显然，矩阵 $B$ 的行向量组是线性相关的，即矩阵 $B$ 的行向量组是降秩的，但矩阵 $A$ 是行满秩的，因此，矩阵 $A$ 不能经过初等行变换化为矩阵 $B$。
三、（5 分）给定方程组 $\begin{cases}x_1+2x_2-x_3=4\\-x_1+x_2-2x_3=2\\\lambda x_1+x_2+x_3=3\end{cases}$ 与 $\begin{cases}x_1+x_2+x_3=1\\x_1+2x_2+\mu x_3=2\end{cases}$，已知这两个方程组解集合的交集非空，试确定参数 $\lambda$ 和 $\mu$。
解　方法一
因为方程组 $\begin{cases}x_1+2x_2-x_3=4\\-x_1+x_2-2x_3=2\\x_1+x_2+x_3=1\end{cases}$ 有唯一解 $\begin{cases}x_1=1\\x_2=1\\x_3=-1\end{cases}$，
代入到其余两式可求出参数 $\lambda=3,\mu=1$。
方法二
因为两个方程组存在公共的解向量，所以方程组 $\begin{cases}x_1+2x_2-x_3=4\\-x_1+x_2-2x_3=2\\\lambda x_1+x_2+x_3=3\\x_1+x_2+x_3=1\\x_1+2x_2+\mu x_3=2\end{cases}$ 有解。
增广矩阵可化为 $\begin{pmatrix}1&2&-1&4\\-1&1&-2&2\\\lambda&1&1&3\\1&1&1&1\\1&2&\mu&2\end{pmatrix}\to \begin{pmatrix}1&1&1&1\\0&1&-2&3\\0&0&1&-1\\0&0&0&3-\lambda\\0&0&0&\mu-1\end{pmatrix}$，
只有当 $\lambda=3,\mu=1$ 时，新的方程组才有解，进而原题中两个方程组才存在公共的解向量。
