import { attr, esc, icon } from './ui.mjs';

export const quick = {
  hint:'给我一点提示', explain:'分步讲解', mistake:'我哪里错了', options:'逐项分析',
  another:'换一种解法', concept:'讲讲知识点',
};
export function action(name,label,style='btn small',extra='') {
  return `<button type="button" class="${style}" data-ai="${name}" ${extra}>${label}</button>`;
}
function field(id,label,body) {
  return `<div class="field"><label for="${id}">${label}</label>${body}</div>`;
}
export function pick(id,label,pairs,selected) {
  const options = pairs.map(([value,name])=>`<option value="${attr(value)}" ${value===selected?'selected':''}>${esc(name)}</option>`);
  return field(id,label,`<select id="${id}">${options.join('')}</select>`);
}
export function math(text) {
  return `<div class="ai-math">${esc(text)}</div>`;
}

function personalForm() {
  if (!window.isSecureContext) return '<p>请通过 HTTPS 或本机地址打开知行学习，再使用个人 API Key。</p>';
  return `<form class="ai-section" id="ai-personal" autocomplete="off">
    <p>需支持浏览器直连 Chat Completions。请在可信设备上使用限额密钥。</p>
    ${field('ai-base','服务商接口地址（Base URL）','<input class="input" id="ai-base" type="url" required maxlength="500" placeholder="https://api.example.com/v1" autocapitalize="off" spellcheck="false">')}
    <div class="ai-destination" role="status" hidden></div>
    ${field('ai-api-key','个人 API Key','<input class="input" id="ai-api-key" type="password" required maxlength="1024" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="粘贴你的密钥">')}
    ${field('ai-model-ids','对话模型 ID','<input class="input" id="ai-model-ids" required maxlength="800" placeholder="按服务商填写，多个用逗号分隔" autocapitalize="off" spellcheck="false">')}
    <details class="ai-vision"><summary>读图模型（选填）</summary>
    ${field('ai-vision-id','读图模型 ID','<input class="input" id="ai-vision-id" maxlength="160" placeholder="支持读图时，可填与上面相同的模型" autocapitalize="off" spellcheck="false">')}
    </details>
    <p>测试、提问和出题会将密钥直接发给服务商，可能产生费用。密钥仅保留在本页，刷新或断开即清除。</p>
    <button class="btn primary" type="submit">在本页启用 ${icon('arrow',16)}</button>
  </form>`;
}

export function settings(service,brief,personal) {
  if (service) return `<div class="ai-section"><div class="ai-kicker">已连接 · ${service.direct?'个人 API Key 直连':'知行服务'}<br>接收方 ${esc(service.base)}</div>
    ${pick('ai-model','答疑与出题模型',service.models.map(m=>[m,m]),service.model)}
    <p>${service.vision?'带图提问使用 '+esc(service.vision):'此服务未开启图片识别，可手动补充公式。'}</p>
    ${pick('ai-detail','回答长度',[['long','详细讲解'],['short','简明回答']],brief?'short':'long')}
    <p>${service.direct?'直连用量以服务商账单为准，测试模型可能产生费用。':'服务今日还可调用约 '+esc(service.remaining)+' 次。测试模型会占用一次调用。'}</p>
    <div class="ai-row">${action('test','测试模型','btn primary')}${action('disconnect','断开连接','btn')}</div>
    <p>断开后会清除本页的${service.direct?'密钥':'访问码'}和对话。已保存的内容仍可在「我的练习」中查看。</p></div>`;
  const modes = `<div class="ai-modes" role="group" aria-label="连接方式">
    ${action('relay',icon('server',19)+'<span>知行服务</span>','ai-method',`aria-pressed="${!personal}"`)}
    ${action('personal',icon('key',19)+'<span>个人 API Key</span>','ai-method',`aria-pressed="${personal}"`)}
  </div>`;
  if (personal) return modes+personalForm();
  return modes+`<form class="ai-section" id="ai-connect" autocomplete="off">
    <p>使用知行服务提供的地址和临时访问码。</p>
    ${field('ai-address','服务地址','<input class="input" id="ai-address" type="url" required placeholder="https://ai.example.com" autocapitalize="off" spellcheck="false" value="http://127.0.0.1:8787">')}
    ${field('ai-token','AI 访问码','<input class="input" id="ai-token" type="password" required autocomplete="off" placeholder="由知行 AI 后端提供">')}
    <button class="btn primary" type="submit">连接并读取模型 ${icon('arrow',16)}</button>
    <details class="ai-help"><summary>如何启动本机服务？</summary>
    <p>在项目目录运行以下命令，按提示配置后端，再将终端显示的服务地址和临时访问码填到这里。</p>
    <code>python3 backend/local_ai.py --origin ${esc(location.origin)}</code>
    <p>手机访问时需要可连接的 HTTPS 后端。本机服务仅供同一台电脑使用。</p></details>
    </form>`;
}

export function questionBox(src,consent,service) {
  const {parts,answer} = src;
  return `<div class="ai-source">
    <details><summary>第 ${src.number} 题 · ${esc(src.chapter)}</summary>${math(parts.text)}<div class="ai-figures"></div></details>
    <label ${answer?'':'hidden'}><input id="ai-share-answer" type="checkbox" ${consent.answer?'checked':''}>附上我的作答</label>
    ${parts.sources.length?`<label><input type="checkbox" id="ai-images" ${consent.images?'checked':''} ${service?.vision?'':'disabled'}>发送本题的 ${parts.sources.length} 张图片${service?.vision?'':'（需读图模型）'}</label>
    <textarea id="ai-supplement" rows="2" maxlength="1800" aria-label="补充图片信息" class="input" placeholder="不发图片时，在此补充图中的公式和条件">${esc(consent.extra)}</textarea>`:''}
  </div>`;
}
export function chatItem(entry,i) {
  return `<article class="ai-pair"><div class="ai-ask">${esc(entry.ask)}</div>
    <div class="ai-speaker">${icon('sparkle',18)} AI 讲解</div>${math(entry.reply)}
    <div class="ai-row"><span>${esc(entry.model)}</span>${action('save',icon('star',14)+' 收藏讲解','text-btn',`data-i="${i}"`)}</div></article>`;
}
export function askPage(src,thread) {
  return `<h3 class="ai-prompts-title">想从哪里开始？</h3><div class="ai-quick">${Object.entries(quick).filter(([key])=>key!=='options'||src.hasOptions)
      .map(([key,title])=>action('quick',icon({hint:'lightbulb',explain:'layers',mistake:'target',options:'exam',another:'refresh',concept:'book'}[key],17)+title,'ai-intent',`data-task="${key}"`)).join('')}</div>
    <div class="ai-history">${thread.map(chatItem).join('')}</div>
    <div class="ai-row">${action('clear','清空本题对话','text-btn',thread.length?'':'hidden')}
    ${src.cards ? action('cards','查看本站知识卡','text-btn'):''}</div>`;
}
export function generatePage(src) {
  return `<div class="ai-section">
    <h3>练一道新题</h3>
    ${pick('ai-style','变化方式',[['numbers','换数字，保留解法'],['variant','同一考点，换种问法'],['weakness','针对我的作答强化']],'variant')}
    <div class="ai-fields">
    ${pick('ai-kind','题型',[['single','单选题'],['solution','解答题']],src.hasOptions?'single':'solution')}
    ${pick('ai-stars','目标难度',[1,2,3,4,5].map((n,i)=>[n,n+' 星 · '+['入门','基础','进阶','较难','挑战'][i]]),src.stars||3)}
    ${pick('ai-count','数量',[1,2,3].map(n=>[n,n+' 道']),1)}</div>
    <p>单选题会再次求解，共占用两次调用。解答题占用一次，需自行核对。生成结果保存在本设备，不计入正式成绩。</p>
    ${action('generate',icon('spark',16)+' 生成并练习','btn primary')}
    ${action('similar','从现有题库找同类题','text-btn',src.similar?'':'hidden')}</div>`;
}
export function practiceItem(item,i) {
  const options = item.options.length ? item.options.map((option,n)=>
    action('choose',`<b>${'ABCD'[n]}</b>${math(option)}`,'ai-option',`data-letter="${'ABCD'[n]}" aria-pressed="false"`)).join('') :
    '<textarea aria-label="我的解题过程" class="input" placeholder="写下你的解题过程，再对照参考解答" rows="3"></textarea>';
  return `<article class="ai-card" data-i="${i}"><div class="ai-kicker">${esc(item.concept)} · 目标 ${esc(item.stars)} 星</div>
    ${math(item.stem)}<div class="ai-choices">${options}</div>${action('reveal',item.options.length?'核对答案':'查看参考解答','btn small primary')}
    <div class="ai-result" hidden><strong></strong>${math(item.answer)}${math(item.analysis)}${action('again','重新作答','text-btn')}</div>
    <p>${item.options.length?'同一模型两次求解一致':'AI 参考解答'} · 待人工复核</p></article>`;
}
export function savedPage(shelf) {
  if (!shelf.length) return '<div class="ai-section"><h3>还没有保存的内容</h3><p>在「问 AI」中收藏的讲解和生成的同类题会保存在这里。</p></div>';
  return `<p class="ai-storage-note">仅保留当前浏览器中最近 60 条，不随学习进度同步。</p>
    ${shelf.map((item,i)=>`<details class="ai-saved" data-i="${i}" data-kind="${attr(item.type)}">
    <summary><span class="ai-item-glyph">${icon(item.type==='answer'?'chat':'layers',19)}</span>
      <span>${esc(item.title)}<small>${item.type==='answer'?'讲解':'同类题'} · ${esc(new Date(item.at).toLocaleDateString('zh-CN'))} · ${esc(item.model)}</small></span>${icon('chevron',16)}</summary>
    ${item.origin?`<p>原题 ${esc(item.origin)}</p>`:''}
    <div class="ai-saved-body"></div>
    ${action('remove',icon('trash',14)+' 移除','text-btn',`data-i="${i}"`)}</details>`).join('')}`;
}
