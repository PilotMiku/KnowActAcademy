import { normalizeBank, getBankIndex } from './core.mjs';
import { fetchJSON } from './resources.mjs';
import { cacheLimits, loadNativeFigure, nativeFigureID, nativeFigureChunk } from './assets.mjs';

const caches = new WeakMap(), fullLoads = new WeakMap();
const prefetches = new WeakMap();
function cacheFor(bank) {
  if (!caches.has(bank)) caches.set(bank, { chunks: new Map(), questions: new Map() });
  return caches.get(bank);
}
export function loadedQuestion(bank, id) {
  return bank.contentCatalog ? cacheFor(bank).questions.get(id) : getBankIndex(bank).questions.get(id);
}
export async function loadQuestionContent(bank, ids, request = fetchJSON, { signal, keepIds = [] } = {}) {
  if (!bank.contentCatalog) return;
  const cache = cacheFor(bank), index = getBankIndex(bank).questions;
  const chunks = new Set(ids.filter(id => !cache.questions.has(id)).map(id => {
    const chunk = index.get(id)?.contentChunk;
    if (!/^[a-f0-9]{16}$/.test(chunk ?? '')) throw new Error('题目内容索引无效');
    return chunk;
  }));
  const loaded = new Map(await Promise.all([...chunks].map(async chunk => {
    if (!cache.chunks.has(chunk)) {
      const pending = (async () => {
        const data = await request(`./question-content/${chunk}.json`, { cache: 'force-cache' });
        if (data.format !== 'zhixing.question-chunk.v1' || data.revision !== bank.revision || !Array.isArray(data.questions))
          throw new Error('题目内容版本不一致，请刷新后重试');
        const full = normalizeBank({ ...bank, contentCatalog: undefined, questionAliases: undefined, questions: data.questions });
        for (const q of full.questions) {
          const entry = index.get(q.id);
          if (!entry || entry.contentChunk !== chunk || q.subjectId !== entry.subjectId || q.chapterId !== entry.chapterId ||
              q.type !== entry.type || JSON.stringify(q.answer) !== JSON.stringify(entry.answer))
            throw new Error('题目内容与目录不匹配');
        }
        return new Map(full.questions.map(q => [q.id, q]));
      })();
      cache.chunks.set(chunk, pending);
      pending.catch(() => { if (cache.chunks.get(chunk) === pending) cache.chunks.delete(chunk); });
      if (cache.chunks.size > cacheLimits.chunks) cache.chunks.delete(cache.chunks.keys().next().value);
    }
    return [chunk, await cache.chunks.get(chunk)];
  })));
  if (signal?.aborted) throw new DOMException('题目加载已取消', 'AbortError');
  for (const id of ids) if (!cache.questions.has(id)) {
    const q = loaded.get(index.get(id)?.contentChunk)?.get(id);
    if (!q) throw new Error('题目正文不完整，请重试');
    cache.questions.set(id, q);
  }
  if (cache.questions.size <= cacheLimits.questions) return;
  const wanted = new Set([...ids, ...keepIds]);
  for (const id of cache.questions.keys()) {
    if (cache.questions.size <= cacheLimits.questions) break;
    if (!wanted.has(id)) cache.questions.delete(id);
  }
}

// Speculation never changes the displayed question or writes learning progress.
export function prefetchNextQuestions(bank, session, request = fetchJSON, connection = globalThis.navigator?.connection, loadFigure = loadNativeFigure) {
  const previous = prefetches.get(bank);
  const ids = session?.questionIds.slice(session.index + 1, session.index + 3) ?? [];
  const current = session?.questionIds[session.index];
  if (!bank.contentCatalog || !ids.length || connection?.saveData || ['slow-2g','2g'].includes(connection?.effectiveType)) {
    previous?.controller.abort();
    prefetches.delete(bank);
    return Promise.resolve();
  }
  const key = JSON.stringify([current, ids]);
  if (previous?.key === key) return previous.promise;
  previous?.controller.abort();
  const controller = new AbortController();
  const keepIds = [current, ...ids];
  const figures = new Set();
  let figureFailed = false;
  const promise = Promise.allSettled(ids.map(async id => {
    await loadQuestionContent(bank, [id], request, { signal: controller.signal, keepIds });
    const question = loadedQuestion(bank, id);
    if (!question) return;
    for (const html of [question.stem, ...question.options.map(option => option.text)]) {
      for (const [source] of html.matchAll(/\/api\/question-figure\/(?:[a-f0-9]{16}\/)?[a-f0-9]{24}/g)) {
        if (controller.signal.aborted) return;
        if (figures.has(source)) continue;
        figures.add(source);
        try {
          await loadFigure(nativeFigureID(source), undefined, undefined, nativeFigureChunk(source));
        } catch {
          figureFailed = true;
        }
      }
    }
  })).then(results => {
    if ((figureFailed || results.some(result => result.status === 'rejected')) && prefetches.get(bank)?.controller === controller) {
      prefetches.delete(bank);
    }
  });
  prefetches.set(bank, { key, controller, promise });
  return promise;
}

// Full exports preserve every original field; catalog placeholders are never exported.
export async function materializeBank(bank, request = fetchJSON) {
  if (!bank.contentCatalog) return bank;
  if (!fullLoads.has(bank)) fullLoads.set(bank, (async () => {
    const raw = await request('./data/bank.json', { timeout: 45000 });
    if (raw.revision !== bank.revision || raw.questions?.length !== bank.questions.length)
      throw new Error('完整题库版本已变化，请刷新网站后重新导出');
    const full = normalizeBank(raw), index = getBankIndex(full).questions;
    if (bank.questions.some(q => !index.has(q.id))) throw new Error('完整题库与目录不匹配');
    full.managedBundle = bank.managedBundle;
    full.importedAt = bank.importedAt;
    return full;
  })());
  try { return await fullLoads.get(bank); } finally { fullLoads.delete(bank); }
}
