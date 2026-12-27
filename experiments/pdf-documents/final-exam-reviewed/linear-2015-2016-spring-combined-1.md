一、（5 分）设 $A=\begin{pmatrix}1&4&5\\0&2&3\\0&0&-1\end{pmatrix}$，求 $A^{-1}$ 的伴随矩阵 $(A^{-1})^*$。
解　由已知有 $|A|=-2$，$|A^{-1}|=-\dfrac12$。（2 分）
所以有 $(A^{-1})^*=|A^{-1}|(A^{-1})^{-1}=-\dfrac12 A$。（5 分）
即 $(A^{-1})^*=-\dfrac12 \begin{pmatrix}1&4&5\\0&2&3\\0&0&-1\end{pmatrix}$。
二、（5 分）已知向量组 $\alpha_1=\begin{pmatrix}1\\1\\-4\end{pmatrix}$，$\alpha_2=\begin{pmatrix}3\\5\\a\end{pmatrix}$，$\alpha_3=\begin{pmatrix}-1\\b\\4\end{pmatrix}$ 与向量组 $\beta_1=\begin{pmatrix}1\\2\\3\end{pmatrix}$，$\beta_2=\begin{pmatrix}2\\3\\-1\end{pmatrix}$，$\beta_3=\begin{pmatrix}1\\3\\10\end{pmatrix}$ 等价，求参数 $a,b$ 的值。
解　由于
$(\beta_1,\beta_2,\beta_3,\alpha_1,\alpha_2,\alpha_3)=\begin{pmatrix}1&2&1&1&3&-1\\2&3&3&1&5&b\\3&-1&10&-4&a&4\end{pmatrix}$
$\to \begin{pmatrix}1&2&1&1&3&-1\\0&-1&1&-1&-1&b+2\\0&-7&7&-7&a-9&7\end{pmatrix}\to \begin{pmatrix}1&2&1&1&3&-1\\0&-1&1&-1&-1&b+2\\0&0&0&0&a-2&-7-7b\end{pmatrix}$（3 分）
所以，$a=2$，$b=-1$。（5 分）
三、（5 分）设 $b\ne 0$，已知 $\alpha_1,\alpha_2,\alpha_3$ 都是线性方程组 $Ax=b$ 的解，且 $\alpha_1+\alpha_2=(1,2,3)^T$，$\alpha_2+\alpha_3=(1,1,1)^T$，$\alpha_3+\alpha_1=(1,-1,2)^T$，求此方程组的通解。
解　由于 $\alpha_1-\alpha_3=(0,1,2)^T$ 和 $\alpha_2-\alpha_3=(0,3,1)^T$ 是导出组的解，且线性无关，所以方程组系数矩阵的秩 $R(A)=1$，且齐次方程解空间是二维的。（2 分）
所以，$\alpha_1-\alpha_3$ 和 $\alpha_2-\alpha_3$ 是齐次方程组的基础解系。（3 分）
$\dfrac{\alpha_1+\alpha_2}{2}=(1/2,1,3/2)^T$ 是方程组的一个特解。（4 分）
所以，方程组的通解为
$x=\begin{pmatrix}1/2\\1\\3/2\end{pmatrix}+k_1 \begin{pmatrix}0\\1\\2\end{pmatrix}+k_2 \begin{pmatrix}0\\3\\1\end{pmatrix},\quad k_1,k_2\in R$。（5 分）
注：答案不唯一。
