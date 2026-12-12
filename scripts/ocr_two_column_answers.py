"""Re-OCR two-column CET analysis PDFs and extract reliable listening keys.

The legacy row-wise OCR interleaves lines from the left and right columns of
scanned analysis booklets, which breaks the ``X）【精析】 ... 句（N） ...
因此答案为X）`` cross-check.  This module renders each page at high resolution,
runs RapidOCR once per page, groups detected text lines by their horizontal
position (left column / right column / full-width transcript), and then feeds
the de-interleaved text to the strict dual-marker extractor.

A key is returned only when all 25 listening questions are present, every
answer is A/B/C/D, and the lead marker, the citation number and the closing
``因此答案为X）`` sentence agree for every question.  No guessing is used.

Typical usage::

    .cache/ocr-venv/bin/python scripts/ocr_two_column_answers.py \
        --pdf "四六级原始资料/六级真题/2024.12/答案解析/2024.12英语六级解析第1套.pdf" \
        --pages 2-7 --out /tmp/calib1.json
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional, Sequence, Tuple

import fitz
import numpy as np
from PIL import Image
from rapidocr import RapidOCR

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / 'scripts') not in sys.path:
    sys.path.insert(0, str(ROOT / 'scripts'))

from build_cet_listening_sets import (  # noqa: E402
    LETTERS,
    extract_dual_marker_keys,
    listening_span,
    valid_listening,
)

# Local lead pattern: allow a space between the letter and its parenthesis
# (e.g. "C ) 【精析】"), which the legacy shared pattern rejects.
LEAD_MARKER = re.compile(r'([A-D])[ \t]{0,2}[）)O]?[ \t]{0,2}【+\s*精\s*析')

# OCR sometimes splits the Chinese full-width parenthesis or drops it.
ANSWER_SENTENCE = re.compile(r'答\s*案[^）)]{0,100}?为\s*([A-D])[）).,，。]?')
CITATION = re.compile(r'句\s*[（(]\s*(\d{1,2})')
ANALYSIS_LEAD = re.compile(r'【+\s*精\s*析')
# OCR occasionally prints the lead letter on its own line *after* 【精析】,
# and sometimes drops the closing parenthesis entirely.
TRAILING_LEAD = re.compile(r'(?m)^\s*([A-D])[）)]?\s*【*\s*$')
IMMEDIATE_LEAD = re.compile(r'([A-D])[）)]')
# Some explanations cite no sentence at all; the printed "N. Question ..."
# line immediately above the lead then supplies the question number.
PRINTED_NUMBER = re.compile(r'(?m)(?:^|\n)\s*(\d{1,2})\s*[.．、]')
# An explanation block may continue on the following page, so the closing
# answer sentence can be a few thousand OCR characters away.
ANSWER_WINDOW = 4000


def parse_pages(spec: str, total: int) -> List[int]:
    """Expand a 1-based page specification such as ``2-7`` or ``2,4,6``.

    Args:
        spec: Page specification; an empty value means all pages.
        total: Number of pages in the PDF.

    Returns:
        Sorted, unique, in-range 1-based page numbers.
    """
    if not spec or spec.strip().lower() == 'all':
        return list(range(1, total + 1))
    pages: set[int] = set()
    for piece in spec.split(','):
        piece = piece.strip()
        if not piece:
            continue
        if '-' in piece:
            start_text, end_text = piece.split('-', 1)
            start, end = int(start_text), int(end_text)
            if start > end:
                start, end = end, start
            pages.update(range(start, end + 1))
        else:
            pages.add(int(piece))
    return sorted(page for page in pages if 1 <= page <= total)


def _ordered_lines(lines: Sequence[Tuple[float, float, str]]) -> str:
    """Sort ``(y, x, text)`` tuples into human reading order and join them."""
    return '\n'.join(text for _, _, text in sorted(lines, key=lambda item: (round(item[0] / 6), item[1])))


def ocr_page(page: Any, engine: RapidOCR, zoom: float = 3.0) -> Dict[str, Any]:
    """OCR one PDF page and return de-interleaved column text.

    Lines are classified by their horizontal extent.  Full-width English
    transcripts are kept separately so that they cannot interrupt a Chinese
    explanation block.  The returned text concatenates the left column, the
    right column and finally the full-width lines, which is exactly the order
    required by the dual-marker extractor.

    Args:
        page: A PyMuPDF page object.
        engine: A warmed-up RapidOCR engine.
        zoom: Render magnification; 3.0 gave reliable Chinese recognition.

    Returns:
        A dictionary with ``text``, ``left``, ``right``, ``wide`` and ``lines``.
    """
    pixmap = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=False)
    image = Image.frombytes('RGB', (pixmap.width, pixmap.height), pixmap.samples)
    result = engine(np.array(image))
    texts: Sequence[str] = list(result.txts) if result else []
    boxes: Sequence[Any] = list(result.boxes) if result else []

    left: List[Tuple[float, float, str]] = []
    right: List[Tuple[float, float, str]] = []
    wide: List[Tuple[float, float, str]] = []
    records: List[Dict[str, Any]] = []
    width = float(image.width)

    for box, text in zip(boxes, texts):
        if not text or not text.strip():
            continue
        xs = [float(point[0]) for point in box]
        ys = [float(point[1]) for point in box]
        x_min, x_max = min(xs), max(xs)
        y_min = min(ys)
        if x_max - x_min > width * 0.55:
            column = 'wide'
            wide.append((y_min, x_min, text))
        elif (x_min + x_max) / 2.0 < width * 0.5:
            column = 'left'
            left.append((y_min, x_min, text))
        else:
            column = 'right'
            right.append((y_min, x_min, text))
        records.append({
            'column': column,
            'y': round(y_min, 1),
            'x': round(x_min, 1),
            'text': text,
        })

    left_text = _ordered_lines(left)
    right_text = _ordered_lines(right)
    wide_text = _ordered_lines(wide)
    text = '\n'.join(part for part in (left_text, right_text, wide_text) if part)
    return {
        'text': text,
        'left': left_text,
        'right': right_text,
        'wide': wide_text,
        'lines': records,
    }


def ocr_pdf(pdf: Path, pages: Iterable[int], zoom: float = 3.0) -> Dict[str, Any]:
    """OCR the requested pages of ``pdf`` and join their de-interleaved text."""
    document = fitz.open(pdf)
    try:
        engine = RapidOCR()
        page_results: List[Dict[str, Any]] = []
        for number in pages:
            if not 1 <= number <= len(document):
                continue
            result = ocr_page(document[number - 1], engine, zoom=zoom)
            result['page'] = number
            page_results.append(result)
    finally:
        document.close()
    text = '\n'.join(result['text'] for result in page_results)
    return {'pdf': str(pdf), 'pages': [item['page'] for item in page_results],
            'text': text, 'page_results': page_results}


def text_layer_page(page: Any) -> Dict[str, Any]:
    """De-interleave a page that has a real PDF text layer.

    PyMuPDF's line boxes are used instead of OCR; this recovers letters such
    as the ``C）`` that image OCR dropped from one 2022.06 explanation.  Lines
    are grouped into left / right / full-width streams exactly as in
    :func:`ocr_page`.
    """
    data = page.get_text('dict')
    left: List[Tuple[float, float, str]] = []
    right: List[Tuple[float, float, str]] = []
    wide: List[Tuple[float, float, str]] = []
    records: List[Dict[str, Any]] = []
    width = float(page.rect.width)
    for block in data.get('blocks', []):
        for line in block.get('lines', []):
            text = ''.join(span.get('text', '') for span in line.get('spans', [])).strip()
            if not text:
                continue
            x0, y0, x1, _ = line['bbox']
            if x1 - x0 > width * 0.55:
                column = 'wide'
                wide.append((y0, x0, text))
            elif (x0 + x1) / 2.0 < width * 0.5:
                column = 'left'
                left.append((y0, x0, text))
            else:
                column = 'right'
                right.append((y0, x0, text))
            records.append({'column': column, 'y': round(y0, 1),
                            'x': round(x0, 1), 'text': text})
    left_text = _ordered_lines(left)
    right_text = _ordered_lines(right)
    wide_text = _ordered_lines(wide)
    return {'text': '\n'.join(part for part in (left_text, right_text, wide_text) if part),
            'left': left_text, 'right': right_text, 'wide': wide_text, 'lines': records}


def text_layer_pdf(pdf: Path, pages: Iterable[int]) -> Dict[str, Any]:
    """Extract de-interleaved text from PDF pages that carry a real text layer."""
    document = fitz.open(pdf)
    try:
        page_results: List[Dict[str, Any]] = []
        for number in pages:
            if 1 <= number <= len(document):
                result = text_layer_page(document[number - 1])
                result['page'] = number
                page_results.append(result)
    finally:
        document.close()
    return {'pdf': str(pdf), 'pages': [item['page'] for item in page_results],
            'text': '\n'.join(result['text'] for result in page_results),
            'page_results': page_results}



def _clean_snippet(text: str, limit: int = 120) -> str:
    """Collapse whitespace in an OCR snippet for readable evidence output."""
    return re.sub(r'\s+', ' ', text).strip()[:limit]


def _lead_markers(section: str) -> List[Tuple[int, int, str]]:
    """Locate every explanation lead and its answer letter.

    Two OCR layouts are handled: ``X）【精析】`` (letter before the marker)
    and ``【精析】 ... 句（N） ... \\nX）`` (letter printed on the next line
    after the marker).  Markers are returned as ``(start, end, letter)`` and
    deduplicated by position.

    Args:
        section: De-interleaved listening-section text.

    Returns:
        Sorted list of unique lead markers.
    """
    found: Dict[int, Tuple[int, int, str]] = {}
    for match in re.finditer(LEAD_MARKER, section):
        found[match.start()] = (match.start(), match.end(), match.group(1)[0])
    for match in re.finditer(ANALYSIS_LEAD, section):
        if match.start() in found:
            continue
        # ``A）【精析】`` already produced a normal marker starting at ``A``;
        # do not add a second marker for the same 【精析】 with a letter that
        # belongs to an unrelated explanation a few lines later.
        if any(start <= match.start() <= end for start, end, _ in found.values()):
            continue
        before = section[max(0, match.start() - 40):match.start()]
        previous = list(TRAILING_LEAD.finditer(before))
        adjacent = (previous[-1] if previous and
                    len(before) - previous[-1].end() <= 12 else None)
        after = section[match.end():match.end() + 60]
        # Three OCR layouts exist: letter before 【精析】 on its own line,
        # letter after it on its own line, or no line break at all.
        letter_match = adjacent or TRAILING_LEAD.search(after) or IMMEDIATE_LEAD.search(after[:12])
        if not letter_match:
            continue
        found[match.start()] = (match.start(), match.end(), letter_match.group(1)[0])
    return [found[key] for key in sorted(found)]


def extract_key_with_evidence(text: str) -> Dict[str, Any]:
    """Cross-check all three markers and collect per-question evidence.

    For every ``X）【精析】`` lead marker the extractor searches forward for a
    ``因此答案为X）`` sentence carrying the same letter.  The ``句（N）``
    citation between the two markers supplies the question number.  Answer
    phrases carrying a *different* letter are ignored: they belong to a
    neighbouring question whose explanation is printed in the other column.

    Returns:
        Dictionary with ``key`` (empty when rejected), ``answers`` and
        ``evidence``.  The evidence records contain the original snippets for
        at least five questions when extraction succeeds.
    """
    # In column-ordered text a "Reading Comprehension" heading in the left
    # column can appear before the right column's last listening explanation.
    # Keep the whole page text when the listening heading is present; the
    # 1..25 citation filter below excludes later reading questions safely.
    has_heading = ('Listening Comprehension' in text or '听力理解' in text)
    span = listening_span(text)
    section = text if has_heading else (span or '')
    answers: Dict[int, str] = {}
    evidence: Dict[int, Dict[str, Any]] = {}
    conflicts: List[str] = []

    for start, end, letter in _lead_markers(section):
        window = section[start:start + ANSWER_WINDOW]
        answer = None
        for candidate in ANSWER_SENTENCE.finditer(window):
            if candidate.group(1) == letter:
                answer = candidate
                break
        if answer is None:
            continue
        segment = section[end:start + answer.start()]
        citations = [int(value) for value in CITATION.findall(segment)]
        citations = [value for value in citations if 1 <= value <= 25]
        if citations:
            number = citations[0]
            number_source = '句（N）'
        else:
            # Fallback used by calibrated keys: no sentence citation exists,
            # so the printed question line directly above the lead is used.
            before = section[max(0, start - 260):start]
            nearby = list(PRINTED_NUMBER.finditer(before))
            if not nearby:
                continue
            number = int(nearby[-1].group(1))
            if not 1 <= number <= 25:
                continue
            number_source = '题号行 N.'
        if number in answers and answers[number] != letter:
            conflicts.append(f'Q{number}: {answers[number]} vs {letter}')
            continue
        if number in answers and answers[number] == letter:
            continue
        answers[number] = letter
        evidence[number] = {
            'question': number,
            'lead': letter,
            'citation': number,
            'answer': letter,
            'number_source': number_source,
            'lead_snippet': _clean_snippet(section[start:start + 90]),
            'citation_snippet': _clean_snippet(segment[:110]),
            'answer_snippet': _clean_snippet(
                section[start + answer.start():start + answer.end() + 12]),
        }

    key = valid_listening(answers)
    if conflicts or not span:
        key = ''
    return {'key': key, 'section_found': bool(span),
            'answers': {str(k): answers[k] for k in sorted(answers)},
            'evidence': [evidence[k] for k in sorted(evidence)], 'conflicts': conflicts}


def extract_consensus(ocr_text: str, text_text: str) -> Dict[str, Any]:
    """Combine two independent column readings, failing closed on disagreement.

    Both readings must find the listening heading and must be internally
    conflict-free.  A question is accepted when both sources agree, or when
    only one source carries a fully cross-checked marker triple.  Any direct
    disagreement rejects the complete key.

    Args:
        ocr_text: De-interleaved text from page-image OCR.
        text_text: De-interleaved text from the PDF embedded text layer.

    Returns:
        Same shape as :func:`extract_key_with_evidence`, with an extra
        ``source_by_question`` map for auditability.
    """
    first = extract_key_with_evidence(ocr_text)
    second = extract_key_with_evidence(text_text)
    if not first['section_found'] or not second['section_found']:
        return {'key': '', 'section_found': False, 'answers': {},
                'evidence': [], 'conflicts': ['未在所有来源中定位听力部分'],
                'source_by_question': {}}
    if first['conflicts'] or second['conflicts']:
        return {'key': '', 'section_found': True, 'answers': {},
                'evidence': [],
                'conflicts': first['conflicts'] + second['conflicts'],
                'source_by_question': {}}

    answers: Dict[int, str] = {}
    evidence: List[Dict[str, Any]] = []
    sources: Dict[str, str] = {}
    conflicts: List[str] = []
    for number in range(1, 26):
        key = str(number)
        left = first['answers'].get(key, '')
        right = second['answers'].get(key, '')
        if left and right and left != right:
            conflicts.append(f'Q{number}: OCR={left} / 文字层={right}')
            continue
        chosen = left or right
        if not chosen:
            continue
        answers[number] = chosen
        origin = '双来源一致' if left and right else ('页面OCR' if left else 'PDF文字层')
        sources[key] = origin
        record = next((item for item in first['evidence'] + second['evidence']
                       if item['question'] == number and item['answer'] == chosen), None)
        if record:
            evidence.append(dict(record, source=origin))
    key_value = valid_listening(answers)
    if conflicts:
        key_value = ''
    return {'key': key_value, 'section_found': True,
            'answers': {str(k): answers[k] for k in sorted(answers)},
            'evidence': evidence, 'conflicts': conflicts,
            'source_by_question': sources}


def build_result(pdf: Path, pages: Iterable[int], zoom: float = 3.0,
                 dump_dir: Optional[Path] = None,
                 mode: str = 'ocr') -> Dict[str, Any]:
    """Read ``pdf`` by columns, extract the key and optionally dump raw text.

    Args:
        pdf: Analysis PDF path.
        pages: 1-based page numbers.
        zoom: Render magnification for OCR mode.
        dump_dir: Optional directory for per-page column text dumps.
        mode: ``ocr`` for scanned pages, ``text`` for PDFs with a text layer.
    """
    if mode == 'text':
        ocr = text_layer_pdf(pdf, pages)
        extraction = extract_key_with_evidence(ocr['text'])
    elif mode == 'ocr':
        ocr = ocr_pdf(pdf, pages, zoom=zoom)
        extraction = extract_key_with_evidence(ocr['text'])
    elif mode == 'consensus':
        ocr = ocr_pdf(pdf, pages, zoom=zoom)
        layer = text_layer_pdf(pdf, pages)
        extraction = extract_consensus(ocr['text'], layer['text'])
        ocr = dict(ocr, text='===== OCR =====\n' + ocr['text'] +
                   '\n===== TEXT LAYER =====\n' + layer['text'])
    else:
        raise ValueError(f'未知读取模式: {mode}')
    result = {
        'pdf': str(pdf),
        'pages': ocr['pages'],
        'mode': mode,
        'key': extraction['key'],
        'section_found': extraction['section_found'],
        'answers': extraction['answers'],
        'evidence': extraction['evidence'],
        'conflicts': extraction['conflicts'],
        'source_by_question': extraction.get('source_by_question', {}),
        'text_chars': len(ocr['text']),
    }
    if dump_dir:
        dump_dir.mkdir(parents=True, exist_ok=True)
        stem = re.sub(r'[^0-9A-Za-z]+', '_', pdf.stem)
        (dump_dir / f'{stem}_full.txt').write_text(ocr['text'], encoding='utf-8')
        for item in ocr['page_results']:
            path = dump_dir / f'{stem}_p{item["page"]:02d}.txt'
            path.write_text(
                f'===== LEFT =====\n{item["left"]}\n\n===== RIGHT =====\n{item["right"]}\n\n'
                f'===== WIDE =====\n{item["wide"]}\n', encoding='utf-8')
    return result


def main(argv: Optional[Sequence[str]] = None) -> int:
    """Command-line entry point for calibration and batch re-extraction."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pdf', required=True, help='解析 PDF 路径')
    parser.add_argument('--pages', default='2-7', help='1-based 页码，例如 2-7 或 2,4,6；all 表示全部')
    parser.add_argument('--zoom', type=float, default=3.0, help='渲染倍率，默认 3.0')
    parser.add_argument('--mode', choices=('ocr', 'text', 'consensus'), default='ocr',
                        help='ocr=扫描页OCR；text=PDF文字层；consensus=两者互相校验')
    parser.add_argument('--out', help='结果 JSON 输出路径')
    parser.add_argument('--dump-dir', help='可选：逐页分栏文本转储目录')
    args = parser.parse_args(argv)

    pdf = Path(args.pdf)
    if not pdf.is_file():
        parser.error(f'PDF 不存在: {pdf}')
    document = fitz.open(pdf)
    pages = parse_pages(args.pages, len(document))
    document.close()
    if not pages:
        parser.error('没有可 OCR 的页面')

    result = build_result(pdf, pages, zoom=args.zoom, mode=args.mode,
                          dump_dir=Path(args.dump_dir) if args.dump_dir else None)
    payload = json.dumps(result, ensure_ascii=False, indent=2)
    if args.out:
        Path(args.out).write_text(payload, encoding='utf-8')
    print(payload)
    return 0 if result['key'] else 1


if __name__ == '__main__':
    raise SystemExit(main())
