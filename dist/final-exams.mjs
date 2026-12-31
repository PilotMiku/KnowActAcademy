import { attr, button, esc, head, icon } from './ui.mjs';
import { fetchJSON } from './resources.mjs';

export const FINAL_EXAMS_URL = '#/final-exams';
const subjects = { calculus: '高等数学（上）', linear: '线性代数' };
const terms = { fall: '秋季', spring: '春季' };
const parts = { paper: '试卷', answers: '参考答案', solutions: '自编参考答案', combined: '题答合订' };

export const finalExamsLink = () => `<a class="btn glass-action" href="${FINAL_EXAMS_URL}">${icon('exam', 15)} 历年期末真题</a>`;

function paperTitle(paper) {
  return [subjects[paper.subject], paper.year, terms[paper.term], paper.version && paper.version + ' 卷'].filter(Boolean).join(' · ');
}

function directoryURL(subject, year) {
  const query = new URLSearchParams();
  if (subject) query.set('subject', subject);
  if (year) query.set('year', year);
  return FINAL_EXAMS_URL + (query.size ? '?' + query : '');
}

function paperURL(paper, part, page = 1, mode = '') {
  const query = new URLSearchParams({ part });
  if (page > 1) query.set('page', String(page));
  if (mode) query.set('mode', mode);
  return `${FINAL_EXAMS_URL}/${paper.id}?${query}`;
}

function entryPart(paper) {
  return paper.parts.paper ? 'paper' : 'combined';
}

function directory(data, query) {
  const subject = Object.hasOwn(subjects, query.get('subject')) ? query.get('subject') : '';
  const scope = subject ? data.papers.filter(paper => paper.subject === subject) : data.papers;
  const years = [...new Set(scope.map(paper => paper.year))].sort().reverse();
  const year = years.includes(query.get('year')) ? query.get('year') : '';
  const papers = scope.filter(paper => !year || paper.year === year).sort((a, b) => b.year.localeCompare(a.year)
    || a.subject.localeCompare(b.subject) || a.term.localeCompare(b.term) || a.version.localeCompare(b.version));
  const byYear = new Map();
  for (const paper of papers) {
    if (!byYear.has(paper.year)) byYear.set(paper.year, []);
    byYear.get(paper.year).push(paper);
  }
  const compact = matchMedia('(max-width: 760px)').matches;
  return `${head('历年期末真题', '东北大学高等数学（上）与线性代数试卷。', '<a class="btn" href="#/practice">章节练习</a>')}
    <section class="card final-exam-index">
      <div class="final-exam-tools">
        <nav class="final-exam-links" aria-label="科目筛选">${[['', '全部科目'], ...Object.entries(subjects)].map(([id, title]) => `<a class="btn small ${id === subject ? 'primary' : ''}" href="${attr(directoryURL(id))}" ${id === subject ? 'aria-current="page"' : ''}>${title}</a>`).join('')}</nav>
        <label>学年
          <select class="input" data-final-exam-year>
            <option value="${attr(directoryURL(subject))}">全部学年</option>
            ${years.map(value => `<option value="${attr(directoryURL(subject, value))}" ${value === year ? 'selected' : ''}>${esc(value)}</option>`).join('')}
          </select>
        </label>
      </div>
      <p class="muted" role="status">共 ${papers.length} 套</p>
      ${[...byYear].map(([name, group], index) => `
      <details class="final-exam-year" data-date="final-${attr(name)}" ${!compact || !index ? 'open' : ''}>
        <summary>${esc(name)} 学年 <small>${group.length} 套</small></summary>
        <ul class="final-exam-list">
        ${group.map(paper => {
          const section = entryPart(paper);
          const status = paper.parts.combined ? '题答合订' : paper.parts.solutions ? '有自编参考答案'
            : paper.parts.answers ? '有参考答案' : '暂无参考答案';
          const label = [subjects[paper.subject], terms[paper.term], paper.version && paper.version + ' 卷'].filter(Boolean).join(' · ');
          return `<li><div><a aria-label="${attr(paperTitle(paper))}" href="${attr(paperURL(paper, section))}">${esc(label)}</a><p class="muted">${status}</p></div>
            <a class="btn small" href="${attr(paperURL(paper, section))}" aria-label="${attr(paperTitle(paper) + ' · ' + parts[section])}">${section === 'paper' ? '查看试卷' : '查看合订卷'}</a></li>`;
        }).join('')}
        </ul>
      </details>`).join('')}
    </section>`;
}

function renderLine(line) {
  if (line[0][0] === 'fig') {
    const [, caption, scan] = line[0];
    return `<img class="final-exam-figure" src="data:image/webp;base64,${attr(scan)}" alt="${attr(caption)}">`;
  }
  const standalone = line.length === 1 && line[0][0] !== 't';
  const position = line[0][0] === 't' ? line[0][1].trimStart() : '';
  const rowClass = standalone ? ' final-exam-equation'
    : position.startsWith('校注：') ? ' format-note'
    : /^[一二三四五六七八九十]+[、.．]/u.test(position) ? ' final-exam-section'
    : /^(?:\d{1,2}[、.．](?!\d)|[（(]\d{1,2}[）)])/u.test(position) ? ' final-exam-item' : '';
  const content = line.map(([kind, text, scan], index) => {
    const previous = line[index - 1];
    if (kind === 't') {
      const space = previous?.[0] === 't' && /[a-z0-9]$/i.test(previous[1]) && /^[a-z0-9]/i.test(text) ? ' ' : '';
      // A full-width separator at the end of a wrapped line can overflow the paper.
      // Keep the spaces inside answer blanks such as （　　） and ［　　］.
      return space + esc(text.replace(/　(?=（[A-D\d]+）|(?:[A-D]|\d+)\. )/gu, ' '));
    }
    if (kind === 'u') return `<span class="final-exam-formula"><img class="final-exam-formula-scan" src="data:image/webp;base64,${attr(scan)}" alt="公式原图，转写待核" loading="lazy"></span>`;
    const formula = standalone ? `\\[${esc(text)}\\]` : `\\(${esc(text)}\\)`;
    const uncertain = kind === 'r' ? ' final-exam-uncertain' : '';
    const title = kind === 'r' ? ' title="公式识别存疑，可对照扫描"' : '';
    return `<span class="final-exam-formula${uncertain}"${title}>${formula}</span>`;
  }).join('');
  return `<p class="final-exam-line${rowClass}">${content}</p>`;
}

function answerColumns(columns) {
  return columns.map(column => {
    let previous = '';
    return column.map(line => {
      const cleaned = line.map(([kind, text, ...rest]) => [kind, kind === 't'
        ? text.replace(/注意：请标明小题号，用黑色笔在答题区作答，超出答题区的答案无效。/gu, '')
          .replace(/主观题答题区/gu, '') : text, ...rest]).filter(([kind, text]) => kind !== 't' || text.trim());
      const plain = cleaned.every(([kind]) => kind === 't') ? cleaned.map(([, text]) => text).join('').trim() : '';
      if (/^(?:学号|答题纸|第\s*页)$/u.test(plain)) return [];
      if (plain === '【解析】' && previous === plain) return [];
      if (cleaned.length) previous = plain;
      return cleaned;
    });
  });
}

function renderPageText(page, answer = false) {
  if (answer && !page.reviewed) page = { ...page, columns: answerColumns(page.columns) };
  if (!page.columns.some(column => column.some(line => line.length)))
    return '<p>本页转写内容为空，请查看原扫描。</p>';
  const markdown = page.columns.map(column => column.map(line => line.map(([kind, text]) => {
    if (kind === 't') return text;
    if (kind === 'fig') return `〔原卷插图 · ${text}〕`;
    if (kind === 'u') return text ? `〔原式待核〕 \`$${text}$\`` : '〔原式待核〕';
    return line.length === 1 ? `$$${text}$$` : `$${text}$`;
  }).join(page.reviewed ? '' : ' ')).join('\n')).join('\n\n');
  return `${page.columns.filter(column => column.length).map(column =>
    `<div class="final-exam-transcript rich">${column.filter(line => line.length).map(renderLine).join('')}</div>`).join('')}
    <details class="final-exam-latex"><summary>文字与 LaTeX 源码</summary><pre>${esc(markdown)}</pre></details>`;
}

function paperView(paper, body, query) {
  const requested = query.get('part');
  const kind = Object.hasOwn(body.parts, requested) ? requested : entryPart(paper);
  const pages = body.parts[kind];
  const requestedPage = Number(query.get('page'));
  const index = Number.isSafeInteger(requestedPage) ? Math.min(pages.length, Math.max(requestedPage, 1)) : 1;
  const page = pages[index - 1];
  const solved = kind === 'solutions';
  const scan = !solved && query.get('mode') === 'scan';
  const scanURL = `./final-exam-source/${page.source}/${page.number}.webp`;
  const pdfURL = `./final-exam-source/${page.source}.pdf#page=${page.number}`;
  const sourceIncludesAnswers = kind === 'paper' && body.parts.answers?.some(item => item.source === page.source);
  const prevNext = () => pages.length > 1 ? `<nav class="final-exam-pages" aria-label="${solved ? '答案翻页' : '试卷翻页'}">
    ${index > 1 ? `<a class="btn" href="${attr(paperURL(paper, kind, index - 1, scan ? 'scan' : ''))}">上一页</a>` : ''}
    <span>第 ${index} / ${pages.length} 页</span>
    ${index < pages.length ? `<a class="btn" href="${attr(paperURL(paper, kind, index + 1, scan ? 'scan' : ''))}">下一页</a>` : ''}
  </nav>` : '';
  // An answer book may have fewer pages. Clamp for reading, but preserve the
  // original page when switching straight back to the other part.
  const tabURL = key => paperURL(paper, key,
    Number.isSafeInteger(requestedPage) ? requestedPage : index, scan && key !== 'solutions' ? 'scan' : '');
  return `${head(esc(paperTitle(paper)), '', `<a class="btn" data-return-directory href="${attr(directoryURL(paper.subject))}">返回真题目录</a>`)}
    <section class="card final-exam-paper${solved || kind === 'answers' ? ' final-exam-solution' : ''}">
      <div class="final-exam-tools final-reader-tools">
        <strong>${esc([paper.year, terms[paper.term], paper.version && paper.version + ' 卷'].filter(Boolean).join(' · '))}</strong>
        <nav class="final-exam-links" aria-label="试卷和答案">${Object.entries(parts).filter(([key]) => body.parts[key]).map(([key, title]) =>
    `<a class="btn small ${key === kind ? 'primary' : ''}" href="${attr(tabURL(key))}" ${key === kind ? 'aria-current="page"' : ''}>${title}</a>`).join('')}</nav>
        ${prevNext()}
        <details class="final-view-mode" ${matchMedia('(max-width: 760px)').matches ? '' : 'open'}>
        <summary>查看方式</summary>
        <nav class="final-exam-links" aria-label="查看方式">
          ${solved ? '' : `<a class="btn small ${scan ? '' : 'primary'}" href="${attr(paperURL(paper, kind, index))}" ${scan ? '' : 'aria-current="page"'}>转写稿</a>
          <a class="btn small ${scan ? 'primary' : ''}" href="${attr(paperURL(paper, kind, index, 'scan'))}" ${scan ? 'aria-current="page"' : ''}>本页扫描</a>`}
          <a class="btn small" href="${attr(pdfURL)}" target="_blank" rel="noopener">${solved ? '对应原卷 PDF' : sourceIncludesAnswers ? '原 PDF（含答案）' : '原 PDF'}</a>
        </nav></details>
      </div>
      ${kind === 'combined' ? '<p class="format-note">这份原卷包含参考答案，可能与题目同页。</p>' : kind === 'paper' && !body.parts.answers && !body.parts.solutions ? '<p class="format-note">暂无参考答案。</p>' : ''}
      ${solved ? '<p class="format-note">本站自编解答，页码和题号对应原卷。</p>' : scan ? '' : page.reviewed
        ? `<p class="format-note">${kind === 'paper' ? '本页题面已对照原扫描校对。' : '本页已对照原扫描校对，部分解答有精简。完整步骤见本页扫描。'}</p>`
        : '<p class="format-note">OCR 转写稿待逐题校对。带点线的公式存疑，无法排版处保留原图。</p>'}
      ${scan ? `<a href="${attr(scanURL)}" class="final-exam-scan" target="_blank" rel="noopener"><img src="${attr(scanURL)}" alt="${attr(paperTitle(paper) + ' · 原 PDF 第 ' + page.number + ' 页')}"></a>` : renderPageText(page, solved || kind === 'answers')}
      ${prevNext()}
    </section>`;
}

export function createFinalExamsPage(refresh) {
  const requests = new Map();
  function load(path) {
    if (!requests.has(path)) {
      const entry = {};
      requests.set(path, entry);
      fetchJSON(path).then(data => { entry.data = data; }, error => { entry.error = error; }).then(refresh);
    }
    return requests.get(path);
  }
  function loading(entry) {
    return `<section class="card question-placeholder" role="${entry.error ? 'alert' : 'status'}">${entry.error
      ? `<p>${esc(entry.error.message)}</p>${button('重新加载', 'reload-final-exams', '', 'btn primary')}`
      : '<p>正在加载历年真题…</p>'}</section>`;
  }
  function page({ parts: [, id], query }) {
    const index = load('./data/final-exams.json');
    if (!index.data) return loading(index);
    if (!id) return directory(index.data, query);
    const selected = index.data.papers.find(paper => paper.id === id);
    if (!selected) return head('未找到试卷', '', `<a class="btn" href="${FINAL_EXAMS_URL}">返回真题目录</a>`);
    const body = load(`./final-exams/${selected.id}.${selected.revision}.json`);
    return body.data ? paperView(selected, body.data, query) : loading(body);
  }
  return { page, retry: () => {
    for (const [path, entry] of requests) if (entry.error) requests.delete(path);
    refresh();
  } };
}
