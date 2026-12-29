import { button, esc, icon } from './ui.mjs';

const groups = [
  ['学习', [
    ['dashboard', 'home', '学习概览', '/'],
    ['practice', 'book', '题库练习'],
    ['cet', 'book', '英语四六级'],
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
    ['data', 'download', '数据备份'],
    ['offline', 'download', '离线题库'],
    ['quality', 'info', '题目质量与纠错'],
  ]],
];

const parents = {
  exam: 'exams', 'final-exams': 'practice', 'linear-practice': 'practice',
  reference: 'knowledge', spaced: 'calendar',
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

function navLink([key, symbol, label, path = '/' + key], page, current, wrongCount = 0) {
  const selected = key === current;
  const aria = key === page ? ' aria-current="page"' : selected ? ' aria-current="location"' : '';
  const badge = key === 'review' && wrongCount ? '<small>' + wrongCount + '</small>' : '';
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
    ['dashboard', 'home', '学习', '/'], ['practice', 'book', '练习'],
    ['knowledge', 'folder', '资料'], ['account', 'person', '我的'],
  ];
  return '<nav class="local-tabs tab-bar" aria-label="快捷导航">' +
    tabs.map(entry => navLink(entry, page, tabForPage[page] ?? 'account')).join('') + '</nav>';
}

export function welcomeNavigation() {
  const shortcuts = [
    ['practice', 'book', '题库练习'],
    ['prepare', 'target', '加权备考'],
    ['knowledge', 'folder', '知识复习'],
  ];
  return '<nav class="welcome-footer tab-bar" aria-label="学习方式">' +
    shortcuts.map(entry => navLink(entry, 'welcome', 'welcome')).join('') + '</nav>';
}

export function accountPage(wrongCount) {
  return '<header class="page-head"><h1>我的</h1></header><div class="account-groups">' +
    groups.slice(1).map(([title, entries]) =>
      '<section class="card account-group"><h2>' + title + '</h2>' +
      entries.map(entry => navLink(entry, 'account', 'account', wrongCount)).join('') + '</section>'
    ).join('') + '</div>';
}

export function practiceToolbar(practice, exam, pageTitle) {
  if (!practice && !exam) return '<span class="local-view-title">' + esc(pageTitle) + '</span>';
  const session = practice ?? exam;
  const back = practice
    ? button(icon('back', 19), 'exit-practice', 'aria-label="选择练习" title="选择练习"', 'icon-btn navigation-control toolbar-back')
    : '';
  return '<div class="local-session-context">' + back +
    '<span class="local-view-title">' + esc(pageTitle) + '</span>' +
    button('第 ' + (session.index + 1) + ' / ' + session.questionIds.length + ' 题 ' + icon('chevron', 12),
      'show-question-navigation', 'aria-controls="question-navigation"', 'text-btn practice-question-position') + '</div>';
}
