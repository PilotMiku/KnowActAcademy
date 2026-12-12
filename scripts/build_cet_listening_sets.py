"""Build the listening-practice catalogue for every paper with a reliable answer key.

Only reproducible, cross-checked sources are accepted:
1. curated keys in ``dist/data/cet-answer-keys.json`` (manually verified);
2. a clean ``KEYS`` / ``答案速查`` table with 25 numbered ABCD answers;
3. analysis prose where every numbered answer line is confirmed by an explicit
   "option X is correct" statement in the same explanation;
4. analysis prose where every ``X）【精析】`` lead letter is confirmed by a
   matching ``因此答案为 X）`` sentence and all 25 question numbers are aligned.

Guessed keys (for example keys inferred from option semantics when audio is
missing) are deliberately never accepted.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / 'dist/cet-content/catalog.json'
ANSWER_KEYS = ROOT / 'dist/data/cet-answer-keys.json'
OUTPUT = ROOT / 'dist/data/cet-listening-sets.json'

LETTERS = set('ABCD')

# Confirmation phrasings used by the older "答案与详解" PDFs.
CONFIRM_PATTERNS = (
    r'(?:选项\s*)?([A-D])\s*项?\s*为\s*正\s*确\s*答\s*[案菜]',
    r'答\s*案\s*选\s*([A-D])',
    r'故\s*选\s*([A-D])',
    r'答\s*案\s*为\s*([A-D])',
    r'([A-D])\s*项[^。；\n]{0,30}(?:正确|答案|贴切|符合)',
    r'得\s*出\s*([A-D])\s*项',
    r'([A-D])\s*项是',
    r'(?:正确|答案|贴切)[^。；\n]{0,12}?([A-D])\s*项',
)

# OCR sometimes renders "）" as ")" or "O", or drops it entirely.
LEAD_MARKER = r'([A-D])[）)O]?\s*【+\s*精\s*析'


def numbered_lines(fragment):
    """Read a two-row ``1. A  2. B`` style table."""
    lines = fragment.split('\n')
    result = {}
    for index, line in enumerate(lines[:-1]):
        numbers = re.findall(r'\b\d{1,2}\b', line)
        letters = re.findall(r'\b[A-O]\b', lines[index + 1])
        if numbers and len(numbers) == len(letters):
            for number, letter in zip(numbers, letters):
                number = int(number)
                if 1 <= number <= 55:
                    result.setdefault(number, letter)
    return result


def valid_listening(keys):
    """Return the 25-letter listening key or an empty string when unreliable."""
    answer = ''.join(keys.get(i, '') for i in range(1, 26))
    return answer if len(answer) == 25 and set(answer) <= LETTERS else ''


def listening_span(text):
    """Isolate the listening section of an analysis document."""
    start = text.find('Listening Comprehension')
    if start < 0:
        start = text.find('听力理解')
    if start < 0:
        return ''
    labels = ('Reading Comprehension', 'Part M', 'Part Ⅲ', 'Part III', 'Translation', '阅读理解')
    ends = [text.find(label, start) for label in labels]
    ends = [position for position in ends if position > start]
    return text[start:min(ends)] if ends else text[start:]


def extract_keys(pages):
    """Extract a clean KEYS / 答案速查 table (the highest-confidence format)."""
    text = '\n'.join(page['text'] for page in pages)
    key_table = re.search(r'(?m)^\s*KEYS\s*$', text)
    if key_table:
        found = valid_listening(numbered_lines(text[key_table.end():key_table.end() + 1800]))
        if found:
            return found
    # Analysis documents print a compact "答案速查" table: "1.A  2.B ...".
    quick = re.search(r'答案速查', text)
    if quick:
        fragment = text[quick.end():quick.end() + 1600]
        keys = {}
        for match in re.finditer(r'\b(\d{1,2})\s*[.．]\s*([A-O])', fragment):
            number = int(match.group(1))
            if 1 <= number <= 55:
                keys.setdefault(number, match.group(2))
        found = valid_listening(keys)
        if found:
            return found
    return ''


def explanation_confirms(block, letter):
    """Check that an explanation explicitly names ``letter`` as the answer."""
    for pattern in CONFIRM_PATTERNS:
        for match in re.findall(pattern, block):
            chosen = next((group for group in match if group), '') if isinstance(match, tuple) else match
            if chosen == letter:
                return True
    return False


def extract_checked_answer_lines(pages):
    """Extract per-question answer lines cross-checked by their explanation.

    Sources such as the 2015.12 analysis PDFs print answers as ``1.D``, ``2.B``
    followed by a explanation ending in ``选项D为正确答案``. Every one of the
    25 questions must have both markers and they must agree, otherwise the key
    is rejected as a whole.
    """
    section = listening_span('\n'.join(page['text'] for page in pages))
    if not section:
        return ''
    line_pattern = re.compile(r'(?m)^\s*(\d{1,2})[.．]?\s*\n?\s*([A-D])\s*$')
    matches = list(line_pattern.finditer(section))
    answers = {}
    for index, match in enumerate(matches):
        number = int(match.group(1))
        if not 1 <= number <= 25 or number in answers:
            continue
        letter = match.group(2)
        end = matches[index + 1].start() if index + 1 < len(matches) else len(section)
        if not explanation_confirms(section[match.start():end], letter):
            return ''
        answers[number] = letter
    return valid_listening(answers)


def extract_dual_marker_keys(pages):
    """Cross-check ``X）【精析】`` lead letters against ``答案为X）`` sentences.

    Two-column OCR interleaves physical lines, so question numbers must come
    from the ``句（N）`` citation *inside the same explanation block*, never
    from line order. For each lead marker we look forward for an answer
    sentence carrying the same letter, then read the ``句（N）`` reference
    between the two markers; the reference is the question number. A key is
    returned only when all 25 numbers are present without contradiction.
    """
    section = listening_span('\n'.join(page['text'] for page in pages))
    if not section:
        return ''
    markers = list(re.finditer(LEAD_MARKER, section))
    if len(markers) < 25:
        return ''
    answers = {}
    for marker in markers:
        letter = marker.group(1)[0]
        window = section[marker.start():marker.start() + 900]
        answer = re.search(r'答\s*案[^）]{0,80}?为\s*' + letter + r'[）)]?', window)
        if not answer:
            continue
        # The segment between lead and its matching answer belongs to one
        # explanation, even when other columns' lines are interleaved.
        segment = section[marker.end():marker.start() + answer.start()]
        numbers = [int(value) for value in
                   re.findall(r'句\s*[（(]\s*(\d{1,2})', segment)
                   if 1 <= int(value) <= 25]
        if not numbers:
            continue
        number = numbers[0]
        if number in answers and answers[number] != letter:
            return ''
        answers[number] = letter
    return valid_listening(answers)


def set_number(name):
    cn = {'一': '1', '二': '2', '三': '3'}
    match = re.search(r'第\s*([123一二三])\s*套|[_](\d)\.pdf', name)
    if match:
        value = next(group for group in match.groups() if group)
        return cn.get(value, value)
    return '1'


def audio_for(catalog, level, date, number):
    candidates = [entry for entry in catalog
                  if entry.get('category') == '听力音频' and entry.get('level') == level
                  and entry.get('date') == date and entry.get('audio')]
    for entry in candidates:
        if set_number(entry['name']) == number:
            return entry['audio']
    if len(candidates) == 1 and number == '1':
        return candidates[0]['audio']
    return ''


def analysis_answers(catalog):
    """Collect reproducible answer keys from analysis documents."""
    result = {}
    for entry in catalog:
        if not entry.get('text') or entry.get('category') == '真题PDF':
            continue
        source = ROOT / 'dist' / entry['text'].lstrip('./')
        if not source.is_file():
            continue
        pages = json.loads(source.read_text())
        key = extract_keys(pages)
        origin = '试卷或解析答案速查表'
        if not key:
            key = extract_checked_answer_lines(pages)
            origin = '解析逐题答案行与选项正确性说明交叉核对'
        if not key:
            key = extract_dual_marker_keys(pages)
            origin = '解析【精析】与答案为双标记交叉核对'
        if not key:
            continue
        result[(entry.get('level'), entry.get('date'), set_number(entry['name']))] = (key, origin)
    return result


def build():
    catalog = json.loads(CATALOG.read_text())
    curated = json.loads(ANSWER_KEYS.read_text())
    analysis_keys = analysis_answers(catalog)

    sets = []
    for entry in catalog:
        if entry.get('category') not in ('真题PDF', '真题Word') or not entry.get('text'):
            continue
        source = ROOT / 'dist' / entry['text'].lstrip('./')
        if not source.is_file():
            continue
        paper_id = source.stem
        # Word papers are only included when a curated key exists: this avoids
        # duplicate paper-only rows while keeping reliable 2024.06 keys usable.
        if entry['category'] == '真题Word' and paper_id not in curated:
            continue
        pages = json.loads(source.read_text())
        number = set_number(entry['name'])
        curated_entry = curated.get(paper_id, {})
        listen = curated_entry.get('listening', '')
        origin = curated_entry.get('source', '')
        if not listen:
            listen = extract_keys(pages)
            origin = '试卷或解析答案速查表'
        if not listen:
            listen, origin = analysis_keys.get(
                (entry.get('level'), entry.get('date'), number), ('', ''))
        if not listen:
            continue
        if not valid_listening({index: letter for index, letter in enumerate(listen, start=1)}):
            continue
        sets.append({
            'id': paper_id,
            'level': entry['level'],
            'date': entry['date'],
            'set': number,
            'name': entry['name'],
            'paper': entry['text'],
            'audio': audio_for(catalog, entry['level'], entry['date'], number),
            'answers': listen,
            'source': origin,
        })
    # The same exam can have two transcriptions; keep the one with audio (or the canonical filename).
    unique = {}
    for item in sets:
        key = (item['level'], item['date'], item['set'])
        current = unique.get(key)
        if current is None or (item['audio'] and not current['audio']) or (
            bool(item['audio']) == bool(current['audio']) and item['name'].startswith('cet')
        ):
            unique[key] = item
    sets = sorted(unique.values(), key=lambda item: (item['level'], item['date'], item['set']), reverse=True)
    OUTPUT.write_text(json.dumps(sets, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{len(sets)} listening sets, {sum(bool(item["audio"]) for item in sets)} with audio')


if __name__ == '__main__':
    build()
