一、（5 分）设三阶矩阵 $A$ 与 $B$ 相似，$A$ 的伴随矩阵 $A^*$ 的特征值为 $-1,3,-3$，求 $\bigl||B|B^T\bigr|$。
解　$\bigl||B|B^T\bigr|=|B|^3|B^T|=|B|^4$。（1 分）
又由于，$|A^*|=(-1)\times3\times(-3)=9=|A|^2$，（3 分）
由矩阵 $A$ 与 $B$ 相似得 $|B|=|A|=\pm3$。（4 分）
所以，$\bigl||B|B^T\bigr|=|B|^3|B^T|=|B|^4=81$。（5 分）
二、（5 分）给出一个线性相关向量组，使其极大无关组是唯一的，并指出极大无关组和秩。
解　$\alpha_1=\begin{pmatrix}1\\0\end{pmatrix}$，$\alpha_2=\begin{pmatrix}0\\1\end{pmatrix}$，$\alpha_3=\begin{pmatrix}0\\0\end{pmatrix}$ 线性相关，（3 分）
$\alpha_1=\begin{pmatrix}1\\0\end{pmatrix}$，$\alpha_2=\begin{pmatrix}0\\1\end{pmatrix}$ 是向量组的唯一极大无关组，（4 分）
向量组的秩为 2。（5 分）
注：只要构造正确就给 3 分，给出极大无关组和秩各给 1 分。
三、（5 分）已知 $\alpha_1=(-4,-4,1,0)^T$，$\alpha_2=(12,6,0,1)^T$，$\alpha_3=(5,1,1,1)^T$ 都是线性方程组
$\begin{cases}x_1-2x_2-3x_3+x_4=1\\x_1-x_2+2x_3-4x_4=2\\ax_1+bx_2+cx_3+dx_4=e\end{cases}$
的解，求此方程组的通解。
解　由于 $\alpha_2-\alpha_1=(16,10,-1,1)^T$，$\alpha_3-\alpha_1=(9,5,0,1)^T$ 都是导出组的解，（1 分）
所以，系数矩阵的秩 $R(A)\le 2$。（2 分）
又由于 $A$ 中有二阶非零子式，所以 $R(A)=2$。（3 分）
所以，方程组的通解为
$x=\begin{pmatrix}-4\\-4\\1\\0\end{pmatrix}+k_1 \begin{pmatrix}16\\10\\-1\\1\end{pmatrix}+k_2 \begin{pmatrix}9\\5\\0\\1\end{pmatrix},\quad k_1,k_2\in R$。（5 分）
