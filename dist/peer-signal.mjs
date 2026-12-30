import { digest } from './peer-codec.mjs';

// Fixed by the site, never taken from a scanned URL. The relay sees the two
// network addresses and two opaque envelopes, never the invitation itself.
export const pairingOrigin = 'https://ppng.io';
export const pairingLifetime = 300000;
const encoder = new TextEncoder();
const bad = () => new Error('配对信息无效，请在两端重新发起同步');
export class PairingUnavailable extends Error {
  constructor() { super('临时配对服务不可用，请使用离线互扫。'); }
}
const random = size => crypto.getRandomValues(new Uint8Array(size));
const base64url = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '');
const bytesOf = text => Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')), ch => ch.charCodeAt(0));

export function newInvite(at) {
  return readInvite('ZX2.' + at.toString(36) + '.' + base64url(random(32)));
}

export function readInvite(code) {
  const parts = /^ZX2\.([0-9a-z]{8,10})\.([A-Za-z0-9_-]{43})$/.exec(code);
  if (!parts) throw bad();
  const at = parseInt(parts[1],36);
  if (!Number.isSafeInteger(at) || Math.abs(Date.now() - at) > pairingLifetime)
    throw new Error('配对码已过期，请检查两端时间后重试');
  return {code, at, type:'invite'};
}

async function readBounded(response) {
  const reader = response.body.getReader();
  const bytes = new Uint8Array(4096);
  let length = 0;
  while (true) {
    const {done, value} = await reader.read();
    if (done) return new TextDecoder().decode(bytes.subarray(0,length));
    if (length + value.length > bytes.length) {
      await reader.cancel();
      throw bad();
    }
    bytes.set(value,length);
    length += value.length;
  }
}

// Each direction has its own one-use pipe. Only the existing WebRTC offer
// and answer pass through it. Progress still travels over the data channel.
export async function exchangeSignal(invite, direction, signal, outgoing) {
  signal.throwIfAborted();
  if (globalThis.navigator?.onLine === false) throw new PairingUnavailable();
  if (direction !== 'offer' && direction !== 'answer') throw bad();
  const {code} = readInvite(invite.code);
  const key = await crypto.subtle.importKey('raw', bytesOf(code.split('.')[2]), 'AES-GCM', false, ['encrypt','decrypt']);
  const path = 'knowact-v2-' + await digest(direction + ':' + code);
  const additionalData = encoder.encode(path);
  const request = new AbortController();
  const options = { credentials:'omit', referrerPolicy:'no-referrer', redirect:'error', cache:'no-store', signal:request.signal };
  if (outgoing) {
    if (outgoing.type !== direction || !outgoing.code.startsWith('ZX1.') || outgoing.code.length > 2100) throw bad();
    const iv = random(12);
    const encrypted = await crypto.subtle.encrypt({name:'AES-GCM', iv, additionalData}, key, encoder.encode(outgoing.code));
    options.method = 'POST';
    options.body = base64url(iv) + '.' + base64url(new Uint8Array(encrypted));
  }
  signal.throwIfAborted();
  const stop = () => request.abort();
  signal.addEventListener('abort', stop, {once:true});
  globalThis.addEventListener?.('offline', stop);
  const timeout = setTimeout(stop, 15000);
  let message;
  try {
    const response = await fetch(pairingOrigin + '/' + path, options);
    if (!response.ok || !response.body) throw new PairingUnavailable();
    // Piping streams status while the other person opens their camera.
    // Only this wait may last as long as the invitation itself.
    if (outgoing && direction === 'offer') clearTimeout(timeout);
    message = await readBounded(response);
  } catch {
    signal.throwIfAborted();
    throw new PairingUnavailable();
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', stop);
    globalThis.removeEventListener?.('offline', stop);
    stop();
  }
  if (outgoing) return;
  const match = /^([A-Za-z0-9_-]{16})\.([A-Za-z0-9_-]{24,3000})$/.exec(message);
  if (!match) throw bad();
  try {
    const plain = await crypto.subtle.decrypt({name:'AES-GCM', iv:bytesOf(match[1]), additionalData}, key, bytesOf(match[2]));
    return new TextDecoder('utf-8',{fatal:true}).decode(plain);
  } catch { throw bad(); }
}
