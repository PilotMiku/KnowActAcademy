东北大学《高等数学(上)》
2025-2026 学年秋季学期期末试卷（A 卷）参考答案
一、极限、积分、隐函数与级数（每题 5 分，共 20 分）
（1）对数展开与相消
原题 求 $\displaystyle\lim_{x\to+\infty}\left[x-x^2\ln\left(1+\frac1x\right)\right]$
解题思路 当 $x\to+\infty$ 时，$\ln(1+1/x)\sim 1/x$，
所以 $x^2\ln(1+1/x)$ 的首项也是 $x$。两项相减时，
首项恰好抵消。要求出差的极限，就要再多保留一项。
参考解答 令 $u=1/x$。当 $x\to+\infty$ 时，$u\to0^+$，原式化为
$\displaystyle\lim_{u\to0^+}\left[\frac1u-\frac{\ln(1+u)}{u^2}\right]=\lim_{u\to0^+}\frac{u-\ln(1+u)}{u^2}$
分母为 $u^2$，将对数在 $u=0$ 处展开到二阶。
$\displaystyle\ln(1+u)=u-\frac{u^2}{2}+o(u^2)$
把展开式代入分子，注意括号外的负号。
$\displaystyle u-\ln(1+u)=u-\left[u-\frac{u^2}{2}+o(u^2)\right]=\frac{u^2}{2}+o(u^2)$
分子、分母同除以 $u^2$，余项 $o(u^2)/u^2$ 趋于零。
答案 $\displaystyle\lim_{u\to0^+}\frac{u-\ln(1+u)}{u^2}=\lim_{u\to0^+}\left(\frac12+o(1)\right)=\frac12$
另一种解法 洛必达法则
换元后，分子、分母都趋于零。在 $u>0$ 时分母的导数 $2u\ne0$，用一次洛必达法则即得
$\displaystyle\lim_{u\to0^+}\frac{u-\ln(1+u)}{u^2}=\lim_{u\to0^+}\frac{1-1/(1+u)}{2u}=\lim_{u\to0^+}\frac{1}{2(1+u)}=\frac12$
易错点 若把 $\ln(1+u)$ 直接换成 $u$，分子就变成了零，决定极限的二次项也被丢掉了。
遇到两个首项相同的量相减，应先检查相减后还剩哪一阶。
