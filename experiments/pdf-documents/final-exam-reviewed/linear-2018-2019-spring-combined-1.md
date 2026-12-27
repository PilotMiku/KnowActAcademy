一、计算题（每题 3 分，共 24 分）
1. 已知齐次线性方程组 $\begin{cases}x_1-2x_2+x_3=0\\2x_1+x_2+3x_3=0\\x_1-3x_2+\lambda x_3=0\end{cases}$ 有非零解，求 $\lambda$ 的值。
解　由于 $D=\begin{vmatrix}1&-2&1\\2&1&3\\1&-3&\lambda\end{vmatrix}=\begin{vmatrix}1&-2&1\\0&5&1\\0&-1&\lambda-1\end{vmatrix}=5\lambda-4=0$，（2 分）
所以 $\lambda=4/5$。（3 分）
2. 求矩阵 $A=\begin{pmatrix}1&3&-2\\2&5&1\\0&1&-4\end{pmatrix}$ 的逆矩阵。
解　由于 $(A\vdots E)=\begin{pmatrix}1&3&-2&1&0&0\\2&5&1&0&1&0\\0&1&-4&0&0&1\end{pmatrix}$
$\to \begin{pmatrix}1&3&-2&1&0&0\\0&-1&5&-2&1&0\\0&0&1&-2&1&1\end{pmatrix}\to \begin{pmatrix}1&0&0&21&-10&-13\\0&1&0&-8&4&5\\0&0&1&-2&1&1\end{pmatrix}$（2 分）
所以 $A^{-1}=\begin{pmatrix}21&-10&-13\\-8&4&5\\-2&1&1\end{pmatrix}$。（3 分）
3. 求向量组 $\alpha_1=(1,1,2)^T$，$\alpha_2=(2,1,3)^T$，$\alpha_3=(3,2,5)^T$，$\alpha_4=(1,0,1)^T$ 的秩。
解　由于 $(\alpha_1,\alpha_2,\alpha_3,\alpha_4)=\begin{pmatrix}1&2&3&1\\1&1&2&0\\2&3&5&1\end{pmatrix}\to \begin{pmatrix}1&2&3&1\\0&-1&-1&-1\\0&0&0&0\end{pmatrix}$，（2 分）
所以，向量组 $\alpha_1,\alpha_2,\alpha_3,\alpha_4$ 的秩等于 2。（3 分）
4. 问 $a,b$ 为何值时，线性方程组 $\begin{cases}x_1-2x_2+x_3=1\\2x_1-3x_2+3x_3=2\\x_1+2x_2+ax_3=b\end{cases}$ 有无穷多解？并求其通解。
解　由于 $\begin{pmatrix}1&-2&1&1\\2&-3&3&2\\1&2&a&b\end{pmatrix}\to \begin{pmatrix}1&-2&1&1\\0&1&1&0\\0&0&a-5&b-1\end{pmatrix}$，
所以，当 $a=5,b=1$ 时，方程组有无穷多解。（2 分）
其通解为 $\begin{cases}x_1=1-3k\\x_2=-k\\x_3=k\end{cases}\quad k\in R$。（3 分）
5. 判定矩阵 $A=\begin{pmatrix}1&1&2\\1&2&1\\2&1&1\end{pmatrix}$ 是否与对角矩阵相似？说明原因。
解　由于 $|\lambda E-A|=\begin{vmatrix}\lambda-1&-1&-2\\-1&\lambda-2&-1\\-2&-1&\lambda-1\end{vmatrix}=\begin{vmatrix}\lambda+1&0&0\\-1&\lambda-2&-2\\-2&-1&\lambda-3\end{vmatrix}$
$=(\lambda+1)(\lambda^2-5\lambda+4)=(\lambda+1)(\lambda-1)(\lambda-4)$，（2 分）
所以，矩阵 $A$ 的特征值为 $-1,1,4$ 互不相同，$A$ 与对角矩阵相似。（3 分）
