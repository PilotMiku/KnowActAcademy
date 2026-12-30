import { difficultyBadge } from './question-guidance.mjs';
import { favoriteButton } from './favorite-button.mjs';
import { textOnly } from "./core.mjs";
import { questionPreviewHTML } from './question-discovery.mjs';
import { getQuestionNote, mistakeReasons } from "./question-notes.mjs";
import { collectionQueue, collectionPageSlice, rootChapter } from "./study-planning.mjs";
import { icon, esc, attr, button, head, empty } from "./ui.mjs";

const sorts = [['priority', '复习优先'], ['due', '最早到期'], ['wrong', '错误次数'], ['bank', '题库顺序']];

function collectionFilter(name, label, options, current) {
  return `<div class="field">
    <label for="collection-${name}">${label}</label>
    <select id="collection-${name}" data-filter="${name}">
      ${options.map(([value, text]) => `<option value="${value}" ${current === value ? 'selected' : ''}>${text}</option>`).join('')}
    </select>
  </div>`;
}

function reviewChapters(bank, questions) {
  const groups = new Map();
  for (const q of questions) {
    const key = rootChapter(bank, q);
    if (!groups.has(key)) {
      const [subjectId, chapterId] = JSON.parse(key);
      groups.set(key, { subjectId, chapterId, questions: [] });
    }
    groups.get(key).questions.push(q);
  }
  const ordered = [];
  for (const subject of bank.subjects) {
    for (const chapter of subject.chapters) {
      const key = JSON.stringify([subject.id, chapter.id]);
      if (groups.has(key)) {
        ordered.push(groups.get(key));
        groups.delete(key);
      }
    }
  }
  return ordered.concat([...groups.values()]);
}

export function createCollectionPages({ getBank, getState, getFilters, route, subject, chapter, filtersHTML, names }) {
  const selections = { review: new Set(), favorites: new Set() };
  const compact = globalThis.matchMedia?.('(max-width: 700px)');
  compact?.addEventListener('change', () => {
    const panel = document.querySelector('.collection-filters');
    if (panel) panel.open = !compact.matches;
  });
  let listedIds = new Set();
  function collectionListing(mode, filters = getFilters(), query = route().query) {
    const bank = getBank(), sort = query.get('sort') || 'priority';
    const queue = collectionQueue(bank, filters, getState(), mode, sort);
    const chapters = mode === 'review' ? reviewChapters(bank, queue) : null;
    const questions = chapters ? chapters.flatMap(group => group.questions) : queue;
    return { questions, chapters, sort, page: collectionPageSlice(questions, query.get('page')) };
  }
  function collectionPageQuestions(mode) {
    return collectionListing(mode).page.items;
  }
  function selectedCollection(mode, questions = collectionListing(mode).questions) {
    return questions.filter(q => selections[mode]?.has(q.id));
  }
  function selectCollection(mode, id, checked) { if (checked) selections[mode]?.add(id); else selections[mode]?.delete(id); }
  function selectCollectionPage(mode, clear = false) {
    if (clear) selections[mode]?.clear();
    else for (const q of collectionPageQuestions(mode)) selections[mode]?.add(q.id);
  }
  function updateCollectionSelection(root, mode) {
    // Checking a box should not recompute the review schedule and sort the whole bank.
    const count = [...selections[mode]].filter(id => listedIds.has(id)).length;
    const summary = root.querySelector('[data-collection-selection-count]');
    if (summary) summary.textContent = `当前筛选已选 ${count} 题`;
    const practice = root.querySelector('[data-action="practice-selected"]');
    if (practice) practice.disabled = !count;
    for (const input of root.querySelectorAll('[data-collection-selected]'))
      input.checked = selections[mode]?.has(input.value) ?? false;
  }
  function collectionRow(q, i, mode, search) {
    const state = getState();
    const m = state.mistakes[q.id];
    const id = `data-id="${attr(q.id)}"`;
    const style = 'btn small glass-action';
    return `<article class="collection-item">
      ${selections[mode] ? `<label class="collection-select"><input type="checkbox" data-collection-selected data-mode="${mode}" value="${attr(q.id)}" ${selections[mode].has(q.id)?'checked':''} aria-label="选择第 ${i+1} 题"></label>` : `<span class="collection-number">${String(i + 1).padStart(2, "0")}</span>`}
      <div class="grow">
        <button class="text-btn collection-stem" data-action="show-question-preview" ${id}>${esc(q.sourceLabel || textOnly(q.stem))}</button>
        ${questionPreviewHTML(q, search)}
        <div class="collection-meta"><span>${esc(subject(q.subjectId)?.name)}</span><span>${esc(chapter(q))}</span><span>${names[q.type]}</span>${difficultyBadge(q, state.questionAnnotations)}${mode === "review" ? `<span>错过 ${m?.wrongCount ?? 0} 次</span>` : ""}</div>
      </div>
      <div class="collection-actions">
        ${button('预览', 'show-question-preview', id, style)}
        ${button(getQuestionNote(state, q.id) ? "已记笔记" : "笔记", "question-notes", id, style)}
        ${button("练一练", "practice-one", id, style)}
        ${mode === "favorites" ? favoriteButton(q.id, true, style) : mode === "review" ? button(icon("check", 17), "resolve-mistake", `${id} aria-label="标记已掌握" title="标记已掌握"`, style) : ""}
      </div>
    </article>`;
  }
  function reviewChapterCards(chapters, page, search) {
    const positions = new Map(page.items.map((q, i) => [q.id, page.offset + i]));
    return `<div class="review-chapters">${chapters.map((group, i) => {
      const questions = group.questions.filter(q => positions.has(q.id));
      if (!questions.length) return '';
      return `<section class="card review-chapter" aria-labelledby="review-chapter-${i}">
        <header class="review-chapter-header"><div><p class="muted">${esc(subject(group.subjectId)?.name)}</p><h2 id="review-chapter-${i}">${esc(chapter(group))}</h2></div><span class="muted">${group.questions.length} 道错题</span></header>
        ${questions.map(q => collectionRow(q, positions.get(q.id), 'review', search)).join('')}
      </section>`;
    }).join('')}</div>`;
  }
  function collectionPage(mode) {
    const isWrong = mode === "review", filters = getFilters(), query = route().query;
    const { questions, chapters, sort, page } = collectionListing(mode, filters, query);
    listedIds = new Set(questions.map(q => q.id));
    const selectedCount = selectedCollection(mode, questions).length;
    const active = Object.values(filters).filter(Boolean).length;
    const sortQuery = sort === 'priority' ? '' : '?sort=' + encodeURIComponent(sort);
    const reset = `<a href="#/${mode}${sortQuery}" class="btn small glass-action">清除筛选</a>`;
    const modeAttr = `data-mode="${mode}"`;
    const expanded = globalThis.document?.querySelector(`.collection-filters[data-mode="${mode}"]`)?.open ?? !compact?.matches;
    const pageLink = (number) => {
      const next = new URLSearchParams(query); next.set("page", number);
      return `#/${mode}?${next}`;
    };
    const summary = `<span class="muted">共 ${questions.length} 题 · 第 ${page.page} / ${page.pages} 页</span>`;
    const pagination = page.pages === 1 ? "" : `<nav class="collection-pagination flex" aria-label="题目分页">${page.page > 1 ? `<a class="btn small glass-action" href="${pageLink(page.page - 1)}">上一页</a>` : ""}${page.page < page.pages ? `<a class="btn small glass-action" href="${pageLink(page.page + 1)}">下一页</a>` : ""}</nav>`;
    const results = !questions.length
      ? `<section class="card">${active
        ? empty('没有符合筛选条件的题目', '调整筛选条件，或查看全部题目。', reset)
        : empty(isWrong ? "错题本，等待你的第一道题" : "把好题，留在这里", "在练习中积累需要复习的题目。", '<a class="btn primary glass-action" href="#/practice">去练习</a>')}</section>`
      : isWrong ? `<p class="review-page-summary">${summary}</p>${reviewChapterCards(chapters, page, filters.search)}${pagination}`
      : `<section class="card"><div class="collection-item">${summary}</div>${page.items.map((q, i) => collectionRow(q, page.offset + i, mode, filters.search)).join("")}${pagination}</section>`;
    const subtitle = isWrong ? '按大章分组，每次复习当前页的错题。' : '每次练习当前页的收藏题，也可以跨页勾选。';
    const sortLabel = sorts.find(([value]) => value === sort)?.[1] || sorts[0][1];
    return `${head(isWrong ? '错题本' : '我的收藏', subtitle)}
      <section class="card collection-tools">
        <details class="collection-filters" ${modeAttr} ${expanded ? 'open' : ''}>
          <summary>${icon('chevron', 16)} 筛选与排序 ${active ? `<span>已筛选 ${active} 项</span>` : ''}<small>${sortLabel}</small></summary>
          <div class="collection-filter-grid">
            ${filtersHTML(filters)}
            ${collectionFilter('reason', '错因', [['', '全部错因'], ...mistakeReasons], filters.reason)}
            ${collectionFilter('notes', '个人笔记', [['', '全部题目'], ['1', '已有文字笔记']], filters.notes ? '1' : '')}
            ${isWrong ? collectionFilter('repeated', '错误频次', [['', '全部错题'], ['1', '反复出错（至少 2 次）']], filters.repeated ? '1' : '') : ''}
            ${collectionFilter('sort', isWrong ? '章内排序' : '排序方式', sorts, sort)}
          </div>
        </details>
        <div class="collection-selection-controls" ${!questions.length && !active ? 'hidden' : ''}>
          <span data-collection-selection-count role="status" aria-live="polite">当前筛选已选 ${selectedCount} 题</span>
          ${active && questions.length ? reset : ''}
          ${button('选择本页', 'select-collection-page', `${modeAttr} ${questions.length ? '' : 'disabled'}`, 'btn small glass-action')}
          ${button('清空选择', 'clear-collection-selection', modeAttr, 'btn small glass-action')}
          ${button('练习所选题', 'practice-selected', `${modeAttr} ${selectedCount ? '' : 'disabled'}`, 'btn small glass-action')}
          ${button(icon('download', 15) + ' 打印稿', 'print-collection', `${modeAttr} title="导出所选 / 本页打印稿" aria-label="导出所选 / 本页打印稿" ${questions.length ? '' : 'disabled'}`, 'btn small glass-action')}
          ${questions.length ? button(isWrong ? '开始复习' : '练习收藏题', 'start-collection', modeAttr, 'btn small primary glass-action') : ''}
        </div>
      </section>
      ${results}`;
  }

  return { collectionRow, collectionPage, collectionPageQuestions, selectedCollection, selectCollection, selectCollectionPage, updateCollectionSelection };
}
