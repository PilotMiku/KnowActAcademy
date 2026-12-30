// GlassPopup owns the two canvases and the spring between them. Native fields
// retain their values, labels, validation, form submission and change events.
import { esc, icon } from './ui.mjs';

const actions = [
  ['shortcut-help','grid','快捷键说明'],
  ['open-guide','book','学习指南'],
  ['restore-display','refresh','恢复默认显示'],
];
let serial = 0;
let activePopup;
const dropdowns = '.practice-question-more,.cet-set-switch,.cet-alternate';
export const pickerSelector = 'select:not([multiple]):not([size]),.display-settings,.nav-submenu,' + dropdowns;

function letters(text) {
  return [...text].map((c,i) => '<span data-glass-char style="--glass-c:'+i+'">'+esc(c)+'</span>').join('');
}

export function mountPicker(node) {
  const select = node.matches('select') ? node : null;
  const details = node.matches(dropdowns) ? node : null;
  const branch = node.matches('.nav-submenu') ? node.parentElement : null;
  const dialog = node.closest('dialog');
  const id = node.id || 'picker-' + ++serial;
  let host, control;
  if (branch) {
    host = control = node;
    host.id = id+'-button';
  } else if (details) {
    control = details.querySelector('summary');
    host = details.matches('.cet-set-switch') ? control.querySelector('span') : control;
    const label = host.textContent.trim();
    host.innerHTML = '<span>'+letters(label)+'</span>'+icon('chevron',15);
    host.classList.add('glass-trigger','glass-menu-trigger');
    control.id ||= id+'-button';
  } else if (!select) {
    control = host = document.createElement('button');
    host.type = 'button';
    host.className = 'glass-trigger';
    host.id = 'display-actions';
    host.innerHTML = '<span>'+icon('menu',16)+letters('更多操作')+'</span>';
    dialog.querySelector('.dialog-actions').prepend(host);
  } else if (select.closest('.display-settings')) {
    const label = select.labels[0];
    const wrap = document.createElement('div');
    wrap.className = 'glass-select';
    const value = document.createElement('span');
    control = host = document.createElement('button');
    host.type = 'button';
    host.className = 'glass-trigger';
    host.id = id+'-button';
    host.setAttribute('role','combobox');
    label.id = id+'-label';
    label.htmlFor = host.id;
    host.setAttribute('aria-labelledby',label.id);
    value.textContent = select.selectedOptions[0]?.label;
    host.append(value);
    host.insertAdjacentHTML('beforeend',icon('chevron',16));
    select.replaceWith(wrap);
    wrap.append(select,host);
    select.tabIndex = -1;
    select.setAttribute('aria-hidden','true');
    select.addEventListener('change',() => {
      value.textContent = select.selectedOptions[0]?.label;
      if (morph) value.animate?.([{opacity:.4,transform:'translateY(3px)'},{opacity:1,transform:'none'}],
        {duration:240,easing:'ease-out'});
    });
  } else {
    // Keep the select itself as the visible value, including updates made by
    // the GPA calculator, exam templates and the two listening answer sheets.
    const focused = document.activeElement === select;
    control = select;
    host = document.createElement('span');
    host.className = 'glass-trigger glass-select-field';
    host.id = id+'-button';
    select.replaceWith(host);
    host.append(select);
    host.insertAdjacentHTML('beforeend',icon('chevron',16));
    if (focused) select.focus({preventScroll:true});
    host.addEventListener('mousedown',e=>{
      if (e.button !== 0 || select.matches(':disabled')) return;
      e.preventDefault();
      select.focus({preventScroll:true});
    });
  }
  if (select) host.classList.add('glass-picker');
  // Adjacent controls shouldn't feed their changing reflections to each other.
  host.dataset.glassSkip = host.dataset.glassHost = '';
  control.setAttribute('aria-expanded','false');
  control.setAttribute('aria-haspopup', select ? 'listbox' : 'menu');
  // An inline select keeps its native value on an opaque field. Only its
  // open menu needs a glass anchor, even on a sheet with dozens of answers.
  const inline = control === select;
  let morph, unmount, anchor, open, enabled;
  function releaseTrigger() {
    unmount?.();
    anchor?.remove();
    unmount = anchor = morph = null;
  }
  function mountTrigger(kit) {
    anchor = document.createElement('canvas');
    anchor.className = 'glass-control-canvas';
    anchor.setAttribute('aria-hidden','true');
    host.prepend(anchor);
    // Tiny answer cells need a list wider than the letter in the control.
    const opening = branch ? 'grow' : select ? 'stretch' : 'morph';
    morph = kit.createMorph(false,opening,dialog ? 'bottom' : 'top',dialog || document.body);
    morph.setSurface('hybrid');
    unmount = morph.setTrigger(anchor);
  }
  function setEffects(kit) {
    if (enabled === kit) return;
    enabled = kit;
    if (morph || !kit) open?.destroy();
    releaseTrigger();
    if (kit && !inline) mountTrigger(kit);
  }

  function expand(last=false, focusSearch=true) {
    if (control.matches(':disabled') || (select && !select.options.length)) return;
    activePopup?.destroy();
    const panel = document.createElement('div');
    panel.dataset.glassPopup = panel.dataset.glassSkip = panel.dataset.open = '';
    panel.className = 'glass-popup';
    panel.innerHTML = '<canvas class="glass-control-canvas" aria-hidden="true"></canvas><span data-glass-hold></span><span data-glass-card-shadow></span>';
    const list = document.createElement('div');
    list.id = id+'-list';
    list.setAttribute('role',select ? 'listbox' : 'menu');
    const caption = control.getAttribute('aria-label') || select?.labels[0]?.innerText.trim();
    if (caption) list.setAttribute('aria-label',caption);
    else list.setAttribute('aria-labelledby',control.getAttribute('aria-labelledby') || control.id);
    let search, empty, content = panel;
    if (select?.options.length > 10) {
      // The query and scrolling results ride the same glass surface.
      content = document.createElement('div');
      content.dataset.glassList = '';
      panel.append(content);
      const row = document.createElement('div');
      row.className = 'glass-picker-search';
      row.dataset.glassItem = '';
      row.style.setProperty('--glass-i',0);
      row.innerHTML = icon('search',16)+'<input type="text" autocomplete="off" spellcheck="false" placeholder="搜索选项" aria-label="搜索选项">';
      search = row.lastElementChild;
      search.setAttribute('role','combobox');
      search.setAttribute('aria-expanded','true');
      search.setAttribute('aria-controls',list.id);
      search.setAttribute('aria-autocomplete','list');
      content.append(row);
      empty = document.createElement('div');
      empty.className = 'glass-picker-empty';
      empty.setAttribute('role','status');
    }
    content.append(list);
    if (empty) content.append(empty);
    const items = [];
    const groups = new Map();
    if (branch) {
      // Keep a single set of real links, including the current page and badges.
      panel.classList.add('glass-nav-popup');
      for (const link of branch.querySelectorAll(':scope > a')) {
        link.setAttribute('role','menuitem');
        list.append(link);
        items.push(link);
      }
    } else if (details) {
      details.open = true;
      panel.classList.add('glass-actions-popup');
      for (const child of [...details.children]) if (child !== control) list.append(child);
      items.push(...list.querySelectorAll('a[href],button'));
      const symbols = {'question-feedback':'info','question-annotation':'exam','shortcut-help':'grid'};
      for (const item of items) {
        item.setAttribute('role','menuitem');
        if (details.matches('.practice-question-more') && !item.querySelector('svg')) {
          item.insertAdjacentHTML('afterbegin',icon(symbols[item.dataset.action] || 'book',16));
        }
      }
    } else if (!select) {
      for (const [action,symbol,text] of actions) {
        if (action === 'restore-display') list.insertAdjacentHTML('beforeend','<div role="separator"></div>');
        const item = document.createElement('button');
        item.type = 'button';
        item.dataset.action = action;
        item.setAttribute('role','menuitem');
        item.innerHTML = icon(symbol,16)+text;
        list.append(item);
        items.push(item);
      }
    } else {
      panel.classList.add('glass-picker');
      for (const option of select.options) {
        const item = document.createElement('button');
        item.type = 'button';
        item.setAttribute('role','option');
        item.setAttribute('aria-selected',String(option.selected));
        const group = option.closest('optgroup');
        if (group && !groups.has(group)) {
          const heading = document.createElement('div');
          heading.textContent = group.label;
          heading.className = 'glass-picker-heading';
          heading.dataset.glassItem = '';
          heading.style.setProperty('--glass-i',items.length + Number(!!search));
          groups.set(group,heading);
          list.append(heading);
        }
        if (option.disabled || group?.disabled) {
          item.disabled = true;
          item.dataset.disabled = '';
        }
        item.hidden = option.hidden || !!group?.hidden;
        const text = document.createElement('span');
        text.textContent = option.label;
        item.append(text);
        if (option.selected) item.insertAdjacentHTML('beforeend',icon('check',16));
        list.append(item);
        items.push(item);
      }
    }
    items.forEach((item,i)=>{
      item.tabIndex = -1;
      item.id ||= list.id+'-'+i;
      item.style.setProperty('--glass-i',i+Number(!!search));
    });
    control.setAttribute('aria-controls',list.id);
    control.setAttribute('aria-expanded','true');
    if (panel.showPopover) panel.popover = 'manual';
    (branch || details || dialog || document.body).append(panel);
    panel.showPopover?.();
    const hold = panel.querySelector('[data-glass-hold]');
    let current, closing = false, timeout, detached = false;
    const events = new AbortController();
    const listen = (el,type,fn,capture=false) => el?.addEventListener(type,fn,{capture,signal:events.signal});
    function place() {
      const a = host.getBoundingClientRect();
      const viewport = window.visualViewport;
      const minX = (viewport?.offsetLeft || 0)+8, minY = (viewport?.offsetTop || 0)+8;
      const maxX = minX + (viewport?.width || innerWidth)-16;
      const maxY = minY + (viewport?.height || innerHeight)-16;
      const w = Math.min(maxX-minX,select ? Math.max(a.width,search ? 248 : 124) : branch ? 232 : details ? 306 : 188);
      panel.style.width = w+'px';
      const gap = branch ? 8 : 12;
      const below = maxY-a.bottom-gap, above = a.top-minY-gap;
      const extra = (search ? search.parentElement.offsetHeight : 0) + 12;
      const anchored = select || branch;
      const up = anchored ? below < Math.min(288,list.scrollHeight)+extra && above > below : !!dialog;
      const room = !anchored ? maxY-minY : up ? above : below;
      list.style.maxHeight = Math.min(288,Math.max(40,room-extra))+'px';
      const h = panel.offsetHeight;
      const x = Math.max(minX,Math.min(maxX-w,a.left+(a.width-w)/2));
      const y = Math.max(minY,Math.min(maxY-h,!anchored ? a.top+(a.height-h)/2 : up ? a.top-h-gap : a.bottom+gap));
      panel.dataset.side = up ? 'top' : 'bottom';
      const offset = panel.offsetParent?.getBoundingClientRect();
      panel.style.left = (x-(offset?.left || 0))+'px';
      panel.style.top = (y-(offset?.top || 0))+'px';
    }
    place();
    // A newly mounted anchor registers synchronously, before the first
    // canvas paint. If the engine is unavailable, use the CSS popup.
    if (inline && enabled) mountTrigger(enabled);
    const ready = morph && host.hasAttribute(inline ? 'data-glass-anchor' : 'data-glass-ready');
    if (!ready) panel.dataset.glassOff = '';
    const dispose = ready ? morph.setPanel(panel.firstElementChild,hold,hold.nextElementSibling) : null;
    const available = () => items.filter(item=>!item.hidden && !item.disabled);
    function highlight(item,focus=true) {
      current?.removeAttribute('data-highlighted');
      current = item;
      if (!current) { search?.removeAttribute('aria-activedescendant'); return; }
      current.dataset.highlighted = '';
      search?.setAttribute('aria-activedescendant',current.id);
      if (!focus) return;
      if (!search || document.activeElement !== search) current.focus({preventScroll:true});
      const top = current.getBoundingClientRect().top-list.getBoundingClientRect().top;
      if (top < 0) list.scrollTop += top;
      else if (top+current.offsetHeight > list.clientHeight) list.scrollTop += top+current.offsetHeight-list.clientHeight;
    }
    function destroy() {
      if (detached) return;
      detached = true;
      events.abort();
      clearTimeout(timeout);
      dispose?.();
      if (inline) releaseTrigger();
      if (details) {
        details.open = false;
        details.append(...list.children);
      }
      if (branch) {
        for (const link of items) {
          link.removeAttribute('role');
          link.removeAttribute('data-highlighted');
          link.tabIndex = link.hasAttribute('aria-current') ? 0 : -1;
          branch.append(link);
        }
      }
      panel.remove();
      control.setAttribute('aria-expanded','false');
      control.removeAttribute('aria-controls');
      if (activePopup === open) activePopup = null;
      open = null;
    }
    function close(focus=false) {
      if (closing) return;
      closing = true;
      events.abort();
      control.setAttribute('aria-expanded','false');
      control.removeAttribute('aria-controls');
      if (focus) control.focus({preventScroll:true});
      if (!ready || panel.hasAttribute('data-glass-off')) return destroy();
      panel.inert = true;
      panel.dataset.endingStyle = '';
      delete panel.dataset.open;
      hold.addEventListener('animationend',destroy,{once:true});
      timeout = setTimeout(destroy,1100);
    }
    listen(list,'pointermove',e=>{
      const row = e.target.closest('[role=menuitem],[role=option]');
      if (row && row !== current && !row.disabled && e.pointerType === 'mouse') highlight(row,false);
    });
    listen(list,'click',e=>{
      const row = e.target.closest('[role=menuitem],[role=option]');
      if (!row || row.disabled) return;
      close(true);
      if (!select || select.matches(':disabled')) return;
      const index = items.indexOf(row);
      if (select.selectedIndex === index) return;
      select.selectedIndex = index;
      select.dispatchEvent(new Event('input',{bubbles:true}));
      select.dispatchEvent(new Event('change',{bubbles:true}));
    });
    listen(search,'input',()=>{
      const query = search.value.trim().toLocaleLowerCase();
      const visible = new Set();
      items.forEach((item,i)=>{
        const option = select.options[i], group = option.closest('optgroup');
        const text = option.label.toLocaleLowerCase();
        const match = text.indexOf(query);
        item.hidden = option.hidden || !!group?.hidden || (match < 0 && !group?.label.toLocaleLowerCase().includes(query));
        if (item.hidden) return;
        visible.add(group);
        const label = item.firstElementChild;
        label.textContent = option.label;
        if (query && match >= 0) {
          const end = match+query.length;
          const strong = document.createElement('strong');
          strong.textContent = option.label.slice(match,end);
          label.replaceChildren(option.label.slice(0,match),strong,option.label.slice(end));
        }
      });
      for (const [group,heading] of groups) heading.hidden = !visible.has(group);
      empty.textContent = !visible.size ? '没有匹配的选项' : '';
      list.scrollTop = 0;
      place();
      highlight(available()[0]);
      morph?.refresh();
    });
    listen(document,'pointerdown',e=>{
      if (!panel.contains(e.target) && !host.contains(e.target) && !control.contains(e.target)) close();
    },true);
    listen(dialog,'cancel',e=>{e.preventDefault();close(true)});
    if (branch) {
      listen(matchMedia('(max-width:600px)'),'change',destroy);
      listen(document,'focusin',e=>{
        if (!panel.contains(e.target) && e.target !== control) close();
      });
    }
    listen(window,'resize',place);
    listen(window.visualViewport,'resize',place);
    listen(window.visualViewport,'scroll',place);
    listen(document,'scroll',e=>{
      if (panel.contains(e.target)) return;
      const rect = host.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) close();
      else place();
    },true);
    let typed = '', at = 0;
    listen(panel,'keydown',e=>{
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Tab') { close(true); return; }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); return; }
      if (e.key === 'Enter' || (e.key === ' ' && !search)) {
        e.preventDefault();
        current?.click();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const choices = available();
      const n = choices.indexOf(current);
      const next = {ArrowUp:n-1,ArrowDown:n+1,Home:0,End:choices.length-1}[e.key];
      if (next !== undefined && choices.length) {
        e.preventDefault();
        highlight(choices[(next+choices.length)%choices.length]);
      } else if (!search && e.key.length === 1) {
        const now = performance.now();
        typed = (now-at > 650 ? '' : typed) + e.key.toLocaleLowerCase();
        at = now;
        const found = choices.find(item=>item.textContent.trim().toLocaleLowerCase().startsWith(typed));
        if (found) highlight(found);
      }
    });
    activePopup = open = {close,destroy};
    const choices = available();
    const chosen = select && items[select.selectedIndex];
    if (search && focusSearch) search.focus({preventScroll:true});
    else if (!choices.length) { list.tabIndex = -1; list.focus({preventScroll:true}); }
    highlight(last ? choices.at(-1) : choices.includes(chosen) ? chosen : choices[0]);
  }
  const trigger = details ? control : host;
  trigger.addEventListener('click',e=>{
    e.preventDefault();
    if (control.getAttribute('aria-expanded') === 'true') open.close(true);
    else {
      // Let a tap browse the list without raising the on-screen keyboard.
      // WebKit can dispatch a compatibility click without a pointer type.
      const tap = e.pointerType === 'touch' || (e.detail > 0 &&
        (e.sourceCapabilities?.firesTouchEvents || matchMedia('(pointer:coarse), (max-width:600px)').matches));
      expand(false,!tap);
    }
  });
  trigger.addEventListener('keydown',e=>{
    if (e.isComposing || !['ArrowUp','ArrowDown','Enter',' ','F4'].includes(e.key)) return;
    e.preventDefault();
    if (!e.repeat) expand(!select && e.key==='ArrowUp');
  });
  return {setEffects,refresh(){morph?.refresh()},dispose(){open?.destroy();releaseTrigger()}};
}
