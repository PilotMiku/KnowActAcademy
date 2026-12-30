import { installVisualEffects } from './interface-motion.mjs';
import { entryPreferences } from './preferences.mjs';
import { mountWelcome, enterStudy, cancelWelcomeExit } from './welcome.mjs';

// The first tap is live even while the rest of the application is downloading.
const root = document.querySelector('#app');
const workspace = import('./app.mjs');
installVisualEffects(root);
if (location.hash === '#/welcome' || (!location.hash && !entryPreferences().entered))
  mountWelcome(root);

workspace.catch(() => {
  cancelWelcomeExit();
  root.innerHTML = '<main class="boot" role="alert"><p>学习空间暂时无法加载，请检查网络连接。</p><button class="btn" onclick="location.reload()">重新加载</button></main>';
});
window.addEventListener('hashchange', cancelWelcomeExit);
document.addEventListener('click', event => {
  if (event.target.closest('.skip')) {
    event.preventDefault();
    document.getElementById('main')?.focus();
    return;
  }
  const entry = event.target.closest('.welcome-enter');
  if (!entry || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  enterStudy(entry.closest('.welcome-shell'),
    async shell => (await workspace).prepareHome(shell),
    async home => (await workspace).enterHome(home)
  ).catch(() => {
    cancelWelcomeExit();
    entry.closest('.welcome-shell').querySelector('[role=status]').textContent = '请重新进入学习';
  });
});
