#!/usr/bin/env python3
"""Prepare a B00 calibration unit: extract question data and source images."""
import argparse
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIG = re.compile(r'/api/question-figure/([a-f0-9]{16})/([a-f0-9]{24})')

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('unit')
    args = ap.parse_args()
    unit = args.unit
    base = ROOT / 'deliverables/batches/B00' / unit
    units = json.loads((ROOT / 'deliverables/batches/B00/units.json').read_text())
    if unit not in units:
        raise SystemExit(f'unknown unit: {unit}')
    bank = json.loads((ROOT / 'dist/data/bank.json').read_text())
    by = {q['id']: q for q in bank['questions']}
    manifest = json.loads((base.parent / 'manifest.json').read_text())
    stars = {row['id']: row['star'] for row in manifest['rows']}
    imgdir = base / 'images'
    imgdir.mkdir(parents=True, exist_ok=True)
    rows = []
    for qid in units[unit]:
        q = by[qid]
        content = '\n'.join([q.get('stem',''), q.get('analysis','')] + [o.get('text','') for o in q.get('options',[])])
        refs = list(dict.fromkeys(FIG.findall(content)))
        images = []
        for ver, fid in refs:
            pack = ROOT / 'dist/question-figures' / f'{fid[:2]}-{ver}.json'
            data = json.loads(pack.read_text())['figures'][fid]
            header, payload = data.split(',', 1)
            ext = 'webp' if 'webp' in header else ('png' if 'png' in header else 'bin')
            path = imgdir / f'{qid}__{fid}.{ext}'
            path.write_bytes(base64.b64decode(payload))
            # record where the figure occurs
            where = []
            if f'/api/question-figure/{ver}/{fid}' in q.get('stem',''): where.append('stem')
            if f'/api/question-figure/{ver}/{fid}' in q.get('analysis',''): where.append('analysis')
            if any(f'/api/question-figure/{ver}/{fid}' in o.get('text','') for o in q.get('options',[])): where.append('options')
            images.append({'version': ver, 'fid': fid, 'file': str(path.relative_to(ROOT)), 'where': where})
        rows.append({
            'id': qid, 'subject': q['subjectId'], 'chapterId': q['chapterId'],
            'sourceLabel': q.get('sourceLabel'), 'sourceStar': stars[qid],
            'stem': q.get('stem'), 'options': q.get('options', []),
            'answer': q.get('answer'), 'analysis': q.get('analysis',''),
            'images': images,
        })
    (base / 'questions.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2))
    print(json.dumps({'unit': unit, 'questions': len(rows), 'images': sum(len(r['images']) for r in rows), 'dir': str(base)}, ensure_ascii=False))

if __name__ == '__main__':
    main()
