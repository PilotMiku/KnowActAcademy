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

export async function fetchJSON(url, { timeout = 12000, idleTimeout = 0, onProgress, gzip = false, ...options } = {}) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, timeout);
  let idle;
  function restartIdleTimer() {
    clearTimeout(idle);
    idle = setTimeout(abort, idleTimeout);
  }
  if (idleTimeout) restartIdleTimer();
  try {
    let response = await fetch(url, { cache: 'no-cache', ...options, signal: controller.signal });
    if (!response.ok) throw new Error(`资源加载失败（${response.status}）`);
    if ((idleTimeout || onProgress) && response.body && typeof TransformStream === 'function') {
      // Content-Length for an encoded response counts wire bytes, but fetch yields decoded bytes.
      const total = response.headers.has('content-encoding') ? 0 : Number(response.headers.get('content-length')) || 0;
      let loaded = 0;
      response = new Response(response.body.pipeThrough(new TransformStream({
        transform(chunk, output) {
          if (chunk.byteLength) {
            if (idleTimeout) restartIdleTimer();
            loaded += chunk.byteLength;
            onProgress?.({ loaded, total });
          }
          output.enqueue(chunk);
        },
      }), { signal: controller.signal }));
    }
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
  } finally {
    clearTimeout(timer);
    clearTimeout(idle);
  }
}

export async function fetchCatalog(catalog, onProgress) {
  if (!catalog) return fetchJSON('./data/bank.json', { timeout: 45000, onProgress });
  const url = './' + catalog.path;
  if (catalog.gzip && typeof DecompressionStream === 'function') {
    // Avoid starting over on a slow transfer while retaining a hard deadline.
    try { return await fetchJSON(url + '.gz', { gzip: true, idleTimeout: 12000, timeout: 60000, onProgress }); }
    catch { /* Older caches and hosts may only serve the JSON file. */ }
  }
  return fetchJSON(url, { timeout: 45000, onProgress });
}
