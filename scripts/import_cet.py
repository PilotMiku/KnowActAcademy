"""Build the CET reader from the downloaded source archive. On macOS, compile
cet_vision.swift and pass the resulting executable with --vision."""
import argparse
import hashlib
import json
import re
import shutil
import subprocess
import tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from urllib.parse import quote

import fitz

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / '四六级原始资料'
OUTPUT = ROOT / 'dist/cet-content'
REVISION = '0739f9810cc5884c4b0f7d2804343725296f1e94'
SOURCE_URL = 'https://github.com/0609x/CET46-Resources/blob/' + REVISION + '/'
vision = None


def configure(binary):
    global vision
    vision = subprocess.Popen([binary], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                              text=True, bufsize=1)
    fitz.TOOLS.mupdf_display_errors(False)


def pdf_pages(path):
    pages = []
    with fitz.open(path) as doc, tempfile.TemporaryDirectory() as tmp:
        for page in doc:
            text = page.get_text(sort=True).strip()
            method = 'text'
            if len(re.findall(r'[\w\u3400-\u9fff]', text)) < 80 or text.count('\ufffd') > 8:
                image = Path(tmp) / 'page.png'
                page.get_pixmap(matrix=fitz.Matrix(1800/page.rect.width, 1800/page.rect.width)).save(image)
                vision.stdin.write(str(image) + '\n')
                vision.stdin.flush()
                lines = json.loads(vision.stdout.readline())
                if lines is None:
                    raise RuntimeError(f'OCR failed: {path} page {page.number+1}')
                if lines:
                    text = '\n'.join(lines)
                    method = 'ocr'
            pages.append({'text': text, 'method': method})
    return pages


def write_json(path, data):
    temp = path.with_suffix('.tmp')
    temp.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    temp.replace(path)


def convert(path):
    relative = path.relative_to(SOURCE)
    parts = relative.parts
    level = 'cet4' if parts[0].startswith('四级') else 'cet6'
    notes = len(parts) == 2
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    item = {'name': path.name, 'level': '' if notes else level, 'date': '' if notes else parts[1],
            'category': '学习笔记' if notes else parts[2], 'source': SOURCE_URL + quote(relative.as_posix())}
    ext = path.suffix.lower()
    if ext == '.mp3':
        featured = ROOT / 'dist/cet-papers' / level / 'listening.mp3'
        if hashlib.sha256(featured.read_bytes()).hexdigest() == digest:
            item['audio'] = './cet-papers/' + level + '/listening.mp3'
        else:
            dest = OUTPUT / (digest[:20] + '.mp3')
            if not dest.exists():
                shutil.copyfile(path, dest)
            item['audio'] = './cet-content/' + dest.name
    else:
        dest = OUTPUT / (digest[:20] + '.json')
        if not dest.exists():
            if ext == '.pdf':
                pages = pdf_pages(path)
            else:
                if ext in ('.doc', '.docx', '.rtf'):
                    text = subprocess.check_output(['textutil', '-convert', 'txt', '-stdout', str(path)]).decode()
                else:
                    raw = path.read_bytes()
                    try:
                        text = raw.decode('utf-8-sig')
                    except UnicodeDecodeError:
                        text = raw.decode('gb18030')
                pages = [{'text': text.strip(), 'method': 'text'}]
            write_json(dest, pages)
        item['text'] = './cet-content/' + dest.name
    return item


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--vision', required=True)
    parser.add_argument('--workers', type=int, default=4)
    args = parser.parse_args()
    OUTPUT.mkdir(exist_ok=True)
    paths = sorted(p for folder in ['四级真题','六级真题','翻译与写作（每日更新）']
                   for p in (SOURCE / folder).rglob('*') if p.is_file() and not p.name.startswith('.'))
    if not paths:
        raise SystemExit('缺少原始资料目录')
    # Convert identical copies once to avoid concurrent writes to the same output.
    seen = {}
    duplicates = []
    for path in paths:
        # Keep the archived 2023 CET-4 recordings out of the published site.
        if (path.relative_to(SOURCE).parts[:2] in {('四级真题', '2023.06'), ('四级真题', '2023.12')}
                and path.suffix.lower() == '.mp3'):
            continue
        key = (hashlib.sha256(path.read_bytes()).digest(), path.suffix.lower())
        if key in seen:
            duplicates.append(path)
        else:
            seen[key] = path
    with ProcessPoolExecutor(args.workers, initializer=configure, initargs=(args.vision,)) as pool:
        items = list(pool.map(convert, seen.values()))
    items.extend(convert(p) for p in duplicates)
    write_json(OUTPUT / 'catalog.json', items)
    print(f'{len(items)} files indexed.')
