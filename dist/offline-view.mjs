import { esc,attr,button } from './ui.mjs';
export const formatBytes = bytes => bytes >= 1024 * 1024 ? (bytes/1024/1024).toFixed(1) + ' MB'
  : bytes >= 1024 ? (bytes/1024).toFixed(1) + ' KB' : Math.max(0, Math.round(bytes)) + ' B';
export function offlineProgressDisplay(progress) {
  const done = Math.max(0, Number(progress?.done) || 0), total = Math.max(0, Number(progress?.total) || 0);
  const percent = total ? Math.min(100, done / total * 100) : 0;
  return { percent, label:progress ? `已处理 ${formatBytes(done)} / ${formatBytes(total)} · ${Math.floor(percent)}%` : '正在准备离线资源…' };
}
export function offlineEstimate(state, chapterId) {
  const {manifest, cached} = state;
  const chapter = manifest.chapters.find(row => row.id === chapterId);
  if (!chapter) return '请选择章节';
  const files = new Set([...manifest.shell, ...chapter.assets]);
  let bytes = 0;
  for (const path of files) if (!cached?.has(path)) bytes += manifest.files[path].bytes;
  return bytes ? '预计下载 ' + formatBytes(bytes) + '（含所需公共资源）' : '所需资源已在本机';
}
export function offlinePage(manager, bank) {
  const state=manager.state, data=state.manifest, disabled=state.busy?'disabled':'';
  const subjectId = state.selectedSubject ?? bank.subjects[0]?.id;
  const compatible = data && bank.managedBundle !== false && data.bankRevision === bank.revision;
  const progress = offlineProgressDisplay(state.progress);
  const chapters = data?.chapters.filter(c => c.subjectId === subjectId) || [];
  const selected = chapters.find(c => c.id === state.selectedChapter) || chapters[0];
  const active = row => row.version === state.version;
  const available = state.packages.filter(active).length;
  const ready = compatible && selected && state.ready;
  return `<div class="offline-layout ${state.packages.length?'has-downloads':''}">
    ${data?`<section class="card offline-download"><h2>选择下载范围</h2>
      ${!compatible?'<p class="notice">离线包对应内置题库，请切回对应版本后再练习。</p>':''}
      <label class="field">科目<select id="offline-subject">${bank.subjects.map(s=>`<option value="${attr(s.id)}" ${s.id===subjectId?'selected':''}>${esc(s.name)}</option>`).join('')}</select></label><label class="field">章节<select id="offline-chapter">${chapters.map(c=>`<option value="${attr(c.id)}" ${c.id===state.selectedChapter?'selected':''}>${c.parentId?'　↳ ':''}${esc(c.name)} · ${c.questions} 题 · ${formatBytes(c.bytes)}</option>`).join('')}</select></label>
      <p role="status" id="offline-estimate">${esc(offlineEstimate(state,selected?.id))}</p>
      ${button('下载所选章节','offline-download',`${disabled} ${ready?'':'disabled'}`,'btn primary')}
      <p class="format-note">公共页面与字体约 ${formatBytes(data.shellBytes)}，已缓存的资源会复用。离线时可导出轻量进度，完整备份需要联网。</p>
    </section>`:''}
    <section class="card offline-shelf">
      <h2>已下载章节</h2>
      <p>${available} 个当前版本 · ${state.packages.length-available} 个待更新${state.usedBytes != null ? ' · 资源约 ' + formatBytes(state.usedBytes) : ''}</p>
      <div class="offline-packages">${state.packages.map(row=>`<article class="offline-package">
        <h3>${esc(row.subjectName)} · ${esc(row.name)}</h3>
        <p>${row.questions} 题 · ${formatBytes(row.bytes)} · ${active(row)?(state.update?'可离线使用 · 有新版':compatible?'当前版本 · 可离线使用':'当前版本 · 请切回内置题库'):'旧版本，请重新下载'}</p>
        <div class="flex">${compatible&&active(row)?`<a class="btn small" href="#/practice?subject=${encodeURIComponent(row.subjectId)}&chapter=${encodeURIComponent(row.chapterId)}">练习此章节</a>`:''}
          ${button('移除下载','offline-remove',`data-id="${attr(row.id)}" ${disabled}`,'text-btn')}</div>
      </article>`).join('')||'<p class="format-note">下载后，断网也能从这里进入章节练习。</p>'}</div>
    </section>
    <section class="card offline-overview"><h2>${navigator.onLine?'离线服务':'当前处于离线状态'}</h2>
      <p id="offline-status" role="status">${esc(state.error || state.message || (data?'':'正在准备离线服务…'))}</p>
      <div id="offline-progress" ${state.busy?'':'hidden'}><label id="offline-progress-label">${esc(progress.label)}</label><progress max="100" value="${progress.percent}" aria-labelledby="offline-progress-label"></progress></div>
      <div class="flex">${button(state.ready?'检查内容更新':'重新连接离线服务','offline-check',disabled,'btn')}${state.update?button('下载更新并刷新','offline-update',disabled,'btn primary'):''}</div>
      <details><summary>版本详情</summary><p>${data ? `题库版本 ${esc(data.bankRevision)} · 离线版本 ${esc(data.version.slice(0,12))}` : '尚无版本信息'}</p></details>
      <div class="offline-clean">${button('清理旧版本','offline-clean',state.ready?disabled:'disabled','text-btn')}<span>移除离线包不会删除学习记录。</span></div>
    </section>
  </div>`;
}
