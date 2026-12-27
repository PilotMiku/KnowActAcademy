四、（8 分）
证明　$F(x)=x^2\displaystyle\int_0^xf'(t)\,\mathrm dt-\displaystyle\int_0^xt^2f'(t)\,\mathrm dt$，
$F'(x)=2x\displaystyle\int_0^x f'(t)\,\mathrm dt=2x[f(x)-f(0)]$。
因为 $a$ 为函数 $F(x)$ 的驻点，所以 $F'(a)=0$，即 $f(a)=f(0)$。根据罗尔定理，存在 $c\in(0,a)$ 使 $f'(c)=0$。
五、（8 分）
特征方程 $r^2-2r+5=0$ 的根为 $r_{1,2}=1\pm2i$，齐次方程通解为 $y_h=e^x(C_1\cos2x+C_2\sin2x)$。
设非齐次方程的特解为 $y_p=e^x(ax+b)$，代入得 $a=\dfrac14,\ b=0$。
原方程的通解为 $y=e^x(C_1\cos2x+C_2\sin2x)+\dfrac14xe^x$。
由 $y(0)=0,\ y'(0)=2$ 得 $C_1=0,\ C_2=\dfrac78$，所求曲线方程为 $y=\dfrac78e^x\sin2x+\dfrac14xe^x$。
六、（8 分）
将 $\sin x$ 在 $x_0=\dfrac{\pi}6$ 处按泰勒公式展开，令 $x=\dfrac{31\pi}{180}$，有
$\sin x=\sin x_0+\cos x_0(x-x_0)-\dfrac{\sin x_0}2(x-x_0)^2+\cdots+R_n$。
$|R_n|=\left|\dfrac{\sin(\xi+\frac{n+1}2\pi)}{(n+1)!}\left(\dfrac{\pi}{180}\right)^{n+1}\right|<\dfrac1{(n+1)!}\left(\dfrac1{40}\right)^{n+1}$。
只要 $n\ge2$，就能使 $\sin31^\circ$ 的近似值精确到四位小数。
