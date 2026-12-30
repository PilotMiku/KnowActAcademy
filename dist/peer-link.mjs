import { encode, decode, digest } from './peer-codec.mjs';
import { MAX_BACKUP_BYTES } from './backup-codec.mjs';
import { negotiate, receiveProgress } from './peer-progress.mjs';
import { newInvite, readInvite, exchangeSignal, PairingUnavailable, pairingLifetime as lifetime } from './peer-signal.mjs';

const invalid = () => new Error('收到的同步信息无效，请在两端重新发起同步');
const interrupted = '连接中断。请连接同一 Wi-Fi，允许访问本地网络，或改用文件合并。';
const chunkSize = 12 * 1024;
const prefix = 'ZX1.';
const limit = 16000;

// Compress repeated WebRTC boilerplate before gzip. Preserve unknown extensions
// verbatim so that the session description is identical when unpacked.
const dictionary = [
  'v=0\r\no=- ', ' 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\n',
  'a=group:BUNDLE 0\r\na=extmap-allow-mixed\r\na=msid-semantic: WMS\r\n',
  'm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\nc=IN IP4 0.0.0.0\r\n',
  'a=candidate:', ' 1 udp ', ' typ host generation 0', ' network-cost 999',
  '.local ', 'a=ice-ufrag:', 'a=ice-pwd:', 'a=ice-options:trickle',
  'a=fingerprint:sha-256 ', 'a=setup:actpass', 'a=setup:active', 'a=mid:0',
  'a=sctp-port:5000', 'a=max-message-size:262144', '\r\n',
];
const pack = text => dictionary.reduce((s, part, i) => s.replaceAll(part, '~' + i.toString(36)), text.replaceAll('~', '~~'));
const expand = text => text.replace(/~([0-9a-i~])/g, (_, token) => token === '~' ? '~' : dictionary[parseInt(token, 36)]);

export async function readCode(value, offer) {
  const code = value.trim();
  if (!offer && code.startsWith('ZX2.')) return readInvite(code);
  if (!code.startsWith(prefix) || code.length > 2100) throw new Error('请使用知行学习本次生成的二维码或连接码');
  let ticket;
  try { ticket = await decode(Uint8Array.from(atob(code.slice(prefix.length)), v => v.charCodeAt(0)), limit); }
  catch { throw invalid(); }
  if (!Array.isArray(ticket) || typeof ticket[3] !== 'string') throw invalid();
  const [id, at, type, packed] = ticket;
  const sdp = expand(packed);
  if (!Number.isSafeInteger(at) || Math.abs(Date.now() - at) > lifetime) throw new Error('配对码已过期，请检查两端时间后重试');
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/.test(id) ||
      (offer ? id !== offer.id || at !== offer.at || type !== 'answer' : type !== 'offer'))
    throw new Error(offer ? '请扫描本次配对的回传码' : '请扫描另一台设备上的发起码');
  if (sdp.length > limit) throw invalid();
  const lines = sdp.split(/\r?\n/);
  const media = lines.filter(line => line.startsWith('m='));
  const candidates = lines.filter(line => line.startsWith('a=candidate:'));
  if (media.length !== 1 || !/^m=application \d+ UDP\/DTLS\/SCTP webrtc-datachannel$/.test(media[0]) ||
      !lines.some(line => line.startsWith('a=fingerprint:sha-256 ')) ||
      !candidates.length || candidates.some(c => !/ typ host( |$)/.test(c))) throw invalid();
  return { code, id, at, type, sdp };
}

function onAbort(signal, callback) {
  if (signal.aborted) callback();
  else signal.addEventListener('abort', callback, { once: true });
}

async function makeCode(pc, signal, offer) {
  await pc.setLocalDescription(offer ? await pc.createAnswer() : await pc.createOffer());
  if (pc.iceGatheringState !== 'complete') await new Promise(resolve => {
    const finish = () => { clearTimeout(timer); pc.onicegatheringstatechange = null; resolve(); };
    const timer = setTimeout(finish, 5000);
    pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') finish(); };
    onAbort(signal, finish);
  });
  signal.throwIfAborted();
  const { sdp, type } = pc.localDescription;
  if (!sdp.includes('a=candidate:')) throw new Error(interrupted);
  const ticket = { id: offer?.id ?? crypto.randomUUID(), at: offer?.at ?? Date.now(), type, sdp };
  const code = prefix + btoa(String.fromCharCode(...await encode([ticket.id, ticket.at, ticket.type, pack(sdp)], limit)));
  if (code.length > 2100) throw new Error('连接码过长，请断开多余网络后重试');
  return { ...ticket, code };
}

// Exactly one ordered, reliable data channel. A frame can arrive just before its
// receiving step. Do not accumulate an unbounded queue while waiting for the user.
function inbox(channel, signal, fail) {
  const queue = [];
  let waiting;
  channel.binaryType = 'arraybuffer';
  channel.onmessage = ({ data }) => {
    if (queue.length >= 8 || (typeof data === 'string' ? data.length > 2048 :
        !(data instanceof ArrayBuffer) || data.byteLength > chunkSize)) return fail(invalid());
    if (waiting) { const { resolve } = waiting; waiting = null; resolve(data); }
    else queue.push(data);
  };
  onAbort(signal, () => waiting?.reject(signal.reason));
  const take = async () => {
    signal.throwIfAborted();
    return queue.length ? queue.shift() : new Promise((resolve, reject) => { waiting = { resolve, reject }; });
  };
  function send(type, data) {
    signal.throwIfAborted();
    channel.send(JSON.stringify({ type, data }));
  }
  async function read(type) {
    const raw = await take();
    if (typeof raw !== 'string') throw invalid();
    const frame = JSON.parse(raw);
    if (frame?.type !== type) throw invalid();
    return frame.data;
  }
  async function transmit(bytes, progress) {
    send('bytes', bytes.length);
    for (let i = 0; i < bytes.length; i += chunkSize) {
      while (channel.bufferedAmount > 384 * 1024) {
        signal.throwIfAborted();
        await new Promise(resolve => setTimeout(resolve, 20));
      }
      signal.throwIfAborted();
      const part = bytes.subarray(i, i + chunkSize);
      channel.send(part);
      progress('sent', (i + part.length) / bytes.length);
    }
  }
  async function receive(progress) {
    const length = await read('bytes');
    if (!Number.isSafeInteger(length) || length <= 0 || length > MAX_BACKUP_BYTES) throw invalid();
    const bytes = new Uint8Array(length);
    for (let i = 0; i < length;) {
      const frame = await take();
      if (!(frame instanceof ArrayBuffer) || !frame.byteLength || i + frame.byteLength > length) throw invalid();
      bytes.set(new Uint8Array(frame), i);
      i += frame.byteLength;
      progress('received', i / length);
    }
    return bytes;
  }
  return { send, read, transmit, receive };
}

export async function pair(local, mode, ui, controller) {
  if (!globalThis.isSecureContext || !globalThis.RTCPeerConnection || !crypto.subtle ||
      !globalThis.CompressionStream || !globalThis.DecompressionStream)
    throw new Error('请用新版浏览器通过 HTTPS 打开知行学习，或使用文件备份');
  const signal = controller.signal;
  const initiator = mode !== 'scan';
  const pc = new RTCPeerConnection({ iceServers: [] });
  let timer, link, connected, completed = false;
  const opened = new Promise(resolve => { connected = resolve; });
  const fail = error => { if (!completed) controller.abort(error); };
  function deadline(ms, error) {
    clearTimeout(timer);
    timer = setTimeout(() => fail(new Error(error)), ms);
  }
  onAbort(signal, () => { pc.close(); connected(); });
  function attach(channel) {
    if (link || channel.label !== 'zhixing-v1' || !channel.ordered) return fail(invalid());
    link = inbox(channel, signal, fail);
    channel.onopen = () => connected();
    channel.onclose = channel.onerror = () => fail(new Error(interrupted));
    if (channel.readyState === 'open') connected();
  }
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed') fail(new Error(interrupted));
  };
  try {
    let offer, answer, invite;
    const expiry = ticket => deadline(Math.max(0, Math.min(lifetime, ticket.at + lifetime - Date.now())), '发起码已过期，请重新配对');
    // Keep the same WebRTC offer when a pipe fails. If only the return
    // trip failed, the other device can already show its answer as a QR.
    function offlineFallback(error) {
      signal.throwIfAborted();
      if (!(error instanceof PairingUnavailable)) throw error;
      invite = null;
    }
    if (initiator) {
      const quick = mode === 'quick' && navigator.onLine !== false;
      if (quick) await ui.allowPairing(false);
      attach(pc.createDataChannel('zhixing-v1'));
      offer = await makeCode(pc, signal);
      expiry(offer);
      if (quick) {
        invite = newInvite(offer.at);
        const attempt = new AbortController();
        onAbort(signal, () => attempt.abort(signal.reason));
        await ui.offer(invite, { switchOffline: () => attempt.abort(new PairingUnavailable()) });
        try {
          await exchangeSignal(invite, 'offer', attempt.signal, offer);
          ui.working('已扫码，等待另一台设备自动回传');
          answer = await readCode(await exchangeSignal(invite, 'answer', attempt.signal), offer);
        } catch (error) { offlineFallback(error); }
      }
      if (!answer) {
        await ui.offer(offer, { fallback: mode === 'quick' });
        answer = await ui.scan(offer);
      }
      ui.working('正在连接另一台设备');
      await pc.setRemoteDescription(answer);
    } else {
      offer = await ui.scan();
      expiry(offer);
      if (offer.type === 'invite') {
        invite = offer;
        try {
          if (navigator.onLine === false) throw new PairingUnavailable();
          await ui.allowPairing(true);
          ui.working('正在获取加密配对信息');
          offer = await readCode(await exchangeSignal(invite, 'offer', signal));
          if (offer.type !== 'offer' || offer.at !== invite.at) throw invalid();
        } catch (error) {
          offlineFallback(error);
          clearTimeout(timer);
          offer = await ui.scan(null, true);
          expiry(offer);
        }
      }
      ui.working(invite ? '正在自动回传配对信息' : '正在生成回传码');
      pc.ondatachannel = event => attach(event.channel);
      await pc.setRemoteDescription(offer);
      answer = await makeCode(pc, signal, offer);
      if (invite) {
        try {
          await exchangeSignal(invite, 'answer', signal, answer);
          ui.working('正在连接另一台设备');
        } catch (error) {
          offlineFallback(error);
          await ui.reply(answer, { fallback:true });
        }
      } else await ui.reply(answer);
    }
    if (initiator || invite) deadline(30000, interrupted);
    await opened;
    signal.throwIfAborted();
    deadline(lifetime, '核对时间已过，请重新配对');
    const hash = await digest(offer.code + '|' + answer.code);
    const digits = String(parseInt(hash.slice(0, 8), 16) % 1000000).padStart(6, '0');
    await ui.consent(digits);
    link.send('consent');
    await link.read('consent');
    ui.working('正在核对题库与上次同步版本');
    deadline(180000, '交换记录超时，请重新配对或使用文件合并');
    link.send('hello', local.hello);
    const plan = await negotiate(local, await link.read('hello'), initiator);
    // Both receivers must finish reconstructing their base before binary frames start.
    const unchanged = plan.common && !plan.packet.patch.length ? plan.common : null;
    ui.check();
    link.send('ready', unchanged);
    const otherBase = await link.read('ready');
    if (unchanged && otherBase === unchanged) {
      ui.check();
      completed = true;
      return { ...local, unchanged: true };
    }
    const transfer = ui.transfer(!!plan.common);
    const [received, sent] = await Promise.all([
      link.receive(transfer),
      encode(plan.packet).then(async data => { await link.transmit(data, transfer); return data.length; }),
    ]);
    ui.working('正在核对合并结果');
    const result = await receiveProgress(local, plan, await decode(received));
    link.send('result', result.signature);
    if (await link.read('result') !== result.signature) throw new Error('两端合并结果不一致，已停止保存。请更新到同一版本后重试。');
    deadline(lifetime, '确认超时，两端需重新配对');
    await ui.preview(result, { sent, received: received.length, incremental: !!plan.common, count: plan.packet.patch.length });
    link.send('approve');
    await link.read('approve');
    deadline(60000, '等待保存超时，请核对两端记录后重试');
    // Confirm that BOTH sides can still save after waiting at the preview.
    // Older clients do not support this second barrier.
    await ui.save(result, '扫码同步', plan.exchange ? async () => {
      link.send('prepared');
      await link.read('prepared');
    } : null);
    link.send('saved');
    await link.read('saved');
    completed = true;
    return result;
  } finally {
    clearTimeout(timer);
    completed = true;
    pc.close();
  }
}
