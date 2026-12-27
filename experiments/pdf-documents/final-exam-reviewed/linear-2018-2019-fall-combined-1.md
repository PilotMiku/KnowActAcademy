一、（5 分）设 $\alpha_1,\alpha_2,\alpha_3,\alpha_4$ 是任意的三维列向量。
试求：$-|\alpha_2\ \alpha_3\ \alpha_4|\alpha_1+|\alpha_1\ \alpha_3\ \alpha_4|\alpha_2-|\alpha_1\ \alpha_2\ \alpha_4|\alpha_3+|\alpha_1\ \alpha_2\ \alpha_3|\alpha_4$。
（注：$|\alpha_i\ \alpha_j\ \alpha_k|$ 是由 $\alpha_i,\alpha_j,\alpha_k$ 作为三个列构成的行列式）
解　显然，$\alpha_1,\alpha_2,\alpha_3,\alpha_4$ 是线性相关的（四个三维向量必线性相关），存在一个能由其余线性表出，不妨设
$\alpha_4=k_1\alpha_1+k_2\alpha_2+k_3\alpha_3$。
于是 $|\alpha_2\ \alpha_3\ \alpha_4|=k_1|\alpha_1\ \alpha_2\ \alpha_3|$，$|\alpha_1\ \alpha_3\ \alpha_4|=-k_2|\alpha_1\ \alpha_2\ \alpha_3|$，$|\alpha_1\ \alpha_2\ \alpha_4|=k_3|\alpha_1\ \alpha_2\ \alpha_3|$。
所以 $-|\alpha_2\ \alpha_3\ \alpha_4|\alpha_1+|\alpha_1\ \alpha_3\ \alpha_4|\alpha_2-|\alpha_1\ \alpha_2\ \alpha_4|\alpha_3+|\alpha_1\ \alpha_2\ \alpha_3|\alpha_4$
$=-k_1|\alpha_1\ \alpha_2\ \alpha_3|\alpha_1-k_2|\alpha_1\ \alpha_2\ \alpha_3|\alpha_2-k_3|\alpha_1\ \alpha_2\ \alpha_3|\alpha_3+|\alpha_1\ \alpha_2\ \alpha_3|\alpha_4=\vec{0}$。
二、（5 分）设 $A$ 为 3 阶实对称矩阵，$1,2,3$ 是矩阵 $A$ 的三个特征值，$\xi_1,\xi_2,\xi_3$ 是分别属于特征值 $1,2,3$ 的三个特征向量，满足长度分别为 $|\xi_1|=3$，$|\xi_2|=2$，$|\xi_3|=1$。现构造矩阵 $P=(\xi_1+\xi_2,\xi_2+\xi_3,\xi_3-\xi_1)$，试求 $P^TAP$。（注：$\mathbb R^3$ 中的内积按通常定义）
解　方法一：$P^TAP=\begin{pmatrix}\xi_1^T+\xi_2^T\\\xi_2^T+\xi_3^T\\\xi_3^T-\xi_1^T\end{pmatrix}(\xi_1+2\xi_2,2\xi_2+3\xi_3,3\xi_3-\xi_1)$
所以 $P^TAP=\begin{pmatrix}17&8&-9\\8&11&3\\-9&3&12\end{pmatrix}$。
方法二：由 $\xi_i^TA\xi_i=\lambda_i\xi_i^T\xi_i=\lambda_i|\xi_i|^2$ 和 $\xi_j^TA\xi_i=\lambda_i\xi_j^T\xi_i=0$
三、（5 分）
（1）验证函数集合 $\{(a_1x+a_0)\sin x+(b_1x+b_0)\cos x\mid a_0,a_1,b_0,b_1\in\mathbb R\}$ 对于函数的线性运算构成实数域上的线性空间。
（2）求微分运算 $\mathcal D$ 在基 $x\sin x,\ \sin x,\ x\cos x,\ \cos x$ 下的矩阵。
解　（1）根据线性空间的定义验证。
（2）$\mathcal D(x\sin x)=\sin x+x\cos x$；$\mathcal D(\sin x)=\cos x$；
$\mathcal D(x\cos x)=\cos x-x\sin x$；$\mathcal D(\cos x)=-\sin x$。
$\mathcal D(x\sin x,\ \sin x,\ x\cos x,\ \cos x)=(x\sin x,\ \sin x,\ x\cos x,\ \cos x)\begin{pmatrix}0&0&-1&0\\1&0&0&-1\\1&0&0&0\\0&1&1&0\end{pmatrix}$。
