三、1. 三阶导数（续）
$f''(x)=e^{f(x)}f'(x)\quad\Rightarrow\quad f''(2)=e^2.$
$f'''(x)=e^{f(x)}[f'(x)]^2+e^{f(x)}f''(x)\quad\Rightarrow\quad f'''(2)=2e^3.$
2. 间断点及其类型
$\lim_{x\to1^+}e^{\frac1{x-1}}=+\infty,\qquad\lim_{x\to1^-}e^{\frac1{x-1}}=0.$
所以 $x=1$ 为第二类间断点。
$\lim_{x\to0^+}e^{\frac1{x-1}}=e^{-1},\qquad\lim_{x\to0^-}\ln(1+x)=0.$
所以 $x=0$ 为第一类跳跃间断点。
3. 含参积分等式求导
进行换元 $u=t+x^2$，则积分上下限分别变为 $4x^2$ 与 $x^2$。
$\int_0^y e^{t^2}\,dt=\int_{x^2}^{4x^2}\ln\sqrt{u}\,du.$
关于 $x$ 求导得 $e^{y^2}y'=8x\ln(2x)-2x\ln x$，所以
$\frac{dy}{dx}=\frac{8x\ln(2x)-2x\ln x}{e^{y^2}}.$
四、验证拉格朗日中值定理（6 分）
先检验 $x=0$ 处的连续性。
