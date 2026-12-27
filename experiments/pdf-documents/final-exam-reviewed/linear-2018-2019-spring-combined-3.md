四、（4 分）已知向量组 $\alpha_1=(1,2,-1,2)^T$，$\alpha_2=(2,3,1,3)^T$，$\alpha_3=(1,1,2,a)^T$ 线性相关，求 $a$ 的值和此向量组的一个极大线性无关向量组。
解　由于 $(\alpha_1,\alpha_2,\alpha_3)=\begin{pmatrix}1&2&1\\2&3&1\\-1&1&2\\2&3&a\end{pmatrix}\to \begin{pmatrix}1&2&1\\0&-1&-1\\0&0&0\\0&0&a-1\end{pmatrix}$，（2 分）
所以，$a=1$，$\alpha_1,\alpha_2$ 是一个极大线性无关向量组。（4 分）
五、（4 分）设 $R(A)=1$，$\alpha_1=(1,1,2)^T$，$\alpha_2=(2,1,3)^T$，$\alpha_3=(3,2,1)^T$ 都是线性方程组 $Ax=\beta$ 的解，求线性方程组 $Ax=\beta$ 的通解。
解　由于 $R(A)=1$，所以 $Ax=0$ 的解空间是 2 维的，其基础解系可取为
$\beta_1=\alpha_2-\alpha_1=(1,0,1)^T$，$\beta_2=\alpha_3-\alpha_1=(2,1,-1)^T$。（2 分）
所以，线性方程组 $Ax=\beta$ 的通解为
$x=\alpha_1+k_1\beta_1+k_2\beta_2,\quad k_1,k_2\in R$。（4 分）
六、（5 分）设 3 阶实对称矩阵 $A$ 的秩等于 1，且 $|A-E|=0$，向量 $\alpha_1=(1,1,1)^T$，$\alpha_2=(1,-1,0)^T$，$\alpha_3=(1,0,-1)^T$，$\alpha_4=(0,1,-1)^T$ 都是 $A$ 的特征向量，求矩阵 $A$。
解　由已知可得 $A$ 的特征值为 $\lambda_1=1$，$\lambda_2=\lambda_3=0$。（1 分）
由于 $A$ 的不同特征值的特征向量正交，所以 $\alpha_1=(1,1,1)^T$ 是属于特征值 $\lambda_1=1$ 的特征向量。（2 分）
将 $\alpha_2,\alpha_3$ 规范正交化得 $\beta_2=(\dfrac1{\sqrt2},-\dfrac1{\sqrt2},0)^T$，$\beta_3=(\dfrac1{\sqrt6},\dfrac1{\sqrt6},-\dfrac2{\sqrt6})^T$。（3 分）
将 $\alpha_1$ 单位化得正交矩阵 $Q=\begin{pmatrix}\frac1{\sqrt3}&\frac1{\sqrt2}&\frac1{\sqrt6}\\\frac1{\sqrt3}&-\frac1{\sqrt2}&\frac1{\sqrt6}\\\frac1{\sqrt3}&0&-\frac2{\sqrt6}\end{pmatrix}$。
$A=\begin{pmatrix}\frac1{\sqrt3}&\frac1{\sqrt2}&\frac1{\sqrt6}\\\frac1{\sqrt3}&-\frac1{\sqrt2}&\frac1{\sqrt6}\\\frac1{\sqrt3}&0&-\frac2{\sqrt6}\end{pmatrix}\begin{pmatrix}1&0&0\\0&0&0\\0&0&0\end{pmatrix}\begin{pmatrix}\frac1{\sqrt3}&\frac1{\sqrt3}&\frac1{\sqrt3}\\\frac1{\sqrt2}&-\frac1{\sqrt2}&0\\\frac1{\sqrt6}&\frac1{\sqrt6}&-\frac2{\sqrt6}\end{pmatrix}^T=\dfrac13 \begin{pmatrix}1&1&1\\1&1&1\\1&1&1\end{pmatrix}$。（5 分）
校注：原答案最后一个矩阵已是 $Q^T$，其右上角多印了一个转置符号。应按 $A=Q\operatorname{diag}(1,0,0)Q^T$ 计算。
七、（5 分）设 $Q=\dfrac13 \begin{pmatrix}2&2&1\\-1&2&-2\\-2&1&2\end{pmatrix}$，若二次型 $f(x_1,x_2,x_3)=x^TAx$ 经过正交变换 $x=Qy$ 变成标准形 $f=y_1^2-y_2^2$，求 $f(1,2,1)$ 的值。
解　由于 $x=Qy$，所以 $x=(1,2,1)^T$ 时，有
$y=Q^Tx=\dfrac13 \begin{pmatrix}2&-1&-2\\2&2&1\\1&-2&2\end{pmatrix}\begin{pmatrix}1\\2\\1\end{pmatrix}=\begin{pmatrix}-2/3\\7/3\\-1/3\end{pmatrix}$。（3 分）
所以，$f(1,2,1)=\dfrac49-\dfrac{49}9=-5$。（5 分）
