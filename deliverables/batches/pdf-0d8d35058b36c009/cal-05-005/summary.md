# cal-05-005 校对与合并记录

> **入库更新**　请以[本地入库记录](../release/summary.md)为准。本批 10 题均已通过最终核验并入库，见[50 题校订本](../release/series.html)。下文保留冻结版本的核对过程。

冻结版本「pdf-0d8d35058b36c009」，由 Codex 无穷级数校对组第 5 组负责。范围为 5.1.2「收敛级数的基本性质」第 11–20 题。先写独立解、四项判断和初拟星级，再对照 PDF、补充卷和网站记录。盲解文件的 SHA-256 为「f8fbdf185a1682aab2ad68a8a1465c19279d41383ba6067ae34163bb9bc36aaa」。

[转写](transcription.jsonl)、[复算](verification.jsonl)、[评级](ratings.jsonl)各 10 条，核对解析图 4 张、选项 40 个。9 题直接通过，第 16 题经复核修订下限后通过。复评维持 1 题，调高 2 题，调低 7 题。复评后共 2 星 4 题、3 星 5 题、4 星 1 题。无待裁定项。

## 题号与原件

| PDF 题号 | 页 | 补充题号 | 补充序号 | PDF 原答、补充绿标与复算 | 网站星 → 复评星 | 图数 |
|---|---:|---|---:|:---:|:---:|---:|
| `s-5c90c116e2c1-q0011` | 4 | `u-calculus-b4b38b3e06230354` | [24](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L886) | C | 1 → 2 | 0 |
| `s-5c90c116e2c1-q0012` | 5 | `u-calculus-74a65c0a4228265d` | [27](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L994) | A | 3 → 2 | 0 |
| `s-5c90c116e2c1-q0013` | 5 | `u-calculus-a9aa8e33b71e5d6e` | [1](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L58) | D | 4 → 2 | 0 |
| `s-5c90c116e2c1-q0014` | 5 | `u-calculus-fc975a8c30e16d9a` | [3](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L130) | B | 4 → 2 | 0 |
| `s-5c90c116e2c1-q0015` | 6 | `u-calculus-46b21d3c49e34a64` | [4](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L166) | B | 3 → 4 | 0 |
| `s-5c90c116e2c1-q0016` | 6 | `u-calculus-b6f85f6aa6ac1192` | [17](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L634) | B | 4 → 3 | 0 |
| `s-5c90c116e2c1-q0017` | 7 | `u-calculus-44d758924bd4ad4d` | [10](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L382) | A | 4 → 3 | 0 |
| `s-5c90c116e2c1-q0018` | 7 | `u-calculus-def11cd35b3f53c3` | [13](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L490) | C | 4 → 3 | 1 |
| `s-5c90c116e2c1-q0019` | 8 | `u-calculus-20d7051929667159` | [18](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L670) | B | 3 → 3 | 3 |
| `s-5c90c116e2c1-q0020` | 8 | `u-calculus-2e650a3a28795d51` | [7](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L274) | C | 4 → 3 | 0 |

[原卷第 4–8 页](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E7%AD%89%E6%95%B0%E5%AD%A6/%E7%AC%AC%E4%BA%94%E7%AB%A0/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8.pdf#page=4)，文件为「question-bank/高等数学/第五章/5.1.2 收敛级数的基本性质.pdf」，SHA-256 为「de33ec000ecc57474030f8fa0a3bc6b2e63b535b0abef018627ae68c5fa544ea」。

[NEU 小站补充卷](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html)，文件为「question-bank/高数补充（neu小站版/5.1.2 收敛级数的基本性质(30题).html」，SHA-256 为「b86112b9fbe490ce930277947c36b66be7a1a0b7cde17e6045ef306fd941fb16」。

两份原件均已核对文件摘要。逐一对照补充卷对应的 10 张题干图、40 张选项图和 10 张解析图。每组补充 A–D 对应原卷 ABCD，参考答案绿色标记与 PDF 的标签、粗圈一致。合并后保留 PDF 题号。补充卷图片按原始 HTML 行号追溯，表内图数仅计冻结版 PDF 题目的独立图片。

## 复核与修订

- 第 12 题的求和指标是 \(n\)。依原解析明确 \(a\) 为实数、\(k\) 为固定非零整数，D 的“即不”改为“既不”。5.3.1 第 13 题用的是 \((-1)^n/k\)，与本题的 \((-1)^k/k\) 不同，分别保留。
- 第 13 题对应的补充第 1 题解析在常数倍公式右端漏写 \(k\)。校稿补全，并给出分母均非零的商级数反例。第 13、14 题运用线性性质和收敛必要条件即可，第二位校对者复核确认均由 4 星调至 2 星。
- 第 15 题补证正参数时偶数下标的部分和有正下界，非正参数时相邻部分和之差的绝对值不趋零。两种情形均不满足外层级数收敛的必要条件。
- 第 16 题的原卷第 6 页与补充第 17 题都把（3）写为从 \(n=1\) 起算，此时分母为零。盲稿先标为 BLOCKED。两位校对者核实后将下限校为 \(2\)。修订后（1）、（3）发散，唯一答案为 B。校稿的 PASS 仅适用于修订后题面。原题与初核结论保留在复算记录中。
- 第 18 题的补充第 13 题解析把错误项写成 A。实际两份题面中 A 为常数倍，C 为逐项乘积。用条件收敛级数构造反例可排除乘积必收敛，按 C 判分。原图中末式分母为 \(\sqrt[6]{n^5}\)。第 19 题三张原图依次为通项定义、比值计算及最终极限，已与发布分片字节和渲染结果对照。

## 验收

三份 JSONL 均按冻结清单的同一顺序排列，无重复题号或异常控制字符。KaTeX 严格解析通过 194 处，含图中公式和校对说明。Chromium 在 320、375、768、1280 像素宽度下均显示 179 处预览公式，无渲染错误、页面横向溢出或内容截断。另用精确分数抽查第 15、19、20 题的分组下界、相邻项比值与几何级数部分和，取 1–100 个下标。

冻结版原题、对应补充题和校稿分别通过 40 次选项判分测试。主流程入库后，按合成题库复查 10 个保留题号与 10 条旧题映射，网站星级均取自批次复评，10 题均已登记核实。再测 40 个选项，仅复算的正确项得分。此处记录本地入库结果。

下一题为 cal-05-006 的 s-5c90c116e2c1-q0021。
