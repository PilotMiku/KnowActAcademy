// One toolbar, one moving glass layer. The native buttons still dispatch the
// app's question actions, including the submit -> next change after grading.
export function mountButtonGroup(host) {
  const glass = mountGlassButton(host);
  host.setAttribute('role','toolbar');
  host.setAttribute('aria-label',host.matches('.question-actions') ? '答题操作' : '听力答题操作');
  const buttons = () => [...host.querySelectorAll('button:not([hidden])')];
  const first = host.querySelector('button');
  let hold;
  if (host.matches('.question-actions')) {
    host.toggleAttribute('data-long-label',host.querySelector('[data-action=submit-answer]')?.textContent.trim().length > 6);
    // A disabled item can be reached and announced by the arrow keys.
    if (first.disabled) {
      first.setAttribute('aria-disabled','true');
      first.disabled = false;
      first.addEventListener('click',e=>{ e.preventDefault(); e.stopPropagation(); });
    }
    const word = document.createElement('span');
    word.className = 'glass-reveal';
    word.textContent = first.textContent.trim();
    first.setAttribute('aria-label',word.textContent);
    first.lastChild.replaceWith(word);
    first.addEventListener('pointerleave',e=>{
      if (e.pointerType !== 'touch') return;
      clearTimeout(hold);
      first.dataset.showWord = '';
      hold = setTimeout(()=>delete first.dataset.showWord,1200);
    });
  }
  function tabStop(target) {
    const items = buttons();
    const chosen = items.includes(target) ? target : items.find(el=>el.tabIndex === 0 && !el.disabled && !el.hasAttribute('aria-disabled')) ??
      items.find(el=>!el.disabled && !el.hasAttribute('aria-disabled'));
    for (const item of items) item.tabIndex = item === chosen ? 0 : -1;
  }
  tabStop(document.activeElement);
  host.addEventListener('focusin',e=>tabStop(e.target));
  host.addEventListener('keydown',e=>{
    if (e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return;
    const items = buttons().filter(el=>!el.disabled);
    const i = items.indexOf(e.target);
    const next = {ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:items.length-1}[e.key];
    if (i < 0 || next === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    items[(next+items.length)%items.length].focus({preventScroll:true});
  });
  const observer = new MutationObserver(records=>{
    tabStop(document.activeElement);
    if (host.hasAttribute('data-glass-ready') && records.some(r=>r.target.matches?.('[data-next-label]'))) {
      const word = host.querySelector('[data-next-label]');
      word?.animate([{opacity:0,filter:'blur(3px)',transform:'translateY(4px)'},{opacity:1,filter:'none',transform:'none'}],
        {duration:380,easing:'cubic-bezier(.2,.8,.2,1)'});
    }
  });
  observer.observe(host,{childList:true,subtree:true,attributeFilter:['hidden','disabled']});
  return {setEffects:glass.setEffects,dispose(){observer.disconnect();clearTimeout(hold);glass.dispose()}};
}

// GlassButton and GlassButtonGroup share the same press and pull physics.
export function mountGlassButton(host) {
  host.dataset.glassHost = '';
  let layer, canvas, enabled;
  function setEffects(kit) {
    if (enabled === kit) return;
    enabled = kit;
    layer?.dispose?.();
    canvas?.remove();
    layer = canvas = null;
    if (!kit) return;
    canvas = document.createElement('canvas');
    canvas.className = 'glass-control-canvas';
    canvas.setAttribute('aria-hidden','true');
    host.prepend(canvas);
    layer = kit.mountLayer(canvas,{
      swell:true,backdrop:'.local-main',except:'input,textarea,select,[contenteditable],.glass-popup',
    });
  }
  return {setEffects,dispose(){setEffects(null)}};
}
