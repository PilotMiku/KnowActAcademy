"""Aggregate only registered, validated B00 units."""
import json
from validate_b00_units import B, FILES, validated


def main():
    results = validated()
    combined = {name: [] for name in FILES}
    counts, conflicts, notes = [], [], []
    for unit, group in results.items():
        for name, records in zip(FILES, group):
            combined[name].extend(records)
        tr, ve, ra = group
        pictures = [(r['id'], im) for r in tr for im in r['images']]
        matched = sum(v['status'] == 'PASS' for v in ve)
        agreed = sum(r['ratingStatus'] == 'AGREE' for r in ra)
        counts.append((unit, len(tr), sum(bool(r['images']) for r in tr), len(pictures),
                       matched, len(ve) - matched, agreed, len(ra) - agreed))
        for v in ve:
            if v['status'] != 'PASS':
                conflicts.append(f"- `{v['id']}` 原 {v['originalAnswer']} → 复算 {v['recomputedAnswer']}。{v['verification']}")
        for qid, im in pictures:
            if im['confidence'] != 'high' or im.get('note'):
                notes.append(f"- `{qid}` `{im['file']}`（{im['confidence']}） {im.get('note') or '待对照原图'}")

    for name, records in combined.items():
        (B / f'all_{name}.jsonl').write_text(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in records))
    total = [sum(row[i] for row in counts) for i in range(1, 8)]
    lines = [
        '# B00 校准批汇总', '',
        '仅供校准，未写入站点。按原始题号统计，合并后的题号见[全库清单](../../review/README.md)。',
        '仅汇总 manifest.json 的 completedUnits。运行 `python3 scripts/b00_prepare_unit.py unit01` 可按单元提取原图。', '',
        f'- 已汇总 {len(counts)} / 12 个单元，共 {total[0]} / 120 题。',
        f'- {total[1]} 道含图题，共 {total[2]} 张图。',
        f'- 答案一致 {total[3]} 题，存在分歧 {total[4]} 题。',
        f'- 评级维持 {total[5]} 题，建议调整 {total[6]} 题。', '',
        '| 单元 | 题数 | 含图题 | 图片 | PASS | MISMATCH | 维持 | 调整 |',
        '|---|---:|---:|---:|---:|---:|---:|---:|',
        *('| ' + ' | '.join(map(str, row)) + ' |' for row in counts),
        '', '## 答案分歧', '', *(conflicts or ['- 无']),
        '', '## 需检查的图片', '', *(notes or ['- 无']),
    ]
    (B / 'summary.md').write_text('\n'.join(lines) + '\n')
    print(lines[5])


if __name__ == '__main__':
    main()
