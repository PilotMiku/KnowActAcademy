一、（15 分）解　对方程组的增广矩阵进行初等行变换
$(A,b)\to\begin{pmatrix}1&1&1&1&1\\0&1&-1&2&1\\0&1&a&2&b+1\\0&2&-2&a+5&2\end{pmatrix}\to\begin{pmatrix}1&1&1&1&1\\0&1&-1&2&1\\0&0&a+1&0&b\\0&0&0&a+1&0\end{pmatrix}$。
（1）当 $a\ne-1$ 时，由于 $a+1\ne0$，可将 $(A,b)$ 继续化为行最简形矩阵，原方程组有唯一解
$(x_1,x_2,x_3,x_4)^T=\left(-\dfrac{2b}{a+1},\dfrac{a+b+1}{a+1},\dfrac b{a+1},0\right)^T$。
（2）当 $a=-1$ 且 $b\ne0$ 时，原方程组无解。
（3）当 $a=-1$ 且 $b=0$ 时，有无穷多个解。此时将 $(A,b)$ 继续化为行最简形矩阵，有
$(A,b)\to\begin{pmatrix}1&0&2&-1&0\\0&1&-1&2&1\\0&0&0&0&0\\0&0&0&0&0\end{pmatrix}$，
则原方程组的解为 $\begin{cases}x_1=-2c_1+c_2\\x_2=1+c_1-2c_2\\x_3=c_1\\x_4=c_2\end{cases}$（$c_1,c_2$ 为任意常数）。
二、（15 分）解　（1）二次型矩阵 $A=\begin{pmatrix}1-a&1+a&0\\1+a&1-a&0\\0&0&2\end{pmatrix}$，由二次型的秩为 2 可知 $|A|=0$，得 $a=0$。
（2）由 $|\lambda E-A|=\begin{vmatrix}\lambda-1&-1&0\\-1&\lambda-1&0\\0&0&\lambda-2\end{vmatrix}=\lambda(\lambda-2)^2=0$，可知 $A$ 的特征值是 $2,2,0$。
对 $\lambda=2$，由 $(2E-A)x=0$，得特征向量 $\alpha_1=(1,1,0)^T$，$\alpha_2=(0,0,1)^T$。
对 $\lambda=0$，由 $(0E-A)x=0$，得特征向量 $\alpha_3=(1,-1,0)^T$。
$\gamma_1=\dfrac1{\sqrt2}(1,1,0)^T$，$\gamma_2=(0,0,1)^T$，$\gamma_3=\dfrac1{\sqrt2}(1,-1,0)^T$。
