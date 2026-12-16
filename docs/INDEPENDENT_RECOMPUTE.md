# 47 题符号候选独立复算报告

本报告对符号筛查标记为 `matches-draft-answer` 的 47 题做**独立数值/解析复算**，复核筛查结论是否可信。计算不读取筛查的 `result` 或 `matchingOptions`，只从题干表达式独立求值并独立匹配选项，最后才与筛查参考答案对照。

> 这是复核队列，不改题库答案、评分资格、原题或原图。任何答案改动仍须人工确认后经 `question_reviews.py` 写入。

候选来自历史筛查 `pdf-8b725f83ff6497f2`，在题库 `pdf-210ba6a0e9f763a0` 上复算。构建时使用 `data/recompute-candidates.json` 校验题干、选项摘要和参考字母。此结果不自动变更全站的编辑核对状态。

## 结论

- 独立复算一致（agree）：**47** 题
- 独立复算分歧（disagree）：**0** 题
- 需人工复核（含图题无法数值匹配）：**0** 题

未发现筛查参考答案与独立复算冲突。

## 方法

1. 每题从题干 LaTeX 表达式独立写一个数值函数，用数值极限或中点积分求值。
2. 只在所有选项都能求值、且仅有一项落入容差时匹配答案。图片选项须有与原图版本一致的视觉核对记录。
3. 少数收敛缓慢或含 `\ln` 组合的题，另用解析推导交叉验证。
4. 筛查的 `referenceAnswer` 仅在第 4 步用于对照，不参与计算。

## 图片题核对

第 3.2.3 节补充第 4 题（`u-calculus-3d6fc969c3dc8132`）的四个选项依次为 $2$、$1/3$、$1/2$、$1$。
令 $t=1/x$，则 $x-x^2\ln(1+1/x)=(t-\ln(1+t))/t^2$。由 $\ln(1+t)=t-t^2/2+o(t^2)$ 得极限为 $1/2$，对应 C。

## 需人工复核

无。

## 逐题结论

| 题目 ID | 独立值 | 独立答案 | 筛查答案 | 方法 | 结论 |
| --- | ---: | :---: | :---: | --- | --- |
| `s-5f440bae2af9-q0004` | 5 | D | D | converged | 一致 |
| `s-5f440bae2af9-q0006` | 3 | A | A | converged | 一致 |
| `s-5ab605e621bb-q0003` | +inf | B | B | diverges | 一致 |
| `s-3b18eecdd531-q0002` | 1.99686 | A | A | weak-signal | 一致 |
| `s-3b18eecdd531-q0005` | 0.666666 | A | A | converged | 一致 |
| `s-3b18eecdd531-q0009` | 0.750001 | B | B | converged | 一致 |
| `s-3b18eecdd531-q0011` | -0.499988 | C | C | weak-signal | 一致 |
| `s-3b18eecdd531-q0013` | 1.99999 | D | D | converged | 一致 |
| `s-3b18eecdd531-q0018` | -inf | C | C | analytic | 一致 |
| `s-3b18eecdd531-q0019` | 1.49998e-05 | C | C | weak-signal | 一致 |
| `s-3b18eecdd531-q0021` | -2.3333 | A | A | weak-signal | 一致 |
| `s-3b18eecdd531-q0023` | 3323.48 | B | B | weak-signal | 一致 |
| `s-3b18eecdd531-q0024` | +inf | C | C | diverges | 一致 |
| `s-3b18eecdd531-q0030` | 1 | C | C | analytic | 一致 |
| `s-3b18eecdd531-q0034` | 1.5001 | C | C | weak-signal | 一致 |
| `s-3b18eecdd531-q0039` | 0.666667 | C | C | converged | 一致 |
| `s-3b18eecdd531-q0050` | 1.00001 | B | B | converged | 一致 |
| `s-eca93681b020-q0003` | 5 | B | B | converged | 一致 |
| `s-eca93681b020-q0008` | 3 | A | A | converged | 一致 |
| `s-eca93681b020-q0015` | 1 | B | B | converged | 一致 |
| `s-f3c2285366b2-q0014` | 5 | C | C | converged | 一致 |
| `s-cb71d4d9fbf8-q0021` | 0.125 | B | B | analytic | 一致 |
| `s-cb71d4d9fbf8-q0029` | 1.66667 | D | D | converged | 一致 |
| `s-d59696bc112d-q0014` | 0.249999 | C | C | converged | 一致 |
| `s-f76bc88ff42f-q0009` | 0.999999 | D | D | converged | 一致 |
| `s-529620d19b3b-q0002` | 0.166667 | B | B | converged | 一致 |
| `s-529620d19b3b-q0017` | 0.166665 | A | A | converged | 一致 |
| `s-529620d19b3b-q0020` | 0.5 | D | D | converged | 一致 |
| `s-839e31ffc4ae-q0001` | 0.999885 | A | A | weak-signal | 一致 |
| `s-839e31ffc4ae-q0002` | 1 | C | C | analytic | 一致 |
| `s-839e31ffc4ae-q0006` | 1.00002 | A | A | weak-signal | 一致 |
| `s-839e31ffc4ae-q0007` | -0.000115129 | D | D | weak-signal | 一致 |
| `s-839e31ffc4ae-q0011` | -1 | D | D | converged | 一致 |
| `s-d78d50219c82-q0004` | 0.999885 | B | B | weak-signal | 一致 |
| `s-28375703e59c-q0037` | 0 | C | C | integral-limit | 一致 |
| `s-35914e93a3d7-q0027` | 0.166667 | D | D | quadrature | 一致 |
| `s-35914e93a3d7-q0037` | 1.18907 | A | A | quadrature | 一致 |
| `s-7f5535efc30a-q0001` | 0.859259 | D | D | quadrature | 一致 |
| `s-7f5535efc30a-q0005` | 0.140186 | C | C | quadrature | 一致 |
| `s-7f5535efc30a-q0009` | 0.133333 | D | D | quadrature | 一致 |
| `s-7f5535efc30a-q0010` | 1.1576 | C | C | quadrature | 一致 |
| `s-7f5535efc30a-q0015` | 28.5333 | D | D | quadrature | 一致 |
| `s-7f5535efc30a-q0018` | 0.109814 | C | C | quadrature | 一致 |
| `s-7f5535efc30a-q0022` | 4.58779 | C | C | quadrature | 一致 |
| `s-a6e01a165c34-q0008` | -0.274653 | C | C | quadrature | 一致 |
| `s-a6e01a165c34-q0016` | 1.25 | B | B | quadrature | 一致 |
| `u-calculus-3d6fc969c3dc8132` | 0.499997 | C | C | converged | 一致 |
