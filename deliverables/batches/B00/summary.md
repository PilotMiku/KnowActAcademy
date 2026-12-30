# B00 校准批汇总

仅供校准，未写入站点。按原始题号统计，合并后的题号见[全库清单](../../review/README.md)。
仅汇总 manifest.json 的 completedUnits。运行 `python3 scripts/b00_prepare_unit.py unit01` 可按单元提取原图。

- 已汇总 6 / 12 个单元，共 60 / 120 题。
- 30 道含图题，共 158 张图。
- 答案一致 59 题，存在分歧 1 题。
- 评级维持 22 题，建议调整 38 题。

| 单元 | 题数 | 含图题 | 图片 | PASS | MISMATCH | 维持 | 调整 |
|---|---:|---:|---:|---:|---:|---:|---:|
| unit01 | 10 | 5 | 6 | 10 | 0 | 4 | 6 |
| unit02 | 10 | 5 | 12 | 10 | 0 | 2 | 8 |
| unit03 | 10 | 5 | 14 | 9 | 1 | 4 | 6 |
| unit06 | 10 | 6 | 58 | 10 | 0 | 4 | 6 |
| unit07 | 10 | 5 | 36 | 10 | 0 | 6 | 4 |
| unit09 | 10 | 4 | 32 | 10 | 0 | 2 | 8 |

## 答案分歧

- `s-8df004948022-q0091` 原 A → 复算 D。(1) 行列式乘性、(2) 转置逐块、(4) 正整数次幂逐块均无条件成立；(3) \(A^{-1}=\mathrm{diag}(A_1^{-1},A_2^{-1},A_3^{-1})\) 需 \(A_1,A_2,A_3\) 均可逆，题干未假设，例如 \(A_1=O\) 时 \(A\) 不可逆，故 (3) 不能算无条件成立的结论。无条件成立 3 个，选 D。题干所附解析也按 D 写；原答案 A 隐含假设了 \(A\) 可逆。

## 需检查的图片

- `u-linear-5fe1d3778c395863` `u-linear-5fe1d3778c395863__d778872534b784d83625efad.webp`（medium） 待对照原图
- `u-linear-5fe1d3778c395863` `u-linear-5fe1d3778c395863__1381be2a6e4ac89668a6167c.webp`（medium） 待对照原图
- `s-95526ab77b54-q0072` `s-95526ab77b54-q0072__c8cf06ec1b9e9a0af5218f14.webp`（medium） 待对照原图
- `s-cb71d4d9fbf8-q0014` `s-cb71d4d9fbf8-q0014__f549f8bdf1e87e241b9f30cd.webp`（medium） 待对照原图
- `s-0d086626c4b8-q0049` `s-0d086626c4b8-q0049__9905afa0a47ee9092453289e.webp`（medium） 待对照原图
- `u-linear-9035135ea40c9ad6` `u-linear-9035135ea40c9ad6__0542da3a2699ddd009972140.webp`（high） 该图紧接在“A, B”之后，内容为 B，与前一图已含的 B 重复，疑为原题切图重叠；题干按“A, B”转写。
- `u-linear-a7dbc513797e3f03` `u-linear-a7dbc513797e3f03__6acb13ef377882708d36305d.webp`（low） 原图左侧未见开头的绝对值竖线，仅见 “3A-(A*)* |= ( )” 中形似 “/” 的竖线；按题干与上下文应为 |3A-(A*)*|=( )，开头竖线疑似被裁切，故标 low。
- `u-calculus-b56548b2ac62a5c2` `u-calculus-b56548b2ac62a5c2__82be7c603222512fcaa24335.webp`（high） 图片左端被截断，可见部分从 a^3\int 开始，缺少左侧系数 16。
- `u-calculus-bb48fc72e54917a6` `u-calculus-bb48fc72e54917a6__fcfaab78c3047ebcea6e8bb3.webp`（medium） 图中 x 位置偏高（形似 \log_3^{x}），结合选项与解析（y'=1/(x ln 3)）判定为 \log_3 x。
