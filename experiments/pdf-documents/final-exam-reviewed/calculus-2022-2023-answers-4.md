八、（4 分）证明　不妨设 $f'''(a)>0$，由三阶导数定义，
$f'''(a)=\lim_{x\to a}\frac{f''(x)-f''(a)}{x-a}=\lim_{x\to a}\frac{f''(x)}{x-a}>0.$
校注：原答案第一式将 $f''(a)$ 误写为 $f''(0)$。
由函数极限的保号性，存在 $\delta>0$，当 $0<|x-a|<\delta$ 时，有 $\dfrac{f''(x)}{x-a}>0$。
从而当 $a-\delta<x<a$ 时，$f''(x)<0$，当 $a<x<a+\delta$ 时，$f''(x)>0$。因此 $(a,f(a))$ 是曲线 $y=f(x)$ 的拐点。
九、（4 分）证明　由 $f(0)=f(1)=0$ 得
$\int_0^1 f(x)\,dx=\int_0^{1/2}[f(x)-f(0)]\,dx+\int_{1/2}^1[f(x)-f(1)]\,dx.$
分别应用拉格朗日中值定理，两个差为 $f'(\xi_1)x$ 和 $f'(\xi_2)(x-1)$。因此
$\left|\int_0^1 f(x)\,dx\right|\le\left[\int_0^{1/2}x\,dx+\int_{1/2}^1(1-x)\,dx\right]\max_{0\le x\le1}|f'(x)|$
$=\left(\frac18+\frac18\right)\max_{0\le x\le1}|f'(x)|=\frac14\max_{0\le x\le1}|f'(x)|.$
