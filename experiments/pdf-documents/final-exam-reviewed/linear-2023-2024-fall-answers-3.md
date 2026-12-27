六、（续）
$T(A+B)=\begin{pmatrix}d_1+d_2&-b_1-b_2\\-c_1-c_2&a_1+a_2\end{pmatrix}=\begin{pmatrix}d_1&-b_1\\-c_1&a_1\end{pmatrix}+\begin{pmatrix}d_2&-b_2\\-c_2&a_2\end{pmatrix}=T(A)+T(B)$。（5 分）
$T(kA)=\begin{pmatrix}kd_1&-kb_1\\-kc_1&ka_1\end{pmatrix}=k\begin{pmatrix}d_1&-b_1\\-c_1&a_1\end{pmatrix}=kT(A)$，
所以 $T$ 是 $R^{2\times2}$ 上的线性变换。（10 分）
七、证　$n$ 维列向量 $\alpha_1,\alpha_2,\cdots,\alpha_n$ 线性无关 $\Leftrightarrow |A|=|\alpha_1,\alpha_2,\cdots,\alpha_n|\ne0$。（4 分）
又 $A^TA=\begin{pmatrix}\alpha_1^T\\\alpha_2^T\\\vdots\\\alpha_n^T\end{pmatrix}(\alpha_1,\alpha_2,\cdots,\alpha_n)=(\alpha_i^T\alpha_j)_{n\times n}$，则 $D=|A^TA|=|A|^2$。（8 分）
即 $|A|\ne0\Leftrightarrow D\ne0$。（10 分）
八、解　（1）矩阵 $A$ 和 $B$ 是同型矩阵，矩阵 $A$ 和 $B$ 等价 $\Leftrightarrow R(A)=R(B)=2$。（3 分）
$\begin{vmatrix}1&0\\-1&-1\end{vmatrix}=-1\ne0$，$|A|=\begin{vmatrix}1&0&1\\-1&-1&1\\0&2&a\end{vmatrix}=-a-4=0\Rightarrow a=-4$。（5 分）
（2）当矩阵 $A$ 和 $B$ 等价时，
$A=\begin{pmatrix}1&0&1\\-1&-1&1\\0&2&-4\end{pmatrix}\to\begin{pmatrix}1&0&1\\0&-1&2\\0&2&-4\end{pmatrix}\to\begin{pmatrix}1&0&1\\0&-1&2\\0&0&0\end{pmatrix}\to B$。
$P=\begin{pmatrix}1&1&0\\0&1&0\\0&0&1\end{pmatrix}\begin{pmatrix}1&0&0\\0&1&0\\0&2&1\end{pmatrix}\begin{pmatrix}1&0&0\\1&1&0\\0&0&1\end{pmatrix}=\begin{pmatrix}2&1&0\\1&1&0\\2&2&1\end{pmatrix}$。（10 分）
九、解　（1）由题知 $Ax=0$ 与 $\begin{pmatrix}A\\B^T\end{pmatrix}x=0$ 同解，故 $r\begin{pmatrix}A\\B^T\end{pmatrix}=r(A)=2$。（3 分）
又由 $\begin{pmatrix}A\\B^T\end{pmatrix}=\begin{pmatrix}0&1&a\\1&0&1\\1&1&b\\1&1&2\end{pmatrix}\to\begin{pmatrix}1&0&1\\0&1&a\\0&0&b-a-1\\0&0&1-a\end{pmatrix}$，故 $a=1,b=2$。（5 分）
