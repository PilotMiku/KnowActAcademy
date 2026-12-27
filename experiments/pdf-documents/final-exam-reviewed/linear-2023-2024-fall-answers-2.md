二、（续）$X=\begin{bmatrix}0&\frac23&\frac13\\-1&\frac23&\frac13\\0&-\frac13&\frac13\end{bmatrix}\begin{bmatrix}1&-1\\2&0\\1&-1\end{bmatrix}=\begin{bmatrix}3&-1\\2&0\\1&-1\end{bmatrix}$。（10 分）
校注：原答案乘式中 $B$ 的末行印成 $(1,-1)$，题面为 $(5,-3)$，结果按题面计算。
三、解　向量组 $\alpha_1,\alpha_2,\alpha_3$ 线性相关，故 $R(\alpha_1,\alpha_2,\alpha_3)<3$，故 $\begin{vmatrix}a&1&1\\1&a&1\\1&1&a\end{vmatrix}=0$，得 $a=1$ 或 $-2$。（3 分）
当 $a=1$ 时，$\alpha_1,\alpha_2$ 线性相关，与题意矛盾，故 $a=-2$。（5 分）
又 $\begin{vmatrix}a&1&1\\1&a&1\\-1&-1&b\end{vmatrix}=\begin{vmatrix}-2&1&1\\1&-2&1\\-1&-1&b\end{vmatrix}=0$，得 $b=2$。
$R(\alpha_1,\alpha_2,\alpha_3)=R(\alpha_1,\alpha_2)=R(\alpha_1,\alpha_3)=R(\alpha_2,\alpha_3)=2$，向量组线性相关，但任意两个均线性无关。综上，$a=-2,b=2$。（10 分）
四、解　由于任意两个二阶实对称矩阵的和还是二阶实对称矩阵，数乘二阶实对称矩阵还是二阶实对称矩阵，即 $V$ 对线性运算封闭，所以 $V$ 是 $R^{2\times2}$ 的子空间。
校注：原答案此段的“二阶实对称矩阵”按题意应为“二阶上三角矩阵”。
对任意 $A=\begin{pmatrix}a_{11}&a_{12}\\0&a_{22}\end{pmatrix}$，$B=\begin{pmatrix}b_{11}&b_{12}\\0&b_{22}\end{pmatrix}\in V$，定义内积 $[A,B]=a_{11}b_{11}+a_{12}b_{12}+a_{22}b_{22}$。
显然满足 $[A,B]=[B,A]$，$[kA,B]=k[A,B]$，$[A,A]\ge0$ 且 $[A,A]=0$ 当且仅当 $A=0$。
$A_1=\begin{pmatrix}1&0\\0&0\end{pmatrix}$，$A_2=\begin{pmatrix}0&1\\0&0\end{pmatrix}$，$A_3=\begin{pmatrix}0&0\\0&1\end{pmatrix}$ 就是 $V$ 的一组正交基。
五、解　$B=\begin{pmatrix}1\\2\\3\end{pmatrix}(3\quad2\quad1)=\begin{pmatrix}3&2&1\\6&4&2\\9&6&3\end{pmatrix}$。（3 分）
$A+AB=A(E+B)$，$|E+B|=\begin{vmatrix}4&2&1\\6&5&2\\9&6&4\end{vmatrix}=11\ne0$，所以 $E+B$ 可逆。（7 分）
故 $R(A)=R(A+AB)=1\Rightarrow t=2$。（10 分）
六、解　设 $A=\begin{pmatrix}a_1&b_1\\c_1&d_1\end{pmatrix}$，$B=\begin{pmatrix}a_2&b_2\\c_2&d_2\end{pmatrix}\in R^{2\times2}$，$k\in R$，
