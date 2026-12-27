四、（5 分）若矩阵 $A=\begin{pmatrix}2&2&0\\8&2&a\\0&0&6\end{pmatrix}$ 可相似对角化，试确定常数 $a$ 的值，进一步求出相似变换矩阵和对角矩阵。
解　由 $|\lambda E-A|=\begin{vmatrix}\lambda-2&-2&0\\-8&\lambda-2&-a\\0&0&\lambda-6\end{vmatrix}=(\lambda-6)^2(\lambda+2)=0\Rightarrow \lambda_1=\lambda_2=6,\ \lambda_3=-2$，
因为矩阵 $A$ 能相似对角化，所以 $\operatorname{Rank}(6E-A)=1$，进而可知 $a=0$。
通过计算可得，属于特征值 6 的两个线性无关特征向量为 $(0,0,1)^T,(1,2,0)^T$，
属于特征值 $-2$ 的特征向量为 $(1,-2,0)^T$。令 $P=\begin{pmatrix}0&1&1\\0&2&-2\\1&0&0\end{pmatrix}$，$D=\begin{pmatrix}6&0&0\\0&6&0\\0&0&-2\end{pmatrix}$，
则有 $P^{-1}AP=D$。
五、（5 分）所有 2 阶下三角矩阵组成的线性空间中，求线性变换 $\mathcal A(A)=A^*$ 在基 $\varepsilon_1=\begin{pmatrix}1&0\\0&0\end{pmatrix}$，$\varepsilon_2=\begin{pmatrix}0&0\\1&0\end{pmatrix}$，$\varepsilon_3=\begin{pmatrix}0&0\\0&1\end{pmatrix}$ 下的矩阵，其中 $A^*$ 为矩阵 $A$ 的伴随矩阵。
解　因为 $\mathcal A(\begin{pmatrix}a&0\\b&c\end{pmatrix})=\begin{pmatrix}c&0\\-b&a\end{pmatrix}$，所以 $\mathcal A(\varepsilon_1)=\varepsilon_3$，$\mathcal A(\varepsilon_2)=-\varepsilon_2$，$\mathcal A(\varepsilon_3)=\varepsilon_1$。
因为 $\mathcal A(\varepsilon_1)=\varepsilon_3=(\varepsilon_1,\varepsilon_2,\varepsilon_3)\begin{pmatrix}0\\0\\1\end{pmatrix}$，
$\mathcal A(\varepsilon_2)=-\varepsilon_2=(\varepsilon_1,\varepsilon_2,\varepsilon_3)\begin{pmatrix}0\\-1\\0\end{pmatrix}$，
$\mathcal A(\varepsilon_3)=\varepsilon_1=(\varepsilon_1,\varepsilon_2,\varepsilon_3)\begin{pmatrix}1\\0\\0\end{pmatrix}$，
所以 $\mathcal A(\varepsilon_1,\varepsilon_2,\varepsilon_3)=(\varepsilon_1,\varepsilon_2,\varepsilon_3)\begin{pmatrix}0&0&1\\0&-1&0\\1&0&0\end{pmatrix}$，
其中 $\begin{pmatrix}0&0&1\\0&-1&0\\1&0&0\end{pmatrix}$ 为线性变换 $\mathcal A$ 在基 $\varepsilon_1,\varepsilon_2,\varepsilon_3$ 下的矩阵。
六、（5 分）某个乡镇中，每年有 30% 的已婚男性离婚，20% 的单身男性结婚。现该乡镇中有 8000 位已婚男性和 2000 位单身男性。假设所有男性的总数为一常数，1 年后，有多少已婚男性和单身男性？2 年后呢？$n$ 年后呢？遥远的未来呢？
解　令 $A=\begin{pmatrix}0.7&0.2\\0.3&0.8\end{pmatrix}$，$x=\begin{pmatrix}8000\\2000\end{pmatrix}$，
于是 1 年后已婚男性和单身男性的人数为 $Ax=\begin{pmatrix}6000\\4000\end{pmatrix}$；
2 年后已婚男性和单身男性的人数为 $A^2x=\begin{pmatrix}5000\\5000\end{pmatrix}$；
$n$ 年后已婚男性和单身男性的人数为
$A^nx=\begin{pmatrix}2&-1\\3&1\end{pmatrix}\begin{pmatrix}1&0\\0&0.5^n\end{pmatrix}\begin{pmatrix}2&-1\\3&1\end{pmatrix}^{-1}x$
$=\begin{pmatrix}(\frac25+\frac{3}{5}2^{-n})8000+(\frac25-\frac{2}{5}2^{-n})2000\\(\frac35-\frac{3}{5}2^{-n})8000+(\frac35+\frac{2}{5}2^{-n})2000\end{pmatrix}$；
在遥远的未来，已婚男性和单身男性的人数为 $\begin{pmatrix}(\frac25)8000+(\frac25)2000\\(\frac35)8000+(\frac35)2000\end{pmatrix}=\begin{pmatrix}4000\\6000\end{pmatrix}$。
