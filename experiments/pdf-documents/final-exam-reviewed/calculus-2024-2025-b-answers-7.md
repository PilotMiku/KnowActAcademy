六、麦克劳林级数与级数求和（7 分）
1. 将 $f(x)$ 展开成麦克劳林级数
$e^x=1+x+\frac{x^2}{2!}+\frac{x^3}{3!}+\frac{x^4}{4!}+\cdots$
$e^{-x}=1-x+\frac{x^2}{2!}-\frac{x^3}{3!}+\frac{x^4}{4!}-\cdots$
两式相减时，常数项与偶次幂项相互抵消，奇次幂项相加，所以
$f(x)=\frac{e^x-e^{-x}}2=x+\frac{x^3}{3!}+\frac{x^5}{5!}+\cdots=\sum_{k=0}^\infty\frac{x^{2k+1}}{(2k+1)!}=\sum_{n=1}^\infty\frac{x^{2n-1}}{(2n-1)!}.$
上述级数对一切实数 $x$ 收敛。
2. 求所给无穷级数的和
注意到对于正整数 $n$，有 $2^n=\sqrt2(\sqrt2)^{2n-1}$。在麦克劳林展开式中取 $x=\sqrt2$，于是
$\sum_{n=1}^\infty\frac{2^n}{(2n-1)!}=\sqrt2\sum_{n=1}^\infty\frac{(\sqrt2)^{2n-1}}{(2n-1)!}=\sqrt2f(\sqrt2).$
