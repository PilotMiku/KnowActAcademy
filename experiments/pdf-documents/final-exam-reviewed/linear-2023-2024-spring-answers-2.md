五、解　$(\alpha_1,\alpha_2,\alpha_3)=(\beta_1,\beta_2,\beta_3)\begin{pmatrix}1&1&1\\1&2&2\\1&-1&0\end{pmatrix}$。于是
$(\beta_1,\beta_2,\beta_3)=(\alpha_1,\alpha_2,\alpha_3)\begin{pmatrix}1&1&1\\1&2&2\\1&-1&0\end{pmatrix}^{-1}=(\alpha_1,\alpha_2,\alpha_3)\begin{pmatrix}2&-1&0\\2&-1&-1\\-3&2&1\end{pmatrix}$。
所以由基 $\alpha_1,\alpha_2,\alpha_3$ 到基 $\beta_1,\beta_2,\beta_3$ 的过渡矩阵 $C=\begin{pmatrix}2&-1&0\\2&-1&-1\\-3&2&1\end{pmatrix}$。
因为向量 $\alpha$ 在基 $\beta_1,\beta_2,\beta_3$ 下的坐标为 $\begin{pmatrix}2\\3\\-1\end{pmatrix}$，即 $\alpha=(\beta_1,\beta_2,\beta_3)\begin{pmatrix}2\\3\\-1\end{pmatrix}$，
所以向量 $\alpha$ 在基 $\alpha_1,\alpha_2,\alpha_3$ 下的坐标为 $\begin{pmatrix}2&-1&0\\2&-1&-1\\-3&2&1\end{pmatrix}\begin{pmatrix}2\\3\\-1\end{pmatrix}=\begin{pmatrix}1\\2\\-1\end{pmatrix}$。
六、解　$\begin{bmatrix}1&2&4&-3&1\\3&5&6&-4&1\\4&5&-2&3&-2\end{bmatrix}\sim\begin{bmatrix}1&0&-8&7&-3\\0&1&6&-5&2\\0&0&0&0&0\end{bmatrix}$，$R(A)=R(\bar A)=2<4$，
同解的方程组为 $\begin{cases}x_1=8x_3-7x_4-3\\x_2=-6x_3+5x_4+2\end{cases}$，通解为 $c_1\begin{pmatrix}8\\-6\\1\\0\end{pmatrix}+c_2\begin{pmatrix}-7\\5\\0\\1\end{pmatrix}+\begin{pmatrix}-3\\2\\0\\0\end{pmatrix}$。
七、解　（1）由矩阵 $A$ 与 $\Lambda$ 相似，故 $A$ 与 $\Lambda$ 有相同的特征值，
$|\lambda E-A|=-\lambda^3+(x+2)\lambda^2+(-2x+23)\lambda+(-15x-40)$，
$|\lambda E-\Lambda|=-\lambda^3+(y+1)\lambda^2+(20-y)\lambda-20y$，
$\Rightarrow\begin{cases}x=4\\y=5\end{cases}$。
（2）$|\lambda E-A|=(\lambda-5)^2(-4-\lambda)=0$，$A$ 的特征值为 $\lambda_1=\lambda_2=5,\lambda_3=-4$。
$\lambda_1=\lambda_2=5$，特征向量为 $\xi_1=(-\frac12,1,0)^T,\xi_2=(-1,0,1)^T$，
正交化 $\eta_1=\xi_2=(-1,0,1)^T,\eta_2=\frac15(-4,-2,5)^T$，$\lambda_3=-4$ 特征向量为 $\eta_3=(1,\frac12,1)^T$。
单位化 $\eta_1,\eta_2,\eta_3$，得 $P=\begin{bmatrix}-\frac1{\sqrt2}&\frac23&-\frac{\sqrt2}6\\0&\frac13&-\frac{2\sqrt2}3\\\frac1{\sqrt2}&\frac23&-\frac{\sqrt2}6\end{bmatrix}$，$P^{-1}AP=\begin{bmatrix}5&&\\&-4&\\&&5\end{bmatrix}$。
校注：原答案的多项式按 $|A-\lambda E|$ 和 $|\Lambda-\lambda E|$ 展开。正交化处与末尾矩阵有误，$\eta_2$ 可取 $(-1,4,-1)^T$，$P$ 的第三列可取 $\dfrac{\sqrt2}6(-1,4,-1)^T$。
