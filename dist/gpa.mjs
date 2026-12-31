import { motionEnabled, rollNumber } from './interface-motion.mjs';
import { esc, head, icon } from './ui.mjs';

const grades = {
  五级制: { 优秀: 95, 良好: 85, 中等: 75, 及格: 65, 不及格: 0 },
  两级制: { 合格: 80, 不合格: 0 },
};
const scales = ['百分制', ...Object.keys(grades)];
const storageKey = 'zhixing.gpa.v1';
const blank = () => ({ name: '', credit: '', scale: '百分制', grade: '' });

// Keep four decimal places as integers so half-way values round up exactly.
function units(value) {
  if (!/^(?:\d{1,8}(?:\.\d{0,4})?|\.\d{1,4})$/.test(value)) return null;
  return Math.round(Number(value) * 10000);
}

export function calculateGpa(rows) {
  let credits = 0n, weighted = 0n, count = 0;
  const entries = rows.map(({ credit, grade, scale, name }) => {
    const weight = units(credit);
    const score = scale === '百分制' ? units(grade) :
      Object.hasOwn(grades[scale] ?? {}, grade) ? grades[scale][grade] * 10000 : null;
    if (!credit && !grade && !name) return {};
    if (credit && !weight) return { error: '学分须大于 0，最多 4 位小数' };
    if (grade && (score == null || score > 1000000)) return { error: '成绩须为 0–100，最多 4 位小数' };
    if (!weight || score == null) return { error: weight ? '请填写成绩' : '请填写学分' };
    const points = score < 600000 ? 0 : Math.round(score / 10) - 50000;
    credits += BigInt(weight);
    weighted += BigInt(points) * BigInt(weight);
    count++;
    return { points: (points / 10000).toFixed(4) };
  });
  const gpa = credits ? (Number((weighted + credits / 2n) / credits) / 10000).toFixed(4) : '—';
  return { entries, count, credits: Number(credits) / 10000, gpa };
}

let draft;
function readRows() {
  if (draft) return draft;
  try {
    const rows = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(rows) && rows.length && rows.every(row => row && scales.includes(row.scale)
      && ['name', 'credit', 'grade'].every(key => typeof row[key] === 'string'))) return rows;
  } catch { /* The calculator also works with storage disabled. */ }
  return [blank()];
}

function options(values, selected) {
  return values.map(value => `<option${value === selected ? ' selected' : ''}>${value}</option>`).join('');
}

function rowHtml({ name, credit, scale, grade }, i) {
  const field = 'data-field="grade"';
  const result = scale === '百分制'
    ? `<input ${field} inputmode="decimal" placeholder="0–100" value="${esc(grade)}">`
    : `<select ${field}><option value="">请选择</option>${options(Object.keys(grades[scale]), grade)}</select>`;
  return `<div class="gpa-row" role="group" aria-label="第 ${i + 1} 条考核">
    <label><span>课程名称</span><input data-field="name" maxlength="80" placeholder="选填" value="${esc(name)}"></label>
    <label><span>学分</span><input data-field="credit" inputmode="decimal" placeholder="如 2.5" value="${esc(credit)}"></label>
    <label><span>计分制</span><select data-field="scale">${options(scales, scale)}</select></label>
    <label><span>成绩</span>${result}</label>
    <div class="gpa-points"><span>绩点</span><strong></strong></div>
    <button type="button" class="text-btn" data-done>完成</button>
    <button type="button" data-edit title="修改第 ${i + 1} 门课程"><span></span><span></span>${icon('chevron',13)}</button>
    <button type="button" class="btn" data-remove aria-label="删除第 ${i + 1} 条考核">${icon('close')}</button>
    <small></small>
  </div>`;
}

export function gpaPage() {
  return head('GPA 计算器', '东北大学本科生 · 5 分制') + `
    <div class="gpa">
      <div class="gpa-actions"><h2>课程成绩</h2><button class="text-btn" data-clear>清空全部</button></div>
      <div class="gpa-sticky">
        <section class="card gpa-summary" aria-live="polite">
          <div class="gpa-total"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27"/><circle class="gpa-arc" cx="32" cy="32" r="27" pathLength="100" stroke-dasharray="100"/></svg><div>总平均学分绩点<strong></strong></div></div>
          <div>计入学分<strong></strong></div>
          <div>考核次数<strong></strong></div>
        </section>
        <div class="gpa-columns" aria-hidden="true"><span>课程名称</span><span>学分</span><span>计分制</span><span>成绩</span><span>绩点</span></div>
      </div>
      <section class="card gpa-courses">
        <div class="gpa-list"></div>
        <div class="gpa-actions"><button class="btn primary" data-add>＋ 添加课程</button><small role="status"></small></div>
      </section>
      <details class="card"><summary>计算公式与学校文件</summary>
        <p>每次考核填一行，同一门课的多次考核分行填写。未填完整或有误的行暂不计入。</p>
        <p>GPA = 各次（绩点 × 学分）之和 ÷ 各次学分之和。单次绩点和最终结果均保留 4 位小数。</p>
        <p>百分制达到 60 分时，绩点 = 成绩 ÷ 10 − 5。低于 60 分记 0 绩点，学分仍计入分母。</p>
        <p>五级制的优秀、良好、中等、及格、不及格依次折算为 95、85、75、65、0 分。两级制的合格、不合格分别按 80、0 分计算。</p>
        <a href="https://info.neu.edu.cn/_upload/article/files/5c/21/c064025449cd84342c3eeae71221/517835e7-a08a-467b-bdf4-b5c61b13bf79.pdf" target="_blank" rel="noopener noreferrer">东北大学本科生学分绩点实施细则（东大教字〔2018〕106 号）↗</a>
        <p>结果仅供估算，实际计入范围和成绩以教务系统为准。</p>
      </details>
    </div>`;
}

export function mountGpa(root) {
  if (!root) return;
  let rows = readRows();
  const list = root.querySelector('.gpa-list');
  const status = root.querySelector('[role="status"]');
  const saved = '仅保存在当前浏览器，不随学习记录同步或备份。';
  status.textContent = saved;
  const arc = root.querySelector('.gpa-arc');
  function update(save = true) {
    const { entries, count, credits, gpa } = calculateGpa(rows);
    arc.style.strokeDashoffset = String(100 - (Number(gpa) || 0) * 20);
    root.querySelectorAll('.gpa-summary strong').forEach((el, i) => {
      rollNumber(el, [gpa, credits, count][i]);
    });
    entries.forEach(({ points, error }, i) => {
      const row = list.children[i];
      row.querySelector('strong').textContent = points ?? '—';
      const edit = row.querySelector('[data-edit]');
      const data = rows[i];
      edit.children[0].textContent = data.name.trim() || `第 ${i + 1} 门课程`;
      edit.children[1].textContent = `${data.credit} 学分 · ${data.grade} · 绩点 ${points ?? '—'}`;
      row.classList.toggle('gpa-complete', !!points);
      const partial = error?.startsWith('请填写');
      const editing = row.contains(document.activeElement);
      row.querySelector('small').textContent = error && !(partial && editing) ? `未计入 · ${error}` : '';
    });
    if (!save) return;
    draft = rows;
    try {
      localStorage.setItem(storageKey, JSON.stringify(rows));
      status.textContent = saved;
      draft = undefined;
    } catch {
      status.textContent = '无法保存，刷新后将丢失本次修改。';
    }
  }
  function renderRows(index, field = 'name') {
    list.innerHTML = rows.map(rowHtml).join('');
    if (index !== undefined) {
      const activeRow = list.children[index];
      activeRow.classList.add('gpa-editing');
      activeRow.querySelector(`[data-field="${field}"]`).focus({preventScroll:true});
    }
    update(index !== undefined);
    if (index !== undefined) list.children[index].scrollIntoView({block:'nearest',behavior:'instant'});
  }
  renderRows();
  list.addEventListener('focusin', event => {
    if (!event.target.closest('label')) return;
    const row = event.target.closest('.gpa-row');
    for (const previous of list.querySelectorAll('.gpa-editing')) {
      if (previous !== row) previous.classList.remove('gpa-editing');
    }
    row.classList.add('gpa-editing');
  });
  list.addEventListener('focusout', event => {
    const current = event.target.closest('.gpa-row');
    if (current && !current.contains(event.relatedTarget)) requestAnimationFrame(() => {
      if (current.isConnected) update(false);
    });
  });
  list.addEventListener('input', ({ target }) => {
    const field = target.dataset.field;
    if (!field) return;
    const i = Array.from(list.children).indexOf(target.closest('.gpa-row'));
    rows[i][field] = target.value;
    if (field === 'scale') {
      rows[i].grade = '';
      renderRows(i, 'grade');
    } else update();
  });
  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-edit')) {
      const row = button.closest('.gpa-row');
      row.classList.add('gpa-editing');
      row.querySelector('[data-field="name"]').focus({ preventScroll:true });
      row.scrollIntoView({ block:'nearest', behavior:'instant' });
    } else if (button.hasAttribute('data-done')) {
      const row = button.closest('.gpa-row');
      row.classList.remove('gpa-editing');
      row.querySelector('[data-edit]').focus({ preventScroll:true });
      row.scrollIntoView({ block:'nearest', behavior:'instant' });
    } else if (button.hasAttribute('data-add')) {
      rows.push(blank());
      renderRows(rows.length - 1);
      if (motionEnabled()) list.lastElementChild.animate([
        {opacity:0,transform:'translateY(-10px) scaleY(.94)'}, {opacity:1,transform:'none'}
      ], {duration:230,easing:'ease-out'});
    } else if (button.hasAttribute('data-remove')) {
      const i = Array.from(list.children).indexOf(button.closest('.gpa-row'));
      const oldPositions = motionEnabled() ? Array.from(list.children, row => row.offsetTop) : [];
      rows.splice(i, 1);
      if (!rows.length) rows.push(blank());
      renderRows(Math.min(i, rows.length - 1));
      for (let j=i; j < oldPositions.length-1; j++) {
        const row = list.children[j];
        row.animate([{translate:(`0 ${oldPositions[j+1]-row.offsetTop}px`)},{translate:'0 0'}],
          {duration:220,easing:'ease-out'});
      }
    } else if (button.hasAttribute('data-clear') && confirm('清空所有课程和成绩？此操作无法撤销。')) {
      rows = [blank()];
      renderRows(0);
    }
  });
}
