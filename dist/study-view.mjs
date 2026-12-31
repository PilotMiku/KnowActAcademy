import { getBankIndex } from "./core.mjs";
import { preparationPlans, preparationTrends } from "./study.mjs";

export function learningProgressCard(progress) {
  const { total, completed, correct, completion, accuracy } = progress;
  return `<section class="card learning-progress" aria-label="当前范围学习进度"><h2>学习进度</h2><div class="learning-progress-metrics"><div><span>题目完成度</span><strong data-progress-completion>${completion}%</strong><div class="progress-bar" role="progressbar" aria-label="题目完成度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${completion}" aria-valuetext="已完成 ${completed} / ${total} 题"><span style="width:${completion}%"></span></div><small data-progress-count>已完成 ${completed} / ${total} 题</small></div><div><span>最近作答正确率</span><strong data-progress-accuracy>${accuracy === null ? "—" : `${accuracy}%`}</strong><div class="progress-bar accuracy-bar" role="progressbar" aria-label="最近作答正确率" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${accuracy ?? 0}" aria-valuetext="${accuracy === null ? "暂无有效作答" : `答对 ${correct} / ${completed} 题`}"><span style="width:${accuracy ?? 0}%"></span></div><small data-progress-correct>${completed ? `答对 ${correct} / ${completed} 题` : "暂无有效作答"}</small></div></div><p class="format-note">${total ? "按当前所选范围统计，重复作答不增加完成量；正确率取每题最近一次有效作答，解答题自评后计入。" : "当前范围没有题目，请调整章节或筛选条件。"}</p></section>`;
}

export function preparationStatusCard(metrics) {
  const { total, mastered, covered, pendingMistakes, progress, coverage, estimatedScore, trainingScore, evidence, trials, requiredTrials, requiredCoverage, referenceExamScore, round, sampleCoverage, qualifiedSections, totalSections } = metrics;
  const roundPercent = round.total ? Math.round(round.completed / round.total * 100) : 0;
  return `<section class="card preparation-live" aria-label="实时备考看板"><div class="preparation-live-head"><h2>实时备考看板</h2><span class="pill blue">答对即掌握 · 后续少量间隔抽测</span></div><div class="preparation-live-metrics"><div><span>预测得分（估算）</span><strong><span data-preparation-score data-live-field="score">${estimatedScore ?? "—"}</span><small> / 100 分</small></strong><p data-live-field="evidence">${evidence} · 覆盖 ${covered} 题 / ${sampleCoverage}%（需 ${requiredCoverage}） · 达标小节 ${qualifiedSections}/${totalSections} · 作答 ${trials} 次（需 ${requiredTrials}）${referenceExamScore === null ? "" : ` · 模拟 ${referenceExamScore} 分`}</p><p>训练表现 <b data-live-field="training">${trainingScore ?? "—"}</b> / 100</p><p>待巩固错题 <b data-preparation-pending data-live-field="pending">${pendingMistakes}</b> 题</p></div><div><span>当前掌握率</span><strong data-preparation-progress data-live-field="progress">${progress}%</strong><div class="progress-bar" data-progress-key="preparation-mastery" role="progressbar" aria-label="备考掌握进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><span style="width:${progress}%"></span></div><p data-preparation-mastery data-live-field="mastery">已掌握 ${mastered} / ${total} 题</p><p data-preparation-coverage data-live-field="coverage">已练 ${covered} / ${total} 题（${coverage}%）</p></div><div><span>本组答题进度</span><strong data-preparation-round-percent data-live-field="round-percent">${roundPercent}%</strong><div class="progress-bar" role="progressbar" aria-label="本组答题进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${roundPercent}"><span style="width:${roundPercent}%"></span></div><p data-preparation-round data-live-field="round">已完成 ${round.completed} / ${round.total} 题</p></div></div><details class="preparation-rules"><summary>查看预测与掌握规则</summary><p class="format-note">答对即掌握，移出普通重刷队列；如果其实不会做，可在答题反馈中选择“其实不会做”，撤销掌握并按错题加入错题本，后续优先巩固。至少隔一组或满一天后，仍会穿插少量已做题抽测，每组最多 3 题。优先高难度、曾错、拿不准和久未复习的题，也保留普通题随机名额。抽测答错同样回到待巩固。只有已掌握题时不为凑题量立即重刷，小题库可以次日再来。</p><p class="format-note">掌握率按最近一次有效作答统计；选择“其实不会做”按答错计入，抽测结果也会更新掌握率。训练表现包含未练题的保守估值；覆盖至少 ${requiredCoverage} 题、有效作答 ${requiredTrials} 次，且每个所选小节至少练过 2 道不同题（不足 2 题时取全部）后才显示预测；大题库还要求至少覆盖 10%。这些是练习参考门槛，不是统计置信度。样本不足时不生成预测。有本计划范围内的模拟成绩且样本达标时，取训练表现与最近模拟成绩的均值作参考，均不代表实际考试成绩。</p></details></section>`;
}

export function reviewCard(review, { button, icon }, { inPreparation = false, filtered = false } = {}) {
  const next = review.upcoming[0], due = review.due.length;
  const empty = !review.schedule.size;
  const title = due ? `${due} 道题到了复习时间` : !empty ? '目前没有到期题目'
    : filtered ? '当前范围没有复习记录' : '还没有安排复习的题目';
  const subtitle = empty ? filtered ? '试试其他科目或章节，或清除筛选查看全部安排。' : '完成答题并判分或自评后，会自动安排下次复习。'
    : `${next ? `下次复习：${new Date(next.dueAt).toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}。` : ''}按 1、3、7、14、30、60 天逐步延长间隔，答错后回到 1 天。`;
  const selected = new URLSearchParams(globalThis.location?.hash.split("?")[1] || "").get("reviewMinutes");
  const start = due ? `<label class="review-budget">复习时长<select data-review-minutes>
      <option value="0">按题量（最多 20 题）</option>
      ${[5, 10, 20].map(minutes => `<option value="${minutes}" ${String(minutes) === selected ? "selected" : ""}>约 ${minutes} 分钟</option>`).join("")}
    </select></label>
    ${button("开始到期复习", "start-spaced", inPreparation ? 'data-scope="preparation"' : "", "btn primary")}` : '';
  const action = inPreparation ? '<a class="btn" href="#/spaced">查看复习计划</a>'
    : filtered ? '<a class="btn" href="#/spaced">清除筛选</a>' : !due ? '<a class="btn primary" href="#/practice">去练习</a>' : '';
  return `<section class="card spaced-overview">
    <div><span class="pill blue">${icon("clock", 14)} ${inPreparation ? "间隔复习" : "复习安排"}</span>
      <h2>${title}</h2>
      <p class="subtitle">${subtitle}${inPreparation ? "备考抽题也会提高范围内到期题的权重。" : ""}</p>
    </div>
    <div class="flex">${start}${action}</div>
  </section>`;
}

export function conceptPanel(concepts, { esc, attr, button }) {
  return `<details class="card concept-panel"><summary>跨章节知识关联</summary><p class="subtitle">根据章节标题和题目知识点标签关联训练；相关概念答错后，所选范围内其他章节的关联题也会增加频率。</p>${concepts.length ? `<div class="concept-grid">${concepts.slice(0, 6).map((c) => `<article><strong>${esc(c.name)}</strong><p>关联 ${c.chapters.size} 个小节 · 当前范围 ${c.inScope} 题</p>${button("查看关联章节", "concept-details", `data-name="${attr(c.name)}"`, "btn small")}</article>`).join("")}</div>` : `<p class="muted">完成带有关联知识点的题目后，显示相关章节。</p>`}<p class="format-note">章节主题关联覆盖该小节全部题目。训练仅在所选范围进行，可查看关联章节后调整范围。</p></details>`;
}

export function trendPanel(bank, state, selectedId, { esc, attr }) {
  const plans = preparationPlans(state);
  const selected = plans.find((p) => p.id === selectedId) ?? plans.find((p) => p.id === state.preparation?.id) ?? plans[0];
  const rows = preparationTrends(bank, state, selected?.id);
  const completed = rows.filter((r) => r.ready), points = completed.slice(-12);
  const index = getBankIndex(bank);
  const planName = (p) => `${index.subjects.get(p.subjectId)?.name ?? p.subjectId} · ${new Date(p.startedAt).toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}`;
  const scope = selected?.chapterIds.map((id) => index.chapters.get(selected.subjectId)?.get(id)?.name).filter(Boolean).join("、");
  const delta = completed.length > 1 ? completed.at(-1).accuracy - completed[0].accuracy : null;
  const pointLabel = (r) => r.mode === "prepare-diagnostic" ? "测评" : `第 ${r.round} 组`;
  const x = (i) => points.length === 1 ? 350 : 50 + i * 570 / (points.length - 1);
  const y = (r) => 165 - r.accuracy * 1.3;
  return `<details id="preparation-trends" class="card preparation-trends" ${selectedId ? "open" : ""}><summary>备考成绩趋势</summary><div class="section-head"><h2>备考成绩趋势</h2>${delta !== null ? `<span class="pill ${delta >= 0 ? "green" : ""}">较首组 ${delta >= 0 ? "+" : ""}${delta} 个百分点</span>` : ""}</div>${plans.length ? `<div class="field"><label for="trend-plan">查看备考计划</label><select id="trend-plan">${plans.map((p) => `<option value="${attr(p.id)}" ${p.id === selected?.id ? "selected" : ""}>${esc(planName(p))}${p.id === state.preparation?.id ? " · 当前" : " · 历史"}</option>`).join("")}</select></div><p class="subtitle">${esc(scope)}</p>` : ""}${points.length ? `<div class="trend-chart-wrap" tabindex="0" role="region" aria-label="可左右滑动的正确率趋势图"><svg class="trend-chart" viewBox="0 0 680 220" role="img" aria-label="所选计划最近 ${points.length} 组已完成测评和训练的正确率趋势"><title>正确率趋势，详细数值见下方表格</title>${[0, 50, 100].map((v) => `<line x1="50" x2="620" y1="${165 - v * 1.3}" y2="${165 - v * 1.3}" class="trend-grid"/><text x="40" y="${169 - v * 1.3}" text-anchor="end">${v}%</text>`).join("")}<polyline class="trend-line" points="${points.map((r, i) => `${x(i)},${y(r)}`).join(" ")}"/>${points.map((r, i) => `<circle class="trend-point" cx="${x(i)}" cy="${y(r)}" r="5"><title>${pointLabel(r)}：${r.accuracy}%</title></circle><text x="${x(i)}" y="${y(r) - 12}" text-anchor="middle">${r.accuracy}%</text><text x="${x(i)}" y="190" text-anchor="middle">${pointLabel(r)}</text>`).join("")}</svg></div>` : `<p class="muted trend-empty">完成首组测评后生成趋势图。未完成组仅显示作答进度。</p>`}${rows.length ? `<div class="trend-table-wrap" tabindex="0" role="region" aria-label="备考逐组成绩"><table class="trend-table"><thead><tr><th>阶段</th><th>作答时间</th><th>作答</th><th>正确率</th></tr></thead><tbody>${[...rows].reverse().map((r) => `<tr><td>${pointLabel(r)}${r.ready ? "" : " · 未完成"}</td><td>${esc(new Date(r.at).toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }))}</td><td>${r.completed}/${r.total}</td><td>${r.accuracy}%</td></tr>`).join("")}</tbody></table></div>` : ""}<p class="format-note">每份计划单独比较，图表显示最近 12 组已完成结果，表格保留全部记录。图表可左右滑动。加权训练的题目分布会变化，请结合复习重点看待正确率。</p></details>`;
}
