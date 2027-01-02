import { knowledgeGroupURL } from './knowledge.mjs';
import { xigaiIcon } from './xigai-icons.mjs';
import { getBankIndex } from './core.mjs';
import { button, esc, attr, icon, head, empty } from './ui.mjs';
import { practicePool } from './study-planning.mjs';
import { questionCounts, questionCountDescription } from './question-counts.mjs';
import { questionPage } from './question-discovery.mjs';
import { renderRich } from './rich-content.mjs';
import { roundPicker } from './practice-round.mjs';
import { starLabels } from './question-guidance.mjs';
import { learningProgress } from './study.mjs';
import { learningProgressCard } from './study-view.mjs';
import { finalExamsLink } from './final-exams.mjs';
import { linearPracticeLink } from './linear-practice.mjs';

const batchSize = 3;

export function practiceListHTML({ offset, rows, pagination }, collectionRow, search, shownRows = 0) {
  const shown = Math.min(rows.length, Math.max(batchSize, shownRows));
  const initial = rows.slice(0, shown).map((q, i) => collectionRow(q, offset + i, 'preview', search));
  const remaining = rows.slice(shown).map(q => q.id);
  const more = remaining.length
    ? `<button type="button" class="btn small glass-action practice-load-more"
        data-practice-more="${attr(JSON.stringify({ remaining, offset:offset + shown, search }))}">加载更多</button>` : '';
  return `<section class="card practice-question-list">${initial.join('')}${more}${pagination}</section>`;
}

export function mountPracticeList(root, bank, collectionRow) {
  const directory = root.querySelector('.practice-directory');
  if (directory) return mountDirectory(root,bank,directory);
  const more = root.querySelector('[data-practice-more]');
  if (!more) return;
  const { remaining, offset, search } = JSON.parse(more.dataset.practiceMore);
  const questions = getBankIndex(bank).questions;
  const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting) && document.activeElement !== more) append();
  }, { rootMargin: '0px 0px 160px' }) : null;
  let next = 0, disposed = false;

  function dispose() {
    disposed = true;
    observer?.disconnect();
    more.removeEventListener('click', loadMore);
    window.removeEventListener('beforeprint', print);
  }
  function append(manual = false, printing = false) {
    if (disposed || !more.isConnected) return;
    const end = printing ? remaining.length : Math.min(next + batchSize, remaining.length);
    const batch = document.createElement('template');
    let html = '';
    for (; next < end; next++)
      html += collectionRow(questions.get(remaining[next]), offset + next, 'preview', search);
    batch.innerHTML = html;
    const first = batch.content.firstElementChild;
    // Detached previews typeset synchronously, including when this page's first
    // formula is in the last batch and the print dialog is already opening.
    if (printing) renderRich(batch.content);
    more.before(batch.content);
    if (!printing) renderRich(more.parentElement);
    if (manual) first.querySelector('.collection-stem').focus();
    if (next === remaining.length) {
      dispose();
      more.remove();
    } else if (observer) {
      // Recheck even if a tall viewport still contains the button after appending.
      observer.unobserve(more);
      observer.observe(more);
    }
  }
  function loadMore() { append(true); }
  function print() { append(false, true); }
  more.addEventListener('click', loadMore);
  window.addEventListener('beforeprint', print);
  observer?.observe(more);
  return dispose;
}

function practiceControls(query) {
  return `<div class="practice-extra-controls"><div class="field"><label for="practice-status">练习范围</label><select id="practice-status" data-filter="status"><option value="">全部题目</option><option value="unseen" ${query.get("status") === "unseen" ? "selected" : ""}>只练未做题</option><option value="unmastered" ${query.get("status") === "unmastered" ? "selected" : ""}>只练未掌握题</option><option value="fragile" ${query.get("status") === "fragile" ? "selected" : ""}>最近答错或拿不准</option><option value="weekly" ${query.get("status") === "weekly" ? "selected" : ""}>近七天薄弱题</option></select></div><div class="field"><label for="random-distribution">随机刷题顺序</label><select id="random-distribution" data-filter="distribution"><option value="random">全部题目打乱</option><option value="balanced" ${query.get("distribution") === "balanced" ? "selected" : ""}>按大章节交替刷题</option></select></div><div class="field"><label for="practice-difficulty">五星难度</label><select id="practice-difficulty" data-filter="difficulty"><option value="">全部难度</option>${Object.entries(starLabels).map(([id,label])=>`<option value="${id}" ${query.get('difficulty')===id?'selected':''}>${'★'.repeat(Number(id))}${'☆'.repeat(5-Number(id))} · ${label}</option>`).join('')}<option value="unrated" ${query.get('difficulty')==='unrated'?'selected':''}>待标注</option></select></div><div class="field"><label for="practice-concept">逐题知识点</label><input class="input" id="practice-concept" data-filter="concept" value="${attr(query.get('concept') || '')}" placeholder="例如：函数奇偶性"></div><p class="format-note">难度采用 1～5 星建议，个人标注优先于编辑标注与自动初评。自动初评按知识点、题型及可识别解题要点估计，尚未经实测校准，可在学习标注中调整。备考范围的题答对即掌握，可选择“其实不会做”改记错题，后续保留少量间隔抽测；其他范围按连续两次确定答对筛选。</p></div>`;
}

export function practiceSetupHTML({ bank, state, filters, query, studyAids, filtersHTML,
  collectionRow, shownRows, practiceOptionsOpen, practiceProgressOpen }) {
  const questions = practicePool(bank, filters, state);
  const hasChapter = !!(filters.chapterId || filters.chapters?.length);
  const mixCount = studyAids.methodMixCount(bank);
  const mixChapters = studyAids.chapterMethodMixes(bank, questions, state.questionAnnotations);
  const mixOptions = [
    ...(mixCount ? [`<option value="integrals">高等数学 · ${studyAids.METHOD_MIX_TOPIC} · ${mixCount} 题</option>`] : []),
    ...mixChapters.map(item => `<option value="${attr(item.id)}">${esc(item.name)}</option>`),
  ];
  const progress = learningProgress(questions, state);
  const view = query.get("view") === "chapters" ? "chapters" : "questions";
  const listing = questionPage(questions, query);
  const advanced = !!(filters.type || filters.search || filters.status || filters.difficulty || filters.concept || query.get("distribution"));
  const href = (view) => { const next = new URLSearchParams(query); next.set("view", view); return "#/practice?" + next; };
  const chapterName = filters.chapters ? `已选 ${filters.chapters.length} 个章节` : getBankIndex(bank).chapters.get(filters.subjectId)?.get(filters.chapterId)?.name
    ?? bank.subjects.flatMap(s => s.chapters).find(c => c.id === filters.chapterId)?.name;
  const scopeSubject = filters.subjectId || bank.subjects.find(s => s.chapters.some(c => c.id === filters.chapterId))?.id || '';
  const card = studyAids.sectionKnowledgeCard(scopeSubject, filters.chapterId);
  const knowledgeURL = scopeSubject === 'xigai' ? knowledgeGroupURL('xigai')
    : card ? `#/reference?subject=${encodeURIComponent(scopeSubject)}&section=${encodeURIComponent(card.sectionId)}`
    : '#/reference?' + new URLSearchParams([...(scopeSubject ? [['subject',scopeSubject]] : []),...(filters.chapterId ? [['chapter',filters.chapterId]] : [])]);
  const resumeAction = state.practice ? 'resume-practice' : state.suspendedPractice ? 'resume-suspended-practice' : '';
  const resume = resumeAction ? button(`继续上次练习 ${icon("arrow", 14)}`, resumeAction, "", "btn glass-action practice-resume") : "";
  const directory = view === 'chapters';
  const batch = query.has('batch') ? Number(query.get('batch')) : hasChapter ? 0 : 10;
  const subjectName = getBankIndex(bank).subjects.get(scopeSubject)?.name ?? '全部科目';
  const overview = directory ? `<div class="directory-summary"><button type="button" class="directory-settings" aria-controls="practice-settings" aria-expanded="false">
    ${icon('settings',17)} <span>${esc(subjectName)} · ${esc(chapterName || '全部章节')}</span>
    <strong data-directory-size data-total="${questions.length}">${Math.min(questions.length,batch || questions.length)} 题</strong>${icon('chevron',14)}</button>
    <button type="button" class="btn primary directory-start" ${questions.length?'':'disabled'}>顺序练习</button></div>` : '';
  return `${head("章节练习", "选好科目与章节，就可以开始。")}
    <section class="card practice-start practice-setup" aria-label="选择练习范围">
      ${overview}<div id="practice-settings" class="practice-wizard" ${directory ? "hidden" : ""}>
        <section class="practice-wizard-step"><div class="practice-step-head"><h3><span class="practice-step-no">1</span> 选择范围</h3>
          ${button('常用练习', 'practice-presets', 'aria-haspopup="dialog"', 'btn small glass-action')}</div>
          ${filtersHTML(filters, true, "basic")}
          <details class="practice-options" ${advanced || practiceOptionsOpen ? "open" : ""}><summary>筛选与练习设置${advanced ? " · 已启用" : ""}</summary><div class="practice-options-body">${filtersHTML(filters, true, "advanced")}${practiceControls(query)}<p class="format-note question-count-note">${esc(questionCountDescription(questions))}</p></div></details>
          ${hasChapter ? '' : '<p class="format-note">选择至少一个大章或小节后即可随机刷题。</p>'}
          <p class="practice-next-hint">向下选择每组题量，再开始练习 ↓</p>
        </section>
        <section class="practice-wizard-step"><div class="practice-step-head"><h3><span class="practice-step-no">2</span> 确认并开始</h3>
          <a class="text-btn practice-knowledge-link" href="${attr(knowledgeURL)}">${icon("book",15)} ${scopeSubject === "xigai" ? "习概资料" : card ? "本小节知识卡" : "查看知识卡"}</a></div>
          <div class="practice-scope-summary"><strong>${esc(chapterName ?? getBankIndex(bank).subjects.get(filters.subjectId)?.name ?? "全部题目")}</strong><span>当前可练 ${questions.length.toLocaleString()} 题 · 可评分 ${questionCounts(questions).scorable.toLocaleString()} 题</span></div>
          ${roundPicker(questions.length, hasChapter, query)}
          <div class="practice-primary-actions">${button(`${icon("book", 17)} 顺序练习`, "start-practice", `data-mode="sequential" ${questions.length ? "" : "disabled"}`, "btn primary glass-action")}${button(`${icon("refresh", 17)} 随机刷题`, "start-practice", `data-mode="random" ${questions.length && hasChapter ? "" : "disabled"}`, "btn glass-action")}${resume}</div>
        </section>
      </div>
    </section>
    <nav class="practice-view-switch" aria-label="浏览练习内容"><a href="${attr(href("questions"))}" ${view === "questions" ? 'aria-current="page"' : ""}>题目列表</a><a href="${attr(href("chapters"))}" ${view === "chapters" ? 'aria-current="page"' : ""}>章节目录</a><a href="#/prepare" class="practice-prepare-link">${icon("target", 14)} 备考测评</a></nav>
    ${directory ? directoryHTML(bank, filters, query)
      : questions.length ? `<div class="section-head"><h2>题目列表 <small>第 ${listing.offset + 1}–${listing.offset + listing.rows.length} 题 · 共 ${questions.length} 题</small></h2></div>${practiceListHTML(listing, collectionRow, filters.search, shownRows)}`
       : card?.exercises?.length && !advanced
        ? empty("本小节有自编自测", "可到知识卡练习填空和解答，完成后展开核对推导。", `<a class="btn primary" href="${attr(knowledgeURL)}">打开小节自测</a>`)
        : empty("没有符合条件的题目", "请调整筛选，或返回全部题目。", '<a class="btn" href="#/practice">清除筛选</a>')}
    <nav class="final-exam-links final-exam-entry" aria-label="更多练习">${finalExamsLink()}${linearPracticeLink()}</nav>
    ${mixOptions.length ? `<section class="card method-mix-entry"><div class="field"><label for="method-mix-topic">${studyAids.METHOD_MIX_TITLE}</label><select id="method-mix-topic">${mixOptions.join('')}</select></div>${button('开始混练', 'start-method-mix', '', 'btn')}</section>` : ''}
    <details class="practice-progress" ${practiceProgressOpen ? "open" : ""}><summary><span>${icon("chevron", 13)} 学习进度</span><span>已完成 ${progress.completed} / ${progress.total} 题 · ${progress.completion}%</span></summary>${learningProgressCard(progress)}</details>`;
}

function directoryHTML(bank, filters, query) {
  const index = getBankIndex(bank);
  let selected = '';
  const subjects = bank.subjects.filter(s => !filters.subjectId || s.id === filters.subjectId);
  const rows = subjects.map(s => {
    const chapters = s.chapters.filter(ch => !ch.parentId);
    const focus = index.chapters.get(s.id).get(filters.chapterId);
    return `<section class="subject-chapters"><h3 class="subject-label">${esc(s.name)}</h3>
      <div class="chapter-grid">${chapters.map(c => {
        const key = JSON.stringify([s.id,c.id]);
        if ((focus?.parentId || focus?.id) === c.id) selected = key;
        const count = questionCounts(index.chapterQuestions.get(s.id).get(c.id)).total;
        return `<section class="chapter-card">
          <button type="button" data-directory-key="${attr(key)}" aria-expanded="false">
            ${s.id === 'xigai' ? xigaiIcon(c.id, 19) : ''}<span>${esc(c.name)}</span>${icon('chevron',14)}
          </button>
          <a class="chapter-title" href="${attr(directoryHref(query,s.id,c.id))}" aria-label="练习${attr(c.name)}"><span class="pill">${count} 题</span></a>
        </section>`;
      }).join('')}</div></section>`;
  }).join('');
  return `<section class="practice-directory" data-selected="${attr(selected)}">
    <div class="card directory-index">${rows}</div>
    <div class="card directory-detail" aria-live="polite"></div>
  </section>`;
}

function directoryHref(query, subject, chapter) {
  const next = new URLSearchParams({ subject, chapter });
  for (const key of ['batch','distribution','status','difficulty','type','concept','q'])
    if (query.has(key)) next.set(key,query.get(key));
  return '#/practice?' + next;
}

// Build only the active folder. Mobile and desktop share the same list node.
function mountDirectory(root, bank, directory) {
  const media = matchMedia('(max-width:800px)');
  const index = getBankIndex(bank);
  const detail = directory.querySelector('.directory-detail');
  const list = document.createElement('div');
  list.className = 'section-list';
  const query = new URLSearchParams(location.hash.split('?')[1]);
  const options = [...directory.querySelectorAll('[data-directory-key]')];
  const chooser = root.querySelector('.directory-settings');
  const wizard = root.querySelector('.practice-wizard');
  function toggleSettings(open) {
    chooser.setAttribute('aria-expanded', String(open));
    wizard.hidden = !open;
  }
  function activate(option) {
    for (const row of options) row.setAttribute('aria-expanded',String(row === option));
    directory.dataset.selected = option?.dataset.directoryKey || '';
    list.remove();
    if (!option) return;
    const [subject,id] = JSON.parse(option.dataset.directoryKey);
    const chapter = index.chapters.get(subject).get(id);
    const children = index.subjects.get(subject).chapters.filter(c => c.parentId === id);
    list.innerHTML = `<h3>${esc(chapter.name)}</h3>` + [chapter,...children].map(c => {
      const total = questionCounts(index.chapterQuestions.get(subject).get(c.id)).total;
      const selected = query.get('chapter') === c.id && query.get('subject') === subject;
      return `<a href="${attr(directoryHref(query,subject,c.id))}" ${selected?'aria-current="true"':''}>
        <span>${c === chapter?'练习整章':esc(c.name)}</span><small>${total} 题 ${icon('arrow',14)}</small></a>`;
    }).join('');
    (media.matches ? option.parentElement : detail).append(list);
    detail.scrollTop = 0;
  }
  function restore() {
    activate(options.find(row => row.dataset.directoryKey === directory.dataset.selected) || (media.matches ? null : options[0]));
  }
  chooser.addEventListener('click', () => toggleSettings(wizard.hidden));
  root.querySelector('.directory-start').addEventListener('click', () =>
    wizard.querySelector('[data-action="start-practice"][data-mode="sequential"]').click());
  directory.addEventListener('click',event => {
    const row = event.target.closest('[data-directory-key]');
    if (!row) return;
    activate(media.matches && row.getAttribute('aria-expanded') === 'true' ? null : row);
    if (media.matches && row.getBoundingClientRect().top < 120) row.scrollIntoView({block:'start',behavior:'instant'});
  });
  directory.addEventListener('directory-restore', () => {
    toggleSettings(chooser.getAttribute('aria-expanded') === 'true');
    restore();
  });
  media.addEventListener('change',restore);
  restore();
  return () => media.removeEventListener('change',restore);
}
