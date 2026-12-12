"""Prepare study-note topics from the site's transcribed Markdown."""
import json
import re
from itertools import takewhile

import markdown

SECTION = re.compile(r'^<a id="([\w-]+)"></a>\n#{2,3} (.+)\n', re.M)
BOOKS = {
    '四级写作积累.md': ('cet4', '写作积累'),
    '写作积累.md': ('cet6', '写作积累'),
    '翻译积累.md': ('cet6', '翻译积累'),
}
LESSON = re.compile(r'(?:cet4-writing-|material-)\d{3}$')
PREVIEW = re.compile(r'^#{3,4} (?:审题与写作逻辑|写作结构与可迁移思路|中文原文|真题信息与题目要求).*\n+([^#\n].*)', re.M)
CET4_PRACTICE = {
    '001': '学校应该先开展一项小范围试点，再决定是否扩大智能储物柜服务。',
    '002': '这项措施可以缩短等待时间，而且无需增加预算。',
    '003': '我支持要求大一新生参加志愿服务，前提是他们可以从不同的服务形式中选择。',
    '004': '我提议学生会设立同伴辅导项目，为同学提供更有针对性的学业支持。',
    '005': '有人可能认为数字素养必修课会压缩选修空间，但它所教授的技能在各学科都有用。',
    '006': '与其只在截止日期前去写作中心，学生不妨在选题阶段就寻求反馈。',
    '007': '修读信息素养课程能让学生学会查找、评估资料，并负责任地引用来源。',
    '008': '使用技术应当促进深度阅读，避免妨碍它。',
    '009': '接触跨学科项目能开阔学生的视野，并培养他们与不同领域的人合作的能力。',
    '010': '外卖业的快速发展带来便利，也带来了包装废弃物和劳动条件方面的挑战。',
    '011': '高校可以把选修课与博物馆参观、社区访谈结合起来，帮助学生了解更多地方历史。',
    '012': '学生可以在学习区域放低声音并礼貌提醒他人，让校园更安静。',
}


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')


def topic_meta(title):
    """Split "001｜2026年6月第1套｜主题" into chips used by the topic list."""
    parts = [part.strip() for part in re.split(r'[｜|]', title)]
    number = re.fullmatch(r'[A-Za-z]*\d*[-_]?\d{2,3}', parts[0]) if parts else None
    if number:
        return {'no': parts[0], 'exam': parts[1] if len(parts) > 1 else '',
                'topic': '｜'.join(parts[2:]) if len(parts) > 2 else ''}
    # Translation topics use "001科技与医疗" without separators.
    plain = re.match(r'^(\d{2,3})\s*(.+)$', title.strip())
    if plain:
        return {'no': plain.group(1), 'exam': '', 'topic': plain.group(2)}
    return {}


def clean_preview(line):
    line = line.strip()
    if not line or line.startswith(('|', '#', '-', '*', '>')):
        return ''
    clean = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', line)
    clean = re.sub(r'[*`_\[\]]', '', clean).strip()
    return clean if len(clean) >= 20 else ''


def pick_preview(topics):
    """Use a readable sentence, not a Markdown table header, as the card preview."""
    lessons = [body for topic, _, body in topics if LESSON.fullmatch(topic)]
    for body in lessons:
        for match in PREVIEW.finditer(body):
            if clean := clean_preview(match.group(1)):
                return clean[:140]
    for body in lessons:
        for match in re.finditer(r'^\*\*材料说明：\*\*(.+)$', body, re.M):
            if clean := clean_preview(match.group(1)):
                return clean[:140]
    for body in lessons:
        for line in body.split('\n'):
            if clean := clean_preview(line):
                return clean[:140]
    return ''


def render_topic(topic, text):
    if topic.startswith('cet4-writing-') and (prompt := CET4_PRACTICE.get(topic[-3:])):
        text = text.replace(
            '<details><summary>迁移练习参考答案</summary>',
            f'### 迁移练习（本站补充）\n\n试用本节表达将这句话译成英文。\n\n{prompt}\n\n'
            '<details><summary>迁移练习参考答案</summary>', 1)
    return markdown.markdown(text, extensions=['sane_lists', 'tables', 'fenced_code'])


def build_cet_notes(site):
    catalog = json.loads((site / 'cet-content/catalog.json').read_text(encoding='utf-8'))
    folder = site / 'cet-notes'
    folder.mkdir()
    index = []
    for entry in catalog:
        if entry['category'] != '学习笔记':
            continue
        source = site / entry['text']
        text = '\n'.join(page['text'] for page in json.loads(source.read_text(encoding='utf-8')))
        sections = list(SECTION.finditer(text))
        first = sections[0].start() if sections else len(text)
        topics = [('overview', '学习说明', text[:first])]
        for i, section in enumerate(sections):
            end = sections[i + 1].start() if i + 1 < len(sections) else len(text)
            topics.append((*section.groups(), text[section.end():end]))
        headings = [{'id': topic, 'title': title, 'lesson': bool(LESSON.fullmatch(topic)),
                     'meta': topic_meta(title)}
                    for topic, title, _ in topics]
        level, title = BOOKS.get(entry['name'], ('', '学习方法与资料说明'))
        index.append({
            'id': source.stem, 'name': entry['name'], 'level': level, 'title': title, 'topics': headings,
            'preview': pick_preview(topics),
        })
        parsed = {}
        for i, (topic, _, body) in enumerate(topics):
            if not body.strip():
                lessons = takewhile(lambda row: LESSON.fullmatch(row[0]), topics[i + 1:])
                body = '\n'.join(f'- [{title}](#{lesson})' for lesson, title, _ in lessons)
            parsed[topic] = render_topic(topic, body)
        write_json(folder / source.name, parsed)
    write_json(folder / 'index.json', index)
