一、选择题
1. A。$f''(x)=e^{2f(x)}$，$f^{(3)}(x)=2e^{3f(x)}$，$f^{(4)}(x)=6e^{4f(x)}$，依此类推，$f^{(n)}(x)=(n-1)!e^{nf(x)}$，故 $f^{(n)}(0)=(n-1)!e^n$。
2. B。因为 $y=2^{\sin x}-2^{-\sin x}$ 是奇函数，所以其从 $-\pi$ 到 $\pi$ 的积分为 0。
3. A。$f(x)$ 在 $[0,2]$ 上连续，在 $(0,2)$ 内可导，$\dfrac{f(2)-f(0)}{2-0}=\dfrac92$。
若 $0<\xi<1$，则 $\dfrac92=2\xi+1$，得 $\xi=\dfrac74$，矛盾。若 $1\le\xi<2$，则 $\dfrac92=3\xi^2$，得 $\xi=\sqrt{\dfrac32}$。
4. B。由等价无穷小替换，
$\displaystyle\lim_{x\to0}\left(\dfrac{\sin x}x\right)^{1/(x\ln(1+x))}=\displaystyle\lim_{x\to0}e^{\frac{\sin x-x}{x^3}}=e^{-1/6}$。
5. C。假设 $f(x)$ 在 $(-1,1)$ 内没有零点。不妨先设 $f(x)>0$，那么 $\displaystyle\int_{-1}^0xf(x)\,\mathrm dx<0$，与题意矛盾。若 $f(x)<0$，同理与右半区间上的积分条件矛盾。所以 $f(x)$ 在 $(-1,1)$ 内至少有一个零点。
6. D。$F(x)=\displaystyle\int_0^x 2t f(t)\,\mathrm dt-x\displaystyle\int_0^x f(t)\,\mathrm dt$，
$F'(x)=xf(x)-\displaystyle\int_0^x f(t)\,\mathrm dt$，$F''(x)=xf'(x)$。
$F'(0)=F''(0)=0$，而 $x<0$ 时 $F''(x)<0$，$x>0$ 时 $F''(x)>0$，所以 $F'(x)\ge F'(0)=0$。$x=0$ 并非极值点，$(0,0)$ 是拐点。
校注：原答案标题写作“20 分，共 5 题”，实际列有 6 题，与试卷题号对应。
