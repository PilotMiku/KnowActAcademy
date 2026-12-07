import { esc, attr } from './ui.mjs';
import { bindPlayers, documentTitle, player, reader } from './cet-reader.mjs';
import { examPapers } from './cet.mjs';

function setNumber(entry) {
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

function paperCard(level, date, number, entries) {
  const feature = examPapers[level];
  const graded = feature.date === date && feature.set === number;
  const papers = entries.filter(entry => ['真题PDF', '真题Word'].includes(entry.category));
  const analyses = entries.filter(entry => entry.category === '答案解析');
  const recordings = entries.filter(entry => entry.audio);
  const notes = entries.filter(entry => entry.category === '听力音频' && entry.text);
  const title = setTitle(number);
  const listening = recordings.map((entry, i) => player(recordings.length === 1 ? title + '听力' : title + '听力 ' + (i+1), entry.audio)).join('');
  return `<section class="cet-paper" data-set="${attr(number)}">
    <header><h3>${esc(title)}</h3>${number ? `<small>${graded ? '听力可判分' : recordings.length ? '有听力' : '本套暂无单独录音'}</small>` : ''}</header>
    <div class="cet-paper-links">
      ${textLinks(papers, '阅读试卷', graded ? feature.paper : undefined)}
      ${textLinks(analyses, '阅读解析', graded ? feature.analysis : undefined)}
      ${graded ? `<a class="cet-document-link" href="#/cet?level=${level}&amp;view=listening">进入听力答题</a>` : ''}
      ${notes.map(entry => reader(documentTitle(entry), entry.text)).join('')}
    </div>${listening}
  </section>`;
}

export function mountPaperSet(group, level, sets) {
  const target = group.querySelector('.cet-files');
  group.ontoggle = () => {
    if (!group.open) {
      target.querySelectorAll('audio').forEach(audio => audio.pause());
      return;
    }
    if (target.childElementCount) return;
    const ordered = [...sets.keys()].sort((a,b) => Number(!a) - Number(!b) || a.localeCompare(b));
    target.innerHTML = ordered.map(number => paperCard(level, group.dataset.date, number, sets.get(number))).join('');
    bindPlayers(target);
  };
}
