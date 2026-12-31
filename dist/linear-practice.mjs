import { attr, esc, head, icon } from './ui.mjs';

export const linearPracticeLink = () =>
  '<a class="btn glass-action" href="#/linear-practice">' + icon('refresh', 15) + ' 线代随机练习</a>';

// The worker lists template keys, not descriptions. Group its variants without
// rolling questions (and without relying on the catalog's lexical ordering).
const topics = {
  1: ['三阶行列式','四阶行列式','四阶行列式','高阶行列式','高阶行列式','代数余子式','克拉默法则','齐次方程组求参数'],
  2: ['矩阵乘法与转置','矩阵的幂','相似矩阵的幂','逆矩阵','矩阵方程','矩阵方程与行列式','初等变换'],
  3: ['向量运算','向量方程','施密特正交化','线性相关性','线性相关性','向量的线性表示','极大无关组','向量组的秩','矩阵的秩','列向量变换','极大无关组与线性表示'],
  4: ['维数与基','基下的坐标','基础解系','非零解与参数','特解与基础解系','含参数的方程组','方程组的通解','方程组的通解'],
  5: ['特征值与特征向量','特征值与特征向量','特征值的运算','由秩求特征值','由秩求特征值','求变换矩阵','相似对角化','正交对角化'],
  6: ['对称矩阵与正定性','相似与合同','正交变换法','配方法','正定性与参数','标准型与正交矩阵'],
  7: ['线性空间的判定','维数与基','基下的坐标','基下的坐标','维数与基','施密特正交化','正交向量','线性变换的矩阵','线性变换的矩阵','过渡矩阵与坐标']
};

function preview(catalog, number) {
  const scope = catalog.filter(item => !number || item.number === number);
  const total = scope.reduce((sum, item) => sum + item.keys.length, 0);
  const groups = scope.map(({title, keys, number}) => {
    const counts = new Map();
    for (const key of keys) {
      const label = topics[number]?.[Number(key.split('_')[1]) - 1] || title;
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    return `<div><h3>${esc(title)} · ${keys.length} 题</h3><ul>${[...counts].map(([label,count]) =>
      `<li>${esc(label)} <span>× ${count}</span></li>`).join('')}</ul></div>`;
  });
  return `<summary>题型预览 <span>${number ? esc(scope[0].title) : '全部章节'} · 预计 ${total} 题</span></summary>
    <div class="linear-topics">${groups.join('')}</div>`;
}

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

function answerField(blank, value, grade, index) {
  const { id, order, layout } = blank;
  let position = '';
  if (layout?.kind === 'matrix_cell') position = ' · ' + layout.row + ' 行 ' + layout.col + ' 列';
  if (layout?.kind === 'vector_component') position = ' · 分量 ' + layout.index;
  return '<div class="field linear-answer">' +
    '<label for="linear-' + index + '-' + attr(id) + '">第 ' + order + ' 空' + esc(position) + '</label>' +
    '<input class="input" id="linear-' + index + '-' + attr(id) + '" name="' + attr(id) + '" maxlength="128" ' +
    'value="' + attr(value ?? '') + '" autocomplete="off" autocapitalize="off" spellcheck="false" ' +
    'aria-describedby="linear-format-' + index + '"' + (grade ? ' readonly' : '') + '>' +
    (grade ? '<small class="linear-mark" data-correct="' + grade.correct + '">' +
      (grade.correct ? '正确' : value?.trim() ? '错误' : '未作答') + '</small>' : '') + '</div>';
}

function referenceFeedback(question, reference, index) {
  const references = new Map(reference.result.fields.map(field => [field.id, field.expected]));
  const values = question.blanks.map(blank => '第 ' + blank.order + ' 空 ' + references.get(blank.id));
  return '<section class="linear-feedback" id="linear-reference-' + index + '" aria-label="答案和解析">' +
    '<h3>参考答案</h3><p>' + esc(values.join('，')) + '</p>' +
    (reference.solution ? '<h3>解析</h3><div class="rich linear-math" data-linear-math>' +
      esc(reference.solution).replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>') + '</div>' : '') +
    '</section>';
}

function questionCard(item, index, busy) {
  const { question, chapter, answers, grade, reference, showReference } = item;
  const graded = new Map(grade?.result.fields.map(field => [field.id, field]));
  const disabled = busy ? ' disabled' : '';
  return '<section class="card linear-card" aria-labelledby="linear-question-' + index + '">' +
    '<h2 id="linear-question-' + index + '" tabindex="-1">第 ' + (index + 1) + ' 题 · ' + esc(chapter.title) + '</h2>' +
    '<div class="rich linear-math" data-linear-math>' + esc(numberedTitle(question)) + '</div>' +
    '<form data-linear-question="' + index + '">' +
    '<p class="format-note" id="linear-format-' + index + '">按题面编号填写，每空一个数。支持整数、分数（如 -3/2）和小数。</p>' +
    '<fieldset class="linear-fields"' + disabled + '><legend class="sr-only">填写答案</legend>' +
    question.blanks.map(blank => answerField(blank, answers[blank.id], graded.get(blank.id), index)).join('') +
    '</fieldset><div class="flex linear-actions">' +
    (grade ? '<h3 id="linear-result-' + index + '" tabindex="-1">' + (grade.result.all_correct ? '全部答对' :
      '答对 ' + grade.result.correct_count + ' / ' + grade.result.total_fields + ' 空') + '</h3>' :
      '<button class="btn primary" type="submit"' + disabled + '>提交答案</button>') +
    '<button class="btn" type="button" id="linear-reveal-' + index + '" data-linear-reveal="' + index +
    '" aria-expanded="' + Boolean(showReference) + '"' +
    (showReference ? ' aria-controls="linear-reference-' + index + '"' : '') + disabled + '>' +
    (showReference ? '收起答案和解析' : '查看答案和解析') + '</button></div></form>' +
    (showReference ? referenceFeedback(question, reference, index) : '') + '</section>';
}

export function createLinearPractice({ render, isActive }) {
  const call = createLinearEngine();
  const state = { chapter: 0, items: [] };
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
        const target = document.querySelector(error ? '#linear-error' : focus);
        if (target?.id === 'linear-question-0') target.scrollIntoView({block:'start', behavior:'instant'});
        target?.focus();
      }
    }
  }

  function load() {
    return perform(async () => { state.catalog = await call({ action: 'catalog' }); }, '#linear-chapter');
  }

  function page() {
    const { catalog, chapter, items } = state;
    const options = catalog?.map(({ title, number, keys }) =>
      '<option value="' + number + '"' + (chapter === number ? ' selected' : '') +
      '>第 ' + number + ' 章 ' + esc(title) + '（' + keys.length + ' 种）</option>').join('');
    const count = catalog?.reduce((total, item) => total + item.keys.length, 0);
    return head('线代随机练习', '按所选范围为每种题型随机生成一题。可以逐题作答，也可以直接查看答案和解析。',
      '<a class="btn" href="#/practice">返回章节练习</a>') +
      '<section class="card linear-card linear-setup" aria-label="随机出题设置">' +
      (catalog ? '<form class="linear-controls" id="linear-roll-form"><div class="field">' +
        '<label for="linear-chapter">练习章节</label><select id="linear-chapter" name="chapter"' +
        (busy ? ' disabled' : '') + '><option value="0">全部章节（' + count + ' 种）</option>' +
        options + '</select></div><button class="btn primary"' +
        ' type="submit"' + (busy ? ' disabled' : '') + '>' + (items.length ? '重新出题' : '随机出题') +
        '</button></form>' +
        `<details class="linear-preview" aria-live="polite" ${matchMedia('(min-width: 901px)').matches ? 'open' : ''}
          ${state.generated === chapter ? 'hidden' : ''}>${preview(catalog, chapter)}</details>`
        : !busy && error ? '<button type="button" class="btn" id="linear-retry">重新加载</button>' : '') +
      (busy ? '<p class="format-note" role="status">' + (catalog ? '正在计算…' : '正在加载线代题库…') + '</p>' : '') +
      (error ? '<p id="linear-error" role="alert" tabindex="-1">' + esc(error) + '</p>' : '') +
      '</section>' + items.map((item, index) => questionCard(item, index, busy)).join('') +
      '<p class="format-note linear-attribution">题型与判题来自 <a href="https://github.com/neumathe/la-dsl">NEUMathe la-dsl</a> · ' +
      '<a href="./linear-engine/LICENSE-la-dsl.txt">MIT 许可</a></p>';
  }

  function install(root) {
    root.addEventListener('click', event => {
      if (event.target.closest('#linear-retry')) load();
      const reveal = event.target.closest('[data-linear-reveal]');
      if (!reveal || busy) return;
      const index = Number(reveal.dataset.linearReveal);
      const item = state.items[index];
      const focus = '#linear-reveal-' + index;
      if (item.reference) {
        item.showReference = !item.showReference;
        render();
        document.querySelector(focus)?.focus();
      } else {
        perform(async () => {
          const { question } = item;
          item.reference = await call({ action: 'grade', key: question.question_key, seed: question.seed, answers: {} });
          item.showReference = true;
        }, focus);
      }
    });
    root.addEventListener('change', event => {
      if (event.target.id !== 'linear-chapter') return;
      state.chapter = Number(event.target.value);
      const panel = root.querySelector('.linear-preview');
      panel.hidden = state.generated === state.chapter;
      panel.innerHTML = preview(state.catalog, state.chapter);
    });
    root.addEventListener('input', event => {
      const form = event.target.closest('form[data-linear-question]');
      if (form && event.target.matches('input')) {
        state.items[form.dataset.linearQuestion].answers[event.target.name] = event.target.value;
      }
    });
    root.addEventListener('submit', event => {
      if (event.target.id === 'linear-roll-form') {
        event.preventDefault();
        perform(async () => {
          const selected = state.catalog.filter(item => !state.chapter || item.number === state.chapter);
          const templates = selected.flatMap(chapter => chapter.keys.map(key => ({ chapter, key })));
          const items = [];
          while (templates.length) {
            const index = Math.floor(Math.random() * templates.length);
            const [{ chapter, key }] = templates.splice(index, 1);
            const seed = crypto.getRandomValues(new Uint32Array(4)).join('-');
            const question = await call({ action: 'roll', key, seed });
            items.push({ question, chapter, answers: Object.create(null) });
          }
          state.items = items;
          state.generated = state.chapter;
        }, '#linear-question-0');
      } else if (event.target.matches('form[data-linear-question]')) {
        event.preventDefault();
        const index = Number(event.target.dataset.linearQuestion);
        const item = state.items[index];
        if (busy || item.grade) return;
        const { question } = item;
        const answers = Object.fromEntries(new FormData(event.target));
        if (!Object.values(answers).some(value => value.trim())) {
          const first = event.target.querySelector('input');
          first.setCustomValidity('请先填写至少一空。');
          first.reportValidity();
          first.setCustomValidity('');
          return;
        }
        item.answers = answers;
        perform(async () => {
          item.grade = await call({ action: 'grade', key: question.question_key, seed: question.seed, answers });
          item.reference = item.grade;
          item.showReference = true;
        }, '#linear-result-' + index);
      }
    });
  }

  function mount() {
    if (!state.catalog && !busy && !error) load();
  }

  return { page, install, mount };
}
