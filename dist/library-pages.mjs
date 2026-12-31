import { questionCounts, questionCountDescription } from "./question-counts.mjs";
import { getBankIndex } from "./core.mjs";
import { icon, esc, attr, button, head } from "./ui.mjs";

export function createLibraryPages({ getBank, getState = () => ({}), sync, getConfiguredAPI, openDialog, shortDate, lastSync = () => null }) {
  function peerCard() {
    const last = lastSync();
    return `<section class="card peer-card">
      <div class="peer-copy"><div class="peer-caption">${icon('refresh',16)} 跨设备学习</div>
      <h2>扫码同步</h2>
      <p>同一 Wi-Fi 下，在这台设备发起同步，用另一台设备扫一扫。核对后合并两边的学习记录。</p>
      <div class="peer-actions">${button(icon('grid',17) + ' 发起同步','peer-quick','','btn primary')}${button(icon('fullscreen',17) + ' 扫一扫','peer-scan')}${button('离线互扫','peer-create','','text-btn')}</div></div>
      <div class="peer-aside"><p>${last ? esc(last.source) + ' · ' + esc(new Date(last.at).toLocaleString('zh-CN', {hour12:false})) : '免登录，记录在设备间直接传输'}</p>
      ${button(icon('clock',16) + ' 同步记录','peer-history','','text-btn')}
      ${button(icon('upload',16) + ' 合并备份文件','peer-file','','text-btn')}</div></section>`;
  }
  function cloudCard() {
    return `<section class="card library-card cloud-card">
      <div class="cloud-line"><h2>服务器同步</h2>
        <span class="pill ${sync.connected ? 'green' : ''}">${sync.connected ? '已连接 · 版本 ' + esc(String(sync.version)) : '未连接'}</span>
        ${sync.connected ? button('上传本机进度','cloud-upload') + button('恢复服务器进度','cloud-download') + button('断开连接','cloud-disconnect','','text-btn')
          : button('连接同步服务器','cloud-connect','','btn small')}
      </div>
      <details class="cloud-info"><summary>同步范围与覆盖说明</summary>
        <p class="format-note">密钥仅在当前页面有效。上传会替换服务器进度，恢复会替换本机进度。仅支持内置题库，四六级记录请用扫码或文件合并。</p>
      </details>
    </section>`;
  }
  function showCloudConnect() {
    openDialog("连接同步服务器", `<p>输入自己的服务器地址和个人同步密钥。每位学习者使用不同密钥。</p><div class="field"><label for="cloud-api">服务器地址</label><input id="cloud-api" class="input" type="url" value="${attr(sync.base || getConfiguredAPI())}" placeholder="https://api.example.com" autocomplete="off"></div><div class="field"><label for="cloud-token">个人同步密钥</label><input id="cloud-token" class="input" type="password" autocomplete="off" spellcheck="false"></div><p class="format-note">连接只检查服务器进度，不会上传或替换学习记录。</p>`, `${button("取消", "close-dialog")}${button("连接", "cloud-do-connect", "", "btn primary")}`);
  }
  function libraryPage() {
    const bank = getBank();
    const exportBank = bank.questions.length
      ? button(`${icon("download", 15)} 导出题库`, "export-bank", "", "btn glass-action")
      : "";
    const builtIn = bank.managedBundle !== false && bank.revision?.startsWith('pdf-');
    const title = builtIn ? '知行学习题库' : bank.source?.name || '已导入题库';
    return `${head('题库管理')}
      <section class="card library-hero">
        <div class="grow">
          <span class="pill ${bank.questions.length ? 'green':'coral'}">${bank.questions.length ? '题库已就绪' : '等待原题数据'}</span>
          <h2>${bank.questions.length ? esc(title) : '选择原题库开始学习'}</h2>
          <p class="subtitle">${questionCounts(bank.questions).total.toLocaleString()} 题 · ${bank.subjects.length} 个科目 · 导入于 ${shortDate(bank.importedAt)}</p>
        </div>
        <div class="library-tools">${exportBank}<a class="text-btn" href="#/data">${icon("refresh",15)} 扫码同步与备份</a></div>
      </section>
      <div class="library-layout">
        <section class="card library-card">
          <div class="card-head"><h2>导入原题库</h2>${icon('upload',18)}</div>
          <div class="upload-zone" id="drop-zone" tabindex="0" role="button" aria-label="选择或拖入 JSON 题库">
            ${button('选择题库文件','choose-file','','btn primary')}
            <p>支持拖入 JSON 文件，最大 50 MB，最多 100,000 题。</p>
          </div>
          <p class="format-note">替换题库将重置学习记录。建议先导出完整备份。</p>
          <div class="flex">${button('下载空白模板','download-template','','text-btn')}${button('查看格式说明','import-help','','text-btn')}</div>
        </section>
        <section class="card library-card">
          <div class="card-head"><h2>备份与恢复</h2>${icon('lock',16)}</div>
          ${backupActions(builtIn)}
          <p class="format-note">完整备份包含题库和学习记录。轻量进度需搭配相同版本的内置题库使用。</p>
        </section>
      </div>
      <details class="card library-card library-source"><summary>题库来源与科目</summary>
        <p class="format-note question-count-note">${esc(questionCountDescription(bank.questions))}</p>
        ${bank.subjects.map(s => `<div class="chapter-row"><span class="grow">${esc(s.name)}</span><span class="muted">${getBankIndex(bank).subjectQuestions.get(s.id).length} 题</span></div>`).join('')}
      </details>
      <a class="card library-card library-sync" href="#/data">服务器同步 <span>${sync.connected ? '已连接' : '未连接'} ${icon('chevron',14)}</span></a>
      ${button(icon('trash',14)+' 清空学习记录','reset-data','','text-btn')}`;
  }

  function backupActions(builtIn) {
    return `<div class="backup-actions">
      ${button('导出完整备份','export-backup','','btn primary')}
      ${button('恢复学习数据','restore-backup','','btn')}
      ${builtIn ? button('导出轻量进度备份','export-progress','','text-btn') : ''}
    </div>`;
  }

  function dataPage() {
    const bank = getBank(), state = getState();
    return `<div class="backup-layout">${peerCard()}
      <section class="card backup-overview"><h2>文件备份与恢复</h2>
        <p>${state.lastBackupAt ? `上次发起导出 ${new Date(state.lastBackupAt).toLocaleString('zh-CN')}（${state.lastBackupKind === 'progress' ? '轻量进度' : '完整备份'}）` : '尚未记录备份导出。'}</p>
        ${backupActions(bank.managedBundle !== false && bank.revision?.startsWith('pdf-'))}
        <p class="format-note">文件为明文，请确认下载已完成并妥善保管。恢复会覆盖本机记录，保留两端记录请用「合并备份文件」。</p>
        <details class="backup-comparison"><summary>两种备份有什么区别？</summary>
          <p>完整备份包含原题库、作答、错题、收藏、考试、笔记、纠错、标注、组卷模板及阅读进度。</p>
          <p>轻量进度含四六级进度和作文草稿，恢复时需要相同版本的内置题库。</p>
        </details>
      </section></div>
      ${cloudCard()}
      <section class="card backup-overview"><h2>题库与内容</h2><div class="dashboard-links"><a class="btn" href="#/library">题库导入与管理</a><a class="btn" href="#/quality">题目质量与纠错</a>${button('导出原题库', 'export-bank', '', 'btn')}</div></section>`;
  }
  return { libraryPage, dataPage, showCloudConnect };
}
