import { difficultyBadge } from './question-guidance.mjs';
import { favoriteButton } from './favorite-button.mjs';
import { textOnly } from "./core.mjs";
import { questionPreviewHTML } from './question-discovery.mjs';
import { getQuestionNote, mistakeReasons } from "./question-notes.mjs";
import { collectionQueue, collectionPageSlice, rootChapter } from "./study-planning.mjs";
import { icon, esc, attr, button, empty } from "./ui.mjs";

const sorts = [['priority', '复习优先'], ['due', '最早到期'], ['wrong', '错误次数'], ['bank', '题库顺序']];

function collectionFilter(name, label, options, current) {
  return `<div class="field">
    <label for="collection-${name}">${label}</label>
    <select id="collection-${name}" data-filter="${name}">
      ${options.map(([value, text]) => `<option value="${attr(value)}" ${current === value ? 'selected' : ''}>${esc(text)}</option>`).join('')}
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
    if (panel) panel.open = !compact.matches && panel.dataset.mode === "favorites";
  });
  let listedIds = new Set();
  function collectionListing(mode, filters = getFilters(), query = route().query) {
    const bank = getBank(), sort = query.get('sort') || 'priority';
    const queue = collectionQueue(bank, filters, getState(), mode, sort);
    const chapters = mode === 'review' ? reviewChapters(bank, queue) : null;
    const questions = chapters ? chapters.flatMap(group => group.questions) : queue;
    return { questions, chapters, sort, page: collectionPageSlice(questions, query.get('page')) };
  }
  function collectionPageQuestions(mode, groupKey) {
    const { chapters, page } = collectionListing(mode);
    if (!groupKey) return page.items;
    return chapters?.find(group => JSON.stringify([group.subjectId, group.chapterId]) === groupKey)?.questions ?? [];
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
    if (summary) summary.textContent = `已选 ${count} 题`;
    const batch = root.querySelector('.collection-batch');
    if (batch) {
      batch.toggleAttribute('data-selecting', count > 0);
      batch.querySelector('[data-batch-count]').textContent = `已选 ${count} 题`;
      batch.querySelector('[data-print-scope]').textContent = count ? '打印所选' : '打印本页';
    }
    const practice = root.querySelector('[data-action="practice-selected"]');
    if (practice) practice.disabled = !count;
    for (const input of root.querySelectorAll('[data-collection-selected]'))
      input.checked = selections[mode]?.has(input.value) ?? false;
  }
  function collectionRow(q, i, mode, search) {
    const state = getState();
    const m = state.mistakes[q.id];
    const note = getQuestionNote(state, q.id);
    const reason = mode === 'review' && mistakeReasons.filter(([id]) => note?.reasons.includes(id)).map(([,label]) => label).join('、');
    const lastAt = m?.lastAt && new Date(m.lastAt);
    const lastError = lastAt && Number.isFinite(lastAt.getTime())
      ? lastAt.toLocaleDateString('zh-CN', {month:'numeric', day:'numeric', ...(lastAt.getFullYear() !== new Date().getFullYear() ? {year:'numeric'} : {})}) : '';
    const id = `data-id="${attr(q.id)}"`;
    const style = 'btn small glass-action';
    return `<article class="collection-item">
      ${selections[mode] ? `<label class="collection-select"><input type="checkbox" data-collection-selected data-mode="${mode}" value="${attr(q.id)}" ${selections[mode].has(q.id)?'checked':''} aria-label="选择第 ${i+1} 题"></label>` : `<span class="collection-number">${String(i + 1).padStart(2, "0")}</span>`}
      <div class="grow">
        <button class="text-btn collection-stem" data-action="show-question-preview" ${id}>${esc(q.sourceLabel || textOnly(q.stem))}</button>
        ${questionPreviewHTML(q, search)}
        <div class="collection-meta"><span>${esc(subject(q.subjectId)?.name)}</span><span>${esc(chapter(q))}</span><span>${names[q.type]}</span>${difficultyBadge(q, state.questionAnnotations)}</div>
        ${mode === 'review' ? `<div class="mistake-history">
          <span title="${attr(reason)}">${esc(reason || '未标错因')}</span>
          ${lastError ? `<span>最近 ${lastError}</span>` : ''}
          <strong>错 ${m?.wrongCount ?? 0} 次</strong>
        </div>` : ''}
      </div>
      <div class="collection-actions">
        ${button('预览', 'show-question-preview', id, style)}
        ${button(note ? "已记笔记" : "笔记", "question-notes", id, style)}
        ${button(mode === "review" ? "重做" : "练一练", "practice-one", id, style)}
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
        <header class="review-chapter-header"><div><p class="muted">${esc(subject(group.subjectId)?.name)}</p><h2 id="review-chapter-${i}">${esc(chapter(group))}</h2></div><div class="chapter-redo"><span class="muted">${group.questions.length} 道错题</span>
          ${button('复习本章', 'review-chapter', `data-group="${attr(JSON.stringify([group.subjectId,group.chapterId]))}"`, 'btn small glass-action')}
        </div></header>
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
    const expanded = globalThis.document?.querySelector(`.collection-filters[data-mode="${mode}"]`)?.open ?? (!compact?.matches && !isWrong);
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
    const order = collectionFilter('sort', isWrong ? '章内排序' : '排序方式', sorts, sort);
    const heading = isWrong ? '错题本' : '我的收藏';
    const primaryFilters = isWrong ? `<div class="review-primary-filters">
      ${filtersHTML(filters, false, 'subject')}
      ${order}
      <span class="pill blue">待复习 ${questions.length} 题</span>
    </div>` : '';
    const count = `已选 ${selectedCount} 题`;
    return `<header class="page-head collection-heading">
        <div><h1>${heading}</h1><span class="pill blue" data-collection-selection-count role="status" aria-live="polite">${count}</span></div>
        <p class="subtitle">${isWrong ? '按大章归类，可复习本页、整章或勾选的错题。' : '可跨页勾选，练习或打印当前筛选范围内的题目。'}</p>
      </header>
      <section class="card collection-tools">
        ${primaryFilters}
        <details class="collection-filters" ${modeAttr} ${expanded ? 'open' : ''}>
          <summary>${icon('chevron', 16)} ${isWrong ? '更多筛选' : '筛选与排序'} ${active ? `<span>已筛选 ${active} 项</span>` : ''}${isWrong ? '' : `<small>${sorts.find(([value]) => value === sort)?.[1] || sorts[0][1]}</small>`}</summary>
          <div class="collection-filter-grid">
            ${filtersHTML(filters, true, isWrong ? 'collection' : 'all')}
            ${collectionFilter('reason', '错因', [['', '全部错因'], ...mistakeReasons], filters.reason)}
            ${collectionFilter('notes', '个人笔记', [['', '全部题目'], ['1', '已有文字笔记']], filters.notes ? '1' : '')}
            ${isWrong ? collectionFilter('repeated', '错误频次', [['', '全部错题'], ['1', '反复出错（至少 2 次）']], filters.repeated ? '1' : '') : order}
          </div>
        </details>
        <div class="collection-selection-controls" ${!questions.length ? 'hidden' : ''}>
          ${active && questions.length ? reset : ''}
          ${button('选择本页', 'select-collection-page', modeAttr, 'btn small glass-action')}
          <div class="collection-batch" ${selectedCount ? 'data-selecting' : ''}>
            <span data-batch-count>${count}</span>
            ${button('清空选择', 'clear-collection-selection', modeAttr, 'btn small glass-action')}
            ${button(icon('download', 15) + ` <span data-print-scope>${selectedCount ? '打印所选' : '打印本页'}</span>`, 'print-collection', `${modeAttr} title="导出所选 / 本页打印稿" aria-label="导出所选 / 本页打印稿"`, 'btn small glass-action')}
            ${button('练习所选', 'practice-selected', `${modeAttr} ${selectedCount ? '' : 'disabled'}`, 'btn small primary glass-action')}
          </div>
          ${questions.length ? button(isWrong ? '开始复习' : '练习本页', 'start-collection', `${modeAttr} aria-describedby="collection-page-size"`, 'btn small primary glass-action') : ''}
          <small class="collection-page-size" id="collection-page-size">本页 ${page.items.length} 题</small>
        </div>
      </section>
      ${results}`;
  }

  return { collectionRow, collectionPage, collectionPageQuestions, selectedCollection, selectCollection, selectCollectionPage, updateCollectionSelection };
}
