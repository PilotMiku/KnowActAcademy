"""Batch re-OCR CET6 analysis PDFs with the column-aware extractor.

Results are written as JSON files under ``artifacts/cet-two-column-ocr/`` so
that every accepted key can be audited against its original OCR evidence.
Only PDFs listed in ``TARGETS`` are processed; nothing is merged into the
published answer-key files by this script.

Usage::

    .cache/ocr-venv/bin/python scripts/ocr_two_column_batch.py
    .cache/ocr-venv/bin/python scripts/ocr_two_column_batch.py --only 2022.12-1
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Dict, List, Optional, Sequence

from ocr_two_column_answers import build_result, parse_pages

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / 'artifacts/cet-two-column-ocr'
SOURCE_ROOT = ROOT / '四六级原始资料/六级真题'

# (label, level, date, set number, PDF relative path or glob, 1-based pages)
TARGETS: List[Dict[str, str]] = [
    {'label': '2024.12-1', 'level': 'cet6', 'date': '2024.12', 'set': '1',
     'pdf': '2024.12/答案解析/2024.12英语六级解析第1套.pdf', 'pages': '2-7'},
    {'label': '2024.12-2', 'level': 'cet6', 'date': '2024.12', 'set': '2',
     'pdf': '2024.12/答案解析/2024.12英语六级解析第2套.pdf', 'pages': '2-7'},
    {'label': '2022.06-1', 'level': 'cet6', 'date': '2022.06', 'set': '1',
     'pdf': '2022.06/答案解析/2022.06英语六级考试第1套解析.pdf', 'pages': '2-7', 'mode': 'text'},
    {'label': '2022.06-2', 'level': 'cet6', 'date': '2022.06', 'set': '2',
     'pdf': '2022.06/答案解析/2022.06英语六级真题解析第2套*.pdf', 'pages': '2-7'},
    {'label': '2022.09-1', 'level': 'cet6', 'date': '2022.09', 'set': '1',
     'pdf': '2022.09/答案解析/2022.09英语六级解析全3套.pdf', 'pages': '1-6', 'mode': 'consensus'},
    {'label': '2022.12-1', 'level': 'cet6', 'date': '2022.12', 'set': '1',
     'pdf': '2022.12/答案解析/2022.12六级真题第1套答案及详解.pdf', 'pages': '2-7'},
    {'label': '2022.12-2', 'level': 'cet6', 'date': '2022.12', 'set': '2',
     'pdf': '2022.12/答案解析/2022.12六级真题第2套答案及详解.pdf', 'pages': '2-7'},
    {'label': '2023.06-1', 'level': 'cet6', 'date': '2023.06', 'set': '1',
     'pdf': '2023.06/答案解析/2023.06六级真题第1套详解.pdf', 'pages': '2-7'},
    {'label': '2023.06-2', 'level': 'cet6', 'date': '2023.06', 'set': '2',
     'pdf': '2023.06/答案解析/2023.06六级真题第2套详解.pdf', 'pages': '2-6'},
]


def resolve_pdf(relative: str) -> Path:
    """Resolve a target path, allowing ``*`` in filenames with stray spaces."""
    direct = SOURCE_ROOT / relative
    if direct.is_file():
        return direct
    matches = sorted(SOURCE_ROOT.glob(relative))
    if not matches:
        raise FileNotFoundError(f'找不到解析 PDF: {SOURCE_ROOT / relative}')
    return matches[0]


def run(labels: Optional[Sequence[str]] = None) -> List[Dict[str, object]]:
    """OCR every selected target and write one JSON result per set."""
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    import fitz

    summaries: List[Dict[str, object]] = []
    for target in TARGETS:
        if labels and target['label'] not in labels:
            continue
        pdf = resolve_pdf(target['pdf'])
        document = fitz.open(pdf)
        pages = parse_pages(target['pages'], len(document))
        document.close()
        result = build_result(pdf, pages, dump_dir=OUT_DIR / 'columns',
                              mode=target.get('mode', 'ocr'))
        payload = {
            'label': target['label'],
            'level': target['level'],
            'date': target['date'],
            'set': target['set'],
            'pdf': str(pdf.relative_to(ROOT)),
            'pages': result['pages'],
            'key': result['key'],
            'section_found': result['section_found'],
            'mode': result['mode'],
            'source_by_question': result['source_by_question'],
            'answers': result['answers'],
            'evidence': result['evidence'],
            'conflicts': result['conflicts'],
            'text_chars': result['text_chars'],
            'source': ({'text': '按栏文字层提取', 'consensus': '按栏OCR与文字层双来源互校'}.get(target.get('mode', 'ocr'), '按栏重新OCR')) +
                  ' + X）【精析】／句（N）／因此答案为X）三向交叉核对（25题）',
        }
        path = OUT_DIR / f'{target["label"]}.json'
        path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding='utf-8')
        summary = {'label': target['label'], 'key': payload['key'], 'path': str(path),
                   'count': len(payload['answers']), 'conflicts': payload['conflicts']}
        summaries.append(summary)
        print(json.dumps(summary, ensure_ascii=False), flush=True)
    return summaries


def main() -> None:
    """Command-line entry point."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--only', nargs='*', help='只处理指定标签，如 2022.12-1 2022.12-2')
    args = parser.parse_args()
    run(args.only)


if __name__ == '__main__':
    main()
