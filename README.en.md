<div align="center">

<img src="dist/assets/brand/icon-light.png" width="80" alt="KnowAct Academy icon">

# KnowAct Academy

[简体中文](README.md) · **English**

**Doing is the beginning of knowing. Knowing completes doing.**

Calculus · Linear algebra · 习概 · CET-4 and CET-6

[Start studying](https://pilotmiku.github.io/KnowActAcademy/#/) · [Practice questions](https://pilotmiku.github.io/KnowActAcademy/#/practice) · [Past finals](https://pilotmiku.github.io/KnowActAcademy/#/final-exams)

[![Build, browser tests and deployment](https://github.com/PilotMiku/KnowActAcademy/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/PilotMiku/KnowActAcademy/actions/workflows/pages.yml)

</div>

Practice **8,910 questions**, explore **42 past finals**, generate new linear algebra problems or train your listening skills. Open the site in a browser without installing an app or creating an account. Progress stays in that browser, so [back up or sync your work](#data-and-backups) before switching devices.

[![Study dashboard with daily goals, courses and materials](docs/images/preview.png)](https://pilotmiku.github.io/KnowActAcademy/#/)

## Choose a study activity

**Install as an app** — Open [关于](https://pilotmiku.github.io/KnowActAcademy/#/about) in the sidebar or under **我的** on a phone. Choose **通过浏览器安装** and follow the browser prompt or the steps shown for your device. Launch KnowAct Academy from your desktop or home screen. For offline practice, download chapters inside the app.

On your first visit to the dashboard, the **新手教程** shows you where to start, lets you try a sample question, and explains how to review mistakes and back up your progress. The sample stays out of your scores, mistake list and daily goal. You can skip the tutorial and replay it from **学习指南**.

| Activity | What you can do |
| --- | --- |
| [Math practice](https://pilotmiku.github.io/KnowActAcademy/#/practice) | Practice calculus and linear algebra across 17 chapters and 182 sections. Filter by topic or difficulty and resume unfinished sets. |
| [习概 by chapter](https://pilotmiku.github.io/KnowActAcademy/#/practice?subject=xigai&view=chapters) | Study the introduction and chapters 1–17 with 754 single-answer and 491 multiple-answer questions. For multiple answers, select exactly the correct options. |
| [Linear algebra fill-in questions](https://pilotmiku.github.io/KnowActAcademy/#/linear-practice) | Generate questions from 70 templates across seven chapters, get per-blank feedback and view worked solutions. |
| [Past finals](https://pilotmiku.github.io/KnowActAcademy/#/final-exams) | Browse 42 Northeastern University papers by subject and year. Compare typeset formulas with scans and reference answers. |
| [Exam prep](https://pilotmiku.github.io/KnowActAcademy/#/prepare) | Choose chapters, diagnose weak areas and revisit earlier mistakes. |
| [Review calendar](https://pilotmiku.github.io/KnowActAcademy/#/calendar) | Set an exam date and daily study budget to schedule new questions and spaced review. |
| [CET-4 and CET-6](https://pilotmiku.github.io/KnowActAcademy/#/cet) | Read past papers, practice listening and review notes. |
| [Study materials](https://pilotmiku.github.io/KnowActAcademy/#/knowledge) | Find section summaries, formulas and examples, or resume reading course notes. |
| [GPA calculator](https://pilotmiku.github.io/KnowActAcademy/#/gpa) | Enter grades and credits to calculate a weighted GPA. |

In the [chapter directory](https://pilotmiku.github.io/KnowActAcademy/#/practice?view=chapters), select a chapter to see its sections on the right on desktop or below the chapter on mobile. Select the question count to practice the whole chapter. Shortcuts below the directory open past finals and random linear algebra exercises.

The fixed bank covers 6,415 calculus questions, 1,250 linear algebra questions and 1,245 [习概 questions](https://pilotmiku.github.io/KnowActAcademy/#/practice?subject=xigai). Of these, **8,865 are gradable** and 45 are for reference. The [duplicate review](docs/CONFIRMED_DUPLICATES.md) removed 760 extra copies and preserved access from each original section. Generated exercises and past exam papers are counted separately.

## Review calendar

In the [review calendar](https://pilotmiku.github.io/KnowActAcademy/#/calendar), choose a subject and chapters, then enter your available study time for weekdays and weekends. Leave the weekend field blank to use the weekday budget. Drag, scroll or use the arrow keys to pick an exam date. Choose **完成** to apply the date, then **生成复习日历** to save the plan.

If your schedule changes, expand **调整考试日期与复习范围**, edit the plan and choose **保存并重新安排**. To cancel the schedule, choose **移除复习计划** and confirm. Your answers, mistakes and notes stay in your study history.

## Display and performance

The navigation bars, sidebar, search field, menus and answer toolbar use Liquid Glass. As content scrolls underneath, the edges refract the background and the tint deepens to keep text legible. Fast scrolling temporarily switches to a lighter blur.

Switching between **同步与备份** and **离线题库** preserves your scroll position. The CET filters stay in place when you switch between past papers and listening practice.

Open **学习显示设置** and drag **玻璃浓度** to preview the tint. Release to apply it across the page. Choose **减少动态效果** to reduce motion. The site uses CSS and SVG when WebGL2 is unavailable and solid surfaces when the system requests reduced transparency or higher contrast.

## Linear algebra practice

1. Select one chapter or all seven. Each round generates one question per template in the selected scope.
2. Enter one number per blank in the order shown. Integers, fractions such as `-3/2` and decimals such as `0.25` are supported.
3. Submit a question for grading or reveal its answer and explanation. Regenerating replaces the current set.

For the maximal independent subset question in Chapter 3, the grader accepts both interleaved coefficient/index pairs and separate coefficient and index groups. It also accepts a basis followed immediately by the dependent vector index, with no padding between them.

## Study and review

- **Course selection** carries over from the dashboard when you choose **选择今天的练习**. Use **继续上次练习** to resume the latest set. During a detour, **返回原练习** opens your paused set.
- **Saved practice settings** — Use **常用练习** to save a named combination of course, chapters, filters and set size. Choose **套用** to review it before starting. These settings stay in this browser and are excluded from backups and sync.
- **Daily practice** starts with ten questions by default when no chapter is selected. Choose a fixed set size or continue through a chapter. Mix related techniques in sets of up to eight questions.
- **Review** mistakes by chapter or cause (expand **筛选与排序** on phones), select questions to retry and build mock exams with custom chapter weights. The weekly report links weak sections to targeted practice.
- **Navigation** remembers list positions, filters and selected years within a tab. Use A–D to select, Enter to confirm and arrow keys to navigate. On mobile, swipe across the question or an option at your own pace. Swiping inside a wide formula scrolls the formula.
- **Offline use** lets you download chapters and sections with their formula images. Export your study data separately before switching devices.

## Run locally

For a local preview on macOS or Linux, use Git and Python 3.12 with the dependencies below.

```sh
git clone --depth 1 https://github.com/PilotMiku/KnowActAcademy.git
cd KnowActAcademy
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python scripts/build_static.py
python server.py
```

Open the [local preview](http://127.0.0.1:4188). The server reads `_site/`. Run `python scripts/build_static.py` again after changing the source and refresh the page. The standard build runs without OCR models or original historical exam files.

### Updating the linear algebra engine

The browser loads the bundled WebAssembly engine on demand. The current build uses [NEUMathe la-dsl at 2024e000c379](https://github.com/neumathe/la-dsl/tree/2024e000c37941aeb08973da42d5629d42865cf6). The site includes its [MIT license](dist/linear-engine/LICENSE-la-dsl.txt).

After updating the dependency in [go.mod](tools/la-dsl-web/go.mod) and its checksums, use Go 1.25.8 to rebuild and check the published templates in Chromium.

```sh
sh scripts/build_la_dsl.sh
npm run build
npx playwright install --only-shell chromium
npm run test:browser -- linear-practice-browser
```

## Verification

Use Node.js 22 and npm for development checks. Keep the Python virtual environment active.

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

For focused checks, append one or more suite names to `npm run test:browser --`. Reports and screenshots go to `artifacts/`.

| Coverage | Suite names |
| --- | --- |
| Mobile gestures and viewport changes | `mobile-navigation-browser` |
| 习概 questions and explanations, chapter navigation and counts | `xigai-browser practice-layout-browser catalog-history-browser` |
| Page alignment and CET listening tabs | `usability-review-browser cet-browser` |
| Saving a review plan, confirming removal and restoring a backup | `calendar-motion-browser` |
| App installation, icons and manual instructions | `app-install-browser` |
| Offline updates and peer sync | `offline-browser peer-browser` |
| Navigation canvas reuse, Liquid Glass, menus and answer toolbar | `glass-renderer-browser glass-controls-browser liquid-glass-browser` |

[GitHub Actions](https://github.com/PilotMiku/KnowActAcademy/actions/workflows/pages.yml) tests the same site archive across jobs, including dedicated WebGL2 checks for navigation and controls. GitHub Pages publishes the main branch after all checks pass.

## Data and backups

**Data Backup** supports full backups, lightweight progress backups, and optional synchronization with a self-hosted server. It records when you last started an export. Lightweight backups require a compatible built-in question bank. Math progress from [compatible releases](docs/CONFIRMED_DUPLICATES.md) migrates automatically. Records for the retired course remain archived in the backup. Export a backup before switching devices or clearing browser data.

Backups include review plans, corrections, notes, exam templates, reading history, CET listening progress, paper answers and writing drafts. Store these plaintext files privately. Use **合并备份文件** to merge, or **恢复学习数据** to replace the current workspace. The separate self-hosted service still uses manual upload and replacement and excludes CET data.

For device-to-device sync, open **数据备份** over HTTPS in your usual browser on both devices, on the same Wi-Fi. Choose **发起同步** on one device and **扫一扫** on the other. Scan once and agree to pair. You can also use a screenshot or paste the code. Codes expire after five minutes and contain a pairing key or connection details. Keep them private. Compare the six digits before agreeing to exchange personal records. Review changes and approve on both devices. Wait for both saves to finish. **同步记录** holds the three most recent local undo snapshots and copies of conflicting edits.

With your permission on each device, single-scan pairing uses the public [Piping Server](https://github.com/nwtgck/piping-server) instance at `ppng.io`. It sees network addresses and forwards only AES-GCM encrypted connection details. The key travels in the invitation. If the service is unavailable, the app switches to **离线互扫**. You can also choose this mode manually to avoid external signaling. Scan the new offer, then scan the return code with the initiating device. If a return code is already visible, scan it directly.

Both modes send study records over a direct WebRTC data channel. Allow local network access when prompted. Matching built-in banks exchange progress only. A custom bank can initialize a fresh workspace. Devices with a common checkpoint exchange compressed changes, including removals. File merges and first encounters preserve records absent on the other side. Finish timed exams before syncing. If Wi-Fi client isolation prevents pairing, use file merge in each direction.

<details>
<summary>Bank quality, ratings and formula transcription</summary>

- **Grading eligibility** depends on the source material. The audit covered every record. The 45 entries with missing content or unverified answers remain available for reference and are excluded from grading, mastery and review plans. [Audit and independent checks](docs/QUESTION_AUDIT.md)
- **Difficulty** uses a five-star scale. Your rating takes priority over editorial and automatic estimates. Regenerate estimates with `python3 scripts/question_difficulty.py`. [Rating rules](docs/QUESTION_DIFFICULTY.md)
- **Formula transcription** covers 369 verified formulas and symbols used 1,255 times across 685 questions. After editing `data/readable-formulas.json`, run `python3 scripts/readable_formulas.py`.
- **Question formats** include automatically graded math questions. Imported banks can also contain multiple-choice, true/false and fill-in questions.

</details>

## Project documentation

KnowAct Academy was inspired by neumath. Most questions come from the neu 小站 edition.

- [Development and implementation notes](docs/REVIEW.md)
- [Deploying the sync backend](backend/README.md)
- [Question transcription and source recovery](docs/题库转写说明.md) · [Source archive registry](data/archived-math-sources.json)
- [Markdown question bank](question-bank-markdown/) · [Download individual questions in Markdown](question-bank-markdown/逐题Markdown.zip)

## Acknowledgments

The Liquid Glass design draws on iOS 26 and macOS 27. Only selected portions of the [Liquid Glass UI](https://liquidglass.onemorethink.dev/docs) code served as references. Bundled components retain their [MIT notices](dist/vendor/liquid-glass/LICENSE).

## Friend links

[知行Hub · 刷题与复习](https://study.forgottensword.top/) pairs practice questions with study materials for calculus, linear algebra and general chemistry.

[词页 · 我的词汇书](https://a1q177.github.io/re-words/) uses your vocabulary book and daily goal to plan which words to learn and which to review.
