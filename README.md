<div align="center">

<img src="dist/assets/brand/icon-light.png" width="80" alt="知行学习图标">

# 知行学习

**简体中文** · [English](README.en.md)

**行是知之始，知是行之成。**

章节练习 · 智能备考 · 间隔复习 · 学习资料

[进入网站](https://pilotmiku.github.io/KnowActAcademy/)

</div>

知行学习提供高等数学、线性代数、英语四六级练习和课程资料。打开网页即可开始，学习记录自动保存在当前浏览器。项目受 neumath 启发，题库主要来自 neu 小站版。

## 快速入口

| 学习内容 | 可以做什么 |
| --- | --- |
| [题库练习](https://pilotmiku.github.io/KnowActAcademy/#/practice) | 按科目、小节、题型或难度筛选，覆盖高数与线代 17 章、182 个小节 |
| [线代随机填空](https://pilotmiku.github.io/KnowActAcademy/#/linear-practice) | 从 7 章、70 种题型中随机生成题目，逐空判分，查看解题过程 |
| [历年期末真题](https://pilotmiku.github.io/KnowActAcademy/#/final-exams) | 按学年、科目查找东北大学 40 套真题，对照公式转写、原卷扫描和参考答案 |
| [备考模式](https://pilotmiku.github.io/KnowActAcademy/#/prepare) | 选定章节，测评薄弱项，按掌握情况安排训练 |
| [复习日历](https://pilotmiku.github.io/KnowActAcademy/#/calendar) | 根据考试日期和每天可用时间安排新题、错题和间隔复习 |
| [英语四六级](https://pilotmiku.github.io/KnowActAcademy/#/cet) | 阅读历年真题、练听力、查阅学习笔记 |
| [学习资料](https://pilotmiku.github.io/KnowActAcademy/#/knowledge) | 检索小节知识卡、公式和例题，接续阅读习概、编程等课程资料 |
| [GPA 计算器](https://pilotmiku.github.io/KnowActAcademy/#/gpa) | 输入成绩和学分，计算加权平均绩点 |

固定题库共 **8,425 条记录**，其中 **8,380 条可评分**。线代随机生成题和历年期末试卷单独统计。部分题目转写仍待校对。[查看分章题量与统计口径](docs/QUESTION_COUNTS.md)

![知行学习网站预览](docs/images/preview.png)

## 线代填空怎么练

1. 在「题库练习」打开「线代随机练习」，选择一章或全部章节。点击「随机出题」，所选范围内每种题型各生成一道。
2. 按题面编号逐空填写，每空一个数。支持整数、分数（如 `-3/2`）和小数（如 `0.25`）。
3. 点击「提交答案」查看逐空判分，或直接点「查看答案和解析」。点击「重新出题」会替换本组题目。

第三章的极大线性无关组题，建议按题面顺序交替填写系数和下标。例如 `α₄ = 2α₁ − α₃` 对应的五个空依次填 `4、2、1、-1、3`。判题也支持将系数和下标分组填写，或省略无关组末尾与被表示向量下标之间的补零。

## 从日常练习到考前复习

- **日常刷题**　未选章节时默认每组 10 题，选定章节后默认连续练习。可自定义题量，按顺序或混合练习，离开后继续未完成的题组。易混题型混练每组最多 8 题。
- **查漏补缺**　在错题本按章节或错因筛选，选题重练或打印。学习周报显示近七天的练习情况，点击薄弱小节即可开始针对性练习。
- **考前冲刺**　在复习日历设置考试日期和每日时长。模拟考试可按章节配比组卷、保存模板，交卷后按错题、未答题或耗时回看。
- **操作与续读**　同一标签页内记住侧栏、列表位置和常用筛选。电脑端用 A–D 选答案、Enter 确认、方向键切题，手机端可左右滑动切题。
- **离线学习**　在页脚「离线题库」下载大章或小节，包含正文和公式图片。换设备前请另行导出学习记录。

## 本地运行

推荐使用与 CI 一致的 Python 3.12、Node.js 22：

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
npm run build
npm run dev
```

打开 `http://127.0.0.1:4188`。普通构建无需 OCR 模型或历史数学原件。

### 更新线代填空题引擎

网站按需加载随仓库发布的 WebAssembly，日常构建可直接使用。出题与判题采用 [NEUMathe la-dsl 的 2024e000c379 版本](https://github.com/neumathe/la-dsl/tree/2024e000c37941aeb08973da42d5629d42865cf6)，随站保留 [MIT 许可](dist/linear-engine/LICENSE-la-dsl.txt)。

升级时先更新 [Go 依赖版本](tools/la-dsl-web/go.mod) 和校验文件，再用 Go 1.25.8 重建引擎，验证各题型的出题、判分和解析。

```sh
sh scripts/build_la_dsl.sh
npm run build
npx playwright install chromium
npm run test:browser -- linear-practice-browser
```

## 验证

```sh
npm run check:bank
npm test
npm run test:python
npm run build
npm run verify
npx playwright install chromium webkit
npm run test:browser
```

测试报告和截图保存在 `artifacts/`，不提交仓库。PR 执行检查，主分支通过后自动部署到 GitHub Pages。

## 数据与备份

“数据备份”入口支持完整备份、轻量进度备份和可选的自建服务器同步，并记录上次发起导出的时间。轻量备份需配合同版本内置题库；换设备或清理浏览器前，请先导出备份。

学习数据包含个人纠错、笔记、组卷模板和最近阅读记录。

<details>
<summary>题库校对、难度评级与公式转写</summary>

- **评分范围**　全库已完成题干、选项和来源答案的一致性扫描。45 道题因内容缺损或答案待核实，仅供查阅，不计入评分、掌握度和复习计划。逐题证据及独立复算进度见[题库扫描报告](docs/QUESTION_AUDIT.md)。
- **难度评级**　按 1～5 星筛选，优先采用个人标注，其次为编辑标注和自动初评。运行 `python3 scripts/question_difficulty.py` 可重新生成初评。[查看评级规则](docs/QUESTION_DIFFICULTY.md)
- **公式转写**　已按原图核对 369 个公式与符号，覆盖 685 题中的 1,255 处使用。修改 `data/readable-formulas.json` 后运行 `python3 scripts/readable_formulas.py`。
- **题型支持**　固定题库收录单选题，导入题库还支持多选、判断、填空与解答题。

</details>

## 项目文档

- [开发与实现记录](docs/REVIEW.md)
- [题库逐题扫描报告](docs/QUESTION_AUDIT.md) · [转写重复与公式覆盖复核清单](docs/TRANSCRIPTION_DUPLICATES.md) · [47 题独立复算报告](docs/INDEPENDENT_RECOMPUTE.md)
- [同步后端部署](backend/README.md)
- [题库转写与原件恢复](docs/题库转写说明.md) · [原件归档登记](data/archived-math-sources.json)
- [Markdown 题库](question-bank-markdown/) · [逐题 Markdown 下载](question-bank-markdown/逐题Markdown.zip)
