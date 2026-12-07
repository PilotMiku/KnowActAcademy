"""Read the explicit subject catalog and verify all source PDF files before indexing."""
import hashlib
import json
import pathlib
import re

import fitz
from source_archives import load_archives
from final_exam_sources import load_exam_sources


def load_inventory(root):
    root = pathlib.Path(root).resolve()
    catalog = json.loads((root / 'data/catalog.json').read_text())
    archives = load_archives(root)
    saved_path = root / 'data/pdf-inventory.json'
    saved = {r['path']: r for r in json.loads(saved_path.read_text())} if saved_path.exists() else {}
    inventory, paths, subject_ids, chapter_ids, document_ids = [], set(), set(), set(), set()
    for subject in catalog['subjects']:
        if subject['id'] in subject_ids:
            raise ValueError('Duplicate subject: ' + subject['id'])
        subject_ids.add(subject['id'])
        for chapter_number, chapter in enumerate(subject['chapters'], 1):
            key = (subject['id'], chapter['id'])
            if key in chapter_ids:
                raise ValueError('Duplicate chapter: ' + str(key))
            chapter_ids.add(key)
            for section_number, item in enumerate(chapter['documents'], 1):
                relative = pathlib.Path(item['path'])
                path = (root / relative).resolve()
                if relative.is_absolute() or root not in path.parents or path.suffix.lower() != '.pdf':
                    raise ValueError('Invalid source PDF path: ' + str(relative))
                if str(relative) in paths:
                    raise ValueError('Duplicate source PDF: ' + str(relative))
                paths.add(str(relative))
                # The stored ID survives a PDF rename or move. Legacy catalogs without
                # IDs retain the original path-derived ID on their first migration.
                document_id = item.get('id') or 's-' + hashlib.sha256(str(relative).encode()).hexdigest()[:12]
                if not isinstance(document_id, str) or not re.fullmatch(r's-[a-f0-9]{12}', document_id):
                    raise ValueError('Invalid document ID: ' + str(document_id))
                if document_id in document_ids:
                    raise ValueError('Duplicate document ID: ' + document_id)
                document_ids.add(document_id)
                exported_number = re.match(r'^\d+(?:\.\d+)*', item['name'])
                metadata = {
                    'name': item['name'], 'subjectName': subject['name'],
                    'parentId': chapter['id'], 'chapterNo': chapter_number,
                    'number': exported_number[0] if exported_number else f'{chapter_number}.{section_number}',
                }
                archived = archives.get(relative.as_posix())
                if archived and not path.exists():
                    record = saved.get(relative.as_posix())
                    if (not record or record['id'] != document_id or record['sha256'] != archived['sha256']
                            or record['bytes'] != archived['bytes'] or record['subjectId'] != subject['id']):
                        raise ValueError('Archived PDF metadata does not match catalog: ' + str(relative))
                    inventory.append({**{k: v for k, v in record.items() if k != 'revision'}, **metadata})
                    continue
                with fitz.open(path) as document:
                    match = re.search(r'共\s*(\d+)\s*道题', document[0].get_text())
                    if not match:
                        raise ValueError('Missing exported question count: ' + str(relative))
                    pages = len(document)
                inventory.append({
                    'id': document_id, 'path': str(relative), 'subjectId': subject['id'], **metadata,
                    'bytes': path.stat().st_size, 'pages': pages,
                    'expectedQuestions': int(match[1]),
                    'sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
                })
    candidates = {str(p.relative_to(root)) for p in root.rglob('*.pdf')
                  if p.relative_to(root).parts[0] != '四六级原始资料'
                  and p.relative_to(root).parts[:2] != ('dist', 'cet-papers')
                  and not any(part.startswith('.') or part in {'node_modules', 'artifacts', '_site'}
                             for part in p.relative_to(root).parts)}
    # Reading notes are registered separately and are not multiple-choice PDF exports.
    knowledge_registry = root / 'data/knowledge-sources.json'
    reference_paths = set()
    if knowledge_registry.exists():
        references = json.loads(knowledge_registry.read_text())['sources']
        reference_paths = {s['path'] for s in references if s['type'] == 'pdf'}
    exam_paths = {source['path'] for source in load_exam_sources(root).values()}
    unknown = candidates - paths - reference_paths - exam_paths
    if unknown:
        if any(path.startswith('question-bank/习概/') for path in unknown):
            raise ValueError('New study PDFs were found. Run scripts/index_knowledge.py before indexing the math bank.')
        raise ValueError('Add these PDFs to data/catalog.json before rebuilding: ' + ', '.join(sorted(unknown)))
    return catalog, inventory


def linear_catalog(root):
    catalog = json.loads((root / 'data/catalog.json').read_text())
    return next(subject for subject in catalog['subjects'] if subject['id'] == 'linear')


def apply_linear_layout(bank, catalog):
    """Apply the syllabus to a merged bank while retaining all existing IDs."""
    subject = next(subject for subject in bank['subjects'] if subject['id'] == 'linear')
    parents = {chapter['id']: chapter for chapter in subject['chapters']}
    children = {child['name']: child for chapter in parents.values() for child in chapter['children']}
    sections = {section['id']: section for section in bank['sections'] if section['subjectId'] == 'linear'}
    ordered_sections = []
    subject['description'] = catalog['description']
    subject['chapters'] = []
    for chapter_no, chapter in enumerate(catalog['chapters'], 1):
        parent = parents[chapter['id']]
        parent['name'] = chapter['name']
        names = [document['name'] for document in chapter['documents']]
        for supplemental in chapter.get('supplementalSections', []):
            anchor = next(document['name'] for document in chapter['documents']
                          if document['id'] == supplemental['after'])
            names.insert(names.index(anchor) + 1, supplemental['name'])
        parent['children'] = [children.pop(name) for name in names]
        parent['questionCount'] = sum(child['questionCount'] for child in parent['children'])
        for section_no, child in enumerate(parent['children'], 1):
            section = sections[child['id']]
            section.update(parentId=parent['id'], chapterNo=chapter_no, number=f'{chapter_no}.{section_no}')
            ordered_sections.append(section)
        subject['chapters'].append(parent)
    if children or set(sections) != {section['id'] for section in ordered_sections}:
        raise ValueError('Linear algebra syllabus does not cover every section')
    order = {section['id']: index for index, section in enumerate(ordered_sections)}
    questions = sorted((q for q in bank['questions'] if q['subjectId'] == 'linear'),
                       key=lambda q: order[q['chapterId']])
    # Keep other subjects in their existing positions and preserve order within each section.
    for key, ordered in [('sections', ordered_sections), ('questions', questions)]:
        rows = iter(ordered)
        bank[key][:] = [next(rows) if row['subjectId'] == 'linear' else row for row in bank[key]]


def write_json(path, value, pretty=False):
    path = pathlib.Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(path.suffix + '.tmp')
    temporary.write_text(json.dumps(value, ensure_ascii=False, indent=2 if pretty else None,
                                    separators=None if pretty else (',', ':')) + '\n')
    temporary.replace(path)
