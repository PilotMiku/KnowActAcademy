一、1. 解　$\begin{vmatrix}6a_{11}&-10a_{13}&-2a_{12}\\-3a_{21}&5a_{23}&a_{22}\\9a_{31}&-15a_{33}&-3a_{32}\end{vmatrix}=(-3)\cdot5\cdot(-2)\cdot(-3)\begin{vmatrix}a_{11}&a_{13}&a_{12}\\a_{21}&a_{23}&a_{22}\\a_{31}&a_{33}&a_{32}\end{vmatrix}=90$。
2. 解　$E(2+3(4))=\begin{pmatrix}1&0&0\\0&1&4\\0&0&1\end{pmatrix}$，
$AE(2+3(4))=\begin{pmatrix}a_{11}&a_{12}&a_{13}+4a_{12}\\a_{21}&a_{22}&a_{23}+4a_{22}\\a_{31}&a_{32}&a_{33}+4a_{32}\end{pmatrix}$。
3. 解　$A\sim\begin{pmatrix}1&0&-1&0&-1\\0&1&0&0&0\\0&0&0&1&0\\0&0&0&0&0\end{pmatrix}$，所以 $R(A)=3$。最高阶非零子式为 $\begin{vmatrix}1&0&-1\\2&1&2\\1&2&1\end{vmatrix}=-6$。
二、1. 解　$A=\begin{pmatrix}-1&-t&1\\-t&-1&-2\\1&-2&-5\end{pmatrix}$，$\begin{vmatrix}-1&-t\\-t&-1\end{vmatrix}>0\Rightarrow-1<t<1$，
$|A|=5t^2+4t<0\Rightarrow-\frac45<t<0$。所以，当 $-\frac45<t<0$ 时，二次型为负定二次型。
2. 解　$(\alpha_1+\alpha_2+2\alpha_3,2\alpha_1-\alpha_2+3\alpha_3,3\alpha_1+\alpha_2+2\alpha_3)=(\alpha_1,\alpha_2,\alpha_3)\begin{pmatrix}1&2&3\\1&-1&1\\2&3&2\end{pmatrix}$，
因为 $\begin{vmatrix}1&2&3\\1&-1&1\\2&3&2\end{vmatrix}=10\ne0$，故两个向量组等价，进而同秩，所以 $\alpha_1,\alpha_2,\alpha_3$ 也线性无关。
或，因为题中向量组可由 $\alpha_1,\alpha_2,\alpha_3$ 线性表示，故 $\alpha_1,\alpha_2,\alpha_3$ 的秩大于等于 3，即 3。
3. 解　首先，显然有 $[\alpha,\beta]=[\beta,\alpha]$；其次，$[\alpha+\beta,\gamma]=[\alpha,\gamma]+[\beta,\gamma]$，$[k\alpha,\beta]=k[\alpha,\beta]$。
最后，$[\alpha,\alpha]=a_1^2+2a_2^2+3a_3^2\ge0$，且仅当 $\alpha=0$ 时 $[\alpha,\alpha]=0$，因此 $[\alpha,\beta]$ 构成 $R^3$ 上的内积。
三、1. 解　因为 $A$ 为 3 阶负定矩阵，所以 $|A|<0$，特征值都小于 0，故 $A^*$ 的特征值 $|A|/\lambda>0$，于是从 $(A^*)^4-5(A^*)^2+4E=O$ 可知 $A^*$ 的特征值为 1 或 2。
即 $A^*$ 的全部特征值可能为 $(1,1,1)$、$(1,1,2)$、$(1,2,2)$、$(2,2,2)$，于是 $|A^*-2E|=-1$ 或 $|A^*-2E|=0$。
2. 解　首先由相似矩阵有相同的迹可得 $z=2$。由题可知特征值 2 的代数重数与几何重数都是 2，进而 $R(2E-A)=1$，
$2E-A=\begin{pmatrix}1&-1&0\\-x&0&-y\\1&-1&0\end{pmatrix}\sim\begin{pmatrix}1&-1&0\\0&-x&-y\\0&0&0\end{pmatrix}$，所以 $x=y=0$。
3. 解　$\mathcal A(f(x)+g(x))=f(x+1)+g(x+1)=\mathcal A(f(x))+\mathcal A(g(x))$，
$\mathcal A(kf(x))=kf(x+1)=k\mathcal A(f(x))$，所以 $\mathcal A$ 是线性变换。
$\mathcal A(1)=1$，$\mathcal A(x)=x+1$，$\mathcal A(x^2)=x^2+2x+1$，
所以有 $\mathcal A(1,x,x^2)=(1,x,x^2)\begin{pmatrix}1&1&1\\0&1&2\\0&0&1\end{pmatrix}$。
