import { apiEndpoint } from './sync.mjs';
import { nativeFigureID, nativeFigureChunk, loadNativeFigure } from './assets.mjs';
import { readableFormula } from './readable-formulas.mjs';

// Read the original stem and options only. A rendered question can also
// contain feedback, notes, calculator controls and hidden accessibility text.
export function questionParts(question) {
  const sources = [];
  function plain(html) {
    const template = document.createElement('template');
    template.innerHTML = html;
    const root = template.content;
    for (const drop of root.querySelectorAll('script,style,iframe,object,noscript')) drop.remove();
    for (const el of root.querySelectorAll('img')) {
      const src = el.getAttribute('src') || '';
      const latex = readableFormula(nativeFigureID(src),nativeFigureChunk(src));
      if (latex) el.replaceWith('$'+latex+'$');
      else {
        if (!sources.includes(src)) sources.push(src);
        el.replaceWith('【图'+(sources.indexOf(src)+1)+'】');
      }
    }
    for (const el of root.querySelectorAll('sup,sub')) el.replaceWith((el.tagName==='SUP'?'^':'_')+'('+el.textContent+')');
    for (const el of root.querySelectorAll('br,p,div,li,tr')) el.after('\n');
    for (const el of root.querySelectorAll('td,th')) el.after('  ');
    return root.textContent.replace(/\n{3,}/g,'\n\n').trim();
  }
  const stem = plain(question.stem);
  const options = question.options.map(o=>o.id+'. '+plain(o.text));
  return {text:[stem,...options].join('\n'),sources};
}

export async function readImage(source,signal) {
  const id = nativeFigureID(source);
  if (id) return loadNativeFigure(id,undefined,(url,init)=>fetch(url,{...init,signal}),nativeFigureChunk(source));
  // Never fetch arbitrary URLs embedded in an imported question.
  if (!/^\.\/course-pack-assets\/[\w-]+\/[\w.-]+\.(webp|png|jpe?g)$/i.test(source))
    throw Error('此题含外部图片。请改用文字补充题目，未上传图片。');
  const res = await fetch(new URL(source,import.meta.url),{signal,redirect:'error'});
  if (!res.ok) throw Error('课程插图暂时无法读取。');
  const blob = await res.blob();
  if (blob.size > 3*1024*1024 || !/^image\/(webp|png|jpeg)$/.test(blob.type)) throw Error('不支持这张题图的大小或格式。');
  return new Promise((resolve,reject)=>{
    const reader = new FileReader();
    reader.onload = ()=>resolve(reader.result);
    reader.onerror = ()=>reject(Error('无法读取题图。'));
    reader.readAsDataURL(blob);
  });
}

export async function prepareQuestion(source, includeImages, replacement, includeAnswer, signal) {
  const {parts,subject,chapter,answer,concepts} = source;
  const images = [];
  if (parts.sources.length && !includeImages && !replacement.trim()) {
    throw Error('请允许发送本题图片，或用文字补充图片中的公式和条件。');
  }
  if (parts.sources.length > 20 && includeImages) throw Error('题图超过 20 张，请改用文字补充。');
  let size = 0;
  if (includeImages) for (const src of parts.sources) {
    signal.throwIfAborted();
    const image = await readImage(src,signal);
    size += image.length;
    if (size > 5.8*1024*1024) throw Error('本题的图片较大，请改用文字补充。');
    images.push(image);
  }
  const question = [subject+' · '+chapter,concepts.length ? '知识点：'+concepts.join('、') : '',
    parts.text, replacement.trim() && '学生补充题干：'+replacement.trim(),
    includeAnswer && answer && '学生作答：'+answer].filter(Boolean).join('\n');
  if (question.length>12000) throw Error('题目内容太长，请缩短补充文字。');
  return {question,images};
}

export function connection(address,token) {
  let base;
  try { base = apiEndpoint(address.trim()); }
  catch { throw Error('请输入知行 AI 服务的 HTTPS 地址。本机可用 http://127.0.0.1:8787。'); }
  if (!/^[\w-]{24,128}$/.test(token) || /^(sk-|AIza)/.test(token)) throw Error('这里需要知行 AI 访问码。使用服务商密钥请切换到「个人 API Key」。');
  return {base,token};
}

export async function readChat(stream,onText) {
  const reader = stream.getReader(), decoder = new TextDecoder();
  let buffer = '', reply = '';
  try {
    while (true) {
      const {value,done} = await reader.read();
      buffer += decoder.decode(value,{stream:!done});
      const lines = buffer.split('\n');
      buffer = lines.pop();
      if (buffer.length>200000) throw Error('服务返回的数据过长。');
      for (const line of lines) {
        if (!line.trim()) continue;
        const part = JSON.parse(line);
        if (part.error) throw Error(part.error);
        if (part.done && reply) return {reply,remaining:part.remaining};
        if (typeof part.delta !== 'string' || reply.length+part.delta.length>64000) throw Error('回答内容异常。');
        reply += part.delta;
        onText(reply);
      }
      if (done) throw Error('回答已中断，请重试。');
    }
  } finally { await reader.cancel().catch(()=>{}); }
}

export async function requestAI(service,route,signal,data,onText) {
  if (service.direct) return service.direct(route,signal,data,onText);
  const headers = {Authorization:'Bearer '+service.token};
  if (data) headers['Content-Type'] = 'application/json';
  const res = await fetch(service.base+'/v1/ai/'+route,{
    method:data ? 'POST':'GET', headers, body:data && JSON.stringify(data),
    signal,redirect:'error',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
  });
  if (!res.ok) {
    if (res.status===404) throw Error('未找到 AI 服务，请检查后端地址及 AI 配置。');
    const problem = await res.json().catch(()=>null);
    throw Error(typeof problem?.error==='string' ? problem.error.slice(0,200) : 'AI 服务暂时不可用。');
  }
  if (onText) return readChat(res.body,onText);
  return res.json();
}
