一、
1. 解　$A_{21}+A_{22}+A_{23}+A_{24}=\begin{vmatrix}3&0&4&0\\1&1&1&1\\0&-7&0&0\\-1&1&-1&1\end{vmatrix}=-14$。
2. 解　$\begin{pmatrix}1&-1&2&1&0&0\\-2&-1&-2&0&1&0\\4&3&3&0&0&1\end{pmatrix}\to \begin{pmatrix}1&0&0&3&9&4\\0&1&0&-2&-5&-2\\0&0&1&-2&-7&-3\end{pmatrix}$
所以 $\begin{pmatrix}1&-1&2\\-2&-1&-2\\4&3&3\end{pmatrix}^{-1}=\begin{pmatrix}3&9&4\\-2&-5&-2\\-2&-7&-3\end{pmatrix}$。
3. 解　由 $A^3+A^2-A-E=O$ 可知，矩阵 $A$ 的特征值 $\lambda$ 满足 $\lambda^3+\lambda^2-\lambda-1=0$。所以特征值 $\lambda=1$ 或 $\lambda=-1$。
所以当矩阵 $A$ 相似于 $\begin{pmatrix}1&0&0\\0&1&0\\0&0&1\end{pmatrix}$，即 $A=E$ 时，$|A+2E|=27$；
当矩阵 $A$ 相似于 $\begin{pmatrix}1&0&0\\0&1&0\\0&0&-1\end{pmatrix}$，$|A+2E|=9$；
当矩阵 $A$ 相似于 $\begin{pmatrix}1&0&0\\0&-1&0\\0&0&-1\end{pmatrix}$，$|A+2E|=3$；
当矩阵 $A$ 相似于 $\begin{pmatrix}-1&0&0\\0&-1&0\\0&0&-1\end{pmatrix}$，即 $A=-E$ 时，$|A+2E|=1$。
二、
1. 解　经过配方，$f(x_1,x_2,x_3)=(x_1+2x_2)^2-3x_2^2+x_3^2$，所以二次型的秩等于 3，而正惯性指数等于 2。
2. 解　因为矩阵 $\lambda_1 E-A$ 的秩等于 1，所以特征值 $\lambda_1$ 有两个线性无关特征向量，显然，特征值 $\lambda_2$ 只有一个线性无关特征向量，于是矩阵 $A$ 有 3 个线性无关特征向量，因此矩阵 $A$ 能够相似于对角矩阵。
3. 解　在取坐标的同构映射下，问题可以转化为 $\beta=(3,-2,1)^T$ 在基 $\varepsilon_1=(1,0,0)^T$，$\varepsilon_2=(-1,1,0)^T$，$\varepsilon_3=(-1,-1,1)^T$ 下的坐标问题。
根据 $\begin{pmatrix}1&-1&-1&3\\0&1&-1&-2\\0&0&1&1\end{pmatrix}\to \begin{pmatrix}1&0&0&3\\0&1&0&-1\\0&0&1&1\end{pmatrix}$ 可知，原问题的坐标为 $(3,-1,1)^T$。
三、
1. 解　因为 $(\varepsilon_1,\varepsilon_2,\varepsilon_3)=(\eta_1,\eta_2,\eta_3)\begin{pmatrix}1&1&-1\\0&1&1\\0&0&1\end{pmatrix}$，所以有
$(\eta_1,\eta_2,\eta_3)=(\varepsilon_1,\varepsilon_2,\varepsilon_3)\begin{pmatrix}1&1&-1\\0&1&1\\0&0&1\end{pmatrix}^{-1}=(\varepsilon_1,\varepsilon_2,\varepsilon_3)\begin{pmatrix}1&-1&2\\0&1&-1\\0&0&1\end{pmatrix}$。
于是过渡矩阵为 $\begin{pmatrix}1&-1&2\\0&1&-1\\0&0&1\end{pmatrix}$。
2. 解　因为 $\begin{pmatrix}0&1\\0&0\end{pmatrix},\ \begin{pmatrix}0&0\\1&0\end{pmatrix},\ \begin{pmatrix}0&0\\0&1\end{pmatrix}\in V$，并且线性无关，同时对 $\forall \begin{pmatrix}0&a\\b&c\end{pmatrix}\in V$，都有
$\begin{pmatrix}0&a\\b&c\end{pmatrix}=a \begin{pmatrix}0&1\\0&0\end{pmatrix}+b \begin{pmatrix}0&0\\1&0\end{pmatrix}+c \begin{pmatrix}0&0\\0&1\end{pmatrix}$，
因此 $\begin{pmatrix}0&1\\0&0\end{pmatrix},\ \begin{pmatrix}0&0\\1&0\end{pmatrix},\ \begin{pmatrix}0&0\\0&1\end{pmatrix}$ 构成线性空间 $V$ 的一组基，同时线性空间 $V$ 是 3 维的。
3. 解　因为
$\mathcal D(e^{ax}\cos(bx))=ae^{ax}\cos(bx)-be^{ax}\sin(bx)$，
$\mathcal D(e^{ax}\sin(bx))=ae^{ax}\sin(bx)+be^{ax}\cos(bx)$，
所以 $\mathcal D(f_1,f_2)=(f_1,f_2)\begin{pmatrix}a&b\\-b&a\end{pmatrix}$，从而微分运算 $\mathcal D$ 在基 $f_1,f_2$ 下的矩阵为 $\begin{pmatrix}a&b\\-b&a\end{pmatrix}$。
