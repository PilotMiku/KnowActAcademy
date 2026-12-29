import { defaultGlassTint } from './preferences.mjs';
import { button } from "./ui.mjs";

export function displaySettingsHTML(state, fullscreen) {
  const settings = state.studySettings;
  const tint = settings.glassTint ?? defaultGlassTint;
  const options = (items, selected) => items.map(([value, name]) =>
    `<option value="${value}" ${value === selected ? "selected" : ""}>${name}</option>`).join("");
  const fullscreenControl = button(fullscreen.active() ? "退出全屏" : "进入全屏", "toggle-study-fullscreen", "", "btn");
  return `<div class="display-settings">
    <div class="field display-fullscreen">
      <label for="display-fullscreen">全屏方式</label>
      <select id="display-fullscreen" data-study-setting="fullscreen">${options([["auto","自动"],["layout","页面内全屏"],["native","系统全屏"]], settings.fullscreen ?? "auto")}</select>
      <p class="format-note">自动模式在手机上使用页面内全屏。选项在下次进入全屏时生效。</p>
      ${fullscreenControl}
    </div>
    <div class="field"><label for="display-theme">外观</label><select id="display-theme" data-study-setting="theme">${options([["system","跟随系统"],["light","浅色"],["dark","深色"]], state.theme)}</select></div>
    <div class="field glass-setting">
      <label for="display-glass">玻璃浓度 <output for="display-glass" id="glass-value">${tint}%</output></label>
      <div class="glass-range"><input type="range" id="display-glass" min="0" max="100" step="1" value="${tint}" data-study-setting="glassTint" aria-describedby="glass-scale"></div>
      <div id="glass-scale"><span>通透</span><span>默认 ${defaultGlassTint}%</span><span>浓郁</span></div>
    </div>
    <div class="field"><label for="display-font">阅读字号</label><select id="display-font" data-study-setting="fontSize">${options([["normal","标准"],["large","大"],["larger","更大"]], settings.fontSize)}</select></div>
    <div class="field"><label for="display-spacing">阅读行距</label><select id="display-spacing" data-study-setting="lineSpacing">${options([["normal","标准"],["relaxed","宽松"]], settings.lineSpacing)}</select></div>
    <div class="field"><label for="display-motion">动态效果</label><select id="display-motion" data-study-setting="motion">${options([["system","跟随系统"],["reduced","减少动态效果"]], settings.motion ?? "system")}</select></div>
    <label class="display-focus"><input type="checkbox" data-study-setting="focus" ${settings.focus ? "checked" : ""}>答题时使用专注布局</label>
    <p class="format-note">设置自动保存。题干与解析图片可点击放大，支持键盘回车打开。</p>
  </div>`;
}
