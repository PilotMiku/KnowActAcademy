# cal-05-004 校对与合并记录

> **入库更新**　请以[本地入库记录](../release/summary.md)为准。本批 10 题均已通过最终核验并入库，见[50 题校订本](../release/series.html)。下文保留冻结版本的核对过程。

冻结版本「pdf-0d8d35058b36c009」，由 Codex 无穷级数校对组第 4 组负责。范围为 5.1.2「收敛级数的基本性质」第 1–10 题。先写独立解、四项判断和初拟星级，再对照 PDF、补充卷和网站记录。盲解文件的 SHA-256 为「c5221b6409588e0d0bbc169ae066860d9da2e57c573bb4392168fa3b778845f7」。

[转写](transcription.jsonl)、[复算](verification.jsonl)、[评级](ratings.jsonl)各 10 条，核对解析图 2 张、选项 40 个。10 题与参考一致。复评维持 2 题，调高 0 题，调低 8 题。复评后共 1 星 1 题、2 星 3 题、3 星 5 题、4 星 1 题。无待裁定项。

## 题号与原件

| PDF 题号 | 页 | 补充题号 | 补充序号 | PDF 原答、补充绿标与复算 | 网站星 → 复评星 | 图数 |
|---|---:|---|---:|:---:|:---:|---:|
| `s-5c90c116e2c1-q0001` | 1 | `u-calculus-7f9e90db41c5081f` | [2](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L94) | C | 4 → 3 | 0 |
| `s-5c90c116e2c1-q0002` | 1 | `u-calculus-6d49594e1d784877` | [5](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L202) | A | 4 → 3 | 0 |
| `s-5c90c116e2c1-q0003` | 2 | `u-calculus-db14eb6d46091aae` | [6](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L238) | C | 3 → 3 | 1 |
| `s-5c90c116e2c1-q0004` | 2 | `u-calculus-914af1585619ea23` | [8](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L310) | B | 4 → 1 | 0 |
| `s-5c90c116e2c1-q0005` | 2 | `u-calculus-956b55430fa1d35f` | [11](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L418) | B | 4 → 2 | 0 |
| `s-5c90c116e2c1-q0006` | 3 | `u-calculus-2c0fdf2ba00ac4bc` | [12](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L454) | D | 4 → 2 | 0 |
| `s-5c90c116e2c1-q0007` | 3 | `u-calculus-3728a65dacb6d46b` | [16](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L598) | D | 4 → 3 | 0 |
| `s-5c90c116e2c1-q0008` | 3 | `u-calculus-272ec122ad4b6cf6` | [19](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L706) | D | 4 → 2 | 0 |
| `s-5c90c116e2c1-q0009` | 4 | `u-calculus-fa78046f13e0a745` | [20](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L742) | C | 4 → 3 | 0 |
| `s-5c90c116e2c1-q0010` | 4 | `u-calculus-34830c4b3d62bc11` | [21](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html#L778) | A | 4 → 4 | 1 |

[原卷第 1–4 页](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E7%AD%89%E6%95%B0%E5%AD%A6/%E7%AC%AC%E4%BA%94%E7%AB%A0/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8.pdf#page=1)，文件为「question-bank/高等数学/第五章/5.1.2 收敛级数的基本性质.pdf」，SHA-256 为「de33ec000ecc57474030f8fa0a3bc6b2e63b535b0abef018627ae68c5fa544ea」。

[NEU 小站补充卷](https://github.com/PilotMiku/KnowActAcademy/blob/276c33298d98f896b31daf7d73607977bffd666a/question-bank/%E9%AB%98%E6%95%B0%E8%A1%A5%E5%85%85%EF%BC%88neu%E5%B0%8F%E7%AB%99%E7%89%88/5.1.2%20%E6%94%B6%E6%95%9B%E7%BA%A7%E6%95%B0%E7%9A%84%E5%9F%BA%E6%9C%AC%E6%80%A7%E8%B4%A8%2830%E9%A2%98%29.html)，文件为「question-bank/高数补充（neu小站版/5.1.2 收敛级数的基本性质(30题).html」，SHA-256 为「b86112b9fbe490ce930277947c36b66be7a1a0b7cde17e6045ef306fd941fb16」。

两份原件均已核对文件摘要。逐一对照补充卷对应的 10 张题干图、40 张选项图和 10 张解析图。每组补充 A–D 对应原卷 ABCD，参考答案绿色标记与 PDF 的标签、粗圈一致。合并后保留 PDF 题号。补充卷图片按原始 HTML 行号追溯，表内图数仅计冻结版 PDF 题目的独立图片。

## 复核与修订

- 第 3 题核实复分式内两个阶乘均整体平方。第 10 题核实复分式的分子包含 \(1/n\)，分母只有 \((-1)^n/\sqrt n\)。两张图均为完整公式。原图、发布分片字节和渲染结果已对照。
- 第 4 题直接检验通项，避免原解未区分 \(k\) 的正负。第 6、10 题将“即不”校为“既不”。第 8、9 题原解将级数与其通项直接写成相等，校稿分别写明通项与部分和。
- 第 4、5、6、8 题降幅至少两星，第二位校对者复核确认。第 4 题用必要条件直接判断，第 5 题用两个标准极限，第 6、8 题用简短反例区分必然与可能。
- 另比对高数 PDF 的近似题干和选项。第 6 题考查 \(\sum a_n\)，5.3.2 第 38 题考查 \(\sum a_n/n\)。第 7 题与 5.3.1 第 6 题的差分下标不同，后者应另核首项。第 10 题与 5.3.2 第 20 题选项集合不同。这些题分别保留。

## 验收

三份 JSONL 均按冻结清单的同一顺序排列，无重复题号或异常控制字符。KaTeX 严格解析通过 160 处，含图中公式和校对说明。Chromium 在 320、375、768、1280 像素宽度下均显示 158 处预览公式，无渲染错误、页面横向溢出或内容截断。另用精确分数核对第 3 题相邻项比值和第 7 题差分求和，取前 1–100 项。

冻结版原题、对应补充题和校稿分别通过 40 次选项判分测试。主流程入库后，按合成题库复查 10 个保留题号与 10 条旧题映射，网站星级均取自批次复评，10 题均已登记核实。再测 40 个选项，仅复算的正确项得分。此处记录本地入库结果。

下一题为 cal-05-005 的 s-5c90c116e2c1-q0011。
