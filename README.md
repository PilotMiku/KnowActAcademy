<div align="center">

<img src="dist/assets/brand/icon-light.png" width="76" alt="知行学习图标">

# 知行学习

**行是知之始，知是行之成。**

高等数学 · 线性代数 · 英语四六级

[进入学习](https://pilotmiku.github.io/KnowActAcademy/#/) · [开始练题](https://pilotmiku.github.io/KnowActAcademy/#/practice) · [查找期末真题](https://pilotmiku.github.io/KnowActAcademy/#/final-exams) · [English](README.en.md)

</div>

知行学习是一个打开浏览器就能用的学习网站。平时可以跟着课程按小节练题，考前可以先做测评，再集中练习薄弱题型。学习记录默认保存在当前浏览器，离开后可以继续上次的题组。

[![知行学习概览，包含今日练习目标、高等数学、线性代数和英语四六级入口](docs/images/preview.png)](https://pilotmiku.github.io/KnowActAcademy/#/)

## 从哪里开始

| 我想做什么 | 入口与用法 |
| --- | --- |
| 跟上今天的课 | 在[题库练习](https://pilotmiku.github.io/KnowActAcademy/#/practice)选择科目和小节，按顺序练习，或按题型、难度筛选。 |
| 换一组数字再练线代 | 打开[线代随机练习](https://pilotmiku.github.io/KnowActAcademy/#/linear-practice)，从 7 章、70 种题型中选取练习范围，逐空查看判分和解析。 |
| 找出考试前最需要补的内容 | 在[备考模式](https://pilotmiku.github.io/KnowActAcademy/#/prepare)选章测评，再到[复习日历](https://pilotmiku.github.io/KnowActAcademy/#/calendar)设置考试日期和每天可用的时间。 |
| 重练做错的题 | 到[错题本](https://pilotmiku.github.io/KnowActAcademy/#/review)按章节或错因筛选，也可以打开[间隔复习](https://pilotmiku.github.io/KnowActAcademy/#/spaced)查看到期题目。 |
| 考前练一套卷 | 在[历年期末真题](https://pilotmiku.github.io/KnowActAcademy/#/final-exams)按学年查找东北大学试卷，或用[模拟考试](https://pilotmiku.github.io/KnowActAcademy/#/exams)按章节配比组卷。 |
| 练听力、读真题 | 到[英语四六级](https://pilotmiku.github.io/KnowActAcademy/#/cet)选择四级或六级，查看历年真题、听力和笔记。 |
| 查公式、看例题 | 在[学习资料](https://pilotmiku.github.io/KnowActAcademy/#/knowledge)查找小节知识卡，或阅读习概、编程等课程资料。 |
| 计算学期绩点 | 在[GPA 计算器](https://pilotmiku.github.io/KnowActAcademy/#/gpa)输入成绩与学分，计算加权平均绩点。 |

## 第一次练题

打开[高等数学「1.1 函数」](https://pilotmiku.github.io/KnowActAcademy/#/practice?subject=calculus&chapter=s-6b82188494c1)，点击「顺序练习」即可开始。电脑上用 <kbd>A</kbd> 到 <kbd>D</kbd> 选答案，按 <kbd>Enter</kbd> 确认，用左右方向键切题。手机上可以左右滑动切题。

<details>
<summary>查看答题界面</summary>

![高等数学章节练习，左侧为题干、选项和笔记，右侧为题目导航](docs/images/practice.png)

</details>

**猜对了怎么办？** 在备考模式里，答题时标记「拿不准」，答对后系统会优先抽测这道题。如果看过解析才发现自己不会做，点击「其实不会做」即可把它加入错题本。之后独立答对一次，就能重新标记为已掌握。[了解掌握与抽测规则](docs/PREPARATION_LEARNING.md)

<details>
<summary>线代随机填空怎么填？</summary>

选择一章或全部章节，点击「随机出题」。所选范围内每种题型各生成一道。每空填写一个数，支持整数、分数（如 `-3/2`）和小数（如 `0.25`）。点击「提交答案」查看逐空判分，或点击「查看答案和解析」。重新出题会替换当前题组。

第三章的极大线性无关组题，建议按题面顺序交替填写系数和下标。例如 `α₄ = 2α₁ − α₃` 的五个空依次填 `4、2、1、-1、3`。也可以将系数和下标分组填写，或省略无关组末尾与被表示向量下标之间的补零。

</details>

## 离线使用与备份

- **准备离线练习**　联网时打开[离线题库](https://pilotmiku.github.io/KnowActAcademy/#/offline)，按章或小节下载题目正文和公式图片。
- **换设备或清理浏览器**　请先到[数据与备份](https://pilotmiku.github.io/KnowActAcademy/#/data)导出完整备份，保留进度、笔记、个人纠错和组卷模板。轻量进度备份需要配合同版本内置题库使用。
- **跨设备同步**　如需自行托管同步服务，请参阅[后端部署说明](backend/README.md)。

## 题库与校对

固定题库覆盖 **17 章、182 个小节**。下表按题号统计，内容相似的题目可能分别保留。线代随机生成题和 **40 套东北大学期末真题**单独统计。

| 科目 | 题目记录 | 可评分 | 仅供查阅 |
| --- | ---: | ---: | ---: |
| 高等数学 | 6,985 | 6,943 | 42 |
| 线性代数 | 1,440 | 1,437 | 3 |
| **合计** | **8,425** | **8,380** | **45** |

仅供查阅的 45 条记录存在内容缺损或答案待核实的情况，不计入评分、掌握度和复习计划。全库已做一致性扫描，仍有部分公式转写待校对，多数答案尚未独立复算。

发现问题时，可以在[题目质量与纠错](https://pilotmiku.github.io/KnowActAcademy/#/quality)查看核对情况。向项目反馈时，请附上题号、具体疑点和推导或原卷截图，方便复核。

[分章题量](docs/QUESTION_COUNTS.md) · [难度评级](docs/QUESTION_DIFFICULTY.md) · [逐题扫描报告](docs/QUESTION_AUDIT.md) · [独立复算报告](docs/INDEPENDENT_RECOMPUTE.md) · [公式与重复题复核](docs/TRANSCRIPTION_DUPLICATES.md)

## 本地运行

推荐使用与 CI 一致的 Python 3.12 和 Node.js 22。在 macOS 或 Linux 终端中运行以下命令。

```sh
git clone https://github.com/PilotMiku/KnowActAcademy.git
cd KnowActAcademy
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
npm run build
npm run dev
```

打开 [http://127.0.0.1:4188](http://127.0.0.1:4188)。本地服务器读取 `_site/` 中的静态文件，修改源码后请重新运行 `npm run build` 并刷新页面。常规构建无需 OCR 模型或历史数学原件。

<details>
<summary>运行检查与浏览器测试</summary>

```sh
npm run check:bank
npm test
npm run test:python
npm run build
npm run verify
npx playwright install chromium webkit
npm run test:browser
```

单独检查移动端切题、滑动和视口变化时，可运行 `npm run test:browser -- mobile-navigation-browser`。测试报告和截图保存在 `artifacts/`。

[GitHub Actions](.github/workflows/pages.yml) 会检查提交到主分支的拉取请求。主分支通过检查后自动部署到 GitHub Pages。

</details>

<details>
<summary>维护题库与线代出题引擎</summary>

- 运行 `python3 scripts/count_questions.py --check` 核对题量，运行 `python3 scripts/question_difficulty.py` 更新难度初评。
- 修改 `data/readable-formulas.json` 后运行 `python3 scripts/readable_formulas.py`。原件与转写流程见[题库转写说明](docs/题库转写说明.md)和[原件归档登记](data/archived-math-sources.json)。
- 线代随机练习按需加载仓库内的 WebAssembly。升级 [NEUMathe la-dsl](https://github.com/neumathe/la-dsl/tree/2024e000c37941aeb08973da42d5629d42865cf6) 时，先更新 [Go 依赖](tools/la-dsl-web/go.mod)和校验文件，再使用 Go 1.25.8 重建并验证。

```sh
sh scripts/build_la_dsl.sh
npm run build
npx playwright install chromium
npm run test:browser -- linear-practice-browser
```

[开发与实现记录](docs/REVIEW.md) · [Markdown 题库](question-bank-markdown/) · [逐题 Markdown 下载](question-bank-markdown/逐题Markdown.zip)

</details>

## 致谢与许可

知行学习受 neumath 启发，题库主要来自 neu 小站版。项目采用 [MIT 许可](LICENSE)，线代出题引擎保留 [la-dsl 的 MIT 许可](dist/linear-engine/LICENSE-la-dsl.txt)。
