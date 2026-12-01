四、所给向量组线性无关。
设 $c_0\xi+\displaystyle\sum_{i=1}^{s}c_i(\xi+\eta_i)=0$。两边左乘 $A$，由 $A\eta_i=0$ 且 $A\xi\ne0$，得到 $c_0+\displaystyle\sum_{i=1}^s c_i=0$。
代回原式即 $\displaystyle\sum_{i=1}^s c_i\eta_i=0$。基础解系线性无关，因此 $c_i=0$（$i=1,\ldots,s$），进而 $c_0=0$。
五、求基础解系和公共解。
（1）令 $x_3=s$、$x_4=t$，解（II）得到 $x_1=5s-3t$、$x_2=-3s+2t$。一组基础解系为
$(5,-3,1,0)^T,\qquad (-3,2,0,1)^T.$
（2）设（I）的解为 $x=u\alpha_1+v\alpha_2$，代入（II）得到
$\begin{pmatrix}-a-1&0\\ a+1&-a-1\end{pmatrix}\begin{pmatrix}u\\v\end{pmatrix}=0.$
系数行列式为 $(a+1)^2$。因此仅当 $a=-1$ 时存在非零公共解，此时系数矩阵为零，所有公共解为
$\displaystyle x=u(2,-1,1,1)^T+v(-1,2,4,7)^T,\qquad u,v\in\mathbb R.$
六、一个所求矩阵为
$U=\begin{pmatrix}2&-1&0&0\\-1&2&0&0\\0&0&3&-1\\0&0&-1&3\end{pmatrix}.$
分别平方两个对角块，可得 $U^2=A$。两块的特征值分别为 $1,3$ 和 $2,4$，均为正数，所以实对称矩阵 $U$ 正定。
七、$V$ 是线性空间，$T$ 是 $V$ 上的线性变换。
（1）$V$ 含零矩阵，矩阵相加和数乘都保留其固定的零元位置，所以 $V$ 是 $3\times3$ 实矩阵空间的线性子空间。
（2）左乘 $A$ 调换第一行与第三行，保留第二行。对任意 $X\in V$，
$\displaystyle AX=\begin{pmatrix}d&0&e\\0&c&0\\a&0&b\end{pmatrix}\in V.$
此外，对 $X,Y\in V$ 和实数 $\lambda,\mu$，有 $A(\lambda X+\mu Y)=\lambda AX+\mu AY$，故 $T$ 是线性变换。
