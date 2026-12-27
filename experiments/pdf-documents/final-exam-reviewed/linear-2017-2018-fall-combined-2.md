四、（5 分）已知 3 阶矩阵 $A$ 有特征值 6 和 9，其中矩阵 $9E-A$ 的秩等于 1。向量 $\xi=(1,1,1)^T$ 是属于特征值 6 的一个特征向量，满足与特征值 9 的所有特征向量都正交。
求矩阵 $A$，并分析满足上述条件的矩阵 $A$ 唯一吗？
解　因为 $R(9E-A)=1$，所以特征值 9 有 2 个线性无关特征向量，不妨设为 $\eta_1,\eta_2$。
令 $P=(\xi,\eta_1,\eta_2)$，则有 $P^{-1}AP=\begin{pmatrix}6&0&0\\0&9&0\\0&0&9\end{pmatrix}$。于是，$A=P \begin{pmatrix}6&0&0\\0&9&0\\0&0&9\end{pmatrix}P^{-1}$。
$A=(9\xi-3\xi,9\eta_1,9\eta_2)(\xi,\eta_1,\eta_2)^{-1}=9E-(3\xi,\mathbf{0},\mathbf{0})(\xi,\eta_1,\eta_2)^{-1}$
$=9E-\begin{pmatrix}\xi^T\\\xi^T\\\xi^T\end{pmatrix}(\xi,\eta_1,\eta_2)(\xi,\eta_1,\eta_2)^{-1}=9E-\begin{pmatrix}\xi^T\\\xi^T\\\xi^T\end{pmatrix}=\begin{pmatrix}8&-1&-1\\-1&8&-1\\-1&-1&8\end{pmatrix}$。
所以，满足上述条件的矩阵 $A$ 是唯一的。
五、（5 分）已知 $\mathcal A$ 是所有 2 阶上三角矩阵组成的线性空间上的一个线性变换，满足 $\mathcal A(A)=\begin{pmatrix}1&2\\0&1\end{pmatrix}A$。求一个上三角矩阵 $M$（$M\ne O$），使 $M$ 及 $\mathcal A(M)$ 在基 $\varepsilon_1=\begin{pmatrix}1&0\\0&0\end{pmatrix}$，$\varepsilon_2=\begin{pmatrix}0&1\\0&0\end{pmatrix}$，$\varepsilon_3=\begin{pmatrix}0&0\\0&1\end{pmatrix}$ 下的坐标相同。
解　$\mathcal A(\varepsilon_1,\varepsilon_2,\varepsilon_3)=(\varepsilon_1,\varepsilon_2,\varepsilon_3)\begin{pmatrix}1&0&0\\0&1&2\\0&0&1\end{pmatrix}$。设 $M$ 在基 $\varepsilon_1,\varepsilon_2,\varepsilon_3$ 下的坐标为 $X=(x_1,x_2,x_3)^T$，
则 $\mathcal A(M)$ 在基 $\varepsilon_1,\varepsilon_2,\varepsilon_3$ 下的坐标为 $\begin{pmatrix}1&0&0\\0&1&2\\0&0&1\end{pmatrix}\begin{pmatrix}x_1\\x_2\\x_3\end{pmatrix}=\begin{pmatrix}x_1\\x_2+2x_3\\x_3\end{pmatrix}$，
由坐标相等可知，$x_3=0$。所以 $M=\begin{pmatrix}k_1&k_2\\0&0\end{pmatrix}$，$k_1\ne 0,k_2\ne 0$，$k_1,k_2\in R$。
六、（5 分）现有四个点 $A=(1,0)^T$，$B=(-1,0)^T$，$C=(0,1)^T$，$D=(1,1)^T$，试利用矩阵秩理论判定该四点是否共圆？
解　设圆的方程为 $x^2+y^2+ax+by+c=0$，将上述四点代入可形成如下方程组：
$\begin{pmatrix}1&0&1\\-1&0&1\\0&1&1\\1&1&1\end{pmatrix}\begin{pmatrix}a\\b\\c\end{pmatrix}=\begin{pmatrix}-1\\-1\\-1\\-2\end{pmatrix}$。
增广矩阵经过初等行变换可化为
$\begin{pmatrix}1&0&1&1\\-1&0&1&1\\0&1&1&1\\1&1&1&2\end{pmatrix}\to \begin{pmatrix}1&0&1&1\\-1&0&1&1\\0&1&1&1\\1&1&1&2\end{pmatrix}\to \begin{pmatrix}1&0&0&0\\0&1&0&0\\0&0&1&0\\0&0&0&1\end{pmatrix}$，
因为增广矩阵的秩不等于系数矩阵的秩，因此，上述方程组无解，即该四点不共圆。
校注：原答案的增广矩阵末列与上式符号相反，不影响秩的判断。
