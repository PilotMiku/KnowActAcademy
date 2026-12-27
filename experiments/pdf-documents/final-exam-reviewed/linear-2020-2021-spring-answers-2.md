四、
$[\beta_1\ \beta_2\ \beta_3\ \vdots\ \alpha_1\ \alpha_2\ \alpha_3]=\begin{bmatrix}1&-2&-2&1&1&a\\1&a&a&1&a&1\\a&4&a&a&1&1\end{bmatrix}$
$\sim \begin{bmatrix}1&-2&-2&1&1&a\\0&a+2&a+2&0&a-1&1-a\\0&0&a-4&0&3-3a&-(a-1)^2\end{bmatrix}$，则当 $a\ne4$ 且 $a\ne-2$ 时，$\alpha_1,\alpha_2,\alpha_3$ 可由 $\beta_1,\beta_2,\beta_3$ 线性表示。
$[\alpha_1\ \alpha_2\ \alpha_3\ \vdots\ \beta_1\ \beta_2\ \beta_3]=\begin{bmatrix}1&1&a&1&-2&-2\\1&a&1&1&a&a\\a&1&1&a&4&a\end{bmatrix}$
$\sim \begin{bmatrix}1&1&a&1&-2&-2\\0&a-1&1-a&0&a+2&a+2\\0&0&2-a-a^2&0&3a+6&4a+2\end{bmatrix}$，则 $a=1$ 或 $a=-2$ 时，$\beta_1,\beta_2,\beta_3$ 不能由 $\alpha_1,\alpha_2,\alpha_3$ 线性表示。所以 $a=1$。
五、
由 $\begin{cases}(A_{41}+A_{42}+A_{43})+2(A_{44}+A_{45})=27\\2(A_{41}+A_{42}+A_{43})+(A_{44}+A_{45})=0\end{cases}$，解此方程组得 $A_{41}+A_{42}+A_{43}=-9$。
六、
设 $k$ 年后三家公司客户数分别为 $x_k,y_k,z_k$，$k+1$ 年后三家公司客户数分别为
$\begin{cases}x_{k+1}=0.8x_k+0.1y_k+0.1z_k\\y_{k+1}=0.1x_k+0.7y_k+0.2z_k\\z_{k+1}=0.1x_k+0.2y_k+0.7z_k\end{cases}$，
从而 $\begin{bmatrix}x_{k+1}\\y_{k+1}\\z_{k+1}\end{bmatrix}=\begin{bmatrix}0.8&0.1&0.1\\0.1&0.7&0.2\\0.1&0.2&0.7\end{bmatrix}\begin{bmatrix}x_k\\y_k\\z_k\end{bmatrix}$，
得到 $\begin{bmatrix}x_k\\y_k\\z_k\end{bmatrix}=\begin{bmatrix}0.8&0.1&0.1\\0.1&0.7&0.2\\0.1&0.2&0.7\end{bmatrix}^k \begin{bmatrix}x_0\\y_0\\z_0\end{bmatrix}$，
所以，$\begin{bmatrix}x_3\\y_3\\z_3\end{bmatrix}=\begin{bmatrix}0.8&0.1&0.1\\0.1&0.7&0.2\\0.1&0.2&0.7\end{bmatrix}^3 \begin{bmatrix}9\\4\\7\end{bmatrix}=\begin{bmatrix}7.467\\6.079\\6.454\end{bmatrix}$。
3 年后三家公司分别有客户 7.467 千万、6.079 千万和 6.454 千万。
七、
设 $\alpha_1,\alpha_2,\alpha_3$ 是非齐次线性方程组的 3 个线性无关的解，则 $\alpha_1-\alpha_2$，$\alpha_1-\alpha_3$ 是对应齐次线性方程组线性无关的解。所以 $R(A)\le2$。系数矩阵 $A$ 中有 2 阶子式 $\begin{vmatrix}1&1\\4&3\end{vmatrix}=-1$，所以 $R(A)=2$。
$[A\vdots\beta]=\begin{bmatrix}1&1&1&1&-1\\4&3&5&-1&-1\\a&1&3&b&1\end{bmatrix}\sim \begin{bmatrix}1&1&1&1&-1\\0&1&-1&5&-3\\0&0&4-2a&b+4a-5&4-2a\end{bmatrix}$
因此，$a=2,\ b=-3$。
八、
由 $|A|=\begin{vmatrix}3&2&-2\\-k&1&k\\4&k&-3\end{vmatrix}=0$，得 $k=1$。可解得 $A$ 的特征值为 $\lambda_1=\lambda_2=0$，$\lambda_3=1$。
当 $\lambda_1=\lambda_2=0$，对应的齐次线性方程组 $-Ax=0$ 的系数矩阵
$[-0E-A]=\begin{bmatrix}-3&-2&2\\1&-1&-1\\-4&-1&3\end{bmatrix}$ 的秩为 2，因此基础解系中向量的个数为 1 个，所以矩阵 $A$ 不能对角化。
九、
因为 $R(A)=n$，齐次线性方程组 $Ax=0$ 只有零解。$x^TA^TAx=\|Ax\|\ge 0$，当且仅当 $x=0$ 时，$\|Ax\|=0$，所以 $A^TA$ 为正定矩阵，$R(A^TA)=n$，齐次线性方程组 $A^TAx=0$ 只有零解。
校注：原答案在范数上漏印平方，应为 $x^TA^TAx=\|Ax\|^2$。
