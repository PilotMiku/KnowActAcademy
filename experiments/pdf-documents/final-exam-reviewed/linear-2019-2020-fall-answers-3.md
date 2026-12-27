四、解　因为矩阵 $A$ 与矩阵 $B$ 相似，所以存在可逆矩阵 $P$，满足 $A=P^{-1}BP$。于是
$R(A-2E)+R(A-E)=R(P^{-1}BP-2E)+R(P^{-1}BP-E)$
$=R(P^{-1}(B-2E)P)+R(P^{-1}(B-E)P)=R(B-2E)+R(B-E)$。
由于 $B-2E=\begin{pmatrix}-2&0&1\\0&-1&0\\1&0&-2\end{pmatrix}$，其秩等于 3，而 $B-E=\begin{pmatrix}-1&0&1\\0&0&0\\1&0&-1\end{pmatrix}$，其秩等于 1，所以 $R(A-2E)+R(A-E)=4$。
五、解　由 $F_{n+1}=F_n+F_{n-1}$ 可得
$\begin{pmatrix}F_{n+1}\\F_n\end{pmatrix}=\begin{pmatrix}1&1\\1&0\end{pmatrix}\begin{pmatrix}F_n\\F_{n-1}\end{pmatrix}$，即矩阵 $A=\begin{pmatrix}1&1\\1&0\end{pmatrix}$。
进一步，由 $\begin{pmatrix}F_{n+1}\\F_n\end{pmatrix}=A \begin{pmatrix}F_n\\F_{n-1}\end{pmatrix}$ 可推出
$\begin{pmatrix}F_{n+1}\\F_n\end{pmatrix}=A^n \begin{pmatrix}F_1\\F_0\end{pmatrix}=\begin{pmatrix}1&1\\1&0\end{pmatrix}^n \begin{pmatrix}1\\1\end{pmatrix}$。
因为 $\begin{pmatrix}1&1\\1&0\end{pmatrix}^n=\begin{pmatrix}\frac{1+\sqrt5}2&\frac{1-\sqrt5}2\\1&1\end{pmatrix}\begin{pmatrix}(\frac{1+\sqrt5}2)^n&0\\0&(\frac{1-\sqrt5}2)^n\end{pmatrix}\begin{pmatrix}\frac{1+\sqrt5}2&\frac{1-\sqrt5}2\\1&1\end{pmatrix}^{-1}$，
所以 $F_n=\dfrac1{\sqrt5}\left(\dfrac{1+\sqrt5}2\right)^{n+1}-\dfrac1{\sqrt5}\left(\dfrac{1-\sqrt5}2\right)^{n+1}$。
六、解　因为
$A(x,Ax,A^2x)=(Ax,A^2x,A^3x)=(Ax,A^2x,3Ax-2A^2x)$
所以有 $A(x,Ax,A^2x)=(x,Ax,A^2x)\begin{pmatrix}0&0&0\\1&0&3\\0&1&-2\end{pmatrix}$。
因为向量组 $x,Ax,A^2x$ 线性无关，所以矩阵 $A$ 相似于矩阵 $\begin{pmatrix}0&0&0\\1&0&3\\0&1&-2\end{pmatrix}$，进而它们有相同的特征值。由于 $\begin{pmatrix}0&0&0\\1&0&3\\0&1&-2\end{pmatrix}$ 有特征值 $\lambda_1=-3,\ \lambda_2=0,\ \lambda_3=1$，所以矩阵 $A$ 的特征值为 $\lambda_1=-3,\ \lambda_2=0,\ \lambda_3=1$。
七、解　由 $|a_{11}+a_{22}+a_{33}|<|a_{11}|+|a_{22}|+|a_{33}|$，可知 $a_{11},a_{22},a_{33}$ 中一定存在两个非零数，满足一个为正数，一个为负数。不妨设 $a_{11}>0,\ a_{22}<0$。
此时在二次型 $f=a_{11}x_1^2+a_{22}x_2^2+a_{33}x_3^2+2a_{12}x_1x_2+2a_{13}x_1x_3+2a_{23}x_2x_3$ 中，一方面，若取 $x=\begin{pmatrix}1\\0\\0\end{pmatrix}$，则 $f=a_{11}>0$；另一方面，若取 $x=\begin{pmatrix}0\\1\\0\end{pmatrix}$，则 $f=a_{22}<0$。因此，二次型既不正定，也不负定。
八、解　经计算，矩阵 $A$ 可正交合同对角化为
$\begin{pmatrix}\frac1{\sqrt2}&0&-\frac1{\sqrt2}\\0&1&0\\\frac1{\sqrt2}&0&\frac1{\sqrt2}\end{pmatrix}^T A\begin{pmatrix}\frac1{\sqrt2}&0&-\frac1{\sqrt2}\\0&1&0\\\frac1{\sqrt2}&0&\frac1{\sqrt2}\end{pmatrix}=\begin{pmatrix}1&0&0\\0&4&0\\0&0&9\end{pmatrix}$，
于是 $A=\begin{pmatrix}\frac1{\sqrt2}&0&-\frac1{\sqrt2}\\0&1&0\\\frac1{\sqrt2}&0&\frac1{\sqrt2}\end{pmatrix}\begin{pmatrix}1&0&0\\0&4&0\\0&0&9\end{pmatrix}\begin{pmatrix}\frac1{\sqrt2}&0&-\frac1{\sqrt2}\\0&1&0\\\frac1{\sqrt2}&0&\frac1{\sqrt2}\end{pmatrix}^T$。
若令 $B=\begin{pmatrix}\frac1{\sqrt2}&0&-\frac1{\sqrt2}\\0&1&0\\\frac1{\sqrt2}&0&\frac1{\sqrt2}\end{pmatrix}\begin{pmatrix}1&0&0\\0&2&0\\0&0&3\end{pmatrix}\begin{pmatrix}\frac1{\sqrt2}&0&-\frac1{\sqrt2}\\0&1&0\\\frac1{\sqrt2}&0&\frac1{\sqrt2}\end{pmatrix}^T=\begin{pmatrix}2&0&-1\\0&2&0\\-1&0&2\end{pmatrix}$，
那么矩阵 $B$ 是正定矩阵，且满足 $B^2=A$。
九、证明
设 $A_{m\times n}x=\theta$ 与 $B_{s\times n}x=\theta$ 同解，那么
$A_{m\times n}x=\theta$，$B_{s\times n}x=\theta$ 与 $\begin{pmatrix}A_{m\times{}n}\\B_{s\times{}n}\end{pmatrix}x=\begin{pmatrix}\theta\\\theta\end{pmatrix}$ 同解，于是
$R(A_{m\times n})=R(B_{s\times n})=R(\begin{pmatrix}A_{m\times{}n}\\B_{s\times{}n}\end{pmatrix})$，进而可以证明出 $A_{m\times n}$ 与 $B_{s\times n}$ 的行向量组等价。
反过来，若 $A_{m\times n}$ 与 $B_{s\times n}$ 的行向量组等价，则存在矩阵 $P$ 和矩阵 $Q$，使得 $PA=B$ 和 $QB=A$，显然，$A_{m\times n}x=\theta$ 与 $B_{s\times n}x=\theta$ 同解。
