一、
1. $D=\begin{vmatrix}1+x+x^2+x^3&0&0&0\\x&1&-1&-1\\x^2&-1&1&-1\\x^3&-1&-1&1\end{vmatrix}=(1+x+x^2+x^3)\begin{vmatrix}1&-1&-1\\-1&1&-1\\-1&-1&1\end{vmatrix}$
$=-4(1+x+x^2+x^3)$。
2. $(AB)^{-1}=B^{-1}A^{-1}=\begin{bmatrix}1&-1&0\\0&1&-1\\0&0&1\end{bmatrix}\begin{bmatrix}1&0&0\\0&0&1\\0&1&0\end{bmatrix}=\begin{bmatrix}1&0&-1\\0&-1&1\\0&1&0\end{bmatrix}$。
3. $A^6=EA^6=AA^{11}=E$，故 $A^{11}=A^{-1}$，而 $A$ 为正交矩阵，$A^{-1}=A^T$，所以，$A^{11}=\begin{bmatrix}\frac12&\frac{\sqrt3}2\\-\frac{\sqrt3}2&\frac12\end{bmatrix}$。
二、
1. 设有一组数 $k_1,k_2,k_3$，使得
$k_1(\alpha_1+\alpha_2)+k_2(3\alpha_2+2\alpha_3)+k_3(\alpha_1-2\alpha_2+\alpha_3)=0$，即：
$(k_1+k_3)\alpha_1+(k_1+3k_2-2k_3)\alpha_2+(2k_2+k_3)\alpha_3=0$。
由于 $\alpha_1,\alpha_2,\alpha_3$ 线性无关，从而有方程组
$\begin{cases}k_1+k_3=0\\k_1+3k_2-2k_3=0\\2k_2+k_3=0\end{cases}$，其系数行列式为 $\begin{vmatrix}1&0&1\\1&3&-2\\0&2&1\end{vmatrix}=9$，从而齐次线性方程组只有零解，故 $\alpha_1+\alpha_2$，$3\alpha_2+2\alpha_3$，$\alpha_1-2\alpha_2+\alpha_3$ 线性无关。
2. 先正交化：
$\beta_1=\alpha_1=\begin{pmatrix}1\\2\\1\\0\end{pmatrix}$，$\beta_2=\alpha_2-\dfrac{(\alpha_2,\beta_1)}{(\beta_1,\beta_1)}\beta_1=\begin{pmatrix}0\\-1\\2\\1\end{pmatrix}$，
$\beta_3=\alpha_3-\dfrac{(\alpha_3,\beta_1)}{(\beta_1,\beta_1)}\beta_1-\dfrac{(\alpha_3,\beta_2)}{(\beta_2,\beta_2)}\beta_2=\dfrac53 \begin{pmatrix}1\\0\\-1\\2\end{pmatrix}$。
再单位化：
$\varepsilon_1=\dfrac{\beta_1}{\|\beta_1\|}=\dfrac1{\sqrt6}\begin{pmatrix}1\\2\\1\\0\end{pmatrix}$，$\varepsilon_2=\dfrac{\beta_2}{\|\beta_2\|}=\dfrac1{\sqrt6}\begin{pmatrix}0\\-1\\2\\1\end{pmatrix}$，
$\varepsilon_3=\dfrac{\beta_3}{\|\beta_3\|}=\dfrac1{\sqrt6}\begin{pmatrix}1\\0\\-1\\2\end{pmatrix}$。
3. 由于 $A$ 与 $B$ 相似，矩阵 $B$ 的特征值为 $\dfrac12,\ \dfrac13,\ \dfrac14,\ \dfrac15$，从而 $B^{-1}-E$ 的特征值为 $1,2,3,4$。所以，$|B^{-1}-E|=24$。
三、
1. $A$ 与 $B$ 的秩相同，所以 $A$ 与 $B$ 等价。$A$ 与 $B$ 有相同的特征值，且为实对称矩阵，$A$ 与 $B$ 相似，且合同。
2. $W$ 的一组基为 $\begin{pmatrix}-1\\1\\0\\\vdots\\0\end{pmatrix},\ \begin{pmatrix}-1\\0\\1\\\vdots\\0\end{pmatrix},\ \cdots,\ \begin{pmatrix}-1\\0\\0\\\vdots\\1\end{pmatrix}$，维数为 $n-1$。
3. 将后一组基写成前一组基的线性组合：
$\begin{cases}F_1=2E_1+E_2+E_3\\F_2=2E_2\\F_3=E_1+6E_2+3E_3\end{cases}$，
故 $(F_1,F_2,F_3)=(E_1,E_2,E_3)\begin{bmatrix}2&0&1\\1&2&6\\1&0&3\end{bmatrix}$。
