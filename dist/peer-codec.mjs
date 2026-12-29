import { MAX_BACKUP_BYTES } from './backup-codec.mjs';

export async function digest(text) {
  const data = new TextEncoder().encode(text);
  const bytes = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}

// Bound both input and streamed output, including decompression of untrusted data.
async function transform(bytes, compress, limit) {
  const oversized = () => new Error(limit === MAX_BACKUP_BYTES ? '同步数据超过 50 MiB，请先整理备份' : '配对信息过长，请检查网络后重试');
  if (!bytes.length || bytes.length > limit) throw oversized();
  const stream = compress ? new CompressionStream('gzip') : new DecompressionStream('gzip');
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
  const parts = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) { await reader.cancel(); throw oversized(); }
    parts.push(value);
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}

export function encode(value, limit = MAX_BACKUP_BYTES) {
  return transform(new TextEncoder().encode(JSON.stringify(value)), true, limit);
}

export async function decode(bytes, limit = MAX_BACKUP_BYTES) {
  const raw = await transform(bytes, false, limit);
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(raw));
}
