一、解　将行列式最后一列拆成两列分别计算，得
$D_n=\begin{vmatrix}x-1&1&1&\cdots&0\\0&x-1&1&\cdots&0\\0&0&x-1&\cdots&0\\\vdots&\vdots&\vdots&\ddots&\vdots\\1&1&1&\cdots&2\end{vmatrix}+(x-2)D_{n-1}$
$=2(x-1)^{n-1}+(x-2)D_{n-1}$。（5 分）
同理，转置后有
$D_n^T=\begin{vmatrix}x-2&-1&-1&\cdots&0\\0&x-2&-1&\cdots&0\\0&0&x-2&\cdots&0\\\vdots&\vdots&\vdots&\ddots&\vdots\\2&2&2&\cdots&1\end{vmatrix}+(x-1)D_{n-1}$
$=(x-2)^{n-1}+(x-1)D_{n-1}$。
$D_{n-1}=2(x-1)^{n-1}-(x-2)^{n-1}\Rightarrow D_n=2(x-1)^n-(x-2)^n$。（10 分）
二、解　由 $X=AX+B$，得 $(E-A)X=B$。
又 $|E-A|=\begin{vmatrix}1&-1&0\\1&0&-1\\1&0&2\end{vmatrix}=3\ne0$。所以 $(E-A)$ 可逆，故 $X=(E-A)^{-1}B$。（3 分）
$\begin{pmatrix}1&-1&0&1&0&0\\1&0&-1&0&1&0\\1&0&2&0&0&1\end{pmatrix}\to\begin{pmatrix}1&0&0&0&\frac23&\frac13\\0&1&0&-1&\frac23&\frac13\\0&0&1&0&-\frac13&\frac13\end{pmatrix}$，
$(E-A)^{-1}=\begin{bmatrix}0&\frac23&\frac13\\-1&\frac23&\frac13\\0&-\frac13&\frac13\end{bmatrix}$。（7 分）
