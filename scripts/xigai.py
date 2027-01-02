"""Convert the original chapter export into the site's course pack format."""
from collections import Counter
import json


def xigai_pack(path):
    data = json.loads(path.read_text(encoding='utf-8'))
    chapters = {}
    for row in data['chapters']:
        index = row['index']
        chapters[index] = {
            'id': f'xigai-{index}', 'questionCount': row['total'],
            'name': (f'第{index}章 ' if index else '') + row['title'],
        }

    questions = []
    counts = Counter()
    for row in data['questions']:
        index = row['chapterIndex']
        chapter = chapters[index]
        kind = {'single': 'single', 'multi': 'multiple'}[row['type']]
        options = [{'id': o['key'], 'text': o['text']} for o in row['options']]
        keys = {o['id'] for o in options}
        answers = row['answer']
        if (len(keys) != len(options) or len(keys) < 2 or not set(answers) <= keys
                or len(set(answers)) != len(answers)
                or (len(answers) != 1 if kind == 'single' else len(answers) < 2)):
            raise ValueError(f"习概第 {row['no']} 题选项与答案不匹配")
        counts[index, row['type']] += 1
        questions.append({
            'id': 'xigai-' + row['id'], 'subjectId': 'xigai', 'chapterId': chapter['id'],
            'type': kind, 'stem': row['stem'], 'options': options,
            'answer': answers[0] if kind == 'single' else answers,
            'analysis': row['analysis'], 'tags': ['习概', row['chapter']],
            'sourceLabel': f"{chapter['name']} · 第 {row['no']} 题",
            'source': {'format': 'pack', 'sources': row['sources']},
            'searchText': ' '.join([row['stem'], *(o['text'] for o in options)]),
        })
    for row in data['chapters']:
        if (any(counts[row['index'], k] != row[k] for k in ('single', 'multi'))
                or row['total'] != row['single'] + row['multi']):
            raise ValueError(f"习概章节题数不匹配：{row['title']}")
    return {
        'format': 'zhixing.course-pack.v1', 'id': 'xigai',
        'subject': {'id': 'xigai', 'name': '习概', 'symbol': '习',
                    'description': '习近平新时代中国特色社会主义思想概论',
                    'chapters': list(chapters.values())},
        'questions': questions,
    }
