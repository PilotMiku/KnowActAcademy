# 知行学习题库：已发现问题清单

生成时间：2026-12-17。范围：已完成难度评审的 1666 题（批次01～12，覆盖高数第1～4章、线代第6～7章）。
题库共 8425 题；本清单只覆盖已评审部分，未评审题目未作任何改动。

## 一、总览

| 类别 | 数量 | 处理方式 |
|---|---:|---|
| 内容性问题（非重复） | 50 | 逐题列出，附 LaTeX 全文转写 |
| 重复题记录 | 620 | 其中 617 条按 571 个重复对象分组，另 3 条为选项重复（已归入内容性问题） |

星级、confidence、status 等评级字段不在本清单修改范围内；本清单只记录题目内容与公式展示问题。

## 二、内容性问题逐题清单（附题面转写）

下列 LaTeX 来自题库自带的 `question-bank-markdown/` 转写稿，仅用于核对题面；本次不要求把公式图片批量转成 LaTeX。
其中“转写状态：含待对照原件核验的转写”表示尚未逐项视觉核对，接手时须对照原始图片确认，尤其是被标注为损坏、截断或乱码的部分。

### s-0cf298b76641-q0008（批次12，评级 3 星）

- 发现问题：题干函数与解析为图片，无法确认被积函数

- 题干：求函数 \(y = \frac { x ^ { 2 } } { \sqrt { 1 - x ^ { 2 } } }\) 在区间 \(\left[ \frac { 1 } { 2 } , \frac { \sqrt { 3 } } { 2 } \right]\) 的平均值
- 选项 A：\({ \frac { 1 - \sqrt { 3 } } { 1 2 } } \pi\)
- 选项 B：\({ \frac { 1 + \sqrt 3 } { 1 2 } } \pi\)
- 选项 C：\(\frac { 1 - \sqrt { 3 } } { 6 } \pi\)
- 选项 D：\(\frac { 1 + \sqrt { 3 } } { 6 } \pi\)
- 答案：B
- 解析：解答:

\[
\frac { \int _ { \frac { 1 } { 2 } } ^ { \frac { \sqrt { 3 } } { 2 } } \frac { x ^ { 2 } } { \sqrt { 1 - x ^ { 2 } } } d x } { \frac { \sqrt { 3 } } { 2 } - \frac { 1 } { 2 } } = \frac { 1 + \sqrt { 3 } } { 1 2 } \pi
\]
- 校对状态：需对照原件的部分：stem、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### s-1a9622e69962-q0001（批次12，评级 2 星）

- 发现问题：选项B写作9/3未化简

- 题干：将直角边各为 \(a\) 及 \(2 a\) 的直角三角形薄板垂直地侵入水中, 斜边朝下, 直角边 \(2 a\) 的边长与水面平行, 且该边到水面的距离恰等 于该边的边长, 求薄板所受的侧压力.
- 选项 A：\(\frac{7}{2} ρ g a ^{3}\)
- 选项 B：\(\frac{9}{3} ρ g a ^{3}\)
- 选项 C：\(\frac{8}{3} ρ g a ^{3}\)
- 选项 D：\(\frac{7}{3} ρ g a ^{3}\)
- 答案：D
- 解析：取图示竖直坐标，\(x\in[0,a]\)，薄片宽为 \(2(a-x)\)，深度为 \(x+2a\)。
面积微元 \(dA=2(a-x)dx\)，压力微元 \(dP=(x+2a)2(a-x)\rho g\,dx\)。
故 \(P=\int_0^a2(x+2a)(a-x)\rho g\,dx=\frac73\rho ga^3\)。

---

### s-28375703e59c-q0046（批次08，评级 1 星）

- 发现问题：原始资料未提供解析

- 题干：设 \(f ( x )\) 在 \([ a , b ]\) 上连续, 且 \(f ( x ) \ge 0 , \int ^{b} _{a} f ( x ) d x = 0\) , 则在 \([ a , b ]\) 上 \([ \quad ]\)
- 选项 A：至少存在 \(ζ ∈ ( a , b ) , f ( ζ ) > 0\)
- 选项 B：至多存在有限个点 \(ζ ∈ ( a , b ) , f ( ζ ) = 0\) .
- 选项 C：\(∀ x ∈ [ a , b ] , f ( x ) ≡ 0\)
- 选项 D：\(∀ x ∈ [ a , b ] , f ( x ) > 0\) .
- 答案：C
- 解析：【原始资料缺少此部分，未补造内容。】

---

### s-35914e93a3d7-q0002（批次09，评级 2 星）

- 发现问题：原始资料未提供解析

- 题干：\[
\boldsymbol { f } ( x ) = \left\{ \begin{matrix} { 2 x + 1 , x \geq 1 \quad } \\ { x ^ { 2 } , x < 1 \quad } \\ \end{matrix} \right.
\]

 , 则 \(\int ^{2} _{0} f ( x ) d x = [ \quad ]\)
- 选项 A：\(\frac{1 3}{3}\)
- 选项 B：\(\frac{8}{3}\)
- 选项 C：\(3\)
- 选项 D：\(4\)
- 答案：A
- 解析：【原始资料缺少此部分，未补造内容。】
- 校对状态：需对照原件的部分：stem。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### s-35914e93a3d7-q0038（批次09，评级 3 星）

- 发现问题：选项C为图片且解析对选项的说明与答案对应关系不清

- 题干：下列积分值等于零的是 [ ].
- 选项 A：\(\int ^{1} _{- 1} x ^{7} \sin ^{9} x d x\)
- 选项 B：\(\int ^{2 \pi} _{- \pi} \cos ^{5} x d x\)
- 选项 C：\(\int _ { - 1 } ^ { 1 } x \cdot \operatorname{ln} \Bigl ( x + \sqrt { x ^ { 2 } + 1 } \Bigr ) d x\)
- 选项 D：\(\int ^{2 \pi} _{- \pi} \sin ^{5} x d x\)
- 答案：B
- 解析：对于积分 \(\int ^{1} _{- 1} x ^{7} \sin ^{9} x d x\) ，被积函数 \(f ( x ) = x ^{7} \mathrm{s} \mathrm{i} \mathrm{n} ^{9} x\) 满足 \(f ( − x ) = ( − x ) ^{7} ( \mathrm{s} \mathrm{i} \mathrm{n} ( − x ) ) ^{9} = x ^{7} \mathrm{s} \mathrm{i} \mathrm{n} ^{9} x = f ( x )\) ，为偶函数，且在区间 \([ 0 , 1 ]\) 上不恒为零，故积分值不为零。 对于积分 \(\int _ { - 1 } ^ { 1 } x \operatorname{ln} ( x + \sqrt { x ^ { 2 } + 1 } ) d x\) ，被积函数 \({\displaystyle g ( x ) = x \ln ( x + \sqrt{x ^{2} + 1} )}\) 满足

\[
g ( - x ) = ( - x ) \operatorname{ln} ( - x + \sqrt { x ^ { 2 } + 1 } ) = - x \operatorname{ln} \! \left( \cfrac { 1 } { x + \sqrt { x ^ { 2 } + 1 } } \right) = x \operatorname{ln} ( x + \sqrt { x ^ { 2 } + 1 } ) = g ( x )
\]

 为偶函数，故积分值不为零。 对于积分 \(\int ^{2 \pi} _{- \pi} \cos ^{5} x d x\) ，

\[
\begin{aligned} { \int _ { - \pi } ^ { 2 \pi } \operatorname{cos} ^ { 5 } x d x } & { { } = \int _ { - \pi } ^ { 2 \pi } ( 1 - \operatorname{sin} ^ { 2 } x ) ^ { 2 } d ( \operatorname{sin} x ) } \\ { } & { { } = \left. \left( \operatorname{sin} x - \frac { 2 } { 3 } \operatorname{sin} ^ { 3 } x + \frac { 1 } { 5 } \operatorname{sin} ^ { 5 } x \right) \right| _ { - \pi } ^ { 2 \pi } } \\ { } & { { } = 0 - 0 = 0 } \\ \end{aligned}
\]

 对于积分 \(\int ^{2 \pi} _{- \pi} \sin ^{5} x d x\) ，利用周期性与区间可加性： \({\displaystyle \int} ^{2 \pi} _{- \pi} \sin ^{5} x d x = {\displaystyle \int} ^{\pi} _{- \pi} \sin ^{5} x d x + {\displaystyle \int} ^{2 \pi} _{\pi} \sin ^{5} x d x\) 第一部分因 \(\mathrm{s} \mathrm{i} \mathrm{n} ^{5} x\) 为奇函数，在对称区间 \([ − π , π ]\) 上积分为 \(0\) 。第二部分令 \(x = π + t\) ，则

\[
{\displaystyle \int} ^{2 \pi} _{\pi} \sin ^{5} x d x = {\displaystyle \int} ^{\pi} _{0} \sin ^{5} ( \pi + t ) d t = - {\displaystyle \int} ^{\pi} _{0} \sin ^{5} t d t = - 2 {\displaystyle \int} ^{\frac{\pi}{2}} _{0} \sin ^{5} t d t = - \dfrac{1 6}{1 5} \ne 0
\]

 综上所述，积分值为零的是 \(\int ^{2 \pi} _{- \pi} \cos ^{5} x d x\) 。
- 校对状态：需对照原件的部分：option-C、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### s-3b18eecdd531-q0051（批次03，评级 None 星）

- 发现问题：题干与解析均缺失可读的极限表达式，答案无法核实

- 题干：原资料缺少可读的极限表达式。原选项保留供查阅。
- 选项 A：\(2\)
- 选项 B：\(∞\)
- 选项 C：\(1\)
- 选项 D：\(0\)
- 答案：C
- 解析：历史 PDF 第 19 页的题干和解析都只留下公式排版错误，未提供极限表达式。原资料标 C（数值 1），凭选项无法核实它。

---

### s-3ccdff3355c4-q0025（批次08，评级 1 星）

- 发现问题：原始资料未提供解析

- 题干：函数 \(f ( x )\) 在 \([ a , b ]\) 上有界则 ( )
- 选项 A：\(f ( x )\) 在 \([ a , b ]\) 上连续
- 选项 B：\(f ( x )\) 在 \([ a , b ]\) 上可导
- 选项 C：以上都不对
- 选项 D：\(f ( x )\) 在 \([ a , b ]\) 上可积
- 答案：C
- 解析：【原始资料缺少此部分，未补造内容。】

---

### s-5ab605e621bb-q0019（批次02，评级 2 星）

- 发现问题：分母 sin x+1 在若干点为零使函数无定义，按无穷大定义仍成立，表述略欠严谨

- 题干：\(\mathrm{l} \mathrm{i} \mathrm{m} _{x → + ∞} \frac{\mathrm{l} \mathrm{n} x}{\mathrm{s} \mathrm{i} \mathrm{n} x + 1} =\)
- 选项 A：\(∞\)
- 选项 B：\(\frac{1}{5}\)
- 选项 C：\(0\)
- 选项 D：\(1\)
- 答案：A
- 解析：因为

\[
\operatorname*{lim} _ { x \to + \infty } \frac { \operatorname{sin} x + 1 } { \operatorname{ln} x } = \operatorname*{lim} _ { x \to + \infty } \bigl ( \frac { \operatorname{sin} x } { \operatorname{ln} x } + \frac 1 { \operatorname{ln} x } \bigr ) = 0
\]

 , 根据无穷小与无穷大的关系有 \(\mathrm{l} \mathrm{i} \mathrm{m} _{x → + ∞} \frac{\mathrm{l} \mathrm{n} x}{\mathrm{s} \mathrm{i} \mathrm{n} x + 1} = ∞\)

---

### s-5cc65edb6428-q0007（批次09，评级 2 星）

- 发现问题：题干中积分变量与上限同记为x，记号不规范，按哑变量理解方得所给选项
- 发现问题：原始资料未提供解析

- 题干：函数 \(F ( x ) = \int ^{x} _{a} f ( x ) d x - \int ^{x} _{a} f ( t ) d t\) ，则 \(F ^{ʹ} ( x ) = [ \quad ]\)
- 选项 A：\(f ( x )\)
- 选项 B：\(0\)
- 选项 C：\(2 f ( x )\)
- 选项 D：\(− f ( x )\)
- 答案：B
- 解析：【原始资料缺少此部分，未补造内容。】

---

### s-5cc65edb6428-q0024（批次09，评级 1 星）

- 发现问题：原始资料未提供解析

- 题干：设 \(f ( x )\) 是 \([ 0 , 1 ]\) 上的连续函数, 则下列说法中不正确的是 [ ].
- 选项 A：\(\int ^{1} _{0} f ( x ) d x\) 是常数;
- 选项 B：\(\int ^{x} _{0} f ( t ) d t\) 是 \(x\) 的函数
- 选项 C：\(\int ^{\frac{1}{x}} _{0} x f ( t x ) d t\) 是 \(x\) 和 \(t\) 的函数.
- 选项 D：\(\int ^{1} _{0} x f ( t ) d t\) 是 \(x\) 的函数
- 答案：C
- 解析：【原始资料缺少此部分，未补造内容。】

---

### s-5cc65edb6428-q0040（批次09，评级 2 星）

- 发现问题：题干公式排版损坏，出现大量乱码字符，需复核

- 题干：\(\lim _{x i g h t a r r o w 0} r a c \int ^{x} _{0} \sin t ^{2} d t x ^{3} = [ \quad ]\) .
- 选项 A：\(\frac{1}{2}\)
- 选项 B：\(\frac{1}{3}\)
- 选项 C：\(\frac{1}{6}\)
- 选项 D：1
- 答案：B
- 解析：解答 用罗比塔法则, 原式 \(= \operatorname*{lim} _ { x \to 0 } \frac { \operatorname{sin} \left( x ^ { 2 } \right) } { 3 x ^ { 2 } } = \frac 1 3\)

---

### s-5cc65edb6428-q0041（批次09，评级 2 星）

- 发现问题：解析含未定义LaTeX命令导致乱码

- 题干：\(f ( x )\) 在 \([ − a , a ] ( a > 0 )\) 上连续，则以下叙述正确的是
- 选项 A：\(\int ^{x} _{- a} [ f ( t ) + f ( - t ) ] d t\) 是奇函数
- 选项 B：\(\int ^{x} _{- a} [ f ( t ) + f ( - t ) ] d t\) 是偶函数
- 选项 C：\(\int ^{x} _{0} [ f ( t ) + f ( - t ) ] d t\) 是奇函数
- 选项 D：\(\int ^{x} _{0} [ f ( t ) + f ( - t ) ] d t\) 是偶函数
- 答案：C
- 解析：\([ f ( t ) + f ( − t ) ]\) 是 偶 函 数 ， 则 \(\int ^{x} _{0} [ f ( t ) + f ( - t ) ] d t\) 必 是 奇 函 数 ， 或 令 \(\varphi ( x ) = \int ^{x} _{0} [ f ( t ) + f ( - t ) ] d t\) ， 则 Undefined control sequence \xlongequal 。

---

### s-5cc65edb6428-q0047（批次09，评级 2 星）

- 发现问题：题干积分变量与上限同记为x，记号不规范

- 题干：函数 \(\boldsymbol { y } = \int _ { 0 } ^ { \boldsymbol { x } ^ { 2 } } \sqrt { 1 + \boldsymbol { t } ^ { 2 } } \boldsymbol { d } \boldsymbol { x }\) 的导数 \(\frac{d y}{d x} = [ \quad ]\) .
- 选项 A：\({\displaystyle x ^{2} \sqrt{1 + t ^{2}}}\)
- 选项 B：\({\displaystyle 2 x \sqrt{1 + t ^{2}}}\)
- 选项 C：\(\frac { x ^ { 2 } t } { \sqrt { 1 + t ^ { 2 } } }\)
- 选项 D：\({\displaystyle 2 x \sqrt{1 + x ^{4}}}\)
- 答案：B
- 解析：由题意得 \({\displaystyle y = x ^{2} \sqrt{1 + t ^{2}}}\) ，则 \(\frac { d y } { d x } = 2 x \sqrt { 1 + t ^ { 2 } }\) 。
- 校对状态：需对照原件的部分：stem、option-C、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### s-6b82188494c1-q0016（批次01，评级 1 星）

- 发现问题：题干只问周期未限定最小正周期，选项 A、B、C 也都是周期，选项不唯一

- 题干：函数 \(y = \mathrm{t} \mathrm{a} \mathrm{n} 3 x\) 的周期是 \([ \quad ]\) .
- 选项 A：\(π\)
- 选项 B：\(3 π\)
- 选项 C：\(2 π\)
- 选项 D：\(\frac{π}{3}\)
- 答案：D
- 解析：\(\tan u\) 的最小正周期为 \(\pi\)，因此 \(\tan(3x)\) 的最小正周期为 \(\pi/3\)。题干只问“周期”，任意正整数倍的 \(\pi/3\) 也都是周期，所以 A、B、C、D 都满足字面题意。按“最小正周期”才唯一选 D。

---

### s-6b82188494c1-q0031（批次01，评级 2 星）

- 发现问题：另一份解析结论为非奇非偶函数，与答案及主解析矛盾

- 题干：判断函数 \({\displaystyle f ( x ) = \ln \Bigl ( x + \sqrt { 1 + x ^ { 2 } } \Bigr )}\) 的奇偶性 [ ].
- 选项 A：偶函数
- 选项 B：奇函数
- 选项 C：不能判断
- 选项 D：非奇非偶函数
- 答案：B
- 解析：\[
\begin{aligned} { f ( - x ) } & { { } = \operatorname{ln} \! \left( - x + \sqrt { 1 + x ^ { 2 } } \right) } \\ { } & { { } = \operatorname{ln} \frac { 1 } { x + \sqrt { 1 + x ^ { 2 } } } = - \operatorname{ln} \! \left( x + \sqrt { 1 + x ^ { 2 } } \right) } \\ { } & { { } = - f ( x ) } \\ \end{aligned}
\]
- 校对状态：需对照原件的部分：analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### s-6b82188494c1-q0048（批次01，评级 2 星）

- 发现问题：选项 D 中 36x^4 疑为 36x^3 的转写错误

- 题干：已知函数 \(y = f ( x ) = 3 x ^{2} − 2 x − 1\) , 则 \(f ( f ( x ) ) = [ \quad ]\) .
- 选项 A：\(3 2 x ^{4} − 2 4 x ^{3} + 8 x ^{2} − 4 x + 4\)
- 选项 B：\(3 2 x ^{4} + 2 4 x ^{3} − 8 x ^{2} + 4 x + 4\)
- 选项 C：\(2 7 x ^{4} − 3 6 x ^{3} − 1 2 x ^{2} + 1 6 x + 4\)
- 选项 D：\(2 7 x ^{4} + 3 6 x ^{4} + 1 2 x ^{2} − 1 6 x + 4\)
- 答案：C
- 解析：\[
\begin{aligned} { f ( f ( x ) ) = 3 \big ( 3 x ^ { 2 } - 2 x - 1 \big ) ^ { 2 } - 2 \big ( 3 x ^ { 2 } - 2 x - 1 \big ) - 1 = 2 7 x ^ { 4 } - 3 6 x ^ { 3 } - 1 2 x ^ { 2 } + 1 6 x + 4 } \\ \end{aligned}
\]

 .

---

### s-6cccc78ecc73-q0019（批次10，评级 3 星）

- 发现问题：选项不完整，充要条件应为1<λ<2，选项D仅保证无穷远处收敛

- 题干：广义积分 \(I = \int ^{\infty} _{0} \frac{\arctan \alpha x}{x ^{\lambda}} d x\) 收敛的充要条件为 ( )
- 选项 A：\(λ ≤ 2\)
- 选项 B：\(α > 0\)
- 选项 C：\(λ ≥ 1\)
- 选项 D：\(λ > 1\)
- 答案：D
- 解析：将积分区间分为 \(( 0 , 1 ]\) 和 \([ 1 , + ∞ )\) 两部分讨论： 1. 在 \(x → 0 ^{+}\) 时： 由于 \(\mathrm{a} \mathrm{r} \mathrm{c} \mathrm{t} \mathrm{a} \mathrm{n} α x ∼ α x\) ，故被积函数 \(\frac{\mathrm{a} \mathrm{r} \mathrm{c} \mathrm{t} \mathrm{a} \mathrm{n} α x}{x ^{λ}} ∼ \frac{α x}{x ^{λ}} = \frac{α}{x ^{λ − 1}}\) 。 根据瑕积分审敛法（ \(p\) -判别法），收敛需满足 \(λ − 1 < 1\) ，即 \(λ < 2\) 。 2. 在 \(x → + ∞\) 时： 由于 \(\mathrm{l} \mathrm{i} \mathrm{m} _{x → + ∞} \mathrm{a} \mathrm{r} \mathrm{c} \mathrm{t} \mathrm{a} \mathrm{n} α x = \frac{π}{2}\) （有界），故被积函数 \(\frac{\mathrm{a} \mathrm{r} \mathrm{c} \mathrm{t} \mathrm{a} \mathrm{n} α x}{x ^{λ}}\) 与 \(\frac{1}{x ^{λ}}\) 同阶。 根据无穷限广义积分审敛法，收敛需满足 \(λ > 1\) 。 综上所述，该广义积分收敛的充要条件应为 \(1 < λ < 2\) 。 注：题目选项中仅给出了 \(λ > 1\) 。这通常是针对无穷区间收敛性的考察（或题目原意下限为正数），在现有选项中， \(λ > 1\) 是使得积分 在无穷远处收敛的必要条件，故选 \(λ > 1\) 。

---

### s-7f0c2b8999dd-q0030（批次11，评级 3 星）

- 发现问题：解析注明原图换元后积分上限有误已作修正

- 题干：由曲线 \(y = a \mathrm{c} \mathrm{o} \mathrm{s} \mathrm{h} \frac{x}{a} , x = 0 , x = a , y = 0\) 所围成的图形绕 \(x\) 轴旋转而成的立体的体积为 ( )
- 选项 A：\(\frac{1}{4} π a ^{3} ( 1 + \mathrm{s} \mathrm{i} \mathrm{n} \mathrm{h} 2 )\)
- 选项 B：\(\frac{1}{4} π a ^{3} ( 2 + \mathrm{s} \mathrm{i} \mathrm{n} \mathrm{h} 2 )\)
- 选项 C：\(\frac{1}{5} π a ^{3} ( 1 − \mathrm{s} \mathrm{i} \mathrm{n} \mathrm{h} 2 )\)
- 选项 D：\(\frac{1}{5} π a ^{3} ( 1 + \mathrm{s} \mathrm{i} \mathrm{n} \mathrm{h} 2 )\)
- 答案：B
- 解析：由 \(y=a\operatorname{ch}(x/a)\)，旋转体体积为 \(V=\pi\int_0^a y^2dx=\pi a^2\int_0^a\operatorname{ch}^2(x/a)dx\)。
令 \(u=x/a\)，则 \(V=\pi a^3\int_0^1[(e^u+e^{-u})/2]^2du=\frac14\pi a^3(2+\operatorname{sh}2)\)。原图换元后的上限仍写成 \(a\)，此处改为 \(1\)。

---

### s-7f0c2b8999dd-q0031（批次11，评级 3 星）

- 发现问题：解析注明该题经过破坏性修改（绕x轴改为绕y轴），需复核

- 题干：由封闭曲线 \(y ^ { 2 } = x ^ { 2 } \big ( a ^ { 2 } - x ^ { 2 } \big ) ( a > 0 )\) 围成的平面图形绕 \(y\) 轴旋转得到旋转体, 这个旋转体的体积的积分表达式为 ( )
- 选项 A：\(4 \pi \int _ { 0 } ^ { a } x \sqrt { a ^ { 2 } - x ^ { 2 } } \space d x\)
- 选项 B：\(4 \pi \int _ { 0 } ^ { a } x ^ { 2 } \sqrt { a ^ { 2 } - x ^ { 2 } } \space d x\)
- 选项 C：\(2 \pi \int _ { 0 } ^ { a } x ^ { 2 } \sqrt { a ^ { 2 } - x ^ { 2 } } \space d x\)
- 选项 D：\(2 \pi \int _ { 0 } ^ { a } x \sqrt { a ^ { 2 } - x ^ { 2 } } \space d x\)
- 答案：B
- 解析：注：此题经过破坏性修改，将绕 \(x\) 轴改为绕 \(y\) 轴 利 用 柱 壳 法 \(d V = 2 π r h d x\) ， 因 图 形 关 于 \(x\) 轴 对 称 故 高 度 \({\displaystyle h = 2 y = 2 x \sqrt{a ^{2} - x ^{2}}}\) ， 积 分 得 \(V = \int _ { 0 } ^ { a } 2 \pi x ( 2 x \sqrt { a ^ { 2 } - x ^ { 2 } } ) d x = 4 \pi \int _ { 0 } ^ { a } x ^ { 2 } \sqrt { a ^ { 2 } - x ^ { 2 } } d x\)
- 校对状态：需对照原件的部分：option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### s-7f5535efc30a-q0012（批次10，评级 3 星）

- 发现问题：解析含未定义LaTeX命令导致乱码

- 题干：设连续函数 \(f ( x )\) 满足 \(f ( 2 x ) = 2 f ( x )\) , 且 \(\int ^{2} _{1} x f ( x ) d x = a \int ^{1} _{0} x f ( x ) d x\) , 则常数 \(a = [ \quad ]\) .
- 选项 A：\(5\)
- 选项 B：\(7\)
- 选项 C：\(8\)
- 选项 D：\(6\)
- 答案：B
- 解析：Undefined control sequence \xlongequal , 而 \(\int ^{2} _{0} x f ( x ) d x = \int ^{1} _{0} x f ( x ) d x + \int ^{2} _{1} x f ( x ) d x = ( 1 + a ) \int ^{1} _{0} x f ( x ) d x\) , 故 \(a + 1 = 8\) , 则 \(a = 7\) .

---

### s-7f5535efc30a-q0016（批次10，评级 3 星）

- 发现问题：解析含未定义LaTeX命令导致乱码

- 题干：\(\int _ { \frac { \sqrt { 2 } } { 2 } } ^ { 1 } \frac { \sqrt { 1 - x ^ { 2 } } } { x } d x = [ ]\) .
- 选项 A：\(\ln ( \sqrt{2} + 1 )\)
- 选项 B：\(\ln ( \sqrt{2} + 1 ) - \frac{\pi}{4}\)
- 选项 C：\(\frac { \sqrt 2 } { 2 }\)
- 选项 D：\(\ln ( \sqrt{2} + 1 ) - \frac{\sqrt{2}}{2}\)
- 答案：D
- 解析：解答 Undefined control sequence \xlongequal
- 校对状态：需对照原件的部分：stem。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### s-84aefb2c6fa0-q0007（批次12，评级 2 星）

- 发现问题：选项省略密度因子ρ，解析按单位密度约定说明

- 题干：若半球形贮水池平底在下, 贮满水, 从池中把水抽出, 问作多少功?
- 选项 A：\(w = \int _ { 0 } ^ { R } g \pi ( R - y ) \big ( R ^ { 2 } - y ^ { 2 } \big ) d y\)
- 选项 B：\(w = \int _ { 0 } ^ { R } g \pi y \bigl ( R ^ { 2 } - y ^ { 2 } \bigr ) d y\)
- 选项 C：\(w = 4 \int _ { 0 } ^ { R } g \pi ( R - y ) \big ( R ^ { 2 } - y ^ { 2 } \big ) d y\)
- 选项 D：\(w = 2 \int _ { 0 } ^ { R } g \pi ( R - y ) \big ( R ^ { 2 } - y ^ { 2 } \big ) d y\)
- 答案：A
- 解析：以平底所在平面为 \(y=0\)，顶部为 \(y=R\)。在高度 \(y\) 的水层截面积为 \(\pi(R^2-y^2)\)，厚 \(dy\) 的水层重量为 \(\rho g\pi(R^2-y^2)\,dy\)，提升至顶部距离为 \(R-y\)。所以 \(W=\rho g\pi\int_0^R(R-y)(R^2-y^2)\,dy=5\rho g\pi R^4/12\)。原选项省略了密度因子 \(\rho\)，在单位密度约定下对应 A。

---

### s-84aefb2c6fa0-q0011（批次12，评级 3 星）

- 发现问题：题干开头残留符号“/”

- 题干：设气缸内活塞一侧存有定量气体，气体作等温膨胀时推动活塞向右移动一段距离，若气体体积由 \(V_1\) 变至 \(V_2\)，求气体压力所做的功。
- 选项 A：\(C \mathrm{l} \mathrm{n} \frac{V _{2}}{V _{1}}\)
- 选项 B：\(C \frac{V _{2}}{V _{1}}\)
- 选项 C：\(C ( V _{2} − V _{1} )\)
- 选项 D：\(C \mathrm{l} \mathrm{n} ( V _{2} − V _{1} )\)
- 答案：A
- 解析：解：气体膨胀为等温过程，所以气体压强为 \(P = \frac{C}{V}\) （ \(V\) 为气体体积， \(C\) 为常数），而活塞上的总压力为 \({\displaystyle F = P Q = \frac { C Q } { V } = \frac { C } { S } .}\) （ \(Q\) 为活塞的截面积， \(S\) 为活塞的位置坐标， \(V = S Q\) ），以 \(S _{1}\) 与 \(S _{2}\) 表示活塞的初始与终止位置，于是得功为

\[
\begin{aligned}W&=\int_{S_1}^{S_2}F\,dS=C\int_{S_1}^{S_2}\frac1S\,dS\\&=C\int_{V_1}^{V_2}\frac1V\,dV\\&=C\left.\ln V\right|_{V_1}^{V_2}=C\ln\frac{V_2}{V_1}\end{aligned}
\]



---

### s-84aefb2c6fa0-q0021（批次12，评级 3 星）

- 发现问题：解析注明原图“成正比”与公式矛盾，已更正为“成反比”

- 题干：在底面积为 \(S\) 的圆柱形容器中盛有一定量的气体。由于气体膨胀，面积为 \(S\) 的活塞沿轴向从位置 \(a\) 移动到位置 \(b\)。求移动过程中气体压力所作的功。
- 选项 A：\(k ( b − a )\)
- 选项 B：\(k \mathrm{l} \mathrm{n} \frac{b}{a}\)
- 选项 C：\(k \mathrm{l} \mathrm{n} \frac{b ^{2}}{a ^{2}}\)
- 选项 D：\(k \mathrm{l} \mathrm{n} ( b − a )\)
- 答案：B
- 解析：恒温时，压强 \(P\) 与体积 \(V\) 成反比，即 \(P=k/V\)。活塞位于 \(x\) 时，\(V=xS\)，作用力为 \(F=PS=k/x\)。
功元素 \(dW=Fdx=(k/x)dx\)，所求功 \(W=\int_a^b(k/x)dx=k\ln(b/a)\)。原图“成正比”与自身公式矛盾，已更正为“成反比”。

---

### s-98c1b4bdba53-q0004（批次12，评级 2 星）

- 发现问题：选项A、C、D的公式文本被截断显示不完整

- 题干：抛物线 \(y ^{2} = 2 p x ( p > 0 )\) 从顶点到其上点 \(M ( x , y )\) 的弧长为 \(( \quad )\) .
- 选项 A：\(\frac { p } { 2 } { \operatorname{ln} \frac { y + \sqrt { p ^ { 2 } + y ^ { 2 } } } { p } }\)
- 选项 B：\(\frac { y } { 2 p } \sqrt { p ^ { 2 } + y ^ { 2 } }\)
- 选项 C：\(\frac{y}{2 p} \sqrt{p ^{2} + y ^{2}} + \frac{p}{3} \ln \frac{y + \sqrt{p ^{2} + y ^{2}}}{p}\)
- 选项 D：\(\frac{y}{2 p} \sqrt{p ^{2} + y ^{2}} + \frac{p}{2} \ln \frac{y + \sqrt{p ^{2} + y ^{2}}}{p}\)
- 答案：D
- 解析：解析: 选择 \(y\) 为积分变量, 则所求弧长

\[
\begin{gathered}\begin{aligned} { s } & { { } = \int _ { 0 } ^ { y } \sqrt { 1 + x ^ { \prime 2 } ( y ) } d y = \int _ { 0 } ^ { y } \sqrt { 1 + \left( \frac t p \right) ^ { 2 } } d t = \frac 1 p \int _ { 0 } ^ { y } \sqrt { p ^ { 2 } + t ^ { 2 } } d t } \\ \end{aligned}\\= \frac { 1 } { p } \bigg [ \frac { t } { 2 } \sqrt { p ^ { 2 } + t ^ { 2 } } + \frac { p ^ { 2 } } { 2 } \mathrm { l n } \bigg ( t + \sqrt { p ^ { 2 } + t ^ { 2 } } \bigg ) \bigg ] _ { 0 } ^ { y }\\= \frac { y } { 2 p } \sqrt { p ^ { 2 } + y ^ { 2 } } + \frac { p } { 2 } \mathrm { l n } \, \frac { y + \sqrt { p ^ { 2 } + y ^ { 2 } } } { p } .\end{gathered}
\]
- 校对状态：需对照原件的部分：analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### s-98c1b4bdba53-q0007（批次12，评级 2 星）

- 发现问题：选项与解析均为图片，无法核对具体表达式

- 题干：用定积分表示双曲线 \(x y = 1\) 上从点 \(( 1 , 1 )\) 到点 \(( 2 , 1 / 2 )\) 之间的一段弧长为 \(( \quad )\) .
- 选项 A：\(\int _ { 1 } ^ { 2 } \frac { \sqrt { x ^ { 4 } + 1 } } { 2 x ^ { 2 } } d x\)
- 选项 B：\(\int _ { 1 } ^ { 2 } \frac { \sqrt { x ^ { 4 } + 1 } } { 3 x ^ { 2 } } d x\)
- 选项 C：\(\int _ { 1 } ^ { 2 } \frac { \sqrt { x ^ { 4 } + 1 } } { x ^ { 2 } } d x\)
- 选项 D：\(\int _ { 1 } ^ { 2 } \frac { \sqrt { x ^ { 4 } + 2 } } { x ^ { 2 } } d x\)
- 答案：C
- 解析：解析: 因 \(y = \frac{1}{x} , y ^{ʹ} = − \frac{1}{x ^{2}}\) , 故所求曲线的弧长 \(s = \int _ { 1 } ^ { 2 } \sqrt { 1 + \left( \frac { d y } { d x } \right) ^ { 2 } } d x = \int _ { 1 } ^ { 2 } \frac { \sqrt { x ^ { 4 } + 1 } } { x ^ { 2 } } d x\) .
- 校对状态：需对照原件的部分：option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### s-9ec99f1bbaaa-q0006（批次07，评级 4 星）

- 发现问题：解析中出现 LaTeX 转写错误 Undefined control sequence \xlongequal

- 题干：不定积分 \(I = \int \frac { x \operatorname{ln} x } { \sqrt { 1 + x ^ { 2 } } } d x\) 的值为
- 选项 A：\(\sqrt { 1 + x ^ { 2 } } \operatorname{ln} { x } - \operatorname{ln} { \frac { \sqrt { 1 + x ^ { 2 } } - 1 } { x } } + C\)
- 选项 B：\(\sqrt { 1 + x ^ { 2 } } ( \operatorname{ln} x - 1 ) - \operatorname{ln} \frac { \sqrt { 1 + x ^ { 2 } } - 1 } { x } + C\)
- 选项 C：\(\sqrt { 1 + x ^ { 2 } } \operatorname{ln} { x } + \operatorname{ln} { \frac { \sqrt { 1 + x ^ { 2 } } - 1 } { x } } + C\)
- 选项 D：\(\sqrt { 1 + x ^ { 2 } } - \operatorname{ln} \frac { \sqrt { 1 + x ^ { 2 } } - 1 } { x } + C\)
- 答案：B
- 解析：解答注意到 \(\left( \sqrt { 1 + x ^ { 2 } } \right) ^ { \prime } = \frac { x } { \sqrt { 1 + x ^ { 2 } } }\) , 故知 \(I = \int \operatorname{ln} x d \sqrt { 1 + x ^ { 2 } } = \sqrt { 1 + x ^ { 2 } } \operatorname{ln} x - \int \frac { \sqrt { 1 + x ^ { 2 } } } { x } d x\) . 对上式右端第二个积分, 做变换 \(x = \mathrm{t} \mathrm{a} \mathrm{n} t\) , 则有 Undefined control sequence \xlongequal 从而我们有 \(I = \sqrt { 1 + x ^ { 2 } } ( \operatorname{ln} x - 1 ) - \operatorname{ln} \frac { \sqrt { 1 + x ^ { 2 } } - 1 } { x } + C\)
- 校对状态：需对照原件的部分：stem、option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### s-be1e86f6a61f-q0001（批次12，评级 2 星）

- 发现问题：选项为图片，无法核对具体表达式

- 题干：对数螺线 \(r = e ^{a θ}\) 相应于自 \(θ = 0\) 到 \(θ = φ\) 的一段弧的弧长为 \(( \quad )\) .
- 选项 A：\(\frac { \sqrt { 1 + a ^ { 2 } } } { 2 a } ( e ^ { a \varphi } - 2 )\)
- 选项 B：\(\frac { \sqrt { 1 + a ^ { 2 } } } { a } ( e ^ { a \varphi } - 2 )\)
- 选项 C：\(\frac { \sqrt { 1 + a ^ { 2 } } } { a } ( e ^ { a \varphi } - 1 )\)
- 选项 D：\(\frac { \sqrt { 1 + a ^ { 2 } } } { 2 a } ( e ^ { a \varphi } - 1 )\)
- 答案：C
- 解析：解析: 由极坐标下的弧长公式, 有

\[
s = \int _ { 0 } ^ { \varphi } \sqrt { r ^ { 2 } + { r ^ { \prime } } ^ { 2 } } d \theta = \int _ { 0 } ^ { \varphi } \sqrt { e ^ { 2 a \theta } + a ^ { 2 } e ^ { 2 a \theta } } d \theta = \sqrt { 1 + a ^ { 2 } } \int _ { 0 } ^ { \varphi } e ^ { a \theta } d \theta = \frac { \sqrt { 1 + a ^ { 2 } } } { a } ( e ^ { a \varphi } - 1 )
\]
- 校对状态：需对照原件的部分：option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### s-be1e86f6a61f-q0002（批次12，评级 2 星）

- 发现问题：选项为图片，无法核对具体表达式

- 题干：曲线 \(r = a e ^{λ θ} ( λ > 0 )\) 从 \(θ = 0\) 到 \(θ = a\) 的一段弧的弧长为 \(( \quad )\) .
- 选项 A：\(\int _ { 0 } ^ { a } a ^ { 2 } e ^ { \lambda \theta } \sqrt { 1 + \lambda ^ { 2 } } d \theta\)
- 选项 B：\(\int _ { 0 } ^ { a } a ^ { 2 } e ^ { 2 \lambda \theta } \sqrt { 1 + \lambda ^ { 2 } } d \theta\)
- 选项 C：\(\int _ { 0 } ^ { a } a e ^ { \lambda \theta } \sqrt { 1 + \lambda ^ { 2 } } d \theta\)
- 选项 D：\(\int _ { 0 } ^ { a } a e ^ { 2 \lambda \theta } \sqrt { 1 + \lambda ^ { 2 } } d \theta\)
- 答案：C
- 解析：解析: \(r ^{ʹ} = a λ e ^{λ θ}\) , 所以根据公式可得

\[
s = \int _ { 0 } ^ { a } \sqrt { a ^ { 2 } e ^ { 2 \lambda \theta } + a ^ { 2 } \lambda ^ { 2 } e ^ { 2 \lambda \theta } } d \theta = \int _ { 0 } ^ { a } a e ^ { \lambda \theta } \sqrt { 1 + \lambda ^ { 2 } } d \theta
\]
- 校对状态：需对照原件的部分：option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### s-be1e86f6a61f-q0006（批次12，评级 2 星）

- 发现问题：选项与解析均为图片，无法核对具体表达式

- 题干：曲线 \(r θ = 1\) 从 \(θ = \frac{3}{4}\) 到 \(θ = \frac{4}{3}\) 的一段弧的弧长为 ( ).
- 选项 A：\(\int _ { \frac { 3 } { 4 } } ^ { \frac { 4 } { 3 } } \frac { 1 } { \theta } \sqrt { 1 + \theta ^ { 2 } } d \theta\)
- 选项 B：\(\int _ { \frac { 3 } { 4 } } ^ { \frac { 4 } { 3 } } \frac { 2 } { \theta } \sqrt { 1 + \theta ^ { 2 } } d \theta\)
- 选项 C：\(\int _ { \frac { 3 } { 4 } } ^ { \frac { 4 } { 3 } } \frac { 1 } { \theta ^ { 2 } } \sqrt { 1 + \theta ^ { 2 } } d \theta\)
- 选项 D：\(\int _ { \frac { 3 } { 4 } } ^ { \frac { 4 } { 3 } } \frac { 2 } { \theta } \sqrt { 1 2 + \theta ^ { 2 } } d \theta\)
- 答案：C
- 解析：由极坐标下曲线弧长的公式可得

\[
s = \int _ { \frac { 3 } { 4 } } ^ { \frac { 4 } { 3 } } \sqrt { r ^ { 2 } + r ^ { \prime 2 } } d \theta = \int _ { \frac { 3 } { 4 } } ^ { \frac { 4 } { 3 } } \frac { 1 } { \theta ^ { 2 } } \sqrt { 1 + \theta ^ { 2 } } d \theta
\]

 。
- 校对状态：需对照原件的部分：option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### s-c5dfb069c99d-q0028（批次02，评级 2 星）

- 发现问题：题干与解析中极限符号转写为 xrightarrow 乱码

- 题干：对于函数 \(e ^{1 / x}\) ，下列说法正确的是（ ）.
- 选项 A：\(\mathrm{l} \mathrm{i} \mathrm{m} _{x i g h t a r r o w ∞} e ^{1 / x} = 1\)
- 选项 B：\(\mathrm{l} \mathrm{i} \mathrm{m} _{x i g h t a r r o w 0 ^{+}} e ^{1 / x} = 0\)
- 选项 C：\(\mathrm{l} \mathrm{i} \mathrm{m} _{x i g h t a r r o w + ∞} e ^{1 / x} = ∞\)
- 选项 D：\(\lim _{x i g h t a r r o w 0 ^{-}} e ^{1 / x} = \infty\)
- 答案：A
- 解析：(1) 当 \(x i g h t a r r o w + ∞\) 时, \(\frac{1}{x} → 0 ^{+}\) , 则 \(e ^{1 / x} → 1\) ； 当 \(x i g h t a r r o w − ∞\) 时, \(\frac{1}{x} → 0 ^{−}\) , 则 \(e ^{1 / x} → 1\) ； 故 \(\mathrm{l} \mathrm{i} \mathrm{m} _{x i g h t a r r o w ∞} e ^{1 / x} = 1\) ； (2) 当 \(x i g h t a r r o w 0 ^{+}\) 时， \(\frac{1}{x} → + ∞\) , 则 \(e ^{1 / x} → + ∞\) ，即 \(\mathrm{l} \mathrm{i} \mathrm{m} _{x i g h t a r r o w 0 ^{+}} e ^{1 / x} = + ∞\) ； 当 \(x i g h t a r r o w 0 ^{−}\) 时, \(\frac{1}{x} → − ∞\) , 则 \(e ^{1 / x} → 0\) ，即 \(\mathrm{l} \mathrm{i} \mathrm{m} _{x i g h t a r r o w 0 ^{−}} e ^{1 / x} = 0\) ； \(∵\) 左极限与右极限不等， \(∴ \mathrm{l} \mathrm{i} \mathrm{m} _{x i g h t a r r o w 0} e ^{1 / x}\) 不存在.

---

### s-c5dfb069c99d-q0034（批次02，评级 2 星）

- 发现问题：解析中极限符号转写为 xrightarrow 乱码

- 题干：设 \(f ( x ) = \frac{1 − a ^{1 / x}}{1 + a ^{1 / x}} ( a > 1 )\) , 则 \(\mathrm{l} \mathrm{i} \mathrm{m} _{x → 0} f ( x ) = ( \quad )\) .
- 选项 A：\(1\)
- 选项 B：\(0\)
- 选项 C：\(− 1\)
- 选项 D：不存在
- 答案：D
- 解析：\(f ( x )\) 在 \(x = 0\) 处没有定义，而

\[
{\displaystyle \lim _{x i g h t a r r o w 0 ^{+}} f ( x ) = \lim _{x i g h t a r r o w 0 ^{+}} \dfrac{a ^{- 1 / x} - 1}{a ^{- 1 / x} + 1} = - 1 , \lim _{x i g h t a r r o w 0 ^{-}} f ( x ) = \lim _{x i g h t a r r o w 0 ^{-}} \dfrac{1 - a ^{1 / x}}{1 + a ^{1 / x}} = 1 ,}
\]

 故 \(\mathrm{l} \mathrm{i} \mathrm{m} _{x i g h t a r r o w 0} f ( x )\) 不存在。

---

### s-d28f19b9bca8-q0014（批次07，评级 2 星）

- 发现问题：解析中出现 LaTeX 转写错误 Missing \begin{aligned}

- 题干：\(\int \frac { d x } { \sqrt { 2 x } + 1 }\) 的值为 [] .
- 选项 A：\(\sqrt{2 x} - \ln ( 1 + \sqrt{2 x} ) + C\)
- 选项 B：\(\sqrt{2 x} + \ln ( 1 + \sqrt{2 x} ) + C\)
- 选项 C：\(1 + \sqrt{2 x} - 2 \ln ( 1 + \sqrt{2 x} ) + C\)
- 选项 D：\(1 + 2 \sqrt{2 x} + \ln ( 1 + \sqrt{2 x} ) + C\)
- 答案：A
- 解析：令 \(1 + \sqrt{2 x} = t\) , 则 \(x = \frac{( t − 1 ) ^{2}}{2} , d x = ( t − 1 ) d t\) , 于是 Missing \begin{aligned} or extra \end{aligned}

---

### s-db036868f61c-q0013（批次10，评级 2 星）

- 发现问题：答案以∞表示发散，与题干“值为”的表述略不匹配

- 题干：积分 \(I = \int ^{2} _{1} \frac{d x}{x \ln x}\) 的值为 \((\) )
- 选项 A：\(0\)
- 选项 B：\(∞\)
- 选项 C：\(− 1\)
- 选项 D：\(1\)
- 答案：B
- 解析：解：

\[
{\displaystyle I = \operatorname*{lim} _ { a \to 1 ^ { + } } \int _ { a } ^ { 2 } \frac { d x } { x \ln x } = \operatorname*{lim} _ { a \to 1 ^ { + } } \ln \ln x \Bigr | _ { a } ^ { 2 } = \operatorname*{lim} _ { a \to 1 ^ { + } } ( \ln \ln 2 - \ln \ln a ) = \infty}
\]



---

### s-f31bfb7ac1b6-q0004（批次12，评级 2 星）

- 发现问题：选项为图片，无法核对具体表达式

- 题干：设有一长度为 \(l\) , 线密度为 \(μ\) 的均匀细直棒, 在其中垂线上距 \(a\) 单位处有一质量为 m 的质点 M , 计算该棒对质点的引力.
- 选项 A：\(F = \frac { k m \mu l } { a } \frac { 1 } { \sqrt { 4 a ^ { 2 } + l ^ { 2 } } }\)
- 选项 B：\(F = \frac { k m \mu l } { 2 a } \frac { 1 } { \sqrt { 4 a ^ { 2 } + l ^ { 2 } } }\)
- 选项 C：\(F = \frac { 3 k m \mu l } { a } \frac { 1 } { \sqrt { 4 a ^ { 2 } + l ^ { 2 } } }\)
- 选项 D：\(F = \frac { 2 k m \mu l } { a } \frac { 1 } { \sqrt { 4 a ^ { 2 } + l ^ { 2 } } }\)
- 答案：D
- 解析：以细棒中点为原点，细棒沿 \(x\) 轴从 \(-l/2\) 延伸到 \(l/2\)，质点位于 \((0,a)\)。设质点质量为 \(m\)、细棒线密度为 \(\mu\)、万有引力常量为 \(k\)。
细棒微段对质点的引力大小为 \(dF=km\mu\,dx/(a^2+x^2)\)，其竖直分量为 \(dF_y=-km\mu a\,dx/(a^2+x^2)^{3/2}\)。
利用对称性，水平分量 \(F_x=0\)，\(F_y=-2km\mu a\int_0^{l/2}dx/(a^2+x^2)^{3/2}=-2km\mu l/(a\sqrt{4a^2+l^2})\)。
故引力大小为 \(F=2km\mu l/(a\sqrt{4a^2+l^2})\)，方向垂直于细棒并指向细棒。
- 校对状态：需对照原件的部分：option-A、option-B、option-C、option-D。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### u-calculus-076601839f3b4be5（批次08，评级 2 星）

- 发现问题：解析对参考选项B的严谨性提出质疑，选项表述存疑

- 题干：对于汽车以速度 \(v=v(t)\) 在时间区间 \([0,t]\) 内作直线运动经过的路程 \(S\)，下列叙述正确的是［　］。
- 选项 A：将 \(\cdot [ 0 , \mathrm { \ t ] n }\) 等分，若以每个小区间左端点的速度近似替代时，求得的s是s的不足估计值
- 选项 B：将[0，t]n等分， \(\mathbf { n }\) 越大，求出的 \(\mathbf { S }\) 近似替代 \(\mathsf { S }\) 的精确度越高
- 选项 C：将[0，t]n等分，当 \(\mathbf { n }\) 很大时，求出的 \(\mathbf { S }\) 就是 \(\mathsf { S }\) 的准确值
- 选项 D：将[0，]n等分，若以每个小区间右端点的速度近似替代时，求得的 \(\mathbf { S }\) 是s的过剩估计值
- 答案：B
- 解析：用速率 \(|v|\) 的黎曼和逼近路程，分割的最大区间长度趋于零时，黎曼和趋于 \(\int_0^t|v(s)|\,ds\)。逼近误差不保证随等分数逐次缩小。例如在 \([0,1]\) 取速率 \(\cos^2(3\pi s)\)，2 等分左端点和为 \(1/2\)，3 等分左端点和为 \(1\)，误差反而变大。左端点或右端点近似的偏向取决于速率的变化，有限等分也不保证精确。原参考 B 若理解为数值越分越精确，并非题设能保证。
- 校对状态：需对照原件的部分：option-A、option-B、option-C、option-D。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### u-calculus-14b42cea942f9746（批次01，评级 1 星）

- 发现问题：该题缺少解析

- 题干：函数 \(y = \operatorname{tan} \bigl ( x + 1 \bigr )\) 的定义域为【 1.
- 选项 A：\(\left\{ x \big | x \neq k \pi + \frac { \pi } { 2 } \! + \! 1 , k \in Z \right\}\)
- 选项 B：\(\left\{ x \big | x \neq \frac { \pi } { 2 } - 1 \right\}\)
- 选项 C：\(\left\{ x \big | x \neq k \pi + \frac { \pi } { 2 } \! - \! 1 , k \in Z \right\}\)
- 选项 D：\(\left\{ x \big | x \neq k \pi - 1 , k \in Z \right\}\)
- 答案：C
- 解析：【原始资料缺少此部分，未补造内容。】
- 校对状态：需对照原件的部分：stem、option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### u-calculus-1910cf36c58b3989（批次08，评级 3 星）

- 发现问题：补充题原始资料未提供解析

- 题干：若 \(f ( x )\) 在 \(( - \infty , + \infty )\) 连续，下面叙述正确的个数是[ ]个。
（1）对任意正常数 \(\mathit { a }\) \(\int _ { - a } ^ { a } f ( x ) d x = 2 \! \int _ { 0 } ^ { a } \! f ( x ) d x \Leftrightarrow f ( x )\) 是偶函数，
（2）对任意正常数 \(\mathit { a }\) \(\int _ { - a } ^ { a } f ( x ) d x = 0 \Leftrightarrow f ( x )\) 是奇函数，
（3）对任意常数 \(\mathit { a }\) \(\int _ { a } ^ { a + w } f ( x ) d x \cdot\) 与 \(a\) 无关 \(\Leftrightarrow f ( x ) ^ { \prime }\) 有周期 \(w .\)
\(( \, 4 ) \, \, \, \, \phi ( x ) = \int _ { 0 } ^ { x } f ( t ) d t\) 有周期 \(\mathrm { w } \Longleftrightarrow \int _ { 0 } ^ { \mathrm { w } } f ( x ) d x = 0\)
- 选项 A：\(1\)
- 选项 B：\() 2\)
- 选项 C：\({ } _ { 3 }\)
- 选项 D：\(4\)
- 答案：C
- 解析：【原始资料缺少此部分，未补造内容。】
- 校对状态：需对照原件的部分：stem、option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### u-calculus-3114f055c4bea93e（批次03，评级 2 星）

- 发现问题：原始资料未提供解析

- 题干：若 \(\operatorname*{lim} _ { x \to x _ { 0 } } f \left( x \right) , \operatorname*{lim} _ { x \to x _ { 0 } } g \left( x \right) ^ { \frac { 1 } { 2 } }\) 存在，下列说法错误的是( \((\quad)\)
- 选项 A：则 \(\operatorname*{lim} _ { x \to x _ { 0 } } \bigl ( f ( x ) \! - \! g ( x ) \bigr )\) 存在，且

\[
\operatorname*{lim} _ { x \to x _ { 0 } } \! \left( f \! \left( x \right) \! - g \! \left( x \right) \right) \! = \! \operatorname*{lim} _ { x \to x _ { 0 } } f \! \left( x \right) \! - \! \operatorname*{lim} _ { x \to x _ { 0 } } g \! \left( x \right) .
\]
- 选项 B：则 \(\operatorname*{lim} _ { x \to x _ { 0 } } \frac { f \left( x \right) } { g \left( x \right) }\) 存在，且

\[
\operatorname*{lim} _ { x \to x _ { 0 } } { \frac { f ( x ) } { g ( x ) } } { = } { \frac { \operatorname*{lim} _ { x \to x _ { 0 } } f ( x ) } { \operatorname*{lim} _ { x \to x _ { 0 } } g ( x ) } }
\]
- 选项 C：则 \(\operatorname*{lim} _ { x \to x _ { 0 } } \bigl ( f \bigl ( x \bigr ) \! + g \bigl ( x \bigr ) \bigr )\) 存在，且

\[
\operatorname*{lim} _ { x \to x _ { 0 } } \! \left( f \! \left( x \right) \! + g \! \left( x \right) \right) \! = \! \operatorname*{lim} _ { x \to x _ { 0 } } f \! \left( x \right) \! + \! \operatorname*{lim} _ { x \to x _ { 0 } } g \! \left( x \right)
\]
- 选项 D：则 \(\operatorname*{lim} _ { x \to x _ { 0 } } \bigl ( f ( x ) \! \cdot \! g ( x ) \bigr )\) 存在，且

\[
\operatorname*{lim} _ { x \to x _ { 0 } } \! { \big ( } f ( x ) \! \cdot \! g ( x ) { \big ) } \! = \! \operatorname*{lim} _ { x \to x _ { 0 } } f ( x ) \! \cdot \! \operatorname*{lim} _ { x \to x _ { 0 } } g ( x )
\]
- 答案：B
- 解析：【原始资料缺少此部分，未补造内容。】
- 校对状态：需对照原件的部分：stem、option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### u-calculus-4d65575ed13047d3（批次08，评级 1 星）

- 发现问题：补充题原始资料未提供解析

- 题干：设 \(f ( x )\) 在 \(^ { \left[ a , b \right] }\) 上连续，且 \(f \left( x \right) \geq 0\) \(\int _ { a } ^ { b } f \big ( x \big ) d x = 0\) ，则在 \([ a , b ] \pm [\quad]\)
- 选项 A：至少存在 \(\zeta \! \in \! ( a , b ) , f ( \zeta ) \! > \! 0 .\)
- 选项 B：至多存在有限个点 \(\zeta \! \in \! ( a , b ) , f ( \zeta ) \! = \! 0 .\)
- 选项 C：\(\forall x \in [ a , b ] , f ( x ) \equiv 0 \; .\)
- 选项 D：\(\forall x \in [ a , b ] , f ( x ) \! > 0 .\)
- 答案：C
- 解析：【原始资料缺少此部分，未补造内容。】
- 校对状态：需对照原件的部分：stem、option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### u-calculus-4d7f20bf71e27d61（批次08，评级 1 星）

- 发现问题：补充题原始资料未提供解析

- 题干：求由 \(y = e ^ { x } \, , \ \ y = 1 \, , \ \ x = 2\) 所围成的面积时，若选择 \(x\) 为积分变量，则积分区间为
- 选项 A：\(\colon [ 1 , 2 ]\)
- 选项 B：\(^ { \left[ 0 , 2 \right] }\)
- 选项 C：\([ 0 , e ^ { 2 } ]\)
- 选项 D：\(^ { \left[ 0 , 1 \right] }\)
- 答案：B
- 解析：【原始资料缺少此部分，未补造内容。】
- 校对状态：需对照原件的部分：stem、option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### u-calculus-5321a23892789bfe（批次08，评级 2 星）

- 发现问题：补充题原始资料未提供解析

- 题干：\(f ( x )\) 在 \(^ { [ a , b ] }\) 上可积是 \(f ( x )\) 在 \(^ { [ a , b ] }\) 上可微的[ 门条件.
- 选项 A：充分必要
- 选项 B：既非充分也非必要
- 选项 C：充分不必要
- 选项 D：必要不充分
- 答案：D
- 解析：【原始资料缺少此部分，未补造内容。】
- 校对状态：需对照原件的部分：stem、option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### u-calculus-67154e9abf199a16（批次08，评级 1 星）

- 发现问题：补充题原始资料未提供解析

- 题干：设曲线 \(y = f ( x ) < 0\) 在 \(^ { \left[ a , b \right] }\) 上连续，则曲线 \(y = f ( x ) \ , \ \ x = a \, , \ \ \ x = b\) 及 \(x\) 轴所围成的
图形的面积等于[ 1.
- 选项 A：\(\left(\int_a^b f(x)\,dx\right)^2\)
- 选项 B：\(\int _ { b } ^ { a } f ( x ) d x \, ;\)
- 选项 C：\(\int_a^b f(x)^2\,dx\)
- 选项 D：\(\int _ { a } ^ { b } f ( x ) d x\)
- 答案：B
- 解析：【原始资料缺少此部分，未补造内容。】
- 校对状态：需对照原件的部分：stem、option-B、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### u-calculus-7349b7f4565b8b6c（批次12，评级 2 星）

- 发现问题：题干水深与选项均为图片，无法核对数值；无文字解析

- 题干：有一圆柱形贮水桶，高 2m，底圆半径0.8m桶内装 \(\operatorname { l m }\) 深的水，问要将桶内水全部
吸出要作多少功?
- 选项 A：\(4 . 9 9 5 6 { \times } 1 0 ^ { 4 } \mathrm { J }\) \(\times 1 0 ` \mathrm { J }\)
- 选项 B：\(2 . 9 9 5 6 { \times } 1 0 ` \mathrm { J }\)
- 选项 C：\(5 . 9 9 5 6 { \times } 1 0 ^ { 4 } \mathrm { J }\)
- 选项 D：\(3 . 9 9 5 6 { \times } 1 0 ` \mathrm { J }\)
- 答案：B
- 解析：解:


\[
\begin{array} { r } { \int _ { 0 } ^ { 1 } { 1 0 ^ { 3 } \times 3 . 1 4 \times 9 . 8 \times 0 . 8 ^ { 2 } \left( 2 - { \mathrm { x } } \right) } \mathrm { d x = } 2 . 9 9 5 6 \times 1 0 ^ { 4 } { \mathrm { J } } } \end{array}
\]
- 校对状态：需对照原件的部分：stem、option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### u-calculus-aef848d177bedda6（批次08，评级 3 星）

- 发现问题：补充题原始资料未提供解析

- 题干：函数 \(y = f ( x )\) 在[-1,1]上可导， \(\int _ { - 1 } ^ { 0 } \! x \! f ( x ) d x \! \cdot \! \int _ { 0 } ^ { 1 } \! \sin ^ { 3 } x f ( x ) d x > 0 ,\)
则叙述正确的是[
- 选项 A：\(\exists \, \zeta \, { \in } \, ( - 1 , 1 ) , \, f ( \zeta ) = 0 .\)
- 选项 B：\(\exists \, \zeta \, { \in } \, ( 0 , 1 ) , f ( \zeta ) = 0 \, .\)
- 选项 C：\(\exists \, \zeta \, { \in } \, ( - 1 , 0 ) , f ( \zeta ) = 0 .\)
- 选项 D：\(\exists \, \zeta \, { \in } \, ( - 1 , 1 ) , f \, { ^ \prime } ( \zeta ) = 0 .\)
- 答案：A
- 解析：【原始资料缺少此部分，未补造内容。】
- 校对状态：需对照原件的部分：stem、option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### u-calculus-cc39afb1bd9314fe（批次08，评级 1 星）

- 发现问题：补充题原始资料未提供解析

- 题干：函数 \(f ( x )\) 在 \(^ { \left[ a , b \right] }\) 上有界则( \((\quad)\)
- 选项 A：\(f ( x )\) 在 \([ a , b ]\) 上连续
- 选项 B：\(f ( x )\) 在 \(^ { \left[ a , b \right] }\) 上可导，
- 选项 C：以上都不对
- 选项 D：\(f ( x )\) 在 \([ a , b ]\) 上可积
- 答案：C
- 解析：【原始资料缺少此部分，未补造内容。】
- 校对状态：需对照原件的部分：stem、option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### u-calculus-cc90fde42981c883（批次08，评级 3 星）

- 发现问题：补充题原始资料未提供解析

- 题干：\(f ( x )\) 在 \(^ { \left[ 0 , 2 \right] }\) 上连续严格单调递增，则 \([\quad]\)
- 选项 A：\(\int _ { 0 } ^ { 2 } x f ( x ) d x < \int _ { 0 } ^ { 2 } f ( x ) d x\)
- 选项 B：\(\int _ { 0 } ^ { 2 } x \! f ( x ) d x > \int _ { 0 } ^ { 2 } f ( x ) d x\)
- 选项 C：\(\int _ { 0 } ^ { 2 } x f ( x ) d x = - \int _ { 0 } ^ { 2 } f ( x ) d x\)
- 选项 D：\(\int _ { 0 } ^ { 2 } x \! f ( x ) d x = \int _ { 0 } ^ { 2 } f ( x ) d x \, ;\)
- 答案：B
- 解析：【原始资料缺少此部分，未补造内容。】
- 校对状态：需对照原件的部分：stem、option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### u-calculus-f299b852bd5366db（批次08，评级 1 星）

- 发现问题：补充题原始资料未提供解析

- 题干：由曲线 \(y = \frac { 1 } { x }\) \(y = \frac { 1 } { x } \; , \; \; \; x = - e \; , \; \; \; x = - 1\) \(x = - e \ , \ \ \ x = - 1\) 和 \(x\) 轴所围平面图形的面积.为 \([\quad]\)
- 选项 A：\(1\)
- 选项 B：\(\operatorname{ln} 2\)
- 选项 C：\({ \bf 2 }\)
- 选项 D：\(\operatorname{ln} ( e + 1 )\)
- 答案：A
- 解析：【原始资料缺少此部分，未补造内容。】
- 校对状态：需对照原件的部分：stem、option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

### u-calculus-f99ac15cc0f4bf04（批次07，评级 3 星）

- 发现问题：解析结果含sgn x，选项未讨论x的符号，表述略欠严谨

- 题干：\({ \int } \frac { d x } { ( x ^ { 2 } - a ^ { 2 } ) ^ { \frac { 3 } { 2 } } }\) 的值为 \([\quad]\)
- 选项 A：\(- { \frac { 1 } { a ^ { 2 } } } \cdot { \frac { x } { \sqrt { x ^ { 2 } - a ^ { 2 } } } } + C\)
- 选项 B：\({ \frac { 1 } { a } } \cdot { \frac { x } { \sqrt { x ^ { 2 } - a ^ { 2 } } } } + C\)
- 选项 C：\({ \frac { 1 } { a ^ { 3 } } } \cdot { \frac { x } { \sqrt { x ^ { 2 } - a ^ { 2 } } } } + C\)
- 选项 D：\(\frac { x } { \sqrt { x ^ { 2 } - a ^ { 2 } } } + C\)
- 答案：A
- 解析：解答 令 \(x = \frac { a } { \cos t } \ ( 0 < t < \pi , t \neq \frac { \pi } { 2 } )\) ,则 \(\sin t = { \frac { \sqrt { x ^ { 2 } - a ^ { 2 } } } { x } } \operatorname { s g n } x\) ，因
\({ \sqrt { x ^ { 2 } - a ^ { 2 } } } = { \sqrt { \frac { \sin ^ { 2 } t } { \cos ^ { 2 } t } } } = \tan t \operatorname { s g n } x\) ,其中 \({ \sqrt { \sin ^ { 2 } t } } = \sin t \ ( 0 < t < \pi )\)


\[
\sqrt { \cos ^ { 2 } t } = \left\{ \begin{array} { l } { { \cos t , ( 0 < t < \displaystyle \frac { \pi } { 2 } ) } } \\ { { - \cos t , ( \displaystyle \frac { \pi } { 2 } < t < \pi ) } } \end{array} \right. = \cos t \, \mathrm { s g n } \, \, x \, \, , \, \, \, d t = \displaystyle \frac { a \sin t } { \cos ^ { 2 } t } \, d t \, \, .
\]


则

\[
\int { \frac { d x } { ( x ^ { 2 } - a ^ { 2 } ) ^ { \frac { 3 } { 2 } } } } = \int { \frac { 1 } { a ^ { 3 } \tan ^ { 3 } t } } \cdot { \frac { a \sin t } { \cos ^ { 2 } t } } \, d t \cdot \operatorname { s g n } x = - { \frac { 1 } { a ^ { 2 } } } \, { \frac { 1 } { \sin t } } \, \operatorname { s g n } x + C = - { \frac { 1 } { a ^ { 2 } } } \, { \frac { x } { \sqrt { x ^ { 2 } - a ^ { 2 } } } } + C .
\]
- 校对状态：需对照原件的部分：stem、option-A、option-B、option-C、option-D、analysis。  文字与 LaTeX 已尽量转写。原始图片损坏、公式截断或识别无法确认的内容仍需补充核实。

## 三、重复题分组

共 571 组、617 道重复题。格式：**重复对象（保留题）**：重复题目 ID 列表。

- `s-0364a819e85d-q0001` ← `u-linear-eaeca007f43b59c9`
- `s-0364a819e85d-q0002` ← `u-linear-4120a56037288c48`
- `s-0364a819e85d-q0003` ← `u-linear-8aeae194cf65b6ee`
- `s-0364a819e85d-q0004` ← `u-linear-0d519f1c1809ecd2`
- `s-0364a819e85d-q0005` ← `u-linear-404836bfb75e994d`
- `s-0364a819e85d-q0006` ← `u-linear-51c753617ab413f4`
- `s-0364a819e85d-q0007` ← `u-linear-3078effcbdf407f3`
- `s-0364a819e85d-q0008` ← `u-linear-77cdc51ea1a9f6da`
- `s-0364a819e85d-q0010` ← `u-linear-db6ef46457d47d46`
- `s-0364a819e85d-q0011` ← `u-linear-e434c8bb68d71d89`
- `s-0364a819e85d-q0012` ← `u-linear-61b79c3585a5c1d7`
- `s-0364a819e85d-q0013` ← `u-linear-9bacb42f5196aa27`
- `s-0364a819e85d-q0015` ← `u-linear-3b5df510bbe0ab6e`
- `s-0364a819e85d-q0016` ← `u-linear-89745bdc8bbcdc7c`
- `s-0364a819e85d-q0018` ← `u-linear-9be05a0f9bd07b0b`
- `s-0364a819e85d-q0019` ← `u-linear-cbb96716c6b561b0`
- `s-0364a819e85d-q0022` ← `u-linear-48519552427cd57b`
- `s-0364a819e85d-q0027` ← `u-linear-de7a175692368d93`
- `s-0364a819e85d-q0028` ← `u-linear-1d972db7194a59d9`、`u-linear-69ec9733950505bf`
- `s-0364a819e85d-q0029` ← `u-linear-3b91975b99394cfd`
- `s-0364a819e85d-q0032` ← `u-linear-62b140ce311e4326`
- `s-0364a819e85d-q0037` ← `u-linear-1eff416880675992`
- `s-0364a819e85d-q0038` ← `u-linear-b6b9994a82852715`
- `s-0364a819e85d-q0040` ← `u-linear-8b173f60bb14eba2`
- `s-0364a819e85d-q0041` ← `u-linear-af6458455dfbfe5f`
- `s-0364a819e85d-q0043` ← `u-linear-e88521ad4562c2d2`
- `s-0364a819e85d-q0044` ← `u-linear-3080ac34eed8f272`
- `s-0364a819e85d-q0045` ← `u-linear-68776a4094eaf37d`
- `s-0364a819e85d-q0046` ← `u-linear-fdbc9fadebf5bc52`
- `s-0364a819e85d-q0047` ← `u-linear-12855e3fb3dddbb5`
- `s-0364a819e85d-q0048` ← `u-linear-8a75eeee29d99fdd`
- `s-0364a819e85d-q0049` ← `u-linear-7da53e1891698e9e`
- `s-0364a819e85d-q0050` ← `u-linear-b91ca3a192d83a82`
- `s-0364a819e85d-q0051` ← `u-linear-a35792c6db18e53c`
- `s-0364a819e85d-q0052` ← `u-linear-8679afe3e1f313bc`
- `s-0364a819e85d-q0053` ← `u-linear-e9a332b24e26e2f4`
- `s-0cf298b76641-q0001` ← `u-calculus-9c38cb419869c739`
- `s-0cf298b76641-q0002` ← `u-calculus-66a947390071c73a`
- `s-0cf298b76641-q0004` ← `u-calculus-6dd58120cb83bb7b`
- `s-0cf298b76641-q0005` ← `u-calculus-ca5b536258cfcb34`
- `s-0cf298b76641-q0006` ← `u-calculus-0d228dff7efd901b`
- `s-0cf298b76641-q0007` ← `u-calculus-2eb6141c20d32642`
- `s-0cf298b76641-q0008` ← `u-calculus-65499c580dc3d6fc`
- `s-0cf298b76641-q0009` ← `u-calculus-750fc3036e366a30`
- `s-0cf298b76641-q0011` ← `u-calculus-eb40b457ee9eecfa`
- `s-0cf298b76641-q0012` ← `u-calculus-03ef63c5fa5932cc`
- `s-0cf298b76641-q0013` ← `u-calculus-7aef48a37fca7d8c`
- `s-1a9622e69962-q0006` ← `u-calculus-520caae463f5a637`
- `s-1a9622e69962-q0007` ← `u-calculus-16e8491431b00d3c`
- `s-1a9622e69962-q0008` ← `s-1a9622e69962-q0015`、`u-calculus-5a5b323a82d65e6a`
- `s-1a9622e69962-q0009` ← `u-calculus-97c7b89edbcd5da0`
- `s-1a9622e69962-q0010` ← `u-calculus-e113b5c837932a44`
- `s-1a9622e69962-q0013` ← `u-calculus-9dc4a8af20d5b4ae`
- `s-1a9622e69962-q0014` ← `u-calculus-d69c7ed1d71d980f`
- `s-1a9622e69962-q0015` ← `u-calculus-4b0db69f34b4fc2c`
- `s-1a9622e69962-q0016` ← `u-calculus-e38375e019401c12`
- `s-28375703e59c-q0001` ← `u-calculus-2298f06a6ecf0599`
- `s-28375703e59c-q0002` ← `u-calculus-c949a433f42054ec`
- `s-28375703e59c-q0003` ← `u-calculus-29f2db3f7e05b5cc`
- `s-28375703e59c-q0004` ← `u-calculus-f977216cc887f60f`
- `s-28375703e59c-q0005` ← `u-calculus-c7f8afa361eee5e5`
- `s-28375703e59c-q0007` ← `u-calculus-530d35f0c7418688`
- `s-28375703e59c-q0008` ← `u-calculus-4de4803f0ccf21ec`
- `s-28375703e59c-q0009` ← `u-calculus-3fcb9f295ff9aee4`
- `s-28375703e59c-q0010` ← `u-calculus-b946e7543d181fed`
- `s-28375703e59c-q0012` ← `u-calculus-c8753a9506eb7837`
- `s-28375703e59c-q0013` ← `u-calculus-a8aae87567fe1cbe`
- `s-28375703e59c-q0014` ← `u-calculus-7556161ca02cdf11`
- `s-28375703e59c-q0015` ← `u-calculus-94e5da4412b95cd0`
- `s-28375703e59c-q0016` ← `u-calculus-a497f90e410dc637`
- `s-28375703e59c-q0017` ← `u-calculus-e9eb400ceac76e42`
- `s-28375703e59c-q0018` ← `u-calculus-1e3f0291b4642806`、`u-calculus-72edd003bc1ab7ae`
- `s-28375703e59c-q0019` ← `u-calculus-4e65ece19e655469`
- `s-28375703e59c-q0020` ← `u-calculus-da32452470a32393`
- `s-28375703e59c-q0021` ← `u-calculus-4dba9d966340ff3e`、`u-calculus-6d996fbc39d64de9`
- `s-28375703e59c-q0022` ← `u-calculus-522f193d9a764f96`
- `s-28375703e59c-q0023` ← `u-calculus-1a9cfa2a27e7cd87`
- `s-28375703e59c-q0025` ← `u-calculus-73f12fc7d8392109`
- `s-28375703e59c-q0027` ← `u-calculus-fa80b73b17332411`
- `s-28375703e59c-q0029` ← `u-calculus-5985b0aa3b1518f8`
- `s-28375703e59c-q0030` ← `u-calculus-1910cf36c58b3989`
- `s-28375703e59c-q0032` ← `u-calculus-5bb61736a0abf547`
- `s-28375703e59c-q0034` ← `u-calculus-cc90fde42981c883`
- `s-28375703e59c-q0035` ← `u-calculus-412f9ebf32392865`
- `s-28375703e59c-q0036` ← `u-calculus-39aaf937aaea3135`
- `s-28375703e59c-q0037` ← `u-calculus-6226c28f3b5a31f4`、`u-calculus-b319392e5995e1e8`
- `s-28375703e59c-q0038` ← `u-calculus-ef79c62bb2afca9b`
- `s-28375703e59c-q0039` ← `u-calculus-16724850cb1470cd`
- `s-28375703e59c-q0040` ← `u-calculus-aef848d177bedda6`
- `s-28375703e59c-q0041` ← `u-calculus-65cf01ca364c23c6`
- `s-28375703e59c-q0042` ← `u-calculus-09e2d80f01ae352a`
- `s-28375703e59c-q0043` ← `u-calculus-93afc3914c5fc4ac`、`u-calculus-d81b514e6d47a049`
- `s-28375703e59c-q0044` ← `u-calculus-862c138c28488bbf`
- `s-28375703e59c-q0046` ← `u-calculus-4d65575ed13047d3`
- `s-35914e93a3d7-q0001` ← `u-calculus-63e2a754aab84c97`
- `s-35914e93a3d7-q0002` ← `u-calculus-9fad1d1022bf16e4`
- `s-35914e93a3d7-q0006` ← `u-calculus-3650611843009ffb`
- `s-35914e93a3d7-q0007` ← `u-calculus-47b846c418183b16`
- `s-35914e93a3d7-q0010` ← `u-calculus-06c38e4a4ebeca61`
- `s-35914e93a3d7-q0013` ← `u-calculus-3e945aef327358ad`
- `s-35914e93a3d7-q0023` ← `u-calculus-58104c2c9041cf30`
- `s-35914e93a3d7-q0024` ← `u-calculus-bfa064fbc3ee3bcd`
- `s-35914e93a3d7-q0025` ← `u-calculus-669674cd5502a19d`
- `s-35914e93a3d7-q0028` ← `u-calculus-a8bf7298f697cbb9`
- `s-35914e93a3d7-q0029` ← `u-calculus-0515ca67724bed5f`
- `s-35914e93a3d7-q0030` ← `u-calculus-73712edcfb993fbe`
- `s-35914e93a3d7-q0031` ← `u-calculus-d85afe71d48b06f1`
- `s-35914e93a3d7-q0033` ← `u-calculus-278acec7995fc6a8`
- `s-35914e93a3d7-q0038` ← `u-calculus-0b7af9810e139d41`
- `s-35914e93a3d7-q0039` ← `u-calculus-839019e870b3575b`
- `s-35914e93a3d7-q0041` ← `u-calculus-c732445d47cdd9d4`
- `s-381a88a83f16-q0001` ← `u-calculus-e2fd6c9aad1f26d2`
- `s-381a88a83f16-q0002` ← `u-calculus-4d7f20bf71e27d61`
- `s-381a88a83f16-q0004` ← `u-calculus-1c6d2c44b67febe0`、`u-calculus-26f654543fd0a44e`
- `s-381a88a83f16-q0005` ← `u-calculus-0166d75e6b23ef6d`
- `s-381a88a83f16-q0006` ← `u-calculus-92217c03a33d59f3`
- `s-381a88a83f16-q0008` ← `u-calculus-67154e9abf199a16`
- `s-381a88a83f16-q0009` ← `u-calculus-be8f10bdb1675712`
- `s-381a88a83f16-q0010` ← `u-calculus-9bf48d01a5a84b1f`
- `s-381a88a83f16-q0011` ← `u-calculus-f299b852bd5366db`
- `s-3b18eecdd531-q0001` ← `u-calculus-ab40c7db5359fac8`
- `s-3b18eecdd531-q0002` ← `u-calculus-c1e9b7e5096a3f46`
- `s-3b18eecdd531-q0003` ← `u-calculus-3114f055c4bea93e`
- `s-3b18eecdd531-q0005` ← `u-calculus-5a28e2825c1b0caf`
- `s-3b18eecdd531-q0006` ← `u-calculus-3ce65bd13e45d311`
- `s-3b18eecdd531-q0007` ← `u-calculus-72ae9abb16e2c16a`
- `s-3b18eecdd531-q0008` ← `u-calculus-cb9c65482bbdff80`
- `s-3b18eecdd531-q0009` ← `u-calculus-31131442189221b1`
- `s-3b18eecdd531-q0010` ← `u-calculus-279c672fa41aea97`
- `s-3b18eecdd531-q0011` ← `u-calculus-fb163c74715bd281`
- `s-3b18eecdd531-q0012` ← `u-calculus-a084d11216491a10`
- `s-3b18eecdd531-q0013` ← `u-calculus-184eeca3eb205f2b`
- `s-3b18eecdd531-q0014` ← `u-calculus-437874b8815738a2`
- `s-3b18eecdd531-q0015` ← `u-calculus-4b74c5ee8fde7a2c`
- `s-3b18eecdd531-q0016` ← `u-calculus-a683a6891f953a29`
- `s-3b18eecdd531-q0017` ← `u-calculus-812a659711b4dcbb`
- `s-3b18eecdd531-q0018` ← `u-calculus-b46c99c42fd8301d`
- `s-3b18eecdd531-q0019` ← `u-calculus-f3db1b00cda3720a`
- `s-3b18eecdd531-q0020` ← `u-calculus-1db21aaa486d0643`
- `s-3b18eecdd531-q0021` ← `u-calculus-469c9c8717a0f1c2`
- `s-3b18eecdd531-q0022` ← `u-calculus-326ddc7c40a715b8`
- `s-3b18eecdd531-q0023` ← `u-calculus-c591fa65b5c845fc`
- `s-3b18eecdd531-q0024` ← `u-calculus-6848f9443e4ad2fd`
- `s-3b18eecdd531-q0025` ← `u-calculus-baa6aeb29f81d9a8`
- `s-3b18eecdd531-q0026` ← `u-calculus-083cddc12cf4cdc8`
- `s-3b18eecdd531-q0027` ← `u-calculus-1135f43d49cad6d8`
- `s-3b18eecdd531-q0028` ← `u-calculus-4824739d7e25b975`
- `s-3b18eecdd531-q0029` ← `u-calculus-676cd70a7f548faa`
- `s-3b18eecdd531-q0030` ← `u-calculus-ca6105037b9bb346`
- `s-3b18eecdd531-q0031` ← `u-calculus-9927f5d3bf417b1d`
- `s-3b18eecdd531-q0032` ← `u-calculus-0e8cbe95b3e74a77`
- `s-3b18eecdd531-q0033` ← `u-calculus-ba8f09e179d427d6`
- `s-3b18eecdd531-q0034` ← `u-calculus-5c3eb743114c3964`
- `s-3b18eecdd531-q0035` ← `u-calculus-2469c03a9d4120cb`
- `s-3b18eecdd531-q0037` ← `u-calculus-7948d4a91215f8bc`
- `s-3b18eecdd531-q0038` ← `u-calculus-2c021ac6a0054f0a`
- `s-3b18eecdd531-q0039` ← `u-calculus-bde8980ae3c88cc7`
- `s-3b18eecdd531-q0040` ← `u-calculus-8e6052d530019d61`
- `s-3b18eecdd531-q0041` ← `u-calculus-e1ac5387d9a585a4`
- `s-3b18eecdd531-q0042` ← `u-calculus-3663a548ec85068e`
- `s-3b18eecdd531-q0043` ← `u-calculus-2b05f26e5204f742`
- `s-3b18eecdd531-q0044` ← `u-calculus-a581ab4a5ad2114d`
- `s-3b18eecdd531-q0045` ← `u-calculus-70241ea5072b89ba`
- `s-3b18eecdd531-q0046` ← `u-calculus-4d32989d51eeb2e6`
- `s-3b18eecdd531-q0047` ← `u-calculus-be7ba497008f24ba`
- `s-3b18eecdd531-q0048` ← `u-calculus-3f82640858f341ac`
- `s-3b18eecdd531-q0050` ← `u-calculus-3790ebd0ad56a53a`
- `s-3b18eecdd531-q0052` ← `u-calculus-ab08607da8a7f295`
- `s-3b18eecdd531-q0053` ← `u-calculus-26bfce9b56737709`
- `s-3b18eecdd531-q0054` ← `u-calculus-c33f4ccf26d9a30b`
- `s-3b18eecdd531-q0055` ← `u-calculus-01299353b4dd6ba6`
- `s-3b18eecdd531-q0056` ← `u-calculus-32d84b69d8e4514e`
- `s-3b18eecdd531-q0057` ← `u-calculus-d7aa709bfa9b9502`
- `s-3b18eecdd531-q0059` ← `u-calculus-98a8df070ee64720`
- `s-3ccdff3355c4-q0002` ← `u-calculus-f05a798e15a1cb9d`
- `s-3ccdff3355c4-q0003` ← `u-calculus-c7e71c9377a42929`
- `s-3ccdff3355c4-q0004` ← `u-calculus-52e8938f42ce17f7`
- `s-3ccdff3355c4-q0007` ← `u-calculus-95ddd7058a4d5a20`、`u-calculus-e05af3bb2bc76897`
- `s-3ccdff3355c4-q0008` ← `u-calculus-80fee03fd91d16bd`
- `s-3ccdff3355c4-q0010` ← `u-calculus-c483af4ef9fbffc6`、`u-calculus-ea40d4608b707355`
- `s-3ccdff3355c4-q0011` ← `u-calculus-eba8a5fe7814b860`
- `s-3ccdff3355c4-q0013` ← `u-calculus-80c5d0bb454355a2`
- `s-3ccdff3355c4-q0014` ← `u-calculus-b77736e362870904`
- `s-3ccdff3355c4-q0015` ← `u-calculus-72946cf079eb9fcb`
- `s-3ccdff3355c4-q0016` ← `u-calculus-7ac491ced01920ff`
- `s-3ccdff3355c4-q0017` ← `u-calculus-2dcd8b7210258303`、`u-calculus-f9ca020cbd7df4eb`
- `s-3ccdff3355c4-q0019` ← `u-calculus-6cd3cd410e3da4d8`
- `s-3ccdff3355c4-q0020` ← `u-calculus-a3484f47dbc1b994`
- `s-3ccdff3355c4-q0021` ← `u-calculus-60f61238a59ffb80`
- `s-3ccdff3355c4-q0022` ← `u-calculus-15fe4cfa4fb7700b`
- `s-3ccdff3355c4-q0023` ← `u-calculus-a67597551b1fede2`
- `s-3ccdff3355c4-q0024` ← `u-calculus-f19741723181230d`
- `s-3ccdff3355c4-q0025` ← `u-calculus-cc39afb1bd9314fe`
- `s-3f9ab53c7f4d-q0002` ← `u-linear-d7c0c3ae11dcbaec`
- `s-3f9ab53c7f4d-q0003` ← `u-linear-bdce4e57cb582ac7`
- `s-3f9ab53c7f4d-q0004` ← `u-linear-eafa0934e95b98f9`
- `s-3f9ab53c7f4d-q0005` ← `u-linear-2db88ef18e37ea05`
- `s-3f9ab53c7f4d-q0006` ← `u-linear-79d59d31acd3162a`
- `s-3f9ab53c7f4d-q0007` ← `u-linear-c7ff0fa413cf9c77`
- `s-3f9ab53c7f4d-q0008` ← `u-linear-5715b01024430c39`
- `s-3f9ab53c7f4d-q0009` ← `u-linear-69adbb10eb57784c`
- `s-3f9ab53c7f4d-q0011` ← `u-linear-08cbb6b0ea9b459b`
- `s-3f9ab53c7f4d-q0012` ← `u-linear-ac6b4c48bf0ab5c8`
- `s-3f9ab53c7f4d-q0013` ← `u-linear-ca2b7831f9238f21`
- `s-3f9ab53c7f4d-q0014` ← `u-linear-7c804bd4cab40312`
- `s-3f9ab53c7f4d-q0015` ← `u-linear-cb3ac7eff8a22b3c`
- `s-3f9ab53c7f4d-q0016` ← `u-linear-a8b4b27253d1f5f7`
- `s-3f9ab53c7f4d-q0017` ← `u-linear-798c8e00bd4d3cb9`
- `s-3f9ab53c7f4d-q0018` ← `u-linear-82d7a0356b16e78c`
- `s-3f9ab53c7f4d-q0019` ← `u-linear-f6bee8144281bd76`
- `s-3f9ab53c7f4d-q0020` ← `u-linear-e069118da66fa16a`
- `s-3f9ab53c7f4d-q0021` ← `u-linear-e0e47ba3dbc6206c`
- `s-3f9ab53c7f4d-q0022` ← `u-linear-9d6ae119f7d391a9`
- `s-3f9ab53c7f4d-q0023` ← `u-linear-36e99e4bbb62894b`
- `s-3f9ab53c7f4d-q0024` ← `u-linear-475196f67aef258f`
- `s-3f9ab53c7f4d-q0025` ← `u-linear-d063cff98a49dee0`
- `s-3f9ab53c7f4d-q0026` ← `u-linear-5ac9b510acadcf0a`
- `s-3f9ab53c7f4d-q0027` ← `u-linear-4f735e82b606c6a2`
- `s-3f9ab53c7f4d-q0028` ← `u-linear-c06674cf4c3374d2`
- `s-3f9ab53c7f4d-q0029` ← `u-linear-a070244f81b9563d`
- `s-3f9ab53c7f4d-q0030` ← `u-linear-4a8e8ba38c27e94a`
- `s-3f9ab53c7f4d-q0031` ← `u-linear-07e3ce6c1e943bd1`
- `s-3f9ab53c7f4d-q0033` ← `u-linear-ceff14d6e6e9175d`
- `s-3f9ab53c7f4d-q0036` ← `u-linear-65cd507003984f87`
- `s-3f9ab53c7f4d-q0037` ← `u-linear-8c0c3dcb138c70a7`
- `s-3f9ab53c7f4d-q0038` ← `u-linear-99d442cc091b3415`
- `s-3f9ab53c7f4d-q0039` ← `u-linear-daec14b64f11d164`
- `s-3f9ab53c7f4d-q0040` ← `u-linear-aefadc8ea7bb9b6a`
- `s-3f9ab53c7f4d-q0041` ← `u-linear-7c63963b5f267f27`
- `s-3f9ab53c7f4d-q0042` ← `u-linear-c2d78b324bd74dc8`
- `s-3f9ab53c7f4d-q0043` ← `u-linear-c8e4d2886c4f168a`
- `s-3f9ab53c7f4d-q0044` ← `u-linear-8bfacb454dae8efd`
- `s-3f9ab53c7f4d-q0045` ← `u-linear-1c28225f2443136a`
- `s-3f9ab53c7f4d-q0046` ← `u-linear-d49c9c811c57d234`
- `s-3f9ab53c7f4d-q0047` ← `u-linear-93e70f129090ee44`
- `s-3f9ab53c7f4d-q0048` ← `u-linear-88ee543cba54bbed`
- `s-3f9ab53c7f4d-q0049` ← `u-linear-e6f410bbf39d91ed`
- `s-3f9ab53c7f4d-q0050` ← `u-linear-5f70292b5a73b4cc`
- `s-3f9ab53c7f4d-q0051` ← `u-linear-c0e0129dfba95edc`
- `s-3f9ab53c7f4d-q0052` ← `u-linear-597a4cf773954bea`
- `s-3f9ab53c7f4d-q0053` ← `u-linear-651b254cc23104ba`
- `s-3f9ab53c7f4d-q0054` ← `u-linear-b352f0d5e9e47df4`
- `s-3f9ab53c7f4d-q0055` ← `u-linear-02820f7bcb038b68`
- `s-3f9ab53c7f4d-q0056` ← `u-linear-9e649be116b8f931`
- `s-3f9ab53c7f4d-q0057` ← `u-linear-e5af604558c075a1`
- `s-3f9ab53c7f4d-q0059` ← `u-linear-2227bfaf98e6850c`
- `s-3f9ab53c7f4d-q0060` ← `u-linear-c0d448c669490e61`
- `s-4633fad6d3f4-q0002` ← `u-calculus-462acd8d0b644b84`
- `s-4633fad6d3f4-q0003` ← `u-calculus-34e83b1b27f8f96b`
- `s-4633fad6d3f4-q0004` ← `u-calculus-468e9eb5a00db19a`
- `s-4633fad6d3f4-q0005` ← `u-calculus-c3cee1bbd002abe8`
- `s-4633fad6d3f4-q0008` ← `u-calculus-a2c01cd4d9b7a706`
- `s-4633fad6d3f4-q0009` ← `u-calculus-7402650f6276dc4b`
- `s-4633fad6d3f4-q0011` ← `u-calculus-c0f8d717f1cecdbc`
- `s-4633fad6d3f4-q0012` ← `u-calculus-71f489850eab4ece`
- `s-4633fad6d3f4-q0013` ← `u-calculus-3b9a3f88e2267894`
- `s-4633fad6d3f4-q0014` ← `u-calculus-b1f42d8423e5cfcd`
- `s-5cc65edb6428-q0001` ← `u-calculus-57c5ef2ad2a50db0`
- `s-5cc65edb6428-q0003` ← `u-calculus-8f55841d36a73959`
- `s-5cc65edb6428-q0004` ← `u-calculus-f3c486122db68aef`
- `s-5cc65edb6428-q0006` ← `u-calculus-44b7d0a9b520c0a6`
- `s-5cc65edb6428-q0007` ← `u-calculus-16ab778060948af5`
- `s-5cc65edb6428-q0008` ← `u-calculus-278a0e1f019739ad`
- `s-5cc65edb6428-q0009` ← `u-calculus-9523f51c8399af52`
- `s-5cc65edb6428-q0011` ← `u-calculus-75c7b7379145f056`
- `s-5cc65edb6428-q0012` ← `u-calculus-7a5a8dd8cca6e2a0`
- `s-5cc65edb6428-q0015` ← `u-calculus-c6d97b7345a90462`
- `s-5cc65edb6428-q0016` ← `u-calculus-5fca796adcd5dca5`
- `s-5cc65edb6428-q0017` ← `u-calculus-ecf55fc4804b5134`
- `s-5cc65edb6428-q0018` ← `u-calculus-5a842bf0f96b2a7f`
- `s-5cc65edb6428-q0019` ← `u-calculus-81eb0e0fa1450bc3`
- `s-5cc65edb6428-q0020` ← `u-calculus-0ed67ce0a085a03e`、`u-calculus-7f37ff27c657167b`
- `s-5cc65edb6428-q0021` ← `u-calculus-aa87a2adc631f77b`
- `s-5cc65edb6428-q0023` ← `u-calculus-31ed0d2a55b3b193`
- `s-5cc65edb6428-q0024` ← `u-calculus-3198187eb546a65c`
- `s-5cc65edb6428-q0025` ← `u-calculus-5350666ca2a63387`
- `s-5cc65edb6428-q0026` ← `u-calculus-5bdefd74f6eda6fd`
- `s-5cc65edb6428-q0027` ← `u-calculus-024c803aa503b0e2`
- `s-5cc65edb6428-q0028` ← `u-calculus-e5ab9c025513bf1a`
- `s-5cc65edb6428-q0029` ← `u-calculus-8991fc5cba69c6e9`
- `s-5cc65edb6428-q0030` ← `u-calculus-b2568c8924190d51`
- `s-5cc65edb6428-q0031` ← `u-calculus-db7c1a3e97c90c66`
- `s-5cc65edb6428-q0032` ← `u-calculus-ffa138898c3f9610`
- `s-5cc65edb6428-q0034` ← `u-calculus-fc8e98197b66e820`
- `s-5cc65edb6428-q0035` ← `u-calculus-603365cf9dc2476f`
- `s-5cc65edb6428-q0036` ← `u-calculus-0f7693183f0d9b91`
- `s-5cc65edb6428-q0037` ← `u-calculus-5a7ee702bf74905f`
- `s-5cc65edb6428-q0038` ← `u-calculus-20d86798ed381144`、`u-calculus-71a254b59db45ff0`
- `s-5cc65edb6428-q0039` ← `u-calculus-fae4941d497dc2bb`
- `s-5cc65edb6428-q0040` ← `u-calculus-6196be51861a557d`
- `s-5cc65edb6428-q0042` ← `u-calculus-3dca56b2d2e1c56a`
- `s-5cc65edb6428-q0044` ← `u-calculus-387c1830f2e677cd`
- `s-5cc65edb6428-q0046` ← `u-calculus-f77a200ececf7001`
- `s-5cc65edb6428-q0047` ← `u-calculus-2418a78f2d8ef0f0`
- `s-6cccc78ecc73-q0002` ← `u-calculus-12d63b89c650fe15`
- `s-6cccc78ecc73-q0003` ← `u-calculus-72e77b28d98ae2f6`
- `s-6cccc78ecc73-q0004` ← `u-calculus-183c7eb71ca2cdb0`
- `s-6cccc78ecc73-q0006` ← `u-calculus-79db6310de720b44`
- `s-6cccc78ecc73-q0007` ← `u-calculus-b30c7bbce07dd075`
- `s-6cccc78ecc73-q0008` ← `u-calculus-2d0d043650454224`
- `s-6cccc78ecc73-q0009` ← `u-calculus-123def8e8ee0c79e`
- `s-6cccc78ecc73-q0010` ← `u-calculus-420e795022f2809a`
- `s-6cccc78ecc73-q0011` ← `u-calculus-01acde685a9dc690`
- `s-6cccc78ecc73-q0012` ← `u-calculus-8d2985330f8ddd33`
- `s-6cccc78ecc73-q0013` ← `u-calculus-70715a8374b0acdb`
- `s-6cccc78ecc73-q0014` ← `u-calculus-b82015bca5475403`
- `s-6cccc78ecc73-q0015` ← `u-calculus-34fc9bb882e74f31`
- `s-6cccc78ecc73-q0016` ← `u-calculus-72fbb44f1b92b8c2`
- `s-6cccc78ecc73-q0017` ← `u-calculus-9d9af52b1e9b77a2`、`u-calculus-ae9ab2354c3d6135`
- `s-6cccc78ecc73-q0018` ← `u-calculus-1677f750bee64a7d`
- `s-6cccc78ecc73-q0019` ← `u-calculus-fdbecdfaa83e887f`
- `s-6cccc78ecc73-q0020` ← `u-calculus-ae41ca07eb861c55`
- `s-6dbdf44fd58a-q0001` ← `u-calculus-95991c08a745ef4f`
- `s-6dbdf44fd58a-q0002` ← `u-calculus-29fdb1a56a651776`
- `s-6dbdf44fd58a-q0004` ← `u-calculus-468668c6a0f374fb`
- `s-6dbdf44fd58a-q0005` ← `u-calculus-c0d9e19dc725fed7`
- `s-6dbdf44fd58a-q0006` ← `u-calculus-8bb5fde86f90f102`
- `s-6dbdf44fd58a-q0007` ← `u-calculus-f0100d733f18939f`
- `s-6dbdf44fd58a-q0008` ← `u-calculus-318482a74bb864df`
- `s-6dbdf44fd58a-q0010` ← `u-calculus-b9cf67fd378d19ff`
- `s-6dbdf44fd58a-q0011` ← `u-calculus-18fe3cfb1679cb58`
- `s-6dbdf44fd58a-q0012` ← `u-calculus-0edfc33bc2543367`
- `s-6dbdf44fd58a-q0013` ← `u-calculus-84fde05b219fa1e6`
- `s-6dbdf44fd58a-q0014` ← `u-calculus-a892e7dcc52b441a`
- `s-6dbdf44fd58a-q0015` ← `u-calculus-3f4d66c80045fc8a`
- `s-6dbdf44fd58a-q0017` ← `u-calculus-0079159c9885839d`
- `s-6dbdf44fd58a-q0019` ← `u-calculus-f3ac703e25c4e473`
- `s-6dbdf44fd58a-q0022` ← `u-calculus-9aaa093c69a9ed94`
- `s-6dbdf44fd58a-q0023` ← `u-calculus-085ff2a74a608059`
- `s-7f0c2b8999dd-q0004` ← `u-calculus-70865fa0714acd4a`
- `s-7f0c2b8999dd-q0005` ← `u-calculus-381f8da8aad25c62`
- `s-7f0c2b8999dd-q0011` ← `u-calculus-ee77c314cf1482b9`
- `s-7f0c2b8999dd-q0016` ← `u-calculus-6e0a1969d9e5c56b`
- `s-7f0c2b8999dd-q0017` ← `u-calculus-2da9051a0f2bb802`
- `s-7f0c2b8999dd-q0018` ← `u-calculus-d993c40b3f0f217c`
- `s-7f0c2b8999dd-q0021` ← `u-calculus-b38f122201fa4468`
- `s-7f0c2b8999dd-q0022` ← `u-calculus-7d4fa4eb057db58d`
- `s-7f0c2b8999dd-q0023` ← `u-calculus-9aa9047f07d31118`
- `s-7f0c2b8999dd-q0024` ← `u-calculus-5b2bd80c72393ed3`
- `s-7f0c2b8999dd-q0026` ← `u-calculus-884cc09121e9ff24`
- `s-7f0c2b8999dd-q0028` ← `u-calculus-715cfde3a1a83cb5`
- `s-7f0c2b8999dd-q0029` ← `u-calculus-26758d80da1ede77`
- `s-7f0c2b8999dd-q0030` ← `u-calculus-90a4f05a4e7aee9c`
- `s-7f0c2b8999dd-q0031` ← `u-calculus-c84a25a67cb45a60`
- `s-7f5535efc30a-q0001` ← `u-calculus-30bad11860251630`
- `s-7f5535efc30a-q0003` ← `u-calculus-9093cfcf26cedd4e`
- `s-7f5535efc30a-q0007` ← `u-calculus-0786f9c05962fc12`
- `s-7f5535efc30a-q0009` ← `u-calculus-08071705e68adc63`
- `s-7f5535efc30a-q0011` ← `u-calculus-3b180a81dec3ef45`
- `s-7f5535efc30a-q0012` ← `u-calculus-cd93ed1ddd56b296`
- `s-7f5535efc30a-q0013` ← `u-calculus-369000057d3a7f92`
- `s-7f5535efc30a-q0015` ← `u-calculus-e7f0f7dc65fe9b9f`
- `s-7f5535efc30a-q0019` ← `u-calculus-fef69ce72b265268`
- `s-7f5535efc30a-q0021` ← `u-calculus-efaf62aa738071a5`
- `s-7f5535efc30a-q0022` ← `u-calculus-4f2cbced6a242188`
- `s-84552c1954bb-q0002` ← `u-linear-dc93c01904166cc4`
- `s-84552c1954bb-q0005` ← `u-linear-26ba3945e1c3aa1a`
- `s-84552c1954bb-q0006` ← `u-linear-317d786f9a6c9cbb`
- `s-84552c1954bb-q0008` ← `u-linear-ff1c02999cf278a9`
- `s-84552c1954bb-q0011` ← `u-linear-ef81a32023430026`
- `s-84552c1954bb-q0012` ← `u-linear-684552ab83e8fc8f`
- `s-84552c1954bb-q0013` ← `u-linear-818351fc180fe75d`
- `s-84552c1954bb-q0014` ← `u-linear-a5cd05b089516f4a`
- `s-84552c1954bb-q0015` ← `u-linear-3057b99977129d62`
- `s-84552c1954bb-q0017` ← `u-linear-42e7c1cc3babe3e3`
- `s-84552c1954bb-q0018` ← `u-linear-c35161270e226082`
- `s-84552c1954bb-q0020` ← `u-linear-a7321a1b82c7fd34`
- `s-84552c1954bb-q0022` ← `u-linear-daf0ff845f6410fd`
- `s-84552c1954bb-q0023` ← `u-linear-df8cf522af3bb4e7`
- `s-84552c1954bb-q0024` ← `u-linear-ad9e9b08390d4578`
- `s-84552c1954bb-q0025` ← `u-linear-c0ca6b2bc6308001`
- `s-84552c1954bb-q0026` ← `u-linear-f5b80787130f0399`
- `s-84552c1954bb-q0027` ← `u-linear-15160f2f7f6c57c2`
- `s-84552c1954bb-q0032` ← `u-linear-8f6550076a251c77`
- `s-84552c1954bb-q0033` ← `u-linear-494f3ba37e784927`
- `s-84552c1954bb-q0034` ← `u-linear-7b1893c2d67df67e`
- `s-84552c1954bb-q0037` ← `u-linear-b39ed5b5decea7f2`
- `s-84552c1954bb-q0038` ← `u-linear-9035135ea40c9ad6`
- `s-84552c1954bb-q0039` ← `u-linear-1af75a3c7087b30d`
- `s-84552c1954bb-q0040` ← `u-linear-6463d163ed9aecb9`
- `s-84552c1954bb-q0041` ← `u-linear-c4f02a80056ac4ce`
- `s-84552c1954bb-q0043` ← `u-linear-734d77fc604b3807`
- `s-84552c1954bb-q0044` ← `u-linear-41edfbde2704853f`
- `s-84552c1954bb-q0046` ← `u-linear-507888bc43de7774`
- `s-84552c1954bb-q0049` ← `u-linear-17c62efe1383eef2`
- `s-84552c1954bb-q0050` ← `u-linear-387d2f1fb6b62510`
- `s-84552c1954bb-q0051` ← `u-linear-4feb08acc27e04a1`
- `s-84552c1954bb-q0053` ← `u-linear-519adee300d448ba`
- `s-84aefb2c6fa0-q0003` ← `u-calculus-aeabdba76b27462c`
- `s-84aefb2c6fa0-q0004` ← `u-calculus-bfa42fa2f870dbd0`
- `s-84aefb2c6fa0-q0005` ← `u-calculus-2c5a71f402e25649`
- `s-84aefb2c6fa0-q0006` ← `u-calculus-f07d496c982171f0`
- `s-84aefb2c6fa0-q0008` ← `u-calculus-2a9769fbe9bbf0dd`
- `s-84aefb2c6fa0-q0009` ← `u-calculus-126b76b8e26ff80c`
- `s-84aefb2c6fa0-q0010` ← `u-calculus-bf629ccaaba6572a`
- `s-84aefb2c6fa0-q0011` ← `u-calculus-12b81ec88a724e5e`
- `s-84aefb2c6fa0-q0012` ← `u-calculus-7a13b91f19fe3a33`
- `s-84aefb2c6fa0-q0013` ← `u-calculus-36c06a69c7a5cd64`
- `s-84aefb2c6fa0-q0014` ← `u-calculus-567f153396888a63`
- `s-84aefb2c6fa0-q0016` ← `u-calculus-0df10563e6867262`
- `s-84aefb2c6fa0-q0017` ← `u-calculus-4010dd11084e024c`
- `s-84aefb2c6fa0-q0018` ← `u-calculus-0b84b1f366e40ebb`
- `s-84aefb2c6fa0-q0020` ← `u-calculus-8b5cf4fd7b4ac874`
- `s-84aefb2c6fa0-q0022` ← `u-calculus-346adf6fbffa25f3`
- `s-84aefb2c6fa0-q0023` ← `u-calculus-b40e99a669658995`
- `s-84aefb2c6fa0-q0024` ← `u-calculus-d5aa31597fe8a3e4`
- `s-85dbedd0155c-q0001` ← `u-calculus-69d13f2668fb111e`
- `s-85dbedd0155c-q0002` ← `u-calculus-f9585ae14c511c88`
- `s-85dbedd0155c-q0003` ← `u-calculus-48382fa2d8b35e25`、`u-calculus-7c17d28df37c751a`
- `s-85dbedd0155c-q0004` ← `u-calculus-c3836a90cfda2ba5`
- `s-85dbedd0155c-q0005` ← `u-calculus-1679bc0509b847fc`
- `s-85dbedd0155c-q0006` ← `u-calculus-245290efb6bb50ef`、`u-calculus-6a16a97c81942e7f`
- `s-85dbedd0155c-q0007` ← `u-calculus-5b0df02a0f88a9f6`
- `s-92307195b6c8-q0001` ← `u-calculus-66e40f5fd2ca0e86`
- `s-92307195b6c8-q0002` ← `u-calculus-dab854da28567d45`
- `s-92307195b6c8-q0003` ← `u-calculus-a5d2b2236d867621`
- `s-92307195b6c8-q0004` ← `u-calculus-7c2cbf7dbcf0ed1d`
- `s-92307195b6c8-q0006` ← `u-calculus-5d073192d229c871`
- `s-92307195b6c8-q0007` ← `u-calculus-73ae3476e75f4b01`
- `s-92307195b6c8-q0008` ← `u-calculus-fc4e1aa4e368be2f`
- `s-9ec99f1bbaaa-q0002` ← `u-calculus-f1d85bb2a2f2007f`
- `s-9ec99f1bbaaa-q0006` ← `u-calculus-3d89798218fa8ddb`
- `s-9ec99f1bbaaa-q0007` ← `u-calculus-6e5df5909f90cfea`
- `s-9ec99f1bbaaa-q0008` ← `u-calculus-274d1b8a29cef9b5`
- `s-9ec99f1bbaaa-q0009` ← `u-calculus-c30376f68d0ed284`
- `s-9ec99f1bbaaa-q0011` ← `u-calculus-c47273398d7da936`
- `s-9ec99f1bbaaa-q0012` ← `u-calculus-d4b8c614d9bba647`
- `s-9ec99f1bbaaa-q0014` ← `u-calculus-0bf6bf093f027fba`
- `s-a6e01a165c34-q0006` ← `u-calculus-a4998e54cdfbb09d`
- `s-a6e01a165c34-q0007` ← `u-calculus-ef9f8a5742574095`
- `s-a6e01a165c34-q0010` ← `u-calculus-14fcbf1df9cadef3`
- `s-a6e01a165c34-q0011` ← `u-calculus-972a53919442ba40`
- `s-a6e01a165c34-q0012` ← `u-calculus-5ae3af197a131504`
- `s-a6e01a165c34-q0013` ← `u-calculus-2152c792af981fab`
- `s-a6e01a165c34-q0015` ← `u-calculus-da1c60b04c59313b`
- `s-a6e01a165c34-q0017` ← `u-calculus-82ccb30bb40c6d6a`
- `s-a6e01a165c34-q0018` ← `s-a6e01a165c34-q0026`、`u-calculus-883eec03c2dc61f0`、`u-calculus-dfac418599c6ee08`
- `s-a6e01a165c34-q0020` ← `u-calculus-395808cd57a38955`
- `s-a6e01a165c34-q0021` ← `u-calculus-8ca0fd0e1f22749d`
- `s-a6e01a165c34-q0023` ← `u-calculus-46f6e3ccc06378cd`
- `s-a6e01a165c34-q0024` ← `u-calculus-df320c001c1dbc9d`
- `s-a6e01a165c34-q0025` ← `u-calculus-85e2184b61e2be5e`
- `s-a8e49a9421ff-q0001` ← `s-a8e49a9421ff-q0009`
- `s-a8e49a9421ff-q0002` ← `s-a8e49a9421ff-q0012`
- `s-a8e49a9421ff-q0003` ← `s-a8e49a9421ff-q0008`、`u-calculus-67ac63ff20c3d72b`
- `s-a8e49a9421ff-q0004` ← `s-a8e49a9421ff-q0018`
- `s-a8e49a9421ff-q0005` ← `s-a8e49a9421ff-q0010`、`u-calculus-26d49f33a125a502`、`u-calculus-d2f99760b72e8733`
- `s-a8e49a9421ff-q0006` ← `u-calculus-477b0b8be05c2776`
- `s-a8e49a9421ff-q0007` ← `s-a8e49a9421ff-q0011`
- `s-a8e49a9421ff-q0013` ← `s-a8e49a9421ff-q0015`、`u-calculus-bdc03c89a2cb4123`、`u-calculus-ce33ec14bec0f23a`
- `s-a8e49a9421ff-q0016` ← `s-a8e49a9421ff-q0020`、`u-calculus-5d4c46e810451e44`、`u-calculus-60d1f62afaea1d38`
- `s-a8e49a9421ff-q0019` ← `s-a8e49a9421ff-q0023`、`u-calculus-4ef63092b3ac62b6`
- `s-a8e49a9421ff-q0021` ← `s-a8e49a9421ff-q0022`、`u-calculus-157388cb6ae3e960`、`u-calculus-218b5f4f38e68f9a`
- `s-a8e49a9421ff-q0024` ← `s-a8e49a9421ff-q0031`、`u-calculus-8497e6c569fab026`、`u-calculus-af48eab4b33335df`
- `s-a8e49a9421ff-q0025` ← `s-a8e49a9421ff-q0030`、`u-calculus-02577fc5dcd8f524`、`u-calculus-9a0250371394bbb3`
- `s-a8e49a9421ff-q0026` ← `s-a8e49a9421ff-q0027`、`u-calculus-24fbd8ea93d9b351`、`u-calculus-3e5b9147bf00c7df`
- `s-a8e49a9421ff-q0028` ← `s-a8e49a9421ff-q0029`
- `s-b95f0205c67d-q0001` ← `u-linear-aed6ded3f295a84b`
- `s-b95f0205c67d-q0002` ← `u-linear-b9f9691be8e4fa73`
- `s-b95f0205c67d-q0003` ← `u-linear-c14913a6a051ea41`
- `s-b95f0205c67d-q0004` ← `u-linear-dd6d299b9a84534f`
- `s-b95f0205c67d-q0005` ← `u-linear-f3d32e4bfeede6e7`
- `s-b95f0205c67d-q0006` ← `u-linear-ab4bfdccb42746ac`
- `s-b95f0205c67d-q0007` ← `u-linear-929c3df28bcc5fe5`
- `s-b95f0205c67d-q0009` ← `u-linear-bd80e1cebaedff2d`
- `s-b95f0205c67d-q0010` ← `u-linear-20c5aad0f65fdb7d`
- `s-b95f0205c67d-q0011` ← `u-linear-80e2346e37c6500c`
- `s-b95f0205c67d-q0012` ← `u-linear-c1bf18cd0fbd7725`
- `s-b95f0205c67d-q0013` ← `u-linear-669baa4645a45828`
- `s-b95f0205c67d-q0015` ← `u-linear-6c5c2578b2968b55`
- `s-b95f0205c67d-q0018` ← `u-linear-a2dbde1c78b1e3ff`
- `s-b95f0205c67d-q0019` ← `u-linear-b06f2b44ec25b04f`
- `s-b95f0205c67d-q0020` ← `u-linear-7d6432af4d415b7b`
- `s-b95f0205c67d-q0021` ← `u-linear-1a6d111310b6eacc`
- `s-b95f0205c67d-q0022` ← `u-linear-1344bb15bf101bc6`
- `s-b95f0205c67d-q0023` ← `u-linear-251c4f62c07cfff8`
- `s-b95f0205c67d-q0024` ← `u-linear-5e59ef208fea556c`
- `s-b95f0205c67d-q0025` ← `u-linear-a62f4df70ccd4b9c`
- `s-b95f0205c67d-q0026` ← `u-linear-5b2986991f4526a7`
- `s-b95f0205c67d-q0027` ← `u-linear-2e6fd060e093dd16`、`u-linear-532a2c7e5d7ecd57`
- `s-b95f0205c67d-q0028` ← `u-linear-75b91049f7851a12`
- `s-b95f0205c67d-q0029` ← `u-linear-d504aa3226e85ba3`
- `s-b95f0205c67d-q0030` ← `u-linear-af3ff48736c4017e`
- `s-b95f0205c67d-q0031` ← `u-linear-2051fee4ad7029c9`
- `s-b95f0205c67d-q0032` ← `u-linear-ee4152a9322c98f6`
- `s-b95f0205c67d-q0033` ← `u-linear-52754d961a1dc371`
- `s-b95f0205c67d-q0034` ← `u-linear-efa4681d9848b0ac`
- `s-b95f0205c67d-q0035` ← `u-linear-ebf958c4fcf312fd`
- `s-b95f0205c67d-q0036` ← `u-linear-1d98e8e7a961746a`
- `s-b95f0205c67d-q0037` ← `u-linear-2e5127347be96cc9`
- `s-b95f0205c67d-q0038` ← `u-linear-92d168057e19d145`
- `s-b95f0205c67d-q0039` ← `u-linear-3b8d54cb66fccd2f`
- `s-be1e86f6a61f-q0003` ← `s-be1e86f6a61f-q0006`
- `s-c13981379316-q0001` ← `u-calculus-31d64b0d55f4b024`
- `s-c13981379316-q0002` ← `u-calculus-ece24000af90f6f6`
- `s-c13981379316-q0003` ← `u-calculus-58de7b96e95b32f6`
- `s-c13981379316-q0004` ← `u-calculus-d87d604eb8e797e4`
- `s-c13981379316-q0005` ← `u-calculus-05440dc0abf33282`
- `s-d28f19b9bca8-q0001` ← `u-calculus-cbbce562b8214586`
- `s-d28f19b9bca8-q0003` ← `u-calculus-d40c1b0c74027b6a`
- `s-d28f19b9bca8-q0004` ← `u-calculus-26d32d549766d9c3`
- `s-d28f19b9bca8-q0006` ← `u-calculus-ae557a3f0851e3d8`
- `s-d28f19b9bca8-q0007` ← `u-calculus-b22d0d6c2fe507b2`
- `s-d28f19b9bca8-q0008` ← `u-calculus-001ee68980124a4d`
- `s-d28f19b9bca8-q0009` ← `u-calculus-ff580e2c7a6d01f0`
- `s-d28f19b9bca8-q0010` ← `u-calculus-7f5113df710cc16b`
- `s-d28f19b9bca8-q0011` ← `u-calculus-f8234b26e7640721`
- `s-d28f19b9bca8-q0012` ← `u-calculus-0d55a406167a4bd3`
- `s-d28f19b9bca8-q0013` ← `u-calculus-4a729f2d6848f9b4`
- `s-d28f19b9bca8-q0014` ← `u-calculus-acd365e1647b4e41`
- `s-d28f19b9bca8-q0016` ← `u-calculus-ebd1b010e3e98a58`
- `s-d28f19b9bca8-q0017` ← `u-calculus-bb0b68d54861eade`
- `s-d28f19b9bca8-q0018` ← `u-calculus-ccf142bd15eca4fd`
- `s-db036868f61c-q0001` ← `u-calculus-c1a48afa5135d9e2`
- `s-db036868f61c-q0002` ← `u-calculus-36e7bd5fd18b1abc`
- `s-db036868f61c-q0003` ← `u-calculus-2a7f15ab8d14e588`
- `s-db036868f61c-q0004` ← `u-calculus-6af073ae50c0422a`
- `s-db036868f61c-q0005` ← `u-calculus-e8c6efef703dc1f8`
- `s-db036868f61c-q0006` ← `u-calculus-342c401772ce217a`
- `s-db036868f61c-q0007` ← `u-calculus-deb348aa2bd5631d`
- `s-db036868f61c-q0008` ← `u-calculus-6991f2f307e6457c`
- `s-db036868f61c-q0009` ← `u-calculus-500ac153119dc788`
- `s-db036868f61c-q0010` ← `u-calculus-2b3b7a8da1718800`
- `s-db036868f61c-q0011` ← `u-calculus-0d294fb3f9d12d1a`
- `s-db036868f61c-q0012` ← `u-calculus-be12008f620a7bfb`
- `s-db036868f61c-q0013` ← `u-calculus-e803604c6d626e26`
- `s-db036868f61c-q0014` ← `u-calculus-84c9f180397ad809`
- `s-db036868f61c-q0015` ← `u-calculus-446abb127e70b692`
- `s-db036868f61c-q0016` ← `u-calculus-2fcdb4e44f05be87`
- `s-db036868f61c-q0017` ← `u-calculus-2f4f6618eedd312b`
- `s-eca93681b020-q0001` ← `u-calculus-495ee4b4b06eaadf`
- `s-eca93681b020-q0002` ← `u-calculus-106e12df621aa275`
- `s-eca93681b020-q0003` ← `u-calculus-71452799c13c7a55`
- `s-eca93681b020-q0004` ← `u-calculus-0fda1dca99d72302`
- `s-eca93681b020-q0005` ← `u-calculus-53500f46c992121a`
- `s-eca93681b020-q0006` ← `u-calculus-7890f70de8fb2e7f`
- `s-eca93681b020-q0007` ← `u-calculus-2560edc365a55009`
- `s-eca93681b020-q0008` ← `u-calculus-2483638d8c275a2c`
- `s-eca93681b020-q0009` ← `u-calculus-7de47090f5887fe8`、`u-calculus-aa45e0f0eb6fe9ef`
- `s-eca93681b020-q0010` ← `u-calculus-eccc78c15128a069`
- `s-eca93681b020-q0011` ← `u-calculus-19ab874815c704a9`
- `s-eca93681b020-q0012` ← `u-calculus-7a45bfd5a20403c8`
- `s-eca93681b020-q0013` ← `u-calculus-d236fe8038e7692f`
- `s-eca93681b020-q0014` ← `u-calculus-85f48c3d6e0544bc`
- `s-eca93681b020-q0015` ← `u-calculus-f946cd2e8b311841`
- `s-eca93681b020-q0016` ← `u-calculus-9c89b7c35f510d6c`
- `s-eca93681b020-q0017` ← `u-calculus-ac651130c244418f`
- `s-eca93681b020-q0018` ← `u-calculus-7575b08d80721d31`
- `s-eca93681b020-q0019` ← `u-calculus-f9bbfc3940ff0a4a`
- `s-eca93681b020-q0020` ← `u-calculus-398be57eb59e02a7`
- `s-eca93681b020-q0021` ← `u-calculus-d40e7345dc97ffd5`
- `s-f31bfb7ac1b6-q0001` ← `u-calculus-d80c864ada55112d`
- `s-f31bfb7ac1b6-q0002` ← `u-calculus-655079bd0a5813be`
- `s-f31bfb7ac1b6-q0003` ← `u-calculus-1b0627116e86137a`
- `s-f31bfb7ac1b6-q0004` ← `u-calculus-9b9b8fac4ef031de`
- `s-f31bfb7ac1b6-q0005` ← `u-calculus-1d4c8730f05d5af0`
- `s-f566de7e7dcf-q0001` ← `s-f566de7e7dcf-q0011`、`u-calculus-2066fd1e793e6a01`、`u-calculus-c8a31371000fe747`
- `s-f566de7e7dcf-q0002` ← `s-f566de7e7dcf-q0013`、`u-calculus-497992caebc3369b`、`u-calculus-aa757b2de2260ff2`
- `s-f566de7e7dcf-q0003` ← `s-f566de7e7dcf-q0023`、`u-calculus-fdea727d304d4b0b`
- `s-f566de7e7dcf-q0004` ← `s-f566de7e7dcf-q0005`
- `s-f566de7e7dcf-q0006` ← `s-f566de7e7dcf-q0010`、`u-calculus-366c4b1426b76cd1`、`u-calculus-d40855e3bfd61f4a`
- `s-f566de7e7dcf-q0007` ← `u-calculus-8711febec4eb5c79`
- `s-f566de7e7dcf-q0008` ← `s-f566de7e7dcf-q0018`
- `s-f566de7e7dcf-q0009` ← `s-f566de7e7dcf-q0014`
- `s-f566de7e7dcf-q0012` ← `s-f566de7e7dcf-q0028`
- `s-f566de7e7dcf-q0015` ← `s-f566de7e7dcf-q0016`
- `s-f566de7e7dcf-q0019` ← `s-f566de7e7dcf-q0020`、`u-calculus-15ddc5a7f1bf1707`、`u-calculus-2c4ee56cb8b5f8be`、`u-calculus-e770b05a79327754`
- `s-f566de7e7dcf-q0021` ← `u-calculus-909a88290e68f8f9`
- `s-f566de7e7dcf-q0022` ← `s-f566de7e7dcf-q0027`、`u-calculus-6e844ec8b8599949`
- `s-f566de7e7dcf-q0024` ← `s-f566de7e7dcf-q0025`
- `s-f566de7e7dcf-q0027` ← `u-calculus-38c73cb8304060e0`

另有 3 条记录虽写在“重复”类目下，实际是选项重复问题，已计入第二节：
- `u-calculus-5b0df02a0f88a9f6`（批次07）：选项A与C均为-2x+1，单选题选项重复
- `u-calculus-085ff2a74a608059`（批次07）：选项B与C均为(1/2)e^{x²}+C，选项重复
- `u-calculus-9aaa093c69a9ed94`（批次07）：选项B与C均为(2x+3)^6/12+C，选项重复

---

公式图片批量转 LaTeX 的任务已取消；上文中的 LaTeX 转写仅作为核对题面时的参考，不构成待办事项。
