import { readCode } from './peer-link.mjs';
import { scanText } from './peer-invite.mjs';

export async function showCode(root, ticket, reply, signal, text) {
  const qr = (await import('./vendor/qr/qrcode.mjs')).default(0, 'M');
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
    const seconds = Math.max(0, Math.min(300, Math.ceil((ticket.at + 300000 - Date.now()) / 1000)));
    root.querySelector('time').textContent = '剩余 ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }
  tick();
  const timer = setInterval(() => {
    if (!picture.isConnected || signal.aborted) clearInterval(timer);
    else tick();
  }, 1000);
}

export async function scanCode(root, offer, signal) {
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
  // jsQR 1.4.0 (Apache-2.0), packaged with the offline site. No frame leaves this page.
  const decoder = import('./vendor/qr/jsQR.js').then(() => globalThis.jsQR, () => null);
  const decode = async (source, width, height, max) => {
    const jsQR = await decoder;
    if (!jsQR) throw new Error('扫码模块暂时不可用，请粘贴连接码');
    if (!width || !height) return;
    const ratio = Math.min(3, max / Math.max(width, height));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.imageSmoothingEnabled = ratio < 1;
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return jsQR(image.data, image.width, image.height, { inversionAttempts: 'dontInvert' })?.data;
  };
  try {
    return await new Promise((resolve, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason), { once:true });
      signal.throwIfAborted();
      const submit = async text => {
        if (busy || signal.aborted) return;
        busy = true;
        stop();
        try { resolve(await readCode(scanText(text.trim(), location), offer)); }
        catch (error) { busy = false; note.textContent = error.message; }
      };
      async function start() {
        stop();
        const step = generation;
        note.textContent = '正在打开相机，也可以选择图片或粘贴连接码';
        try {
          const camera = await navigator.mediaDevices.getUserMedia({ audio: false,
            video: { facingMode: { ideal: front ? 'user' : 'environment' }, width: { ideal: 1280 } } });
          if (step !== generation) { camera.getTracks().forEach(t => t.stop()); return; }
          stream = camera;
          video.srcObject = stream;
          video.hidden = false;
          await video.play();
          if (step !== generation) return;
          note.textContent = '让二维码完整出现在画面中，保持相机稳定';
          while (step === generation) {
            const data = await decode(video, video.videoWidth, video.videoHeight, 1100);
            if (step !== generation) return;
            if (data) return submit(data);
            await new Promise(r => setTimeout(r, 180));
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
        file.value = '';
        const url = URL.createObjectURL(image);
        try {
          const source = new Image();
          source.src = url;
          await source.decode();
          const code = await decode(source, source.naturalWidth, source.naturalHeight, 2000);
          if (!code) throw new Error();
          await submit(code);
        } catch { note.textContent = '未识别到二维码，请选择清晰、完整的截图'; }
        finally { URL.revokeObjectURL(url); }
      };
      root.querySelector('[data-paste]').onclick = () => submit(root.querySelector('textarea').value);
      start();
    });
  } finally { stop(); }
}
