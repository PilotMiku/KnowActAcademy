七、解　（1）过渡矩阵 $P=\begin{pmatrix}1&1&1&1\\0&1&1&1\\0&0&1&1\\0&0&0&1\end{pmatrix}$。
（2）$A=\begin{pmatrix}a&b\\c&d\end{pmatrix}$ 在基 $A_1,A_2,A_3,A_4$ 下的坐标为 $(a,b,c,d)^T$，在基 $B_1,B_2,B_3,B_4$ 下的坐标为
$P^{-1}(a,b,c,d)^T=\begin{pmatrix}1&-1&&\\&1&-1&\\&&1&-1\\&&&1\end{pmatrix}\begin{pmatrix}a\\b\\c\\d\end{pmatrix}=\begin{pmatrix}a-b\\b-c\\c-d\\d\end{pmatrix}$。
（3）设 $X=\begin{pmatrix}x_1&x_2\\x_3&x_4\end{pmatrix}$，$\begin{pmatrix}x_1\\x_2\\x_3\\x_4\end{pmatrix}=\begin{pmatrix}x_1-x_2\\x_2-x_3\\x_3-x_4\\x_4\end{pmatrix}\Rightarrow x_2=x_3=x_4=0$，故 $X=x_1\begin{pmatrix}1&0\\0&0\end{pmatrix}$，$x_1\in R$（按题意取 $x_1\ne0$）。
八、（10 分）解　$P_1=\begin{pmatrix}1&0&0\\2&1&0\\0&0&1\end{pmatrix}$，$P_2=\begin{pmatrix}1&0&0\\0&-1&0\\0&0&1\end{pmatrix}$，$P_3=\begin{pmatrix}1&0&0\\0&0&1\\0&1&0\end{pmatrix}$，$Q_1=\begin{pmatrix}1&0&0&0\\0&1&0&0\\0&0&1&0\\0&0&-2&1\end{pmatrix}$，
$P_3P_2P_1AQ_1=\begin{pmatrix}1&1&0&2\\1&2&0&0\\-3&-3&4&-4\end{pmatrix}$，
$A=P_1^{-1}P_2^{-1}P_3^{-1}\begin{pmatrix}1&1&0&2\\1&2&0&0\\-3&-3&4&-4\end{pmatrix}Q_1^{-1}=\begin{pmatrix}1&1&4&2\\1&1&-4&0\\1&2&0&0\end{pmatrix}$。
九、（10 分）解　取 $R[x]_3$ 的一组基，$\alpha_1=1,\alpha_2=x,\alpha_3=x^2$。
先正交化，令 $\beta_1=\alpha_1=1$，$\beta_2=\alpha_2-\dfrac{[\beta_1,\alpha_2]}{[\beta_1,\beta_1]}\beta_1=x$，
$\beta_3=\alpha_3-\dfrac{[\beta_1,\alpha_3]}{[\beta_1,\beta_1]}\beta_1-\dfrac{[\beta_2,\alpha_3]}{[\beta_2,\beta_2]}\beta_2=x^2-\dfrac13$。
再将 $\beta_1,\beta_2,\beta_3$ 单位化，即取 $\varepsilon_1=\dfrac{\sqrt2}2$，$\varepsilon_2=\dfrac{\sqrt6}2x$，$\varepsilon_3=\dfrac{3\sqrt{10}}4\left(x^2-\dfrac13\right)$。则 $\varepsilon_1,\varepsilon_2,\varepsilon_3$ 就是 $R[x]_3$ 的一组规范正交基。
