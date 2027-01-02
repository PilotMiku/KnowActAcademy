"""Load, validate, compose, and verify external course packs at build time."""
import hashlib
import json
from pathlib import Path
import shutil

from PIL import Image
from xigai import xigai_pack

ROOT = Path(__file__).resolve().parents[1]
PACKS_DIR = Path('data/packs')
ASSET_PREFIX = 'course-pack-assets'


def sha256_file(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load_packs(root=ROOT):
    root = Path(root)
    packs_root = root / PACKS_DIR
    packs = []
    export = root / '习概题库/习概题库_原始数据.json'
    if export.is_file():
        pack = xigai_pack(export)
        validate_pack(pack, export.parent)
        packs.append((pack, export.parent))
    for pack_file in sorted(packs_root.glob('*/pack.json')):
        pack = json.loads(pack_file.read_text(encoding='utf-8'))
        if pack.get('format') != 'zhixing.course-pack.v1':
            raise ValueError(f'课程包格式不支持：{pack_file}')
        pack_dir = pack_file.parent
        if pack.get('id') != pack_dir.name:
            raise ValueError(f'课程包 ID 与目录名不一致：{pack.get("id")} != {pack_dir.name}')
        validate_pack(pack, pack_dir)
        packs.append((pack, pack_dir))
    return packs


def validate_pack(pack, pack_dir):
    subject = pack.get('subject') or {}
    sid = subject.get('id')
    if not sid or not subject.get('name'):
        raise ValueError(f'课程包缺少科目信息：{pack_dir}')
    valid_chapters = set()

    def walk(chapters):
        for ch in chapters or []:
            cid = ch.get('id')
            if not cid or cid in valid_chapters:
                raise ValueError(f'课程包章节 ID 重复或为空：{cid}')
            valid_chapters.add(cid)
            walk(ch.get('children'))

    walk(subject.get('chapters'))
    seen_qids = set()
    for q in pack.get('questions', []):
        qid = q.get('id')
        if not qid or qid in seen_qids:
            raise ValueError(f'课程包题号重复或为空：{qid}')
        seen_qids.add(qid)
        if q.get('subjectId') != sid:
            raise ValueError(f'题目科目 ID 与课程包不一致：{qid}')
        if q.get('chapterId') not in valid_chapters:
            raise ValueError(f'题目引用未知章节：{qid} -> {q.get("chapterId")}')
        if q.get('source', {}).get('format') != 'pack':
            raise ValueError(f'课程包题目 source.format 必须为 pack：{qid}')
    assets_dir = pack_dir / 'assets'
    for name, info in (pack.get('assets') or {}).items():
        if Path(name).name != name:
            raise ValueError(f'非法课程包资源文件名：{name}')
        asset_path = assets_dir / name
        if not asset_path.is_file():
            raise ValueError(f'缺少课程包资源文件：{asset_path}')
        digest = sha256_file(asset_path)
        if digest != info.get('sha256'):
            raise ValueError(f'课程包资源校验失败：{asset_path}')


def question_signature(question):
    """Pin the actual question (including formula/figure IDs) reviewed for each pair."""
    fields = ('id', 'subjectId', 'chapterId', 'type', 'stem', 'options', 'answer')
    payload = json.dumps([question[k] for k in fields], ensure_ascii=False, separators=(',', ':'))
    return hashlib.sha256(payload.encode()).hexdigest()[:20]


def remove_confirmed_duplicates(bank, reviewed):
    """Only retire explicitly reviewed records. Preserve access from every original section."""
    if not reviewed:
        return bank
    questions = {q['id']: q for q in bank['questions']}
    aliases, chapters = {}, {}
    for old, (target, order, old_hash, target_hash) in reviewed.items():
        if old not in questions or target not in questions or target in reviewed:
            raise ValueError(f'重复题指向无效或形成链条：{old} → {target}')
        before, after = questions[old], questions[target]
        if question_signature(before) != old_hash or question_signature(after) != target_hash:
            raise ValueError(f'题目内容已变化，请重新核对重复题：{old} → {target}')
        if (before['subjectId'] != after['subjectId'] or sorted(order) != list('ABCD') or
                any(q['type'] != 'single' or not q['answerVerified'] or q.get('sourceIncomplete') or
                    [o['id'] for o in q['options']] != list('ABCD') for q in (before, after)) or
                order['ABCD'.index(before['answer'])] != after['answer']):
            raise ValueError(f'重复题的科目、选项或答案不一致：{old} → {target}')
        aliases[old] = {'id': target, 'options': order}
        if before['chapterId'] != after['chapterId']:
            chapters.setdefault(target, set()).add(before['chapterId'])
    active = [{**q, 'alsoInChapters': sorted(chapters[q['id']])} if q['id'] in chapters else q
              for q in bank['questions'] if q['id'] not in aliases]
    # A shared exercise counts once in a parent chapter even when two children use it.
    members = {}
    for q in active:
        for cid in [q['chapterId'], *q.get('alsoInChapters', [])]:
            members.setdefault((q['subjectId'], cid), set()).add(q['id'])

    def recount(row, subject):
        updated = dict(row)
        ids = members.setdefault((subject, row['id']), set())
        if row.get('children'):
            updated['children'] = [recount(c, subject) for c in row['children']]
            for child in row['children']:
                ids.update(members[subject, child['id']])
        if 'questionCount' in row:
            updated['questionCount'] = len(ids)
        return updated

    subjects = [{**s, 'chapters': [recount(c, s['id']) for c in s['chapters']]} for s in bank['subjects']]
    sections = [recount(s, s['subjectId']) for s in bank.get('sections', [])]
    digest = hashlib.sha256((bank['revision'] + json.dumps(reviewed, sort_keys=True)).encode())
    return {**bank, 'revision': 'pdf-' + digest.hexdigest()[:16], 'questions': active,
            'subjects': subjects, 'sections': sections,
            'questionAliases': aliases, 'previousRevisions': list(dict.fromkeys(
                [bank['revision'], bank.get('sourceRevision', bank['revision'])]))}


def compose_bank(base_bank, root=ROOT):
    """Merge base math bank with any data/packs/*/pack.json without mutating base_bank."""
    packs = load_packs(root)
    path = Path(root) / 'data/confirmed-duplicates.json'
    reviewed = json.loads(path.read_text(encoding='utf-8')) if path.exists() else {}
    subjects = list(base_bank['subjects'])
    subject_ids = {s['id'] for s in subjects}
    questions = list(base_bank['questions'])
    question_ids = {q['id'] for q in questions}
    summary = []
    digest = hashlib.sha256(base_bank['revision'].encode())
    for pack, _ in packs:
        sid = pack['subject']['id']
        if sid in subject_ids:
            raise ValueError(f'课程包科目 ID 与主库冲突：{sid}')
        subject_ids.add(sid)
        subjects.append(pack['subject'])
        for q in pack['questions']:
            if q['id'] in question_ids:
                raise ValueError(f'课程包题号与主库冲突：{q["id"]}')
            question_ids.add(q['id'])
            questions.append(q)
        pack_hash = hashlib.sha256(json.dumps(pack, ensure_ascii=False, sort_keys=True).encode()).hexdigest()
        digest.update(pack_hash.encode())
        summary.append({
            'id': sid,
            'name': pack['subject']['name'],
            'questions': len(pack['questions']),
            'assets': len(pack.get('assets') or {}),
            'sha256': pack_hash,
        })
    merged = {
        **base_bank,
        'sourceRevision': base_bank['revision'],
        # Existing progress servers accept pdf- followed by hexadecimal digits.
        'revision': 'pdf-' + digest.hexdigest()[:16],
        'subjects': subjects,
        'questions': questions,
        'coursePacks': summary,
    } if packs else {**base_bank, 'sourceRevision': base_bank['revision']}
    result = remove_confirmed_duplicates(merged, reviewed)
    history = Path(root) / 'data/compatible-bank-revisions.json'
    if reviewed and history.is_file():
        # An editorial revision also changes the underlying math and pack hashes.
        # Keep backups from earlier bundled releases eligible for ID migration.
        previous = json.loads(history.read_text(encoding='utf-8'))
        result['previousRevisions'] = list(dict.fromkeys([*result['previousRevisions'], *previous]))
    return result, summary


def copy_pack_assets(root, staging):
    packs = load_packs(root)
    copied = 0
    for pack, pack_dir in packs:
        assets = pack.get('assets') or {}
        if not assets:
            continue
        target_dir = Path(staging) / ASSET_PREFIX / pack['id']
        target_dir.mkdir(parents=True, exist_ok=True)
        for name in assets:
            shutil.copyfile(pack_dir / 'assets' / name, target_dir / name)
            copied += 1
    return copied


def verify_pack_assets(root, site):
    packs = load_packs(root)
    count = 0
    for pack, _ in packs:
        for name, info in (pack.get('assets') or {}).items():
            target = Path(site) / ASSET_PREFIX / pack['id'] / name
            assert target.is_file(), f'课程包插图缺失：{target}'
            assert sha256_file(target) == info['sha256'], f'课程包插图校验失败：{target}'
            with Image.open(target) as bitmap:
                assert bitmap.width > 0 and bitmap.height > 0
                bitmap.verify()
            count += 1
    return count
