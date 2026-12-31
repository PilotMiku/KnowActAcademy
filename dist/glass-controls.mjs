import { icon } from './ui.mjs';
import { mountPicker, pickerSelector } from './glass-settings.mjs';
import { mountButtonGroup, mountGlassButton } from './glass-button-group.mjs';

// Practice controls already load the kit. Let panels reuse its spring without
// waiting for WebGL or pulling the shaders into the initial module graph.
export let glassSpring;

function mountField(input) {
  const host = document.createElement('span');
  host.className = 'glass-field';
  host.dataset.glassHost = '';
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.dataset.glassDrop = '';
  clear.innerHTML = '<span>'+icon('close',18)+'</span>';
  clear.setAttribute('aria-label',input.type === 'search' ? '清空搜索' : '清空内容');
  const search = input.type === 'search';
  const wasFocused = document.activeElement === input;
  input.replaceWith(host);
  if (search && !host.closest('.knowledge-search')) host.innerHTML = icon('search',18);
  host.append(input,clear);
  if (wasFocused) input.focus({preventScroll:true});
  host.addEventListener('click',e=>{
    if (e.target !== input && !clear.contains(e.target)) input.focus();
  });

  let kit, layer, canvas, error, timer;
  function resetError() {
    if (!error) return;
    error.remove();
    error = null;
    clearTimeout(timer);
    input.removeAttribute('aria-invalid');
  }
  function sync() {
    const filled = !!input.value && !input.readOnly && !input.disabled;
    clear.tabIndex = filled ? 0 : -1;
    clear.setAttribute('aria-hidden',String(!filled));
    host.toggleAttribute('data-filled',filled);
    layer?.setDroplet(filled ? 'apart' : 'merged');
    if (input.validity.valid) resetError();
  }
  for (const event of ['input','change','focus']) input.addEventListener(event,sync);
  clear.addEventListener('pointerdown',e=>e.preventDefault());
  clear.addEventListener('click',e=>{
    e.preventDefault();
    if (!input.value || input.disabled || input.readOnly) return;
    input.value = '';
    input.focus({preventScroll:true});
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
  });
  input.addEventListener('invalid',e=>{
    if (!kit || !input.required) return;
    e.preventDefault();
    resetError();
    const { INPUT_SHAKE:shake, INPUT_ERROR:note } = kit;
    const curve = kit.springCurve(note.spring);
    input.setAttribute('aria-invalid','true');
    input.focus();
    host.animate(shake.x.map(x=>({transform:'translateX('+x+'px)',easing:shake.ease})),{duration:shake.ms});
    error = document.createElement('span');
    error.className = 'glass-input-error';
    error.setAttribute('role','alert');
    error.textContent = input.validity.valueMissing ? '请输入计划名称' : input.validationMessage;
    host.after(error);
    const pose = f=>({transform:'translateY('+f.y+'px) scale('+f.scale+')',filter:'blur('+f.blur+'px)',opacity:0});
    const rest = {transform:'none',filter:'none',opacity:1};
    error.animate([pose(note.from),rest],{duration:curve.ms,easing:CSS.supports('animation-timing-function',curve.easing)?curve.easing:'ease-out'});
    timer = setTimeout(()=>{
      const el = error;
      el.animate([rest,pose(note.leave)],{duration:note.leave.ms,easing:note.leave.ease,fill:'both'}).onfinish=()=>el.remove();
    },note.hideAfter);
  });
  sync();
  function setEffects(next) {
    if (kit === next) return;
    layer?.dispose?.();
    canvas?.remove();
    layer = null;
    kit = next;
    // The plan editor reuses clearing and validation but needs no lens.
    if (!kit || !search) return;
    canvas = document.createElement('canvas');
    canvas.className = 'glass-control-canvas';
    canvas.setAttribute('aria-hidden','true');
    host.prepend(canvas);
    layer = kit.mountLayer(canvas,{
      droplet:input.value?'apart':'merged',optics:kit.inputOptics,tint:.74,blur:3.5,
      backdrop:host.closest('dialog') ? 'dialog' : '.local-main',
      except:'input,textarea,select,[contenteditable]',
    });
  }
  return {setEffects,dispose(){setEffects(null);resetError()}};
}

function addStyles(name, css) {
  if (document.getElementById(name)) return;
  const style = document.createElement('style');
  style.id = name;
  style.textContent = css;
  document.head.append(style);
}

// Keep the optional shaders out of the initial request. No WebGL is needed
// to change a setting, clear a search or use the keyboard.
export function installGlassControls(app,dialog) {
  const fields = new Map(), pickers = new Map();
  const groups = '.question-actions,.listening-button-group';
  // Only the current question gets a lens. Review lists can have hundreds of rows.
  const favorite = '.practice-question .favorite-button';
  const inputs = 'input[type=search],#revision-title,#revision-skip';
  const selector = [inputs,groups,favorite,pickerSelector].join(',');
  let enabled,layer,popup,loadLayer,loadPopup,theme;
  let paused, entry;

  function updatePicker(node,picker) {
    if (enabled && dialog.open && !dialog.contains(node)) return;
    picker.setEffects(enabled && !entry && visible.has(node) ? popup ?? null : null);
  }

  // Long CET sheets and collapsed sections need no GPU work off screen.
  const visible = new Set();
  const viewport = window.IntersectionObserver && new IntersectionObserver(entries=>{
    for (const {target,isIntersecting} of entries) {
      const picker = pickers.get(target);
      if (!picker) continue;
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
      updatePicker(target,picker);
    }
    loadEffects();
  },{rootMargin:'80px'});

  function update(next=enabled) {
    // A page draw already calls update synchronously. Avoid scanning that
    // entire replacement a second time when the observer's microtask runs.
    observer.takeRecords();
    const settings = dialog.open && dialog.querySelector('.display-settings');
    if (settings && !paused) {
      paused = (app.getAnimations?.({subtree:true}) ?? []).filter(a => a.playState === 'running');
      for (const animation of paused) animation.pause();
      // Keep the CSS surface during the opening transform. Sampling all
      // six reflections mid-flight would start another fade after landing.
      const opening = dialog.getAnimations?.().find(a => a.animationName === 'study-dialog');
      if (opening) {
        entry = opening;
        const settled = () => {
          if (entry !== opening) return;
          entry = null;
          for (const [node,picker] of pickers) updatePicker(node,picker);
        };
        opening.finished.then(settled,settled);
      }
    } else if (!settings && paused) {
      for (const animation of paused) if (animation.playState === 'paused') animation.play();
      paused = entry = null;
    }
    const current = document.documentElement.dataset.theme;
    const changed = current !== theme;
    theme = current;
    enabled = next;
    for (const controls of [fields,pickers]) for (const [node,field] of controls) {
      if (node.isConnected && (app.contains(node) || dialog.open && dialog.contains(node))) continue;
      field.dispose();
      viewport?.unobserve(node);
      visible.delete(node);
      controls.delete(node);
    }
    // Keep the page's last painted controls mounted while the modal owns the engine.
    const root = dialog.open ? dialog : app;
    for (const node of root.querySelectorAll(selector)) {
      if (fields.has(node) || pickers.has(node)) continue;
      if (node.matches(groups)) fields.set(node,mountButtonGroup(node));
      else if (node.matches(favorite)) fields.set(node,mountGlassButton(node));
      else if (node.matches(inputs)) fields.set(node,mountField(node));
      else {
        pickers.set(node,mountPicker(node));
        if (viewport) viewport.observe(node);
      }
    }
    loadEffects();
    for (const [input,field] of fields) {
      if (changed) field.setEffects(null);
      if (!enabled || root.contains(input)) field.setEffects(enabled ? layer : null);
    }
    for (const [node,picker] of pickers) {
      updatePicker(node,picker);
      if (changed) picker.refresh();
    }
  }
  // The closed phone menu exists on every page, including desktop.
  // Its two hidden buttons alone should never fetch either shader module.
  function loadEffects() {
    if (!enabled) return;
    if ((fields.size || visible.size) && !loadLayer) {
      loadLayer = import('./vendor/liquid-glass/layer.mjs').then(kit=>{
        addStyles('glass-layer-styles',kit.GLASS_CSS);
        layer = kit;
        glassSpring = kit.springCurve;
        update();
      }).catch(console.warn);
    }
    if (visible.size && !loadPopup) {
      loadPopup = Promise.all([loadLayer,import('./vendor/liquid-glass/popup.mjs')])
        .then(([,kit])=>{
          addStyles('glass-popup-styles',kit.popupCSS);
          popup = kit;
          update();
        }).catch(console.warn);
    }
  }
  // GPA rows, CET audio players and the trend selector can be replaced
  // independently of the page. Ignore canvas, progress and text updates.
  const affected = node => node.nodeType === 1 && (node.matches(selector) || node.querySelector(selector));
  const observer = new MutationObserver(records=>{
    if (records.some(r=>r.type === 'attributes' ? r.target === dialog :
      [...r.addedNodes,...r.removedNodes].some(affected))) update();
  });
  observer.observe(app,{childList:true,subtree:true});
  observer.observe(dialog,{attributeFilter:['open'],childList:true,subtree:true});
  return update;
}
