import { getBankIndex } from './core.mjs';
import { practiceChapters } from './practice-scope.mjs';
import { attr, esc } from './ui.mjs';

const fields = ['subject', 'chapter', 'type', 'q', 'status', 'difficulty', 'concept', 'distribution', 'batch'];
const statuses = new Map([['unseen', '只练未做题'], ['unmastered', '只练未掌握题'], ['fragile', '最近答错或拿不准'], ['weekly', '近七天薄弱题']]);

// Store only the choices. Never restore a page number, session, answer or draw.
export function presetQuery(query) {
  const saved = new URLSearchParams();
  for (const key of fields) if (query.get(key)) saved.set(key, query.get(key));
  if (query.has('scopeChapter')) {
    saved.delete('chapter');
    for (const id of new Set(query.getAll('scopeChapter'))) saved.append('scopeChapter', id);
  }
  return saved;
}

export function describePreset(bank, query, names) {
  const index = getBankIndex(bank);
  const subject = query.get('subject'), chapter = query.get('chapter');
  const scope = practiceChapters(bank, query);
  const options = subject ? [index.subjects.get(subject)].filter(Boolean) : bank.subjects;
  const single = chapter && options.flatMap(s => s.chapters).find(c => c.id === chapter);
  if (!options.length || (chapter && !single) || (scope && (!scope.length || scope.length !== query.getAll('scopeChapter').length)))
    return '';
  const size = query.get('batch') ?? (single || scope ? '0' : '10');
  const difficulty = query.get('difficulty');
  const chapters = scope?.map(c => index.chapters.get(c.subjectId).get(c.chapterId).name);
  const label = chapters && (chapters.length > 2 ? chapters[0] + ' 等 ' + chapters.length + ' 章' : chapters.join('、'));
  return [
    subject ? options[0].name : '全部科目', label || single?.name, names[query.get('type')],
    statuses.get(query.get('status')), difficulty && (difficulty === 'unrated' ? '待标注' : difficulty + ' 星'),
    query.get('concept'), query.get('q') && '“' + query.get('q') + '”',
    query.get('distribution') === 'balanced' && '按章交替', size === '0' ? '连续练习' : '每组 ' + size + ' 题',
  ].filter(Boolean).join(' · ');
}

export function showPracticePresets({ bank, query, names, openDialog, dialog, go }) {
  const key = 'zhixing-practice-presets:' + new URL('./', location.href).pathname;
  const choices = presetQuery(query);
  const summary = describePreset(bank, choices, names);
  let entries;
  try {
    const items = JSON.parse(localStorage.getItem(key) || '[]');
    entries = items.filter(item => typeof item?.name === 'string' && typeof item.query === 'string');
  } catch {
    openDialog('常用练习', '<p>无法读取常用练习，请检查浏览器存储设置。</p>');
    return;
  }
  openDialog('常用练习', '<div class="practice-presets"></div>');
  const container = dialog.querySelector('.practice-presets');
  let editing = null;

  function render() {
    const name = editing?.name || '';
    const description = editing ? describePreset(bank, presetQuery(new URLSearchParams(editing.query)), names) : summary;
    container.innerHTML = `<form>
      <label for="preset-name">${editing ? '修改名称' : '保存当前设置'}</label>
      <p>${esc(description || '当前范围不可用')}</p>
      <div class="preset-actions"><input class="input" id="preset-name" maxlength="40" autocomplete="off"
        placeholder="给练习起个名字" required value="${attr(name)}">
        ${editing ? '<button type="button" class="text-btn" data-cancel>取消</button>' : ''}
        <button class="btn primary glass-action" type="submit" ${description ? '' : 'disabled'}>保存</button></div>
      <p role="alert"></p></form>
      <p class="preset-tip">只保存在此浏览器。套用后可调整范围，再开始练习。</p>
      <div class="preset-list">${entries.map((entry, i) => {
        const label = describePreset(bank, presetQuery(new URLSearchParams(entry.query)), names);
        return `<article data-index="${i}"><strong>${esc(entry.name)}</strong>
          <p>${esc(label || '题库已变化，原科目或章节不可用')}</p>
          <div class="preset-actions">
            <button type="button" class="btn small glass-action" data-apply ${label ? '' : 'disabled'}>套用</button>
            <button type="button" class="text-btn" data-rename>改名</button>
            <button type="button" class="text-btn" data-delete>删除</button>
          </div></article>`;
      }).join('')}</div>`;
  }

  function fail(message) {
    const error = container.querySelector('[role=alert]');
    error.textContent = message;
    error.scrollIntoView({block:'nearest'});
  }

  function save(rows) {
    try { localStorage.setItem(key, JSON.stringify(rows)); }
    catch { fail('保存失败，请检查浏览器可用空间。'); return; }
    entries = rows;
    editing = null;
    render();
    container.querySelector('[data-apply]')?.focus({preventScroll:true});
  }

  container.addEventListener('submit', event => {
    event.preventDefault();
    const name = container.querySelector('#preset-name').value.trim();
    if (!name) return fail('请输入练习名称。');
    if (entries.some(item => item !== editing && item.name === name)) return fail('已有同名练习，请换个名称。');
    const updated = { name, query:editing?.query ?? choices.toString() };
    save([updated, ...entries.filter(item => item !== editing)]);
  });
  container.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.hasAttribute('data-cancel')) { editing = null; render(); return; }
    const item = entries[target.closest('article')?.dataset.index];
    if (!item) return;
    if (target.hasAttribute('data-apply')) {
      const saved = presetQuery(new URLSearchParams(item.query));
      go('/practice' + (saved.size ? '?' + saved : ''));
    } else if (target.hasAttribute('data-rename')) {
      editing = item;
      render();
      const field = container.querySelector('#preset-name');
      field.focus();
      field.select();
    } else if (target.hasAttribute('data-delete')) {
      if (target.dataset.delete === 'confirm') save(entries.filter(entry => entry !== item));
      else { target.dataset.delete = 'confirm'; target.textContent = '确认删除'; }
    }
  });
  render();
}
