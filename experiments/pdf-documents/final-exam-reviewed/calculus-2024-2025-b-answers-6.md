五、单调区间、极值与渐近线（续）
按所写函数 $y=(x-1)e^{\frac\pi2+\arctan x}$ 求导，
$y'=e^{\frac\pi2+\arctan x}+(x-1)e^{\frac\pi2+\arctan x}\frac1{1+x^2}=e^{\frac\pi2+\arctan x}\frac{x^2+x}{1+x^2}.$
当 $x>0$ 或 $x<-1$ 时，$y'>0$，单调递增。当 $-1<x<0$ 时，$y'<0$，单调递减。
极大值 $y(-1)=-2e^{\frac\pi4}$，极小值 $y(0)=-e^{\frac\pi2}$。
求斜渐近线，先计算斜率
$a_1=\lim_{x\to+\infty}\frac{y}{x}=e^\pi,\qquad a_2=\lim_{x\to-\infty}\frac{y}{x}=1.$
原答案取 $t=1/x$，给出截距 $b_1=-e^\pi,b_2=-1$，写出的渐近线为 $y=e^\pi(x-1)$ 或 $y=x-1$。
校注：原答案计算截距时漏掉了指数项的一阶变化。两端都有 $e^{\frac\pi2+\arctan x}=a_i(1-1/x+o(1/x))$，所以 $y=a_i(x-2)+o(1)$。渐近线应为 $y=e^\pi(x-2)$ 和 $y=x-2$。
