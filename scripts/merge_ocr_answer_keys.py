"""Incrementally merge verified column-OCR keys into the published data files.

The script is deliberately fail-closed:

* the two calibrated 2024.12 keys must re-extract exactly or nothing is merged;
* every accepted key must contain 25 A/B/C/D answers with no cross-check
  conflicts;
* an existing paper key is never overwritten, and any disagreement aborts the
  merge;
* all 18 pre-existing listening sets must survive regeneration byte-for-byte
  at the entry level.

Usage::

    .cache/ocr-venv/bin/python scripts/merge_ocr_answer_keys.py
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict, List, Tuple

from build_cet_listening_sets import LETTERS, build, set_number

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / 'dist/cet-content/catalog.json'
ANSWER_KEYS = ROOT / 'dist/data/cet-answer-keys.json'
LISTENING_SETS = ROOT / 'dist/data/cet-listening-sets.json'
OCR_DIR = ROOT / 'artifacts/cet-two-column-ocr'

# Keys independently known before this work; used as a hard regression gate.
CALIBRATION = {
    '2024.12-1': 'DDBCAABCDBDCBAACBDADBCCDA',
    '2024.12-2': 'ACABDCDBABBDCCADCBACBADDA',
}


def valid_key(key: str) -> bool:
    """Return True only for a complete 25-letter ABCD key."""
    return len(key) == 25 and set(key) <= LETTERS


def paper_index() -> Dict[Tuple[str, str, str], str]:
    """Map ``(level, date, set)`` to the canonical paper JSON id."""
    catalog = json.loads(CATALOG.read_text(encoding='utf-8'))
    result: Dict[Tuple[str, str, str], str] = {}
    for entry in catalog:
        if entry.get('category') not in ('真题PDF', '真题Word') or not entry.get('text'):
            continue
        key = (entry.get('level'), entry.get('date'), set_number(entry['name']))
        paper_id = Path(entry['text']).stem
        current = result.get(key)
        if current is None or (entry.get('category') == '真题PDF' and current != paper_id):
            result[key] = paper_id
    return result


def main() -> int:
    """Validate all OCR results, merge safe keys and rebuild the catalogue."""
    results: List[Dict[str, Any]] = []
    for path in sorted(OCR_DIR.glob('*.json')):
        results.append(json.loads(path.read_text(encoding='utf-8')))
    if not results:
        raise SystemExit(f'没有找到分栏OCR结果: {OCR_DIR}')

    for label, expected in CALIBRATION.items():
        match = next((item for item in results if item['label'] == label), None)
        if match is None or match.get('key') != expected:
            raise SystemExit(f'反向回归失败: {label} 应得到 {expected}，实际 '
                             f'{match.get("key") if match else "<缺失>"}；终止合并')

    curated = json.loads(ANSWER_KEYS.read_text(encoding='utf-8'))
    original_curated = json.loads(json.dumps(curated))
    old_sets = json.loads(LISTENING_SETS.read_text(encoding='utf-8'))
    old_by_id = {item['id']: item for item in old_sets}
    index = paper_index()

    added: List[str] = []
    reused: List[str] = []
    rejected: List[str] = []
    for item in results:
        label = item['label']
        key = item.get('key', '')
        if not item.get('section_found', False):
            rejected.append(f'{label}: 未定位听力部分，整套弃用')
            continue
        if not valid_key(key):
            rejected.append(f'{label}: 仅提取 {len(item.get("answers", {}))} 题'
                            f'（冲突 {item.get("conflicts", [])}），整套弃用')
            continue
        if item.get('conflicts'):
            rejected.append(f'{label}: 三向校验冲突 {item["conflicts"]}，整套弃用')
            continue
        if label in CALIBRATION:
            reused.append(f'{label}: 回归键一致 {key}')
            continue
        paper_id = index.get((item['level'], item['date'], item['set']))
        if not paper_id:
            rejected.append(f'{label}: catalog 中找不到对应真题卷，整套弃用')
            continue
        existing = curated.get(paper_id, {}).get('listening', '')
        if existing:
            if existing != key:
                raise SystemExit(f'{label}: 与既有键冲突（{existing} vs {key}）；终止合并')
            reused.append(f'{label}: 与既有键一致 {key}')
            continue
        source = (f'{item["date"]}六级第{item["set"]}套 · {item["source"]}'
                  f'（证据 {str(Path("artifacts/cet-two-column-ocr") / (label + ".json"))}）')
        curated[paper_id] = {'listening': key, 'source': source}
        added.append(f'{label}: {key} (paper {paper_id})')

    ANSWER_KEYS.write_text(
        json.dumps(curated, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    try:
        build()
        new_sets = json.loads(LISTENING_SETS.read_text(encoding='utf-8'))
        changed = [old_id for old_id, old_item in old_by_id.items()
                   if next((new for new in new_sets if new['id'] == old_id), None) != old_item]
        if changed:
            raise SystemExit(f'既有听力套次被改动: {changed}；回滚')
    except Exception:
        ANSWER_KEYS.write_text(
            json.dumps(original_curated, ensure_ascii=False, separators=(',', ':')),
            encoding='utf-8')
        LISTENING_SETS.write_text(json.dumps(old_sets, ensure_ascii=False,
                                            separators=(',', ':')), encoding='utf-8')
        raise

    print('反向回归:', '; '.join(reused))
    print('新增套次:', '; '.join(added) if added else '无')
    print('弃用套次:', '; '.join(rejected) if rejected else '无')
    print('听力套次总数:', len(new_sets), '带音频:',
          sum(1 for item in new_sets if item.get('audio')))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
