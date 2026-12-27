一、填空题
1. $a^{n-1}$
2. $\begin{pmatrix}\frac16&\frac13&\frac12\\0&\frac13&\frac12\\0&0&\frac12\end{pmatrix}$ 或 $\dfrac16\begin{pmatrix}1&2&3\\0&2&3\\0&0&3\end{pmatrix}$ 或 $\dfrac16A^{-1}$
3. $2$　4. $2$　5. $3$　6. $1$　7. $-8$　8. $n-1$　9. $3$　10. $11/9$
二、解　由 $A^*BA=2BA-8E$，所以 $(A^*-2E)BA=-8E$，
又因为 $A^*=|A|A^{-1}=\operatorname{diag}(-2,1,-2)$，所以 $2E-A^*=\operatorname{diag}(4,1,4)$，故
$B=8(2E-A^*)^{-1}A^{-1}=8\begin{bmatrix}\frac14&&\\&1&\\&&\frac14\end{bmatrix}\begin{bmatrix}1&&\\&-\frac12&\\&&1\end{bmatrix}=\begin{bmatrix}2&&\\&-4&\\&&2\end{bmatrix}$。
三、解　$\displaystyle D_{n+1}=\begin{vmatrix}\sum_{i=1}^n a_i&a_1&a_2&\cdots&a_n\\0&x&0&\cdots&0\\0&-x&x&\cdots&0\\\cdots&\cdots&\cdots&\cdots&\cdots\\0&0&0&\cdots&x\end{vmatrix}$
$\displaystyle =\begin{vmatrix}x&0&\cdots&0\\-x&x&\cdots&0\\\cdots&\cdots&\cdots&\cdots\\0&0&\cdots&x\end{vmatrix}\sum_{i=1}^n a_i=x^n\sum_{i=1}^n a_i$。
校注：原答案求和下标均印为 $i=1$，题面首项为 $a_0$，应从 $i=0$ 开始求和。
四、解　$A=\begin{pmatrix}0&3&2&-1\\1&-2&0&2\\-2&4&6&-6\\3&3&3&4\end{pmatrix}\to\begin{pmatrix}1&0&0&\frac{16}9\\0&1&0&-\frac19\\0&0&1&-\frac13\\0&0&0&0\end{pmatrix}$。
极大无关组为 $\alpha_1,\alpha_2,\alpha_3$，$\alpha_4=\dfrac{16}9\alpha_1-\dfrac19\alpha_2-\dfrac13\alpha_3$。
