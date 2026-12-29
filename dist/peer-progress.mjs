import { compactBank, expandBank, PROGRESS_BACKUP_FORMAT } from './backup-codec.mjs';
import { normalizeBank, validateBackup, validateStudyState } from './core.mjs';
import { migrateQuestionIds, supportsRevision } from './question-aliases.mjs';
import { checkCet } from './peer-cet.mjs';
import { digest, encode, decode } from './peer-codec.mjs';
import { studyRows, changes, applyChanges, mergeStudy, assertIdle } from './peer-merge.mjs';

const bundled = bank => bank.managedBundle !== false && bank.revision?.startsWith('pdf-');
const mismatch = () => new Error('两端题库不同。内置题库请先更新到同一版本，自定义题库只能发送到无学习记录的内置题库。');
const isBlank = rows => [...rows.keys()].every(k => k.startsWith('cet:'));
const custom = id => id.startsWith('custom-');
const validId = id => typeof id === 'string' && /^[a-f0-9]{64}$/.test(id);

async function bankId(bank) {
  if (bundled(bank)) return bank.revision;
  const content = { ...compactBank(bank), importedAt: null, managedBundle: false };
  return 'custom-' + await digest(JSON.stringify(content));
}

export async function snapshot(bank, state, cet, journal) {
  assertIdle(state);
  const clean = validateStudyState(state, bank);
  for (const key of ['practice', 'suspendedPractice', 'preparation'])
    if (state[key] && !clean[key]) throw new Error('当前练习与题库不匹配，请先导出完整备份并检查练习');
  cet = checkCet(cet);
  const rows = studyRows(clean, cet);
  const id = await bankId(bank);
  const bases = journal.bases.filter(b => b.bank === id).map(b => b.id);
  return { bank, state, cet, rows, journal, id, hello: { id, bases, blank: isBlank(rows), nonce: crypto.randomUUID() } };
}

// Use the initiator's ordering to choose the same ancestor, including after a partial save.
export async function negotiate(local, other, initiator) {
  if (!other || typeof other.id !== 'string' || !/^(custom-[a-f0-9]{64}|pdf-[\w-]{1,128})$/.test(other.id) ||
      !Array.isArray(other.bases) || other.bases.length > 3 || !other.bases.every(validId) ||
      typeof other.blank !== 'boolean' || (other.nonce !== undefined &&
        (typeof other.nonce !== 'string' || !/^[a-f0-9-]{36}$/.test(other.nonce)))) throw new Error('对方的题库信息无效');
  const different = local.id !== other.id;
  const sendBank = different && custom(local.id) && !custom(other.id) && other.blank;
  const receiveBank = different && custom(other.id) && !custom(local.id) && local.hello.blank;
  if (different && !sendBank && !receiveBank) throw mismatch();
  const [first, second] = initiator ? [local.hello, other] : [other, local.hello];
  const common = !different && first.bases.find(id => second.bases.includes(id));
  const base = common ? new Map(await decode(local.journal.bases.find(b => b.id === common).data)) : new Map();
  const patch = changes(local.rows, base);
  // Two devices can end up with identical content without sharing the same
  // history. Give each successful exchange its own ID, without a device ID.
  const exchange = other.nonce ? [first.nonce, second.nonce] : null;
  return { base, common, receiveBank, other, exchange, packet: { patch, ...(sendBank ? { bank: compactBank(local.bank) } : {}) } };
}

export async function receiveProgress(local, plan, packet) {
  if (!packet || !!packet.bank !== plan.receiveBank) throw mismatch();
  let bank = local.bank;
  if (plan.receiveBank) {
    bank = normalizeBank({ ...expandBank(packet.bank), managedBundle: false });
    if (await bankId(bank) !== plan.other.id) throw mismatch();
  }
  const incoming = applyChanges(plan.base, packet.patch);
  if (plan.other.blank !== isBlank(incoming)) throw mismatch();
  const result = await preview(local, bank, incoming, plan.base);
  const signature = result.signature;
  const id = plan.exchange ? await digest(JSON.stringify([...plan.exchange, signature])) : signature;
  const data = local.journal.bases.find(b => (b.signature ?? b.id) === signature)?.data ?? await encode(result.raw);
  return { ...result, checkpoint: { id, signature, bank: result.bankKey, data }, previous: plan.common };
}

export async function previewFile(local, file) {
  if (file?.format !== PROGRESS_BACKUP_FORMAT && file?.bank && bundled(file.bank) &&
      !supportsRevision(local.bank, file.bank.revision) && bundled(local.bank))
    throw new Error('备份与当前题库版本不同，请更新后再合并');
  const { bank, state } = validateBackup(file, local.bank);
  const id = await bankId(bank);
  if (local.id !== id && !(custom(id) && bundled(local.bank) && local.hello.blank)) throw mismatch();
  return preview(local, local.id === id ? local.bank : bank, studyRows(state, checkCet(file.cet ?? {})));
}

async function preview(local, bank, incoming, base) {
  const merged = mergeStudy(bank, local.rows, incoming, base);
  const raw = changes(merged.rows);
  const id = bank === local.bank ? local.id : await bankId(bank);
  const signature = await digest(JSON.stringify([id, raw]));
  const state = { ...local.state };
  for (const key of Object.keys(merged.state)) {
    if (!['theme', 'studySettings', 'lastBackupAt', 'lastBackupKind', 'dailyGoal'].includes(key)) state[key] = merged.state[key];
  }
  // Unchanged logs can keep their IndexedDB slots. Re-encoding thousands of rows
  // or rotating undo snapshots on every identical sync makes retries expensive.
  if (bank === local.bank) {
    for (const key of ['attempts', 'exams']) {
      if (!merged.diff.some(([id]) => id.startsWith(key + ':'))) state[key] = local.state[key];
    }
  }
  return { ...merged, bank, state, raw, bankKey: id, signature };
}

export async function restorePoint(local, item) {
  const { state, cet } = await decode(item.previous);
  const legacy = local.bank.revision !== item.bank && supportsRevision(local.bank, item.bank);
  const bank = legacy ? local.bank : item.previousBank ?? local.bank;
  assertIdle(state);
  if (!legacy && await bankId(bank) !== item.bank) throw new Error('备份与当前题库不匹配，请先切换到对应题库版本');
  const clean = validateStudyState(legacy ? migrateQuestionIds(state, bank) : state, bank);
  return { bank, state: clean, cet: checkCet(cet), conflicts: [] };
}

export async function nextJournal(local, result, source) {
  const journal = local.journal;
  const latest = { at: Date.now(), source };
  let bases = source === '恢复快照' ? [] : journal.bases;
  if (source === '扫码同步') {
    // Reserve space for other pairs. Keep the replaced checkpoint as a retry
    // fallback when possible, in case only this device finishes saving.
    const prior = bases.filter(b => b.id !== result.checkpoint.id)
      .map(b => b.id === result.previous ? { ...b, replaced:true } : b);
    bases = [result.checkpoint, ...prior.filter(b => !b.replaced), ...prior.filter(b => b.replaced)].slice(0, 3);
  }
  if (!result.diff?.length && result.bank === local.bank && !result.conflicts.length && source !== '恢复快照' && journal.history.length)
    return { latest, bases, history: journal.history };
  const entry = { ...latest, bank: local.id,
    count: local.state.attempts.length,
    previous: await encode({ state: local.state, cet: local.cet }),
    ...(result.bank === local.bank ? {} : { previousBank: local.bank }),
    ...(result.conflicts.length ? { copies: await encode(result.conflicts) } : {}) };
  return { latest, bases, history: [entry, ...journal.history].slice(0, 3) };
}
