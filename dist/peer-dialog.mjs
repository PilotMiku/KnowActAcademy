import { button, esc, icon } from './ui.mjs';
import { decode } from './peer-codec.mjs';
import { scanCode, showCode } from './peer-qr.mjs';
import { pair, readCode } from './peer-link.mjs';
import { pairingOrigin } from './peer-signal.mjs';
import { inviteText } from './peer-invite.mjs';
import { snapshot, previewFile, nextJournal, restorePoint } from './peer-progress.mjs';
import { readCet, applyCet, assertCetCurrent } from './peer-cet.mjs';
import { readSyncJournal } from './storage.mjs';
import { resumeRoute } from './learning-guide.mjs';
import { mistakeReasons } from './question-notes.mjs';

const labels = {
  attempts: '作答', mistakes: '错题', favorites: '收藏', questionNotes: '笔记', questionAnnotations: '标注',
  questionFeedback: '纠错', exams: '考试', examTemplates: '组卷模板', readingHistory: '最近阅读',
  knowledgePositions: '阅读位置', knowledgeRead: '已读资料', knowledgeRecallDrafts: '回忆草稿',
  knowledgeRecalled: '自测', knowledgeFavorites: '资料收藏', sectionSelfChecks: '小节自测', cet: '四六级',
  practice: '当前练习', preparation: '备考任务', preparationHistory: '备考历史',
  suspendedPractice: '暂停的练习', revisionPlan: '复习日历',
};
const when = time => new Date(time).toLocaleString('zh-CN', { hour12: false });
const size = n => n < 1024 ? n + ' B' : (n / 1024).toFixed(1) + ' KB';
const next = label => '<button type="button" class="btn primary" data-next>' + label + '</button>';
const footer = actions => '<div class="peer-actions">' + actions + '</div>';

function continueLinks({ state, bank, cet }) {
  const route = resumeRoute(state, Date.now(), bank);
  const links = [];
  if (route !== '/') links.push(['继续练习', '#' + route]);
  const article = state.readingHistory[0];
  if (article) links.push(['继续阅读', '#/knowledge/' + encodeURIComponent(article.id)]);
  const recent = Object.entries(cet).sort(([,a],[,b]) => b.updatedAt - a.updatedAt)[0];
  if (recent) {
    const [key, value] = recent;
    const [kind, id, doc] = key.split(':');
    if (kind === 'listening' && value.level) links.push(['继续听力', '#/cet?level=' + value.level + '&view=listening&set=' + id]);
    if (kind === 'draft') links.push(['继续写作', '#/cet?level=' + id + '&view=practice']);
    if (kind === 'exam') links.push(['回到真题', '#/cet?level=' + id + '&view=papers&doc=' + doc]);
  }
  if (!links.length) links.push(['回到概览', '#/']);
  return links.map(([text, href], i) => `<a class="btn ${i ? '' : 'primary'}" href="${esc(href)}">${text}</a>`).join('');
}

function describe(value) {
  if (value == null) return '已删除';
  if (typeof value === 'string') return value;
  if (typeof value.text === 'string' && !value.kind) {
    const reasons = mistakeReasons.filter(([id]) => Array.isArray(value.reasons) && value.reasons.includes(id)).map(([, name]) => name);
    return [value.text, ...reasons, value.updatedAt && when(value.updatedAt)].filter(Boolean).join('\n');
  }
  if (Array.isArray(value.questionIds) && Number.isInteger(value.index))
    return '第 ' + (value.index + 1) + ' / ' + value.questionIds.length + ' 题 · ' + when(value.updatedAt || value.startedAt);
  return JSON.stringify(value, null, 2);
}

function conflictDetails(conflicts) {
  if (!conflicts.length) return '';
  return `<details class="peer-conflicts"><summary>${conflicts.length} 处同时修改 · 查看两个版本</summary>
    <p>笔记和作文以最近编辑为准。两个版本保留在最近三份本机快照中，请及时复制需要的内容。</p>
    ${conflicts.map(({ key, local, incoming, result }) => {
      const [kind, ...id] = key.split(':');
      return `<details><summary>${labels[kind]} · ${esc(id.join(':'))}</summary>
        <b>本机</b><pre>${esc(describe(local))}</pre><b>另一份</b><pre>${esc(describe(incoming))}</pre>
        <b>${kind === 'attempts' ? '两次作答都保留' : '合并后'}</b>${kind === 'attempts' ? '' : '<pre>' + esc(describe(result)) + '</pre>'}</details>`;
    }).join('')}</details>`;
}

function summary(local, result, transfer) {
  const counts = new Map();
  for (const [id, value] of result.diff) {
    const kind = id.split(':', 1)[0];
    const action = value === null ? '移除' : local.rows.has(id) ? '更新' : '新增';
    const title = action + labels[kind];
    counts.set(title, (counts.get(title) || 0) + 1);
  }
  const resume = result.state.practice;
  return `<h3>本机将有这些变化</h3>
    ${result.bank === local.bank ? '' : `<p class="peer-alert">将切换到自定义题库「${esc(result.bank.source.name)}」，共 ${result.bank.questions.length} 道题。</p>`}
    ${counts.size ? `<div class="peer-counts">${[...counts].map(([kind, count]) => `<span>${kind}<strong>${count}</strong></span>`).join('')}</div>` : '<p>记录已一致，没有需要更新的内容。</p>'}
    <p>合并后共 ${result.state.attempts.length} 条作答、${result.state.favorites.length} 道收藏题。${resume ? '练习可从第 ' + (resume.index + 1) + ' 题继续。' : ''}</p>
    ${conflictDetails(result.conflicts)}
    ${transfer ? `<p class="peer-stat">${transfer.incremental ? '增量' : '全量比对'} · 发出 ${transfer.count} 项（${size(transfer.sent)}），收到 ${size(transfer.received)}</p>` : ''}
    <p>保存前自动备份本机进度。${transfer ? '两台设备都确认后才会写入。' : '仅更新当前浏览器。'}</p>
    ${footer(next('确认合并'))}`;
}

async function selectHistory(root, local, wait) {
  const entries = local.journal.history;
  if (!entries.length) { root.innerHTML = '<h3>还没有同步记录</h3><p>扫码或合并文件前会自动保存一份本机快照，最近三份可以在这里恢复。</p>'; return; }
  const copies = await Promise.all(entries.map(row => row.copies ? decode(row.copies) : []));
  root.innerHTML = `<p>保留最近三次操作前的学习记录，包括四六级进度。清理网站数据也会删除这些快照。</p>
    ${entries.map((item, index) => `<section class="peer-history"><h3>${item.source}前</h3>
    <p>${when(item.at)} · ${item.count} 条作答</p>${conflictDetails(copies[index])}
    <button type="button" class="btn small" data-restore="${index}">恢复此快照</button></section>`).join('')}`;
  const selected = await wait('[data-restore]');
  const item = entries[Number(selected.dataset.restore)];
  const result = await restorePoint(local, item);
  root.innerHTML = `<h3>恢复到 ${when(item.at)}？</h3>
    <p>将替换当前浏览器的学习记录和四六级进度${result.bank !== local.bank ? '，并恢复原题库' : ''}。恢复前会保存当前快照。</p>
    ${footer(next('确认恢复'))}`;
  await wait();
  return result;
}

export async function runPeer({ mode, file, invite, dialog, bank, state, token, check, commit }) {
  const root = dialog.querySelector('.peer-panel');
  const link = new AbortController(), signal = link.signal;
  const cancel = () => link.abort();
  token.controller.signal.addEventListener('abort', cancel, { once:true });
  window.addEventListener('pagehide', cancel);
  dialog.addEventListener('close', cancel);
  const peer = mode === 'create' || mode === 'quick' || mode === 'scan';
  const source = peer ? '扫码同步' : mode === 'file' ? '文件合并' : '恢复快照';
  let saved = false, step = 1;
  const render = html => {
    signal.throwIfAborted();
    root.innerHTML = (peer ? `<ol class="peer-step">${['配对','核对','合并'].map((text, index) =>
      `<li ${index + 1 === step ? 'aria-current="step"' : ''}>${index < step - 1 ? icon('check', 14) : index + 1} ${text}</li>`).join('')}</ol>` : '') + html;
    dialog.scrollTop = 0;
    root.querySelector('h3')?.setAttribute('tabindex', '-1');
    root.querySelector('h3')?.focus({ preventScroll:true });
  };
  function wait(selector = '[data-next]') {
    return new Promise((resolve, reject) => {
      signal.throwIfAborted();
      const abort = () => reject(signal.reason);
      signal.addEventListener('abort', abort, { once:true });
      for (const button of root.querySelectorAll(selector)) button.onclick = () => {
        button.disabled = true;
        signal.removeEventListener('abort', abort);
        resolve(button);
      };
    });
  }
  const working = message => render(`<h3 role="status">${message}…</h3><progress aria-label="正在处理"></progress>`);
  async function code(ticket, reply, { fallback, switchOffline } = {}) {
    const quick = ticket.type === 'invite';
    const text = reply ? ticket.code : inviteText(ticket.code, location);
    const hint = text === ticket.code ? '连接同一 Wi-Fi，在知行学习「备份与离线」中点「扫一扫」。'
      : '连接同一 Wi-Fi，用手机相机扫码打开知行学习，或在「备份与离线」里点「扫一扫」。';
    render(`<h3>${reply ? '请用发起设备扫回传码' : '用另一台设备扫一扫'}</h3>
      ${fallback ? '<p class="peer-alert" role="status">已切换为离线互扫。' + (reply ? '请在发起设备上点「扫描回传码」。' : '请让对方扫描下方新码。如果对方已显示回传码，直接点「扫描回传码」。') + '</p>' : ''}
      <p>${reply ? '请保持此页打开，等待对方扫码。' : hint}${quick ? ' 扫码后保持两端页面打开，等待显示相同的六位数字。' : ''}</p>
      <img class="peer-code"><p class="peer-expiry"><time></time> · 仅限自己的设备使用</p>
      ${quick ? footer('<button type="button" class="text-btn" data-offline>无法配对？切换到离线互扫</button>') : ''}
      ${reply || quick ? '' : footer(next('扫描回传码'))}
      <details><summary>没有相机？复制连接码</summary><textarea class="input" rows="2" readonly aria-label="连接码文本"></textarea>
        <button type="button" class="btn small" data-copy>复制连接码</button></details>`);
    await showCode(root, ticket, reply, signal, text);
    if (switchOffline) root.querySelector('[data-offline]').onclick = switchOffline;
    if (!reply && !quick) await wait();
  }
  try {
    const journal = await readSyncJournal();
    check();
    const local = await snapshot(bank, state, readCet(), journal);
    check();
    const ui = {
      working,
      check() {
        signal.throwIfAborted();
        check();
        assertCetCurrent(local.cet);
      },
      offer: (ticket, options) => code(ticket, false, options),
      reply: (ticket, options) => code(ticket, true, options),
      async allowPairing(scanned) {
        render(`<h3>${scanned ? '已识别一次扫码邀请' : '只扫一次，两端配对'}</h3>
          <p>${scanned ? '请确认邀请来自你自己的设备。当前浏览器有 ' + state.attempts.length + ' 条作答。' : '两台设备连接同一 Wi-Fi，另一台在「备份与离线」中点「扫一扫」。'}</p>
          <p>继续后，${esc(new URL(pairingOrigin).hostname)} 将临时转发加密的配对信息，能看到双方网络地址。学习记录在核对数字并同意后由两台设备直传。</p>
          <p>不想使用外部服务，可关闭后在发起设备上选择「离线互扫」。</p>
          ${footer(next(scanned ? '同意并自动配对' : '同意并生成二维码'))}`);
        await wait();
        ui.check();
      },
      async scan(offer, offline = false) {
        if (!offer && !offline && invite != null) {
          const ticket = await readCode(invite);
          if (ticket.type === 'invite') return ticket;
          render(`<h3>已识别发起码</h3>
            <p>请确认这是你刚在另一台设备上发起的同步，并使用平时学习的浏览器打开。</p>
            <p>当前浏览器有 ${state.attempts.length} 条作答。生成回传码后，请用发起设备扫描。核对数字并同意后才会交换记录。</p>
            ${footer(next('生成回传码'))}`);
          await wait();
          ui.check();
          return readCode(invite);
        }
        render(`<h3>${offer ? '扫描对方的回传码' : '扫描另一台设备上的发起码'}</h3>
          ${offline ? '<p class="peer-alert">临时配对不可用。请让发起设备切换到「离线互扫」，再扫描新码。</p>' : ''}
          <video muted playsinline hidden aria-label="扫码取景"></video><p role="status"></p>
          ${footer('<button class="btn small" type="button" data-camera>重开 / 切换相机</button><button class="btn small" type="button" data-image>识别图片</button>')}
          <input type="file" hidden accept="image/*" aria-label="二维码图片">
          <details><summary>粘贴连接码</summary><textarea class="input" rows="3" aria-label="粘贴连接码" spellcheck="false" autocomplete="off"></textarea>
          <button type="button" class="btn small" data-paste>使用连接码</button></details>`);
        return scanCode(root, offer, signal, offline);
      },
      async consent(digits) {
        step = 2;
        render(`<h3>两边显示的数字相同吗？</h3><strong class="peer-pin">${digits.slice(0, 3)} ${digits.slice(3)}</strong>
          <p>只和自己的设备配对。双方同意后，直接交换作答、笔记、练习、阅读和四六级记录，含作文草稿。自定义题库可传到没有学习记录的设备。</p>
          <p>数字不同请关闭窗口。下一步可预览，再决定是否保存。</p>${footer(next('数字一致，同意交换'))}`);
        await wait();
        check();
        working('等待另一台设备同意');
      },
      transfer(incremental) {
        render(`<h3>${incremental ? '正在交换更新的记录' : '正在交换学习记录'}</h3>
          <label>发送<progress data-sent max="1" value="0"></progress></label>
          <label>接收<progress data-received max="1" value="0"></progress></label><p>请保持两台设备亮屏。</p>`);
        return (name, value) => { root.querySelector('[data-' + name + ']').value = value; };
      },
      async preview(result, transfer) {
        step = 3;
        check();
        render(summary(local, result, transfer));
        await wait();
        ui.check();
        if (peer) working('等待另一台设备确认合并');
      },
      async save(result, source, ready) {
        working('正在备份并保存');
        const journal = await nextJournal(local, result, source);
        if (ready) {
          ui.check();
          await ready();
        }
        const guard = () => { signal.throwIfAborted(); check(); };
        guard();
        await commit(result, { journal, beforeCommit: () => { guard(); return applyCet(local.cet, result.cet); } });
        saved = true;
        if (peer) working('本机已保存，等待对方保存');
      },
    };
    let result;
    if (peer) result = await pair(local, mode, ui, link);
    else {
      if (file) {
        result = await previewFile(local, file);
        await ui.preview(result);
      } else result = await selectHistory(root, local, wait);
      if (!result) return;
      await ui.save(result, source);
    }
    if (result.unchanged) {
      step = 3;
      render(`<h3 class="peer-ok">${icon('check',22)} 两端已一致</h3>
        <p>自上次同步后没有变化，无需传送学习记录或保存新快照。</p>
        ${footer(button('完成', 'close-dialog') + continueLinks(result))}`);
      return;
    }
    render(`<h3 class="peer-ok">${icon('check',22)} ${peer ? '两端均已保存' : source + '完成'}</h3>
      <p>共 ${result.state.attempts.length} 条作答。${result.conflicts.length ? '两个版本可在「同步记录」里查看。' : '需要回退时，可在「同步记录」恢复快照。'}</p>
      ${footer(button('完成', 'close-dialog') + continueLinks(result))}`);
  } catch (error) {
    if (!root.isConnected || !dialog.open || token.controller.signal.aborted) return;
    const reason = signal.reason ?? error;
    const message = reason?.name === 'QuotaExceededError' ? '本机存储空间不足，请先导出备份并整理空间。'
      : /[\u4e00-\u9fff]/.test(reason?.message) ? reason.message : '请检查网络或文件格式，使用新版浏览器重试。';
    root.innerHTML = `<h3>${saved ? '本机已保存，未收到对方确认' : '本机未合并'}</h3><p>${esc(message)}</p>
      ${saved ? '<p>请检查另一端，重新同步不会重复计算相同作答。</p>' : ''}
      ${footer(button('关闭', 'close-dialog') + (mode === 'quick' ? button('离线互扫', 'peer-create') : '') + (peer ? button('重新配对', 'peer-' + mode, '', 'btn primary') : ''))}`;
  } finally {
    window.removeEventListener('pagehide', cancel);
    token.controller.signal.removeEventListener('abort', cancel);
    dialog.removeEventListener('close', cancel);
    link.abort();
  }
}
