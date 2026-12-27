三、2. 解　$R(A^*)=\begin{cases}4,&R(A)=4\\1,&R(A)=3\\0,&R(A)=2\text{ 或 }1\\0,&R(A)=0\end{cases}$。
当 $R(A)=0$ 或 $R(A)=4$ 时，矩阵 $A$ 与 $A^*$ 等价。
$R(A)=0$ 时，$a=b=0$。$R(A)=4$ 时，
$|A|=(a+3b)\begin{vmatrix}1&b&b&b\\0&a-b&0&0\\0&0&a-b&0\\0&0&0&a-b\end{vmatrix}=(a+3b)(a-b)^3\ne0$。
综上，$a=b=0$ 或 $a\ne b$ 且 $a\ne-3b$ 时，矩阵 $A$ 与 $A^*$ 等价。
四、解　$|\alpha_1,\alpha_2,\alpha_3|\ne0$，$\alpha_1,\alpha_2,\alpha_3,\alpha_4$ 线性相关，$\alpha_1,\alpha_2,\alpha_3$ 是生成空间 $L(\alpha_1,\alpha_2,\alpha_3,\alpha_4)$ 的一组基。
生成空间的一组规范正交基可以取为 $(1,0,0)^T,(0,1,0)^T,(0,0,1)^T$。
或先正交化，令 $\beta_1=\alpha_1=(1,2,0)^T$，
$\beta_2=\alpha_2-\dfrac{[\alpha_2,\beta_1]}{[\beta_1,\beta_1]}\beta_1=(-\frac45,\frac25,2)^T$，
$\beta_3=\alpha_3-\dfrac{[\alpha_3,\beta_1]}{[\beta_1,\beta_1]}\beta_1-\dfrac{[\alpha_3,\beta_2]}{[\beta_2,\beta_2]}\beta_2=(\frac13,-\frac16,\frac16)^T$。
再单位化，$\gamma_1=\dfrac1{\sqrt5}(1,2,0)^T$，$\gamma_2=\dfrac1{\sqrt{30}}(-2,1,5)^T$，$\gamma_3=\dfrac1{\sqrt6}(2,-1,1)^T$。
$\gamma_1,\gamma_2,\gamma_3$ 为生成空间 $L(\alpha_1,\alpha_2,\alpha_3,\alpha_4)$ 的一组规范正交基，维数为 3。
校注：原答案的 $\beta_1$ 末尾多印了一个 2，此处按题面三维向量转写。
