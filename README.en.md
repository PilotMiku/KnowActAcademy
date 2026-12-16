<div align="center">

<img src="dist/assets/brand/icon-light.png" width="80" alt="KnowAct Academy icon">

# KnowAct Academy

[简体中文](README.md) · **English**

**Doing is the beginning of knowing. Knowing completes doing.**

Chapter practice · Adaptive exam prep · Spaced review · Study materials

[Open the website](https://pilotmiku.github.io/KnowActAcademy/)

</div>

KnowAct Academy (知行学习) is a browser-based study app inspired by neumath. Most of its current question bank comes from the neu 小站 edition. The app covers calculus and linear algebra and provides study materials on additional subjects, including Xi Jinping Thought and programming. You can start without an account. The app saves your progress automatically in your browser.

The built-in bank contains **8,425 question records across 17 chapters and 182 sections**. Counts are based on question IDs and include supplemental questions and similar items whose equivalence is still unverified. Some transcriptions are still under review. [Question counts by chapter](docs/QUESTION_COUNTS.md)

![KnowAct Academy website preview](docs/images/preview.png)

## Features

- **Practice and exam prep.** Filter by chapter, practice in order, or draw a mixed random set from several chapters or sections. The prep mode assesses weak areas and weights later sets accordingly. Jump to any question, find the next unfinished one, or continue to the next section after finishing a chapter or section. After a random set, return to the same scope to start another set or adjust it. A temporary practice session preserves your original question list, position, and answers. After a wrong or uncertain answer, the explanation can take you to up to three similar unanswered questions.
- **Mixed practice for easily confused problem types.** Mix related skills and sections across all 17 calculus and linear algebra chapters. Each set contains up to eight questions and prioritizes unanswered ones. After answering, see the underlying skill, available section notes, and the original explanation. The substitution and integration-by-parts set explains which method to choose and how to begin. Related questions are matched first by specific skill or solution structure.
- **Mastery and retention checks.** A correct answer marks a question as mastered and removes it from the regular practice queue. Use **I actually don't know how to solve this** to undo mastery and add it to your mistakes. Later sets can include up to three retention checks after at least one intervening set or one day. Selection uses difficulty, past mistakes, uncertainty, and time since practice, with some places reserved for regular random questions. A missed retention check sends the question back for practice. Short sets can stay short. [Full mastery rules](docs/PREPARATION_LEARNING.md)
- **Question browsing and corrections.** Browse paginated questions with formula summaries, full previews, keyword highlighting, and personal correction and verification records.
- **Review and mock exams.** Review mistakes by chapter or mistake reason, build a practice set from selected questions, and generate a printable handout. Mock exams support chapter quotas and saved templates. After submission, you can retry wrong, unanswered, or uncertain questions, or the five questions that took the longest.
- **Past final exams.** Find 40 Northeastern University papers for Calculus I and Linear Algebra under **Question Bank Practice**. Read the text and LaTeX transcriptions, compare them with the original scans, and consult available reference answers.
- **Generated linear algebra practice.** From **Question Bank Practice**, pick one of seven linear algebra chapters or mix them. The page shows one randomly generated fill-in-the-blank question per template in the selected scope. Reveal the reference answer and explanation for any question, or submit your answers to see grading for each blank. This is a standalone self-test.
- **Final week.** Select the seven-day shortcut to plan the last week. Unresolved repeat mistakes come first, followed by other errors, uncertain answers and due reviews. New practice focuses on three sections a day when enough questions are available. Short sessions draw from the same queue and target ten minutes, up to ten questions.
- **Calendar mastery.** A topic or section needs at least two questions with confident correct answers on two different days in the last two attempts. At least 80% of its in-scope questions must meet this condition with no outstanding weak items.
- **Review calendar.** Set an exam date, study scope, and daily time budget. The calendar schedules new questions, weak areas, and reviews that are due. Set different budgets for weekdays and weekends or skip specific dates. Unfinished work is rescheduled, with a count of any work that could not fit.
- **Unified daily tasks.** When a review plan exists, the dashboard uses its question targets and time estimates. You can narrow the scope to individual sections and preview the question count.
- **Materials and notes.** Browse materials by category, resume your latest reading, and keep personal notes. Search 17 chapter overviews and knowledge cards covering all 182 sections by subject, chapter, or keyword.
- **Knowledge cards during practice.** The practice panel follows your current question and prioritizes its section's key ideas, formulas, conditions, examples, and common mistakes. Open cards on their own, browse nearby sections, or start the corresponding practice. Some sections include short self-tests where you can save answers, review the derivation, and mark your understanding. Per-question concept cards are also available.
- **Solving aids and shortcuts.** Knowledge cards appear in a desktop sidebar or mobile panel. Selected questions provide progressive hints. Tap or click images in questions, options, and explanations to inspect them at 50%–300% zoom. Use A–D to choose answers, Enter to submit, and the arrow keys to move between questions. Shortcuts pause while you type notes. On mobile, swipe left for the next question and right for the previous one. Long formulas can still scroll horizontally.
- **Supplemental explanations.** Site-authored material covers 55 complete solutions, two verification walkthroughs for questionable items, and one partial solution based on the surviving question text. Two damaged questions could not be reconstructed reliably. The quality page can filter these groups separately.
- **Progress and display.** Track question-bank coverage, latest-answer accuracy per question, and the number of questions due for next-day reinforcement. Jump directly to weak sections. The app provides onboarding, a responsive mobile layout, light and dark themes, font-size controls, and focus mode.
- **Interaction feedback.** Navigation and progress stay visible as you move through questions. Brief feedback marks the current question, options, and position. Loading placeholders appear during slower requests. Display settings include a reduced-motion option.
- **Offline chapters.** Open **Offline Question Bank** from the footer to download a full chapter or an individual section, including question text and formula images. Downloads support verification, version updates, and individual removal. Offline resources and study records are stored separately.

## Run locally

Python 3.12 and Node.js 22 match the CI environment.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
npx playwright install chromium webkit
npm run build
npm run dev
```

Open `http://127.0.0.1:4188`. The standard build runs without OCR models or original historical exam files.

The browser loads the shipped WebAssembly engine on demand for generated linear algebra practice. To rebuild the engine after changing it, run `sh scripts/build_la_dsl.sh` with Go 1.25.8. Dependencies are pinned in `tools/la-dsl-web/go.mod`. Standard builds use the shipped binary. The problem templates and grading come from [NEUMathe la-dsl](https://github.com/neumathe/la-dsl), whose MIT license ships with the site.

## Verification

```sh
npm run check:bank
npm test
npm run test:python
npm run build
npm run verify
npm run test:browser
```

Test reports and screenshots are saved in the ignored `artifacts/` directory. Pull requests run the checks. Successful checks on the main branch trigger deployment to GitHub Pages.

## Data and backups

**Data Backup** supports full backups, lightweight progress backups, and optional synchronization with a self-hosted server. It records when you last started an export. Lightweight backups require the matching built-in question-bank version. Export a backup before switching devices or clearing browser data.

Study data includes corrections, personal annotations, exam templates, and recent reading history. Personal verification records leave the original answers and grading eligibility intact. The built-in bank currently uses single-choice questions. The engine also supports imported multiple-choice, true/false, fill-in-the-blank, and written-response questions.

The built-in bank provides suggested difficulty ratings from one to five stars. You can filter by stars and set personal ratings, which take priority over 22 editorial ratings and the remaining automatic estimates. The estimates use conditions in questions and choices, formula operations, solution steps, section concepts, and verified transcriptions of formula images where available. Items with too little readable content receive a low-confidence flag. The estimates have yet to be calibrated against learner results. Image size and the original difficulty labels are excluded from the calculation. Questions of unknown origin are marked as awaiting annotation. There are 14 precise concept cards.

Damaged questions and questions with unverified answers remain available for reference. They are excluded from scoring, mastery estimates, and review plans.

All 8,425 records were scanned for question text, choices, source answers, and consistency. The audit recovered eight missing stems, corrected outdated option letters in 20 explanations, and newly flagged 24 original questions with grading issues. The bank now contains 45 reference-only questions and 8,380 gradable questions. The audit report lists the evidence and tracks which items still await independent re-solving. [Question-bank audit report](docs/QUESTION_AUDIT.md)

Supplemental HTML questions use at least 18 px for text and formulas by default. Wide original images scroll horizontally, and colored edges are removed from formula images. A set of 369 formulas and symbols checked against their original images is also rendered as typeset math, covering 1,255 occurrences across 685 questions. These include systems of equations, determinants, piecewise functions, and integration steps. Open **Enlarge Question Image** to compare the typeset formulas with their originals and zoom between 50% and 300%. Formula images in answer options can be opened from the same control while keeping your current answer selection. Other images use the original source files, so zoom quality depends on the available source detail. Favorites use an outlined or filled star with a text label. Adding a favorite plays a short animation that respects reduced-motion settings.

Run `python3 scripts/question_difficulty.py` to regenerate the automated difficulty estimates. Verified formula transcriptions are recorded in `data/readable-formulas.json`. After editing that file, run `python3 scripts/readable_formulas.py`. The static build validates both generated files. The original question bank and answers are stored separately.

## Project documentation

- [Development and implementation notes](docs/REVIEW.md)
- [Deploying the sync backend](backend/README.md)
- [Question transcription and source recovery](docs/题库转写说明.md) · [Source archive registry](data/archived-math-sources.json)
- [Markdown question bank](question-bank-markdown/) · [Download individual questions in Markdown](question-bank-markdown/逐题Markdown.zip)
