import test from 'node:test';
import assert from 'node:assert/strict';
import { connection, readChat, prepareQuestion, requestAI } from '../dist/tutor-client.mjs';
import { personalService } from '../dist/tutor-direct.mjs';

const token = 'test-access-token-only-for-browser';

test('the AI address must be trusted HTTPS or loopback and cannot embed a secret',()=>{
  assert.equal(connection('https://study.example/api/',token).base,'https://study.example/api');
  assert.equal(connection('http://127.0.0.1:8787',token).base,'http://127.0.0.1:8787');
  for (const url of ['http://study.example','https://user@study.example','https://study.example/api?key=x']) {
    assert.throws(()=>connection(url,token));
  }
  assert.throws(()=>connection('https://study.example','sk-'+token));
});

function bytes(...lines) {
  const data = new TextEncoder().encode(lines.join('\n')+'\n');
  return new ReadableStream({
    start(controller) {
      for (const byte of data) controller.enqueue(new Uint8Array([byte]));
      controller.close();
    }
  });
}

test('streaming survives UTF-8 splits and never treats truncated replies as complete',async()=>{
  const updates = [];
  const result = await readChat(bytes('{"delta":"解"}','{"delta":"法"}','{"done":true,"remaining":10}'),s=>updates.push(s));
  assert.deepEqual(updates,['解','解法']);
  assert.deepEqual(result,{reply:'解法',remaining:10});
  await assert.rejects(readChat(bytes('{"delta":"解"}'),()=>{}),/中断/);
  await assert.rejects(readChat(bytes('{"error":"已超时"}'),()=>{}),/超时/);
});

test('image consent and answer consent are separate, and external sources are never fetched',async()=>{
  const src = {subject:'高等数学',chapter:'极限',concepts:[],answer:'A',
    parts:{text:'求【图1】',sources:['https://example.org/figure.png']}};
  const signal = new AbortController().signal;
  await assert.rejects(prepareQuestion(src,false,'',false,signal),/图片/);
  await assert.rejects(prepareQuestion(src,true,'',true,signal),/外部图片/);
  const manual = await prepareQuestion(src,false,'图1为 $x$',false,signal);
  assert.deepEqual(manual.images,[]);
  assert.match(manual.question,/图1为/);
  assert.doesNotMatch(manual.question,/学生作答/);
  assert.match((await prepareQuestion(src,false,'图1为 $x$',true,signal)).question,/学生作答：A/);
});

const address = 'https://provider.invalid/v1';
const directData = {model:'math',question:'求下列极限',images:[],history:[],prompt:'给个提示',task:'hint'};

test('a personal key stays bound to the selected endpoint and never goes into serialized settings',async t=>{
  for (const bad of ['http://example.com','https://user@example.com',address+'?token=x',address+'/'+token])
    assert.throws(()=>personalService(bad,token,'math'));
  const service = personalService(address+'/chat/completions/',token,'math，math,other');
  assert.deepEqual(service.models,['math','other']);
  assert.ok(!JSON.stringify(service).includes(token));
  const calls = t.mock.method(globalThis,'fetch',async (url,opts)=>{
    assert.equal(url,address+'/chat/completions');
    assert.equal(opts.redirect,'error');
    assert.equal(opts.credentials,'omit');
    assert.equal(opts.referrerPolicy,'no-referrer');
    assert.equal(opts.headers.Authorization,'Bearer '+token);
    assert.ok(!opts.body.includes(token));
    return new Response(bytes('data: {"choices":[{"delta":{"content":"先看定义"}}]}','',
      'data: [DONE]'),{headers:{'content-type':'text/event-stream; charset=utf-8'}});
  });
  const result = await requestAI(service,'chat',new AbortController().signal,directData,()=>{});
  assert.equal(result.reply,'先看定义');
  assert.equal(calls.mock.callCount(),1);
});

test('direct mode never relays a failed request or displays the provider error body',async t=>{
  const service = personalService(address,token,'math');
  const call = ()=>requestAI(service,'test',new AbortController().signal,{model:'math'});
  const calls = t.mock.method(globalThis,'fetch',async ()=>new Response(token,{status:401}));
  await assert.rejects(call(),error=>error.message.includes('API Key')&&!error.message.includes(token));
  calls.mock.mockImplementation(async ()=>{throw TypeError('blocked')});
  await assert.rejects(call(),/CORS/);
  assert.equal(calls.mock.callCount(),2);
});

test('personal practice rejects conflicting solutions and invalid options',async t=>{
  const service = personalService(address,token,'math');
  const item = {stem:'计算 3+4',options:['5','6','7','8'],answer:'C',concept:'加法',analysis:'直接相加'};
  const replies = [{items:[item]},{answers:['D']},{items:[{...item,options:['3','4','4','6']}]}];
  t.mock.method(globalThis,'fetch',async ()=>Response.json({choices:[{message:{content:JSON.stringify(replies.shift())}}]}));
  const generate = ()=>requestAI(service,'variants',new AbortController().signal,
    {...directData,count:1,kind:'single',stars:2,style:'numbers'});
  await assert.rejects(generate(),/不一致/);
  await assert.rejects(generate(),/重复/);
  assert.equal(replies.length,0);
});
