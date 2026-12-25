（2）嵌套根式的换元积分
原题 求 $\displaystyle\int\frac{dx}{\sqrt{x}\sqrt{1+\sqrt{x}}}$
解题思路 分母里有 $\sqrt{x}$，可以先找与 $dx/\sqrt{x}$ 对应的微分。
注意到 $d(1+\sqrt{x})$ 正好含有这个因子，令外层根号内的整体为新变量即可。
参考解答 在 $x>0$ 上，令 $u=1+\sqrt{x}$，则
$du=\frac{1}{2\sqrt{x}}dx,\qquad \frac{dx}{\sqrt{x}}=2du.$
将 $\sqrt{1+\sqrt{x}}$ 换为 $\sqrt{u}$，得
$\displaystyle\int\frac{dx}{\sqrt{x}\sqrt{1+\sqrt{x}}}=2\int u^{-1/2}du=4\sqrt{u}+C.$
答案 原积分为 $4\sqrt{1+\sqrt{x}}+C$，其中 $C$ 为任意常数。
验算 对原函数求一次导数，用链式法则分别对外层和内层根式求导。
$\displaystyle(4\sqrt{1+\sqrt{x}})'=4\cdot\frac{1}{2\sqrt{1+\sqrt{x}}}\cdot\frac{1}{2\sqrt{x}}=\frac{1}{\sqrt{x}\sqrt{1+\sqrt{x}}}$
（3）隐函数的导数
原题 求由 $xy=e^{x+y}$ 所确定的隐函数 $y=y(x)$ 的导数 $\frac{dy}{dx}$。
解题思路 等式中的 $y$ 是 $x$ 的函数。左边的 $xy$ 要按乘积法则求导。
右边的指数 $x+y$ 也随 $x$ 变化，求导时要用链式法则。
参考解答 对等式两边关于 $x$ 求导，由 $(xy)'=y+xy'$ 和 $(x+y)'=1+y'$ 得
$y+xy'=e^{x+y}(1+y').$
把含 $y'$ 的项移到左边，提取公因子 $y'$。
$(x-e^{x+y})y'=e^{x+y}-y.$
再用题设中的 $e^{x+y}=xy$ 化简分子、分母。
答案 $\displaystyle\frac{dy}{dx}=\frac{e^{x+y}-y}{x-e^{x+y}}=\frac{y(x-1)}{x(1-y)}$
分母检查 由 $xy=e^{x+y}>0$ 可知 $x\ne0$。若 $y=1$，由 $e^t\ge1+t$ 得
$x=e^{x+1}\ge x+2$，矛盾。因此 $x(1-y)\ne0$。
