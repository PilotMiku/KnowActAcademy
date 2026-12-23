let mathRequest;
function script(src) {
  return new Promise((resolve, reject) => {
    const node = document.createElement('script');
    node.src = src;
    node.onload = resolve;
    node.onerror = reject;
    document.head.append(node);
  });
}

export function loadMath() {
  return mathRequest ??= Promise.all([
    loadStylesheet('./vendor/katex/katex.min.css', document.querySelector('#base-styles')),
    script('./vendor/katex/katex.min.js').then(() => script('./vendor/katex/auto-render.min.js')),
  ]);
}

export function loadStylesheet(href, before) {
  return new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = resolve;
    link.onerror = () => {
      link.remove();
      reject(new Error(`样式加载失败：${href}`));
    };
    before.before(link);
  });
}

export async function fetchJSON(url, { timeout = 12000, gzip = false, ...options } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { cache: 'no-cache', ...options, signal: controller.signal });
    if (!response.ok) throw new Error(`资源加载失败（${response.status}）`);
    if (gzip) {
      const payload = await response.blob();
      // Some hosts already set Content-Encoding for precompressed assets.
      if (new Uint8Array(await payload.slice(0, 1).arrayBuffer())[0] === 31)
        return await new Response(payload.stream().pipeThrough(new DecompressionStream('gzip'))).json();
      return JSON.parse(await payload.text());
    }
    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('资源加载超时，请检查网络后重试');
    throw error;
  } finally { clearTimeout(timer); }
}
