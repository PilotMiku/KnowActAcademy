四、解　因为 $S$ 是齐次线性方程组 $\begin{pmatrix}1&1&-2&-3&1\\2&3&1&-4&5\\4&5&-3&-6&-1\\1&1&-2&-1&-3\end{pmatrix}x=0$ 的解空间，故 $S$ 是 $R^5$ 的子空间。
系数矩阵化简得 $\begin{pmatrix}1&0&-7&0&-12\\0&1&5&0&7\\0&0&0&1&-2\\0&0&0&0&0\end{pmatrix}$，$\begin{cases}x_1=7x_3+12x_5\\x_2=-5x_3-7x_5\\x_4=2x_5\end{cases}$。
所以，$S$ 为 2 维线性空间，$(7,-5,1,0,0)^T$，$(12,-7,0,2,1)^T$ 为其一组基。
校注：原答案系数矩阵第 4 行第 4 列印为 $-2$，此处依题面和解答结果取 $-1$。
五、解　因为 $3\beta_1-2\beta_2+\beta_3$ 不能由向量组 $\alpha_1,\alpha_2,\alpha_3$ 线性表示，所以 $\alpha_1,\alpha_2,\alpha_3$ 必线性相关，进而由行列式等于 0 可得到 $x=-2$。
$\begin{pmatrix}1&1&2&1&2&3\\2&-1&y&-2&2&0\\3&2&4&4&3&7\end{pmatrix}\sim\begin{pmatrix}1&1&2&1&2&3\\0&-1&-2&1&-3&-2\\0&0&y+2&-7&7&0\end{pmatrix}$，故 $y\ne-2$。
$\begin{pmatrix}1&2&3&3\\-2&2&0&y+8\\4&3&7&9\end{pmatrix}\sim\begin{pmatrix}1&2&3&3\\0&-5&-5&-3\\0&0&0&y+52/5\end{pmatrix}$，故 $y\ne-52/5$。
六、解　因为 $\begin{vmatrix}2&1&6&8\\1&2&3&5\\1&4&1&3\\1&1&1&1\end{vmatrix}=0$，所以这四个点共面。
因为根据行列式性质，向量组 $B-A,C-A,D-A$ 线性相关，存在一个向量可由其它两个向量线性表示，因此，这四个点必共面。
七、解　$f(x_1,x_2,x_3)=-4x_1^2-8x_1x_2-3x_2^2-2x_2x_3+x_3^2=-4(x_1+x_2)^2+(x_2-x_3)^2$。
令 $\begin{pmatrix}y_1\\y_2\\y_3\end{pmatrix}=\begin{pmatrix}0&1&-1\\2&2&0\\0&0&1\end{pmatrix}\begin{pmatrix}x_1\\x_2\\x_3\end{pmatrix}$，即 $\begin{pmatrix}x_1\\x_2\\x_3\end{pmatrix}=\begin{pmatrix}-1&1/2&-1\\1&0&1\\0&0&1\end{pmatrix}\begin{pmatrix}y_1\\y_2\\y_3\end{pmatrix}$，所得规范形为 $y_1^2-y_2^2$。
进一步地，根据惯性定理可知，该二次型矩阵的特征值中含有一个正特征值和一个负特征值。
八、解　方法一：利用顺序主子式大于 0 法，顺序主子式为 $3,9,12$。
方法二：利用特征值大于 0 法，特征值为 $1,3,4$。
方法三：利用合同于单位矩阵法。
方法四：利用正惯性指数等于 3。
方法五：利用可分解为某个可逆矩阵与其转置矩阵的乘积。
方法六：利用可分解为某个正定矩阵的平方法。
九、证明　（1）令 $k_0\alpha+k_1A\alpha+k_2A^2\alpha+\cdots+k_{s-1}A^{s-1}\alpha+k_sA^s\alpha=0$，现用 $A^s$ 左乘上式两边，则有 $k_0=0$。以此类推，可以得出 $k_0=k_1=\cdots=k_{s-1}=k_s=0$，即向量组 $\alpha,A\alpha,A^2\alpha,\cdots,A^{s-1}\alpha,A^s\alpha$ 线性无关。
（2）不存在满足 $A^{n+1}\alpha=0$，但是 $A^n\alpha\ne0$ 的向量 $\alpha$。反证法，若存在，则 $\alpha,A\alpha,A^2\alpha,\cdots,A^{n-1}\alpha,A^n\alpha$ 线性无关，但是 $n+1$ 个 $n$ 维向量必线性相关，矛盾！因此不存在这样的向量 $\alpha$。
