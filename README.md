<div align="center">

<img src="dist/assets/brand/icon-light.png" width="76" alt="知行学习图标">

# 知行学习

**行是知之始，知是行之成。**

高等数学 · 线性代数 · 普通化学 · 英语四六级

[进入学习](https://pilotmiku.github.io/KnowActAcademy/#/) · [开始练题](https://pilotmiku.github.io/KnowActAcademy/#/practice) · [查找期末真题](https://pilotmiku.github.io/KnowActAcademy/#/final-exams) · [English](README.en.md)

[![构建、浏览器测试与发布](https://github.com/PilotMiku/KnowActAcademy/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/PilotMiku/KnowActAcademy/actions/workflows/pages.yml)

</div>

直接在浏览器里练题、备考、查资料，无需安装或注册。内置 **8,081 道题**，另有 **42 套期末真题**、线代随机练习和英语四六级听力。进度默认保存在当前浏览器，换设备前请先[导出备份或扫码同步](#离线使用与备份)。

[![知行学习概览，包含今日目标、课程和学习资料入口](docs/images/preview.png)](https://pilotmiku.github.io/KnowActAcademy/#/)

## 从哪里开始

| 我想做什么 | 入口与用法 |
| --- | --- |
| 跟上今天的课 | 在[题库练习](https://pilotmiku.github.io/KnowActAcademy/#/practice)选择科目和小节，按顺序练习，或按题型、难度筛选。 |
| 复习普通化学 | 打开[普通化学](https://pilotmiku.github.io/KnowActAcademy/#/practice?subject=chemistry)，从 13 章中选题，写出解题过程后对照参考答案自评。 |
| 换一组数字再练线代 | 打开[线代随机练习](https://pilotmiku.github.io/KnowActAcademy/#/linear-practice)，从 7 章、70 种题型中选取练习范围，逐空查看判分和解析。 |
| 找出考试前最需要补的内容 | 在[备考模式](https://pilotmiku.github.io/KnowActAcademy/#/prepare)选章测评，再到[复习日历](https://pilotmiku.github.io/KnowActAcademy/#/calendar)设置考试日期和每天可用的时间。 |
| 重练做错的题 | 到[错题本](https://pilotmiku.github.io/KnowActAcademy/#/review)按章节或错因筛选，也可以打开[间隔复习](https://pilotmiku.github.io/KnowActAcademy/#/spaced)查看到期题目。 |
| 考前练一套卷 | 在[历年期末真题](https://pilotmiku.github.io/KnowActAcademy/#/final-exams)按学年查找东北大学试卷，或用[模拟考试](https://pilotmiku.github.io/KnowActAcademy/#/exams)按章节配比组卷。 |
| 练听力、读真题 | 到[英语四六级](https://pilotmiku.github.io/KnowActAcademy/#/cet)选择四级或六级，查看历年真题、听力和笔记。 |
| 查公式、看例题 | 在[学习资料](https://pilotmiku.github.io/KnowActAcademy/#/knowledge)查找小节知识卡，或阅读习概、编程等课程资料。 |
| 计算学期绩点 | 在[GPA 计算器](https://pilotmiku.github.io/KnowActAcademy/#/gpa)输入成绩与学分，计算加权平均绩点。 |

## 第一次练题

第一次进入学习概览时，**新手教程**会带你选学习方式、试答一道示例题，再了解错题本和备份。试答不计入成绩、错题或今日目标。可以随时跳过，之后从「学习指南」重看。

打开[高等数学「1.1 函数」](https://pilotmiku.github.io/KnowActAcademy/#/practice?subject=calculus&chapter=s-6b82188494c1)，点击「顺序练习」即可开始。也可以先在学习概览点选科目，再点「选择今天的练习」，章节练习会带上所选科目。

- **常用练习**　在「选择范围」中设好科目、章节、题型、难度和每组题量，点「常用练习」保存。下次点「套用」，再选择顺序或随机练习。这里仅保存筛选设置，保存在当前浏览器，不随备份或同步迁移。
- **接着练**　「随机刷题」后的「继续上次练习」打开最近一组。临时练一道题或切换练习后，可在答题页点「返回原练习」，回到之前暂停的位置。
- **题目列表**　每页最多 12 题，先显示 3 题，向下浏览时每次再加载 3 题。也可以点「加载更多」。从「练一练」返回时会回到刚才浏览的位置。
- **手机复习**　错题本和我的收藏默认收起筛选项。展开「筛选与排序」可按章节、错因或笔记筛选。

| 操作 | 电脑 | 手机 |
| --- | --- | --- |
| 选择和提交 | 按 <kbd>A</kbd> 至 <kbd>D</kbd> 选答案，按 <kbd>Enter</kbd> 确认 | 点选答案，再点下方「确认答案」 |
| 切换题目 | 按 <kbd>←</kbd> 或 <kbd>→</kbd> | 在题干或选项上左右滑动。进入下一题时，题干开头会对齐到距屏幕顶部约四分之一处 |
| 阅读长公式 | 在公式区域横向滚动 | 在可滚动的公式上横滑，保持当前题目 |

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

## 复习日历

打开[复习日历](https://pilotmiku.github.io/KnowActAcademy/#/calendar)，选择科目和章节，分别填写工作日和周末的可用时间。周末留空时沿用工作日的安排。选择考试日期时可滚动鼠标滚轮、拖动日期或按方向键，点「完成」填入日期，再点「生成复习日历」保存计划。

考试改期或每天能用的时间变了，展开「调整考试日期与复习范围」，修改后点「保存并重新安排」。如果只想取消日程，点「移除复习计划」并确认。已有作答、错题和笔记都会保留。

## 显示与性能

- **搜索题目与资料**　点顶部的放大镜，或按 `Ctrl + K`（Mac 上按 `⌘ + K`），输入关键词即可查找题目和知识点。
- **看清公式**　点右上角齿轮，打开「学习显示设置」。可调整字号、行距、深浅色和玻璃浓度。浓度越高，背景越不透光。设置会自动保存。「更多操作」里有快捷键和学习指南，也可在确认后恢复显示默认值。
- **减少加载和内存占用**　欢迎页先显示，题库目录在后台加载。慢网下会显示下载进度，下载持续有进展时可延长等待。练习时按需获取正文和插图，列表公式靠近屏幕时再排版。内存较小的设备会少保留已看过的内容。网络不稳定时，可以提前下载要练的小节。
- **进入学习**　欢迎页的「进入学习」使用 [Action Button](https://liquidglass.onemorethink.dev/docs/action-button) 的交互方式。准备首页时按钮显示进度，加载完成并播完成功动画后再打开学习概览。
- **手机导航**　横拖底栏或在右上角菜单中竖拖学习栏目，松手后先切换栏目，再加载正文。加载中可以直接切到其他栏目。错题本、收藏和复习日历在「复习与记录」里，题库、备份和离线下载在「管理」里。选章节时可直接浏览列表，点搜索框再输入。
- **玻璃效果**　顶部导航、侧栏和手机底栏使用 [Card 的磨砂效果](https://liquidglass.onemorethink.dev/docs/card)。正文滚到导航栏下方时，底色会加深，方便看清文字。慢速滚动时复用背景，快速滑动时改用浏览器自带的模糊效果，停下或点按后恢复折射。低配置设备和省流模式使用轻量磨砂，系统开启减少透明度或增强对比度后使用实色。打开显示设置后，底页暂停滚动和玻璃绘制。拖动玻璃浓度滑块可在设置内预览，松手后应用到整页。
- **减少动态效果**　如果滚动或拖动不够流畅，可在「学习显示设置 → 动态效果」中选择「减少动态效果」。开启该选项或浏览器无法使用 WebGL2 时，页面使用 CSS 和 SVG。

导航栏、下拉菜单、搜索框和答题栏共用 [Liquid Glass UI](https://liquidglass.onemorethink.dev/docs) 的 WebGL2 引擎。引擎与日期滚轮均随站点提供，支持离线使用。[查看许可](dist/vendor/liquid-glass/LICENSE)

## 离线使用与备份

- **准备离线练习**　联网时打开[离线题库](https://pilotmiku.github.io/KnowActAcademy/#/offline)，按章或小节下载题目正文和公式图片。
- **备份到文件**　打开[同步与备份](https://pilotmiku.github.io/KnowActAcademy/#/data)导出完整备份。轻量备份只含进度，需要兼容的内置题库。[去重前的两个版本](docs/CONFIRMED_DUPLICATES.md)可自动迁移。两种文件都包含复习计划、笔记、错题、四六级听力与真题记录、作文草稿，均为明文。清理浏览器前请妥善另存。
- **合并或恢复**　「合并备份文件」会先预览，再保留两端的作答。「恢复学习数据」会用备份替换当前空间。旧备份没有四六级记录时会保留本机四六级进度。
- **自建服务**　原有[服务器同步](backend/README.md)仍可选，上传和恢复都采用覆盖方式，不包含四六级进度。

### 手机和电脑扫码同步

1. 两台设备连接同一 Wi-Fi，用平时学习的浏览器通过 HTTPS 打开知行学习，先完成正在计时的考试。电脑点击「数据备份 → 发起同步」，阅读配对说明后生成二维码。
2. 手机进入「我的 → 数据备份 → 扫一扫」，扫一次电脑上的码，同意后会自动回传配对信息。发起码含网站链接时也可用系统相机打开。没有相机时可识别截图或粘贴连接码。配对码 5 分钟内有效，含配对密钥或局域网连接信息，请勿分享。
3. 两端核对六位数字，确认是自己的另一台设备后，分别同意交换。此时会通过 WebRTC 直连交换学习记录，包括笔记、草稿和自定义题库。两端预览并点击「确认合并」后才会保存。保持页面打开，直到两端均显示保存成功。
4. 保存后可以继续练习、阅读或回到四六级。合并前的最近三份本机快照保存在「同步记录」，同时修改的笔记或草稿可以在这里查看两个版本。清理网站数据也会清除这些快照。

**单次扫码**需要联网。每台设备在你同意后才会联系 [Piping Server](https://github.com/nwtgck/piping-server) 的公共实例 `ppng.io`。服务能看到网络地址，只转发用 AES-GCM 加密的临时配对信息。密钥通过二维码或连接码传给另一台设备，学习记录由两台设备直传。

**离线互扫**无需外部配对服务。断网或服务不可用时会自动切换，也可在发起设备上手动切换。手机扫描电脑的新码，电脑点「扫描回传码」再扫手机。若手机已经显示回传码，直接用电脑扫即可。

两种方式都需要允许浏览器访问本地网络。校园网、访客 Wi-Fi 的设备隔离可能阻止直连。这时可以先将 A 的备份导入 B 并合并，再把 B 的新备份传回 A 合并。如果一端已保存、另一端中断，请核对两端记录后重新同步。

- 内置题库需同版本。扫码只传学习记录，题图、PDF 和音频由网站按需提供。首次可将自定义题库传给没有题库学习记录的内置题库设备。之后题库内容相同就无需重传。
- 找到共同快照时只发送变化，取消收藏、删除笔记等操作也会同步。两端都没有变化时会跳过学习记录传输。首次、共同快照已失效或通过文件合并时，缺少某条记录不会视为删除。单次交换的数据包在压缩前后分别限制为 50 MiB。
- 相同编号的作答去重，独立作答保留。错题按合并后的记录重新统计。当前练习和笔记优先使用最近编辑的版本，建议开启系统自动校时。外观设置、每日目标和 GPA 各自保留在本机。

配对流程参考 [re-words](https://github.com/a1q177/re-words)。二维码在本机生成和识别，优先使用浏览器支持的 BarcodeDetector，另有本地打包的 qrcode-generator 1.4.4 和 jsQR 1.4.0，相关许可见 [dist/vendor/qr](dist/vendor/qr)。

## 题库与校对

数学题库覆盖 **17 章、182 个小节**，普通化学另有 **13 章**。本次[核对并合并了 615 组重复题](docs/CONFIRMED_DUPLICATES.md)，减少 646 条记录。下表按保留题号统计，跨小节共用的题目只计一次。线代随机生成题和 **42 套东北大学期末真题**单独统计。

| 科目 | 题目记录 | 可评分 | 仅供查阅 |
| --- | ---: | ---: | ---: |
| 高等数学 | 6,529 | 6,487 | 42 |
| 线性代数 | 1,250 | 1,247 | 3 |
| 普通化学 | 302 | 302 | 0 |
| **合计** | **8,081** | **8,036** | **45** |

数学单选题由系统判分，普通化学解答题由你对照参考答案自评。仅供查阅的 45 条记录存在内容缺损或答案待核实的情况，不计入评分、掌握度和复习计划。全库已做一致性扫描，仍有部分公式转写待校对，多数答案尚未独立复算。

发现问题时，可以在[题目质量与纠错](https://pilotmiku.github.io/KnowActAcademy/#/quality)查看核对情况。向项目反馈时，请附上题号、具体疑点和推导或原卷截图，方便复核。

[原始数学题量](docs/QUESTION_COUNTS.md) · [难度评级](docs/QUESTION_DIFFICULTY.md) · [逐题扫描报告](docs/QUESTION_AUDIT.md) · [独立复算报告](docs/INDEPENDENT_RECOMPUTE.md) · [公式与重复题复核](docs/TRANSCRIPTION_DUPLICATES.md)

[全库逐题待办与分章统计](deliverables/review/README.md) · [图片转写、复算与评级执行手册](deliverables/review/GOAL.md)

## 本地运行

只想练题可以直接[打开网站](https://pilotmiku.github.io/KnowActAcademy/#/)。本地预览只需 Git、Python 和下列 Python 依赖。推荐使用与 CI 一致的 Python 3.12。以下命令适用于 macOS 和 Linux。

```sh
git clone --depth 1 https://github.com/PilotMiku/KnowActAcademy.git
cd KnowActAcademy
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python scripts/build_static.py
python server.py
```

打开 [本地学习页](http://127.0.0.1:4188)。服务器读取 `_site/`，修改源码后重新运行 `python scripts/build_static.py` 并刷新页面。常规构建无需 OCR 模型或历史数学原件。

<details>
<summary>运行检查与浏览器测试</summary>

开发测试另需 Node.js 22 和 npm。在已激活的 Python 虚拟环境中运行以下命令。

```sh
npm ci
npm run check:bank
npm test
npm run test:python
npm run build
npm run verify
npx playwright install --only-shell chromium webkit
npm run test:browser
```

只检查部分功能时，在 `npm run test:browser --` 后加测试名。测试报告和截图保存在 `artifacts/`。

| 检查内容 | 测试名 |
| --- | --- |
| 手机滑动切题与视口变化 | `mobile-navigation-browser` |
| 复习计划的保存、移除确认与备份恢复 | `calendar-motion-browser` |
| 离线更新与扫码同步 | `offline-browser peer-browser` |
| 导航栏画布复用、液态玻璃、菜单和答题栏 | `glass-renderer-browser glass-controls-browser liquid-glass-browser` |

[GitHub Actions](https://github.com/PilotMiku/KnowActAcademy/actions/workflows/pages.yml) 对同一份构建产物分组测试，单独检查 WebGL2 渲染。推送后可在这里查看进度。主分支的检查全部通过后才会发布到 GitHub Pages。

</details>

<details>
<summary>维护题库与线代出题引擎</summary>

- 运行 `python3 scripts/count_questions.py --check` 核对题量，运行 `python3 scripts/question_difficulty.py` 更新难度初评。
- 修改 `data/readable-formulas.json` 后运行 `python3 scripts/readable_formulas.py`。原件与转写流程见[题库转写说明](docs/题库转写说明.md)和[原件归档登记](data/archived-math-sources.json)。
- 线代随机练习按需加载仓库内的 WebAssembly。升级 [NEUMathe la-dsl](https://github.com/neumathe/la-dsl/tree/2024e000c37941aeb08973da42d5629d42865cf6) 时，先更新 [Go 依赖](tools/la-dsl-web/go.mod)和校验文件，再使用 Go 1.25.8 重建并验证。

```sh
sh scripts/build_la_dsl.sh
npm run build
npx playwright install --only-shell chromium
npm run test:browser -- linear-practice-browser
```

[开发与实现记录](docs/REVIEW.md) · [Markdown 题库](question-bank-markdown/) · [逐题 Markdown 下载](question-bank-markdown/逐题Markdown.zip)

</details>

## 致谢与许可

知行学习受 neumath 启发，题库主要来自 neu 小站版。项目采用 [MIT 许可](LICENSE)，线代出题引擎保留 [la-dsl 的 MIT 许可](dist/linear-engine/LICENSE-la-dsl.txt)。
