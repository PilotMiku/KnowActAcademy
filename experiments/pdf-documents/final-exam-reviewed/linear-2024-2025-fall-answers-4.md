七、（续）
解　设矩阵 $C=\begin{pmatrix}x_1&x_2\\x_3&x_4\end{pmatrix}$，则
$AC=\begin{pmatrix}1&a\\1&0\end{pmatrix}\begin{pmatrix}x_1&x_2\\x_3&x_4\end{pmatrix}=\begin{pmatrix}x_1+ax_3&x_2+ax_4\\x_1&x_2\end{pmatrix}$，
$CA=\begin{pmatrix}x_1&x_2\\x_3&x_4\end{pmatrix}\begin{pmatrix}1&a\\1&0\end{pmatrix}=\begin{pmatrix}x_1+x_2&ax_1\\x_3+x_4&ax_3\end{pmatrix}$，
$AC-CA=\begin{pmatrix}-x_2+ax_3&-ax_1+x_2+ax_4\\x_1-x_3-x_4&x_2-ax_3\end{pmatrix}$。
由 $AC-CA=B$，得
$\begin{cases}-x_2+ax_3=0\\-ax_1+x_2+ax_4=1\\x_1-x_3-x_4=1\\x_2-ax_3=b\end{cases}$
此为四元非齐次线性方程组，欲使得矩阵 $C$ 存在，则此非齐次线性方程组必有解，而该非齐次线性方程对应的增广矩阵为
$\bar A=\begin{pmatrix}0&-1&a&0&0\\-a&1&0&a&1\\1&0&-1&-1&1\\0&1&-a&0&b\end{pmatrix}\to\begin{pmatrix}1&0&-1&-1&1\\0&1&-a&0&0\\0&0&0&0&b\\0&0&0&0&1+a\end{pmatrix}$。
校注：原答案增广矩阵第 4 行第 3 列印为 $-1$，此处按上方方程取 $-a$。
所以当 $1+a=0,b=0$，即 $a=-1,b=0$ 时，非齐次线性方程组有解，存在矩阵 $C$，使得 $AC-CA=B$。
又 $\bar A\to\begin{pmatrix}1&0&-1&-1&1\\0&1&1&0&0\\0&0&0&0&0\\0&0&0&0&0\end{pmatrix}$，
所以 $x=\begin{pmatrix}x_1\\x_2\\x_3\\x_4\end{pmatrix}=c_1\begin{pmatrix}1\\-1\\1\\0\end{pmatrix}+c_2\begin{pmatrix}1\\0\\0\\1\end{pmatrix}+\begin{pmatrix}1\\0\\0\\0\end{pmatrix}=\begin{pmatrix}c_1+c_2+1\\-c_1\\c_1\\c_2\end{pmatrix}$。
所以 $C=\begin{pmatrix}c_1+c_2+1&-c_1\\c_1&c_2\end{pmatrix}$（$c_1,c_2$ 为任意实数）。
