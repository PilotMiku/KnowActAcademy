import { textOnly } from './core.mjs';
import { esc } from './ui.mjs';

const mathSpans = /(\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g;

// Keep complete math spans so truncation never leaves an unclosed formula.
export function questionExcerpt(question, limit = 240) {
  let text = question.previewText || textOnly(question.searchText || question.stem);
  if (!question.previewText) text = text.replace(/&(?:amp|lt|gt|quot|apos|nbsp);/g, value => ({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&nbsp;':' '})[value]);
  if (question.sourceLabel && text.startsWith(question.sourceLabel)) text = text.slice(question.sourceLabel.length).trim();
  if (text.length <= limit) return text.trim();
  for (const match of text.matchAll(mathSpans)) {
    if (match.index >= limit) break;
    limit = Math.max(limit, match.index + match[0].length);
  }
  return text.slice(0, limit).trim() + (limit < text.length ? '…' : '');
}

export function highlightedText(text, query = '') {
  const needle = query.trim();
  if (!needle) return esc(text);
  const expression = new RegExp('(' + needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
  // Highlight prose only; injecting markup into TeX would invalidate formulas.
  return String(text).split(mathSpans)
    .map((part, i) => i % 2 ? esc(part) : part.split(expression).map((plain, j) =>
      j % 2 ? '<mark>' + esc(plain) + '</mark>' : esc(plain)).join('')).join('');
}

export function questionPreviewHTML(question, query = '') {
  const excerpt = questionExcerpt(question);
  // highlightedText escapes all source text. Only the generated <mark> tags are HTML.
  const content = highlightedText(excerpt || '本题包含题图，可打开预览查看。', query);
  const math = /\$|\\\(|\\\[/.test(excerpt) ? ' data-preview-math' : '';
  const images = question.previewHasImages || /<img\b/i.test(question.stem);
  return `<div class="question-excerpt rich"${math}><p>${content}</p></div>${images ? '<small class="preview-image-note">含题图或原式图片，打开预览查看完整题干</small>' : ''}`;
}

export function questionPage(questions, query, route = 'practice', size = 12) {
  const requested = Number(query.get('page'));
  const pages = Math.max(1, Math.ceil(questions.length / size));
  const page = Number.isSafeInteger(requested) ? Math.max(1, Math.min(pages, requested)) : 1;
  const offset = (page - 1) * size;
  return { offset, rows: questions.slice(offset, offset + size),
    pagination: paginationHTML(page, questions.length, query, route, size) };
}

export function paginationHTML(page, total, query, route = 'practice', size = 20) {
  const pages = Math.max(1, Math.ceil(total / size));
  const href = number => { const next = new URLSearchParams(query); next.set('page', number); return `#/${route}?${next}`; };
  const visible = [...new Set([1, page - 1, page, page + 1, pages].filter(n => n >= 1 && n <= pages))].sort((a, b) => a - b);
  return `<nav class="question-pagination" aria-label="题目分页">${page > 1 ? `<a class="btn small" href="${href(page - 1)}">上一页</a>` : ''}${visible.map((n, i) => `${i && n - visible[i - 1] > 1 ? '<span aria-hidden="true">…</span>' : ''}<a class="btn small ${n === page ? 'soft' : ''}" href="${href(n)}" ${n === page ? 'aria-current="page"' : ''}>${n}</a>`).join('')}${page < pages ? `<a class="btn small" href="${href(page + 1)}">下一页</a>` : ''}<span class="muted">第 ${page} / ${pages} 页 · 共 ${total} 题</span></nav>`;
}
