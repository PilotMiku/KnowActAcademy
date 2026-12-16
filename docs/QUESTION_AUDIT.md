# 题库逐题扫描报告

审计记录更新于 2026-11-21。题库版本 `pdf-210ba6a0e9f763a0`。

已扫描全部 **8,425 道题**，逐题结果保存在 `data/question-audit.json`。

**全量扫描不等于全部数学答案已经独立证明正确。** 历史参考字母匹配、公式可渲染、未触发规则，均不能作为数学正确性的证明。尚未独立复算的题目在逐题记录中明确标为 `not-independently-recomputed`。

> 本轮符号筛查快照版本滞后，已跳过符号结果匹配；相关题目保留 `not-independently-recomputed`。站点证据索引由 `scripts/question_evidence.py` 按当前题库、编辑核对与补充解析独立生成，统计口径以 8,177 题未独立复算为准。

| 检查 / 处理 | 数量 |
| --- | ---: |
| 逐条扫描的题号 | 8425 |
| 与原记录的主来源参考字母一致 | 8424 |
| 人工复算后更正评分答案 | 1 |
| 恢复缺失区间 / 所求内容的题干（含最初的 3.5 第 23 题） | 8 |
| 按当前选项重新推导并纠正解析字母 | 20 |
| 补写简略解析或替换解析中的公式错误信息 | 80 |
| 本轮新确认有评分问题，改为仅供查阅 | 30 |
| 全站仅供查阅（含此前已标记） | 45 |
| 当前可评分 | 8380 |
| 已逐项查看原图的重复选项候选 | 87 |
| 源文字对照后仍待处理的题干中文遗漏预警 | 0 |

原题号、所有题目记录、原参考字母、原件链接及来源摘要均保留。新确认有问题的题退出考试、备考和掌握度统计；题后写明计算结果和停用原因。没有凭自动规则修改答案。

## 新确认的评分问题

| 题目 | 原参考 | 问题 |
| --- | --- | --- |
| 4.2.1 定积分的概念 · 补充第 23 题（`u-calculus-076601839f3b4be5`） | B | 没有正确选项 |
| 10.5.1  y”=f(x)型 · 补充第 12 题（`u-calculus-a43245867d0f68fe`） | D | 参考答案与现存题干不符 |
| 10.6.2 二阶常系数齐次线性微分方程 · 补充第 10 题（`u-calculus-387c017398d761cf`） | C | 两个相同的正确选项 |
| 10.6.2 二阶常系数齐次线性微分方程 · 补充第 41 题（`u-calculus-f6bf6a9019e65ba6`） | B | 没有正确选项 |
| 10.6.2 二阶常系数齐次线性微分方程 · 补充第 51 题（`u-calculus-ba5ac59c37862738`） | A | 两个相同的正确选项 |
| 10.6.2 二阶常系数齐次线性微分方程 · 补充第 53 题（`u-calculus-685e1fcc2f709f01`） | B | 两个相同的正确选项 |
| 10.6.3 二阶常系数线性非齐次微分方程 · 补充第 19 题（`u-calculus-7be7d2e5a0499546`） | C | 两个相同的正确选项 |
| 8.2.2 三重积分在直角坐标系下的计算 · 补充第 15 题（`u-calculus-f6e3fed8ed718b3a`） | C | 两个相同的正确选项 |
| 8.2.2 三重积分在直角坐标系下的计算 · 补充第 24 题（`u-calculus-86a89b8aa0c46593`） | A | 没有正确选项 |
| 8.2.3 利用柱面坐标计算三重积分 · 补充第 11 题（`u-calculus-016dd25a7679a467`） | D | 两个相同的正确选项 |
| 8.2.3 利用柱面坐标计算三重积分 · 补充第 25 题（`u-calculus-e90498d275d7bce8`） | D | 参考选项与另一个选项重复，边界条件仍须核实 |
| 9.2.2 第一类曲面积分的计算 · 补充第 12 题（`u-calculus-41b4f55a8916b6e7`） | B | 两个相同的正确选项 |
| 9.3.2 第二类曲线的计算 · 补充第 27 题（`u-calculus-37b44a80b8a0cdc3`） | D | 两个相同的正确选项 |
| 10.6.2 二阶常系数齐次线性微分方程 · 补充第 13 题（`u-calculus-e8566906ec7c7f85`） | B | 没有正确选项 |
| 4.1.1 原函数与不定积分的概念 · 补充第 8 题（`u-calculus-5b0df02a0f88a9f6`） | C | 两个相同的正确选项 |
| 4.1.2 第一类换元法（凑微分） · 补充第 3 题（`u-calculus-085ff2a74a608059`） | B | 两个相同的正确选项 |
| 4.1.2 第一类换元法（凑微分） · 补充第 10 题（`u-calculus-9aaa093c69a9ed94`） | B | 两个相同的正确选项 |
| 3.4.1 函数的单调性 · 补充第 18 题（`u-calculus-330c4845cd3ffaa5`） | A | 多个正确选项 |
| 3.6.1函数曲线的凹凸性 · 补充第 3 题（`u-calculus-641a207ea997f60e`） | B | 多个正确选项 |
| 1.1 函数 · 第 16 题（`s-6b82188494c1-q0016`） | D | 多个正确选项 |
| 4.2.1 定积分的概念 · 第 23 题（`s-3ccdff3355c4-q0023`） | D | 多个正确选项 |
| 矩阵及其运算、分块矩阵 · 第 21 题（`s-8df004948022-q0021`） | B | inconsistent-premise |
| 矩阵及其运算、分块矩阵 · 第 91 题（`s-8df004948022-q0091`） | A | 参考答案与现存题干不符 |
| 矩阵及其运算、分块矩阵 · 补充第 56 题（`u-linear-6d0f28073a6df01e`） | A | 参考答案与现存题干不符 |
| 1.9 函数间断点及其判断 · 补充第 2 题（`u-calculus-552b2ca604e3de3b`） | C | 多个正确选项 |
| 1.9 函数间断点及其判断 · 补充第 3 题（`u-calculus-7a465b46861ebd46`） | D | missing-hypothesis |
| 8.2.1 三重积分的概念及性质 · 补充第 48 题（`u-calculus-c70ea16f37e1ab9e`） | A | 参考答案与现存题干不符 |
| 8.2.1 三重积分的概念及性质 · 补充第 59 题（`u-calculus-19f4abbf711c98d1`） | A | unclear-source-notation |
| 1.4 极限的运算法则 · 第 51 题（`s-3b18eecdd531-q0051`） | C | damaged-source-formula |
| 5.1.1 常数项系数的概念 · 第 29 题（`s-447e052c5a79-q0029`） | A | damaged-source-formula |

## 独立数学证据的覆盖

| 证据状态 | 题量 |
| --- | ---: |
| `independently-reviewed-derivation` | 146 |
| `not-independently-recomputed` | 8177 |
| `confirmed-source-defect` | 30 |
| `previous-authored-derivation` | 57 |
| `prior-review-only` | 15 |

其中 `symbolic-result-matches-draft` 只表示受限符号计算与文字候选一致，仍可能需要核对原图。`previous-authored-derivation` 指此前保存的补充推导，和本轮重新求解分开统计。

默认执行 `python3 scripts/audit_questions.py` 从已提交的 `data/question-audit-evidence.json` 重建审计。更新题库后，使用本地转写资料运行 `python3 scripts/audit_questions.py --refresh-evidence` 更新证据。符号筛查需本地 SymPy 和 ANTLR4 环境，运行 `experiments/pdf-documents/audit_math.py`；若筛查快照尚未更新到当前题库版本，可先使用 `python3 scripts/audit_questions.py --skip-stale-symbolic` 生成不含符号匹配的审计快照。来源文字比对使用本机保留的原图分割与转写证据。普通静态构建只校验已发布的编辑记录，无需 OCR 环境。

人工核对与更正依据保存在 `data/question-reviews.json`。`scripts/question_reviews.py` 将更正写入正式题库，网站构建检查两者一致；Markdown 导出和 OCR 重建也使用同一份编辑记录。
