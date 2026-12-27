四、（a）$\sin\sqrt x=\sqrt x-\dfrac{(\sqrt x)^3}{3!}+\dfrac{(\sqrt x)^5}{5!}+\cdots+(-1)^{n-1}\dfrac{(\sqrt x)^{2n-1}}{(2n-1)!}+\cdots$（$x\ge0$）。
$\dfrac{\sin\sqrt x}{\sqrt x}=1-\dfrac x{3!}+\dfrac{x^2}{5!}+\cdots+(-1)^{n-1}\dfrac{x^{n-1}}{(2n-1)!}+\cdots$（$x>0$）。
且右边的级数在 $x=0$ 点收敛于 $g(0)=1$，所以
$g(x)=1-\dfrac x{3!}+\dfrac{x^2}{5!}+\cdots+(-1)^{n-1}\dfrac{x^{n-1}}{(2n-1)!}+\cdots$（$x\ge0$）。
（b）由 $\dfrac{g^{(n)}(0)}{n!}=a_n\Rightarrow g^{(n)}(0)=a_nn!=\dfrac{(-1)^nn!}{(2n+1)!}$。
（c）比较 $x$ 的系数可得 $\displaystyle a_0\sum_{n=1}^\infty\left(-\frac1{\varepsilon_n}\right)=a_1$，由于 $\varepsilon_n\ne0$，所以 $\displaystyle a_0\ne0\Rightarrow\sum_{n=1}^\infty\frac1{\varepsilon_n}=-\frac{a_1}{a_0}$。
（d）由 $g(x)=0$ 可得 $x=k^2\pi^2$（$k$ 为正整数），因此
$\displaystyle 1-\frac x{3!}+\frac{x^2}{5!}+\cdots+(-1)^{n-1}\frac{x^{n-1}}{(2n-1)!}+\cdots=\prod_{k=1}^\infty\left(1-\frac x{k^2\pi^2}\right)$。
校注：原答案（d）中部分 $x$ 的指数与（a）和（c）不一致，此处按（a）的展开式及题设因式分解公式整理。
（e）由（c）得 $\displaystyle\sum_{n=1}^\infty\frac1{n^2\pi^2}=\frac16\Rightarrow\sum_{n=1}^\infty\frac1{n^2}=\frac{\pi^2}6$。
