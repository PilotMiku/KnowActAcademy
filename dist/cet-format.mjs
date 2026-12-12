import { esc } from './ui.mjs';

/**
 * Turn the raw text lifted out of a CET paper into structured, typeset blocks.
 *
 * The source text keeps the geometry of the printed page: hard wraps, options
 * set in two columns, Chinese margin notes interleaved with English body copy.
 * The parser rebuilds paragraphs, questions, option grids, word banks,
 * vocabulary lists and answer explanations from those signals.
 */

const CJK = /[\u3400-\u9fff]/g;
const LATIN = /[A-Za-z]/g;

const RE_PART = /^(Part\s+[IVX]+)\b[\s.．:：]*(.*)$/i;
const RE_SECTION = /^(Section\s+[A-C])\b[\s.．:：]*(.*)$/i;
const RE_DIRECTION = /^(Directions?)\s*[:：]\s*(.*)$/i;
const RE_QUESTION = /^(\d{1,3})(?:[.．]\s+|[.．](?=[A-O][)）.、])|[、)）]\s*)(\S.*)$/;
const RE_OPTION_MARK = /(^|\s{2,})([A-O])\s*[)）.、](?:\s+|(?=[\u4e00-\u9fff0-9]))/g;
const RE_RUNNING_HEAD = /^[•·◎●○◇◆※\s]*\d{4}\s*年.*(真题|解析|考试|试题).*\s+\d{1,3}$/;
const RE_PAGE_NUMBER = /^[-—–\s]*\d{1,3}[-—–\s]*$/;
const RE_GROUP = /^Questions?\s+\d+[^.]{0,40}\b(?:are|is)\s+based\s+on/i;
const RE_EXPLAIN = /^(?:解\s*[→+•·.、\-:：]|详解\s*[:：]|分析\s*[:：])\s*/;
const RE_LOCATE = /^(?:定\s*[→+•·.、\-:：]|定位\s*[:：])\s*/;
const RE_VOCAB = /^([A-Za-z][A-Za-z'’\-]*(?:\s+[A-Za-z'’\-]+){0,4})\s{1,3}([\u4e00-\u9fff（(][^\n]{0,44})$/;
const RE_BANK_BULLET = /^[•·]\s*([a-z][A-Za-z'’\-]{2,22})$/;
const RE_MARK_HEAD = /^[•·◎●○◇◆※]/;
const RE_CN_HEAD_END = /(译文|词汇|句型|解析|概览|导语|范文|点评|审题|思路|回顾|详解|注释|译注|精析|答案|原文|翻译|要点|技巧)$/;
const RE_EDGE_MARKS = /^[•·◎●○◇◆※\s]+|[•·◎●○◇◆※・\s]+$/g;

function scriptOf(line) {
  const cjk = (line.match(CJK) || []).length;
  const latin = (line.match(LATIN) || []).length;
  return cjk > latin ? 'cjk' : 'latin';
}

function visibleLength(line) {
  return line.replace(/\s+/g, '').length;
}

function isBlank(line) {
  return !line.trim();
}

function joinLines(lines, script) {
  let out = '';
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (!out) { out = line; continue; }
    if (/[A-Za-z]-$/.test(out) && /^[a-z]/.test(line)) out = out.slice(0, -1) + line;
    else if (/[A-Za-z0-9.,;:!?]["'”’)\]]?$/.test(out) && /^[A-Za-z0-9“"'(]/.test(line)) out += ' ' + line;
    else out += line;
  }
  return out;
}

/** Repair the OCR slips that change the meaning of a line's opening. */
function normalizeLine(line) {
  return line
    .replace(/^Part\s*[Il1][oO0]\b/, 'Part I')
    .replace(/^Section\s*([ABC])[Il1l]$/, 'Section $1')
    .replace(/([。？！；：])\s*([A-O])\s*[)）.、]\s*/g, '$1   $2) ')
    .replace(/[[［|]\s*[Il]\s*(\d{1,2})\s*[\]］|]/g, '[1$1]')
    .replace(/^[Il](\d)\s*[\]］]/, '[1$1]')
    .replace(/^(\d{1,2})\s*[\]］]/, '[$1]')
    .replace(/\b[1l]wo\b/g, 'Two')
    .replace(/\b[1l]hree\b/g, 'Three')
    .replace(/[ \t]+$/, '');
}

/** Split "1. A) foo   C) bar" into a question number, a stem and option cells. */
function parseMarkers(line) {
  const trimmed = line.replace(/\t/g, '   ').trim();
  let number = null;
  let rest = trimmed;
  const q = trimmed.match(RE_QUESTION);
  if (q && !/^\d/.test(q[2])) {
    number = q[1];
    rest = q[2];
  }
  const marks = [];
  RE_OPTION_MARK.lastIndex = 0;
  let m;
  while ((m = RE_OPTION_MARK.exec(rest))) {
    marks.push({ letter: m[2], start: m.index + m[1].length, body: RE_OPTION_MARK.lastIndex });
  }
  if (!marks.length) return { number, stem: rest, options: [] };
  const stem = rest.slice(0, marks[0].start).trim();
  const options = marks.map((mark, i) => ({
    letter: mark.letter,
    text: rest.slice(mark.body, i + 1 < marks.length ? marks[i + 1].start : rest.length).trim()
  }));
  return { number, stem, options };
}

function cleanHead(line) {
  const clean = line.trim().replace(RE_EDGE_MARKS, '')
    .replace(/^[一二三四五六七八九十0-9]{1,2}\s*[•·・.]\s*/, '')
    .replace(/^[A-Za-z]\s*[•·・]\s*/, '')
    .trim();
  return clean || line.trim();
}

const DIRECTION_CONTINUATION = /^(?:you\b|then\b|after\b|both\b|at the end\b|when\b|while\b|for\b|mark\b|choose\b|write\b|answer\b|remember\b|questions?\b)/i;

function absorbsDirection(text, line) {
  if (scriptOf(line) !== 'latin' || !visibleLength(line)) return false;
  // Option rows, word-bank entries and transcript dialogue open new blocks.
  if (/^[A-O]\s*[)）.、]/.test(line) || /^[MW]\s*[:：]/.test(line)) return false;
  if (/[［\[]\s*\d{1,2}\s*[|］\]]/.test(line)) return false;
  // A fresh sentence after a completed one belongs to the passage, not the
  // instruction, unless it uses a familiar instruction opening.
  if (/[.!?][”"')\]]?$/.test(text.trim())) {
    return /^[a-z]/.test(line) || DIRECTION_CONTINUATION.test(line);
  }
  return true;
}

function isSubhead(line, prevBlank, nextBlank, next = '') {
  const s = line.trim();
  if (!s || s.length > 46) return false;
  if (RE_MARK_HEAD.test(s)) return s.length <= 26 && !/[。！？；]$/.test(s);
  const clean = s.replace(RE_EDGE_MARKS, '').replace(/^[一二三四五六七八九十0-9]{1,2}\s*[•·・.]\s*/, '');
  if (clean.length > 26 || /[。！？；，、]$/.test(clean)) return false;
  if (/[•·・]/.test(s) && clean.length <= 18) return true;
  if (scriptOf(clean) === 'cjk') {
    if (/[：:]$/.test(clean)) return true;
    return RE_CN_HEAD_END.test(clean);
  }
  if (clean.length > 40 || /[.:;!?]$/.test(clean) || clean.includes(':')) return false;
  const words = clean.split(/\s+/);
  if (words.length > 6 || !/^[A-Z0-9“"']/.test(clean)) return false;
  if (/^(News Report|Conversation|Passage|Questions?)\b/i.test(clean)) return true;
  // OCR pages rarely keep the blank lines around a heading; a heading that
  // opens the next block is still a heading.
  if (next && next.length <= 16 && (RE_MARK_HEAD.test(next) || RE_CN_HEAD_END.test(next.replace(RE_EDGE_MARKS, '')))) return true;
  return prevBlank || nextBlank;
}

function isVocab(line) {
  const m = line.match(RE_VOCAB);
  if (!m) return null;
  const term = m[1].trim();
  if (/^(Part|Section|Directions?|Question)/i.test(term)) return null;
  return { term, gloss: m[2].trim() };
}

function optionColumnCount(options) {
  if (options.length < 2) return 1;
  const longest = Math.max(...options.map(option => visibleLength(option.text)));
  if (longest <= 26) return 2;
  if (longest <= 34 && options.length >= 4) return 2;
  return 1;
}

function sortedOptions(options) {
  return [...options].sort((a, b) => a.letter.localeCompare(b.letter));
}

function cue(escaped) {
  return escaped.replace(/\[(\d{1,2})\]/g, '<span class="cet-cue">$1</span>');
}

function renderOptions(options, answerMode, number) {
  const list = sortedOptions(options);
  const cols = optionColumnCount(list);
  return `<ul class="cet-options"${cols > 1 ? ' data-cols="2"' : ''}>${list.map(option => {
    const key = `<span class="cet-option-key">${esc(option.letter)}</span><span class="cet-option-text">${esc(option.text)}</span>`;
    return answerMode && number
      ? `<li><label class="cet-answer-option"><input type="radio" name="cet-q-${esc(number)}" value="${esc(option.letter)}" data-cet-q="${esc(number)}" aria-label="第 ${esc(number)} 题 ${esc(option.letter)}">${key}</label></li>`
      : `<li>${key}</li>`;
  }).join('')}</ul>`;
}

function renderStem(block) {
  const lines = block.stem.filter(line => line.trim());
  if (!lines.length) return '';
  const head = lines[0];
  const answer = head.match(/^答案\s*[:：]\s*([A-O])\s*[)）.、]?\s*(.*)$/);
  const body = answer ? [answer[2], ...lines.slice(1)].filter(line => line && line.trim()) : lines;
  const groups = [];
  for (const line of body) {
    const cn = scriptOf(line) === 'cjk';
    const last = groups[groups.length - 1];
    if (last && last.cn === cn) last.text = joinLines([last.text, line], cn ? 'cjk' : 'latin');
    else groups.push({ cn, text: line });
  }
  const chip = answer
    ? `<span class="cet-answer-key" aria-label="答案 ${esc(answer[1])}">${esc(answer[1])}</span>`
    : '';
  const text = groups.map(group =>
    `<span class="${group.cn ? 'cet-question-cn' : 'cet-question-text'}">${cue(esc(group.text))}</span>`
  ).join('');
  return `<p class="cet-question-stem">${chip}${text}</p>`;
}

function renderQuestion(block, options) {
  const number = block.number
    ? `<span class="cet-question-number" aria-hidden="true">${esc(block.number)}</span>`
    : '';
  return `<div class="cet-question-block"${block.number ? ` data-cet-number="${esc(block.number)}"` : ''}>${number}<div class="cet-question-main">${renderStem(block)}${block.options.length ? renderOptions(block.options, options.answers, block.number) : ''}</div></div>`;
}

function renderPart(block) {
  const time = block.time.match(/(\d+)\s*(?:minutes?|分钟)/i);
  return `<h2 class="cet-part"><span class="cet-part-number">${esc(block.label)}</span>${block.name ? `<span class="cet-part-name">${esc(block.name)}</span>` : ''}${time ? `<span class="cet-part-time">${esc(time[1])} 分钟</span>` : ''}</h2>`;
}

/** OCR often loses the blank lines between paragraphs; split very long runs. */
function splitLong(text) {
  const LIMIT = 620;
  if (text.length <= LIMIT) return [text];
  const parts = [];
  let rest = text.trim();
  while (rest.length > LIMIT) {
    const window = rest.slice(0, LIMIT);
    const sentence = Math.max(window.lastIndexOf('. '), window.lastIndexOf('? '), window.lastIndexOf('! '));
    const space = window.lastIndexOf(' ');
    const cut = sentence > LIMIT * 0.45 ? sentence + 1 : space > LIMIT * 0.5 ? space : LIMIT;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

function renderParagraph(paragraph) {
  const text = joinLines(paragraph.lines, paragraph.script);
  if (paragraph.label) {
    return `<div class="cet-explain"><span class="cet-explain-label">${esc(paragraph.label)}</span><p>${cue(esc(text))}</p></div>`;
  }
  const tag = paragraph.script === 'cjk' ? 'cet-chinese' : 'cet-passage';
  return splitLong(text).map(part => `<p class="${tag}">${cue(esc(part))}</p>`).join('');
}

function renderBlock(block, options = {}) {
  switch (block.type) {
    case 'title': return `<h2 class="cet-paper-title">${esc(block.text)}</h2>`;
    case 'part': return renderPart(block);
    case 'section': return `<h3 class="cet-section-head">${esc(block.text)}</h3>`;
    case 'subhead': return `<h4 class="cet-subhead">${esc(block.text)}</h4>`;
    case 'group': return `<p class="cet-question-group">${esc(block.text)}</p>`;
    case 'direction': return `<p class="cet-direction"><span class="cet-direction-label">${esc(block.label)}</span>${esc(block.text)}</p>`;
    case 'question': return renderQuestion(block, options);
    case 'vocab': return `<dl class="cet-vocab">${block.entries.map(entry =>
      `<div><dt>${esc(entry.term)}</dt><dd>${esc(entry.gloss)}</dd></div>`).join('')}</dl>`;
    case 'bank': {
      const bank = `<ul class="cet-wordbank">${sortedOptions(block.entries).map(entry =>
        `<li>${entry.letter ? `<span class="cet-option-key">${esc(entry.letter)}</span>` : ''}${esc(entry.text)}</li>`).join('')}</ul>`;
      if (!options.answers || !block.entries.some(entry => entry.letter)) return bank;
      const letters = sortedOptions(block.entries).filter(entry => entry.letter).map(entry => entry.letter);
      const cells = Array.from({length:10}, (_, i) => {
        const n = 26 + i;
        return `<label><span>${n}</span><select data-cet-q="${n}" aria-label="第 ${n} 题"><option value="">—</option>${letters.map(letter => `<option value="${esc(letter)}">${esc(letter)}</option>`).join('')}</select></label>`;
      }).join('');
      return bank + `<div class="cet-bank-answer"><p class="cet-bank-answer-label">选词填空作答 · 26–35</p><div class="cet-bank-answer-grid">${cells}</div></div>`;
    }
    case 'list': return `<p class="cet-list-line">${esc(block.text)}</p>`;
    default: return `<p class="cet-passage">${esc(block.text)}</p>`;
  }
}

export function formatCetPage(text, options = {}) {
  const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n').map(normalizeLine);
  const blocks = [];
  let run = null;
  let question = null;
  let vocab = null;
  let bank = null;
  let direction = null;
  let titleDone = false;
  let answerKeyHidden = false;

  function closeRun() { run = null; }
  function closeQuestion() { question = null; }
  function closeDirection() { direction = null; }
  function closeVocab() {
    if (vocab && vocab.entries.length) blocks.push(vocab);
    vocab = null;
  }
  function closeBank() {
    if (!bank) return;
    if (bank.entries.length >= 4) blocks.push(bank);
    else blocks.push(...bank.entries.map(entry => ({ type: 'list', text: (entry.letter ? entry.letter + ') ' : '') + entry.text })));
    bank = null;
  }
  function closeAll() {
    closeRun(); closeQuestion(); closeDirection(); closeVocab(); closeBank();
  }

  function ensureRun() {
    if (!run) {
      run = { paragraphs: [], notes: [] };
      blocks.push(run);
    }
    return run;
  }

  function addParagraph(script, line, label) {
    const current = ensureRun();
    let last = current.paragraphs[current.paragraphs.length - 1];
    if (!last || last.closed || last.script !== script) {
      last = { script, lines: [], label: label || '' };
      current.paragraphs.push(last);
    }
    last.lines.push(line);
    return last;
  }

  function addNote(line) {
    const current = ensureRun();
    const last = current.notes[current.notes.length - 1];
    if (last && !/^\d{1,2}\s*\S/.test(line)) current.notes[current.notes.length - 1] = last + line;
    else current.notes.push(line);
  }

  function lastExplain() {
    const current = blocks[blocks.length - 1];
    if (!current || !current.paragraphs) return null;
    const last = current.paragraphs[current.paragraphs.length - 1];
    return last && last.label ? last : null;
  }

  function closeParagraph() {
    if (!run) return;
    const last = run.paragraphs[run.paragraphs.length - 1];
    if (last) last.closed = true;
  }

  function appendToQuestion(line) {
    if (!question || question.locked) return false;
    const script = scriptOf(line);
    if (question.options.length) {
      const last = question.options[question.options.length - 1];
      if (last.text && !/[.!?。！？；;]$/.test(last.text) && visibleLength(line) <= 100) {
        last.text = joinLines([last.text, line], scriptOf(last.text));
        return true;
      }
      question.locked = true;
      return false;
    }
    const lastStem = question.stem[question.stem.length - 1] || '';
    if (lastStem && script === 'cjk' && scriptOf(lastStem) === 'latin' && visibleLength(line) <= 90) {
      question.stem.push(line);
      return true;
    }
    if (lastStem && !/[.!?。！？]$/.test(lastStem) && visibleLength(line) <= 120) {
      question.stem.push(line);
      return true;
    }
    question.locked = true;
    return false;
  }

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index].trim();
    const prevBlank = index === 0 || isBlank(lines[index - 1]);
    const nextBlank = index + 1 >= lines.length || isBlank(lines[index + 1]);

    if (!line) { closeParagraph(); closeDirection(); continue; }
    // Featured papers carry a printed KEYS appendix; hide it while answering.
    if (options.answers && /^KEYS$/i.test(line)) { answerKeyHidden = true; break; }
    if (RE_RUNNING_HEAD.test(line) || RE_PAGE_NUMBER.test(line)) continue;
    if (visibleLength(line) < 60 && /(真题|试题|解析|试卷).{0,24}第\s*\d+\s*页/.test(line)) continue;
    if (visibleLength(line) < 26 && /20\d{2}/.test(line) && /^(四级|六级|大学英语)/.test(line) && /\d{1,3}$/.test(line)) continue;

    if (options.first && !titleDone) {
      titleDone = true;
      if (visibleLength(line) <= 46 && /(真题|考试|解析|试题|英语)/.test(line) && !/[。！？；]$/.test(line)) {
        closeAll();
        blocks.push({ type: 'title', text: line });
        continue;
      }
    }

    // Wrapped Directions prose continues only while it still reads like the
    // same instruction. Body copy, headings, word banks and dialogue must
    // start their own blocks even when the OCR kept no blank line between them.
    if (direction) {
      if (absorbsDirection(direction.text, line)
        && !RE_DIRECTION.test(line) && !RE_PART.test(line)
        && !RE_SECTION.test(line) && !RE_QUESTION.test(line) && !RE_GROUP.test(line)) {
        direction.text = joinLines([direction.text, line], 'latin');
        continue;
      }
      closeDirection();
    }

    const directionMatch = line.match(RE_DIRECTION);
    if (directionMatch) {
      closeAll();
      const label = directionMatch[1].replace(/[:：]+$/, '') + '：';
      direction = { type: 'direction', label, text: directionMatch[2] };
      blocks.push(direction);
      continue;
    }

    const part = line.match(RE_PART);
    if (part) {
      closeAll();
      let name = part[2].replace(/\(.*?\)/g, '').replace(/[.．:：\s]+$/, '').trim();
      if (!name) {
        // OCR often puts the section name on the line after the Part banner.
        const next = (lines[index + 1] || '').trim();
        if (next && next.length <= 32 && scriptOf(next) === 'latin' && next.split(/\s+/).length <= 3
          && !/[:：]/.test(next) && !/[.!?]$/.test(next)) {
          name = next;
          index++;
        }
      }
      blocks.push({ type: 'part', label: part[1], name, time: part[2] });
      continue;
    }
    const section = line.match(RE_SECTION);
    if (section) {
      closeAll();
      blocks.push({ type: 'section', text: [section[1], section[2]].filter(Boolean).join(' ').trim() });
      continue;
    }

    // Answer explanations: 解→ / 定→ / 定位： / 详解：, with the second glyph
    // of a vertical label often left on its own line by the OCR pass.
    const locate = line.match(RE_LOCATE);
    if (locate) {
      closeAll();
      addParagraph('cjk', line.replace(RE_LOCATE, ''), '定位');
      continue;
    }
    const analysis = line.match(RE_EXPLAIN);
    if (analysis) {
      closeAll();
      addParagraph('cjk', line.replace(RE_EXPLAIN, ''), '解析');
      continue;
    }
    const stray = line.match(/^([析位])[｜|]?\s*(.*)$/);
    if (stray && lastExplain()) {
      const explain = lastExplain();
      if (stray[2]) explain.lines.push(stray[2]);
      continue;
    }

    const group = line.match(RE_GROUP);
    if (group) {
      closeAll();
      blocks.push({ type: 'group', text: line });
      continue;
    }

    const marks = parseMarkers(line);

    if (marks.number) {
      closeRun(); closeVocab(); closeBank();
      question = { type: 'question', number: marks.number, stem: [marks.stem].filter(Boolean), options: marks.options };
      blocks.push(question);
      continue;
    }

    if (marks.options.length) {
      if (question && !question.locked) {
        const known = new Set(question.options.map(option => option.letter));
        for (const option of marks.options) {
          if (known.has(option.letter)) continue;
          question.options.push(option);
          known.add(option.letter);
        }
        if (marks.stem) question.stem.push(marks.stem);
        continue;
      }
      const short = marks.options.every(option => visibleLength(option.text) <= 30);
      if (!marks.stem && short) {
        closeRun(); closeVocab();
        bank ??= { type: 'bank', entries: [] };
        const seen = new Set(bank.entries.map(entry => entry.letter));
        for (const option of marks.options) {
          if (seen.has(option.letter)) continue;
          bank.entries.push(option);
          seen.add(option.letter);
        }
        continue;
      }
      // A labelled paragraph: "A) After years of big promises, telemedicine..."
      closeBank(); closeVocab();
      closeParagraph();
      addParagraph(scriptOf(line), line);
      continue;
    }

    const bullet = line.match(RE_BANK_BULLET);
    if (bullet) {
      closeRun(); closeVocab();
      bank ??= { type: 'bank', entries: [] };
      bank.entries.push({ letter: '', text: bullet[1] });
      continue;
    }
    closeBank();

    const vocabEntry = isVocab(line);
    if (vocabEntry) {
      closeRun(); closeQuestion();
      vocab ??= { type: 'vocab', entries: [] };
      vocab.entries.push(vocabEntry);
      continue;
    }
    closeVocab();

    if (isSubhead(line, prevBlank, nextBlank, (lines[index + 1] || '').trim())) {
      closeRun(); closeQuestion();
      blocks.push({ type: 'subhead', text: cleanHead(line) });
      continue;
    }

    if (appendToQuestion(line)) continue;

    const script = scriptOf(line);
    const lastPara = run?.paragraphs[run.paragraphs.length - 1];
    if (script === 'cjk' && visibleLength(line) <= 36
      && (run?.notes.length || (lastPara && lastPara.script === 'latin'))) {
      addNote(line);
      continue;
    }
    closeQuestion();
    addParagraph(script, line);
  }

  closeAll();

  for (const block of blocks) {
    if (!block.paragraphs) continue;
    const items = block.paragraphs;
    for (let i = 0; i < items.length - 1;) {
      const a = items[i], b = items[i + 1];
      const first = joinLines(a.lines, a.script), second = joinLines(b.lines, b.script);
      const merge = a.kind !== 'notes' && b.kind !== 'notes' && a.script === b.script
        && !a.label && !b.label && !/[.!?。！？；;]$/.test(first)
        && (a.script === 'cjk' || /^[a-z]/.test(second));
      if (merge) { a.lines.push(...b.lines); items.splice(i + 1, 1); }
      else i++;
    }
  }

  const html = blocks.map(block => {
    if (!block.paragraphs) return renderBlock(block, options);
    return block.paragraphs.map(renderParagraph).join('') +
      (block.notes.length ? `<ul class="cet-margin-notes">${block.notes.map(note => {
        const numbered = note.match(/^(\d{1,2})\s*(.*)$/);
        return numbered
          ? `<li data-n="${numbered[1]}">${cue(esc(numbered[2]))}</li>`
          : `<li>${cue(esc(note))}</li>`;
      }).join('')}</ul>` : '');
  }).join('');

  if (!html && answerKeyHidden) return '';
  return html || `<p class="cet-empty">${esc(String(text || '').trim())}</p>`;
}
