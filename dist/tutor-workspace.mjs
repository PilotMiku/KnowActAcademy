import { attr, esc, icon } from './ui.mjs';
import { action, chatItem, pick, settings, savedPage } from './tutor-pages.mjs';

const prompts = [
  ['∫','高等数学',['为什么可导一定连续，连续却不一定可导？','怎样判断一个极限能不能用洛必达法则？','定积分的换元法为什么要同时换上下限？']],
  ['A','线性代数',['怎样直观理解矩阵的秩？','怎么判断一组向量是否线性无关？','特征值和特征向量的几何意义是什么？']],
  ['Aa','英语四六级',['英语写作中，如何自然地引出不同观点？','如何区分 affect 和 effect？','阅读理解中怎么快速找到段落主旨？']],
];
const exercises = [
  ['求函数 f(x) = x³ − 3x 的极值。','求极限 lim(x→0) sin(3x) / x。','计算定积分 ∫₀¹ x eˣ dx。'],
  ['求矩阵 [[2, 1], [1, 2]] 的特征值。','判断向量 (1, 2) 与 (2, 4) 是否线性相关。','求矩阵 [[1, 2], [2, 4]] 的秩。'],
  ['请将 “学习需要长期的坚持。” 翻译成英文。','用 although 合并两个句子。It was cold. We went outside.','请改正这句话的语法错误。She has went home.'],
];

export function suggestions(round,variants) {
  return prompts.map(([glyph,subject,examples],i)=>{
    const text = (variants ? exercises[i] : examples)[round%examples.length];
    return action('example',`<span aria-hidden="true">${glyph}</span><span><small>${subject}</small>${esc(text)}</span>${icon('arrow',17)}`,
      'ai-example',`data-example="${attr(text)}"`);
  }).join('');
}

const modes = [['ask','chat','自由提问'],['explain','layers','分步讲解'],['hint','lightbulb','给点提示'],['variants','sparkle','出同类题']];
export function workspaceComposer() {
  return `<form class="ai-compose">
    <textarea rows="3" maxlength="1500" aria-label="向 AI 提问" placeholder="写下你的疑问，或粘贴一道题目…"></textarea>
    <div class="ai-variant-options" hidden>
      ${pick('ai-kind','题型',[['solution','解答题'],['single','单选题']],'solution')}
      ${pick('ai-stars','难度',[1,2,3,4,5].map(n=>[n,n+' 星']),3)}
      ${pick('ai-count','数量',[1,2,3].map(n=>[n,n+' 道']),1)}
      <p>以输入的原题为基础出题。单选题会再次求解，需两次调用。</p>
    </div>
    <div class="ai-tools">
      <div role="group" aria-label="学习方式" class="ai-intents">${modes.map(([id,glyph,text])=>
        action('mode',icon(glyph,16)+text,'ai-intent',`data-mode="${id}" aria-pressed="${id==='ask'}"`)).join('')}</div>
      <button class="btn primary ai-submit" type="submit"></button>
    </div>
  </form>`;
}

export function workspaceHome(thread,service,resume,round,variants) {
  const active = resume.includes('?session=1');
  const exam = resume.startsWith('/exam/');
  const status = service ? esc(service.model) : '尚未连接服务';
  return `<section class="ai-desk ai-panel${thread.length?' has-chat':''}">
    <div class="ai-sky" aria-hidden="true"></div>
    <div class="ai-greeting">
      <h2>${exam?'模拟考试进行中':thread.length?'学习答疑':'今天想弄懂什么？'}</h2>
      ${exam ? `<p>交卷后可以使用 AI 答疑。</p><a href="#${attr(resume)}" class="btn primary">返回考试 ${icon('arrow',16)}</a>` :
        `<button class="ai-connection" type="button" data-ai="setup" data-ready="${!!service}">
          <i aria-hidden="true"></i><span>${status}</span>${icon('chevron',12)}</button>`}
      ${action('clear',icon('plus',16)+' 新对话','text-btn')}
    </div>
    <div class="ai-history" aria-label="本次对话">${thread.map(chatItem).join('')}</div>
    ${exam?'':'<div data-composer></div>'}
  </section>
  ${exam?'':`<div class="ai-starting-points">
    <section class="ai-panel ai-ideas">
      <div class="ai-row"><h2>试试这样问</h2>${action('rotate',icon('refresh',15)+' 换一组','text-btn')}</div>
      <div class="ai-example-list">${suggestions(round,variants)}</div>
    </section>
    <section class="ai-panel ai-library">
      <h2>从题库提问</h2>
      <p>在题目下点「问 AI」，就能带上原题，请助手讲解或出一道同类题。</p>
      <div class="ai-library-art" aria-hidden="true"></div>
      <div class="ai-links">
        ${active?`<a class="btn" href="#${attr(resume)}">继续练习 ${icon('arrow',16)}</a>`:''}
        <a class="${active?'text-btn':'btn'}" href="#/practice">${active?'另选题目':'去题库选题 '+icon('arrow',16)}</a>
      </div>
    </section>
  </div>`}`;
}

export function workspaceSettings(service,brief,personal,returning) {
  const steps = service ? [
    ['选择模型','可为答疑和同类题选择模型，也可以调整讲解长度。'],
    ['回到学习答疑','直接输入问题，或打开练习题，点「问 AI」带上题目。'],
  ] : personal ? [
    ['确认服务地址','填写服务商提供的 Base URL。请确认域名，服务商需支持浏览器直连。'],
    ['选择模型','填入服务商提供的模型 ID。要发送题图，可再指定读图模型。'],
  ] : [
    ['准备知行服务','使用已有服务，或在电脑上启动项目内的「启动AI学习助手.command」。'],
    ['填写连接信息','复制服务地址和临时访问码。手机连接时请使用可访问的 HTTPS 地址。'],
  ];
  return `<div class="ai-setup">
    <section class="ai-panel ai-config">
      <h2>${service?'模型设置':'连接 AI 服务'}</h2>
      ${returning?'<p class="ai-return">连接成功后会回到答疑，确认发送前不会提交问题。</p>':''}
      ${settings(service,brief,personal)}
      <div data-notices></div>
    </section>
    <aside class="ai-panel ai-guide">
      <div class="ai-sky" aria-hidden="true"></div>
      <h2>${service?'开始学习':personal?'使用个人密钥':'使用知行服务'}</h2>
      <ol>${steps.map(([title,description])=>`<li><strong>${title}</strong><p>${description}</p></li>`).join('')}</ol>
      <p class="ai-privacy">${icon('lock',17)}<span>访问码和密钥只保留在本页内存中，刷新或断开连接后清除。</span></p>
      ${service?action('home','回到答疑 '+icon('arrow',16),'btn'):''}
    </aside>
  </div>`;
}

export function workspaceSaved(shelf) {
  if (!shelf.length) return `<section class="ai-panel ai-empty">
    <div class="ai-library-art" aria-hidden="true"></div>
    <h2>还没有保存的练习</h2><p>在题库练习里点「问 AI」，再收藏讲解或生成同类题，就能在这里回顾和重练。</p>
    <a class="btn" href="#/practice">去题库练习 ${icon('notebook',16)}</a>
    ${action('home','去提问 '+icon('arrow',16),'btn primary')}
  </section>`;
  return `<section class="ai-panel ai-collection">
    <div class="ai-row">
      <div class="ai-filters" role="group" aria-label="筛选我的练习">
        ${[['all','全部'],['answer','讲解'],['variant','同类题']].map(([id,title])=>
          action('filter',title+' '+(id==='all'?shelf.length:shelf.filter(item=>item.type===id).length),'ai-intent',
          `aria-pressed="${id==='all'}" data-filter-type="${id}"`)).join('')}
      </div>
      <div class="ai-search"><input type="search" aria-label="搜索我的练习" placeholder="搜索题目或讲解" maxlength="100"></div>
    </div>
    ${savedPage(shelf)}
    <p class="ai-no-results" role="status" hidden>没有匹配的内容，试试其他关键词。</p>
  </section>`;
}
