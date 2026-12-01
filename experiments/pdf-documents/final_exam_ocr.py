"""Create page-by-page text and LaTeX OCR candidates from scanned final exams."""
import argparse
from concurrent.futures import ProcessPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import os

import cv2
import fitz
import numpy as np
from PIL import Image, ImageDraw, ImageOps
from rapidocr import RapidOCR

from extract import normalize_crop
from latex_normalization import normalize as normalize_latex
from mixed_images import Detector, ROOT

CACHE = ROOT / '.cache/final-exam-ocr'
SOURCE = ROOT / 'question-bank/期末考试'
WORKER = None


def save_json(path, value):
    temporary = path.with_suffix('.tmp')
    temporary.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')) + '\n')
    temporary.replace(path)


class PageOCR:
    def __init__(self):
        self.math = Detector()
        self.text = RapidOCR(params={
            'EngineConfig.onnxruntime.intra_op_num_threads': 1,
            'EngineConfig.onnxruntime.inter_op_num_threads': 1,
            'Global.use_cls': False, 'Det.limit_type': 'max', 'Det.limit_side_len': 1216,
        })

    def tiles(self, panel):
        height = panel.height
        count = max(1, round(height / (panel.width * .7)))
        for index in range(count):
            top, bottom = round(index * height / count), round((index + 1) * height / count)
            start, end = max(0, top - 78), min(height, bottom + 78)
            yield panel.crop((0, start, panel.width, end)), start, top, bottom

    def text_boxes(self, tile):
        output = self.text(np.array(tile.convert('RGB')))
        if output.boxes is None:
            return []
        return [
            {'text': text, 'confidence': round(float(score), 3),
             'bbox': [float(box[:, 0].min()), float(box[:, 1].min()),
                      float(box[:, 0].max()), float(box[:, 1].max())]}
            for box, text, score in zip(output.boxes, output.txts, output.scores) if text.strip()
        ]

    def panel(self, image, left, right):
        panel = image.crop((left, 0, right, image.height))
        formulas, text = [], []
        for tile, start, top, bottom in self.tiles(panel):
            rgb = tile.convert('RGB')
            detected = self.math(rgb)
            for item in detected:
                x0, y0, x1, y1 = item['bbox']
                if not top <= (y0 + y1) / 2 + start < bottom:
                    continue
                if (x1 - x0) < 10 or (y1 - y0) < 9:
                    continue
                formulas.append({**item, 'bbox': [x0, y0 + start, x1, y1 + start]})
            masked = rgb.copy()
            draw = ImageDraw.Draw(masked)
            for item in detected:
                draw.rectangle(item['bbox'], fill='white')
            for item in self.text_boxes(masked):
                x0, y0, x1, y1 = item['bbox']
                if top <= (y0 + y1) / 2 + start < bottom:
                    text.append({**item, 'bbox': [x0, y0 + start, x1, y1 + start]})
        nodes = []
        for item in formulas:
            x0, y0, x1, y1 = item['bbox']
            crop = panel.crop((max(0, int(x0) - 3), max(0, int(y0) - 3),
                               min(panel.width, int(x1) + 4), min(panel.height, int(y1) + 4)))
            try:
                digest, _, png = normalize_crop(crop, fitz.Rect(item['bbox']))
            except ValueError:
                continue
            path = CACHE / 'crops' / (digest + '.png')
            if not path.exists():
                temporary = path.with_suffix('.' + str(os.getpid()) + '.tmp')
                temporary.write_bytes(png)
                temporary.replace(path)
            nodes.append({'kind': 'math', 'id': digest, 'bbox': item['bbox']})
        unwanted = ('获取更多', '东大学习互助', '小时速成', '公众号', 'QQ', '翰林', 'B站')
        for item in text:
            if any(value in item['text'] for value in unwanted):
                continue
            nodes.append({'kind': 'text', **item})
        return order_lines(nodes)


def order_lines(nodes):
    lines = []
    for token in sorted(nodes, key=lambda n: (n['bbox'][1]+n['bbox'][3])/2):
        x0, top, x1, bottom = token.pop('bbox')
        center = (top + bottom) / 2
        height = bottom - top
        candidates = [
            row for row in lines[-5:]
            if min(abs(center - row['center']), abs(bottom - row['bottom'])) <= max(6, min(height, row['height']) * .55)
            and all(x0 >= item[1] - 3 or x1 <= item[0] + 3 for item in row['nodes'])
        ]
        if candidates:
            row = min(candidates, key=lambda r: abs(center - r['center']))
        else:
            row = {'center': center, 'bottom': bottom, 'height': height, 'nodes': []}
            lines.append(row)
        row['nodes'].append((x0, x1, token))
    return [[token for _, _, token in sorted(row['nodes'], key=lambda item: item[0])]
            for row in sorted(lines, key=lambda row: row['center'])]


def column_edges(image):
    if image.width / image.height < 1.17:
        return [0, image.width]
    ink = np.asarray(image)
    top, bottom = int(image.height * .22), int(image.height * .87)
    density = np.sum(ink[top:bottom] < 159, axis=0)
    smoothed = np.convolve(density, np.ones(17), mode='same')
    left, right = int(image.width * .455), int(image.width * .555)
    mid = image.width // 2
    gutter = min(range(left, right), key=lambda x: smoothed[x] + abs(x - mid) * 1.6)
    nearby = max(6, int(image.width * .043))
    # Broad one-column layouts have no clean middle gutter.
    if smoothed[gutter] > np.median(smoothed[gutter-nearby:gutter+nearby]) * .55 + 14:
        return [0, image.width]
    return [0, gutter, image.width]


def init():
    global WORKER
    cv2.setNumThreads(1)
    WORKER = PageOCR()


def segment(job):
    path, digest, number = job
    record = CACHE / 'pages' / f'{digest}-{number}.json'
    if record.exists():
        return record
    with fitz.open(path) as doc:
        page = doc[number - 1]
        scale = min(2400 / page.rect.width, 2350 / page.rect.height)
        pixels = page.get_pixmap(matrix=fitz.Matrix(scale, scale), colorspace=fitz.csGRAY, alpha=False)
        image = Image.frombytes('L', (pixels.width, pixels.height), pixels.samples)
    image = ImageOps.autocontrast(image, cutoff=.05)
    edges = column_edges(image)
    columns = [WORKER.panel(image, a, b) for a, b in zip(edges, edges[1:])]
    save_json(record, {'columns': columns})
    return record


def sources():
    for path in sorted(SOURCE.glob('*.pdf')):
        digest = sha256(path.read_bytes()).hexdigest()
        with fitz.open(path) as doc:
            pages = len(doc)
        yield path, digest, pages


def segment_all(workers):
    pages = [(path, digest, number) for path, digest, count in sources() for number in range(1, count + 1)]
    with ProcessPoolExecutor(max_workers=workers, initializer=init) as pool:
        for index, _ in enumerate(pool.map(segment, pages), 1):
            if index % 10 == 0 or index == len(pages):
                print(f'OCR pages {index}/{len(pages)}', flush=True)


def formulas_all(threads, start_early, mps, retry):
    from time import sleep
    if mps:
        from torch_ocr import TorchFormulaOCR
        model = TorchFormulaOCR(threads=threads, half=True)
    else:
        from recognize import FormulaOCR
        model = FormulaOCR(threads=threads, quantized=True)
    batch_size = 40 if mps else 16
    output = CACHE / 'formulas.jsonl'
    seen = {}
    if output.exists():
        seen = {row['id']: row for row in map(json.loads, output.read_text().splitlines())}
    expected = sum(count for _, _, count in sources())
    with output.open('a') as stream:
        if retry:
            pending = sorted(identity for identity, row in seen.items() if row['truncated'] and row['tokens'] == 104)
            for index in range(0, len(pending), batch_size):
                batch = pending[index:index + batch_size]
                results = model.recognize([CACHE / 'crops' / (identity + '.png') for identity in batch], max_tokens=192)
                for identity, result in zip(batch, results):
                    if result['text'] and not result['truncated']:
                        result['text'] = normalize_latex(result['text'])
                        stream.write(json.dumps({'id': identity, **result}, ensure_ascii=False) + '\n')
                stream.flush()
                print(f'OCR longer formulas {min(index + batch_size, len(pending))}/{len(pending)}', flush=True)
            return
        while True:
            pages = sorted((CACHE / 'pages').glob('*.json'))
            pending = set()
            for path in pages:
                data = json.loads(path.read_text())
                pending.update(token['id'] for column in data['columns'] for line in column
                               for token in line if token['kind'] == 'math' and token['id'] not in seen)
            if not pending:
                if len(pages) == expected or not start_early:
                    break
                sleep(3)
                continue
            ids = sorted(pending)
            for index in range(0, len(ids), batch_size):
                batch = ids[index:index + batch_size]
                results = model.recognize([CACHE / 'crops' / (identity + '.png') for identity in batch], max_tokens=104)
                for identity, result in zip(batch, results):
                    result['text'] = normalize_latex(result['text'])
                    row = {'id': identity, **result}
                    seen[identity] = row
                    stream.write(json.dumps(row, ensure_ascii=False) + '\n')
                stream.flush()
                if len(seen) % 128 < batch_size:
                    print(f'OCR formulas {len(seen)}; scanned pages {len(pages)}/{expected}', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('phase', choices=['pages', 'formulas'])
    parser.add_argument('--workers', type=int, default=4)
    parser.add_argument('--follow', action='store_true')
    parser.add_argument('--mps', action='store_true')
    parser.add_argument('--retry', action='store_true')
    args = parser.parse_args()
    for name in ['crops', 'pages']:
        (CACHE / name).mkdir(parents=True, exist_ok=True)
    if args.phase == 'pages':
        segment_all(args.workers)
    else:
        formulas_all(args.workers, args.follow, args.mps, args.retry)
