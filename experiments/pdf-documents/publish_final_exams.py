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
    'calculus-2024-2025-a': {'term': 'fall'},
    'calculus-2025-2026-a': {'term': 'fall'},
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
    'af2075d0abb146ae5c18bbe1f74a11838bb220e119ad388718354786a10d3ce6': ('calculus-2024-2025-b',),
    '617d48ac2814fca9879ee453dfe9ec8d6586d366d0ab91ed08b842aada5eea10': ('calculus-2023-2024',),
    '2e56d25d95817db89d9806d52f5c7f0bda6a4029ebcea61cd0829a4fc4c242a8': ('linear-2022-2023-fall',),
    '6cb44b9c6157be6a015d160311c8e7d46552f3870e9d6810a3f1823eb598c694':
        tuple(f'calculus-2024-2025-a-{page}' for page in range(1, 4)),
    'ca28799df97de5d5d14fc2e40c09b1e1c255bc488fc771899b1f7c07ffd967e5':
        tuple(f'linear-2025-2026-fall-{page}' for page in range(1, 3)),
    '6abe54d50149c83ecc83de189407c7a3d146f9186ec39e9df732319c71f5fcc3': ('calculus-2025-2026-a-1',),
    'db41eda2cf710bfad4c53dbb4a7601df757560473cc96f273c3c557847ed0b6d':
        tuple(f'calculus-2025-2026-a-answers-{page}' for page in range(1, 13)),
}



def write_json(path, value):
    temporary = path.with_suffix('.tmp')
    temporary.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')) + '\n')
    temporary.replace(path)


def read_pdf(path):
    match = re.fullmatch(
        r'东大(?P<subject>高数\(上\)|线代)(?P<year>\d{4}-\d{4})(?P<term>春|秋季?)?期末试卷'
        r'(?:\((?P<leading>[AB])卷\))?(?P<role>参考答案|答案|\+答案|\(含答案\))?'
        r'(?:\((?P<trailing>[AB])卷\))?\.pdf', path.name)
    if not match:
        raise ValueError('未登记的期末试卷命名：' + path.name)
    group = match.groupdict()
    subject = 'calculus' if group['subject'] == '高数(上)' else 'linear'
    term = {'春': 'spring', '秋': 'fall', '秋季': 'fall', None: ''}[group['term']]
    version = group['leading'] or group['trailing'] or ''
    paper_id = '-'.join(part for part in (subject, group['year'], term, version.lower()) if part)
    paper = {'id': paper_id, 'subject': subject, 'year': group['year'], 'term': term, 'version': version, **COVER_LABELS.get(paper_id, {})}
    digest = sha256(path.read_bytes()).hexdigest()
    with fitz.open(path) as doc:
        pages = len(doc)
    source = {'path': path.relative_to(ROOT).as_posix(), 'sha256': digest, 'pages': pages}
    role = 'paper' if not group['role'] else 'answers' if group['role'] in {'答案', '参考答案'} else 'combined'
    return paper, source, role


def page_roles(paper, source, role):
    count = source['pages']
    first_answer = SEPARATE_KEYS.get(paper['id']) if role == 'combined' else None
    if first_answer:
        if count < first_answer:
            raise ValueError('合订卷页数与已核对的题答分界不符：' + source['path'])
        return [('paper' if i < first_answer else 'answers', i) for i in range(1, count + 1)]
    return [(role, i) for i in range(1, count + 1)]


def read_columns(path):
    lines = []
    for number, line in enumerate(path.read_text().splitlines(), 1):
        if not line.strip():
            continue
        tokens = line.split('$')
        if len(tokens) % 2 == 0 or not all(tokens[1::2]):
            raise ValueError(f'公式分隔符错误：{path.name}:{number}')
        lines.append([['m' if index % 2 else 't', token]
                      for index, token in enumerate(tokens) if token])
    if not lines:
        raise ValueError('转写内容为空：' + path.name)
    return [lines]


def read_formulas(reviewed):
    formulas = {row['id']: row for row in map(json.loads, (CACHE / 'formulas.jsonl').read_text().splitlines())}
    reviewed_math = {token[1] for page in reviewed for column in page for line in column
                     for token in line if token[0] == 'm'}
    normal = sorted(reviewed_math | {row['text'] for row in formulas.values() if row['text'] and not row['truncated']})
    render = subprocess.run(
        ['node', str(ROOT / 'experiments/pdf-documents/check_latex.cjs')],
        input=json.dumps(normal, ensure_ascii=False), capture_output=True, text=True, check=True)
    errors = json.loads(render.stdout)
    for text in sorted(reviewed_math):
        if errors[text]:
            raise ValueError(f'人工编写的公式存在 LaTeX 语法错误：{text}，{errors[text]}')
    return formulas, errors


def original_formula(identity):
    with Image.open(CACHE / 'crops' / (identity + '.png')) as bitmap:
        bitmap.thumbnail((950, 190), Image.Resampling.LANCZOS)
        output = BytesIO()
        bitmap.save(output, 'WEBP', quality=88, method=2)
    return b64encode(output.getvalue()).decode('ascii')


# These repeated OCR blocks come from the publisher's overprint and promos.
MARK_FRAGMENTS = {
    'NEU', 'VEU', '台帮', '台邦', '助', '合集最后新加', '《无穷级数》',
    '第1~6章', '第7章线性空间与线性变换',
}
MARK_TEXT = re.compile(
    r'《?东大(?:高数|线代)速成课》?|[5５]小时速通(?:高数|线代)|'
    r'获取更多(?:高数|线代)资料|东大学习互助平台|公众号[:：]?NEU学习帮|'
    r'QQ(?:群)?[:：]?780307222|(?:B站|抖音)[:：]?翰林苑长'
)


def clean_text(text):
    text = MARK_TEXT.sub('', text).strip()
    return '' if text in MARK_FRAGMENTS else text


def convert_columns(record, formulas, errors):
    def convert(token):
        if token['kind'] == 'text':
            text = clean_text(token['text'])
            return ['t', text] if text else None
        result = formulas[token['id']]
        text = result['text']
        if not text or result['truncated'] or errors.get(text) or '$' in text or re.search(r'\\(?:\)|\])', text):
            return ['u', text, original_formula(token['id'])]
        if result['confidence'] < .82 or result['minimumTokenConfidence'] < .35:
            return ['r', text]
        return ['m', text]
    columns = []
    for column in record['columns']:
        lines = []
        for line in column:
            tokens = [result for token in line if (result := convert(token)) is not None]
            if tokens:
                lines.append(tokens)
        if lines:
            columns.append(lines)
    return columns


def main():
    sources, catalog, bodies = [], {}, {}
    review_dir = Path(__file__).with_name('final-exam-reviewed')
    reviewed = {(digest, number): read_columns(review_dir / f'{name}.md')
                for digest, names in REVIEWED_PAGES.items() for number, name in enumerate(names, 1)}
    solution_dir = Path(__file__).with_name('final-exam-solutions')
    solutions = {}
    for path in sorted(solution_dir.glob('*.md')):
        identity, number = path.stem.rsplit('-', 1)
        solutions.setdefault(identity, {})[int(number)] = read_columns(path)
    formulas, errors = read_formulas([
        *reviewed.values(),
        *(columns for solution in solutions.values() for columns in solution.values()),
    ])
    counts = Counter()
    for path in sorted(SOURCE.glob('*.pdf')):
        paper, source, role = read_pdf(path)
        identity, digest = paper['id'], source['sha256']
        parts = bodies.setdefault(identity, {})
        catalog[identity] = paper
        sources.append(source)
        for kind, number in page_roles(paper, source, role):
            verified = (digest, number) in reviewed
            record = None if verified else json.loads((CACHE / 'pages' / f'{digest}-{number}.json').read_text())
            columns = reviewed[digest, number] if verified else convert_columns(record, formulas, errors)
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
    if not body_dir.exists():
        body_dir.mkdir()
    for identity, answers in solutions.items():
        parts = bodies[identity]
        paper_pages = parts.get('paper', [])
        if 'answers' in parts or set(answers) != {page['number'] for page in paper_pages}:
            raise ValueError('自编答案需对应完整的无答案试卷：' + identity)
        parts['solutions'] = [{'source': page['source'], 'number': page['number'],
                               'columns': answers[page['number']]} for page in paper_pages]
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
