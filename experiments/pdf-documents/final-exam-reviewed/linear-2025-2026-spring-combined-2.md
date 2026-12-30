四、（10 分）已知矩阵方程满足 $X(E-B^{-1}C)^TB^T=E$，其中 $E$ 是三阶单位矩阵，
$B=\begin{pmatrix}3&1&0\\4&0&4\\4&2&2\end{pmatrix}$，$C=\begin{pmatrix}1&0&1\\2&1&2\\1&2&1\end{pmatrix}$，求矩阵 $X$。
解　$X(E-B^{-1}C)^TB^T=E$ $\iff X\bigl(B(E-B^{-1}C)\bigr)^T=E$ $\iff X(B-C)^T=E$。
$B-C=\begin{pmatrix}2&1&-1\\2&-1&2\\3&0&1\end{pmatrix}$，$\left|(B-C)^T\right|=|B-C|\ne0$，$(B-C)^T$ 可逆。
$X=\bigl((B-C)^T\bigr)^{-1}=\left(\begin{pmatrix}2&1&-1\\2&-1&2\\3&0&1\end{pmatrix}^{T}\right)^{-1}=\begin{pmatrix}1&-4&-3\\1&-5&-3\\-1&6&4\end{pmatrix}.$
五、（10 分）已知非齐次线性方程组
$\begin{cases}x_1+x_2+x_3+x_4=-1,\\4x_1+3x_2+5x_3-x_4=-1,\\ax_1+x_2+3x_3+bx_4=1\end{cases}$
有 3 个线性无关的解。
（1）证明系数矩阵的秩为 2。
（2）求 $a$，$b$ 的值及方程组的通解。
（1）证明　设 $\alpha_1,\alpha_2,\alpha_3$ 是非齐次方程组 $Ax=\boldsymbol b$ 的 3 个线性无关的解。
则 $\alpha_1-\alpha_2$，$\alpha_1-\alpha_3$ 是 $Ax=0$ 的线性无关解，故 $n-r(A)\ge2$，即 $r(A)\le2$。
易知矩阵 $A$ 存在二阶子式 $\begin{vmatrix}1&1\\4&3\end{vmatrix}\ne0$，因此 $r(A)\ge2$，综上得秩 $r(A)=2$。
（2）解　对增广矩阵 $\overline A$ 作初等行变换：
$\overline A=\begin{bmatrix}1&1&1&1&-1\\4&3&5&-1&-1\\a&1&3&b&1\end{bmatrix}$
$\longrightarrow\begin{bmatrix}1&1&1&1&-1\\0&-1&1&-5&3\\0&1-a&3-a&b-a&a+1\end{bmatrix}$
$\longrightarrow\begin{bmatrix}1&1&1&1&-1\\0&1&-1&5&-3\\0&0&4-2a&b+4a-5&4-2a\end{bmatrix}.$
由题意及（1）知 $r(A)=r(\overline A)=2$，故 $\begin{cases}4-2a=0,\\b+4a-5=0,\end{cases}$ 解得 $a=2,b=-3$。
代入化简增广矩阵：
$\overline A\longrightarrow\begin{bmatrix}1&0&2&-4&2\\0&1&-1&5&-3\\0&0&0&0&0\end{bmatrix}.$
取特解 $\eta_0=(2,-3,0,0)^T$，$Ax=0$ 的基础解系为 $\xi_1=(-2,1,1,0)^T$，$\xi_2=(4,-5,0,1)^T$。
因此方程组通解为 $\eta_0+k_1\xi_1+k_2\xi_2$，$k_1,k_2\in\mathbb R$。
六、（10 分）已知 $A=\begin{pmatrix}1&0&1\\0&1&1\\-1&0&a\\0&a&-1\end{pmatrix}$，二次型 $f(x_1,x_2,x_3)=x^T(A^TA)x$ 的秩为 2。
（1）求实数 $a$ 的值。
（2）求正交变换 $x=Qy$ 将 $f$ 化为标准形。
解　（1）由 $r(A^TA)=r(A)=2$，可知 $\begin{vmatrix}1&0&1\\0&1&1\\-1&0&a\end{vmatrix}=a+1=0$，故 $a=-1$。
（2）依题意，
$f=x^T(A^TA)x=(x_1,x_2,x_3)\begin{pmatrix}2&0&2\\0&2&2\\2&2&4\end{pmatrix}\begin{pmatrix}x_1\\x_2\\x_3\end{pmatrix}$
$=2x_1^2+2x_2^2+4x_3^2+4x_1x_3+4x_2x_3,$
即二次型 $f$ 的矩阵为 $B=A^TA=\begin{pmatrix}2&0&2\\0&2&2\\2&2&4\end{pmatrix}$。
特征多项式为
$|\lambda E-B|=\begin{vmatrix}\lambda-2&0&-2\\0&\lambda-2&-2\\-2&-2&\lambda-4\end{vmatrix}=\lambda(\lambda-2)(\lambda-6).$
令 $|\lambda E-B|=0$，得特征值 $\lambda_1=0$，$\lambda_2=2$，$\lambda_3=6$。
对 $\lambda_1=0$，解 $(0E-B)\alpha=0$，得特征向量 $\alpha_1=(1,1,-1)^T$。
对 $\lambda_2=2$，解 $(2E-B)\alpha=0$，得特征向量 $\alpha_2=(1,-1,0)^T$。
对 $\lambda_3=6$，解 $(6E-B)\alpha=0$，得特征向量 $\alpha_3=(1,1,2)^T$。
将 $\alpha_1,\alpha_2,\alpha_3$ 单位化：
$\eta_1=\dfrac{1}{\sqrt3}\begin{pmatrix}1\\1\\-1\end{pmatrix}$，$\eta_2=\dfrac{1}{\sqrt2}\begin{pmatrix}1\\-1\\0\end{pmatrix}$，$\eta_3=\dfrac{1}{\sqrt6}\begin{pmatrix}1\\1\\2\end{pmatrix}$。
令正交矩阵 $Q=(\eta_1,\eta_2,\eta_3)$，作正交变换 $x=Qy$，二次型标准形为 $f=2y_2^2+6y_3^2$。
七、（10 分）已知 $V=\{ax+bx^2+cx^3\mid a\in\mathbb R,b\in\mathbb R,c\in\mathbb R\}$，对多项式的加法和数与多项式的乘法运算是否构成线性空间？如果是线性空间，请证明并给出空间的一组基和维数，如果不是线性空间，请说明理由。
解　$V\subset\mathbb R[x]$，对任意 $f,g\in V$，$k\in\mathbb R$，不妨设
$f=a_1x+b_1x^2+c_1x^3\in V$，$g=a_2x+b_2x^2+c_2x^3\in V$。
$f+g=(a_1+a_2)x+(b_1+b_2)x^2+(c_1+c_2)x^3\in V$，加法封闭。
$kf=(ka_1)x+(kb_1)x^2+(kc_1)x^3\in V$，数乘封闭。
因此，$V$ 对多项式的加法和数与多项式的乘法运算构成线性空间。
空间的一组基可取为 $x$，$x^2$，$x^3$，空间的维数为 3。
