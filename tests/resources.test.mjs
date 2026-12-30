import test from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import { gzipSync } from 'node:zlib';
import { fetchCatalog, fetchJSON } from '../dist/resources.mjs';

const catalog = { path: 'data/question-catalog-0123456789abcdef.json', gzip: true };
const url = './' + catalog.path;
const json = '{"revision":"slow"}';
const bytes = gzipSync(json);

function streamCatalog(t) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let stream;
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (path, options) => {
    requests.push({ path, ...options });
    if (path === url) return Response.json({ revision: 'fallback' });
    return new Response(new ReadableStream({ start(controller) { stream = controller; } }), {
      headers: { 'Content-Length': String(bytes.length) },
    });
  });
  const progress = [];
  const pending = fetchCatalog(catalog, update => progress.push(update));
  return { stream, requests, pending, progress };
}

test('a progressing catalog can outlast 12s without a second download', async t => {
  const { stream, requests, pending, progress } = streamCatalog(t);
  for (let i = 0; i < 3; i++) {
    t.mock.timers.tick(9000);
    stream.enqueue(bytes.subarray(i * 16, (i + 1) * 16));
    await setImmediate();
  }
  stream.close();
  assert.deepEqual(await pending, JSON.parse(json));
  assert.deepEqual(progress, [16, 32, bytes.length].map(loaded => ({ loaded, total: bytes.length })));
  assert.deepEqual(requests.map(r => r.path), [url + '.gz']);
  assert.equal(requests[0].cache, 'no-cache');
  t.mock.timers.tick(60000);
  assert.equal(requests[0].signal.aborted, false);
});

test('a stalled transfer aborts after 12s without new bytes and retries the JSON catalog', async t => {
  const { stream, requests, pending } = streamCatalog(t);
  stream.enqueue(bytes.subarray(0, 8));
  await setImmediate();
  t.mock.timers.tick(11999);
  assert.equal(requests[0].signal.aborted, false);
  t.mock.timers.tick(1);
  assert.equal(requests[0].signal.aborted, true);
  assert.deepEqual(await pending, { revision: 'fallback' });
  assert.deepEqual(requests.map(r => r.path), [url + '.gz', url]);
});

test('even a trickling compressed response has a 60s deadline', async t => {
  const { stream, requests, pending } = streamCatalog(t);
  for (let i = 0; i < 5; i++) {
    t.mock.timers.tick(10000);
    stream.enqueue(bytes.subarray(i, i + 1));
    await setImmediate();
    assert.equal(requests[0].signal.aborted, false);
  }
  t.mock.timers.tick(10000);
  assert.equal(requests[0].signal.aborted, true);
  assert.deepEqual(await pending, { revision: 'fallback' });
});

test('hosts that decode gzip do not need another download or report a compressed total', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => new Response(json, {
    headers: { 'Content-Encoding': 'gzip', 'Content-Length': String(bytes.length) },
  }));
  const progress = [];
  assert.deepEqual(await fetchCatalog(catalog, update => progress.push(update)), JSON.parse(json));
  assert.deepEqual(progress.at(-1), { loaded: Buffer.byteLength(json), total: 0 });
  assert.equal(request.mock.callCount(), 1);
});

test('unavailable compressed and plain catalogs surface the error and leave the next retry usable', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchCatalog(catalog), /404/);
  request.mock.mockImplementation(async () => new Response(bytes));
  assert.deepEqual(await fetchCatalog(catalog), JSON.parse(json));
  assert.equal(request.mock.callCount(), 3);
});

test('ordinary JSON requests preserve their original timeout and cache settings', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.mock.method(globalThis, 'fetch', (_, { cache, signal }) => {
    assert.equal(cache, 'no-store');
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
  });
  const pending = fetchJSON('./data/manifest.json', { timeout: 3000, cache: 'no-store' });
  t.mock.timers.tick(3000);
  await assert.rejects(pending, /资源加载超时/);
});
