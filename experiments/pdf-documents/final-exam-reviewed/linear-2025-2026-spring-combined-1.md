一、填空题（每题 4 分，共 40 分）
1. 已知四阶行列式 $D=|a_{ij}|=4$，其中 $a_{11}=k$，$a_{1j}=1\ (j=2,3,4)$，代数余子式 $A_{1j}=1\ (j=1,2,3,4)$，则 $k=\underline{1}$。
2. 设 $A$ 为 100 阶矩阵，且对任何 100 维非零列向量 $x$，均有 $Ax\ne\mathbf{0}$，则 $A$ 的秩为 $\underline{100}$。
3. 设 $4\times 5$ 矩阵 $A$ 的秩为 2，则 $Ax=\mathbf{0}$ 的解空间的维数为 $\underline{3}$。
4. 设二次型 $f(x_1,x_2,x_3)=x_1^2+ax_2^2+x_3^2+2x_1x_2+2ax_1x_3+2x_2x_3$ 的正、负惯性指数相同，则 $a=\underline{-2}$。
5. 设 $A=\begin{pmatrix}1&2&-2\\2&1&2\\3&0&4\end{pmatrix}$，$x=\begin{pmatrix}a\\1\\1\end{pmatrix}$，已知 $Ax$ 与 $x$ 线性相关，$a=\underline{-1}$。
6. 设 $A$ 是 $n$ 阶矩阵，$\alpha,\beta$ 是 $n$ 维列向量，已知 $|A|=1$，$\begin{vmatrix}A&\alpha\\\beta^T&2\end{vmatrix}=0$，则 $\begin{vmatrix}A&\alpha\\\beta^T&4\end{vmatrix}=\underline{2}$。
7. 设三阶非零矩阵 $A$ 相似于一个对角矩阵，且任意三维列向量均是 $A^*x=\mathbf{0}$ 的解，其中 $A^*$ 是 $A$ 的伴随矩阵，则 $A$ 的非零特征值的个数为 $\underline{1}$。
8. 设 4 阶方阵 $A$ 的行列式 $|A|=2$，$A$ 的一个特征值为 2，则 $(A^*)^*$ 的一个特征值为 $\underline{8}$。
9. 设 $A_{n\times n}$ 与 $B_{m\times m}$ 均可逆，则 $\begin{pmatrix}A&O\\O&B\end{pmatrix}^{-1}=\underline{\begin{pmatrix}A^{-1}&O\\O&B^{-1}\end{pmatrix}}$。
10. 设矩阵 $A=\begin{pmatrix}1&2&3\\4&5&6\end{pmatrix}$，先将 $A$ 的第 1 列的 2 倍加到第 2 列，再交换第 1、2 列得到矩阵 $B$，若 $B=AP$，则 $P=\underline{\begin{pmatrix}2&1&0\\1&0&0\\0&0&1\end{pmatrix}}$。
二、（10 分）已知矩阵 $A=\begin{pmatrix}1&3&2&3&4\\-2&4&6&5&0\\1&3&2&6&-2\\0&1&1&2&-1\end{pmatrix}$，求其列向量组的一个极大无关组，并把其余的向量用该极大无关组线性表示。
解　记列向量 $\alpha_1=\begin{pmatrix}1\\-2\\1\\0\end{pmatrix}$，$\alpha_2=\begin{pmatrix}3\\4\\3\\1\end{pmatrix}$，$\alpha_3=\begin{pmatrix}2\\6\\2\\1\end{pmatrix}$，$\alpha_4=\begin{pmatrix}3\\5\\6\\2\end{pmatrix}$，$\alpha_5=\begin{pmatrix}4\\0\\-2\\-1\end{pmatrix}$。
对 $A$ 做初等行变换化为行最简形
$A=\begin{pmatrix}1&3&2&3&4\\-2&4&6&5&0\\1&3&2&6&-2\\0&1&1&2&-1\end{pmatrix}\to\begin{pmatrix}1&0&-1&0&1\\0&1&1&0&3\\0&0&0&1&-2\\0&0&0&0&0\end{pmatrix}.$
极大无关组为 $\alpha_1,\alpha_2,\alpha_4$。其余向量可表示为 $\alpha_3=-\alpha_1+\alpha_2$，$\alpha_5=\alpha_1+3\alpha_2-2\alpha_4$。
三、（10 分）计算行列式
$D=\begin{vmatrix}-a_1&a_1&0&\cdots&0&0&0\\0&-a_2&a_2&\cdots&0&0&0\\\vdots&\vdots&\vdots&&\vdots&\vdots&\vdots\\0&0&0&\cdots&-a_{n-1}&a_{n-1}&0\\0&0&0&\cdots&0&-a_n&a_n\\1&1&1&\cdots&1&1&1\end{vmatrix}.$
解　将前 $n$ 列都加到最后一列，再按最后一列展开，得
$D=\begin{vmatrix}-a_1&a_1&0&\cdots&0&0&0\\0&-a_2&a_2&\cdots&0&0&0\\\vdots&\vdots&\vdots&&\vdots&\vdots&\vdots\\0&0&0&\cdots&-a_{n-1}&a_{n-1}&0\\0&0&0&\cdots&0&-a_n&0\\1&1&1&\cdots&1&1&n+1\end{vmatrix}$
$=(n+1)\begin{vmatrix}-a_1&a_1&&&\\&-a_2&a_2&&\\&&\ddots&\ddots&\\&&&-a_{n-1}&a_{n-1}\\&&&&-a_n\end{vmatrix}$
$=(-1)^n(n+1)a_1a_2\cdots a_n.$
