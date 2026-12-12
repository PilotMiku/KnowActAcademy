/** Shared progress affordances for CET practice views. */

export function progressStrip(done, total, label = '答题进度') {
  const percent = total ? Math.min(100, Math.round(done / total * 100)) : 0;
  return `<div class="cet-progress" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div>`;
}

export function answerDots(count, options = {}) {
  const {current = 0, answers = [], key = '', graded = false} = options;
  return `<div class="cet-dots" role="group" aria-label="题号导航">${Array.from({length: count}, (_, i) => {
    const answer = graded && key ? key[i] || key.charAt(i) : '';
    const chosen = typeof answers === 'string' ? answers.charAt(i) : answers[i];
    const state = graded && answer
      ? chosen === answer ? 'correct' : chosen ? 'wrong' : ''
      : chosen ? 'answered' : '';
    return `<button type="button" class="cet-dot ${state}${i === current ? ' current' : ''}" data-cet-dot="${i}" aria-label="第 ${i + 1} 题"${i === current ? ' aria-current="true"' : ''}>${i + 1}</button>`;
  }).join('')}</div>`;
}

export function bindDots(root, onJump) {
  root.querySelectorAll('[data-cet-dot]').forEach(dot => {
    dot.onclick = () => onJump(Number(dot.dataset.cetDot));
  });
}
