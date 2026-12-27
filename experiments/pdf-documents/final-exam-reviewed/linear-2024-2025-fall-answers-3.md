五、（续）
$\xi_1=\left(\dfrac1{\sqrt2},\dfrac1{\sqrt2},0\right)^T$，$\xi_2=\left(-\dfrac1{3\sqrt2},\dfrac1{3\sqrt2},\dfrac4{3\sqrt2}\right)^T$。
再由 $-2E-A=\begin{pmatrix}-5&-4&2\\-4&-5&-2\\2&-2&-8\end{pmatrix}\to\begin{pmatrix}1&0&-2\\0&1&2\\0&0&0\end{pmatrix}$，
属于 $\lambda_3=-2$ 的特征向量可取为 $\xi_3=\left(\dfrac23,-\dfrac23,\dfrac13\right)^T$。
所以，得正交矩阵 $Q=(\xi_1,\xi_2,\xi_3)$，作正交变换 $x=Qy$，即
$\begin{cases}x_1=\dfrac1{\sqrt2}y_1-\dfrac1{3\sqrt2}y_2+\dfrac23y_3\\x_2=\dfrac1{\sqrt2}y_1+\dfrac1{3\sqrt2}y_2-\dfrac23y_3\\x_3=\dfrac4{3\sqrt2}y_2+\dfrac13y_3\end{cases}$
二次型 $f$ 变成标准形 $f=7y_1^2+7y_2^2-2y_3^2$。
六、求 $T$ 在这组基下的矩阵
解　由 $T(k)=i+2j$，
$T(j+k)=T(j)+T(k)=j+k$，
$T(i+j+k)=T(i)+T(j)+T(k)=i+j-k$，
得 $T(i)=i-2k$，$T(j)=-i-j+k$，$T(k)=i+2j$。
则 $T(i,j,k)=(T(i),T(j),T(k))=(i,j,k)\begin{bmatrix}1&-1&1\\0&-1&2\\-2&1&0\end{bmatrix}$。
即 $T$ 关于 $i,j,k$ 的矩阵为 $\begin{bmatrix}1&-1&1\\0&-1&2\\-2&1&0\end{bmatrix}$。
七、已知 $A=\begin{pmatrix}1&a\\1&0\end{pmatrix}$，$B=\begin{pmatrix}0&1\\1&b\end{pmatrix}$，当 $a,b$ 为何值时，存在矩阵 $C$ 使得 $AC-CA=B$，并求所有矩阵 $C$。
