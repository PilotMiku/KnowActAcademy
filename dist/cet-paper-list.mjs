import { recordingPanel, bindRecordings } from './cet6-audio.mjs';
import { supplementSessions, supplementHeader, supplementRow, missingAnalysis, checkAnswers } from './cet6-supplements.mjs';
import { esc, attr } from './ui.mjs';
import { bindPlayers, documentTitle, player, reader } from './cet-reader.mjs';
import { examPapers } from './cet.mjs';

export function setNumber(entry) {
  if (entry.category === '听力音频' && !entry.audio) return '';
  const stem = entry.name.replace(/\.[^.]+$/, '');
  const numeric = stem.match(/^cet[46]_\d{4}_\d{2}_([1-3](?:-[1-3])?)(?:_ans)?$/i);
  if (numeric) return numeric[1];

  const range = stem.match(/第([1-3])、([1-3])套/);
  if (range) return range[1] + '-' + range[2];

  const number = stem.match(/第([一二三123])套|卷([一二三123])|[（(]([一二三123])[）)]|(?:音频|真题)([1-3])$/);
  const value = number?.slice(1).find(Boolean);
  if (value) return {一:'1',二:'2',三:'3'}[value] ?? value;

  // An audio file may say 全1套 even when this exam date has several papers.
  if (entry.audio) return '';
  if (stem.includes('全1套')) return '1';
  return stem.includes('全3套') ? 'all' : '';
}

function setTitle(number) {
  if (!number) return '考次通用资料';
  if (number === 'all') return '全 3 套合卷';
  return number.includes('-')
    ? '第 ' + number.replace('-', '、') + ' 套合卷'
    : '第 ' + number + ' 套';
}

export function paperSessions(entries, level) {
  const sessions = new Map();
  for (const entry of entries) {
    if (entry.level !== level) continue;
    if (!sessions.has(entry.date)) sessions.set(entry.date, new Map());
    const sets = sessions.get(entry.date);
    const number = setNumber(entry);
    if (!sets.has(number)) sets.set(number, []);
    sets.get(number).push(entry);
  }
  if (level === 'cet6') supplementSessions(sessions);
  return sessions;
}

function textLinks(entries, action, preferred) {
  if (!entries.length) return '';
  const primary = entries.find(entry => entry.text === preferred) ?? entries[0];
  const alternatives = entries.filter(entry => entry.text !== primary.text);
  return reader(action, primary.text) + (alternatives.length ? `
    <details class="cet-alternate"><summary>${action === '阅读解析' ? '更多解析' : '更多试卷转写'}</summary>
    ${alternatives.map(entry => reader(documentTitle(entry), entry.text)).join('')}</details>` : '');
}

function paperCard(level, date, number, entries, listeningSets = []) {
  if (entries[0].topic) return supplementRow(date, number, entries[0]);
  const feature = examPapers[level];
  const listenSet = listeningSets.find(item => item.level === level && item.date === date && item.set === number);
  const graded = feature.date === date && feature.set === number;
  const papers = entries.filter(entry => ['真题PDF', '真题Word'].includes(entry.category));
  const analyses = entries.filter(entry => entry.category === '答案解析');
  const recordings = entries.filter(entry => entry.audio);
  const notes = entries.filter(entry => entry.category === '听力音频' && entry.text);
  const title = setTitle(number);
  const listening = recordings.map((entry, i) => player(recordings.length === 1 ? title + '听力' : title + '听力 ' + (i+1), entry.audio)).join('');
  return `<section class="cet-paper cet-paper-row" data-set="${attr(number)}">
    <div class="cet-paper-set"><strong>${esc(title)}</strong>${number ? `<small>${graded ? '听力可判分' : recordings.length ? '有听力' : '暂无单独录音'}</small>` : ''}</div>
    <div class="cet-paper-links">
      ${textLinks(papers, '阅读试卷', graded ? feature.paper : undefined)}
      ${textLinks(analyses, '阅读解析', graded ? feature.analysis : undefined)}
      ${level === 'cet6' && !analyses.length ? missingAnalysis(date, number) : ''}
      ${listenSet ? `<a class="cet-document-link" href="#/cet?level=${level}&amp;view=listening&amp;set=${attr(listenSet.id)}">进入听力答题</a>` : graded ? `<a class="cet-document-link" href="#/cet?level=${level}&amp;view=listening">进入听力答题</a>` : ''}
      ${notes.map(entry => reader(documentTitle(entry), entry.text)).join('')}
    </div>
    <div class="cet-paper-audio">${listening || '<span class="cet-paper-none">—</span>'}</div>
  </section>`;
}

export function mountPaperSet(group, level, sets, options = {}) {
  const target = group.querySelector('.cet-files');
  let rendered = false;
  const render = () => {
    if (rendered) return;
    const date = group.dataset.date;
    const ordered = [...sets.keys()];
    if (date !== '2026.12') ordered.sort((a,b) => Number(!a) - Number(!b) || a.localeCompare(b));
    const head = sets.get(ordered[0])[0].topic ? '' : target.querySelector('.cet-files-head')?.outerHTML || '';
    target.innerHTML = (level === 'cet6' ? supplementHeader(date) + recordingPanel(date) : '') + head +
      ordered.map(number => paperCard(level, date, number, sets.get(number), options.listeningSets || [])).join('');
    bindPlayers(target);
    bindRecordings(target);
    rendered = true;
  };
  group.ontoggle = () => {
    if (group.open) render();
    else target.querySelectorAll('audio').forEach(audio => audio.pause());
  };
  target.addEventListener('input', event => {
    if (!event.target.matches('[data-check] label input')) return;
    const row = event.target.closest('[data-check]');
    if (row) row.querySelector('[role=status]').textContent = checkAnswers(row.dataset.check, event.target.value);
  });
  return render;
}
