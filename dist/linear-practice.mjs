import { attr, esc, head, icon } from './ui.mjs';

export const linearPracticeLink = () =>
  '<a class="btn" href="#/linear-practice">' + icon('refresh', 15) + ' 线代随机练习</a>';

export function createLinearEngine() {
  let worker;
  return async request => {
    worker ??= new Worker(new URL('./linear-engine/worker.mjs', import.meta.url), { type: 'module' });
    const target = worker;
    return new Promise((resolve, reject) => {
      const { port1, port2 } = new MessageChannel();
      const cleanup = () => {
        clearTimeout(timer);
        target.removeEventListener('error', unavailable);
        port1.close();
      };
      const unavailable = event => {
        event?.preventDefault();
        cleanup();
        target.terminate();
        if (worker === target) worker = undefined;
        reject(new Error('暂时无法加载线代练习，请重试。'));
      };
      const timer = setTimeout(unavailable, 30_000);
      target.addEventListener('error', unavailable);
      port1.onmessage = ({ data }) => {
        if (data.unavailable) return unavailable();
        cleanup();
        if (data.error) reject(new Error(data.error));
        else resolve(data.value);
      };
      target.postMessage(request, [port2]);
    });
  };
}

function numberedTitle(question) {
  const numbers = new Map(question.blanks.map(blank => [blank.id, blank.order]));
  let mathEnd = '';
  const delimiters = { '$': '$', '$$': '$$', '\\(': '\\)', '\\[': '\\]' };
  return question.title.replace(/\{\{blank:([^}]+)\}\}|\$\$?|\\[()[\]]/g, (token, id) => {
    if (id) {
      const number = numbers.get(id) ?? '?';
      return mathEnd ? '\\boxed{' + number + '}' : '〔' + number + '〕';
    }
    if (token === mathEnd) mathEnd = '';
    else if (!mathEnd) mathEnd = delimiters[token] ?? '';
    return token;
  });
}

function answerField(blank, value, grade) {
  const { id, order, layout } = blank;
  let position = '';
  if (layout?.kind === 'matrix_cell') position = ' · ' + layout.row + ' 行 ' + layout.col + ' 列';
  if (layout?.kind === 'vector_component') position = ' · 分量 ' + layout.index;
  return '<div class="field linear-answer">' +
    '<label for="linear-' + attr(id) + '">第 ' + order + ' 空' + esc(position) + '</label>' +
    '<input class="input" id="linear-' + attr(id) + '" name="' + attr(id) + '" maxlength="128" ' +
    'value="' + attr(value ?? '') + '" autocomplete="off" autocapitalize="off" spellcheck="false" ' +
    'aria-describedby="linear-format"' + (grade ? ' readonly' : '') + '>' +
    (grade ? '<small class="linear-mark" data-correct="' + grade.correct + '">' +
      (grade.correct ? '正确' : '参考值 ' + esc(grade.expected)) + '</small>' : '') + '</div>';
}

function gradedFeedback(question, grade) {
  const { result, solution } = grade;
  const references = new Map(result.fields.map(field => [field.id, field.expected]));
  const values = question.blanks.map(blank => '第 ' + blank.order + ' 空 ' + references.get(blank.id));
  return '<section class="linear-feedback" aria-label="判题结果">' +
    '<h3 id="linear-result" tabindex="-1">' + (result.all_correct ? '全部答对' :
      '答对 ' + result.correct_count + ' / ' + result.total_fields + ' 空') + '</h3>' +
    '<p>参考答案 ' + esc(values.join('，')) + '</p>' +
    (solution ? '<h3>解析</h3><div class="rich linear-math" data-linear-math>' +
      esc(solution).replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>') + '</div>' : '') +
    '</section>';
}

export function createLinearPractice({ render, isActive }) {
  const call = createLinearEngine();
  const state = { chapter: 0, answers: {} };
  let busy = false;
  let error = '';

  async function perform(task, focus) {
    if (busy) return;
    busy = true;
    error = '';
    render();
    try {
      await task();
    } catch (failure) {
      error = failure.message;
    } finally {
      busy = false;
      if (isActive()) {
        render();
        document.querySelector(error ? '#linear-error' : focus)?.focus();
      }
    }
  }

  function load() {
    return perform(async () => { state.catalog = await call({ action: 'catalog' }); }, '#linear-chapter');
  }

  function page() {
    const { catalog, chapter, question, answers, grade } = state;
    const options = catalog?.map(({ title, number, keys }) =>
      '<option value="' + number + '"' + (chapter === number ? ' selected' : '') +
      '>第 ' + number + ' 章 ' + esc(title) + '（' + keys.length + ' 种）</option>').join('');
    const count = catalog?.reduce((total, item) => total + item.keys.length, 0);
    const graded = new Map(grade?.result.fields.map(field => [field.id, field]));
    const questionCard = question ? '<section class="card linear-card" aria-labelledby="linear-question">' +
      '<h2 id="linear-question" tabindex="-1">' + esc(state.questionChapter.title) + '</h2>' +
      '<div class="rich linear-math" data-linear-math>' + esc(numberedTitle(question)) + '</div>' +
      '<form id="linear-answer-form">' +
      '<p class="format-note" id="linear-format">按题面编号填写，每空一个数。支持整数、分数（如 -3/2）和小数。</p>' +
      '<fieldset class="linear-fields"' + (busy ? ' disabled' : '') + '><legend class="sr-only">填写答案</legend>' +
      question.blanks.map(blank => answerField(blank, answers[blank.id], graded.get(blank.id))).join('') +
      '</fieldset>' +
      (grade ? gradedFeedback(question, grade) :
        '<button class="btn primary" type="submit"' + (busy ? ' disabled' : '') + '>提交答案</button>') +
      '</form>' +
      (grade ? '<button class="btn primary" type="submit" form="linear-roll-form"' +
        (busy ? ' disabled' : '') + '>下一题</button>' : '') + '</section>' : '';

    return head('线代随机练习', '选定章节后随机生成填空题，提交后查看判分和解析。',
      '<a class="btn" href="#/practice">返回章节练习</a>') +
      '<section class="card linear-card" aria-label="随机出题设置">' +
      (catalog ? '<form class="linear-controls" id="linear-roll-form"><div class="field">' +
        '<label for="linear-chapter">练习章节</label><select id="linear-chapter" name="chapter"' +
        (busy ? ' disabled' : '') + '><option value="0">全部章节（' + count + ' 种）</option>' +
        options + '</select></div><button class="btn ' + (question && !grade ? '' : 'primary') +
        '" type="submit"' + (busy ? ' disabled' : '') + '>' + (question ? '换一题' : '随机出题') +
        '</button></form>' : !busy && error ? '<button type="button" class="btn" id="linear-retry">重新加载</button>' : '') +
      (busy ? '<p class="format-note" role="status">' + (catalog ? '正在计算…' : '正在加载线代题库…') + '</p>' : '') +
      (error ? '<p id="linear-error" role="alert" tabindex="-1">' + esc(error) + '</p>' : '') +
      '</section>' + questionCard +
      '<p class="format-note linear-attribution">题型与判题来自 <a href="https://github.com/neumathe/la-dsl">NEUMathe la-dsl</a> · ' +
      '<a href="./linear-engine/LICENSE-la-dsl.txt">MIT 许可</a></p>';
  }

  function install(root) {
    root.addEventListener('click', event => {
      if (event.target.closest('#linear-retry')) load();
    });
    root.addEventListener('change', event => {
      if (event.target.id === 'linear-chapter') state.chapter = Number(event.target.value);
    });
    root.addEventListener('input', event => {
      if (event.target.matches('#linear-answer-form input')) state.answers[event.target.name] = event.target.value;
    });
    root.addEventListener('submit', event => {
      if (event.target.id === 'linear-roll-form') {
        event.preventDefault();
        perform(async () => {
          const selected = state.catalog.filter(item => !state.chapter || item.number === state.chapter);
          const keys = selected.flatMap(item => item.keys).filter(key => key !== state.question?.question_key);
          const key = keys[Math.floor(Math.random() * keys.length)];
          const seed = crypto.getRandomValues(new Uint32Array(4)).join('-');
          state.question = await call({ action: 'roll', key, seed });
          state.questionChapter = selected.find(item => item.keys.includes(key));
          state.answers = {};
          state.grade = null;
        }, '#linear-question');
      } else if (event.target.id === 'linear-answer-form') {
        event.preventDefault();
        if (state.grade) return;
        const { question } = state;
        const answers = Object.fromEntries(new FormData(event.target));
        if (!Object.values(answers).some(value => value.trim())) {
          const first = event.target.querySelector('input');
          first.setCustomValidity('请先填写至少一空。');
          first.reportValidity();
          first.setCustomValidity('');
          return;
        }
        state.answers = answers;
        perform(async () => {
          state.grade = await call({ action: 'grade', key: question.question_key, seed: question.seed, answers });
        }, '#linear-result');
      }
    });
  }

  function mount() {
    if (!state.catalog && !busy && !error) load();
  }

  return { page, install, mount };
}
