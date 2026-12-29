// Portable keys never include a host, repository path or arbitrary localStorage name.
const object = v => v && typeof v === 'object' && !Array.isArray(v);
const invalid = () => new Error('四六级记录格式异常，请检查原设备或备份文件');
const index = value => Number.isInteger(value) && value >= 0 && value < 25 ? value : 0;
function answers(value) {
  if (!Array.isArray(value) || value.length !== 25 || value.some(a => typeof a !== 'string' || !/^[A-D]?$/.test(a))) throw invalid();
  return value;
}

export function checkCet(records) {
  if (!object(records) || Object.keys(records).length > 500) throw invalid();
  const checked = {};
  for (const [key, row] of Object.entries(records)) {
    const updatedAt = Number.isSafeInteger(row?.updatedAt) ? row.updatedAt : 0;
    if (/^draft:cet[46]$/.test(key)) {
      const text = typeof row === 'string' ? row : row?.text;
      if (typeof text !== 'string' || text.length > 200000) throw invalid();
      if (text) checked[key] = { text, updatedAt };
      continue;
    }
    if (!object(row)) throw invalid();
    if (/^listening:(cet[46]|[0-9a-f]{20})$/.test(key)) {
      const retry = row.retry ?? {};
      checked[key] = { updatedAt, ...(['cet4','cet6'].includes(row.level) ? { level:row.level } : {}),
        index: index(row.index), answers: answers(row.answers),
        time: Number.isFinite(row.time) && row.time > 0 ? row.time : 0,
        rate: [0.5,0.75,1,1.25,1.5,1.75,2].includes(row.rate) ? row.rate : 1,
        graded: row.graded === true && row.answers.every(Boolean),
        retry: { index: index(retry.index), answers: answers(retry.answers ?? Array(25).fill('')), graded: retry.graded === true } };
    } else if (/^exam:cet[46]:[0-9a-f]{20}$/.test(key)) {
      const exam = { updatedAt, graded: row.graded === true };
      for (const [n, answer] of Object.entries(row)) {
        if (n === 'updatedAt' || n === 'graded') continue;
        if (!/^([1-9]|[1-4]\d|5[0-5])$/.test(n) || typeof answer !== 'string' || !/^[A-O]?$/.test(answer)) throw invalid();
        if (answer) exam[n] = answer;
      }
      checked[key] = exam;
    } else throw invalid();
  }
  return checked;
}

export function draftTimeKey(level) {
  return 'zhixing-cet-draft-time:' + new URL('./', location.href).pathname + ':' + level;
}

function paths() {
  const root = new URL('./', location.href).pathname;
  return [
    ['listening', 'zhixing-cet-listening:' + root + ':'],
    ['exam', 'zhixing-cet-exam:' + root + ':'],
    ...['', 'index.html', 'cet.html'].map(file => ['draft', 'zhixing-cet-draft:' + root + file + ':', !!file]),
  ];
}

export function readCet() {
  const result = {};
  for (const [type, prefix] of paths()) {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(prefix)) continue;
      const id = type + ':' + key.slice(prefix.length);
      const value = localStorage.getItem(key);
      result[id] ??= type === 'draft'
        ? { text: value, updatedAt: Number(localStorage.getItem(draftTimeKey(key.slice(prefix.length)))) }
        : JSON.parse(value);
    }
  }
  return checkCet(result);
}

export function assertCetCurrent(previous) {
  const current = readCet();
  if (JSON.stringify(Object.entries(current).sort()) !== JSON.stringify(Object.entries(previous).sort()))
    throw new Error('四六级记录刚刚更新，请重新合并');
  return current;
}

// Run inside the final IndexedDB write callback. On abort undo only our own writes.
export function applyCet(previous, next) {
  const data = checkCet(next);
  const current = assertCetCurrent(previous);
  const changes = [];
  const rollback = () => {
    for (const [key, old, value] of changes.reverse()) {
      if (localStorage.getItem(key) !== value) continue;
      if (old === null) localStorage.removeItem(key);
      else localStorage.setItem(key, old);
    }
  };
  function write(key, value) {
    const old = localStorage.getItem(key);
    if (value === old) return;
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    changes.push([key, old, value]);
  }
  try {
    for (const [type, prefix, legacy] of paths()) {
      for (const id of new Set([...Object.keys(current), ...Object.keys(data)])) {
        if (!id.startsWith(type + ':') || JSON.stringify(data[id]) === JSON.stringify(current[id])) continue;
        const key = prefix + id.slice(type.length + 1);
        if (type === 'draft') {
          if (legacy) { write(key, null); continue; }
          write(key, data[id]?.text ?? null);
          write(draftTimeKey(id.slice(6)), data[id] ? String(data[id].updatedAt) : null);
        } else write(key, JSON.stringify(data[id]) ?? null);
      }
    }
  } catch (error) { rollback(); throw error; }
  return rollback;
}
