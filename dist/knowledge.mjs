import { finalExamsLink } from './final-exams.mjs';
import { favoriteButton } from './favorite-button.mjs';
import { normalizeReadingPositions, readingView } from "./knowledge-reading.mjs";

export const emptyKnowledge = () => ({
  articles: [],
  sources: {},
  stats: {},
  sourceNotice: "",
  error: "",
});

export function normalizeKnowledgeRecords(state) {
  for (const key of ["knowledgeRead", "knowledgeFavorites", "knowledgeRecalled"]) {
    state[key] = [
      ...new Set(
        Array.isArray(state[key])
          ? state[key].filter((id) => typeof id === "string")
          : [],
      ),
    ];
  }
  state.knowledgeRecallDrafts ??= {};
  try { state.knowledgePositions = normalizeReadingPositions(state.knowledgePositions); }
  catch { state.knowledgePositions = {}; }
  return state;
}

export function knowledgeGroupId(data, article) {
  return article.sources.some(ref => data.sources[ref.id]?.path?.startsWith("question-bank/习概/"))
    ? "xigai" : "category:" + (article.category || "其他资料");
}

export function knowledgeGroups(data) {
  const groups = new Map();
  for (const article of data.articles) {
    const id = knowledgeGroupId(data, article);
    if (!groups.has(id)) groups.set(id, { id, name: id === "xigai" ? "习概资料" : article.category || "其他资料", articles: [] });
    groups.get(id).articles.push(article);
  }
  return [...groups.values()].sort((a, b) => a.id === "xigai" ? -1 : b.id === "xigai" ? 1 : 0);
}

export const knowledgeGroupURL = id => "#/knowledge?group=" + encodeURIComponent(id);
const categoryLabel = (category, group) => group?.id === "xigai"
  ? ({ "章节笔记": "笔记", "专题提纲": "提纲" }[category] || category) : category;

export function filterKnowledge(data, query, state) {
  const needle = (query.get("q") || "").trim().toLocaleLowerCase();
  return data.articles.filter(
    (article) =>
      (!query.get("group") || knowledgeGroupId(data, article) === query.get("group")) &&
      (!query.get("category") || article.category === query.get("category")) &&
      (query.get("view") !== "favorites" ||
        state.knowledgeFavorites.includes(article.id)) &&
      (!needle ||
        `${article.title} ${article.searchText}`
          .toLocaleLowerCase()
          .includes(needle)),
  );
}

export function knowledgePage(data, state, route, ui, lastList = '') {
  if (data.loading) return '<section class="card" role="status"><h1>学习资料</h1><p>正在加载资料，可先到题库练习。</p></section>';
  const { esc, attr, icon, button, head } = ui;
  const groups = knowledgeGroups(data);
  const breadcrumbs = () => `<nav class="knowledge-breadcrumbs" aria-label="资料路径">
    <a href="#/knowledge">${icon("back", 14)} 返回学习资料</a>
  </nav>`;
  const compact = globalThis.matchMedia?.('(max-width:700px)').matches;
  if (data.error)
    return `${head("学习资料", "阅读笔记与学习指南，整理学习进度。")}
    <section class="card empty"><h2>暂时无法加载知识点</h2><p>${esc(data.error)}</p>${button("重新加载", "reload-knowledge", "", "btn primary")}</section>`;
  const sourceLink = (reference, label) => {
    const source = data.sources[reference.id];
    if (!source) return "";
    return `<a class="btn small" href="./knowledge-source/${encodeURIComponent(source.id)}.${source.type}${source.type === "pdf" ? `#page=${reference.page || 1}` : ""}" target="_blank" rel="noopener" ${["docx", "txt"].includes(source.type) ? `download="${attr(source.name)}"` : ""}>${icon("folder", 14)} ${label || ({pdf: `原 PDF · ${source.pages} 页`, md: "Markdown 原文", docx: "下载 Word 原文", txt: "下载 TXT 原文"}[source.type] || "下载原文")}</a>`;
  };
  const toggleFavorite = (article) =>
    favoriteButton(article.id, state.knowledgeFavorites.includes(article.id), "btn small reading-favorite", "knowledge-favorite");

  if (route.parts[1]) {
    const article = data.articles.find((a) => a.id === route.parts[1]);
    if (!article)
      return `${head("未找到这份资料", "可以返回目录查看现有知识点。", '<a class="btn" href="#/knowledge">返回目录</a>')}`;
    const read = state.knowledgeRead.includes(article.id);
    const recalling = route.query.get("recall") === "1" && article.kind === "note";
    const reading = readingView(article, data.sources, state.knowledgePositions, route.query);
    const headings = recalling ? article.headings : reading.headings;
    const sectionIndex = reading.sections.findIndex(s => s.id === reading.chapter);
    const sectionURL = chapter => `#/knowledge/${article.id}?chapter=${chapter}`;
    const chapterNavigation = !recalling && reading.sections.length ? `<nav class="reading-chapters" aria-label="分章阅读"><label>阅读范围<select class="input" data-reading-section><option value="all" ${reading.chapter === "all" ? "selected" : ""}>全文</option>${reading.sections.map((s, i) => `<option value="${attr(s.id)}" ${reading.chapter === s.id ? "selected" : ""}>${i + 1}. ${esc(s.title)}</option>`).join("")}</select></label><div class="reading-chapter-links">${sectionIndex > 0 ? `<a class="btn small" href="${sectionURL(reading.sections[sectionIndex - 1].id)}">上一章</a>` : ""}${sectionIndex >= 0 && sectionIndex < reading.sections.length - 1 ? `<a class="btn small" href="${sectionURL(reading.sections[sectionIndex + 1].id)}">下一章</a>` : ""}${reading.chapter === "all" ? `<a class="btn small" href="${sectionURL(reading.sections[0].id)}">分章阅读</a>` : `<a class="btn small" href="${sectionURL("all")}">查看全文</a>`}</div></nav>` : "";
    const group = groups.find(g => g.id === knowledgeGroupId(data, article));
    const index = group.articles.indexOf(article);
    const previous = group.articles[index - 1],
      next = group.articles[index + 1];
    const directory = knowledgeGroupURL(group.id);
    const fromSearch = lastList.startsWith('#/knowledge?') && lastList !== directory &&
      filterKnowledge(data, new URLSearchParams(lastList.slice(lastList.indexOf('?') + 1)), state).includes(article);
    const sources = article.sources.map(ref => sourceLink(ref)).join('');
    const toc = headings.length ? `<aside class="card reading-toc"><details ${compact ? '' : 'open'}>
      <summary>本篇目录 <small>${headings.length} 节 <span data-reading-progress></span></small></summary>
      <div>${headings.map(h => `<button data-action="knowledge-scroll" data-target="${attr(h.id)}" style="--level:${Math.min(3, Math.max(0, h.level - 2))}">${esc(h.title)}</button>`).join('')}</div>
    </details></aside>` : '';
    return `<div class="reading-heading">
      <nav class="knowledge-breadcrumbs" aria-label="资料路径">
        ${fromSearch ? `<a href="${attr(lastList)}">${icon("back", 14)} 返回筛选结果</a>` : ''}
        <a href="${attr(directory)}" aria-label="返回资料目录">${fromSearch ? '' : icon("back", 14)} ${esc(group.name)}</a>
      </nav>
      <div class="reading-toolbar">
        ${article.kind === "note" ? recalling ? `<a class="btn small" href="#/knowledge/${attr(article.id)}">返回正文</a>` : button("主动回忆", "knowledge-recall", `data-id="${attr(article.id)}"`, "btn small") : ""}
        ${toggleFavorite(article)}
        ${button(`${icon("check", 15)} ${read ? "标为未读" : "标为已读"}`, "knowledge-read", `data-id="${attr(article.id)}"`, "btn small " + (read ? "" : "primary"))}
      </div>
    </div>
    <div class="reading-layout ${headings.length ? "" : "no-toc"}">
      ${toc}
      <article class="card reading-paper" ${!recalling && article.kind === "note" ? `data-reading-article="${attr(article.id)}" data-reading-chapter="${attr(reading.chapter)}" data-reading-revision="${attr(reading.revision)}"` : ""}>
        <header>
          <h1>${esc(article.title)}</h1>
          <div class="reading-meta">
            <span>${article.kind === "note" ? `约 ${article.minutes} 分钟` : "PDF 汇编资料"} · ${read ? '已读' : '未读'}${state.knowledgeRecalled.includes(article.id) ? ' · 已回忆核对' : ''}</span>
            ${sources ? `<details class="reading-sources" ${compact ? '' : 'open'}><summary>来源文件</summary><div class="flex source-links">${sources}</div></details>` : ''}
          </div>
        </header>
          ${chapterNavigation}${article.kind === "note" ? recalling ? `<section class="recall-exercise"><h2>先回忆，再对照</h2><label class="field"><span>不看原文，写下本篇的核心概念和要点</span><textarea class="input" data-recall-text="${attr(article.id)}" maxlength="10000" rows="8">${esc(state.knowledgeRecallDrafts[article.id] || "")}</textarea></label><details class="recall-reference"><summary>展开原文，核对遗漏</summary><div class="reading-content rich" data-rich="${attr(article.html)}"></div></details>${button(state.knowledgeRecalled.includes(article.id) ? "已完成回忆核对" : "已对照原文，完成回忆核对", "knowledge-recalled", `data-id="${attr(article.id)}" ${!state.knowledgeRecallDrafts[article.id]?.trim() || state.knowledgeRecalled.includes(article.id) ? "disabled" : ""}`, "btn primary")}<p class="format-note">草稿自动保存。回忆记录与已读记录分别统计；请先展开原文核对。</p></section>` : `<div class="reading-content rich" data-rich="${attr(reading.html)}"></div>` : `<div class="pdf-reading-card">${icon("book", 36)}<h2>打开原始 PDF 阅读</h2><p>这份资料是 PDF 汇编，保留原来的页面和排版。</p>${article.sources.map((ref) => sourceLink(ref, "打开 PDF 资料")).join("")}</div>`}
          <nav class="reading-adjacent" aria-label="上一篇和下一篇">${previous ? `<a href="#/knowledge/${previous.id}"><small>上一篇</small><span>${esc(previous.title)}</span></a>` : "<span></span>"}${next ? `<a href="#/knowledge/${next.id}"><small>下一篇</small><span>${esc(next.title)}</span></a>` : ""}</nav>
        </article>
      </div>`;
  }

  const group = groups.find(g => g.id === route.query.get("group"));
  if (route.query.has("group") && !group)
    return `${head("未找到这个资料分类", "返回学习资料，选择现有分类。", '<a class="btn" href="#/knowledge">返回学习资料</a>')}`;
  const scope = group?.articles || data.articles;
  const articles = filterKnowledge(data, route.query, state);
  const done = scope.filter(a => state.knowledgeRead.includes(a.id)).length;
  const landing = !group && !["q", "view", "category"].some(key => route.query.has(key));
  const link = (key, value) => {
    const query = new URLSearchParams(route.query);
    value ? query.set(key, value) : query.delete(key);
    return "#/knowledge" + (query.size ? "?" + query.toString() : "");
  };
  const categories = [...new Set(scope.map(a => a.category))];
  const sourceIds = new Set(scope.flatMap(a => a.sources.map(ref => ref.id)));
  const formats = [["pdf", "原始 PDF"], ["docx", "Word"], ["txt", "TXT"]]
    .map(([type, label]) => [label, [...sourceIds].filter(id => data.sources[id]?.type === type).length])
    .filter(([, count]) => count).map(([label, count]) => `<span>${count} 份${label}</span>`).join("");
  const descriptions = { "习概资料": "章节笔记、专题提纲与汇编资料，按需选择。", "编程入门": "从基础开始，边学边实践。", "开发工具": "Git、AI 编程工具与插件开发指南。", "部署指南": "网站发布与服务器部署资料。", "升学准备": "专业选择与面试准备资料。" };
  const categoryIcons = { "编程入门":"lightbulb", "开发工具":"settings", "部署指南":"upload", "升学准备":"target" };
  const favorites = route.query.get("view") === "favorites";
  const filters = `<div class="card knowledge-filters">
    <label class="knowledge-search">
      <span class="sr-only">搜索学习资料全文</span>${icon("search", 18)}
      <input class="input" data-knowledge-query type="search" value="${attr(route.query.get("q") || "")}" placeholder="${group ? "搜索当前分类" : "搜索全部资料"}">
    </label>
    <a class="btn small glass-action ${favorites ? "active" : ""}" href="${link("view", favorites ? "" : "favorites")}">${icon("star", 14)} ${favorites ? "查看全部" : "只看收藏"}</a>
  </div>`;
  const shortcuts = landing ? `<nav class="final-exam-links knowledge-shortcuts" aria-label="数学资料">
    <a class="btn glass-action" href="#/reference">${icon("calculator", 15)} 数学章节速查</a>
    ${finalExamsLink()}
  </nav>` : "";
  const recent = (state.readingHistory ?? []).map(item => scope.find(a => a.id === item.id)).find(Boolean);
  const lastGroup = recent && knowledgeGroupId(data, recent);
  if (lastGroup) groups.sort((a,b) => Number(b.id === lastGroup) - Number(a.id === lastGroup));
  const resume = recent && landing ? `<a class="knowledge-continue" href="#/knowledge/${attr(recent.id)}">
    ${icon('book',17)} <span>继续阅读</span><b>${esc(recent.title)}</b> ${icon('arrow',15)}
  </a>` : '';
  const overview = `<header class="knowledge-overview page-head ${landing ? "knowledge-landing" : ""}">
    <div class="knowledge-intro">
      <h1>${esc(group?.name || '学习资料')}</h1>
      <p class="knowledge-counts"><span>${scope.filter(a => a.kind === "note").length} 篇知识笔记</span>${formats}</p>
    </div>
    <div class="knowledge-progress">
      <b>${done}<small> / ${scope.length}</small></b>
      <span>已读 · 已回忆核对 ${scope.filter(a => state.knowledgeRecalled.includes(a.id)).length} 篇</span>
      <div class="progress-bar"><span style="width:${scope.length ? done / scope.length * 100 : 0}%"></span></div>
    </div>
    ${shortcuts}
  </header>`;
  if (landing) return `<div class="knowledge-library">${overview}${filters}${resume}
    <div class="section-head"><h2>资料分类</h2><span class="muted">${groups.length} 个分类</span></div>
    <div class="chapter-grid knowledge-group-grid">${groups.map((g, i) => {
      const read = g.articles.filter(a => state.knowledgeRead.includes(a.id)).length;
      const href = knowledgeGroupURL(g.id);
      return `<section class="card chapter-card chapter-color-${i % 4} knowledge-group-card" data-knowledge-group="${attr(g.id)}">
        <span class="chapter-glyph">${icon(categoryIcons[g.name] || "book", 23)}</span>
        <a href="${href}" class="chapter-title knowledge-group-title"><h3>${esc(g.name)}</h3></a>
        <p class="chapter-description">${esc(descriptions[g.name] || "打开目录，按需阅读。")}</p>
        <div class="progress-bar"><span style="width:${g.articles.length ? read / g.articles.length * 100 : 0}%"></span></div>
        <span class="muted">已读 ${read} / ${g.articles.length} 份</span>
        <a class="chapter-link" href="${href}">查看资料 ${icon("arrow", 15)}</a>
      </section>`;
    }).join("")}</div>${!groups.length ? '<section class="card empty"><h2>暂无学习资料</h2></section>' : ""}</div>`;
  return `<div class="knowledge-library">${breadcrumbs()}${overview}${filters}
    <nav class="knowledge-categories" aria-label="资料分类"><a class="${!route.query.get("category") ? "active" : ""}" href="${link("category", "")}">全部资料</a>${categories.map(category => `<a href="${link("category", category)}" class="${route.query.get("category") === category ? "active" : ""}">${esc(categoryLabel(category, group))}</a>`).join("")}<span class="grow"></span><small>共 ${articles.length} 份</small></nav>
    <div class="knowledge-grid">${articles.map(article => {
      const read = state.knowledgeRead.includes(article.id);
      const category = categoryLabel(article.category, group);
      return `<article class="card knowledge-card">
        <div class="knowledge-card-top"><span class="pill">${esc(category)}</span><span class="knowledge-read-badge ${read ? 'read' : ''}">${read ? '已读' : '未读'}</span></div>
        <a href="#/knowledge/${attr(article.id)}" class="knowledge-title"><h2>${esc(article.title)}</h2></a>
        <details class="knowledge-abstract" ${compact ? '' : 'open'}><summary>查看摘要</summary><p><span>${esc(category)} · </span>${article.kind === 'pdf' ? 'PDF' : `约 ${article.minutes} 分钟`}　${esc(article.excerpt)}</p></details>
        ${toggleFavorite(article)}
      </article>`;
    }).join('')}</div>
    ${!articles.length ? `<section class="card empty"><h2>没有找到相关资料</h2><p>试试其他关键词，或切换资料分类。</p><a class="btn primary" href="${group ? knowledgeGroupURL(group.id) : "#/knowledge"}">查看全部资料</a></section>` : ""}
    ${group?.id === "xigai" ? `<details class="card knowledge-source-notice"><summary>原资料说明</summary><div class="rich reading-content" data-rich="${attr(data.sourceNotice)}"></div></details>` : ""}</div>`;
}
