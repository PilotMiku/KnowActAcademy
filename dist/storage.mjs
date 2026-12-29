import { storageName } from "./assets.mjs";
import { emptyBank, emptyState, upgradeBundledBank, validateStudyState } from "./core.mjs";
import { migrateQuestionIds } from "./question-aliases.mjs";
import { fetchJSON } from "./resources.mjs";
let db;
let queue = Promise.resolve();
let savedBank;
let savedExams, savedExamSlots = [], examLogReady = false;
const examRange = () => IDBKeyRange.bound("exam:", "exam;");
const examKey = index => "exam:" + String(index).padStart(16, "0");
let savedAttempts, savedAttemptCount = 0, savedLastAttempt, logReady = false;
const attemptRange = () => IDBKeyRange.bound("attempt:", "attempt;");
const attemptKey = index => "attempt:" + String(index).padStart(16, "0");
let savedVersion = 0;
let syncStatus;
export function lastSync() { return syncStatus; }
let conflict = false;
let readReady = false;
const listeners = new Set();
const channel = typeof BroadcastChannel === "function" ? new BroadcastChannel(storageName) : null;
export class StorageConflictError extends Error {
  constructor() {
    super("其他页面已保存新的学习记录，请加载最新记录后继续");
    this.name = "StorageConflictError";
  }
}
function markConflict() {
  if (conflict) return;
  conflict = true;
  for (const listener of listeners) listener();
}
export function onStorageConflict(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export function storageConflicted() { return conflict; }
export function storageVersion() { return savedVersion; }
channel?.addEventListener("message", ({ data }) => {
  if (Number.isSafeInteger(data?.version) && data.version > savedVersion && readReady) markConflict();
});
// The transaction check remains authoritative when notifications are unavailable.
globalThis.addEventListener?.("storage", (event) => {
  if (event.key === storageName + ":version" && Number(event.newValue) > savedVersion && readReady) markConflict();
});
async function readSnapshot(connection, includeBank = true) {
  return new Promise((resolve, reject) => {
    const tx = connection.transaction('kv'), store = tx.objectStore('kv');
    const bank = includeBank ? store.get('bank') : null, state = store.get('state'), version = store.get('version');
    const stamp = store.get('peerStamp');
    const count = store.get('attemptCount'), attempts = store.getAll(attemptRange());
    const examCount = store.get('examCount'), exams = store.getAll(examRange());
    tx.oncomplete = () => {
      const data = state.result ?? emptyState();
      const storedLog = Number.isSafeInteger(count.result) && data._attemptLog === count.result;
      if (storedLog) {
        if (attempts.result.length !== count.result) { reject(new Error('作答记录不完整，请保留备份后重试')); return; }
        data.attempts = attempts.result;
      }
      const storedExams = Number.isSafeInteger(examCount.result) && data._examLog === examCount.result;
      if (storedExams) {
        if (exams.result.length !== examCount.result) { reject(new Error('考试记录不完整，请保留备份后重试')); return; }
        data.exams = exams.result;
      }
      delete data._attemptLog;
      delete data._examLog;
      resolve({ bank: bank?.result ?? emptyBank(), state: data, version: version.result ?? 0, syncStatus: stamp.result,
        storedLog, storedExams, needsSave: (includeBank && !bank?.result) || !state.result || !storedLog || !storedExams });
    };
    tx.onabort = tx.onerror = () => reject(tx.error ?? new Error('读取学习数据失败'));
  });
}

// Read a portable snapshot without changing this document's conflict/version state.
export async function readSavedData({ includeBank = true } = {}) {
  const connection = await new Promise((resolve, reject) => {
    const request = indexedDB.open(storageName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try { return await readSnapshot(connection, includeBank); } finally { connection.close(); }
}
export async function readSavedState() { return (await readSavedData({ includeBank: false })).state; }

async function fetchCatalog(catalog) {
  if (!catalog) return fetchJSON('./data/bank.json', { timeout:45000 });
  const url = './' + catalog.path;
  if (catalog.gzip && typeof DecompressionStream === 'function') {
    try { return await fetchJSON(url + '.gz', { gzip:true, timeout:12000 }); }
    catch { /* Older caches and hosts may only serve the JSON file. */ }
  }
  return fetchJSON(url, { timeout:45000 });
}

export async function openStorage() {
  db = await new Promise((resolve, reject) => {
    // Isolate this site from Local-NEUMathe and other Pages repositories on the same origin.
    const request = indexedDB.open(storageName, 3);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("kv")) request.result.createObjectStore("kv");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("请关闭其他知行学习页面后重试"));
  });
  db.onversionchange = () => { db.close(); markConflict(); };
  const result = await readSnapshot(db);
  syncStatus = result.syncStatus;
  savedVersion = result.version;
  savedAttempts = result.state.attempts;
  savedAttemptCount = savedAttempts.length;
  savedLastAttempt = savedAttempts.at(-1);
  logReady = result.storedLog;
  savedExams = result.state.exams;
  savedExamSlots = savedExams.map(ref => ({ ref, status: ref.status }));
  examLogReady = result.storedExams;
  readReady = true;
  savedBank = result.bank;
  const current = result.bank;
  if (
    !current.questions.length ||
    (current.managedBundle !== false && current.revision?.startsWith("pdf-"))
  ) {
    try {
      const manifest = await fetchJSON("./data/manifest.json", { timeout: current.questions.length ? 3000 : 12000, cache: 'no-store' });
      result.readingIndex = manifest.readingIndex;
      if (!current.questions.length || manifest.revision !== current.revision ||
          manifest.catalog && current.contentCatalog?.sha256 !== manifest.catalog.sha256) {
        if (manifest.catalog && (!/^data\/question-catalog-[a-f0-9]{16}\.json$/.test(manifest.catalog.path) ||
            !/^[a-f0-9]{64}$/.test(manifest.catalog.sha256))) throw new Error('题库目录版本无效');
        const candidate = await fetchCatalog(manifest.catalog);
        if (manifest.catalog) candidate.contentCatalog = { ...candidate.contentCatalog, sha256: manifest.catalog.sha256 };
        if (candidate.revision !== manifest.revision)
          throw new Error("题库文件版本不一致，请重新构建并部署网站");
        const next = upgradeBundledBank(current, candidate);
        if (current.questions.length && current.revision !== next.revision && next.questionAliases)
          result.state = validateStudyState(migrateQuestionIds(result.state, next), next);
        result.bank = next;
        result.needsSave = true;
      }
    } catch (error) {
      if (!current.questions.length) {
        result.bankError = error;
      } else result.notice = `题库暂未更新：${error.message}。已保留现有学习数据。`;
    }
  }
  return result;
}
// Read on demand so regular study never loads prior sync snapshots.
export function readSyncJournal() {
  return new Promise((resolve, reject) => {
    const request = db.transaction('kv').objectStore('kv').get('peerSync');
    request.onsuccess = () => resolve(request.result ?? { bases: [], history: [] });
    request.onerror = () => reject(request.error);
  });
}

export function saveStorage(bank, state, { journal, beforeCommit, forgetBases = false } = {}) {
  if (conflict) return Promise.reject(new StorageConflictError());
  const stamp = journal?.latest ?? null;
  // Attempts are immutable append-only records. Imports replace their array and
  // atomically rebuild the log; ordinary saves only clone and write new records.
  const replace = !logReady || state.attempts !== savedAttempts || state.attempts.length < savedAttemptCount ||
    state.attempts[savedAttemptCount - 1] !== savedLastAttempt;
  const start = replace ? 0 : savedAttemptCount;
  const replaceExams = !examLogReady || state.exams !== savedExams || state.exams.length < savedExamSlots.length;
  const examWrites = [];
  const examSlots = state.exams.map((exam, index) => {
    const previous = replaceExams ? null : savedExamSlots[index];
    if (!previous || previous.ref !== exam || previous.status !== exam.status || exam.status === 'active')
      examWrites.push({ index, value: { ...structuredClone(exam), questionStartedAt: null } });
    return { ref: exam, status: exam.status };
  });
  const snapshot = {
    // Managed catalogs are replaced as a whole. IndexedDB clones them on
    // put(), so avoid a second full copy during first load and upgrades.
    bank: bank === savedBank ? null : bank.managedBundle && bank.contentCatalog ? bank : structuredClone(bank),
    state: structuredClone({ ...state, attempts: [], exams: [] }),
    attempts: structuredClone(state.attempts.slice(start)),
    count: state.attempts.length, start, replace, array: state.attempts, last: state.attempts.at(-1),
    examWrites, examSlots, examArray: state.exams, replaceExams,
  };
  snapshot.state._attemptLog = snapshot.count;
  snapshot.state._examLog = examSlots.length;
  // Live timers belong to this document. A reopened tab starts a new active span.
  if (snapshot.state.practice) snapshot.state.practice.questionStartedAt = null;
  if (snapshot.state.suspendedPractice) snapshot.state.suspendedPractice.questionStartedAt = null;
  if (snapshot.state.preparation?.session) snapshot.state.preparation.session.questionStartedAt = null;
  const write = () =>
    new Promise((resolve, reject) => {
      if (conflict) { reject(new StorageConflictError()); return; }
      const tx = db.transaction("kv", "readwrite");
      const store = tx.objectStore("kv");
      const version = store.get("version");
      let stale = false, undo, failure;
      version.onsuccess = () => {
        if ((version.result ?? 0) !== savedVersion) {
          stale = true;
          tx.abort();
          markConflict();
          return;
        }
        const apply = () => {
          for (const [offset, attempt] of snapshot.attempts.entries())
            store.put(attempt, attemptKey(snapshot.start + offset));
          for (const { index, value } of snapshot.examWrites) store.put(value, examKey(index));
          store.put(snapshot.examSlots.length, 'examCount');
          if (snapshot.bank) store.put(snapshot.bank, 'bank');
          store.put(snapshot.state, 'state');
          store.put(snapshot.count, 'attemptCount');
          store.put(savedVersion + 1, 'version');
          if (journal === null) store.delete('peerSync');
          else if (journal) store.put(journal, 'peerSync');
          else if (forgetBases) {
            // A replacement is not a batch of deliberate removals. Keep the user's
            // local undo history, but do not propagate deletions from the old space.
            const previous = store.get('peerSync');
            previous.onsuccess = () => {
              if (previous.result) store.put({ ...previous.result, bases: [] }, 'peerSync');
            };
          }
          if (journal !== undefined) store.put(stamp, 'peerStamp');
          try { undo = beforeCommit?.(); }
          catch (error) { failure = error; tx.abort(); }
        };
        const removals = [snapshot.replace && attemptRange(), snapshot.replaceExams && examRange()].filter(Boolean);
        let remaining = removals.length;
        if (!remaining) apply();
        for (const range of removals) {
          const keys = store.getAllKeys(range);
          keys.onsuccess = () => {
            for (const key of keys.result) store.delete(key);
            if (--remaining === 0) apply();
          };
        }
      };
      tx.oncomplete = () => {
        if (journal !== undefined) syncStatus = stamp;
        savedBank = bank;
        savedAttempts = snapshot.array;
        savedAttemptCount = snapshot.count;
        savedLastAttempt = snapshot.last;
        logReady = true;
        savedExams = snapshot.examArray;
        savedExamSlots = snapshot.examSlots;
        examLogReady = true;
        savedVersion++;
        channel?.postMessage({ version: savedVersion });
        try { localStorage.setItem(storageName + ":version", String(savedVersion)); } catch { /* Optional notification. */ }
        resolve();
      };
      tx.onabort = () => {
        try { undo?.(); }
        finally { reject(stale ? new StorageConflictError() : failure ?? tx.error ?? new Error("保存失败")); }
      };
    });
  const pending = queue.catch(() => {}).then(write);
  queue = pending;
  return pending;
}
