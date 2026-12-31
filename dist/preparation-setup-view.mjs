import { PREPARATION_COUNT } from './preparation.mjs';
import { preparationTreeHTML, selectedSections } from './preparation-scope.mjs';
import { attr, button, esc } from './ui.mjs';

export function preparationSetupHTML(bank, state, selection, available, progressHTML, calendar = '') {
  const chapters = bank.subjects.find(s => s.id === selection.subjectId)?.chapters ?? [];
  return `<section class="card preparation-setup">
    <h2>${state.preparation ? "重新选择备考范围" : "选择备考范围"}</h2>
    <p class="subtitle"><span>测评与日历分别选范围，共用答题记录。</span>${calendar}</p>
    <div class="preparation-builder">
      <div class="field"><label for="prepare-subject">备考科目</label>
        <select id="prepare-subject">${bank.subjects.map((s) => `<option value="${attr(s.id)}" ${s.id === selection.subjectId ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select></div>
      <fieldset class="exam-chapters preparation-chapters" aria-describedby="prepare-availability"><legend>章节范围（可多选）</legend>
        <div class="flex">${button("全选大章", "prepare-select-all", "", "btn small")}${button("清空选择", "prepare-select-none", "", "btn small")}</div>
        <p class="scope-help">勾选大章包含全部小节。取消整章后可单选小节。</p>
        <div class="preparation-chapter-options">${preparationTreeHTML(bank, selection.subjectId, selection.chapterIds)}</div>
      </fieldset>
      <div class="preparation-launch">
        <p id="prepare-availability" aria-live="polite">${preparationAvailability(available, chapters, selection.chapterIds)}</p>
        ${button(preparationLabel(available), "begin-preparation", available ? "" : "disabled", "btn primary")}
      </div>
    </div>
    <details class="preparation-progress">
      <summary>查看所选范围的学习进度</summary><div id="prepare-learning-progress">${progressHTML}</div></details>
    <details class="preparation-options">
      <summary>训练题量与测评说明</summary>
    <div class="field"><label for="prepare-round-policy">后续训练题量</label>
      <select id="prepare-round-policy">
        <option value="adaptive" ${selection.roundPolicy === "adaptive" ? "selected" : ""}>自动强化：小题库使用短组</option>
        <option value="fixed" ${selection.roundPolicy === "fixed" ? "selected" : ""}>每组最多 20 题，不为凑数重刷</option></select></div>
    <p class="format-note">${state.preparation ? "重新测评会建立新的备考计划，已有答题记录保留。" : "首组均匀随机抽题，不受历史成绩影响。"}选择、判断、填空题自动判分，解答题需自评。</p></details>
  </section>`;
}

export function preparationLabel(count) {
  return count ? `开始 ${Math.min(PREPARATION_COUNT, count)} 题测评` : '开始测评';
}

export function preparationAvailability(count, chapters, selected) {
  const size = selectedSections(chapters, selected);
  return count ? `已选 ${size} 个小节，共 ${count} 道题${count < PREPARATION_COUNT ? "（不足 20 题，全选）" : ""}`
    : "请至少选择一个有题目的章节。";
}
