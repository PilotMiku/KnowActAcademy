// Built-in single-choice records only. The four letters map old A/B/C/D
// to the retained question. Historical attempt IDs remain stable across devices.
export function supportsRevision(bank, revision) {
  return !!revision && bank?.managedBundle !== false &&
    (bank?.revision === revision || !!bank?.previousRevisions?.includes(revision));
}

const unique = values => [...new Set(values)];
const combined = (a, b) => unique([a, b].filter(Boolean)).join('\n\n');

function mergeRecord(name, a, b) {
  if (name === 'mistakes') return {
    ...a, firstAt: Math.min(a.firstAt, b.firstAt), lastAt: Math.max(a.lastAt, b.lastAt),
    wrongCount: a.wrongCount + b.wrongCount, resolved: !!a.resolved && !!b.resolved,
  };
  const latest = a.updatedAt >= b.updatedAt ? a : b;
  if (name === 'questionAnnotations') return {
    ...latest, concepts: unique([...a.concepts, ...b.concepts]), method: combined(a.method, b.method),
  };
  const text = combined(a.text, b.text);
  if (name === 'questionFeedback') return {
    ...latest, text, status: a.status === 'open' || b.status === 'open' ? 'open' : 'reviewed',
  };
  return { ...latest, text, reasons: unique([...a.reasons, ...b.reasons]) };
}

// Only the retired 019165 course pack may disappear without equivalent questions.
export function retiredChemistryPack(bank) {
  return bank.managedBundle && bank.previousRevisions?.includes('pdf-ec14562e87420e87') &&
    !bank.subjects.some(subject => subject.id === 'chemistry');
}

export const chemistryId = id => typeof id === 'string' && id.startsWith('019165-');

function archiveChemistry(data) {
  const state = { ...data };
  const archive = {};
  const chemistry = row => row?.subjectId === 'chemistry';
  const usesPack = row => chemistry(row) || row?.chapters?.some(chemistry) ||
    row?.questionIds?.some(chemistryId) || row?.batch?.rest?.some(chemistryId);
  function partition(key, matches) {
    const rows = data[key];
    if (!Array.isArray(rows) || !rows.some(matches)) return;
    archive[key] = rows.filter(matches);
    state[key] = rows.filter(row => !matches(row));
  }
  partition('attempts', row => chemistryId(row?.questionId));
  partition('favorites', chemistryId);
  partition('preparationHistory', chemistry);
  partition('examTemplates', usesPack);
  partition('exams', usesPack);
  for (const key of ['mistakes', 'questionNotes', 'questionFeedback', 'questionAnnotations', 'sectionSelfChecks']) {
    const entries = Object.entries(data[key] ?? {});
    const retired = ([id]) => chemistryId(id) || id.startsWith('chemistry:');
    if (!entries.some(retired)) continue;
    archive[key] = Object.fromEntries(entries.filter(retired));
    state[key] = Object.fromEntries(entries.filter(row => !retired(row)));
  }
  // Keep a mixed session intact in the archive, including any unfinished answers.
  for (const key of ['practice', 'suspendedPractice', 'preparation', 'revisionPlan']) {
    if (!usesPack(data[key])) continue;
    archive[key] = data[key];
    state[key] = null;
  }
  if (Object.keys(archive).length) state.archivedChemistry = archive;
  return state;
}

export function migrateQuestionIds(data, bank) {
  if (!data || !bank.questionAliases || bank.managedBundle === false) return data;
  if (retiredChemistryPack(bank)) data = archiveChemistry(data);
  const aliases = new Map(Object.entries(bank.questionAliases));
  const target = id => aliases.get(id)?.id ?? id;
  const mapIds = ids => unique(ids.map(target));
  const answer = (id, value) => aliases.has(id) && typeof value === 'string' && /^[ABCD]$/.test(value)
    ? aliases.get(id).options['ABCD'.indexOf(value)] : value;
  const chapters = new Map(bank.questions.map(q => [q.id, q.chapterId]));
  const state = { ...data };
  if (Array.isArray(data.attempts)) state.attempts = data.attempts.map(row => {
    const old = row?.questionId;
    if (!aliases.has(old)) return row;
    const questionId = target(old);
    return { ...row, questionId, chapterId: chapters.get(questionId), answer: answer(old, row.answer) };
  });
  if (Array.isArray(data.favorites)) state.favorites = mapIds(data.favorites);
  for (const name of ['mistakes', 'questionNotes', 'questionFeedback', 'questionAnnotations']) {
    const source = data[name];
    if (!source || typeof source !== 'object' || Array.isArray(source)) continue;
    const rows = new Map();
    for (const [old, row] of Object.entries(source)) {
      const id = target(old);
      rows.set(id, rows.has(id) ? mergeRecord(name, rows.get(id), row) : row);
    }
    state[name] = Object.fromEntries(rows);
  }

  function session(previous) {
    if (!Array.isArray(previous?.questionIds)) return previous;
    const ids = previous.questionIds;
    if (!ids.some(id => aliases.has(id)) && !previous.batch?.rest?.some(id => aliases.has(id))) return previous;
    const questionIds = mapIds(ids);
    const next = { ...previous, questionIds, index: questionIds.indexOf(target(ids[previous.index])) };
    for (const key of ['uncertainIds', 'auditQuestionIds'])
      if (Array.isArray(previous[key])) next[key] = mapIds(previous[key]);
    if (previous.batch) next.batch = { ...previous.batch,
      rest: mapIds(previous.batch.rest).filter(id => !questionIds.includes(id)) };
    if (previous.questionTimes) {
      const times = new Map();
      for (const [old, ms] of Object.entries(previous.questionTimes)) {
        const id = target(old);
        times.set(id, (times.get(id) ?? 0) + ms);
      }
      next.questionTimes = Object.fromEntries(times);
    }
    // A legacy paper can contain both copies. Keep a graded response in
    // preference to a draft and take the result from that same slot.
    const slots = new Map();
    const rank = id => previous.responses?.[id]?.graded ? 2 :
      (previous.responses?.[id]?.answer || previous.answers?.[id]) ? 1 : 0;
    for (const old of ids) {
      const id = target(old);
      if (!slots.has(id) || rank(old) > rank(slots.get(id))) slots.set(id, old);
    }
    for (const key of ['answers', 'responses', 'results']) {
      if (!previous[key]) continue;
      const rows = new Map();
      for (const [id, old] of slots) {
        if (!Object.hasOwn(previous[key], old)) continue;
        const value = previous[key][old];
        rows.set(id, key === 'answers' ? answer(old, value) :
          key === 'responses' ? { ...value, answer: answer(old, value.answer) } : value);
      }
      next[key] = Object.fromEntries(rows);
    }
    return next;
  }
  function preparation(p) {
    if (!Array.isArray(p?.diagnosticIds)) return p;
    return { ...p, diagnosticIds: mapIds(p.diagnosticIds), ...(p.session && { session: session(p.session) }) };
  }
  if (Array.isArray(data.exams)) state.exams = data.exams.map(session);
  if (Array.isArray(data.preparationHistory)) state.preparationHistory = data.preparationHistory.map(preparation);
  if (data.preparation) state.preparation = preparation(data.preparation);
  for (const key of ['practice', 'suspendedPractice']) if (data[key]) state[key] = session(data[key]);
  return state;
}
