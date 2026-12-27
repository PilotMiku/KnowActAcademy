"""Validate final-exam provenance and publish the original scanned PDFs."""
from concurrent.futures import ProcessPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import re
import shutil

import fitz
from PIL import Image

from final_exam_scan import clean_scan

DIRECTORY = 'question-bank/期末考试/'
SOURCE_ID = re.compile(r'[a-f0-9]{16}')
PAPER_ID = re.compile(r'(calculus|linear)-\d{4}-\d{4}(?:-(?:spring|fall))?(?:-[ab])?')
PARTS = {'paper', 'answers', 'combined', 'solutions'}


def load_exam_sources(root):
    registry = root / 'data/final-exam-sources.json'
    if not registry.exists():
        return {}
    data = json.loads(registry.read_text())
    if data.get('format') != 'zhixing.final-exam-sources.v1':
        raise ValueError('期末真题来源格式不支持')
    sources, paths = {}, set()
    for source in data['sources']:
        path, digest, pages = (source[key] for key in ('path', 'sha256', 'pages'))
        relative = Path(path)
        identity = digest[:16]
        if (not path.startswith(DIRECTORY) or relative.as_posix() != path
                or '..' in relative.parts or len(relative.parts) != 3 or relative.suffix != '.pdf'
                or not (root / path).resolve().is_relative_to((root / DIRECTORY).resolve())
                or not re.fullmatch(r'[a-f0-9]{64}', digest)
                or path in paths or identity in sources or type(pages) is not int or pages < 1):
            raise ValueError(f'期末真题来源无效：{path}')
        sources[identity] = source
        paths.add(path)
    return sources


def check_transcriptions(root, site):
    sources = load_exam_sources(root)
    if not sources:
        return {'papers': 0, 'sources': 0, 'pages': 0}
    catalog = json.loads((site / 'data/final-exams.json').read_text())
    if catalog.get('format') != 'zhixing.final-exams.v1':
        raise ValueError('期末真题目录格式不支持')
    expected = {(identity, number) for identity, source in sources.items()
                for number in range(1, source['pages'] + 1)}
    seen_pages, seen_papers = set(), set()
    for paper in catalog['papers']:
        identity = paper['id']
        if (not PAPER_ID.fullmatch(identity) or identity in seen_papers
                or not SOURCE_ID.fullmatch(paper['revision'])
                or not identity.startswith(f"{paper['subject']}-{paper['year']}")
                or paper['term'] not in {'', 'spring', 'fall'} or paper['version'] not in {'', 'A', 'B'}
                or not paper['parts'] or not paper['parts'].keys() <= PARTS
                or not {'paper', 'combined'}.intersection(paper['parts'])):
            raise ValueError(f'期末真题目录有重复或无效条目：{identity}')
        seen_papers.add(identity)
        payload = (site / 'final-exams' / f"{identity}.{paper['revision']}.json").read_bytes()
        if sha256(payload).hexdigest()[:16] != paper['revision']:
            raise ValueError(f'期末真题转写摘要不符：{identity}')
        body = json.loads(payload)
        if body['id'] != identity or body['parts'].keys() != paper['parts'].keys():
            raise ValueError(f'目录与转写稿不匹配：{identity}')
        if 'solutions' in body['parts']:
            original_pages = [(page['source'], page['number']) for page in body['parts'].get('paper', [])]
            solution_pages = [(page['source'], page['number']) for page in body['parts']['solutions']]
            if 'answers' in body['parts'] or not original_pages or solution_pages != original_pages:
                raise ValueError(f'自编答案与题面不匹配：{identity}')
        for kind, pages in body['parts'].items():
            if len(pages) != paper['parts'][kind] or not pages:
                raise ValueError(f'目录与转写页数不匹配：{identity}/{kind}')
            for page in pages:
                key = (page['source'], page['number'])
                if key not in expected or (kind != 'solutions' and key in seen_pages) or not any(page['columns']):
                    raise ValueError(f'期末真题页码重复、越界或未扫描：{identity}/{key}')
                for column in page['columns']:
                    for line in column:
                        for mode, value, *fallback in line:
                            if (mode not in {'t', 'm', 'r', 'u', 'fig'} or not isinstance(value, str)
                                    or mode == 'fig' and (len(line) != 1 or not value.strip())
                                    or page.get('reviewed') and mode in {'r', 'u'}
                                    or len(fallback) != (1 if mode in {'u', 'fig'} else 0)
                                    or fallback and (len(fallback[0]) > 500_000
                                                     or not re.fullmatch(r'[A-Za-z0-9+/]+={0,2}', fallback[0]))):
                                raise ValueError(f'期末真题内容格式无效：{identity}/{key}')
                if kind != 'solutions':
                    seen_pages.add(key)
    if seen_pages != expected:
        raise ValueError(f'期末真题转写未覆盖全部原件：{len(expected - seen_pages)} 页')
    return {'papers': len(seen_papers), 'sources': len(sources), 'pages': len(seen_pages)}


def publish_exam_pdf(job):
    source, target, count, mark_assets, first_page_marks = job
    target.mkdir()
    shutil.copyfile(source, target.with_suffix('.pdf'))
    templates = {}
    for orientation in ('landscape', 'portrait'):
        with Image.open(mark_assets / f'{orientation}.png') as template:
            templates[orientation] = template.convert('L')
    with fitz.open(source) as pdf:
        if len(pdf) != count:
            raise ValueError(f'期末真题原件页数不匹配：{source}')
        for i, page in enumerate(pdf, 1):
            scale = 1850 / max(page.rect.width, page.rect.height)
            pixels = page.get_pixmap(matrix=fitz.Matrix(scale, scale), colorspace=fitz.csRGB, alpha=False)
            image = Image.frombytes('RGB', (pixels.width, pixels.height), pixels.samples)
            if first_page_marks is not None:
                diagonal = templates['landscape' if image.width > image.height else 'portrait']
                clean_scan(image, diagonal, first_page_marks if i == 1 else ())
            image.save(target / f'{i}.webp', quality=90, method=2)


def publish_exam_sources(root, site, workers):
    statistics = check_transcriptions(root, site)
    sources = load_exam_sources(root)
    if sources:
        destination = site / 'final-exam-source'
        destination.mkdir()
        mark_assets = root / 'data/final-exam-marks'
        first_pages = json.loads((mark_assets / 'first-page.json').read_text())
        jobs = [(root / source['path'], destination / identity, source['pages'],
                 mark_assets, first_pages.get(identity))
                for identity, source in sources.items()]
        with ProcessPoolExecutor(max_workers=workers) as pool:
            for _ in pool.map(publish_exam_pdf, jobs):
                pass
    return statistics


def verify_exam_sources(root, site):
    statistics = check_transcriptions(root, site)
    for identity, source in load_exam_sources(root).items():
        content = (site / 'final-exam-source' / f'{identity}.pdf').read_bytes()
        if sha256(content).hexdigest() != source['sha256']:
            raise ValueError('发布的期末真题 PDF 与原件不符：' + source['path'])
        for number in range(1, source['pages'] + 1):
            with Image.open(site / 'final-exam-source' / identity / f'{number}.webp') as image:
                image.verify()
    return statistics
