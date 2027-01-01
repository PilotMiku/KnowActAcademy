"""Build the review inventory from the same sources as the published bank."""
import argparse
from collections import Counter, defaultdict
import csv
from hashlib import sha256
import io
import json
from pathlib import Path
import re
import subprocess

from course_packs import compose_bank
from question_evidence import LABELS
from transcription_audit import figure_ids
from validate_b00_units import validated

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'deliverables/review'
PENDING = 'not-independently-recomputed'


def load(path):
    return json.loads((ROOT / path).read_text(encoding='utf-8'))


def site_stars(questions):
    # Use the site's own precedence and source-version checks, without personal data.
    script = """
    import {readFileSync} from 'node:fs';
    import {questionGuidance} from './dist/question-guidance.mjs';
    const questions = JSON.parse(readFileSync(0, 'utf8'));
    console.log(JSON.stringify(questions.map(q => {
      const {stars, origin} = questionGuidance(q);
      return [stars,origin];
    })));
    """
    payload = [{'id': q['id'], 'source': q['source']} for q in questions]
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', script],
                                             cwd=ROOT, input=json.dumps(payload), text=True))


def as_csv(rows):
    stream = io.StringIO()
    writer = csv.DictWriter(stream, fieldnames=list(rows[0]), lineterminator='\n')
    writer.writeheader()
    writer.writerows(rows)
    return stream.getvalue()


def inventory():
    base = load('dist/data/bank.json')
    bank, _ = compose_bank(base)
    audit = load('data/question-audit.json')
    # An OCR-based symbolic match does not establish the options or a unique answer.
    evidence = {a['questionId']: PENDING if a['mathematics'] == 'symbolic-result-matches-draft'
                else a['mathematics'] for a in audit['questions']}
    if (audit['bankSha256'] != sha256((ROOT / 'dist/data/bank.json').read_bytes()).hexdigest()
            or evidence.keys() != {q['id'] for q in base['questions']}):
        raise ValueError('题库与审计不一致，请先更新逐题审计')
    numeric = load('data/independent-recompute.json')
    if numeric['bankRevision'] != base['revision']:
        raise ValueError('独立复算报告过期')
    auxiliary = defaultdict(list)
    for row in audit['questions']:
        if row['mathematics'] == 'symbolic-result-matches-draft':
            auxiliary[row['questionId']].append('符号筛查与草稿相符')
    for row in numeric['rows']:
        auxiliary[row['id']].append('数值-' + row['verdict'])
    for review in load('data/variant-reviews.json'):
        for qid in review['questionIds']:
            auxiliary[qid].append('变式复核')
    ratings = {}
    for file in sorted((ROOT / 'data/difficulty-reviews').glob('*.json')):
        for r in load(file)['ratings']:
            if r['id'] in ratings or r['id'] not in evidence:
                raise ValueError(f"复评题号重复或失效 {r['id']}")
            ratings[r['id']] = r
    calibration = {}
    for unit, (_, checks, stars) in validated().items():
        for check, rating in zip(checks, stars):
            calibration[check['id']] = f"{unit}/{check['status']}/{rating['newStar']}星"
    formulas = {(r['version'], fid) for fid, r in load('data/readable-formulas.json')['records'].items()
                if r['review'] == 'visually-checked-original' and r['latex'].strip()}
    aliases = []
    for old, item in sorted(bank['questionAliases'].items()):
        target = item['id']
        aliases.append(dict(原题号=old, 保留题号=target, 原ABCD对应=item['options'],
                            原审计=LABELS[evidence[old]], 原复评星=ratings.get(old, {}).get('stars'),
                            保留题复评星=ratings.get(target, {}).get('stars'), B00=calibration.get(old)))
    chapters = {}
    for subject in bank['subjects']:
        for chapter in subject['chapters']:
            for section in [chapter, *chapter.get('children', [])]:
                chapters[subject['id'], section['id']] = (subject['name'], chapter['name'], section['name'])
    groups = defaultdict(list)
    images, pending_images = set(), set()
    for q, (stars, origin) in zip(bank['questions'], site_stars(bank['questions'])):
        qid, source = q['id'], q['source']
        subject, chapter, section = chapters[q['subjectId'], q['chapterId']]
        pack = source['format'] == 'pack'
        status = None if pack else evidence[qid]
        review = ratings.get(qid, {})
        rated = review.get('status') == 'reviewed' and review.get('stars') in range(1, 6)
        figures = set(figure_ids(q))
        missing = figures - formulas
        images.update(figures)
        pending_images.update(missing)
        diagrams = set(re.findall(r'<img\b[^>]*src="([^"]+)"', q['stem'] + q['analysis'] + q['answer'])) if pack else set()
        steps = []
        if review.get('status') == 'needs_review':
            steps.append('查疑点')
        if status in ('confirmed-source-defect', 'prior-review-only'):
            steps.append('找原件')
        if status == 'previous-authored-derivation':
            steps.append('复核推导')
        if missing:
            steps.append('核图')
        if diagrams:
            steps.append('核示意图')
        if status == PENDING or pack:
            steps.append('复算' if not pack else '核解答')
        if not rated:
            steps.append('复评')
        if qid in calibration:
            steps.append('审B00')
        if rated and stars != review['stars']:
            steps.append('对星级')
        groups[q['subjectId'], chapter].append(dict(
            题号=qid, 科目=subject, 章=chapter, 节=section, 题签=q['sourceLabel'],
            工作='|'.join(steps), 复算证据=LABELS[status] if status else '课程包自评',
            辅助记录='|'.join(auxiliary[qid]), 网站星=stars, 展示来源=origin,
            复评星=review.get('stars') if rated else None, 复评状态=review.get('status', '无记录'),
            B00=calibration.get(qid), 数学图=len(figures), 待核图=len(missing), 示意图=len(diagrams),
            来源=source.get('file') or source.get('ref'), 页=source.get('page')))
    rows = []
    for index, ((sid, chapter), group) in enumerate(groups.items(), 1):
        for i, row in enumerate(group):
            rows.append({'批次': f'{sid[:3]}-{index:02}-{i//10+1:03}', **row})
    if len(set(r['题号'] for r in rows)) != len(bank['questions']):
        raise ValueError('发布题号缺失或重复')
    return rows, aliases, bank['revision'], len(images), len(pending_images)


def summary(rows, aliases, revision, images, pending):
    def counts(group):
        work = Counter(s for r in group for s in r['工作'].split('|'))
        return [len(group), work['复算'], work['核解答'], work['找原件'], work['复评'],
                sum('复算' in r['工作'] and '复评' in r['工作'] for r in group),
                work['核图'], work['对星级']]

    def table(key):
        groups = defaultdict(list)
        for r in rows:
            groups[r[key] if key == '科目' else r['科目'] + ' · ' + r[key]].append(r)
        yield '| 范围 | 总题 | 待复算 | 待核解答 | 找原件 | 待复评 | 复算和复评都缺 | 待核图题 | 星级差异 |'
        yield '|---|---:|---:|---:|---:|---:|---:|---:|---:|'
        for name, group in [*groups.items(), ('合计', rows)]:
            yield '| ' + ' | '.join(map(str, [name, *counts(group)])) + ' |'

    n = len(rows)
    rated = sum(r['复评状态'] == 'reviewed' and bool(r['复评星']) for r in rows)
    lines = [
        '# 全库校对清单', '',
        '[逐题 CSV](questions.csv) · [重复题映射](aliases.csv) · [执行手册](GOAL.md) · [B00 校准](../batches/B00/summary.md)', '',
        f'发布版本 `{revision}`，共 {n:,} 题。另列 {len(aliases)} 个已合并题号。批次按章分组，每组最多 10 题。', '',
        '## 按科目查工作量', '', *table('科目'), '',
        f"共 {len(set(r['批次'] for r in rows))} 批。按章筛选「工作」含「复算」的题号续做。单独的符号筛查结果保留在辅助记录中。", '',
        '只查网站还没有星级的题，筛选「展示来源」为「待标注」。要找还没做过有效批次复评的题，筛选「工作」包含「复评」。', '',
        '各列可以重叠。筛选 CSV 的「工作」列领取任务，同一题的多项工作可一起处理。', '',
        '## 证据与缺口', '',
    ]
    for field in ['复算证据', '展示来源', '复评状态']:
        stats = Counter(r[field] for r in rows)
        names = {'reviewed': '已复评', 'needs_review': '待解决疑点'}
        lines.append('- ' + field + '包括' + '、'.join(f'{names.get(k, k)} {v:,} 题' for k,v in stats.items()) + '。')
    lines.extend([
        f'- 现有 {rated:,} 道保留题有有效批次复评。网站星级和批次星级分别记录，星级差异需要审定。',
        f'- 数学图按版本和图号去重共 {images:,} 张，{images-pending:,} 张有核准转写，{pending:,} 张待分类或核图。示意图另计。',
        f"- B00 已完成记录中 {sum(bool(r['B00']) for r in rows)} 条对应保留题，{sum(bool(a['B00']) for a in aliases)} 条对应旧题号。均保留为草稿。",
        '', '## 优先核查', '',
        '| 批次 | 题号 | 依据 |', '|---|---|---|',
        *(f"| {r['批次']} | `{r['题号']}` | {r['B00'] or r['复评状态']} |"
          for r in rows if '查疑点' in r['工作'] or 'MISMATCH' in (r['B00'] or '')),
        '', '## 按章领取', '', *table('章'), '',
        '运行 `python3 scripts/review_queue.py --check` 检查清单是否过期。更新上游证据后去掉 `--check` 重建。', ''
    ])
    return '\n'.join(lines)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    snapshot = inventory()
    for name, text in [('questions.csv', as_csv(snapshot[0])), ('aliases.csv', as_csv(snapshot[1])),
                       ('README.md', summary(*snapshot))]:
        path = OUT / name
        if args.check:
            if not path.exists() or path.read_bytes() != text.encode():
                raise SystemExit(f'清单过期 {name}')
        else:
            path.write_text(text, encoding='utf-8')
        print(name, len(text.splitlines()), '行')
