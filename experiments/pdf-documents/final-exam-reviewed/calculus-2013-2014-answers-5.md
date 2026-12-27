九、（8 分）证明
方法一　利用泰勒定理。记 $c=\dfrac1{a+1}$，则
$f(x)=f(c)+f'(c)(x-c)+\dfrac12f''(\xi)(x-c)^2\ge f(c)+f'(c)(x-c)$。
所以 $f(x^a)\ge f(c)+f'(c)(x^a-c)$。两边积分得
$\displaystyle\int_0^1f(x^a)\,\mathrm dx\ge\displaystyle\int_0^1 f(c)\,\mathrm dx+f'(c)\displaystyle\int_0^1(x^a-c)\,\mathrm dx=f\left(\dfrac1{a+1}\right)$。
方法二　原答案将左、右两边之差分为
$\displaystyle\int_0^c[f(x^a)-f(c)]\,\mathrm dx+\displaystyle\int_c^1[f(x^a)-f(c)]\,\mathrm dx$，
再用中值定理写成 $\dfrac{(a+1)^a-1}{(a+1)^{a+2}}[f'(\eta)-f'(\xi)]=\dfrac{(a+1)^a-1}{(a+1)^{a+2}}f''(\delta)(\eta-\xi)\ge0$，其中 $0<\xi<\eta<1$。
校注：方法二若按 $x^a-c$ 的正负分段，应取分点 $x=c^{1/a}$，原答案的分点 $c$ 对一般的 $a$ 不适用。方法一可直接证明结论。
