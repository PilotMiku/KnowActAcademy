import { icon, attr, button } from './ui.mjs';

function favoriteLabels(selected, command) {
  if (command === 'knowledge-favorite')
    return selected ? { action:'取消收藏知识点', text:'已收藏' } : { action:'收藏知识点', text:'收藏' };
  return selected ? { action:'取消收藏', text:'已收藏' } : { action:'收藏题目', text:'收藏' };
}

export function favoriteButton(id, selected = false, control = 'icon-btn', command = 'toggle-favorite') {
  const { action, text } = favoriteLabels(selected, command);
  return button(`${icon('star', 19)}<span class="favorite-label">${text}</span>`, command,
    `data-id="${attr(id)}" aria-label="${action}" aria-pressed="${selected}" title="${action}"`,
    `${control} favorite-button${selected ? ' is-favorite' : ''}`);
}

// Keep the native button, keyboard focus and glass spring alive across the save.
export function updateFavoriteButton(target, selected, reduced) {
  const { action, text } = favoriteLabels(selected, target.dataset.action);
  target.title = action;
  target.setAttribute('aria-label', action);
  target.setAttribute('aria-pressed', String(selected));
  target.querySelector('.favorite-label').textContent = text;
  target.classList.toggle('is-favorite', selected);
  target.classList.remove('favorite-added');
  const mark = target.querySelector('svg');
  mark.querySelector('.favorite-check')?.remove();
  if (!selected || reduced) return;

  // Slide to Confirm's success mark, drawn only for a newly saved favorite.
  mark.insertAdjacentHTML('beforeend', `<g class="favorite-check">
    <circle cx="12" cy="12" r="18" stroke="none"/>
    <path d="M4.5 12.75 L10.5 18.75 L19.5 5.25" pathLength="1" fill="none" stroke="white" stroke-width="2.5"/>
  </g>`);
  const check = mark.lastElementChild;
  target.classList.add('favorite-added');
  Promise.allSettled(check.getAnimations().map(animation => animation.finished)).then(() => {
    if (!check.parentNode) return; // Already removed by a subsequent toggle.
    check.remove();
    target.classList.remove('favorite-added');
  });
}
