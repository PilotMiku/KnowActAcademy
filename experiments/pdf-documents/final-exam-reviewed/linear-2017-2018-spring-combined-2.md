四、（5 分）已知 4 阶矩阵 $A=\begin{pmatrix}1&0&1&1\\-2&1&3&-4\\3&-1&0&3\\-4&1&-3&-2\end{pmatrix}$。令 $U$ 是矩阵 $A$ 列向量的生成空间。试说明由与 $U$ 中所有向量都正交的向量所组成的集合构成线性空间，并求出该空间的一组基。
解　令该集合为 $S$，于是有 $S=\{x\mid A^Tx=0\}$，因为齐次线性方程组解集合构成线性空间，因此集合 $S$ 构成线性空间。
$A^T=\begin{pmatrix}1&-2&3&-4\\0&1&-1&1\\1&3&0&-3\\1&-4&3&-2\end{pmatrix}\to \begin{pmatrix}1&0&0&0\\0&1&0&-1\\0&0&1&-2\\0&0&0&0\end{pmatrix}$，
$\begin{cases}x_1=0,\\x_2=x_4,\\x_3=2x_4,\end{cases}$ 所以，$\begin{pmatrix}0\\1\\2\\1\end{pmatrix}$ 为 $S$ 的一组基。
五、（5 分）已知 5 阶方阵 $A$ 满足 $A^2=2A$ 且 $R(A)=3$，试给出理由说明矩阵 $A$ 是否可相似对角化。若能相似对角化，请写出与矩阵 $A$ 相似的对角矩阵。
解　由于 $A(2E-A)=O$ 且 $R(A)=3$，所以矩阵 $A$ 有特征值 $0,2$，而且满足 $R(A)+R(2E-A)=5$，于是矩阵 $A$ 有 5 个线性无关特征向量，因此矩阵 $A$ 能相似对角化。
因为 $R(A)=3$，所以矩阵 $A$ 的 5 个特征值为 $0,0,2,2,2$。
于是与矩阵 $A$ 相似的对角矩阵为 $\operatorname{Diag}(2,2,2,0,0)$。
六、（5 分）试利用二次型理论讨论二次方程
$f=2x^2-12xy+2y^2-8x+8y+5=0$
表示何种圆锥曲线（椭圆、抛物线、双曲线）。
解　$A=\begin{pmatrix}2&-6\\-6&2\end{pmatrix}$，$f=(x,y)A \begin{pmatrix}x\\y\end{pmatrix}+(-8,8)\begin{pmatrix}x\\y\end{pmatrix}+5$。
令 $\begin{pmatrix}x\\y\end{pmatrix}=\begin{pmatrix}-1/\sqrt2&1/\sqrt2\\1/\sqrt2&1/\sqrt2\end{pmatrix}\begin{pmatrix}u\\v\end{pmatrix}$，
因为 $\begin{pmatrix}-1/\sqrt2&1/\sqrt2\\1/\sqrt2&1/\sqrt2\end{pmatrix}^T \begin{pmatrix}2&-6\\-6&2\end{pmatrix}\begin{pmatrix}-1/\sqrt2&1/\sqrt2\\1/\sqrt2&1/\sqrt2\end{pmatrix}=\begin{pmatrix}8&0\\0&-4\end{pmatrix}$，
所以有 $f=(u,v)\begin{pmatrix}8&0\\0&-4\end{pmatrix}\begin{pmatrix}u\\v\end{pmatrix}+(16/\sqrt2,0)\begin{pmatrix}u\\v\end{pmatrix}+5$
$=8u^2-4v^2+8\sqrt2u+5=8(u+\sqrt2/2)^2-4v^2+1=0$。
因此二次方程 $f$ 表示双曲线。
