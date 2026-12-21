import { esc } from './ui.mjs';

const xdf = id => 'https://cet4-6.xdf.cn/202612/' + id + '.html';
const lazy = id => 'https://english-exam.lazynote.cn/cet6/paper/' + id + '/';
const link = (url, label) => `<a class="cet-document-link" href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;

// Use the order of the individual reading pages, independent of writing and listening versions.
export const december = [
  ['阅读一', '十四五规划 · 歌手的嗓音', 15557724, 'KFLIAHEJCDIDLBJEMKGLBABCADCBDA'],
  ['阅读二', '儒家思想 · 地下宝藏', 15557753, 'ACMGDJLEKBCMFDOIAJPEACBDDBCADB'],
  ['阅读三', '资源调配 · 词典删词', 15557780, 'IJEMAKOBDCIDJFMGBHLCABCADBCDCD'],
  ['听力一', '家庭旅行 · 竹篮订单', 15557104, 'CADBBDCACCDBBAADCCBADABDA'],
  ['听力二', '抵制饮料品牌 · 经典文学', 15557104, 'BBCDCBAADCDDBCCAADCDABCAB'],
];

const history = [
  ['2014.12', '中国画', '教育公平', '经济发展'],
  ['2021.12', '辨别网络信息', '青少年追星', '父母过度保护'],
  ['2023.03', '张骞与丝绸之路', '郑和下西洋', '徐霞客游历'],
];

export function supplementSessions(sessions) {
  for (const [date, ...topics] of history) {
    const sets = new Map();
    topics.forEach((topic, i) => {
      const url = date === '2014.12'
        ? 'https://cet6.koolearn.com/' + ['20141220/787687','20141220/787688','20141222/787835'][i] + '.html'
        : lazy(date.replace('.', '-') + '-' + (i + 1));
      sets.set(String(i + 1), [{topic, url}]);
    });
    sessions.set(date, sets);
  }
  sessions.set('2026.12', new Map(december.map(([title, topic], i) => [title, [{topic, index:i}]])));
}

export function supplementHeader(date) {
  if (date === '2026.12') return `<div class="cet6-intro">
    <p>12 月 12 日考后整理 · 非官方参考答案。不同来源的卷序可能不同，请按各部分主题核对。下方可分项对答案，题目与解析在新窗口打开。</p>
    <div class="cet6-links">${link(xdf(15565266), '两套听力回忆原文')}
    ${link(xdf(15557899), '三篇作文题与范文')}
    ${link(xdf(15562620), '国潮翻译与综合解析')}
    ${link(xdf(15557607), '旅游强国翻译')}
    ${link(xdf(15557658), '脱贫攻坚翻译')}</div>
    <a class="btn" href="#/cet?level=cet6&amp;view=notes">练习本期写译、听力与阅读 →</a>
  </div>`;
  if (date === '2014.12') return `<p>旧题型 · 按翻译主题分卷。${link('https://cet6.koolearn.com/20141220/787639.html','三卷真题与分项答案汇总')}</p>`;
  if (date === '2023.03') return '<p>加考场次 · 按翻译主题区分。共用题目可从第一套查看。</p>';
  return '';
}

export function supplementRow(date, number, item) {
  const kind = date === '2014.12' ? '翻译题与参考译文' : '试卷与解析';
  if (item.url) return `<div class="cet-paper-row cet6-extra" data-set="${number}">
    <strong>第 ${number} 套</strong><span>${item.topic}</span>${link(item.url, kind)}</div>`;
  const [title, topic, source, key] = december[item.index];
  const listening = key.length === 25;
  return `<details class="cet-paper-row cet6-check" data-check="${item.index}">
    <summary>${title} · ${topic}</summary>
    ${link(xdf(source), listening ? '听力参考答案' : '阅读参考答案与定位句')}
    <p>${listening ? '1–25 题' : '26–55 题，依次为选词、匹配、仔细阅读'}。可粘贴连续字母，空题用 ? 占位。</p>
    <label>我的答案<input autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="每 5 题可用空格分隔"></label>
    <div role="status"></div>
    <details><summary>查看参考答案</summary>${key.match(/.{5}/g).map((part,i) => {
      const first = (listening ? 1 : 26) + i * 5;
      return `<div>${first}–${first+4}　<code>${part}</code></div>`;
    }).join('')}</details>
  </details>`;
}

export function checkAnswers(index, value) {
  const key = december[index][3];
  const answers = value.toUpperCase().replace(/\s/g, '');
  if (!answers) return '';
  const start = key.length === 25 ? 1 : 26;
  if (answers.length > key.length) return '最多输入 ' + key.length + ' 个答案。';
  const errors = [];
  let count = 0;
  for (let i = 0; i < answers.length; i++) {
    const n = start + i;
    if (answers[i] === '?') continue;
    const last = n < 26 || n > 45 ? 'D' : n <= 35 ? 'O' : 'Z';
    if (answers[i] < 'A' || answers[i] > last) return `第 ${n} 题请输入 A–${last} 或 ?。`;
    count++;
    if (answers[i] !== key[i]) errors.push(`${n}（${answers[i]} → ${key[i]}）`);
  }
  return `答对 ${count - errors.length} / ${count} · 未答 ${key.length-count}` +
    (errors.length ? ' · 错题 ' + errors.join('、') : '');
}

export function missingAnalysis(date, number) {
  return date === '2023.12' && number === '3' ? link(lazy('2023-12-3'), '补充解析 · 老年人的贡献') : '';
}

const drills = [
  ['听力 · 识别改口', 'We considered replacing the entire shipment. On second thought, we’ll inspect a sample first. What will they do next?', '先抽检。considered 只说曾经考虑过，on second thought 引出改变后的决定。精听时把原计划和最终行动分两栏记录。'],
  ['听力 · 区分原因与结果', 'Few people signed up, so we moved the talk online. The speaker was available all along. Why did the format change?', '报名人数少。so 后是结果，all along 表示一直如此，排除“主讲人没空”。'],
  ['选词 · 判断词性', 'The museum aims to ___ access to its digital collection. 选 wider、widen 或 widely。', 'widen。aim to 后接动词原形。widen access to 表示扩大接触或使用某物的机会。'],
  ['匹配 · 识别同义改写', '题干：Some entries disappear because space is limited.  A: Print editions drop obsolete terms to keep each volume compact.  B: Online dictionaries record changes in usage.', '选 A。entries 对应 terms，disappear 对应 drop，space is limited 对应 keep each volume compact。B 提到了词典，却没有解释删词原因。'],
  ['仔细阅读 · 限定范围', 'A survey of 80 volunteers found that frequent readers reported less stress. 能否推出 Reading reduces stress for everyone?', '不能。volunteers 限定了样本，reported 表示自述，相关性也不能证明因果。可改为 Frequent reading was associated with lower reported stress in this group.'],
  ['写作 · 专业与技术变革', '用两句话说明非计算机专业的学生为什么也需要掌握新技术。', 'History students can use digital tools to compare thousands of letters in minutes. They still need to examine the originals, since a transcription error can change the meaning of a passage. 先写具体用途，再说明专业判断的价值。'],
  ['写作 · 个人抱负与社会需求', '把“我的专业能帮助社会”展开为具体事例。', 'An architecture student who hopes to design public buildings could start by mapping barriers around a local clinic. The project would sharpen her design skills while helping patients reach the entrance safely. 用同一行动连接个人能力和受益人。'],
  ['写作 · 用英语讲述中国', '如何向不了解中国的读者解释一个本土概念？', 'A community canteen is a neighborhood dining hall where residents can buy affordable meals. For older people who live alone, it also offers a place to meet friends. 先给定义，再补充一个生活场景。'],
  ['翻译 · 国潮', '越来越多的年轻设计师把传统纹样融入日常用品。', 'A growing number of young designers are incorporating traditional motifs into everyday products. 注意 incorporate A into B 和 motif（装饰图案）的搭配。'],
  ['翻译 · 旅游发展', '这条新线路既方便了游客，也给沿线居民创造了就业机会。', 'The new route has made travel easier for visitors and created jobs for people living along it. 两个并列动作共用 has，沿线用 along it。'],
  ['翻译 · 减贫', '为了增加农户收入，当地政府帮助他们通过网络销售农产品。', 'To raise farmers’ incomes, the local government helped them sell their produce online. 用不定式交代目的，produce 作名词表示农产品。'],
];

export function sixDrills() {
  return `<section class="card cet6-drills"><h2>六级专项自测</h2>
    <p>围绕 2026 年 12 月考点编写的原创练习。先口答或笔译，再展开对照。</p>
    ${drills.map(([title, prompt, answer]) => `<details><summary>${esc(title)}</summary><p>${esc(prompt)}</p>
      <details><summary>参考答案与思路</summary><p>${esc(answer)}</p></details></details>`).join('')}
  </section>`;
}
