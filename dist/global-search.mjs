import { filterQuestions } from './core.mjs';
import { filterKnowledge } from './knowledge.mjs';
import { questionPreviewHTML, highlightedText } from './question-discovery.mjs';
import { attr, button, esc } from './ui.mjs';
import { renderRich } from './rich-content.mjs';

export function renderSearchResults(container, query, { bank, state, knowledge, subject, chapter }) {
  const matches = query.trim() ? filterQuestions(bank, { search: query }, state) : [];
  const results = matches.slice(0, 25);
  const notes = query.trim()
    ? filterKnowledge(knowledge, new URLSearchParams({ q:query }), state).slice(0, 12)
    : [];
  container.innerHTML =
    results.length || notes.length
      ? `<p class="search-summary">题目 ${matches.length} 条 · 资料 ${notes.length}${notes.length === 12 ? '+' : ''} 条</p>` + results
          .map(
            (q) =>
              `<div class="search-result"><button class="search-item" data-action="show-question-preview" data-id="${attr(q.id)}">${highlightedText(q.sourceLabel || q.id, query)}${questionPreviewHTML(q, query)}<small>${esc(subject(q.subjectId)?.name)} · ${esc(chapter(q))}</small></button>${button('练一练', 'practice-one', `data-id="${attr(q.id)}"`, 'btn small')}</div>`,
          )
          .join("") +
        notes
          .map(
            (article) =>
              `<button class="search-item" data-action="open-knowledge" data-id="${attr(article.id)}">${highlightedText(article.title, query)}<small>学习资料 · ${esc(article.category)}</small></button>`,
          )
          .join("") + (matches.length > 25 ? `<a class="btn" href="#/practice?q=${encodeURIComponent(query)}">查看全部 ${matches.length} 道匹配题目</a>` : '')
      : `<p style="padding:16px 8px">${query.trim() ? "没有找到相关题目或知识点，换个关键词试试。" : "输入关键词，搜索题目或知识点。"}</p>`;
  renderRich(container);
}
