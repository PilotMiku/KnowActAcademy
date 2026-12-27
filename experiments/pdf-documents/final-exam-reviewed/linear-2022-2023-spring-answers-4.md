八、解　矩阵 $A$ 的特征多项式为
$|\lambda E-A|=\begin{vmatrix}\lambda-4&-2&-b\\1&\lambda-1&-3\\0&0&\lambda-a\end{vmatrix}=(\lambda-a)(\lambda^2-5\lambda+6)=(\lambda-a)(\lambda-2)(\lambda-3)$。
$A$ 的特征值是 $\lambda_1=a,\lambda_2=2,\lambda_3=3$。当 $a\ne2$ 且 $a\ne3$ 时，矩阵 $A$ 必与对角矩阵相似。
当 $a=2$ 时，$\lambda=2$ 是 $A$ 的二重特征值，由于
$2E-A=\begin{pmatrix}-2&-2&-b\\1&1&-3\\0&0&0\end{pmatrix}\sim\begin{pmatrix}1&1&-3\\0&0&-b-6\\0&0&0\end{pmatrix}$，
所以 $b=-6$ 时，矩阵 $A$ 与对角矩阵相似。
当 $a=3$ 时，$\lambda=3$ 是 $A$ 的二重特征值，由于
$3E-A=\begin{pmatrix}-1&-2&-b\\1&2&-3\\0&0&0\end{pmatrix}\sim\begin{pmatrix}1&2&-3\\0&0&-b-3\\0&0&0\end{pmatrix}$，
所以 $b=-3$ 时，矩阵 $A$ 与对角矩阵相似。
综上，当 $a\ne2$ 且 $a\ne3$，或 $a=2,b=-6$，或 $a=3,b=-3$ 时，矩阵 $A$ 与对角矩阵相似。
九、解　设第 $n$ 年后甲、乙两公司的市场份额为 $x_n$ 和 $y_n$，记成向量 $\begin{pmatrix}x_n\\y_n\end{pmatrix}$。
（1）由条件可知 $\begin{pmatrix}x_{n+1}\\y_{n+1}\end{pmatrix}=A\begin{pmatrix}x_n\\y_n\end{pmatrix}$，其中 $A=\begin{pmatrix}\frac13&\frac35\\\frac23&\frac25\end{pmatrix}$。
$\begin{pmatrix}x_1\\y_1\end{pmatrix}=A\begin{pmatrix}\frac23\\\frac13\end{pmatrix}=\begin{pmatrix}\frac{19}{45}\\\frac{26}{45}\end{pmatrix}$，即一年后客户市场分配比例为 $19:26$。
（2）要使两公司在五年后份额不变，即求 $x_0,y_0$，使得 $\begin{pmatrix}x_0\\y_0\end{pmatrix}=A^5\begin{pmatrix}x_0\\y_0\end{pmatrix}$。
由 $|\lambda E-A|=\lambda^2-\frac{11}{15}\lambda-\frac4{15}=0$，得到矩阵 $A$ 的两个特征值 $\lambda_1=1,\lambda_2=-\frac4{15}$，对应特征向量分别为 $\xi_1=(9,10)^T$，$\xi_2=(1,-1)^T$。
令 $P=\begin{pmatrix}9&1\\10&-1\end{pmatrix}$，则 $P^{-1}AP=\Lambda=\begin{pmatrix}1&0\\0&-\frac4{15}\end{pmatrix}$，$A^5=P\Lambda^5P^{-1}$。
代入解得 $x_0:y_0=9:10$。因此，当起始年两公司的市场份额比为 $9:10$ 时，五年后各自的市场份额不变。
