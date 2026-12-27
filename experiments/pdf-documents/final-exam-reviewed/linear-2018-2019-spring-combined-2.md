6. 二次型 $f(x_1,x_2,x_3)=x_1^2+2x_2^2+5x_3^2-2x_1x_2+4x_2x_3$ 是否正定？为什么？
解　由配方法可得 $f(x_1,x_2,x_3)=(x_1-x_2)^2+(x_2+2x_3)^2+x_3^2$。（2 分）
由于正惯性指数等于 3，所以二次型 $f(x_1,x_2,x_3)$ 正定。（3 分）
7. 给出线性空间 $V=\{\begin{pmatrix}a&b\\b&c\end{pmatrix}\mid a,b,c\in R\}$ 的维数和一组基。
解　线性空间 $V$ 是 3 维线性空间。（1 分）
$V$ 的一组基为
$\alpha_1=\begin{pmatrix}1&0\\0&0\end{pmatrix}$，$\alpha_2=\begin{pmatrix}0&1\\1&0\end{pmatrix}$，$\alpha_3=\begin{pmatrix}0&0\\0&1\end{pmatrix}$。（3 分）
8. 在线性空间 $R[x]_3$ 中，线性变换 $T$ 满足，$T(x^2)=x^2+2x+2$，$T(x^2+x)=x^2+3x+3$，$T(x^2+x+1)=x^2+3x+4$，求 $T(2x^2+3x+5)$。
解　由于 $2x^2+3x+5=-x^2-2(x^2+x)+5(x^2+x+1)$，（2 分）
所以 $T(2x^2+3x+5)=-(x^2+2x+2)-2(x^2+3x+3)+5(x^2+3x+4)$
$=2x^2+7x+12$。（3 分）
二、（4 分）某种动物所能达到的最大年龄为 3 岁，动物从第二年起开始繁殖后代，经过长期统计，第二年和第三年的繁殖率分别为 3 和 5 只。第一年的动物有 60% 能活到第二年，第二年的动物有 40% 能活到第三年。设农场现有三个年龄的动物各 1000 只，问 2 年后农场三个年龄的动物各有多少只？
解　记 $k$ 年后三个年龄组的动物只数分别为 $x_k,y_k,z_k$，则有
$\begin{pmatrix}x_k\\y_k\\z_k\end{pmatrix}=\begin{pmatrix}0&3&5\\0.6&0&0\\0&0.4&0\end{pmatrix}\begin{pmatrix}x_{k-1}\\y_{k-1}\\z_{k-1}\end{pmatrix}$，且 $\begin{pmatrix}x_0\\y_0\\z_0\end{pmatrix}=\begin{pmatrix}1000\\1000\\1000\end{pmatrix}$。（2 分）
所以，$\begin{pmatrix}x_1\\y_1\\z_1\end{pmatrix}=\begin{pmatrix}0&3&5\\0.6&0&0\\0&0.4&0\end{pmatrix}\begin{pmatrix}1000\\1000\\1000\end{pmatrix}=\begin{pmatrix}8000\\600\\400\end{pmatrix}$，
$\begin{pmatrix}x_2\\y_2\\z_2\end{pmatrix}=\begin{pmatrix}0&3&5\\0.6&0&0\\0&0.4&0\end{pmatrix}\begin{pmatrix}8000\\600\\400\end{pmatrix}=\begin{pmatrix}3800\\4800\\240\end{pmatrix}$。（4 分）
即，2 年后农场有 1 岁动物 3800 只，2 岁动物 4800 只，3 岁动物 240 只。
三、（4 分）设 $A=\begin{pmatrix}1&2&3\\2&3&4\\1&3&5\end{pmatrix}$，求可逆矩阵 $P$ 使得 $PA$ 为阶梯型矩阵。
解　由于 $A=\begin{pmatrix}1&2&3\\2&3&4\\1&3&5\end{pmatrix}\xrightarrow[r_3-r_1]{r_2-2r_1}\begin{pmatrix}1&2&3\\0&-1&-2\\0&1&2\end{pmatrix}\xrightarrow{r_3+r_2}\begin{pmatrix}1&2&3\\0&-1&-2\\0&0&0\end{pmatrix}$，（2 分）
所以，$P=E[3+2(1)]E[3+1(-1)]E[2+1(-2)]$
$=\begin{pmatrix}1&0&0\\0&1&0\\0&1&1\end{pmatrix}\begin{pmatrix}1&0&0\\0&1&0\\-1&0&1\end{pmatrix}\begin{pmatrix}1&0&0\\-2&1&0\\0&0&1\end{pmatrix}=\begin{pmatrix}1&0&0\\-2&1&0\\-3&1&1\end{pmatrix}$。（4 分）
