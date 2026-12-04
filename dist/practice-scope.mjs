import { changeScope, preparationTreeHTML, syncPreparationTree } from './preparation-scope.mjs';
import { attr, button, esc } from './ui.mjs';
import { filterQuestions, getBankIndex } from './core.mjs';

const chapterParam = 'scopeChapter';
const chapterInput = 'data-practice-chapter';

function subjectsInScope(bank, subjectId) {
  return bank.subjects.filter(subject => !subjectId || subject.id === subjectId);
}

export function practiceChapters(bank, query) {
  if (!query.has(chapterParam)) return undefined;
  const chosen = new Set(query.getAll(chapterParam));
  return subjectsInScope(bank, query.get('subject')).flatMap(subject => subject.chapters
    .filter(chapter => chosen.has(JSON.stringify([subject.id, chapter.id])))
    .map(chapter => ({ subjectId: subject.id, chapterId: chapter.id })));
}

export function clearPracticeChapters(query) {
  query.delete(chapterParam);
}

export function createPracticeScope({ getBank, getFilters, getQuery, getPool, startPractice, dialog, openDialog, go }) {
  let eligibleIds;

  function selectedInputs(container) {
    return [...container.querySelectorAll(`[${chapterInput}]:checked:not(:disabled)`)];
  }

  function selection() {
    return selectedInputs(dialog).map(input => ({
      subjectId: input.closest('[data-practice-subject]').dataset.practiceSubject,
      chapterId: input.value,
    }));
  }

  function updateSelectionCount() {
    const chapters = selection();
    const count = chapters.length;
    const bank = getBank(), subjectId = getFilters().subjectId;
    const index = getBankIndex(bank);
    const scoped = filterQuestions(bank, { subjectId, chapters:count ? chapters : undefined });
    const available = scoped.filter(q => eligibleIds.has(q.id)).length;
    dialog.querySelector('#practice-chapter-count').textContent = count ? `已选 ${count} 个章节` : '未选择章节';
    const names = chapters.map(row => index.chapters.get(row.subjectId).get(row.chapterId).name);
    if (names.length > 3) names.splice(3, names.length - 3, `另 ${count - 3} 项`);
    dialog.querySelector('#practice-chapter-names').textContent = count ? names.join('、')
      : subjectId ? `${index.subjects.get(subjectId)?.name ?? '当前科目'} · 全部章节` : '全部科目 · 全部章节';
    dialog.querySelector('#practice-chapter-questions').textContent = `范围内 ${scoped.length.toLocaleString()} 题 · 当前可练 ${available.toLocaleString()} 题`;
    dialog.querySelector('#practice-chapter-empty').hidden = !!available;
    dialog.querySelector('[data-action="clear-practice-chapters"]').disabled = !count;
    dialog.querySelector('[data-action="start-practice-from-scope"]').disabled = !available;
  }

  function open() {
    const bank = getBank(), filters = getFilters();
    eligibleIds = new Set(getPool({ ...filters, chapterId:'', chapters:undefined }).map(q => q.id));
    const groups = subjectsInScope(bank, filters.subjectId).filter(subject => subject.chapters.length).map(subject => ({
      subject,
      selected: filters.chapters?.filter(row => row.subjectId === subject.id).map(row => row.chapterId)
        ?? (filters.chapterId ? [filters.chapterId] : []),
    }));
    openDialog('多选练习章节', `<div class="exam-chapters practice-scope-picker" role="group" aria-label="练习章节" aria-describedby="practice-chapter-help">
      <p id="practice-chapter-help">勾选大章会包含下属全部小节，也可以展开后单独勾选小节。</p>
      <div class="practice-scope-layout"><div class="preparation-chapter-options">${groups.map(({ subject, selected }) => `<section data-practice-subject="${attr(subject.id)}">
        <h3>${esc(subject.name)}</h3>${preparationTreeHTML(bank, subject.id, selected, { attribute: chapterInput, includeQuestion: () => true })}
      </section>`).join('')}</div>
      <div class="practice-scope-choice">
        <div class="practice-scope-controls"><strong id="practice-chapter-count"></strong>${button('清空选择', 'clear-practice-chapters', '', 'btn small')}</div>
        <div class="practice-scope-details" role="status"><p id="practice-chapter-names"></p><p id="practice-chapter-questions"></p>
        <p id="practice-chapter-empty" hidden>当前范围和筛选条件下没有可练题目。</p></div>
      </div></div>
    </div>`, button('取消', 'close-dialog') + button('应用章节', 'apply-practice-chapters')
      + button('开始顺序练习', 'start-practice-from-scope', '', 'btn primary'));
    for (const [i, group] of [...dialog.querySelectorAll('[data-practice-subject]')].entries()) {
      const { subject, selected } = groups[i];
      syncPreparationTree(group, subject.chapters, selected, chapterInput);
    }
    updateSelectionCount();
  }

  function change(input) {
    const group = input.closest('[data-practice-subject]');
    const chapters = getBank().subjects.find(subject => subject.id === group.dataset.practiceSubject).chapters;
    const selected = changeScope(chapters, selectedInputs(group).map(input => input.value), input.value, input.checked);
    syncPreparationTree(group, chapters, selected, chapterInput);
    updateSelectionCount();
  }

  function clear() {
    const subjects = getBank().subjects;
    for (const group of dialog.querySelectorAll('[data-practice-subject]')) {
      const chapters = subjects.find(subject => subject.id === group.dataset.practiceSubject).chapters;
      syncPreparationTree(group, chapters, [], chapterInput);
    }
    updateSelectionCount();
  }

  function buildQuery(chapters) {
    const query = getQuery();
    query.delete('chapter');
    query.delete('page');
    clearPracticeChapters(query);
    for (const { subjectId, chapterId } of chapters) {
      query.append(chapterParam, JSON.stringify([subjectId, chapterId]));
    }
    return query;
  }

  function apply() {
    const query = buildQuery(selection());
    go('/practice' + (query.size ? '?' + query : ''));
  }

  function start() {
    const chapters = selection();
    const questions = getPool({ ...getFilters(), chapterId:'', chapters:chapters.length ? chapters : undefined });
    return startPractice(questions.map(q => q.id), 'sequential', false, buildQuery(chapters));
  }

  return { open, change, clear, apply, start };
}
