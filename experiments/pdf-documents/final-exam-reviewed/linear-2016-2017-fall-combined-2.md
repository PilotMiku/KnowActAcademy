四、（5 分）设 $\xi=\begin{pmatrix}0\\1\\1\end{pmatrix}$ 是矩阵 $A=\begin{pmatrix}1&a&1\\5&-3&b\\1&0&-1\end{pmatrix}$ 的特征向量，求 $a,b$ 的值，并证明矩阵 $A$ 的任意特征向量都能由向量 $\xi$ 线性表示。
解　令 $A\xi=\lambda_1\xi$，则有 $\begin{cases}a+1=0\\-3+b=\lambda_1\\-1=\lambda_1\end{cases}$，（1 分）
所以，$\lambda_1=-1,\ a=-1,\ b=2$。（2 分）
矩阵 $A$ 的特征多项式为
$|\lambda E-A|=\begin{vmatrix}\lambda-1&1&-1\\-5&\lambda+3&-2\\-1&0&\lambda+1\end{vmatrix}=\begin{vmatrix}\lambda-1&1&0\\-5&\lambda+3&\lambda+1\\-1&0&\lambda+1\end{vmatrix}$
$=\begin{vmatrix}\lambda-1&1&0\\-4&\lambda+3&0\\-1&0&\lambda+1\end{vmatrix}=(\lambda+1)(\lambda^2+2\lambda+1)=(\lambda+1)^3$。
所以，矩阵 $A$ 的三个特征值都是 $-1$。（3 分）
又由于 $R(-E-A)=2$，所以只有一个线性无关的特征向量，于是所有特征向量都能由向量 $\xi$ 线性表示。（5 分）
五、（5 分）已知线性空间 $R^{2\times2}$ 中线性变换 $T$ 满足 $T \begin{pmatrix}1&2\\0&1\end{pmatrix}=\begin{pmatrix}1&4\\-1&-2\end{pmatrix}$，$T \begin{pmatrix}1&1\\2&0\end{pmatrix}=\begin{pmatrix}3&4\\1&0\end{pmatrix}$，$T \begin{pmatrix}0&2\\1&1\end{pmatrix}=\begin{pmatrix}1&4\\1&0\end{pmatrix}$，求 $T \begin{pmatrix}3&2\\3&0\end{pmatrix}$。
解　由于 $\begin{pmatrix}3&2\\3&0\end{pmatrix}=\begin{pmatrix}1&2\\0&1\end{pmatrix}+2\begin{pmatrix}1&1\\2&0\end{pmatrix}-\begin{pmatrix}0&2\\1&1\end{pmatrix}$，（2 分）
所以，$T \begin{pmatrix}3&2\\3&0\end{pmatrix}=T \begin{pmatrix}1&2\\0&1\end{pmatrix}+2T \begin{pmatrix}1&1\\2&0\end{pmatrix}-T \begin{pmatrix}0&2\\1&1\end{pmatrix}$（4 分）
$=\begin{pmatrix}1&4\\-1&-2\end{pmatrix}+2\begin{pmatrix}3&4\\1&0\end{pmatrix}-\begin{pmatrix}1&4\\1&0\end{pmatrix}=\begin{pmatrix}6&8\\0&-2\end{pmatrix}$。（5 分）
六、（5 分）某公司生产甲、乙、丙三种钢制品，已知甲种产品的钢材利用率为 80%，乙种利用率为 70%，丙种利用率为 90%。年进货钢材总量为 120 吨。年产品总吨位为 95 吨。此外，甲、乙两种产品必须配套生产，乙产品成品总量是甲产品成品总质量的 70%，还已知生产甲、乙、丙三种产品每吨可获得利润分别是 1.4 万元、1.5 万元、2 万元。问该公司本年度可获得利润是多少万元？
解　设公司每年生产甲、乙、丙三种钢制品分别为 $x_1,x_2,x_3$ 吨，则有
$\begin{cases}\dfrac{10}8x_1+\dfrac{10}7x_2+\dfrac{10}9x_3=120\\x_1+x_2+x_3=95\\0.7x_1-x_2=0\end{cases}$（2 分）
由于 $\begin{pmatrix}10/8&10/7&10/9&120\\1&1&1&95\\0.7&-1&0&0\end{pmatrix}\to \begin{pmatrix}1&1&1&95\\63&72&56&6048\\7&-10&0&0\end{pmatrix}$
$\to \begin{pmatrix}1&1&1&95\\0&9&-7&63\\0&-17&-7&-665\end{pmatrix}\to \begin{pmatrix}1&0&0&40\\0&1&0&28\\0&0&1&27\end{pmatrix}$，
所以，$x_1=40,x_2=28,x_3=27$。（4 分）
该公司本年度可获得利润是 $1.4\times40+1.5\times28+2\times27=152$ 万元。（5 分）
