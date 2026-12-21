/** Extract the archived listening scripts from an analysis document. */

const HEADING = /^(Part\b|答案详解|参考译文|详解详析|◎|•\s*.{0,12}详解|\d{1,2}\s*[.．])/;

export function extractTranscripts(pages) {
  const text = pages.map(page => page.text || '').join('\n');
  const blocks = [];
  let current = null;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (/听力原文/.test(line) || /^Questions? .{1,12} based on the (?:conversation|passage|recording)/i.test(line)) {
      current = [];
      blocks.push(current);
      continue;
    }
    if (!current) continue;
    if (HEADING.test(line)) { current = null; continue; }
    const letters = (line.match(/[A-Za-z]/g) || []).length;
    const cjk = (line.match(/[\u4e00-\u9fff]/g) || []).length;
    if (letters >= 8 && letters > cjk) current.push(line);
  }
  return blocks.filter(lines => lines.length).map(lines => {
    const joined = lines.join(' ')
      .replace(/[［\[]\s*\d{1,2}\s*[|］\]]/g, '')
      .replace(/[（(]\d{1,2}[)）]/g, '')
      .replace(/[？]/g, '?')
      .replace(/^[Il]\d{1,2}[\]］]/, '')
      .replace(/\s+/g, ' ')
      .trim();
    return joined.split(/(?<=[.!?])\s+/)
      .map(sentence => sentence
        .replace(/^[Il]\d{1,2}[\]］]\s*/, '')
        .replace(/^[Il][\]］]\s*/, '')
        .replace(/^[\[［]\s*\d{1,2}\s*/, '')
        .trim())
      .filter(sentence => /[A-Za-z]{2,}/.test(sentence));
  }).filter(sentences => sentences.length);
}

export function transcriptHTML(blocks) {
  if (!blocks.length) return '<p class="cet-transcript-empty">这份解析中暂未找到听力原文。</p>';
  let offset = 0;
  const total = blocks.flat().reduce((sum, line) => sum + line.length, 0) || 1;
  return blocks.map((sentences, index) => {
    const items = sentences.map(sentence => {
      const from = offset;
      offset += sentence.length;
      return `<li><button type="button" class="cet-transcript-line" data-transcript-at="${(from / total).toFixed(5)}" data-transcript-text="${encodeURIComponent(sentence.slice(0, 60))}">▶</button><span>${sentence.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span></li>`;
    }).join('');
    return `<section class="cet-transcript-part"><h4>片段 ${index + 1}</h4><ol>${items}</ol></section>`;
  }).join('');
}

// Archived text does not have sentence timestamps. Follow the same estimate
// as the seek buttons without taking over the student's scroll position.
export function followTranscript(audio, host) {
  const details = host.closest('details');
  let lines, current;
  function highlight() {
    if (!details.open || !audio.duration) return;
    if (!lines?.length) lines = Array.from(host.querySelectorAll('[data-transcript-at]'));
    const at = audio.currentTime / audio.duration;
    const line = lines.findLast(button => Number(button.dataset.transcriptAt) <= at)?.closest('li');
    if (line === current) return;
    current?.classList.remove('current');
    line?.classList.add('current');
    current = line;
  }
  audio.addEventListener('timeupdate',highlight);
  audio.addEventListener('seeked',highlight);
  details.addEventListener('toggle',highlight);
}
