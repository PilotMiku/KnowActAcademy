"""Check B00 calibration outputs against the original bank and sample."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
B = ROOT / 'deliverables/batches/B00'
FILES = ('transcription', 'verification', 'ratings')


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def require(condition, message):
    if not condition:
        raise ValueError(message)


def validated(require_all=False):
    manifest = read(B / 'manifest.json')
    units = read(B / 'units.json')
    sample = {row['id']: row for row in manifest['rows']}
    ids = [qid for group in units.values() for qid in group]
    require(len(ids) == len(sample) == len(manifest['rows']) == manifest['count'] == 120
            and set(ids) == sample.keys() and len(units) == 12
            and all(len(group) == 10 for group in units.values()), 'B00 分组与清单不一致')
    completed = manifest['completedUnits']
    require(len(set(completed)) == len(completed) and set(completed) <= units.keys(), '完成单元登记有误')
    if require_all:
        require(set(completed) == units.keys(), f'尚未完成 {sorted(units.keys() - set(completed))}')
    bank = {q['id']: q for q in read(ROOT / manifest['snapshot'])['questions']}
    for qid, row in sample.items():
        require(all(bank[qid][k] == row[k] for k in ('chapterId', 'subjectId', 'answer')), qid)
    results = {}
    for unit in completed:
        group = []
        for name in FILES:
            path = B / unit / (name + '.jsonl')
            rows = [json.loads(line) for line in path.read_text().splitlines() if line.strip()]
            by_id = {row['id']: row for row in rows}
            require(len(rows) == 10 and set(units[unit]) == by_id.keys(), f'{path} 缺题或重复')
            group.append([by_id[qid] for qid in units[unit]])
        for tr, ve, ra in zip(*group):
            qid = tr['id']
            row = sample[qid]
            figures = sorted(f"{qid}__{i['fid']}.webp" for i in row['figures'])
            require(sorted(i['file'] for i in tr['images']) == figures, f'{qid} 图片清单')
            require(tr['stem'] and tr['analysis'] and set(tr['options']) == set('ABCD')
                    and all(tr['options'].values()), f'{qid} 转写')
            same = ve['recomputedAnswer'] == row['answer']
            require(ve['originalAnswer'] == row['answer'] and ve['verification']
                    and ve['recomputedAnswer'] in tr['options']
                    and ve['status'] == ('PASS' if same else 'MISMATCH'), f'{qid} 复算')
            require(ra['sourceStar'] == row['star'] and ra['newStar'] in range(1, 6)
                    and ra['reason'] and ra['ratingStatus'] ==
                    ('AGREE' if ra['newStar'] == row['star'] else 'ADJUSTED'), f'{qid} 评级')
        results[unit] = group
    return results


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--require-all', action='store_true', help='要求全部 12 个单元完成')
    results = validated(parser.parse_args().require_all)
    print('通过登记单元校验', ', '.join(results), f'({len(results)}/12)')
