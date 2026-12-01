"""Publish all scanned pages as source-linked OCR drafts for the final-exam bank."""
from base64 import b64encode
from collections import Counter
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
import subprocess

import fitz
from PIL import Image

CACHE = Path(__file__).resolve().parents[2] / '.cache/final-exam-ocr'
ROOT = CACHE.parents[1]
SOURCE = ROOT / 'question-bank/期末考试'
# The printed cover sometimes supplies labels omitted by the filename.
COVER_LABELS = {
    'calculus-2023-2024': {'term': 'fall', 'version': 'B'},
    'linear-2019-2020-fall': {'version': 'A'},
    'linear-2022-2023-fall': {'version': 'A'},
    'linear-2022-2023-spring': {'version': 'B'},
}
# Source page numbers at which the separately printed answer key starts.
SEPARATE_KEYS = {
    **{f'calculus-{year}-{year + 1}': 3 for year in range(2003, 2012)},
    'linear-2019-2020-fall': 2,
}
REVIEWED_PAGES = {
    'af2075d0abb146ae5c18bbe1f74a11838bb220e119ad388718354786a10d3ce6': 'calculus-2024-2025-b',
    '617d48ac2814fca9879ee453dfe9ec8d6586d366d0ab91ed08b842aada5eea10': 'calculus-2023-2024',
    '2e56d25d95817db89d9806d52f5c7f0bda6a4029ebcea61cd0829a4fc4c242a8': 'linear-2022-2023-fall',
}



def write_json(path, value):
    temporary = path.with_suffix('.tmp')
    temporary.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')) + '\n')
    temporary.replace(path)


def read_pdf(path):
    match = re.fullmatch(
        r'东大(?P<subject>高数\(上\)|线代)(?P<year>\d{4}-\d{4})(?P<term>春|秋季?)?期末试卷'
        r'(?P<role>答案|\+答案|\(含答案\))?(?:\((?P<version>[AB])卷\))?\.pdf', path.name)
    if not match:
        raise ValueError('未登记的期末试卷命名：' + path.name)
    group = match.groupdict()
    subject = 'calculus' if group['subject'] == '高数(上)' else 'linear'
    term = {'春': 'spring', '秋': 'fall', '秋季': 'fall', None: ''}[group['term']]
    version = group['version'] or ''
    paper_id = '-'.join(part for part in (subject, group['year'], term, version.lower()) if part)
    paper = {'id': paper_id, 'subject': subject, 'year': group['year'], 'term': term, 'version': version, **COVER_LABELS.get(paper_id, {})}
    digest = sha256(path.read_bytes()).hexdigest()
    with fitz.open(path) as doc:
        pages = len(doc)
    source = {'path': path.relative_to(ROOT).as_posix(), 'sha256': digest, 'pages': pages}
    role = 'paper' if not group['role'] else 'answers' if group['role'] == '答案' else 'combined'
    return paper, source, role


def page_roles(paper, source, role):
    count = source['pages']
    first_answer = SEPARATE_KEYS.get(paper['id']) if role == 'combined' else None
    if first_answer:
        if count < first_answer:
            raise ValueError('合订卷页数与已核对的题答分界不符：' + source['path'])
        return [('paper' if i < first_answer else 'answers', i) for i in range(1, count + 1)]
    return [(role, i) for i in range(1, count + 1)]


def reviewed_columns():
    directory = Path(__file__).with_name('final-exam-reviewed')
    return {digest: [[[['m' if i % 2 else 't', token] for i, token in enumerate(line.split('$')) if token]
                      for line in (directory / (paper + '.md')).read_text().splitlines() if line]]
            for digest, paper in REVIEWED_PAGES.items()}


def read_formulas(reviewed):

    formulas = {row['id']: row for row in map(json.loads, (CACHE / 'formulas.jsonl').read_text().splitlines())}
    reviewed_math = {text for page in reviewed.values() for column in page for line in column
                     for mode, text in line if mode == 'm'}
    normal = sorted(reviewed_math | {row['text'] for row in formulas.values() if row['text'] and not row['truncated']})
    render = subprocess.run(
        ['node', str(ROOT / 'experiments/pdf-documents/check_latex.cjs')],
        input=json.dumps(normal, ensure_ascii=False), capture_output=True, text=True, check=True)
    errors = json.loads(render.stdout)
    if any(errors[text] for text in reviewed_math):
        raise ValueError('已人工核对的公式存在 LaTeX 语法错误')
    return formulas, errors


def original_formula(identity):
    with Image.open(CACHE / 'crops' / (identity + '.png')) as bitmap:
        bitmap.thumbnail((950, 190), Image.Resampling.LANCZOS)
        output = BytesIO()
        bitmap.save(output, 'WEBP', quality=88, method=2)
    return b64encode(output.getvalue()).decode('ascii')


def convert_columns(record, formulas, errors):
    def convert(token):
        if token['kind'] == 'text':
            return ['t', token['text']]
        result = formulas[token['id']]
        text = result['text']
        if not text or result['truncated'] or errors.get(text) or '$' in text or re.search(r'\\(?:\)|\])', text):
            return ['u', text, original_formula(token['id'])]
        if result['confidence'] < .82 or result['minimumTokenConfidence'] < .35:
            return ['r', text]
        return ['m', text]
    return [[[convert(token) for token in line] for line in col] for col in record['columns']]


def main():
    sources, catalog, bodies = [], {}, {}
    reviewed = reviewed_columns()
    formulas, errors = read_formulas(reviewed)
    counts = Counter()
    for path in sorted(SOURCE.glob('*.pdf')):
        paper, source, role = read_pdf(path)
        identity, digest = paper['id'], source['sha256']
        parts = bodies.setdefault(identity, {})
        catalog[identity] = paper
        sources.append(source)
        for kind, number in page_roles(paper, source, role):
            record = json.loads((CACHE / 'pages' / f'{digest}-{number}.json').read_text())
            verified = number == 1 and digest in reviewed
            columns = reviewed[digest] if verified else convert_columns(record, formulas, errors)
            page = {'source': digest[:16], 'number': number, 'columns': columns}
            if verified:
                page['reviewed'] = True
                counts['reviewedPages'] += 1
            modes = Counter(token[0] for column in columns for line in column for token in line)
            counts['textBlocks'] += modes['t']
            counts['renderableFormulas'] += modes['m'] + modes['r']
            counts['uncertainFormulas'] += modes['r']
            counts['unrenderableFormulas'] += modes['u']
            parts.setdefault(kind, []).append(page)
            counts['pages'] += 1

    body_dir = ROOT / 'dist/final-exams'
    body_dir.mkdir(exist_ok=True)
    papers = []
    for identity, paper in sorted(catalog.items(), reverse=True):
        body = {'id': identity, 'parts': bodies[identity]}
        encoded = json.dumps(body, ensure_ascii=False, separators=(',', ':')) + '\n'
        revision = sha256(encoded.encode()).hexdigest()[:16]
        write_json(body_dir / f'{identity}.{revision}.json', body)
        papers.append({**paper, 'parts': {kind: len(value) for kind, value in body['parts'].items()}, 'revision': revision})
    published = {f"{row['id']}.{row['revision']}.json" for row in papers}
    for path in body_dir.glob('*.json'):
        if path.name not in published:
            path.unlink()
    write_json(ROOT / 'data/final-exam-sources.json', {'format': 'zhixing.final-exam-sources.v1', 'sources': sources})
    write_json(ROOT / 'dist/data/final-exams.json', {'format': 'zhixing.final-exams.v1', 'papers': papers})
    write_json(CACHE / 'report.json', {'papers': len(catalog), 'sources': len(sources), **counts})
    print({'papers': len(catalog), 'sources': len(sources), **counts})


if __name__ == '__main__':
    main()
