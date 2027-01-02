// The navigation elements are links. Only the lens is drawn to a canvas.
import { createTabBarMotion } from './vendor/liquid-glass/tab-bar-motion.mjs';
import { bindTabLens } from './vendor/liquid-glass/tab-lens.mjs';
import { mountTabsLens } from './vendor/liquid-glass/tabs-lens.mjs';

const segments = ['.local-nav','.course-tabs','.practice-view-switch','.reference-view-tabs','.cet-level','.cet-views','.ai-tabs','.backup-tabs','.quality-tabs'];

function decoration(tag) {
  const el = document.createElement(tag);
  el.setAttribute('aria-hidden','true');
  if (tag === 'canvas') el.className = 'glass-selection';
  else el.dataset.glassHighlight = '';
  return el;
}

// Most routes recreate their short tab lists. Use the old slot in the new
// layout as the starting point. The sidebar keeps its actual spring and drag.
function mountSegments(track, previous) {
  const canvas = decoration('canvas');
  const highlight = decoration('span');
  const vertical = track.matches('.local-nav');
  track.dataset.glassTabs = vertical ? 'vertical' : 'horizontal';
  track.append(canvas);
  const links = [...track.querySelectorAll('a')];
  const active = () => track.querySelector('a[aria-current]');
  (links[previous] ?? active())?.append(highlight);
  const lens = mountTabsLens(canvas,track.dataset.glassTabs);
  return {
    track,
    get index() { return links.indexOf(highlight.parentElement); },
    update() {
      const next = active();
      const slide = !!next && next !== highlight.parentElement;
      if (slide) next.append(highlight);
      else if (!next) highlight.remove();
      lens.sync(slide);
    },
    dispose() {
      lens.dispose?.();
      highlight.remove();
      canvas.remove();
      delete track.dataset.glassTabs;
    },
  };
}

export function createSelection(engine) {
  const lists = new Map();
  let track, motion, rest, view, tab;
  const highlight = decoration('span');
  const canvas = decoration('canvas');
  const ctx = canvas.getContext('2d');

  function unbind() {
    if (!track) return;
    delete track.dataset.glassMoving;
    highlight.remove();
    tab = null;
    track.style.scale = track.style.translate = '';
    canvas.remove();
    track = null;
  }
  function stop() {
    if (view) {
      view.visible = false;
      engine.remove(view);
    }
    unbind();
    view = motion = null;
  }
  function bind(next) {
    if (next !== track) {
      unbind();
      track = next;
      track.append(highlight,canvas);
    }
    if (!view) {
      view = {
        canvas,ctx,dirty:true,visible:true,parts:['face','tab'],
        step(dt,still) {
          if (still || !track.isConnected || track.offsetWidth !== rest.width) {
            stop();
            return false;
          }
          return tab.step(dt);
        },
        lens:() => tab?.lens(), lost:stop,
      };
      engine.add(view);
    }
    tab ??= bindTabLens(track,highlight,view,motion,stop,engine);
    view.dirty = true;
    engine.wake();
  }

  const local = event => ({ x:event.clientX-rest.left, y:event.clientY-rest.top });
  const selection = {
    press(node,rect,event) {
      if (!ctx || !node.hasAttribute('data-glass-ready')) return;
      const links = [...node.querySelectorAll('a')];
      const selected = links.findIndex(a => a.classList.contains('active'));
      if (selected < 0) return;
      if (track !== node) stop();
      const [dx=0,dy=0] = node.style.translate.split(' ').filter(Boolean).map(parseFloat);
      rest = {width:node.offsetWidth,left:rect.left+(rect.width-node.offsetWidth)/2-dx,
        top:rect.top+(rect.height-node.offsetHeight)/2-dy};
      const slot = (node.offsetWidth-16)/links.length;
      motion ??= createTabBarMotion({
        w:node.offsetWidth, h:node.offsetHeight,
        slots:links.map((a,i) => ({ x:8+slot*(i+.5), w:slot+8 })),
      },selected);
      if (!motion.press(local(event))) { stop(); return; }
      bind(node);
      return selection;
    },
    move(event) { motion?.move(local(event)); },
    release(choose) { motion?.release(choose); },
    invalidate() { tab?.invalidate(); },
    selectTab(next) {
      if (motion && next?.offsetWidth) {
        tab?.invalidate();
        bind(next);
        motion.select([...next.querySelectorAll('a')].findIndex(a => a.classList.contains('active')));
      } else stop();
    },
    updateSegment(selector,root) {
      if (!ctx) return;
      const next = root?.querySelector(selector);
      const current = lists.get(selector);
      if (current?.track !== next) {
        const previous = current?.index;
        current?.dispose();
        lists.delete(selector);
        if (next) lists.set(selector,mountSegments(next,previous));
      }
      lists.get(selector)?.update();
    },
    update(root) {
      for (const selector of segments) selection.updateSegment(selector,root);
      selection.selectTab(root?.querySelector('.local-tabs'));
    },
  };
  return selection;
}
