// A localized date-only binding for the exam calendar. The native date field
// is still the one validated and submitted with the revision plan.
import { DATE_REEL, NODES, Reels, bindWheel, daysIn, index, mod, valueAt } from './vendor/liquid-glass/date-reel.mjs';
import { dateFromNumber, dateNumber } from './revision-planner.mjs';
import { icon, button } from './ui.mjs';

const segments = ['year','month','day'];
const names = ['年','月','日'];
const parse = iso => {
  const [year,month,day] = iso.split('-').map(Number);
  return {year,month,day};
};
const stamp = d => [d.year,String(d.month).padStart(2,'0'),String(d.day).padStart(2,'0')].join('-');
const label = d => d.year+'年'+d.month+'月'+d.day+'日';

export function installExamDate(input,dialog,openDialog) {
  if (input.closest('.date-control')) return;
  const host = document.createElement('div');
  host.className = 'date-control';
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.id = input.id+'-button';
  trigger.className = 'date-trigger';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.innerHTML = '<span></span>'+ icon('calendar',18);
  const update = () => {
    const text = input.value ? label(parse(input.value)) : '选择日期';
    trigger.firstElementChild.textContent = text;
    trigger.setAttribute('aria-label','考试日期，'+text);
  };
  input.labels[0].htmlFor = trigger.id;
  input.replaceWith(host);
  host.append(input,trigger);
  input.tabIndex = -1;
  input.setAttribute('aria-hidden','true');
  input.addEventListener('input',update);
  input.addEventListener('change',update);
  trigger.addEventListener('click',()=>openPicker(input,dialog,openDialog));
  update();
}

function openPicker(input,dialog,openDialog) {
  const reels = new Reels();
  const min = parse(input.min), max = parse(input.max);
  const draft = parse(input.value || input.min);
  const cells = '<span data-reel-item></span>'.repeat(NODES);
  const columns = segments.map((type,i)=>
    '<div data-reel="'+type+'"><span aria-hidden="true" data-reel-drum>'+cells+'</span>'+
    '<span aria-hidden="true" data-reel-drum data-reel-window>'+cells+'</span>'+
    '<input role="spinbutton" aria-label="'+names[i]+'" inputmode="none" readonly></div>').join('');
  const shortcuts = [7,30,60].map(n=>'<button type="button" class="btn small" data-days="'+n+'">'+n+' 天后</button>').join('');
  openDialog('考试日期','<div class="date-picker"><div class="date-drums" data-slot="date-input" role="group" aria-label="选择考试日期">'+
    columns+'</div><div class="date-shortcuts">'+shortcuts+'</div><p role="status"></p></div>',
    button('取消','close-dialog')+'<button type="button" class="btn primary" data-date-confirm>完成</button>');
  const picker = dialog.querySelector('.date-picker');
  const row = picker.querySelector('.date-drums');
  const done = dialog.querySelector('[data-date-confirm]');
  const status = picker.querySelector('[role=status]');
  const still = () => document.documentElement.dataset.motion==='reduced' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  reels.reduced = still();
  row.style.setProperty('--row',DATE_REEL.row+'px');
  row.style.height = 2*DATE_REEL.radius*DATE_REEL.row+'px';
  const limits = type => type === 'year' ? [min.year,max.year] :
    [1,type === 'month' ? 12 : daysIn(draft.year,draft.month)];

  // End-of-month and leap-day corrections apply to the draft, never the
  // underlying form until the learner confirms the wheel positions.
  function update(changes,external=false) {
    Object.assign(draft,changes);
    draft.day = Math.min(draft.day,daysIn(draft.year,draft.month));
    let order = 0;
    for (const [type,reel] of reels.reels) {
      const [low,high] = limits(type);
      const count = high-low+1;
      const changed = count !== reel.spec.count;
      reel.spec.count = count;
      reel.value = draft[type];
      const segment = reel.el.querySelector('input');
      segment.setAttribute('aria-valuemin',low);
      segment.setAttribute('aria-valuemax',high);
      segment.setAttribute('aria-valuenow',reel.value);
      segment.setAttribute('aria-valuetext',reel.spec.label(reel.value));
      segment.value = reel.value;
      if (changed) reels.draw(reel);
      if (!external && !(type in changes) && (reel.commit || reel.drag)) continue;
      const want = index(reel.spec,reel.value);
      let delta = want - reel.target;
      if (reel.spec.cyclic) {
        delta = mod(delta,count);
        if (delta>count/2) delta -= count;
      }
      if (delta || reel.commit) reels.settle(reel,reel.target+delta,{
        wait:external ? order++*DATE_REEL.stagger : 0,
        pace:external ? DATE_REEL.set : DATE_REEL.spring,
      });
    }
    const iso = stamp(draft);
    done.disabled = iso<input.min || iso>input.max;
    status.textContent = done.disabled ? '请选择 '+label(min)+' 至 '+label(max)+' 之间的日期' : label(draft);
    picker.toggleAttribute('data-invalid',done.disabled);
  }
  reels.commit = (type,value)=>update({[type]:value});
  const inputs = [...row.querySelectorAll('input')];
  for (const [i,type] of segments.entries()) {
    const el = row.querySelector('[data-reel='+type+']');
    const [low,high] = limits(type);
    const spec = {type,min:low,count:high-low+1,step:1,cyclic:type!=='year',label:v=>v+names[i]};
    const at = index(spec,draft[type]);
    const reel = {spec,pos:at,target:at,value:draft[type],motion:'rest',spring:{x:at,v:0},
      pace:DATE_REEL.spring,rate:DATE_REEL.friction,wait:0,commit:false,wheelTarget:at,wheelIdle:0,
      drag:null,el,drum:el.firstElementChild.children,lens:el.children[1].children,shown:[]};
    reels.reels.set(type,reel);
    bindWheel(el,reels,{type});
    if (!reels.reduced) {
      let from = at-DATE_REEL.intro-i;
      if (!spec.cyclic && from<0) from = at===0 ? Math.min(1,spec.count-1) : 0;
      reel.pos = from;
      reel.motion = 'glide';
      reel.wait = i*DATE_REEL.stagger+DATE_REEL.reveal.turn;
      el.animate([{opacity:0},{opacity:1}],{duration:DATE_REEL.reveal.duration*1000,
        delay:DATE_REEL.stagger*i*1000,easing:DATE_REEL.reveal.ease,fill:'backwards'});
    }
    reels.draw(reel);
    const spin = inputs[i];
    let digits = '', last = 0;
    spin.addEventListener('blur',()=>{digits='';delete spin.dataset.pressed});
    spin.addEventListener('keydown',e=>{
      delete spin.dataset.pressed;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key==='Enter') {e.preventDefault();done.click();return}
      if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
        e.preventDefault();
        inputs[i+(e.key==='ArrowRight'?1:-1)]?.focus();
        return;
      }
      const [lo,hi] = limits(type);
      const by = {ArrowUp:1,ArrowDown:-1,PageUp:5,PageDown:-5}[e.key];
      let target;
      if (by) target = valueAt(spec,index(spec,draft[type])+by);
      else if (e.key==='Home') target = lo;
      else if (e.key==='End') target = hi;
      else if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        const time = performance.now();
        if (time-last>1000 || digits.length===(i===0?4:2)) digits = '';
        last = time;
        digits += e.key;
        target = Number(digits);
        if (target<lo || target>hi) return;
      } else return;
      if (!/^[0-9]$/.test(e.key)) digits='';
      e.preventDefault();
      update({[type]:target});
    });
  }
  update({});
  reels.wake();
  for (const shortcut of picker.querySelectorAll('[data-days]')) shortcut.addEventListener('click',()=>{
    update(parse(dateFromNumber(dateNumber(input.min)-1+Number(shortcut.dataset.days))),true);
  });
  done.addEventListener('click',()=>{
    // An immediate confirmation while a wheel is coasting accepts its
    // destination, instead of silently submitting the previous date.
    const pending = {};
    for (const [type,reel] of reels.reels) if (reel.commit) {
      const at = reel.motion==='wheel' ? reels.land(reel,reel.wheelTarget) : reel.target;
      pending[type] = valueAt(reel.spec,at);
    }
    update(pending);
    if (done.disabled) return;
    input.value = stamp(draft);
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
    dialog.close();
  });
  const watch = new MutationObserver(()=>{
    if (!picker.isConnected || !dialog.open) {watch.disconnect();reels.stop();return}
    reels.reduced = still();
  });
  watch.observe(dialog,{childList:true,attributeFilter:['open']});
  watch.observe(document.documentElement,{attributeFilter:['data-motion']});
}
