import { brandIcon, button, icon } from './ui.mjs';

let invitation;
let installed = false;
let prompting = false;

function appWindow() {
  return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
}

function refreshInstallCard() {
  const card = document.querySelector('.app-install');
  if (card) card.outerHTML = installCard();
}

// The browser can offer installation while the welcome screen is still visible.
export function watchInstallation() {
  window.addEventListener('beforeinstallprompt', event => {
    if (typeof event.prompt !== 'function' || appWindow()) return;
    event.preventDefault();
    invitation = event;
    if (installed) {
      installed = false;
      refreshInstallCard();
    }
  });
  window.addEventListener('appinstalled', () => {
    invitation = null;
    installed = true;
    refreshInstallCard();
  });
  matchMedia('(display-mode: standalone)').addEventListener('change', refreshInstallCard);
}

export function installCard() {
  const running = appWindow();
  const ready = running || installed;
  const title = running ? '正在使用应用版' : installed ? '已安装知行学习' : '安装为应用';
  const action = ready
    ? '<a href="#/offline" class="btn">查看离线题库</a>'
    : button(icon('download', 18) + '通过浏览器安装', 'install-app', prompting ? 'disabled' : '', 'btn primary');
  return `<section class="card app-install" aria-live="polite">
    ${brandIcon(document.documentElement.dataset.theme)}
    <div><h2>${title}</h2><p>${ready ? '提前下载章节，断网也能练习。' : '从桌面或主屏幕直接打开知行学习。'}</p></div>
    ${action}
  </section>`;
}

// Detect the device only to explain the manual route. The native prompt always wins.
function manualSteps() {
  if (!window.isSecureContext)
    return ['请使用 HTTPS 打开知行学习，再选择「通过浏览器安装」。'];
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1))
    return ['用 Safari 打开本站，点「共享」。', '选择「添加到主屏幕」。', '如果看到「作为网页 App 打开」，请开启它，再点「添加」。'];
  if (/Android/.test(ua))
    return ['用 Chrome 打开知行学习，点右上角的菜单。', '选择「安装并创建快捷方式」或「添加到主屏幕」，再点「安装」。'];
  if (/Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome\//.test(ua))
    return ['在 Safari 浏览器的「文件」菜单中选择「添加到程序坞」。', '确认名称后点「添加」。此功能需要 macOS 14 或更高版本。'];
  if (/Edg\//.test(ua))
    return ['在 Edge 右上角打开菜单，找到「更多工具」中的「应用」。', '选择「将此站点安装为应用」，再确认安装。'];
  return ['用 Chrome 打开知行学习，点地址栏右侧的安装图标。', '如果没有图标，打开右上角菜单，在「投放、保存和分享」中选择「将网页安装为应用」。', '确认应用名称，点「安装」。'];
}

export async function installApp(openDialog, toast) {
  if (prompting || installed || appWindow()) return;
  if (invitation) {
    // Consume the one-shot event synchronously during the user's click.
    const event = invitation;
    invitation = null;
    prompting = true;
    const trigger = document.querySelector('[data-action="install-app"]');
    if (trigger) trigger.disabled = true;
    try {
      const result = await event.prompt() ?? await event.userChoice;
      if (!installed) toast(result?.outcome === 'accepted' ? '已提交安装请求' : '已取消安装');
      return;
    } catch {
      // A browser can invalidate its invitation before the user taps the button.
      if (installed || !trigger?.isConnected) return;
    } finally {
      prompting = false;
      // The About page may have been redrawn during the browser prompt.
      const current = document.querySelector('[data-action="install-app"]');
      if (current) current.disabled = false;
    }
  }
  const steps = manualSteps().map(step => `<li>${step}</li>`).join('');
  openDialog('通过浏览器安装',
    `<ol class="install-steps">${steps}</ol>
     <p>部分浏览器会为应用单独保存数据。如果已有学习记录，建议先在「备份与离线」导出备份。</p>`,
    button('知道了', 'close-dialog', '', 'btn primary'));
}
