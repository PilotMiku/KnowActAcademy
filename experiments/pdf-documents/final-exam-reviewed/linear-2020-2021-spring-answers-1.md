一、
1. $\begin{vmatrix}2a_{11}+3a_{21}&a_{11}&3a_{31}\\2a_{12}+3a_{22}&a_{12}&3a_{32}\\2a_{13}+3a_{23}&a_{13}&3a_{33}\end{vmatrix}=9\begin{vmatrix}a_{21}&a_{11}&a_{31}\\a_{22}&a_{12}&a_{32}\\a_{23}&a_{13}&a_{33}\end{vmatrix}=-18$。
2. $\begin{bmatrix}1&1\\0&1\end{bmatrix}\begin{bmatrix}x_1&x_2\\x_3&x_4\end{bmatrix}=\begin{bmatrix}x_1&x_2\\x_3&x_4\end{bmatrix}\begin{bmatrix}1&1\\0&1\end{bmatrix}$，有
$\begin{bmatrix}x_1+x_3&x_2+x_4\\x_3&x_4\end{bmatrix}=\begin{bmatrix}x_1&x_1+x_2\\x_3&x_3+x_4\end{bmatrix}$，于是 $B=\begin{bmatrix}1&1\\0&1\end{bmatrix}$。
3. $A\sim \begin{bmatrix}1&10&-6&1\\0&-21&\lambda+12&3\\0&\lambda-10&5&1\end{bmatrix}$，当第 2 与第 3 行成比例时，$R(A)=2$，$\dfrac{-21}{\lambda-10}=\dfrac{\lambda+12}5=\dfrac31$，解得 $\lambda=3$。
二、
1. 由 $A$ 是正交矩阵，则 $(a,-\dfrac37,\dfrac27)$，$(-\dfrac37,\dfrac27,d)$ 都是单位向量，解得 $a=\pm\dfrac67$，$d=\pm\dfrac67$。又向量 $(a,-\dfrac37,\dfrac27)$ 与 $(-\dfrac37,\dfrac27,d)$ 正交，得 $a=-\dfrac67$，$d=-\dfrac67$。再由列向量两两正交，得 $b=-\dfrac27$，$c=\dfrac37$。
2. 由条件知 $A$ 的特征值为 $0,-2,-2$。$A+kE$ 的特征值为 $k,-2+k,-2+k$。因为 $A+kE$ 是正定矩阵，所以特征值都大于 0，得 $k>2$。
3. 若 $k_1A\alpha_1+k_2A\alpha_2+\cdots+k_sA\alpha_s=0$，由于 $A$ 可逆，得 $k_1\alpha_1+k_2\alpha_2+\cdots+k_s\alpha_s=0$。因为 $\alpha_1,\alpha_2,\cdots,\alpha_s$ 线性无关，得 $k_1=k_2=\cdots=k_s=0$，故 $A\alpha_1,A\alpha_2,\cdots,A\alpha_s$ 线性无关。
三、
1. 任取 $k\in R$ 和 $V$ 中的两个元素 $f(x)=a_1x^3+b_1x^2+c_1x$，$g(x)=a_2x^3+b_2x^2+c_2x$，则
$f(x)+g(x)=(a_1+a_2)x^3+(b_1+b_2)x^2+(c_1+c_2)x\in V_1$，
$kf(x)=ka_1x^3+kb_1x^2+kc_1x\in V_1$，故 $V_1$ 是 $V$ 的子空间。
2. 由 $f(\varepsilon_1-2\varepsilon_2)=3\varepsilon_1+2\varepsilon_2$ 和 $f(3\varepsilon_1-\varepsilon_2)=-\varepsilon_1+\varepsilon_2$，可解得 $f(\varepsilon_1)=-\varepsilon_1$，$f(\varepsilon_2)=-2\varepsilon_1-\varepsilon_2$。线性变换在基 $B=\{\varepsilon_1,\varepsilon_2\}$ 下的矩阵为 $\begin{bmatrix}-1&-2\\0&-1\end{bmatrix}$，
$f(2\varepsilon_1-3\varepsilon_2)=2f(\varepsilon_1)-3f(\varepsilon_2)=(\varepsilon_1,\varepsilon_2)\begin{bmatrix}-1&-2\\0&-1\end{bmatrix}\begin{bmatrix}2\\-3\end{bmatrix}=(\varepsilon_1,\varepsilon_2)\begin{bmatrix}4\\3\end{bmatrix}$。
3. $T(E_{11})=\begin{bmatrix}1&0\\3&0\end{bmatrix}=E_{11}+3E_{21}$，
$T(E_{12})=\begin{bmatrix}0&1\\3&0\end{bmatrix}=E_{12}+3E_{22}$，
$T(E_{21})=\begin{bmatrix}2&0\\4&0\end{bmatrix}=2E_{11}+4E_{21}$，
$T(E_{22})=\begin{bmatrix}0&2\\0&4\end{bmatrix}=2E_{12}+4E_{22}$。所以，
$T(E_{11},E_{12},E_{21},E_{22})=(E_{11},E_{12},E_{21},E_{22})\begin{bmatrix}1&0&2&0\\0&1&0&2\\3&0&4&0\\0&3&0&4\end{bmatrix}$。
校注：原答案中 $T(E_{12})$ 的矩阵第二行误印为 $(3,0)$，应为 $(0,3)$，最后的变换矩阵正确。
