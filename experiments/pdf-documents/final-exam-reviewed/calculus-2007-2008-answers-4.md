四、计算题（续）
4. $\displaystyle\int\ln(x+\sqrt{1+x^2})\,\mathrm dx=x\ln(x+\sqrt{1+x^2})-\int\frac{x\,\mathrm dx}{\sqrt{1+x^2}}$
$=x\ln(x+\sqrt{1+x^2})-\sqrt{1+x^2}+C$。
5. 设 $x=\sin t$，则 $\sqrt{1-x^2}=\cos t$，$\mathrm dx=\cos t\,\mathrm dt$。于是
$\displaystyle\int_{1/\sqrt2}^1\frac{\sqrt{1-x^2}}{x^2}\,\mathrm dx=\int_{\pi/4}^{\pi/2}(\csc^2t-1)\,\mathrm dt=[-\cot t-t]_{\pi/4}^{\pi/2}=1-\frac\pi4$。
6. 对应齐次方程的特征方程为 $r^2+4=0$，其根为 $\pm2i$。齐次通解为 $y_h=C_1\cos2x+C_2\sin2x$。
因 $\pm i$ 不是特征根，设非齐次特解 $y_p=(ax+b)\cos x+(cx+d)\sin x$。代入原方程，比较两端同类项系数得
$\begin{cases}3a=1\\3b+2c=0\\3c=0\\3d-2a=0\end{cases}$，解得 $a=\dfrac13,\ b=c=0,\ d=\dfrac29$。
通解为 $y=C_1\cos2x+C_2\sin2x+\dfrac13x\cos x+\dfrac29\sin x$。
五、设 $P(x,x^2)$ 是曲边 $OB$ 上任一点。过该点的切线方程为 $Y-x^2=2x(X-x)$，与 $\overline{OA}$ 和 $\overline{AB}$ 的交点分别为 $C\left(\dfrac x2,0\right)$ 和 $D(8,16x-x^2)$。
所围成的三角形面积 $S(x)=\dfrac12\left(8-\dfrac x2\right)(16x-x^2)=\dfrac14x(16-x)^2$，$0\le x\le8$。
$S'(x)=\dfrac14(16-3x)(16-x)$。当 $0<x<\dfrac{16}3$ 时 $S'(x)>0$，当 $\dfrac{16}3<x<8$ 时 $S'(x)<0$。
因此 $x=\dfrac{16}3$ 时面积取最大值，所求点为 $\left(\dfrac{16}3,\dfrac{256}9\right)$。
