import { readCode } from './peer-link.mjs';
import { scanText } from './peer-invite.mjs';
import { pairingLifetime } from './peer-signal.mjs';

export async function showCode(root, ticket, reply, signal, text) {
  const qr = (await import('./vendor/qr/qrcode.mjs')).default(0, ticket.type === 'invite' ? 'Q' : 'M');
  signal.throwIfAborted();
  qr.addData(text, 'Byte');
  qr.make();
  const picture = root.querySelector('img');
  picture.style.setProperty('--grid', (qr.getModuleCount() + 8) + 'px');
  picture.src = qr.createDataURL(6, 24);
  picture.alt = reply ? '知行学习回传码' : '知行学习发起码';
  const field = root.querySelector('textarea');
  field.value = ticket.code;
  field.onfocus = () => field.select();
  root.querySelector('[data-copy]').onclick = async event => {
    const button = event.currentTarget;
    try { await navigator.clipboard.writeText(ticket.code); button.textContent = '已复制'; }
    catch { field.select(); button.textContent = '请手动复制上方文字'; }
  };
  function tick() {
    const seconds = Math.max(0, Math.min(300, Math.ceil((ticket.at + pairingLifetime - Date.now()) / 1000)));
    root.querySelector('time').textContent = '剩余 ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }
  tick();
  const timer = setInterval(() => {
    if (!picture.isConnected || signal.aborted) clearInterval(timer);
    else tick();
  }, 1000);
}

export async function scanCode(root, offer, signal, offline) {
  const video = root.querySelector('video'), note = root.querySelector('[role=status]');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let stream, generation = 0, busy = false, front = false;
  const stop = () => {
    generation++;
    stream?.getTracks().forEach(track => track.stop());
    video.srcObject = null;
    video.hidden = true;
  };
  // Use the local platform detector where available. Keep jsQR for browsers
  // without QR support and for difficult frames. No camera image is uploaded.
  let detector;
  try { detector = new BarcodeDetector({formats:['qr_code']}); } catch {}
  const decoder = import('./vendor/qr/jsQR.js').then(() => globalThis.jsQR, () => null);
  const decode = async (source, width, height, frame) => {
    if (!width || !height) return;
    if (detector) {
      try {
        const codes = await detector.detect(source);
        const hit = codes.find(item => /^(ZX[12]\.|https:\/\/.*#\/data\?pair=)/.test(item.rawValue));
        if (hit) return hit.rawValue;
      } catch { detector = null; }
    }
    const jsQR = await decoder;
    if (!jsQR) throw new Error('扫码模块暂时不可用，请粘贴连接码');
    // Alternate a full view with a closer look at the centre. Decoding a
    // long phone screenshot at a single scale can erase small QR modules.
    const passes = frame === undefined ? [[0,1450],[.95,1400],[0,2300]]
      : [[[0,1050],[.9,960],[0,1480]][frame % 3]];
    for (const [crop, max] of passes) {
      const side = Math.round(Math.min(width,height)*crop);
      const w = side || width, h = side || height;
      const ratio = Math.min(3, max / Math.max(w,h));
      canvas.width = Math.max(1,Math.round(w * ratio));
      canvas.height = Math.max(1,Math.round(h * ratio));
      ctx.imageSmoothingEnabled = ratio < 1;
      ctx.drawImage(source, (width-w)/2, (height-h)/2, w, h, 0, 0, canvas.width, canvas.height);
      const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const result = jsQR(image.data, image.width, image.height, { inversionAttempts: 'attemptBoth' });
      if (result) return result.data;
    }
  };
  try {
    return await new Promise((resolve, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason), { once:true });
      signal.throwIfAborted();
      const submit = async (text, step = generation) => {
        if (busy || signal.aborted) return;
        busy = true;
        try {
          const ticket = await readCode(scanText(text.trim(), location), offer);
          if (offline && ticket.type === 'invite') throw new Error('请扫描切换到「离线互扫」后显示的新码');
          if (step !== generation || signal.aborted) return;
          stop();
          resolve(ticket);
        } catch (error) {
          if (step === generation) note.textContent = error.message;
        } finally { busy = false; }
      };
      async function start() {
        stop();
        const step = generation;
        note.textContent = '正在打开相机，也可以选择图片或粘贴连接码';
        try {
          const camera = await navigator.mediaDevices.getUserMedia({ audio: false,
            video: { facingMode: { ideal: front ? 'user' : 'environment' }, width:{ideal:1920}, height:{ideal:1080} } });
          if (step !== generation) { camera.getTracks().forEach(t => t.stop()); return; }
          stream = camera;
          video.srcObject = stream;
          video.hidden = false;
          await video.play();
          if (step !== generation) return;
          note.textContent = '让二维码完整出现在画面中，保持相机稳定';
          let frame = 0;
          while (step === generation) {
            const data = await decode(video, video.videoWidth, video.videoHeight, frame++);
            if (step !== generation) return;
            // An unrelated or expired QR in the frame must not stop the camera.
            if (data) await submit(data, step);
            if (step === generation) await new Promise(r => setTimeout(r, 130));
          }
        } catch {
          if (step !== generation) return;
          stop();
          note.textContent = '无法打开相机。请允许浏览器访问相机，或选择图片、粘贴连接码。';
        }
      }
      root.querySelector('[data-camera]').onclick = () => { front = !!video.srcObject && !front; start(); };
      const file = root.querySelector('input[type=file]');
      root.querySelector('[data-image]').onclick = () => file.click();
      file.onchange = async () => {
        const image = file.files[0];
        if (!image) return;
        stop();
        const step = generation;
        file.value = '';
        const url = URL.createObjectURL(image);
        try {
          const source = new Image();
          source.src = url;
          await source.decode();
          const code = await decode(source, source.naturalWidth, source.naturalHeight);
          if (!code) throw new Error();
          await submit(code, step);
        } catch { if (step === generation) note.textContent = '未识别到二维码，请选择清晰、完整的截图'; }
        finally { URL.revokeObjectURL(url); }
      };
      root.querySelector('[data-paste]').onclick = () => submit(root.querySelector('textarea').value);
      start();
    });
  } finally { stop(); }
}
