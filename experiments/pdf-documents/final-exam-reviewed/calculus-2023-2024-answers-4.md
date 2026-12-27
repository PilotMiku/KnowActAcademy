六、（续）展开后逐项积分，
$f'(x)=\sum_{n=0}^\infty(-1)^n\left(1-\frac1{2^{n+1}}\right)(x-1)^n,\qquad |x-1|<1.$
$f(x)=-\ln2+\sum_{n=0}^\infty\frac{(-1)^n}{n+1}\left(1-\frac1{2^{n+1}}\right)(x-1)^{n+1},\quad 0<x\le2.$
$f^{(100)}(1)=-\left(1-\frac1{2^{100}}\right)\cdot99!.$
七、（7 分）求常数 $a$。
$\lim_{x\to+\infty}\left(\frac{x-a}{x+a}\right)^x=e^{\lim_{x\to+\infty}x(\frac{x-a}{x+a}-1)}=e^{-2a}.$
分部积分得
$\int_a^{+\infty}4x^2e^{-2x}\,dx=-2\int_a^{+\infty}x^2\,d(e^{-2x})=2a^2e^{-2a}+4\int_a^{+\infty}xe^{-2x}\,dx=(2a^2+2a+1)e^{-2a}.$
所以 $1=2a^2+2a+1$，$a_1=0,a_2=-1$。
八、（5 分）证明　设 $0\le x_1\le x_2\le1$。若 $x_1=x_2$，结论显然成立。
当 $0<x_2-x_1\le\dfrac12$ 时，由拉格朗日中值定理，$|f(x_2)-f(x_1)|=|f'(\xi)|(x_2-x_1)<\dfrac12$。
当 $x_2-x_1>\dfrac12$ 时，利用 $f(0)=f(1)$，分别在两端应用中值定理，
$|f(x_2)-f(x_1)|\le |f(x_2)-f(1)|+|f(x_1)-f(0)|\le 1-x_2+x_1<\frac12.$
故对任意 $x_1,x_2\in[0,1]$，有 $|f(x_1)-f(x_2)|<\dfrac12$。
