import { feedbackKinds, questionGuidance, difficultyLabels, editorialGuidance, starLabels } from './question-guidance.mjs';
import { questionPreviewHTML, questionPage } from './question-discovery.mjs';
import { esc, attr, button, icon } from './ui.mjs';
import { supplementalAnalysis, analysisReview } from './supplemental-analysis.mjs';
import { estimatedDifficulty } from './question-difficulty.mjs';
import { evidenceLabels, evidenceMeta, evidenceMapForBank } from './question-evidence.mjs';

export function createQualityPages({ getBank, getState, route }) {
  const evidenceCache = new WeakMap();
  function evidenceForBank(bank) {
    if (!evidenceCache.has(bank)) evidenceCache.set(bank, evidenceMapForBank(bank));
    return evidenceCache.get(bank);
  }
  function evidenceHref(query, id) {
    const next = new URLSearchParams(query);
    next.set('view', 'bank');
    next.set('evidence', id);
    next.delete('issue');
    next.delete('page');
    return '#/quality' + (next.size ? '?' + next : '');
  }
  function evidenceCards(query, current, evidenceSummary) {
    const entries = [['all', '全部证据', evidenceSummary.total], ...Object.entries(evidenceLabels).map(([id, label]) => [id, label, evidenceSummary.counts[id] ?? 0])];
    return entries.map(([id, label, count]) => `<a class="evidence-chip ${current === id ? 'active' : ''}" href="${attr(evidenceHref(query, id))}" ${current === id ? 'aria-current="true"' : ''}><span>${esc(label)}</span><b>${count}</b></a>`).join('');
  }
  function calibration(bank, state) {
    const byId = new Map(bank.questions.map(q => [q.id, q]));
    const latest = new Map();
    for (const attempt of state.attempts || []) {
      if (typeof attempt.correct !== 'boolean' || !Number.isFinite(attempt.at)) continue;
      const previous = latest.get(attempt.questionId);
      if (!previous || attempt.at >= previous.at) latest.set(attempt.questionId, attempt);
    }
    const rows = new Map([1, 2, 3, 4, 5].map(stars => [stars, { stars, questions: 0, correct: 0, durations: [] }]));
    for (const [id, attempt] of latest) {
      const question = byId.get(id);
      const estimate = question && estimatedDifficulty(question);
      const row = estimate && rows.get(estimate.stars);
      if (!row) continue;
      row.questions += 1;
      if (attempt.correct) row.correct += 1;
      if (Number.isFinite(attempt.durationMs) && attempt.durationMs > 0) row.durations.push(attempt.durationMs);
    }
    const median = values => {
      if (!values.length) return null;
      const sorted = [...values].sort((a, b) => a - b), middle = Math.floor(sorted.length / 2);
      return sorted.length % 2 ? sorted[middle] : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
    };
    const data = [...rows.values()].map(row => ({
      ...row,
      accuracy: row.questions ? Math.round(row.correct / row.questions * 100) : null,
      median: median(row.durations),
    }));
    const total = data.reduce((sum, row) => sum + row.questions, 0);
    const sampled = data.filter(row => row.questions >= 3).length;
    const level = total >= 30 && sampled >= 3 ? '样本可用' : total >= 10 ? '样本偏少' : '样本不足';
    const low = data.filter(row => row.stars <= 2 && row.questions >= 3);
    const high = data.filter(row => row.stars >= 4 && row.questions >= 3);
    const weighted = group => {
      const count = group.reduce((sum, row) => sum + row.questions, 0);
      return count ? group.reduce((sum, row) => sum + row.correct, 0) / count : null;
    };
    const lowAccuracy = weighted(low), highAccuracy = weighted(high);
    const trend = lowAccuracy === null || highAccuracy === null ? '样本还不足以判断趋势'
      : highAccuracy <= lowAccuracy ? '正确率随难度上升而下降，方向一致'
        : '正确率未随难度上升而下降，建议继续积累样本';
    return { data, total, level, trend };
  }
  function calibrationHTML(bank, state) {
    const result = calibration(bank, state);
    const rows = result.data.map(row => `<tr class="calibration-row" data-stars="${row.stars}"><th scope="row">${'★'.repeat(row.stars)}${'☆'.repeat(5 - row.stars)}</th><td>${row.questions}</td><td>${row.accuracy === null ? '—' : row.accuracy + '%'}</td><td>${row.median === null ? '—' : Math.round(row.median / 1000) + ' 秒'}</td></tr>`).join('');
    return `<section class="card quality-calibration"><div class="card-head"><h2>难度初评校准（本机样本）</h2><span class="pill">${esc(result.level)}</span></div><p>按本机最近一次作答统计，只观察自动初评与实际正确率是否同向，不改变练习排序、备考权重或难度筛选。</p>${result.total ? `<div class="calibration-table-wrap"><table class="calibration-table"><thead><tr><th>初评</th><th>已作答</th><th>正确率</th><th>中位用时</th></tr></thead><tbody>${rows}</tbody></table></div><p class="format-note">共 ${result.total} 道有作答记录的题目。${esc(result.trend)}。</p>` : '<div class="study-empty">还没有足够作答记录。完成一些练习后，这里会用本机最近一次作答做校准观察。</div>'}</section>`;
  }
  function qualityPage() {
    const bank = getBank(), state = getState(), query = route().query;
    const feedback = state.questionFeedback || {};
    const mine = query.get('view') === 'mine' || (!query.has('view') && !query.has('evidence') &&
      (['open','reviewed'].includes(query.get('issue')) || (!query.has('issue') && Object.keys(feedback).length > 0)));
    const issue = query.get('issue') || (mine ? 'open' : 'all');
    const requestedEvidence = query.get('evidence') || 'all';
    const evidence = evidenceForBank(bank);
    const evidenceAvailable = evidence.size > 0;
    const evidenceSummary = { total: evidence.size, counts: {} };
    for (const status of evidence.values())
      evidenceSummary.counts[status] = (evidenceSummary.counts[status] ?? 0) + 1;
    const evidenceFilter = evidenceAvailable && (requestedEvidence === 'all' || Object.hasOwn(evidenceLabels, requestedEvidence)) ? requestedEvidence : 'all';
    const evidenceOf = q => evidence.get(q.id) ?? null;
    const needsAnalysis = q => q.analysisMissing && !['verified', 'review'].includes(supplementalAnalysis(q)?.status);
    const needsReview = q => q.answerVerified === false || q.sourceIncomplete || analysisReview(q);
    const flagged = q => needsReview(q) || q.analysisMissing || feedback[q.id];
    const matchesIssue = q => issue === 'all' ||
      issue === 'answer' && needsReview(q) || issue === 'analysis' && needsAnalysis(q) ||
      issue === 'supplemented' && ['verified', 'review'].includes(supplementalAnalysis(q)?.status) ||
      issue === 'open' && feedback[q.id]?.status === 'open' || issue === 'reviewed' && feedback[q.id]?.status === 'reviewed';
    const questions = bank.questions.filter(q => {
      if (mine) return feedback[q.id] && matchesIssue(q);
      if (evidenceFilter !== 'all') return evidenceOf(q) === evidenceFilter && matchesIssue(q);
      if (issue !== 'all') return matchesIssue(q);
      return evidenceAvailable && query.has('evidence') ? evidence.has(q.id) : flagged(q);
    });
    const { rows, pagination } = questionPage(questions, query, 'quality');
    const counts = [['答案待核或原件缺损', bank.questions.filter(needsReview).length],
      ['解析待补全', bank.questions.filter(needsAnalysis).length], ['个人待核对', Object.values(feedback).filter(f => f.status === 'open').length]];
    if (evidenceAvailable) counts.push(['未独立复算', evidenceSummary.counts['not-independently-recomputed'] ?? 0]);
    const partial = bank.questions.filter(q => supplementalAnalysis(q)?.status === 'partial').length;
    const unresolved = bank.questions.filter(q => supplementalAnalysis(q)?.status === 'unresolved').length;
    const supplemented = bank.questions.filter(q => ['verified', 'review'].includes(supplementalAnalysis(q)?.status)).length;
    const emptyMessage = mine ? issue === 'open' ? '目前没有个人待核对记录。可从题目中的「题目纠错」添加疑问。' : '没有符合筛选的个人记录。'
      : evidenceFilter !== 'all' && issue !== 'all'
      ? '当前没有同时符合问题与证据筛选的记录。可点上方证据标签查看全部证据记录。'
      : '当前没有符合条件的记录。';
    const metaFor = q => [
      q.analysisMissing ? ['verified', 'review'].includes(supplementalAnalysis(q)?.status) ? '已有本站补充解析' : supplementalAnalysis(q)?.status === 'partial' ? '解析部分补充' : '解析待补全' : '',
      needsReview(q) ? '仅供查阅' : '',
      feedback[q.id] ? `${feedbackKinds[feedback[q.id].kind]} · ${feedback[q.id].status === 'open' ? '个人待核对' : '个人已核对'}` : '',
      evidenceAvailable && evidenceOf(q) ? `数学证据：${evidenceLabels[evidenceOf(q)]}` : '',
    ].filter(Boolean).join(' · ');
    const links = ['issue=answer','issue=analysis','view=mine&issue=open','evidence=not-independently-recomputed'];
    const summary = counts.map(([label,count],i) => `<a class="card big-stat" href="#/quality?${links[i]}"><p>${label}</p><b>${count}</b></a>`).join('');
    return `<header class="page-head quality-heading"><h1>题目质量与纠错</h1>
        <nav class="tool-tabs quality-tabs" aria-label="核对范围">
          <a href="#/quality?view=mine" ${mine?'class="active" aria-current="page"':''}>个人待核对 <small>${counts[2][1]}</small></a>
          <a href="#/quality?view=bank" ${mine?'':'class="active" aria-current="page"'}>题库覆盖</a>
        </nav>
      </header>
      ${mine ? '<p class="format-note">个人核对仅保存在学习记录中，不改变评分资格和题库复算状态。</p>' : `<div class="stat-cards quality-totals">${summary}</div>`}
      <div class="quality-filters">
        <div class="field quality-filter"><label for="quality-issue">查看问题</label><select data-glass-picker id="quality-issue" data-filter="issue">${(mine ? [['open','个人待核对'],['reviewed','个人已核对'],['all','我的全部记录']] : [['all', query.has('evidence')?'全部题目':'全部问题记录'], ['answer', '答案待核实 / 原件缺损'], ['analysis', '解析待补全'], ['supplemented', '已有本站补充解析'], ['open', '个人待核对'], ['reviewed', '个人已核对']]).map(([id, label]) => `<option value="${id}" ${issue === id ? 'selected' : ''}>${label}</option>`).join('')}</select></div>
        ${!mine && evidenceAvailable ? `<div class="field quality-filter"><label for="quality-evidence">数学证据</label><select data-glass-picker id="quality-evidence" data-filter="evidence">${[['all', '全部证据'], ...Object.entries(evidenceLabels)].map(([id, label]) => `<option value="${id}" ${evidenceFilter === id ? 'selected' : ''}>${label}</option>`).join('')}</select></div>` : ''}
        ${button(icon('download', 17) + '导出纠错清单', 'export-feedback', '', 'btn glass-action')}
      </div>
      ${mine ? '' : `<details class="quality-notes"><summary>复算证据、评级与校准说明</summary>
      <section class="card quality-help">${supplemented || partial || unresolved ? `<p>原资料缺少主解析的题目中，${supplemented} 题已有完整的本站补充推导；另有 ${partial} 题只补充了现存题干，${unresolved} 题因原题缺损无法可靠补全。补充解析与原文分开保存，题目疑点仍保留核对标记。</p>` : ''}<p>发现问题时，可从题目页或下面的列表记录公式、答案、解析和图片疑问。所有记录保存在你的学习数据中，可随备份导出。</p><p class="format-note">编辑学习标注已覆盖 ${bank.questions.filter(q => editorialGuidance[q.id]).length} 题；内置题库已覆盖五星难度初评，可添加个人难度、知识点和方法标注。自动初评根据知识点与可识别的解题要点估计，尚未经实测校准，仅为练习建议。数学证据状态与难度校准观察都不改变评分资格、练习排序或备考权重。</p></section>
      ${evidenceAvailable ? `<section class="card quality-evidence"><div class="card-head"><h2>数学证据覆盖</h2><a class="pill" href="#/quality?view=bank&evidence=all">${evidenceSummary.total} 题</a></div><p>证据状态说明题目是否经过独立复算或本站补充推导，不等同于答案正确性认证；符号计算结果只作筛查线索，不计入独立复算。编辑记录更新于 ${esc(evidenceMeta.updated)}，补充解析更新于 ${esc(evidenceMeta.supplementalUpdated)}。</p><div class="evidence-chips">${evidenceCards(query, evidenceFilter, evidenceSummary)}</div></section>` : '<section class="card quality-evidence"><div class="card-head"><h2>数学证据覆盖</h2><span class="pill">不可用</span></div><p>当前题库不是内置题库，暂无逐题数学证据索引。</p></section>'}
      ${calibrationHTML(bank, state)}
      </details>`}
      <section class="card quality-results">${questions.length ? rows.map(q => `<article class="collection-item"><div class="grow"><strong>${esc(q.sourceLabel || q.id)}</strong>${questionPreviewHTML(q)}<p class="collection-meta">${metaFor(q)}</p></div><div class="collection-actions">${button('预览', 'show-question-preview', `data-id="${attr(q.id)}"`, 'btn small')}${button('记录与核对', 'question-feedback', `data-id="${attr(q.id)}"`, 'btn small')}</div></article>`).join('') + pagination : `<div class="study-empty">${emptyMessage}</div>`}</section>
    `;
  }
  function feedbackForm(q) {
    const row = getState().questionFeedback[q.id];
    return `<p>${esc(q.sourceLabel || q.id)}</p><p class="format-note">记录个人疑问和核对证据，原题与原答案保留。标为“个人已核对”不会让待核实题进入评分。</p><input id="feedback-question" type="hidden" value="${attr(q.id)}"><div class="field"><label for="feedback-kind">问题类型</label><select data-glass-picker id="feedback-kind">${Object.entries(feedbackKinds).map(([id, label]) => `<option value="${id}" ${row?.kind === id ? 'selected' : ''}>${label}</option>`).join('')}</select></div><div class="field"><label for="feedback-text">问题描述与核对依据</label><textarea class="input" id="feedback-text" maxlength="5000" rows="6" placeholder="例如：哪一个公式有疑问、原件页码、你的计算或更正建议">${esc(row?.text || '')}</textarea></div><div class="field"><label for="feedback-status">个人核对状态</label><select data-glass-picker id="feedback-status"><option value="open">待核对</option><option value="reviewed" ${row?.status === 'reviewed' ? 'selected' : ''}>个人已核对</option></select></div><p id="feedback-error" role="alert"></p>`;
  }
  function annotationForm(q) {
    const guidance = questionGuidance(q, getState().questionAnnotations);
    return `<p>${esc(q.sourceLabel || q.id)} · ${esc(guidance.origin)}</p><p class="format-note">个人标注与原题分开保存，可用于筛选和知识点关联。留空知识点可取消个人知识点关联。</p><input id="annotation-question" type="hidden" value="${attr(q.id)}"><div class="field"><label for="annotation-difficulty">建议难度</label><select data-glass-picker id="annotation-difficulty">${Object.entries(starLabels).map(([id, label]) => `<option value="${id}" ${guidance.stars === Number(id) ? 'selected' : ''}>${'★'.repeat(Number(id))}${'☆'.repeat(5 - Number(id))} · ${label}</option>`).join('')}<option value="unrated" ${!guidance.stars ? 'selected' : ''}>待标注</option><optgroup label="旧版标注（兼容）">${Object.entries(difficultyLabels).filter(([id]) => id !== 'unrated').map(([id, label]) => `<option value="${id}">${label}</option>`).join('')}</optgroup></select></div><div class="field"><label for="annotation-concepts">知识点（逗号分隔，最多 12 个）</label><input class="input" id="annotation-concepts" maxlength="720" value="${attr(guidance.concepts.join('，'))}"></div><div class="field"><label for="annotation-method">解题方法与注意事项</label><textarea class="input" id="annotation-method" rows="4" maxlength="1000">${esc(guidance.method)}</textarea></div><p id="annotation-error" role="alert"></p>`;
  }
  return { qualityPage, feedbackForm, annotationForm };
}
