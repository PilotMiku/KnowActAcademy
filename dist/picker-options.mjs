import { icon } from './ui.mjs';

const optionHeight = 40, headingHeight = 29;

// Keep the native options as the source of truth. Only read a label when it
// enters the popup or when the user explicitly searches the entire list.
export function pickerOptions(select, list) {
  const rows = [], choices = [], mounted = new Set();
  const spacer = document.createElement('div');
  spacer.setAttribute('aria-hidden','true');
  list.classList.add('glass-picker-options');
  list.append(spacer);
  let query, count, height, start, end;

  function layout() {
    height = 0;
    for (const row of rows) {
      row.top = height;
      height += row.height;
    }
    spacer.style.height = height+'px';
    for (const row of mounted) row.node.style.top = row.top+'px';
  }

  function filter(text = '') {
    query = text.trim().toLocaleLowerCase();
    for (const row of mounted) row.node.remove();
    mounted.clear();
    rows.length = choices.length = count = 0;
    let previous;
    for (let index = 0; index < select.options.length; index++) {
      const option = select.options[index];
      const group = option.parentElement.tagName === 'OPTGROUP' ? option.parentElement : null;
      if (option.hidden || group?.hidden) continue;
      if (query && !option.label.toLocaleLowerCase().includes(query) &&
          !group?.label.toLocaleLowerCase().includes(query)) continue;
      if (group && previous !== group) rows.push({group,height:headingHeight});
      previous = group;
      const disabled = option.disabled || group?.disabled;
      const row = {option,index,disabled,position:++count,height:optionHeight};
      rows.push(row);
      if (!disabled) choices.push(row);
    }
    layout();
    list.scrollTop = 0;
    return count;
  }

  function createRow(row, order) {
    const node = document.createElement(row.option ? 'button' : 'div');
    node.style.setProperty('--glass-i',order);
    node.style.top = row.top+'px';
    if (!row.option) {
      node.className = 'glass-picker-heading';
      node.dataset.glassItem = '';
      node.textContent = row.group.label;
      return node;
    }
    node.id = list.id+'-'+row.index;
    node.type = 'button';
    node.tabIndex = -1;
    node.dataset.optionIndex = row.index;
    node.setAttribute('role','option');
    node.setAttribute('aria-selected',String(row.option.selected));
    node.setAttribute('aria-posinset',row.position);
    node.setAttribute('aria-setsize',count);
    if (row.disabled) {
      node.disabled = true;
      node.dataset.disabled = '';
    }
    const label = document.createElement('span'), text = row.option.label;
    const match = query ? text.toLocaleLowerCase().indexOf(query) : -1;
    if (match >= 0) {
      const strong = document.createElement('strong');
      strong.textContent = text.slice(match,match+query.length);
      label.append(text.slice(0,match),strong,text.slice(match+query.length));
    } else label.textContent = text;
    node.append(label);
    if (row.option.selected) node.insertAdjacentHTML('beforeend',icon('check',16));
    return node;
  }

  function firstAt(y) {
    let left = 0, right = rows.length;
    while (left < right) {
      const mid = (left+right) >>> 1;
      if (rows[mid].top + rows[mid].height <= y) left = mid+1;
      else right = mid;
    }
    return left;
  }

  function render(event) {
    const top = list.scrollTop, bottom = top+list.clientHeight;
    const first = firstAt(top-2*optionHeight), last = firstAt(bottom+3*optionHeight);
    if (event?.type === 'scroll' && first === start && last === end) return;
    start = first;
    end = last;
    const visible = rows.slice(start,end+1);
    const anchor = rows[firstAt(top)];
    const offset = anchor && top-anchor.top;
    const atEnd = top > 0 && bottom >= height-1;
    // Keep a focused option and the combobox's active descendant valid even
    // when the user scrolls past them without moving the keyboard selection.
    for (const row of mounted) {
      if (visible.includes(row)) continue;
      if (row.node.matches(':focus,[data-highlighted]')) {
        visible.push(row);
        continue;
      }
      row.node.remove();
      row.node = null;
      mounted.delete(row);
    }
    visible.sort((a,b)=>a.top-b.top);
    let before = spacer.nextSibling;
    for (const [i,row] of visible.entries()) {
      if (!row.node) {
        row.node = createRow(row,i+1);
        mounted.add(row);
        list.insertBefore(row.node,before);
      }
      before = row.node.nextSibling;
    }
    // Narrow screens wrap long titles. Measure only the mounted rows and keep
    // the first visible line still when an estimate above it changes.
    let changed = false;
    for (const row of mounted) {
      const measured = row.node.offsetHeight;
      if (measured && measured !== row.height) {
        row.height = measured;
        changed = true;
      }
    }
    if (changed) {
      layout();
      if (atEnd) list.scrollTop = height;
      else if (anchor && top !== anchor.top+offset) list.scrollTop = anchor.top+offset;
    }
  }

  function reveal(row) {
    const align = () => {
      if (row.top < list.scrollTop) list.scrollTop = row.top;
      else if (row.top+row.height > list.scrollTop+list.clientHeight) {
        list.scrollTop = Math.max(row.top,row.top+row.height-list.clientHeight);
      }
    };
    align();
    render();
    align();
    return row.node;
  }

  filter();
  return { choices, filter, render, reveal };
}
