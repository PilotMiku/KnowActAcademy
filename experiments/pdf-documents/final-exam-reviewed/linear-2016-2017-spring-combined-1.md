一、（5 分）设 $A$ 是 5 阶非零方阵，满足 $A^2=O$，试求齐次线性方程组 $Ax=\mathbf{0}$ 的基础解系中解向量个数的范围。
解　因为矩阵 $A$ 是 5 阶非零方阵，所以 $1\le R(A)\le 5$。
又因为 $A^2=O$，所以 $R(A)+R(A)=2R(A)\le 5\Rightarrow R(A)\le 2$。
因为 $n$ 元齐次线性方程组 $Ax=\mathbf{0}$ 基础解系中含有 $n-R(A)$ 个解，
所以，齐次线性方程组 $Ax=\mathbf{0}$ 的基础解系中解向量个数的范围是 $3\le 5-R(A)\le 4$。
二、（5 分）已知 $3\times 5$ 阶矩阵 $A$ 的秩等于 2，
（1）试确定齐次线性方程组 $A^TAx=0$ 解空间的维数；
（2）对于任意的 3 维列向量 $\beta$，试判断方程组 $A^TAx=A^T\beta$ 是否有解？
解　因为 $Ax=0$ 与 $A^TAx=0$ 有相同的解空间，进而有相同的维数，
所以 $\operatorname{Rank}(A^TA)=\operatorname{Rank}(A)=2$。
因为齐次线性方程组 $A^TAx=0$ 解空间的维数等于 $5-R(A^TA)$，
所以齐次线性方程组 $A^TAx=0$ 解空间的维数等于 3。
因为 $R(A)=R(A^TA)\le R(A^TA\ \ A^T\beta)=R(A^T(A\ \ \beta))\le R(A^T)=R(A)$，
所以有，$R(A^TA)=R(A^TA\ \ A^T\beta)$，
进而方程组 $A^TAx=A^T\beta$ 有解。
三、（5 分）已知三维列向量 $\alpha,\beta$ 满足 $\alpha^T\beta\ne 0$，$\alpha^T\beta\ne 1$。试求矩阵 $E-\alpha\beta^T$ 的所有特征值，并判断矩阵 $E-\alpha\beta^T$ 是否可逆。
解　因为 $(E-\alpha\beta^T)\alpha=(1-\beta^T\alpha)\alpha$，
所以 $1-\beta^T\alpha$ 是一个特征值。
令 $\eta_1,\eta_2$ 是互异的两个非零向量，满足 $\eta_1^T\beta=0$，$\eta_2^T\beta=0$。
因为 $(E-\alpha\beta^T)\eta_i=\eta_i,i=1,2$，所以 1 是一个代数重数至少是 2 的特征值。
因此，矩阵 $E-\alpha\beta^T$ 的所有特征值是 $1-\beta^T\alpha$，1，1。
因为矩阵的行列式等于所有特征值的乘积，
所以 $E-\alpha\beta^T$ 的行列式等于 $1-\beta^T\alpha\ne 0$，进而，$E-\alpha\beta^T$ 为可逆矩阵。
