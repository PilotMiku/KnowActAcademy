/** Lightweight global feedback: toasts and inline skeletons. */

let host;
function ensureHost() {
  if (host?.isConnected) return host;
  host = document.createElement('div');
  host.className = 'ui-toast-host';
  host.setAttribute('aria-live', 'polite');
  document.body.append(host);
  return host;
}

export function toast(message, type = 'info') {
  const node = document.createElement('div');
  node.className = `ui-toast ui-toast-${type}`;
  node.textContent = message;
  ensureHost().append(node);
  setTimeout(() => {
    node.classList.add('leaving');
    setTimeout(() => node.remove(), 180);
  }, 2400);
}

export function skeleton(lines = 3) {
  return `<div class="ui-skeleton-list" aria-label="正在加载">${Array.from({length: lines}, (_, i) =>
    `<div class="ui-skeleton" style="height:${i === 0 ? 20 : 12}px;width:${i === 0 ? '42%' : i === lines - 1 ? '68%' : '100%'}"></div>`
  ).join('')}</div>`;
}

export function withSkeleton(element, lines, task) {
  if (!element) return task();
  element.innerHTML = skeleton(lines);
  return Promise.resolve().then(task).finally(() => {
    if (element.querySelector('.ui-skeleton-list')) element.replaceChildren();
  });
}
