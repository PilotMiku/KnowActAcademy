四、求线性方程组的通解
解　$B=\begin{bmatrix}2&1&-1&1&1\\4&2&-2&1&2\\2&1&-1&-1&1\end{bmatrix}\to\begin{bmatrix}2&1&-1&1&1\\0&0&0&-1&0\\0&0&0&-2&0\end{bmatrix}\to\begin{bmatrix}2&1&-1&0&1\\0&0&0&1&0\\0&0&0&0&0\end{bmatrix}$。
即得 $\begin{cases}2x=-y+z+1\\w=0\end{cases}$。
通解的参数形式为 $\begin{cases}x=-\frac12k_1+\frac12k_2+\frac12\\y=k_1\\z=k_2\\w=0\end{cases}$（$k_1,k_2$ 为任意常数）。
五、用正交变换化二次型为标准形
解　二次型的矩阵为 $A=\begin{pmatrix}3&4&-2\\4&3&2\\-2&2&6\end{pmatrix}$。
$A$ 的特征多项式为
$\begin{vmatrix}\lambda-3&-4&2\\-4&\lambda-3&-2\\2&-2&\lambda-6\end{vmatrix}=\begin{vmatrix}\lambda-3&-4&2\\\lambda-7&\lambda-7&0\\2&-2&\lambda-6\end{vmatrix}$
$=\begin{vmatrix}\lambda+1&-4&2\\0&\lambda-7&0\\4&-2&\lambda-6\end{vmatrix}=(\lambda-7)(\lambda^2-5\lambda-14)=(\lambda-7)^2(\lambda+2)$。
矩阵 $A$ 的特征值为 $\lambda_1=\lambda_2=7,\lambda_3=-2$。
由于 $7E-A=\begin{pmatrix}4&-4&2\\-4&4&-2\\2&-2&1\end{pmatrix}\to\begin{pmatrix}1&-1&\frac12\\0&0&0\\0&0&0\end{pmatrix}$，
属于特征值 $\lambda_1=\lambda_2=7$ 的特征向量可取为（续下页）
