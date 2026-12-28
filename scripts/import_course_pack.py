"""Import a course pack (meta.json, taxonomy.json, questions.jsonl, assets/) into data/packs/<pack_id>/."""
import argparse
import hashlib
import html
import json
from pathlib import Path
import re
import shutil
import tempfile

from course_packs import validate_pack

ROOT = Path(__file__).resolve().parents[1]
DIFFICULTY_MAP = {1: 'easy', 2: 'easy', 3: 'medium', 4: 'hard', 5: 'hard'}
TYPE_MAP = {'solve': 'solution', 'proof': 'solution', 'single': 'single', 'multiple': 'multiple', 'fill': 'fill', 'boolean': 'boolean'}


def sha256_bytes(data):
    return hashlib.sha256(data).hexdigest()


def sha256_file(path):
    return sha256_bytes(path.read_bytes())


def render_inline_md(text):
    """Escape HTML and convert simple inline Markdown while keeping LaTeX math untouched."""
    tokens = []
    math_re = re.compile(r'(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|(?<!\\)\$(?!\s)(?:\\.|[^$\\])+(?<!\s)\$|`[^`\n]+`)')
    pos = 0
    for m in math_re.finditer(text):
        if m.start() > pos:
            tokens.append(('text', text[pos:m.start()]))
        tok = m.group(0)
        if tok.startswith('`') and tok.endswith('`'):
            tokens.append(('code', tok[1:-1]))
        else:
            tokens.append(('math', tok))
        pos = m.end()
    if pos < len(text):
        tokens.append(('text', text[pos:]))

    out = []
    for kind, value in tokens:
        if kind == 'code':
            out.append(f'<code>{html.escape(value)}</code>')
        elif kind == 'math':
            out.append(html.escape(value, quote=False))
        else:
            escaped = html.escape(value, quote=False)
            escaped = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', escaped)
            escaped = re.sub(r'(?<!\*)\*([^*\n]+)\*(?!\*)', r'<em>\1</em>', escaped)
            out.append(escaped)
    return ''.join(out)


def is_table_sep(line):
    return bool(re.fullmatch(r'\s*\|?(?:\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?\s*', line))


def split_table_row(line):
    s = line.strip()
    if s.startswith('|'):
        s = s[1:]
    if s.endswith('|'):
        s = s[:-1]
    return [cell.strip() for cell in s.split('|')]


def md_to_html(md_text):
    """Convert Markdown text (paragraphs, tables, lists) to safe HTML compatible with rich-content.mjs."""
    text = (md_text or '').replace('\r\n', '\n').strip()
    if not text:
        return ''
    lines = text.split('\n')
    blocks = []
    i = 0
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
            continue
        # Markdown table
        if '|' in line and i + 1 < len(lines) and is_table_sep(lines[i + 1]):
            headers = split_table_row(line)
            i += 2
            rows = []
            while i < len(lines) and '|' in lines[i] and lines[i].strip():
                rows.append(split_table_row(lines[i]))
                i += 1
            thead = '<thead><tr>' + ''.join(f'<th>{render_inline_md(c)}</th>' for c in headers) + '</tr></thead>'
            tbody = '<tbody>' + ''.join(
                '<tr>' + ''.join(f'<td>{render_inline_md(c)}</td>' for c in r) + '</tr>' for r in rows
            ) + '</tbody>'
            blocks.append(f'<table>{thead}{tbody}</table>')
            continue
        # Unordered list
        if re.match(r'^\s*[-*]\s+', line):
            items = []
            while i < len(lines) and re.match(r'^\s*[-*]\s+', lines[i]):
                items.append(re.sub(r'^\s*[-*]\s+', '', lines[i]).strip())
                i += 1
            blocks.append('<ul>' + ''.join(f'<li>{render_inline_md(item)}</li>' for item in items) + '</ul>')
            continue
        # Paragraph
        para = []
        while i < len(lines) and lines[i].strip():
            if '|' in lines[i] and i + 1 < len(lines) and is_table_sep(lines[i + 1]):
                break
            if re.match(r'^\s*[-*]\s+', lines[i]):
                break
            para.append(lines[i].strip())
            i += 1
        blocks.append('<p>' + '<br>'.join(render_inline_md(p) for p in para) + '</p>')
    return ''.join(blocks)


def figures_to_html(figures, pack_id, source_assets, target_assets, asset_manifest):
    parts = []
    for fig in figures or []:
        rel = Path(fig['path'])
        src = source_assets / rel.name
        if not src.is_file():
            raise FileNotFoundError(f'Missing figure asset: {src}')
        digest = sha256_file(src)
        expected = fig.get('sha256')
        if expected and digest != expected:
            raise ValueError(f'Asset SHA-256 mismatch for {src}: {digest} != {expected}')
        target_assets.mkdir(parents=True, exist_ok=True)
        dst = target_assets / rel.name
        shutil.copyfile(src, dst)
        asset_manifest[rel.name] = {'sha256': digest, 'bytes': dst.stat().st_size}
        alt = html.escape(fig.get('alt') or '题目插图', quote=True)
        caption = fig.get('caption')
        cap_html = f'<br><small>{html.escape(caption)}</small>' if caption else ''
        parts.append(f'<p><img src="./course-pack-assets/{pack_id}/{rel.name}" alt="{alt}">{cap_html}</p>')
    return ''.join(parts)


def build_chapters(taxonomy):
    nodes = taxonomy['nodes']
    by_id = {n['id']: n for n in nodes}
    chapters = []
    children_map = {}
    for n in nodes:
        if n['level'] == 1:
            chapters.append({
                'id': n['id'],
                'name': f"{n['chapter_ref']} {n['name']}" if n.get('chapter_ref') else n['name'],
                'children': [],
            })
        elif n.get('parent_id'):
            children_map.setdefault(n['parent_id'], []).append({
                'id': n['id'],
                'name': n['name'],
            })
    valid_ids = set()
    for ch in chapters:
        ch['children'] = children_map.get(ch['id'], [])
        valid_ids.add(ch['id'])
        for child in ch['children']:
            valid_ids.add(child['id'])
    return chapters, valid_ids, by_id


def grading_fields(rec, qtype, figures):
    """Keep answer IDs and fill-in values separate from formatted feedback."""
    value = (rec['answer'].get('md') or '').strip()
    if qtype == 'solution':
        return [], md_to_html(value) + figures(rec['answer'])
    if not value:
        raise ValueError(f"题目缺少判分答案：{rec['id']}")
    if qtype == 'fill':
        return [], value

    raw_options = rec.get('options') or rec['stem'].get('options') or []
    if qtype == 'boolean' and not raw_options:
        raw_options = [{'id': 'true', 'text': '正确'}, {'id': 'false', 'text': '错误'}]
        value = value.lower()
    if isinstance(raw_options, dict):
        raw_options = [{'id': key, 'text': text} for key, text in raw_options.items()]
    if not isinstance(raw_options, list):
        raise ValueError(f"选项格式错误：{rec['id']}")
    options = []
    for i, option in enumerate(raw_options):
        if isinstance(option, str):
            option = {'text': option}
        if not isinstance(option, dict):
            raise ValueError(f"选项格式错误：{rec['id']}")
        key = str(option.get('id', option.get('key', chr(65 + i)))).strip()
        text = md_to_html(option.get('md', option.get('text', ''))) + figures(option)
        options.append({'id': key, 'text': text})
    keys = {o['id'] for o in options}
    if len(keys) < 2 or len(keys) != len(options) or '' in keys or any(not o['text'] for o in options):
        raise ValueError(f"选项缺失、为空或重复：{rec['id']}")
    if qtype == 'multiple':
        answers = json.loads(value) if value.startswith('[') else re.split(r'[,，、;；\s]+', value)
    else:
        answers = [value]
    if not answers or any(not isinstance(a, str) or a not in keys for a in answers) or len(set(answers)) != len(answers):
        raise ValueError(f"答案与选项不匹配：{rec['id']}")
    return options, answers if qtype == 'multiple' else value


def import_pack(source_dir, pack_id, symbol='C', include_quarantined=False):
    if not re.fullmatch(r'[a-z0-9][a-z0-9-]*', pack_id):
        raise ValueError('课程包 ID 只能包含小写字母、数字和连字符，且不能以连字符开头')
    packs = ROOT / 'data' / 'packs'
    target = packs / pack_id
    if target.is_symlink() or (target.exists() and not (target / 'pack.json').is_file()):
        raise ValueError(f'无法替换非课程包目录：{target}')
    packs.mkdir(parents=True, exist_ok=True)
    # Stage outside the pack discovery directory. A missing figure or malformed
    # record must not remove a previously working pack.
    with tempfile.TemporaryDirectory(dir=packs.parent, prefix='.import-') as temp:
        staged = Path(temp) / 'new-pack'
        staged.mkdir()
        stats = _write_pack(Path(source_dir), pack_id, symbol, include_quarantined, staged)
        previous = Path(temp) / 'previous-pack'
        if target.exists():
            target.rename(previous)
        try:
            staged.rename(target)
        except OSError:
            if previous.exists():
                previous.rename(target)
            raise
        return stats


def _write_pack(source_dir, pack_id, symbol, include_quarantined, out_dir):
    meta = json.loads((source_dir / 'meta.json').read_text(encoding='utf-8'))
    taxonomy = json.loads((source_dir / 'taxonomy.json').read_text(encoding='utf-8'))
    raw_lines = (source_dir / 'questions.jsonl').read_text(encoding='utf-8').splitlines()
    records = [json.loads(line) for line in raw_lines if line.strip()]

    chapters, valid_chapter_ids, node_map = build_chapters(taxonomy)
    target_assets = out_dir / 'assets'
    asset_manifest = {}
    source_assets = source_dir / 'assets'

    def figures(part):
        return figures_to_html(part.get('figures'), pack_id, source_assets, target_assets, asset_manifest)

    questions = []
    skipped_quarantined = 0
    for rec in records:
        quality = rec.get('quality') or {}
        is_quarantined = bool(quality.get('quarantined'))
        if is_quarantined and not include_quarantined:
            skipped_quarantined += 1
            continue
        kp_ids = (rec.get('tags') or {}).get('kp_ids') or []
        chapter_id = next((k for k in kp_ids if k in valid_chapter_ids), chapters[0]['id'])
        qtype = TYPE_MAP.get(rec.get('type'), 'solution')
        stem_html = md_to_html(rec['stem']['md']) + figures(rec['stem'])
        options, answer = grading_fields(rec, qtype, figures)
        solution_html = md_to_html(rec['solution']['md']) + figures(rec['solution'])
        if qtype != 'solution':
            solution_html = figures(rec['answer']) + solution_html
        raw_diff = (rec.get('tags') or {}).get('difficulty', 3)
        difficulty = DIFFICULTY_MAP.get(raw_diff, 'medium')
        src = rec.get('source') or {}
        ans_origin = (rec.get('answer') or {}).get('origin')
        source_label = src.get('ref') or rec['id']
        plain_stem = html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', stem_html)).strip())
        tags = list(dict.fromkeys([
            *(rec.get('tags') or {}).get('keywords', []),
            meta['name'],
        ]))
        questions.append({
            'id': rec['id'],
            'subjectId': pack_id,
            'chapterId': chapter_id,
            'type': qtype,
            'stem': stem_html,
            'options': options,
            'answer': answer,
            'analysis': solution_html,
            'acceptedAnswers': rec.get('acceptedAnswers', []),
            'difficulty': difficulty,
            'tags': tags,
            'concepts': [node_map[k]['name'] for k in kp_ids if k in node_map],
            'sourceLabel': source_label,
            'searchText': f'{source_label} {plain_stem}',
            'answerVerified': not is_quarantined,
            **({'answerOrigin': ans_origin} if ans_origin else {}),
            'analysisMissing': not bool(solution_html.strip()),
            'source': {
                'format': 'pack',
                'packId': pack_id,
                'batch': src.get('batch'),
                'ref': source_label,
                'rights': src.get('rights'),
                'url': src.get('url'),
                **({'answerOrigin': ans_origin} if ans_origin else {}),
            },
        })

    if not questions:
        raise ValueError('没有可导入的题目，已保留原课程包')
    subject = {
        'id': pack_id,
        'name': meta['name'],
        'description': meta.get('description', ''),
        'symbol': symbol,
        'chapters': chapters,
    }
    pack_data = {
        'format': 'zhixing.course-pack.v1',
        'id': pack_id,
        'courseCode': meta.get('code'),
        'subject': subject,
        'questions': questions,
        'assets': dict(sorted(asset_manifest.items())),
        'notes': meta.get('known_notes', []),
        'stats': {
            'sourceTotal': len(records),
            'included': len(questions),
            'skippedQuarantined': skipped_quarantined,
            'assets': len(asset_manifest),
        },
    }
    validate_pack(pack_data, out_dir)
    payload = json.dumps(pack_data, ensure_ascii=False, indent=2) + '\n'
    (out_dir / 'pack.json').write_text(payload, encoding='utf-8')
    return pack_data['stats']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', help='Directory containing meta.json, taxonomy.json, questions.jsonl, assets/')
    parser.add_argument('--id', required=True, help='Subject/pack id (e.g. chemistry)')
    parser.add_argument('--symbol', default='C', help='Short symbol shown in the course card')
    parser.add_argument('--include-quarantined', action='store_true', help='Include quarantined records as non-scorable')
    args = parser.parse_args()
    stats = import_pack(args.source, args.id, symbol=args.symbol, include_quarantined=args.include_quarantined)
    print(json.dumps(stats, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
