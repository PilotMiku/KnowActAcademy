"""Publish a review-only queue for duplicate transcriptions and readable-formula coverage."""
import argparse
import collections
import hashlib
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIGURE = re.compile(r'/api/question-figure/([a-f0-9]{16})/([a-f0-9]{24})')
IMAGE_TAG = re.compile(r'<img\b[^>]*src="/api/question-figure/([a-f0-9]{16})/([a-f0-9]{24})"[^>]*>', re.I)
SPLIT = re.compile(r'[。；;，,、\n]+')
TAG = re.compile(r'<[^>]*>')


def normalize(value):
    value = IMAGE_TAG.sub(lambda match: ' figure-' + match.group(2) + ' ', value)
    value = FIGURE.sub(lambda match: ' figure-' + match.group(2) + ' ', value)
    value = html.unescape(TAG.sub(' ', value))
    return re.sub(r'\s+', ' ', value).strip()


def clauses(value):
    return [part for part in (normalize(chunk) for chunk in SPLIT.split(value)) if len(part) >= 8]


def figure_ids(question):
    content = question['stem'] + ''.join(option['text'] for option in question['options']) + question.get('analysis', '')
    return list(dict.fromkeys((version, fid) for version, fid in FIGURE.findall(content)))


def option_comparison(questions):
    # Compare every item in a group. Keep duplicate options and exact image IDs.
    sets, picked = set(), set()
    for q in questions:
        options = {o['id']: normalize(o['text']) for o in q['options']}
        if len(options) != len(q['options']) or not all(options.values()) or q['answer'] not in options:
            return 'incomplete'
        sets.add(tuple(sorted(options.values())))
        picked.add(options[q['answer']])
    if len(sets) > 1:
        return 'different-options'
    return 'same-choice' if len(picked) == 1 else 'different-choice'


def variant_digest(questions):
    fields = ('id', 'stem', 'options', 'answer', 'answerVerified')
    payload = [{key: q.get(key) for key in fields} for q in questions]
    return hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()


def attach_reviews(groups, by_id, reviews):
    pending = {tuple(g['questionIds']): g for g in groups if g.get('comparison') == 'different-options'}
    totals = collections.Counter()
    for review in reviews:
        ids = tuple(review['questionIds'])
        group = pending.pop(ids, None)
        if group is None:
            raise ValueError(f'重复或失效的变式复核组 {ids}')
        questions = [by_id[qid] for qid in ids]
        if variant_digest(questions) != review['sha256']:
            raise ValueError(f'变式题目已变化，请重新核对 {ids}')
        if len(review['answers']) != len(ids) or not review['reason'].strip():
            raise ValueError(f'变式复核依据不完整 {ids}')
        numeric_only = set(review.get('numericOnly', []))
        if not numeric_only.issubset(review.get('concerns', {})):
            raise ValueError(f'仅数值匹配的题目缺少说明 {ids}')
        for q, answer in zip(questions, review['answers']):
            if answer is None:
                if q.get('answerVerified') is not False or q['id'] in numeric_only:
                    raise ValueError(f'可评分题缺少复核结果 {q["id"]}')
                totals['unassessable'] += 1
            elif answer != q['answer'] or q.get('answerVerified') is not True:
                raise ValueError(f'变式复核结果与题库不一致 {q["id"]}')
            else:
                totals['numericOnly' if q['id'] in numeric_only else 'matchingLetters'] += 1
        for qid, note in review.get('concerns', {}).items():
            if qid not in ids or not note.strip():
                raise ValueError(f'无效的变式疑点 {qid}')
            totals['concerns'] += 1
        group['review'] = {k: review[k] for k in ('answers', 'reason', 'concerns', 'numericOnly') if k in review}
    if pending:
        raise ValueError(f'缺少变式复核记录 {list(pending)}')
    return dict(totals)


def audit(root=ROOT):
    bank_raw = (root / 'dist/data/bank.json').read_bytes()
    bank = json.loads(bank_raw)
    review_data = json.loads((root / 'data/question-reviews.json').read_text())
    audit_data = json.loads((root / 'data/question-audit.json').read_text())
    formulas = json.loads((root / 'data/readable-formulas.json').read_text())['records']
    if audit_data['revision'] != bank['revision'] or audit_data['bankSha256'] != hashlib.sha256(bank_raw).hexdigest():
        raise ValueError('审计快照与当前题库不一致，请先运行 scripts/audit_questions.py')
    statuses = {row['questionId']: row['mathematics'] for row in audit_data['questions']}
    unverified_ids = {qid for qid, status in statuses.items()
                      if status in ('not-independently-recomputed', 'symbolic-result-matches-draft')}
    option_reviews = review_data.get('duplicateOptionScreening', {})
    formula_index = {key: row['version'] for key, row in formulas.items() if row['review'] == 'visually-checked-original'}

    stem_groups = collections.defaultdict(list)
    stem_answer_groups = collections.defaultdict(list)
    by_id = {question['id']: question for question in bank['questions']}
    flags = {}
    for question in bank['questions']:
        qid = question['id']
        stem = normalize(question['stem'])
        if len(stem) >= 16:
            stem_groups[stem].append(qid)
            stem_answer_groups[(stem, question['answer'])].append(qid)
        row = {'id': qid, 'label': question.get('sourceLabel', qid), 'subjectId': question.get('subjectId', ''),
               'mathStatus': statuses.get(qid, 'unknown'), 'flags': []}
        figures = figure_ids(question)
        readable = [fid for version, fid in figures if formula_index.get(fid) == version]
        row.update({'figureCount': len(figures), 'readableCount': len(readable),
                    'uncoveredFigures': [fid for version, fid in figures if formula_index.get(fid) != version]})
        if qid in option_reviews:
            row['flags'].append('duplicate-option-review')
            row['duplicateOptionStatus'] = option_reviews[qid].get('status', '')
        analysis = question.get('analysis', '')
        repeated = []
        for field in ('stem', 'analysis'):
            counts = collections.Counter(clauses(question.get(field, '')))
            repeated.extend(text for text, count in counts.items() if count > 1)
        if repeated:
            row['flags'].append('repeated-clause')
            row['repeatedClauses'] = repeated[:12]
        if '<details' in analysis and '另一份解析' in analysis:
            row['flags'].append('dual-analysis')
        if figures and readable and len(readable) < len(figures):
            row['flags'].append('partial-readable')
        if row['flags']:
            flags[qid] = row

    groups = []
    for name, source in (('stem-only', stem_groups), ('stem-and-answer', stem_answer_groups)):
        for key, ids in source.items():
            if len(ids) < 2:
                continue
            groups.append({'kind': name, 'count': len(ids), 'questionIds': sorted(ids),
                           'stem': key if isinstance(key, str) else key[0]})
    # Letter differences alone do not establish a grading conflict.
    for stem, ids in stem_groups.items():
        letters = {by_id[qid]['answer'] for qid in ids}
        if len(ids) >= 2 and len(letters) > 1:
            groups.append({'kind': 'answer-conflict', 'count': len(ids), 'questionIds': sorted(ids),
                           'stem': stem, 'answerLetters': sorted(letters)})
    groups.sort(key=lambda row: (-row['count'], row['kind'], row['stem']))

    comparisons = collections.Counter()
    for group in groups:
        if group['kind'] == 'stem-only':
            kind = option_comparison([by_id[qid] for qid in group['questionIds']])
            group['comparison'] = kind
            comparisons[kind] += 1

    unverified = [q for q in bank['questions'] if q['id'] in unverified_ids]
    def is_readable(version_fid):
        version, fid = version_fid
        return formula_index.get(fid) == version
    unverified_figures = [(q, figure_ids(q)) for q in unverified]
    unverified_with_figures = sum(1 for _, figures in unverified_figures if figures)
    readable_questions = sum(1 for _, figures in unverified_figures if any(map(is_readable, figures)))
    fully_readable = sum(1 for _, figures in unverified_figures if figures and all(map(is_readable, figures)))
    verified = {
        'unverified': 8177,
        'unverifiedWithFigures': 5494,
        'unverifiedWithoutFigures': 2683,
        'readableFormulaRecords': 363,
        'duplicateStemGroups': 69,
        'duplicateStemQuestions': 143,
        'answerConflictGroups': 32,
        'answerConflictQuestions': 65,
        'optionScreeningTotal': 87,
        'optionScreeningInScope': 41,
        'combinedSlotsInScope': 178,
    }
    summary = {
        'variantReview': attach_reviews(groups, by_id, json.loads((root / 'data/variant-reviews.json').read_text())),
        'questions': len(bank['questions']),
        'unverified': len(unverified),
        'unverifiedWithFigures': unverified_with_figures,
        'unverifiedWithoutFigures': len(unverified) - unverified_with_figures,
        'unverifiedWithReadableFormula': readable_questions,
        'unverifiedFullyReadable': fully_readable,
        'unverifiedPartiallyReadable': readable_questions - fully_readable,
        'unverifiedWithoutReadableFormula': unverified_with_figures - readable_questions,
        'readableFormulaRecords': len(formulas),
        'optionComparisons': dict(comparisons),
        'autoStemGroups': sum(1 for group in groups if group['kind'] == 'stem-only'),
        'autoStemQuestions': sum(group['count'] for group in groups if group['kind'] == 'stem-only'),
        'answerConflictCandidates': sum(1 for group in groups if group['kind'] == 'answer-conflict'),
        'answerConflictCandidateQuestions': sum(group['count'] for group in groups if group['kind'] == 'answer-conflict'),
        'sameAnswerGroups': sum(1 for group in groups if group['kind'] == 'stem-and-answer'),
        'optionScreeningTotal': len(option_reviews),
        'optionScreeningInScope': sum(1 for qid in option_reviews if qid in unverified_ids),
        'repeatedClauseQuestions': sum(1 for row in flags.values() if 'repeated-clause' in row['flags']),
        'dualAnalysisQuestions': sum(1 for row in flags.values() if 'dual-analysis' in row['flags']),
        'flaggedQuestions': len(flags),
    }
    return {
        'format': 'zhixing.transcription-audit.v1',
        'revision': bank['revision'],
        'bankSha256': hashlib.sha256(bank_raw).hexdigest(),
        'sourceUpdated': review_data['updated'],
        'scope': 'Review-only queue: no answer, grading eligibility, original image or source record is changed.',
        'verifiedBaseline': verified,
        'summary': summary,
        'groups': groups,
        'questions': [flags[qid] for qid in sorted(flags)],
    }


def markdown(report):
    s, v = report['summary'], report['verifiedBaseline']
    counts = s['optionComparisons']
    lines = ['# 转写重复与可读公式覆盖复核清单', '',
             f"题库版本 `{report['revision']}`，依据编辑记录 {report['sourceUpdated']}。", '',
             '本清单只生成复核队列，不改答案、评分资格、原题或原图。重复项必须人工确认语义与答案后再通过 `question_reviews.py` 写入。', '',
             '## 历史复核基线', '',
             '| 项目 | 数量 |', '| --- | ---: |',
             f"| 未独立复算题 | {v['unverified']} |",
             f"| 其中仍含原图 | {v['unverifiedWithFigures']} |",
             f"| 其中无图纯文本 | {v['unverifiedWithoutFigures']} |",
             f"| 已核对可读公式记录 | {v['readableFormulaRecords']} |",
             f"| 归一化题干重复 | {v['duplicateStemGroups']} 组 / {v['duplicateStemQuestions']} 题 |",
             f"| 其中需人工判答案错位（靶心） | {v['answerConflictGroups']} 组 / {v['answerConflictQuestions']} 题 |",
             f"| 重复选项筛查（全量 / 未复算范围内） | {v['optionScreeningTotal']} / {v['optionScreeningInScope']} |",
             f"| 合并复核槽位（未复算范围内） | {v['combinedSlotsInScope']} |", '',
             '## 当前题库自动筛查队列', '',
             '| 项目 | 数量 |', '| --- | ---: |',
             f"| 当前已核对的公式转写 | {s['readableFormulaRecords']} |",
             f"| 含可读公式的未复算题 | {s['unverifiedWithReadableFormula']} |",
             f"| 原图公式全部可读 | {s['unverifiedFullyReadable']} |",
             f"| 原图公式部分可读 | {s['unverifiedPartiallyReadable']} |",
             f"| 原图公式尚无可读转写 | {s['unverifiedWithoutReadableFormula']} |",
             f"| 保守题干重复组（保留图片 ID） | {s['autoStemGroups']} 组 / {s['autoStemQuestions']} 题 |",
             f"| 其中答案字母冲突候选（需人工判内容） | {s['answerConflictCandidates']} 组 / {s['answerConflictCandidateQuestions']} 题 |",
             f"| 同题干同字母子组（可能与上一行重叠） | {s['sameAnswerGroups']} 组 |",
             f"| 选项集合相同、参考内容相同 | {counts.get('same-choice',0)} 组 |",
             f"| 选项集合相同、参考内容不同 | {counts.get('different-choice',0)} 组 |",
             f"| 选项集合不同 | {counts.get('different-options',0)} 组 |",
             f"| 选项信息不足 | {counts.get('incomplete',0)} 组 |",
             f"| 相邻文本片段重复（启发式） | {s['repeatedClauseQuestions']} 题 |",
             f"| 双解析并列 | {s['dualAnalysisQuestions']} 题 |", '',
             '## 同题干复核结果', '',
             '按归一化题干分组，比较选项时保留图片 ID 和重复次数，忽略排列顺序。不同选项集合可能来自同一提问的不同版本。参考内容相同的组仍保留在 JSON 中，不自动合并。', '']
    stats = s['variantReview']
    lines += [f"选项不同的 {counts.get('different-options', 0)} 组中，{stats.get('matchingLetters', 0)} 题推得的选项字母与参考一致，"
              f"{stats.get('numericOnly', 0)} 题仅数值吻合，{stats.get('unassessable', 0)} 题无法判断。字母一致仍可能存在措辞或转写问题。本次记录不改变正式复算状态。", '',
              f"### 需回查的疑点（{stats.get('concerns', 0)} 题）", '']
    for group in report['groups']:
        for qid, note in group.get('review', {}).get('concerns', {}).items():
            lines.append(f"- `{qid}`　{note}")
    lines.append('')
    for kind, title in [('different-choice','选项相同但参考内容不同'),('incomplete','选项信息不足'),('different-options','选项不同的逐组推导')]:
        if not counts.get(kind):
            continue
        lines.extend(['### ' + title, ''])
        for group in report['groups']:
            if group.get('comparison') == kind:
                if 'review' in group:
                    review = group['review']
                    labels = []
                    for qid, answer in zip(group['questionIds'], review['answers']):
                        suffix = '（仅数值）' if qid in review.get('numericOnly', []) else ''
                        labels.append(f"`{qid}` **{answer or '无法判断'}{suffix}**")
                    lines.extend(['- ' + '、'.join(labels), '  ' + review['reason'], ''])
                else:
                    lines.append(f"- {', '.join(group['questionIds'])} · {group['stem'][:120]}")
        lines.append('')
    lines += ['## 复核方式', '',
              '1. 优先核对选项集合相同但参考内容不同的组。历史复核基线与自动筛查采用不同规则，分别保留。',
              '2. 逐题查看重复选项的原图和原始解析。',
              '3. 选项不同的组逐题复核后写入 `data/variant-reviews.json`。题干、选项、答案或评分标记变化时，重新核对后用 `variant_digest` 更新摘要。',
              '4. 文本片段重复与双解析只作线索，确认是否改变题意后再决定是否合并。',
              '5. 图片转 LaTeX 仅采用 `data/readable-formulas.json` 中视觉核对过的公式；其余保持原图。',
              '6. 重新生成：`python3 scripts/transcription_audit.py`。']
    return '\n'.join(lines) + '\n'


def publish(check=False, root=ROOT):
    report = audit(root)
    json_text = json.dumps(report, ensure_ascii=False, indent=2) + '\n'
    doc_text = markdown(report)
    json_path, doc_path = root / 'data/transcription-duplicates.json', root / 'docs/TRANSCRIPTION_DUPLICATES.md'
    if check:
        if not json_path.exists() or json_path.read_text() != json_text or not doc_path.exists() or doc_path.read_text() != doc_text:
            raise ValueError('转写复核清单与当前题库不一致，请运行 scripts/transcription_audit.py')
    else:
        json_path.write_text(json_text)
        doc_path.write_text(doc_text)
    return report['summary']


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    print(json.dumps(publish(args.check), ensure_ascii=False, indent=2))
