（2）重要极限与莱布尼茨公式
原题 若函数 $\displaystyle f(t)=\lim_{x\to\infty}t\left(1+\frac1x\right)^{tx}$，求 $f^{(n)}(t).$
解题思路 求极限时把 $t$ 当作常数。得到 $f(t)$ 后，先算前两阶导数观察规律，
再用莱布尼茨公式说明规律对任意正整数 $n$ 都成立。
参考解答 利用重要极限 $\displaystyle\lim_{x\to\infty}(1+1/x)^x=e$，得
$\displaystyle f(t)=t\lim_{x\to\infty}\left[\left(1+\frac1x\right)^x\right]^t=te^t.$
分别求一阶和二阶导数，得 $f'(t)=(t+1)e^t$，$f''(t)=(t+2)e^t$。
由乘积的高阶导数公式，
$\displaystyle(uv)^{(n)}=\sum_{j=0}^{n}\binom{n}{j}u^{(j)}v^{(n-j)}.$
取 $u=t$，$v=e^t$。因 $u'=1$，且 $u$ 从二阶起的导数均为零，故只剩 $j=0$ 和 $j=1$ 两项。
其中，$j=1$ 表示只对 $t$ 求一次导数。在 $n$ 次求导中有 $n$ 种选择，所以这一项的系数是 $n$。
$(te^t)^{(n)}=t(e^t)^{(n)}+n\cdot1\cdot(e^t)^{(n-1)}=te^t+ne^t.$
答案 $f^{(n)}(t)=(t+n)e^t.$
（3）分界点处的可导条件
原题 求参数 $a,b$ 的值，使函数 $f(x)=\begin{cases}e^{a(x-1)}-1, & x\le1,\\ \ln x+b, & x>1,\end{cases}$ 在 $x=1$ 处可导。
解题思路 分界点可导必连续。先用连续性确定 $b$，再比较左右导数确定 $a$。
参考解答 由第一段得 $f(1)=0$。要使 $f$ 在 $x=1$ 处连续，必须有
$\displaystyle\lim_{x\to1^-}f(x)=\lim_{x\to1^+}(\ln x+b)=b=f(1)=0.$
取 $b=0$，分别按导数定义计算左、右导数。
$\displaystyle f'_-(1)=\lim_{h\to0^-}\frac{e^{ah}-1}{h}=a,\qquad f'_+(1)=\lim_{h\to0^+}\frac{\ln(1+h)}{h}=1.$
两侧导数相等当且仅当 $a=1$。此时连续性和可导条件同时满足。
答案 $a=1$，$b=0$。此时 $f'(1)=1$。
易错点 若直接对 $\ln x+b$ 求导，常数 $b$ 会消失，就容易漏掉连续性条件。
