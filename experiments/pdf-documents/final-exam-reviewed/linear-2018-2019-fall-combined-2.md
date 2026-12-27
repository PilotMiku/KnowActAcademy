四、（5 分）已知 7 元线性方程组 $Ax=\beta$ 无解，以增广矩阵 $(A\ \beta)$ 为系数矩阵的齐次线性方程组的解空间维数是 3。
求齐次线性方程组 $Ax=\theta$ 的解空间的维数。
解　因为 8 元齐次线性方程组 $(A\ \beta)x=\theta$ 的解空间维数是 3，
所以矩阵 $(A\ \beta)$ 的秩为 5。
因为 $Ax=\beta$ 无解，所以矩阵 $A$ 的秩等于 4，
进而 7 元齐次线性方程组 $Ax=\theta$ 的解空间的维数是 3。
五、（5 分）设 $A$ 为 3 阶正定矩阵，满足 $(A-E)(A-2E)(A+3E)=O$，已知 3 元线性方程组 $Ax=x$ 至少存在两个线性无关解向量，试写出二次型 $x^TAx$ 用正交变换 $x=Qy$ 所化出的标准形，并说明理由。
解　因为矩阵 $A$ 是正定的，因此其特征值可能为
$1,1,1$；$1,1,2$；$1,2,2$；$2,2,2$ 这四种可能。
因为 $Ax=x$ 至少存在两个线性无关解向量，所以矩阵 $A$ 有 1 为特征值，且代数重数大于等于 2，从而矩阵 $A$ 的特征值可能为 $1,1,1$ 或 $1,1,2$。
于是二次型 $x^TAx$ 用正交变换 $x=Qy$ 所化出的标准形可能为
$y_1^2+y_2^2+y_3^2$ 或 $y_1^2+y_2^2+2y_3^2$。
六、（5 分）已知在以 $O$ 为原点的平面直角坐标系 $O-XY$ 中，点 $P,Q,R$ 的坐标分别为 $(2,2)^T$，$(1,3)^T$，$(4,8)^T$。现以 $\overrightarrow{OP}$ 和 $\overrightarrow{OQ}$ 为基向量，求：
（1）点 $R$ 在基 $\{\overrightarrow{OP},\overrightarrow{OQ}\}$ 下的坐标；
（2）除原点以外，是否存在其它的点，使得它们在基 $\{\overrightarrow{OP},\overrightarrow{OQ}\}$ 和基 $\{(1,0)^T,(0,1)^T\}$ 下的坐标相同，请说明理由。
解　令 $\varepsilon_1=\begin{pmatrix}1\\0\end{pmatrix}$，$\varepsilon_2=\begin{pmatrix}0\\1\end{pmatrix}$，于是 $\{\overrightarrow{OP},\overrightarrow{OQ}\}=\{\varepsilon_1,\varepsilon_2\}\begin{pmatrix}2&1\\2&3\end{pmatrix}$，进而
$\overrightarrow{OR}=(\varepsilon_1,\varepsilon_2)\begin{pmatrix}4\\8\end{pmatrix}=\{\overrightarrow{OP},\overrightarrow{OQ}\}\begin{pmatrix}2&1\\2&3\end{pmatrix}^{-1}\begin{pmatrix}4\\8\end{pmatrix}$
$=\{\overrightarrow{OP},\overrightarrow{OQ}\}\begin{pmatrix}3/4&-1/4\\-1/2&1/2\end{pmatrix}\begin{pmatrix}4\\8\end{pmatrix}=\{\overrightarrow{OP},\overrightarrow{OQ}\}\begin{pmatrix}1\\2\end{pmatrix}$。
设 $\begin{pmatrix}2&1\\2&3\end{pmatrix}^{-1}\begin{pmatrix}x\\y\end{pmatrix}=\begin{pmatrix}x\\y\end{pmatrix}$ 或者 $\begin{pmatrix}2&1\\2&3\end{pmatrix}\begin{pmatrix}x\\y\end{pmatrix}=\begin{pmatrix}x\\y\end{pmatrix}\Rightarrow \begin{pmatrix}1&1\\2&2\end{pmatrix}\begin{pmatrix}x\\y\end{pmatrix}=\theta$。
因为该齐次线性方程组存在非零解，所以存在这样的点，其在这两个基中的坐标相同，例如 $(k,-k)^T,k\in\mathbb R$。
