import { esc, icon } from './ui.mjs';
import { renderMath } from './rich-content.mjs';
import { storageName } from './assets.mjs';
import { connection, prepareQuestion, questionParts, readImage, requestAI } from './tutor-client.mjs';
import { providerBase, personalService } from './tutor-direct.mjs';
import { practicePanel } from './tutor-panel.mjs';
import { workspaceComposer, workspaceHome, workspaceSettings, workspaceSaved, suggestions } from './tutor-workspace.mjs';
import { quick, action, settings, questionBox, askPage, chatItem, generatePage, math, practiceItem } from './tutor-pages.mjs';

const shelfKey = storageName+':tutor-v1';
const threads = new Map();
const workspaceThread = [];
let service = null, brief = false, personal = false, dispose;
let shelf = [];
try {
  const saved = JSON.parse(localStorage.getItem(shelfKey));
  if (Array.isArray(saved)) shelf = saved.filter(item=>item && typeof item.title==='string' &&
    (item.type==='answer' || Array.isArray(item.options))).slice(0,60);
} catch { /* Private browsers can use an in-memory shelf. */ }

// A restored page from the back/forward cache must not retain a credential.
window.addEventListener('pagehide',()=>{
  service = null;
  threads.clear();
  workspaceThread.length = 0;
  dispose?.();
});

function usage(model) {
  return model+(service.direct?' · 个人 API Key':' · 今日剩余约 '+service.remaining+' 次');
}

export function openPracticeTutor(options) {
  return practicePanel({...options,mount:openTutor});
}

export function openTutor({host,view,resume,source,onStudy,updateNavigationFeedback}) {
  const standalone = !source;
  dispose?.();
  const src = source && {...source,parts:questionParts(source.question),hasOptions:!!source.question.options.length};
  const thread = src ? (threads.get(src.key) || []) : workspaceThread;
  if (src) {
    Object.assign(src,src.readResponse());
    threads.set(src.key,thread);
    if (threads.size>12) threads.delete(threads.keys().next().value);
  }
  const consent = {images:false,answer:false,extra:''};
  const variantFields = ['ai-style','ai-kind','ai-stars','ai-count'];
  let variantDraft;
  const tabs = [...(src?[['ask','答疑'],['variants','出同类题']]:[['ask','学习答疑']]),['saved','我的练习'],['settings','连接']];
  const nav = `<nav class="tool-tabs ai-tabs" aria-label="AI 助手功能">${tabs.map(([id,title])=>
    `<a href="${src && (id==='ask'||id==='variants') ? '#/practice?session=1&ai=' : '#/ai?view='}${id}" class="ai-tab" data-ai="tab" data-page="${id}">${title}</a>`
  ).join('')}</nav>`;
  const body = `<div id="ai-tutor">
    ${standalone?`<header class="ai-top"><h1>${icon('sparkle',29)} AI 学习助手</h1>${nav}</header>`:nav}
    <div class="ai-scroll"></div><div class="ai-bottom">
    <div class="ai-status" role="status"></div>
    ${standalone?workspaceComposer():`<form class="ai-compose"><textarea class="input" maxlength="1500" rows="2" aria-label="向 AI 提问" placeholder="对这道题还有疑问？"></textarea>
      <button type="submit" class="btn primary ai-send">发送 ${icon('send',16)}</button></form>`}
    ${action('stop','停止请求','btn small','hidden')}
    <small>${standalone?'':'仅发送本题、勾选内容和最近四轮对话。请核对 AI 回答。'}</small></div>
  </div>`;
  host.innerHTML = body;
  const root = host.querySelector('#ai-tutor');
  const find = selector=>root.querySelector(selector);
  const scroll = find('.ai-scroll'), status = find('.ai-status'), composer = find('.ai-compose');
  const prompt = composer.querySelector('textarea');
  const bottom = find('.ai-bottom');
  let page, current, draft = '', mode = 'ask', round = 0, returning = false;
  const exam = standalone && resume.startsWith('/exam/');
  const lifetime = new AbortController();
  const active = ()=>root.isConnected && !lifetime.signal.aborted;
  const stop = ()=>current?.abort();
  dispose = ()=>{
    if (lifetime.signal.aborted) return;
    stop();
    lifetime.abort();
    find('#ai-connect')?.reset();
    find('#ai-personal')?.reset();
    prompt.value = '';
    root.remove();
    dispose = null;
  };
  function updateResponse() {
    const { answer,similar } = src.readResponse();
    src.similar = similar;
    const related = find('[data-ai=similar]');
    if (related) related.hidden = !similar;
    if (src.answer === answer) return;
    src.answer = answer;
    consent.answer = false;
    const share = find('#ai-share-answer');
    if (share) {
      share.checked = false;
      share.closest('label').hidden = !answer;
    }
  }
  const notice = (value='',error=false)=>{
    status.textContent=value;
    status.classList.toggle('ai-error',error);
  };
  function keepConsent() {
    if (find('#ai-images')) consent.images = find('#ai-images').checked;
    if (find('#ai-share-answer')) consent.answer = find('#ai-share-answer').checked;
    if (find('#ai-supplement')) consent.extra = find('#ai-supplement').value;
  }
  function show(next,openCount=0) {
    keepConsent();
    if (src && page==='variants') variantDraft = variantFields.map(id=>find('#'+id).value);
    const changed = next !== page;
    const first = !page;
    if (standalone && !first && changed) {
      history.replaceState(history.state, '', '#/ai?view=' + next);
      if (window.scrollY) window.scrollTo({top:0,behavior:'instant'});
    }
    page = next;
    for (const tab of root.querySelectorAll('.ai-tab')) {
      const selected = tab.dataset.page === page;
      tab.classList.toggle('active',selected);
      if (selected) tab.setAttribute('aria-current','page');
      else tab.removeAttribute('aria-current');
      // Keep the lens highlight inside the tab when its label changes.
      if (tab.dataset.page==='settings') tab.firstChild.data = service?'设置':'连接';
    }
    const study = page==='ask'||page==='variants';
    root.dataset.page = page;
    if (standalone) {
      // Keep the same form (and unsent text) when configuring the service.
      root.append(bottom);
      scroll.innerHTML = page==='settings' ? workspaceSettings(service,brief,personal,returning)
        : page==='saved' ? workspaceSaved(shelf) : workspaceHome(exam ? [] : thread,service,resume,round,mode==='variants');
      find('[data-composer],[data-notices]')?.append(bottom);
      updateComposer();
    } else {
      const body = page==='settings' ? settings(service,brief,personal)
        : page==='saved' ? workspaceSaved(shelf) : page==='ask' ? askPage(src,thread) : generatePage(src);
      scroll.innerHTML = (study ? questionBox(src,consent,service) : '') + body;
      if (page==='variants' && variantDraft)
        variantFields.forEach((id,i)=>find('#'+id).value = variantDraft[i]);
      composer.querySelector('.ai-send').innerHTML = service ? '发送 '+icon('send',16) : '连接 AI '+icon('arrow',16);
    }
    composer.hidden = page!=='ask' || !!exam;
    bottom.querySelector('small').hidden = !study || !!exam;
    notice(src && study ? (service ? usage(consent.images?service.vision:service.model) :
      '请先连接知行服务或个人 API Key。') : '');
    if (page==='saved') {
      for (const el of [...scroll.querySelectorAll('.ai-saved')].slice(0,openCount)) {
        el.open = true;
        fillSaved(el);
      }
    } else typeset(scroll);
    const feed = standalone && page==='ask' ? find('.ai-history') : scroll;
    feed.scrollTop = page==='ask' && thread.length ? feed.scrollHeight : 0;
    if (changed && (!first || src)) updateNavigationFeedback();
  }
  function updateComposer() {
    const variants = mode === 'variants';
    const submit = composer.querySelector('.ai-submit');
    bottom.querySelector('small').textContent = variants ? '出题不附带对话记录。请核对参考答案。' : '提问会附带最近四轮对话。请核对 AI 的回答。';
    submit.innerHTML = !service ? '连接 AI '+icon('arrow',16)
      : variants ? '生成练习 '+icon('sparkle',16) : '发送 '+icon('send',17);
    prompt.placeholder = variants ? '粘贴一道原题，生成相同考点的新题…'
      : thread.length ? '继续追问，或提出新的问题…' : '写下你的疑问，或粘贴一道题目…';
    for (const button of composer.querySelectorAll('[data-ai=mode]'))
      button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
    composer.querySelector('.ai-variant-options').hidden = !variants;
  }
  function filterSaved() {
    const type = find('.ai-filters [aria-pressed=true]').dataset.filterType;
    const query = find('.ai-search input').value.trim().toLowerCase();
    let results = 0;
    for (const el of scroll.querySelectorAll('.ai-saved')) {
      const item = shelf[el.dataset.i];
      el.hidden = (type!=='all' && type!==item.type) || (!!query &&
        ![item.title,item.ask,item.reply,item.stem,item.analysis,item.concept].some(text=>String(text||'').toLowerCase().includes(query)));
      if (!el.hidden) results++;
    }
    find('.ai-no-results').hidden = !!results;
  }
  function typeset(parent) {
    for (const el of parent.querySelectorAll('.ai-math:not([data-ready])')) {
      renderMath(el);
      el.dataset.ready = '';
    }
  }
  function fillSaved(el) {
    const i = Number(el.dataset.i), item = shelf[i];
    const body = el.querySelector('.ai-saved-body');
    if (!item || body.childElementCount) return;
    body.innerHTML = item.type==='answer' ? math(item.ask)+math(item.reply) : practiceItem(item,i);
    typeset(body);
  }
  root.addEventListener('toggle',event=>{
    if (event.target.matches('.ai-saved[open]')) fillSaved(event.target);
    if (!event.target.matches('.ai-source details[open]')) return;
    const gallery = event.target.querySelector('.ai-figures');
    if (gallery.childElementCount) return;
    src.parts.sources.forEach(async (url,i)=>{
      const figure = document.createElement('figure');
      figure.textContent = '图'+(i+1);
      gallery.append(figure);
      try {
        const img = new Image();
        img.alt = '本题图片 '+(i+1);
        img.src = await readImage(url,lifetime.signal);
        figure.append(img);
      } catch { figure.append(' · 无法预览'); }
    });
  },true);
  function store(items) {
    shelf = items.slice(0,60);
    try { localStorage.setItem(shelfKey,JSON.stringify(shelf)); }
    catch { return false; }
    return true;
  }
  async function run(label,task) {
    if (current) return;
    const controller = current = new AbortController();
    const timer = setTimeout(()=>controller.abort('timeout'),150000);
    const panels = standalone ? scroll.querySelectorAll('.ai-starting-points,.ai-greeting,.ai-config > :not([data-notices]),.ai-guide')
      : scroll.querySelectorAll(':scope > :not(.ai-history)');
    const toggles = [...panels,find('nav'),composer];
    toggles.forEach(el=>el.inert = true);
    find('[data-ai=stop]').hidden = false;
    notice(label);
    try {
      await task(controller.signal);
    } catch (error) {
      if (!active()) return;
      const reason = controller.signal.aborted ? (controller.signal.reason==='timeout'?'请求超时，请稍后再试。':'已停止请求。') :
        error instanceof SyntaxError ? '服务响应格式有误，请检查后端地址。' :
        error instanceof TypeError ? '无法连接 AI 服务，请检查网络、服务地址和允许访问的网站。' : error.message;
      notice(reason,true);
    } finally {
      clearTimeout(timer);
      toggles.forEach(el=>el.inert = false);
      find('[data-ai=stop]').hidden = true;
      current = null;
    }
  }
  function connected() {
    const resumeQuestion = !!src || returning;
    const next = returning==='variants' ? 'variants' : resumeQuestion ? 'ask' : 'settings';
    returning = false;
    show(next);
    if (resumeQuestion && standalone) prompt.focus({preventScroll:true});
  }
  function connect() {
    const endpoint = find('#ai-address').value, token = find('#ai-token').value.trim();
    run('正在连接…',async signal=>{
      const auth = connection(endpoint,token);
      const result = await requestAI(auth,'models',signal);
      if (!Array.isArray(result.models) || !result.models.length || !result.models.every(m=>typeof m==='string') ||
          typeof result.vision!=='string' || !Number.isInteger(result.remaining)) throw Error('服务没有提供有效的模型列表。');
      if (!active() || signal.aborted) return;
      service = {...auth,models:result.models,model:result.models[0],vision:result.vision,remaining:result.remaining};
      connected();
      notice('已连接 · '+service.model+'。'+(page==='variants'?'确认设置后即可生成。':page==='ask'?'可以开始提问。':'可以测试模型或回到答疑。'));
    });
  }
  function enablePersonal() {
    try {
      const key = find('#ai-api-key');
      const next = personalService(find('#ai-base').value,key.value.trim(),
        find('#ai-model-ids').value,find('#ai-vision-id').value.trim());
      key.value = '';
      service = next;
      connected();
      notice('已在本页启用 '+service.model+'，可在设置中测试模型。');
    } catch (error) { notice(error.message,true); }
  }
  async function context(signal) {
    if (standalone) return {
      question:mode==='variants' ? prompt.value.trim() : '学生自主提问，课程问题见本轮消息。',
      images:[], model:service.model,
    };
    keepConsent();
    return {...await prepareQuestion(src,consent.images,consent.extra,consent.answer,signal),model:service.model};
  }
  function submitQuestion() {
    if (current || exam) return;
    if (!service) {
      returning = 'ask';
      show('settings');
      return;
    }
    if (mode==='variants') {
      if (!prompt.value.trim()) { prompt.focus(); return; }
      generate();
    } else ask(mode);
  }
  function ask(task) {
    const ask = (standalone || task==='ask') ? prompt.value.trim() : quick[task];
    if (!ask) { prompt.focus(); return; }
    if (!service) {
      if (!prompt.value) prompt.value = ask;
      returning='ask';
      show('settings');
      return;
    }
    if (task==='mistake' && !find('#ai-share-answer')?.checked) {
      notice('请先作答并勾选「附上我的作答」，也可以在输入框中写下你的思路。',true); return;
    }
    run(standalone?'正在准备问题…':'正在准备本题…',async signal=>{
      const data = await context(signal);
      signal.throwIfAborted();
      const history = task==='hint' && src?[]:thread.slice(-4).map(t=>({ask:t.ask,reply:t.reply.slice(0,3500)}));
      const bubble = document.createElement('article');
      bubble.className = 'ai-pair';
      bubble.innerHTML = `<div class="ai-ask">${esc(ask)}</div><div class="ai-math"></div>`;
      const output = bubble.lastElementChild;
      const historyBox = find('.ai-history');
      const feed = standalone ? historyBox : scroll;
      const desk = find('.ai-desk');
      desk?.classList.add('has-chat');
      historyBox.append(bubble);
      feed.scrollTop = feed.scrollHeight;
      notice('正在回答…');
      let frame;
      try {
        const result = await requestAI(service,'chat',signal,{...data,task,prompt:ask,history,brief},text=>{
          draft = text;
          if (!frame) frame = requestAnimationFrame(()=>{
            frame = null;
            const bottom = feed.scrollHeight-feed.clientHeight-feed.scrollTop<65;
            output.textContent = draft;
            if (bottom) feed.scrollTop = feed.scrollHeight;
          });
        });
        if (!active() || signal.aborted) return;
        service.remaining = result.remaining;
        const entry = {ask,reply:result.reply,model:data.images.length?service.vision:service.model};
        thread.push(entry);
        const follow = feed.scrollHeight-feed.clientHeight-feed.scrollTop<65;
        // Leave previously typeset math and the reader's scroll position intact.
        if (thread.length>16) {
          thread.shift();
          historyBox.firstElementChild.remove();
          historyBox.querySelectorAll('[data-ai=save]').forEach((el,i)=>el.dataset.i=i);
        }
        bubble.remove();
        historyBox.insertAdjacentHTML('beforeend',chatItem(entry,thread.length-1));
        typeset(historyBox.lastElementChild);
        find('[data-ai=clear]').hidden = false;
        if (standalone || task==='ask') prompt.value='';
        if (standalone) {
          desk.querySelector('h2').textContent = '学习答疑';
          mode = 'ask';
          updateComposer();
          notice();
        } else notice(usage(entry.model));
        if (follow) feed.scrollTop = feed.scrollHeight;
      } finally {
        cancelAnimationFrame(frame);
        bubble.remove();
        if (!thread.length) desk?.classList.remove('has-chat');
      }
    });
  }
  function generate() {
    if (!service) { returning='variants'; show('settings'); return; }
    const style = standalone?'variant':find('#ai-style').value, kind = find('#ai-kind').value;
    const count = Number(find('#ai-count').value), stars = Number(find('#ai-stars').value);
    if (style==='weakness' && !find('#ai-share-answer')?.checked) {
      notice('针对性训练需要先作答并勾选「附上我的作答」。',true); return;
    }
    run('正在生成练习'+(kind==='single'?'并再次求解':'')+'…',async signal=>{
      const data = await context(signal);
      signal.throwIfAborted();
      const result = await requestAI(service,'variants',signal,{...data,style,kind,count,stars});
      if (!active() || signal.aborted) return;
      if (!Array.isArray(result.items) || result.items.length!==count ||
          !result.items.every(q=>typeof q.stem==='string' && typeof q.analysis==='string' &&
          typeof q.answer==='string' && Array.isArray(q.options) && q.options.length===(kind==='single'?4:0) &&
          q.options.every(o=>typeof o==='string'))) throw Error('生成题目不完整，未保存。');
      service.remaining = result.remaining;
      const created = result.items.map((q,index)=>({...q,stars,kind,origin:src?.question.id || '',at:Date.now(),model:result.model,
        title:(src?src.chapter+' · ':'')+q.concept+(count>1?' '+(index+1):''),type:'variant'}));
      const saved = store([...created,...shelf]);
      show('saved',count);
      if (!saved) notice('浏览器存储空间不足，新题仅在当前页面有效。',true);
    });
  }
  root.addEventListener('submit',event=>{
    event.preventDefault();
    if (event.target===composer) submitQuestion();
    else if (event.target.id==='ai-connect') connect();
    else if (event.target.id==='ai-personal') enablePersonal();
  });
  root.addEventListener('input',event=>{
    if (event.target.matches('.ai-search input')) { filterSaved(); return; }
    if (event.target.id==='ai-api-key') notice();
    if (event.target.id!=='ai-base') return;
    const target = find('.ai-destination');
    const key = find('#ai-api-key');
    if (key.value) {
      key.value='';
      notice('服务地址已更改，请重新输入 API Key。');
    }
    target.hidden = !event.target.value;
    try {
      target.textContent = '请核对密钥接收方 · '+new URL(providerBase(event.target.value)).origin;
    } catch { target.textContent = '请填写完整的 HTTPS 地址。'; }
  });
  prompt.addEventListener('keydown',event=>{
    if (event.key==='Enter' && !event.isComposing && !event.shiftKey && !matchMedia('(pointer:coarse)').matches) {
      event.preventDefault();
      submitQuestion();
    }
  });
  root.addEventListener('change',event=>{
    if (event.target.id==='ai-model') service.model=event.target.value;
    if (event.target.id==='ai-detail') brief=event.target.value==='short';
    if (event.target.id==='ai-images' && service)
      notice(usage(event.target.checked?service.vision:service.model));
  });
  root.addEventListener('click',event=>{
    const el = event.target.closest('[data-ai]');
    if (!el) return;
    const {ai,i} = el.dataset;
    if (ai === 'tab') {
      if (standalone && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
      event.preventDefault();
      if (page === el.dataset.page) return;
    }
    if (ai==='stop') return stop();
    if (current) return;
    const card = el.closest('.ai-card');
    switch (ai) {
      case 'relay': case 'personal':
        if (personal!==(ai==='personal')) {
          personal = ai==='personal';
          show('settings');
        }
        break;
      case 'tab':
        returning = false;
        show(el.dataset.page);
        break;
      case 'home': show('ask'); break;
      case 'setup':
        returning = service ? false : 'ask';
        show('settings');
        break;
      case 'mode':
        mode = el.dataset.mode;
        updateComposer();
        find('.ai-example-list').innerHTML = suggestions(round,mode==='variants');
        break;
      case 'rotate':
        find('.ai-example-list').innerHTML = suggestions(++round,mode==='variants');
        break;
      case 'example':
        prompt.value = el.dataset.example;
        prompt.focus();
        break;
      case 'filter':
        for (const item of find('.ai-filters').children) item.setAttribute('aria-pressed',String(item===el));
        filterSaved();
        break;
      case 'test':
        run('正在测试模型…',async signal=>{
          const result = await requestAI(service,'test',signal,{model:service.model});
          if (!result.ok) throw Error('模型测试失败。');
          service.remaining = result.remaining;
          show('settings');
          notice('模型响应正常。');
        });
        break;
      case 'disconnect':
        service = null;
        consent.images = consent.answer = false;
        consent.extra = '';
        threads.clear();
        workspaceThread.length=0;
        thread.length=0;
        mode = 'ask';
        if (src) threads.set(src.key,thread);
        prompt.value='';
        show('settings');
        break;
      case 'quick': ask(el.dataset.task); break;
      case 'clear':
        thread.length=0;
        if (standalone) { mode='ask'; prompt.value=''; }
        show('ask');
        break;
      case 'generate': generate(); break;
      case 'cards': case 'similar':
        onStudy(ai);
        break;
      case 'save': {
        const origin = src?.question.id || '';
        const title = (src ? src.chapter+' · ' : '') + thread[i].ask.slice(0,48);
        const saved = store([{...thread[i],type:'answer',origin,title,at:Date.now()},
          ...shelf.filter(it=>it.reply!==thread[i].reply || it.origin!==origin)]);
        notice(saved?'已收藏到「我的练习」。':'浏览器存储空间不足，收藏仅在当前页面有效。',!saved);
        break;
      }
      case 'remove':
        if (!el.hasAttribute('data-confirm')) {
          el.dataset.confirm = '';
          el.textContent='确认移除';
        } else {
          const updated = shelf.filter((_,index)=>index!==Number(i));
          const saved = store(updated);
          show('saved');
          if (!saved) notice('浏览器未能保存本次移除操作。',true);
        }
        break;
      case 'choose':
        for (const option of card.querySelectorAll('.ai-option')) option.setAttribute('aria-pressed',String(el===option));
        break;
      case 'reveal': {
        const choice = card.querySelector('[aria-pressed=true]')?.dataset.letter;
        const item = shelf[card.dataset.i];
        if (item.options.length && !choice) { notice('请先选一个答案。',true); break; }
        notice();
        card.querySelector('.ai-result strong').textContent = !choice?'参考解答':choice===item.answer?'与参考答案一致':'再看看这一步';
        card.querySelector('.ai-result').hidden = false;
        for (const option of card.querySelectorAll('.ai-option')) option.disabled = true;
        el.hidden = true;
        card.querySelector('.ai-result').scrollIntoView({block:'nearest'});
        break;
      }
      case 'again':
        for (const option of card.querySelectorAll('.ai-option')) {
          option.disabled=false;
          option.setAttribute('aria-pressed','false');
        }
        card.querySelector('.ai-result').hidden = true;
        card.querySelector('[data-ai=reveal]').hidden = false;
        card.scrollIntoView({block:'nearest'});
        break;
    }
  });
  show(standalone && ['saved','settings'].includes(view) ? view : 'ask');
  return {dispose,updateResponse};
}
