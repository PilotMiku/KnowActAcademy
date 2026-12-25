<div align="center">

<img src="dist/assets/brand/icon-light.png" width="80" alt="KnowAct Academy icon">

# KnowAct Academy

[简体中文](README.md) · **English**

**Doing is the beginning of knowing. Knowing completes doing.**

Chapter practice · Adaptive exam prep · Spaced review · Study materials

[Open the website](https://pilotmiku.github.io/KnowActAcademy/)

</div>

KnowAct Academy is a browser-based study app inspired by neumath. Most questions come from the neu 小站 edition. Start without an account. Progress is saved in your browser.

## Choose a study activity

| Activity | What you can do |
| --- | --- |
| [Question bank](https://pilotmiku.github.io/KnowActAcademy/#/practice) | Practice calculus and linear algebra across 17 chapters and 182 sections. Filter by topic or difficulty and resume unfinished sets. |
| [Linear algebra fill-in questions](https://pilotmiku.github.io/KnowActAcademy/#/linear-practice) | Generate questions from 70 templates across seven chapters, get per-blank feedback and view worked solutions. |
| [Past finals](https://pilotmiku.github.io/KnowActAcademy/#/final-exams) | Browse 41 Northeastern University papers by subject and year. Compare typeset formulas with scans and reference answers. |
| [Exam prep](https://pilotmiku.github.io/KnowActAcademy/#/prepare) | Choose chapters, diagnose weak areas and revisit earlier mistakes. |
| [Review calendar](https://pilotmiku.github.io/KnowActAcademy/#/calendar) | Set an exam date and daily study budget to schedule new questions and spaced review. |
| [CET-4 and CET-6](https://pilotmiku.github.io/KnowActAcademy/#/cet) | Read past papers, practice listening and review notes. |
| [Study materials](https://pilotmiku.github.io/KnowActAcademy/#/knowledge) | Find section summaries, formulas and examples, or resume reading course notes. |
| [GPA calculator](https://pilotmiku.github.io/KnowActAcademy/#/gpa) | Enter grades and credits to calculate a weighted GPA. |

The fixed bank contains **8,425 records**, of which **8,380 are gradable**. Generated exercises and past exam papers are counted separately. [Question counts by chapter](docs/QUESTION_COUNTS.md)

![KnowAct Academy website preview](docs/images/preview.png)

## Linear algebra practice

1. Select one chapter or all seven. Each round generates one question per template in the selected scope.
2. Enter one number per blank in the order shown. Integers, fractions such as `-3/2` and decimals such as `0.25` are supported.
3. Submit a question for grading or reveal its answer and explanation. Regenerating replaces the current set.

For the maximal independent subset question in Chapter 3, the grader accepts both interleaved coefficient/index pairs and separate coefficient and index groups. It also accepts a basis followed immediately by the dependent vector index, with no padding between them.

## Study and review

- **Daily practice** starts with ten questions by default when no chapter is selected. Choose a fixed set size or continue through a chapter. Mix related techniques in sets of up to eight questions.
- **Review** mistakes by chapter or cause, select questions to retry and build mock exams with custom chapter weights. The weekly report links weak sections to targeted practice.
- **Navigation** remembers sidebar and list positions, filters and selected years within a tab. Use A–D to select, Enter to confirm and arrow keys to navigate, or swipe on mobile.
- **Offline use** lets you download chapters and sections with their formula images. Export your study data separately before switching devices.

## Run locally

Python 3.12 and Node.js 22 match the CI environment.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
npm run build
npm run dev
```

Open `http://127.0.0.1:4188`. The standard build runs without OCR models or original historical exam files.

### Updating the linear algebra engine

The browser loads the bundled WebAssembly engine on demand. The current build uses [NEUMathe la-dsl at 2024e000c379](https://github.com/neumathe/la-dsl/tree/2024e000c37941aeb08973da42d5629d42865cf6). The site includes its [MIT license](dist/linear-engine/LICENSE-la-dsl.txt).

After updating the dependency in [go.mod](tools/la-dsl-web/go.mod) and its checksums, use Go 1.25.8 to rebuild and check the published templates in Chromium.

```sh
sh scripts/build_la_dsl.sh
npm run build
npx playwright install chromium
npm run test:browser -- linear-practice-browser
```

## Verification

```sh
npm run check:bank
npm test
npm run test:python
npm run build
npm run verify
npx playwright install chromium webkit
npm run test:browser
```

Test reports and screenshots are saved in the ignored `artifacts/` directory. Pull requests run the checks. Successful checks on the main branch trigger deployment to GitHub Pages.

## Data and backups

**Data Backup** supports full backups, lightweight progress backups, and optional synchronization with a self-hosted server. It records when you last started an export. Lightweight backups require the matching built-in question-bank version. Export a backup before switching devices or clearing browser data.

Backups include personal corrections, notes, exam templates and reading history.

<details>
<summary>Bank quality, ratings and formula transcription</summary>

- **Grading eligibility** depends on the source material. The audit covered every record. The 45 entries with missing content or unverified answers remain available for reference and are excluded from grading, mastery and review plans. [Audit and independent checks](docs/QUESTION_AUDIT.md)
- **Difficulty** uses a five-star scale. Your rating takes priority over editorial and automatic estimates. Regenerate estimates with `python3 scripts/question_difficulty.py`. [Rating rules](docs/QUESTION_DIFFICULTY.md)
- **Formula transcription** covers 369 verified formulas and symbols used 1,255 times across 685 questions. After editing `data/readable-formulas.json`, run `python3 scripts/readable_formulas.py`.
- **Question formats** include single-choice questions in the fixed bank. Imported banks can also contain multiple-choice, true/false, fill-in and written-response questions.

</details>

## Project documentation

- [Development and implementation notes](docs/REVIEW.md)
- [Deploying the sync backend](backend/README.md)
- [Question transcription and source recovery](docs/题库转写说明.md) · [Source archive registry](data/archived-math-sources.json)
- [Markdown question bank](question-bank-markdown/) · [Download individual questions in Markdown](question-bank-markdown/逐题Markdown.zip)
