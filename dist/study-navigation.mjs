import { installCard } from './app-install.mjs';
import { brandIcon, button, esc, icon } from './ui.mjs';

const groups = [
  ['学习', [
    ['dashboard', 'home', '学习概览', '/'],
    ['practice', 'notebook', '题库练习'],
    ['cet', 'headphones', '英语四六级'],
    ['prepare', 'target', '备考模式'],
    ['exams', 'exam', '模拟考试'],
    ['knowledge', 'folder', '学习资料'],
  ]],
  ['复习与记录', [
    ['review', 'mistake', '错题本'],
    ['favorites', 'star', '我的收藏'],
    ['stats', 'chart', '学习统计'],
    ['gpa', 'calculator', 'GPA 计算器'],
    ['calendar', 'clock', '复习日历'],
  ]],
  ['管理', [
    ['library', 'grid', '题库管理'],
    ['ai', 'spark', 'AI 学习助手'],
    ['data', 'download', '备份与离线'],
    ['quality', 'info', '题目质量与纠错'],
    ['about', 'book', '关于'],
  ]],
];

const parents = {
  exam: 'exams', 'final-exams': 'practice', 'linear-practice': 'practice',
  reference: 'knowledge', spaced: 'calendar', offline: 'data',
};
const tabForPage = {
  cet:'practice', dashboard:'dashboard', practice:'practice', prepare:'practice', exams:'practice',
  knowledge:'knowledge', reference:'knowledge', 'final-exams':'practice',
  'linear-practice':'practice', exam:'practice', calendar:'dashboard', spaced:'dashboard',
};

// Keep the bottom bar and the menu in sync even if the menu is reopened
// before the destination's content arrives.
export function selectStudyPage(root, page) {
  for (const nav of root.querySelectorAll('.local-tabs,.local-nav')) {
    const selected = nav.matches('.local-tabs') ? tabForPage[page] ?? 'account' : parents[page] ?? page;
    for (const link of nav.querySelectorAll('a')) {
      const key = link.hash.slice(2) || 'dashboard';
      link.classList.toggle('active', key === selected);
      if (key === selected) link.setAttribute('aria-current',key === page ? 'page' : 'location');
      else link.removeAttribute('aria-current');
    }
  }
}

function navLink([key, symbol, label, path = '/' + key], page, current, wrongCount = 0, detail = '') {
  const selected = key === current;
  const aria = key === page ? ' aria-current="page"' : selected ? ' aria-current="location"' : '';
  const badge = detail ? '<small>' + esc(detail) + '</small>' : key === 'review' && wrongCount ? '<small>' + wrongCount + '</small>' : '';
  return '<a class="navigation-control' + (selected ? ' active' : '') + '" href="#' + path + '"' +
    aria + '>' + icon(symbol, 17) + '<span>' + esc(label) + '</span>' + badge + '</a>';
}

export function studySidebar(page, wrongCount, open) {
  const selected = parents[page] ?? page;
  return '<nav id="primary-navigation" class="local-nav' + (open ? ' open' : '') + '" aria-label="主要导航">' +
    '<div class="local-nav-content">' +
    groups.map(([title, entries], index) =>
      '<div class="local-nav-group" role="group" aria-label="' + title + '">' +
      '<span class="local-nav-label" aria-hidden="true">' + title + '</span>' +
      (index ? '<button type="button" class="nav-submenu" aria-label="' + title + '">' +
        '<span>' + icon(index === 1 ? 'clock' : 'grid',17) + title + '</span>' + icon('chevron',14) + '</button>' : '') +
      entries.map(entry => navLink(entry, page, selected, wrongCount)).join('') + '</div>'
    ).join('') + '</div></nav>';
}

export function studyTabs(page) {
  const tabs = [
    ['dashboard', 'home', '学习', '/'], ['practice', 'notebook', '练习'],
    ['knowledge', 'folder', '资料'], ['account', 'person', '我的'],
  ];
  return '<nav class="local-tabs tab-bar" aria-label="快捷导航">' +
    tabs.map(entry => navLink(entry, page, tabForPage[page] ?? 'account')).join('') + '</nav>';
}

export function welcomeNavigation() {
  const shortcuts = [
    ['practice', 'notebook', '题库练习'],
    ['prepare', 'target', '加权备考'],
    ['knowledge', 'folder', '知识复习'],
  ];
  return '<nav class="welcome-footer tab-bar" aria-label="学习方式">' +
    shortcuts.map(entry => navLink(entry, 'welcome', 'welcome')).join('') + '</nav>';
}

const tools = new Map(groups.slice(1).flatMap(([,entries]) => entries.map(entry => [entry[0], entry])));
const recentKey = 'zhixing-recent-tools:' + new URL('./', import.meta.url).pathname;
let recent = [];
try {
  recent = JSON.parse(localStorage.getItem(recentKey) || '[]').filter(key => tools.has(key)).slice(0,2);
} catch { /* Storage is optional. */ }

export function rememberTool(page) {
  const key = parents[page] ?? page;
  if (!tools.has(key) || recent[0] === key) return;
  recent = [key, ...recent.filter(id => id !== key)].slice(0,2);
  try { localStorage.setItem(recentKey, JSON.stringify(recent)); } catch { /* In memory only. */ }
}

export function aboutPage() {
  const theme = document.documentElement.dataset.theme;
  return `<header class="page-head"><h1>关于</h1></header>
    <div class="project-about">
      <section class="card about-intro">
        <div class="about-brand">
          ${brandIcon(theme)}
          <div><h2>知行学习</h2><p>行是知之始，知是行之成。</p></div>
        </div>
        <div class="about-copy">
          <p>我做知行学习，是想把平时卡住的题和当时的思路记在一起，过几天再试着独立做一遍。</p>
          <p>这里有高数、线代、习概、东北大学期末真题和英语四六级练习。进度默认保存在本机。</p>
        </div>
        <nav class="about-links" aria-label="项目链接">
          <a href="https://github.com/PilotMiku/KnowActAcademy" target="_blank" rel="noopener noreferrer">${icon('code')}GitHub 源码</a>
          <a href="#/quality">${icon('chat')}题目质量与纠错</a>
        </nav>
      </section>
      ${installCard()}
      <h2 class="about-friends">友情链接</h2>
      <section class="card about-action about-fork">
        <h2>${brandIcon(theme, './assets/friends/zhixing-hub.ico', './assets/friends/zhixing-hub-dark.ico')}知行Hub · 刷题与复习</h2>
        <p>从高等数学、线性代数到普通化学，按课程找题练手，遇到难点就翻翻配套的学习资料。</p>
        <a class="btn" href="https://study.forgottensword.top/" target="_blank" rel="noopener noreferrer">打开知行Hub ${icon('external',16)}</a>
      </section>
      <section class="card about-action about-words">
        <h2><img src="./assets/friends/re-words.ico" width="48" height="48" alt="">词页 · 我的词汇书</h2>
        <p>选一本词汇书，定好每天想学几个新词。词页会把新词和该复习的旧词排进每日计划。</p>
        <a class="btn" href="https://a1q177.github.io/re-words/" target="_blank" rel="noopener noreferrer">打开词页 ${icon('external',16)}</a>
      </section>
    </div>`;
}

export function accountPage(wrongCount, state, bank) {
  const details = {
    review: wrongCount ? wrongCount + ' 题待复习' : '暂无错题',
    favorites: state.favorites.length + ' 题',
    stats: state.attempts.length + ' 次作答',
    calendar: state.revisionPlan ? '已建计划' : '未建计划',
    library: bank.questions.length.toLocaleString() + ' 题',
    data: state.lastBackupAt ? '上次导出 ' + new Date(state.lastBackupAt).toLocaleDateString('zh-CN') : '尚未备份',
    quality: Object.values(state.questionFeedback || {}).filter(row => row.status === 'open').length + ' 条待核对',
  };
  const shortcuts = recent.map(id => navLink(tools.get(id), 'account', 'account')).join('');
  return '<header class="page-head"><h1>我的</h1></header>' +
    (shortcuts ? '<nav class="account-recent" aria-label="最近使用"><h2>最近使用</h2>' + shortcuts + '</nav>' : '') +
    '<div class="account-groups">' +
    groups.slice(1).map(([title, entries]) =>
      '<section class="card account-group"><h2>' + title + '</h2>' +
      entries.map(entry => navLink(entry, 'account', 'account', wrongCount, details[entry[0]])).join('') + '</section>'
    ).join('') + '</div>';
}

export function backupTabs(page) {
  return '<nav class="tool-tabs backup-tabs" aria-label="备份与离线">' +
    [['data', '同步与备份'], ['offline', '离线题库']].map(([key, label]) =>
      '<a href="#/' + key + '"' + (page === key ? ' class="active" aria-current="page"' : '') + '>' + label + '</a>'
    ).join('') + '</nav>';
}

export function practiceToolbar(practice, exam, pageTitle, status = '') {
  if (!practice && !exam) return '<span class="local-view-title">' + esc(pageTitle) + '</span>';
  const session = practice ?? exam;
  const back = practice
    ? button(icon('back', 19), 'exit-practice', 'aria-label="选择练习" title="选择练习"', 'icon-btn navigation-control toolbar-back')
    : '';
  return '<div class="local-session-context">' + back +
    '<span class="local-view-title">' + esc(pageTitle) + '</span>' +
    button('第 ' + (session.index + 1) + ' / ' + session.questionIds.length + ' 题 ' + icon('chevron', 12),
      'show-question-navigation', 'aria-controls="question-navigation"', 'text-btn practice-question-position') + status + '</div>';
}
