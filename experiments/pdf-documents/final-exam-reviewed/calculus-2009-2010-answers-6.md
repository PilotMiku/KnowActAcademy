五、（续）
（1）$\displaystyle\varphi'(x)=e^x-\int_0^x\varphi(t)\,\mathrm dt$，再求导得 $\varphi''(x)=e^x-\varphi(x)$。又 $\varphi(0)=1$，$\varphi'(0)=1$。设 $y=\varphi(x)$，则等价的二阶微分方程初值问题为
$\begin{cases}y''+y=e^x\\y(0)=1,\quad y'(0)=1\end{cases}$。
（2）对应齐次方程的特征方程为 $r^2+1=0$，其根为 $\pm i$，故齐次通解为 $C_1\cos x+C_2\sin x$。非齐次方程有特解 $y_p=\dfrac12e^x$，所以
$y=C_1\cos x+C_2\sin x+\dfrac12e^x$。
由初值条件得 $C_1=C_2=\dfrac12$。因此 $\varphi(x)=\dfrac12(\cos x+\sin x+e^x)$。
六、原答案以 $\displaystyle F(x)=e^{-x}\int_0^x f(t)\,\mathrm dt$ 应用罗尔定理，得 $\displaystyle f(\xi)-\int_0^\xi f(t)\,\mathrm dt=0$，与题面要求的加号不一致。
按题面取 $\displaystyle F(x)=e^x\int_0^x f(t)\,\mathrm dt$，则 $F(x)$ 在 $[0,a]$ 上连续，在 $(0,a)$ 内可导，且 $F(0)=F(a)=0$。由罗尔定理，至少存在一点 $\xi\in(0,a)$ 使
$\displaystyle F'(\xi)=e^\xi\left(f(\xi)+\int_0^\xi f(t)\,\mathrm dt\right)=0$，即 $\displaystyle f(\xi)+\int_0^\xi f(t)\,\mathrm dt=0$。
