九、（5 分）证明级数 $\displaystyle\sum_{n=1}^\infty u_nv_n$ 绝对收敛。
设 $S_n=(u_1-u_0)+(u_2-u_1)+\cdots+(u_n-u_{n-1})=u_n-u_0$。
级数 $\displaystyle\sum_{n=1}^\infty(u_n-u_{n-1})$ 收敛，所以 $\displaystyle\lim_{n\to\infty}S_n=S$，从而 $\displaystyle\lim_{n\to\infty}u_n=S+u_0$。
由收敛数列的有界性，存在正数 $M$，使得 $|u_n|\le M$（$n=0,1,2,\ldots$）。
校注：原答案最后一行不等号印反，且证明到此中断。因 $v_n>0$，应有 $|u_nv_n|\le Mv_n$。由 $\displaystyle\sum_{n=1}^\infty v_n$ 收敛和比较判别法，原级数绝对收敛。
