二、（续）令 $Q=(\gamma_1,\gamma_2,\gamma_3)=\begin{pmatrix}\frac1{\sqrt2}&0&\frac1{\sqrt2}\\\frac1{\sqrt2}&0&-\frac1{\sqrt2}\\0&1&0\end{pmatrix}$。则经正交变换 $x=Qy$ 后有 $f(x_1,x_2,x_3)=2y_1^2+2y_2^2$。
三、（10 分）证明　（1）设 $x$ 为 $n$ 维列向量，若 $Ax=0$，则 $A^T(Ax)=0$，即 $(A^TA)x=0$。
若 $x$ 满足 $(A^TA)x=0$，则 $x^T(A^TA)x=0$，即 $(Ax)^TAx=0$，故 $Ax=0$。
可见 $Ax=0$ 与 $A^T(Ax)=0$ 同解，故 $R(A^TA)=R(A)$。
（2）因为 $H^T=(E-2xx^T)^T=E-2(x^T)^Tx^T=E-2xx^T=H$，所以 $H$ 是对称矩阵。
又 $HH^T=HH=(E-2xx^T)(E-2xx^T)=E-4xx^T+4xx^Txx^T$，$x$ 是 $n$ 维单位列向量，即 $x^Tx=1$，
所以 $HH^T=E-4xx^T+4x(x^Tx)x^T=E$，即 $H$ 是正交矩阵。综上所述，$H$ 是对称的正交矩阵。
校注：原答案单位列向量的条件误印为 $xx^T=1$，应为 $x^Tx=1$。
四、（10 分）解　$A^*X=A^{-1}+2X\Rightarrow AA^*X=AA^{-1}+2AX\Rightarrow |A|EX=E+2AX\Rightarrow(|A|E-2A)X=E$。
$|A|=-4$，$-4E-2A$ 可逆，$X=(-4E-2A)^{-1}=\begin{pmatrix}-\frac14&-\frac14&0\\0&-\frac14&-\frac14\\-\frac14&0&-\frac14\end{pmatrix}$。
五、（10 分）解　因为
$(\alpha_1,\alpha_2,\alpha_3,\alpha_4)=\begin{pmatrix}1&4&-1&2\\2&-1&-3&1\\1&-5&-4&2\\3&-6&-7&3\end{pmatrix}\sim\begin{pmatrix}1&0&0&-3/2\\0&1&0&1/2\\0&0&1&-3/2\\0&0&0&0\end{pmatrix}$，
所以 $R(\alpha_1,\alpha_2,\alpha_3,\alpha_4)=R(\alpha_1,\alpha_2,\alpha_3)=3$，向量组 $\alpha_1,\alpha_2,\alpha_3$ 是一个极大线性无关组。且有 $\alpha_4=-\dfrac32\alpha_1+\dfrac12\alpha_2-\dfrac32\alpha_3$。（注：答案不唯一）
六、（10 分）解　从第 $n$ 行开始，前一行乘 $(-1)$ 加到后一行，再将第一列乘以 $(-1)$ 加到其他各列，则
$\displaystyle \text{原式}=\begin{vmatrix}1&1&2&\cdots&n-1\\1&0&0&\cdots&-n\\1&0&0&\cdots&0\\\vdots&\vdots&\vdots&\ddots&\vdots\\1&-n&0&\cdots&0\end{vmatrix}=\left(\sum_{i=1}^n\dfrac in\right)\begin{vmatrix}0&0&\cdots&-n\\0&0&\cdots&0\\\vdots&\vdots&\cdots&\vdots\\-n&0&\cdots&0\end{vmatrix}_{(n-1)\times(n-1)}$
$\displaystyle =(-1)^{\frac{(n-1)(n-2)}2}(-1)^{n-1}n^{n-1}\sum_{i=1}^n\frac in=(-1)^{\frac{n(n-1)}2}n^{n-1}\cdot\dfrac{n+1}2$。
七、（10 分，解答见下页）
