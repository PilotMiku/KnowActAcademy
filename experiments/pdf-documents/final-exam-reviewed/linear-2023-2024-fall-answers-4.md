九、（续）　（2）由（1）知 $BA=\begin{pmatrix}1&1\\1&1\\2&2\end{pmatrix}\begin{pmatrix}0&1&1\\1&0&1\end{pmatrix}=\begin{pmatrix}1&1&2\\1&1&2\\2&2&4\end{pmatrix}$，故二次型矩阵为 $C=BA$。
由 $|\lambda E-C|=\begin{vmatrix}\lambda-1&-1&-2\\-1&\lambda-1&-2\\-2&-2&\lambda-4\end{vmatrix}=0$，得 $\lambda_1=\lambda_2=0,\lambda_3=6$。
当 $\lambda_1=\lambda_2=0$ 时，$Cx=0$，得基础解系为 $\eta_1=(-1,1,0)^T$，$\eta_2=(-1,-1,1)^T$。
当 $\lambda_3=6$ 时，$(6E-C)x=0$，得基础解系为 $\eta_3=(1,1,2)^T$。
可知 $\eta_1,\eta_2,\eta_3$ 为正交向量组，将其单位化得 $\gamma_1=\dfrac{\eta_1}{\sqrt2}$，$\gamma_2=\dfrac{\eta_2}{\sqrt3}$，$\gamma_3=\dfrac{\eta_3}{\sqrt6}$。
故正交矩阵为 $Q=\begin{pmatrix}-\frac1{\sqrt2}&-\frac1{\sqrt3}&\frac1{\sqrt6}\\\frac1{\sqrt2}&-\frac1{\sqrt3}&\frac1{\sqrt6}\\0&\frac1{\sqrt3}&\frac2{\sqrt6}\end{pmatrix}$，
此时二次型经正交变换 $x=Qy$ 可化为标准形 $f=6y_3^2$。（10 分）
十、解　设向量组 $\alpha_1=(10,22,32,53,0)^T$，$\alpha_2=(10,26,31,64,5)^T$，$\alpha_3=(10,18,29,50,8)^T$，$\beta=(60,128,181,331,34)^T$，
$(\alpha_1,\alpha_2,\alpha_3,\beta)=\begin{pmatrix}10&10&10&60\\22&26&18&128\\32&31&29&181\\53&64&50&331\\0&5&8&34\end{pmatrix}\to\begin{pmatrix}1&0&0&1\\0&1&0&2\\0&0&1&3\\0&0&0&0\\0&0&0&0\end{pmatrix}$。（5 分）
$R(\alpha_1,\alpha_2,\alpha_3,\beta)=R(\alpha_1,\alpha_2,\alpha_3)=3$，故 $\beta$ 能被 $\alpha_1,\alpha_2,\alpha_3$ 线性表示，$\beta=\alpha_1+2\alpha_2+3\alpha_3$。
所以能用这三种型号混凝土配出满足要求的新型混凝土。需要三种混凝土分别 1 吨、2 吨、3 吨。（10 分）
