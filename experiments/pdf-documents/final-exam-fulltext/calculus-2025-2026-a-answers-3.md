（4）调和级数与比较判别法
原题 判断级数 $\displaystyle\sum_{n=1}^{\infty}\frac{n^2+2}{2n^3}$ 的敛散性。
解题思路 比较分子、分母的最高次项，得到 $n^2/(2n^3)=1/(2n)$。由此想到与调和级数比较。
参考解答 对任意正整数 $n$，将分子拆开，得
$\displaystyle a_n=\frac{n^2+2}{2n^3}=\frac{1}{2n}+\frac{1}{n^3}\ge\frac{1}{2n}>0.$
比较前 $N$ 项的部分和，得到
$\displaystyle\sum_{n=1}^{N}a_n\ge\frac12\sum_{n=1}^{N}\frac1n$
右端是调和级数部分和的一半，随 $N\to\infty$ 趋于正无穷。
答案 由正项级数的比较判别法，原级数发散。
易错点 通项趋于零只是级数收敛的必要条件。
要用比较判别法证明正项级数发散，可找一个比它小且发散的正项级数。
二、导数与积分（每题 6 分，共 24 分）
（1）用导数定义求复合极限
原题 设函数 $f(x)$ 在 $x=0$ 处可导，$f(0)=0$，$f'(0)=2$，求 $\displaystyle\lim_{x\to0}\frac{f(1-\cos x)}{\tan^2 x}$
解题思路 已知 $f'(0)$，可以设法凑出差商 $[f(u)-f(0)]/u$。
这里 $f$ 的自变量是 $1-\cos x$，因此可以在分子、分母中同时引入这个量。
参考解答 令 $u=1-\cos x$。当 $x\to0$ 时，$u\to0^+$。由 $f(0)=0$ 得
$\displaystyle\frac{f(1-\cos x)}{\tan^2 x}=\frac{f(u)-f(0)}{u}\cdot\frac{1-\cos x}{\tan^2 x}.$
由导数定义，第一个因子趋于 $f'(0)=2$。利用 $\sin^2 x=(1-\cos x)(1+\cos x)$，第二个因子可化为
$\displaystyle\frac{1-\cos x}{\tan^2 x}=\frac{(1-\cos x)\cos^2 x}{\sin^2 x}=\frac{\cos^2 x}{1+\cos x}\to\frac12.$
答案 所求极限为 $2\cdot\frac12=1$。
条件辨析 题目只保证 $f$ 在零点可导，直接对原式使用洛必达法则缺少邻域内的可导条件。
