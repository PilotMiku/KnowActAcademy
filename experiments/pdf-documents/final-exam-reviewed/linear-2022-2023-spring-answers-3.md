五、解　$|\lambda E-A|=\begin{vmatrix}\lambda-2&0&0\\0&\lambda-3&2\\0&2&\lambda-3\end{vmatrix}=(\lambda-2)(\lambda-1)(\lambda-5)$。
正惯性指数为 3，是正定二次型。
六、证明　（1）$(E-A)(E+A+A^2+\cdots+A^{k-1})=E$，所以 $E-A$ 可逆，
$(E-A)^{-1}=E+A+A^2+\cdots+A^{k-1}$。
（2）$(E+A)(E-A+A^2+\cdots+(-1)^{k-1}A^{k-1})=E$，所以 $E+A$ 可逆，
$(E+A)^{-1}=E-A+A^2+\cdots+(-1)^{k-1}A^{k-1}$。
校注：原答案第（2）问的结论误印为 $E-A$，按题面与乘积应为 $E+A$。
七、解　$B=[A:b]\to\begin{bmatrix}1&1&1&1&0\\0&1&2&2&1\\0&0&a-1&0&b+1\\0&0&0&a-1&0\end{bmatrix}$。
（1）当 $R(A)=4\Leftrightarrow a\ne1$ 时，方程组有唯一解。
（2）当 $a=1$ 时，方程组无解或无穷多解。
① 当 $b=-1$ 时，$R(A)=R(B)=2<4$，方程组有无穷多解。此时
$B\to\begin{bmatrix}1&0&-1&-1&-1\\0&1&2&2&1\\0&0&0&0&0\\0&0&0&0&0\end{bmatrix}$，
方程组的通解为 $x=k_1\begin{bmatrix}1\\-2\\1\\0\end{bmatrix}+k_2\begin{bmatrix}1\\-2\\0\\1\end{bmatrix}+\begin{bmatrix}-1\\1\\0\\0\end{bmatrix}$，$k_1,k_2$ 为任意常数。
② 当 $b\ne-1$ 时，$R(A)=2,R(B)=3$，方程组无解。
