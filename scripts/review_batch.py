"""Export a review batch locally, keeping reference answers separate."""
import argparse
import base64
import json
import re

from course_packs import compose_bank
from review_queue import ROOT, OUT, as_csv, inventory, load
from transcription_audit import FIGURE


def export(batch, reveal):
    rows, _, revision, _, _ = inventory()
    if as_csv(rows) != (OUT / 'questions.csv').read_text():
        raise SystemExit('逐题清单过期，先运行 scripts/review_queue.py')
    selected = {r['题号'] for r in rows if r['批次'] == batch}
    if not selected:
        raise SystemExit(f'未知批次 {batch}')
    bank, _ = compose_bank(load('dist/data/bank.json'))
    destination = ROOT / 'artifacts/review' / revision / batch / ('reference' if reveal else 'blind')
    destination.mkdir(parents=True, exist_ok=True)

    def figure(match):
        version, fid = match.groups()
        data = load(f'dist/question-figures/{fid[:2]}-{version}.json')['figures'][fid]
        header, body = data.split(',', 1)
        if header not in ('data:image/webp;base64', 'data:image/png;base64'):
            raise ValueError(header)
        name = f'{version}-{fid}.' + header.split('/')[1].split(';')[0]
        (destination / name).write_bytes(base64.b64decode(body, validate=True))
        return name

    def diagram(match):
        pack, name = match.groups()
        (destination / name).write_bytes((ROOT / 'data/packs' / pack / 'assets' / name).read_bytes())
        return name

    records = []
    for q in bank['questions']:
        if q['id'] not in selected:
            continue
        record = {key: q[key] for key in ('id', 'stem', 'options')}
        if reveal:
            record.update({k: q.get(k) for k in ('answer', 'analysis', 'source', 'answerVerified')})
        text = json.dumps(record, ensure_ascii=False)
        text = re.sub(r'\./course-pack-assets/([\w-]+)/([\w.-]+\.webp)', diagram, text)
        records.append(json.loads(FIGURE.sub(figure, text)))
    path = destination / 'questions.json'
    path.write_text(json.dumps(records, ensure_ascii=False, indent=2) + '\n')
    print(len(records), path.relative_to(ROOT))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('batch')
    parser.add_argument('--reveal', action='store_true', help='另存含参考答案、解析及来源的对照稿')
    args = parser.parse_args()
    export(args.batch, args.reveal)
