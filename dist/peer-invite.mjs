// Keep connection parameters in the URL fragment. Strip them before the router,
// history helpers or study views see the address. Never follow a scanned URL.
const marker = '#/data?pair=';

export function inviteText(code, page) {
  const base = new URL('./', page);
  if (base.protocol !== 'https:' || ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)) return code;
  const link = base.href + marker + encodeURIComponent(code);
  return link.length <= 2100 ? link : code;
}

export function scanText(text, page) {
  if (!text.startsWith('https://')) return text;
  const link = new URL(text);
  if (link.origin !== page.origin || link.pathname !== new URL('./', page).pathname ||
      !link.hash.startsWith(marker) || link.search || link.username || link.password)
    throw new Error('请在两台设备上打开同一个知行学习网站');
  return new URLSearchParams(link.hash.slice(7)).get('pair') || '';
}

export function takeInvite() {
  if (!location.hash.startsWith(marker)) return null;
  const hash = location.hash;
  history.replaceState(history.state, '', '#/data');
  if (hash.length > 2400) return '';
  return new URLSearchParams(hash.slice(7)).get('pair') || '';
}
