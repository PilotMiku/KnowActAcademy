九、广义积分（续）
换元后把被积函数展开为幂级数，逐项积分，
$I=\int_0^1\frac{\ln(1+t)}{t}\,dt=\sum_{n=1}^\infty\int_1^0\frac{(-1)^nt^{n-1}}n\,dt=-\sum_{n=1}^\infty\frac{(-1)^n}{n^2}.$
即 $I=1+\dfrac1{3^2}+\dfrac1{5^2}+\cdots-\left(\dfrac1{2^2}+\dfrac1{4^2}+\cdots\right)$。
由 $\displaystyle\sum_{n=1}^\infty\frac1{n^2}=\frac{\pi^2}6$ 得
$\sum_{n=1}^\infty\frac1{(2n)^2}=\frac{\pi^2}{24},\qquad\sum_{n=1}^\infty\frac1{(2n-1)^2}=\frac{3\pi^2}{24}.$
最后代入 $I=\dfrac{3\pi^2}{24}-\dfrac{\pi^2}{24}=\dfrac{\pi^2}{12}$。
