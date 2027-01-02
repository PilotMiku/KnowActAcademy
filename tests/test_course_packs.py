"""Tests for decoupled course pack validation and build-time composition."""
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))

from course_packs import compose_bank, copy_pack_assets, load_packs, remove_confirmed_duplicates, verify_pack_assets
import import_course_pack


def make_source(root):
    source = Path(root) / 'source'
    source.mkdir()
    (source / 'meta.json').write_text(json.dumps({'name': 'Course'}))
    (source / 'taxonomy.json').write_text(json.dumps({
        'nodes': [{'id': 'chapter', 'level': 1, 'name': 'Chapter'}],
    }))
    return source


class CoursePackTests(unittest.TestCase):
    def test_xigai_preserves_math_bank_and_revision_history(self):
        base_bank = json.loads((ROOT / 'dist/data/bank.json').read_text(encoding='utf-8'))
        base_len = len(base_bank['questions'])
        base_rev = base_bank['revision']
        base_subjects = len(base_bank['subjects'])


        merged, summary = compose_bank(base_bank, ROOT)
        self.assertEqual(len(base_bank['questions']), base_len)
        self.assertEqual(base_bank['revision'], base_rev)
        self.assertEqual(len(base_bank['subjects']), base_subjects)

        self.assertEqual(merged['sourceRevision'], base_rev)
        self.assertEqual(len(merged['questionAliases']), 760)
        self.assertEqual(len(merged['questions']), base_len - 760 + 1245)
        self.assertIn(base_rev, merged['previousRevisions'])
        self.assertIn('pdf-0d8d35058b36c009', merged['previousRevisions'])
        self.assertEqual(sum(bool(q.get('alsoInChapters')) for q in merged['questions']), 16)
        self.assertRegex(merged['revision'], r'^pdf-[a-f0-9]{16}$')
        self.assertNotEqual(merged['revision'], base_rev)
        self.assertEqual(merged['revision'], compose_bank(base_bank, ROOT)[0]['revision'])
        self.assertEqual(len(merged['subjects']), base_subjects + len(summary))
        self.assertIn('pdf-ec14562e87420e87', merged['previousRevisions'])
        self.assertIn('pdf-50b8636661ba5579', merged['previousRevisions'])
        self.assertEqual([(p['id'], p['questions']) for p in summary], [('xigai', 1245)])
        questions = [q for q in merged['questions'] if q['subjectId'] == 'xigai']
        self.assertEqual(len({q['chapterId'] for q in questions}), 18)
        self.assertEqual(sum(q['type'] == 'multiple' for q in questions), 491)
        for q in questions:
            self.assertEqual(isinstance(q['answer'], list), q['type'] == 'multiple')
            self.assertTrue(q['analysis'])

    def test_duplicate_removal_rejects_changed_content_and_invalid_targets(self):
        bank = json.loads((ROOT / 'dist/data/bank.json').read_text(encoding='utf-8'))
        reviewed = json.loads((ROOT / 'data/confirmed-duplicates.json').read_text(encoding='utf-8'))
        old = next(iter(reviewed))
        target, order, before, after = reviewed[old]
        pair = {old: reviewed[old]}
        bank['questions'] = [q for q in bank['questions'] if q['id'] in (old, target)]
        self.assertEqual([q['id'] for q in remove_confirmed_duplicates(bank, pair)['questions']], [target])
        for question in bank['questions']:
            with patch.dict(question, stem='changed'):
                with self.assertRaisesRegex(ValueError, '重新核对'):
                    remove_confirmed_duplicates(bank, pair)
            with patch.dict(question, answerVerified=False):
                with self.assertRaisesRegex(ValueError, '答案不一致'):
                    remove_confirmed_duplicates(bank, pair)
        with self.assertRaisesRegex(ValueError, '答案不一致'):
            remove_confirmed_duplicates(bank, {old: [target, order[1:] + order[0], before, after]})
        with self.assertRaisesRegex(ValueError, '指向无效'):
            remove_confirmed_duplicates(bank, {**pair, target: reviewed[old]})

    def test_copy_and_verify_pack_assets(self):
        from PIL import Image
        from course_packs import sha256_file
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            pack = root / 'data/packs/demo'
            (pack / 'assets').mkdir(parents=True)
            image = pack / 'assets/demo.png'
            Image.new('RGB', (2, 2)).save(image)
            (pack / 'pack.json').write_text(json.dumps({
                'format': 'zhixing.course-pack.v1', 'id': 'demo',
                'subject': {'id': 'demo', 'name': 'Demo'}, 'questions': [],
                'assets': {'demo.png': {'sha256': sha256_file(image)}},
            }))
            self.assertEqual(copy_pack_assets(root, root / 'site'), 1)
            self.assertEqual(verify_pack_assets(root, root / 'site'), 1)

    def test_import_replaces_only_a_validated_pack(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(import_course_pack, 'ROOT', Path(tmp)):
            source = make_source(tmp)
            record = {'id': 'q1', 'type': 'solve', 'stem': {'md': 'Question'},
                      'answer': {'md': 'Answer'}, 'solution': {'md': 'Solution'}}
            records = source / 'questions.jsonl'
            records.write_text(json.dumps(record))
            with self.assertRaisesRegex(ValueError, '课程包 ID'):
                import_course_pack.import_pack(source, '../elsewhere')
            import_course_pack.import_pack(source, 'demo')
            published = Path(tmp) / 'data/packs/demo/pack.json'
            before = published.read_bytes()
            records.write_text(json.dumps({**record, 'stem': {'md': 'New', 'figures': [{'path': 'missing.webp'}]}}))
            with self.assertRaises(FileNotFoundError):
                import_course_pack.import_pack(source, 'demo')
            self.assertEqual(published.read_bytes(), before)
            records.write_text('\n'.join([json.dumps(record)] * 2))
            with self.assertRaisesRegex(ValueError, '题号重复'):
                import_course_pack.import_pack(source, 'demo')
            self.assertEqual(published.read_bytes(), before)
            records.write_text(json.dumps({**record, 'quality': {'quarantined': True}}))
            with self.assertRaisesRegex(ValueError, '没有可导入的题目'):
                import_course_pack.import_pack(source, 'demo')
            self.assertEqual(published.read_bytes(), before)
            records.write_text(json.dumps({**record, 'id': 'q2'}))
            import_course_pack.import_pack(source, 'demo')
            self.assertEqual(load_packs(tmp)[0][0]['questions'][0]['id'], 'q2')

    def test_import_preserves_auto_grading_keys_and_rich_solutions(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(import_course_pack, 'ROOT', Path(tmp)):
            source = make_source(tmp)
            base = {'stem': {'md': 'Question'}, 'solution': {'md': 'Solution'}}
            choices = [{'id': 'X', 'md': '**One**'}, {'id': 'Y', 'text': 'Two'}]
            rows = [
                {'id': 's', 'type': 'single', 'options': choices, 'answer': {'md': 'X'}},
                {'id': 'm', 'type': 'multiple', 'options': choices, 'answer': {'md': 'X、Y'}},
                {'id': 'b', 'type': 'boolean', 'answer': {'md': 'True'}},
                {'id': 'f', 'type': 'fill', 'answer': {'md': '1/2'}, 'acceptedAnswers': ['0.5']},
                {'id': 'p', 'type': 'proof', 'answer': {'md': 'Result'}},
            ]
            records = source / 'questions.jsonl'
            records.write_text('\n'.join(json.dumps({**base, **r}) for r in rows))
            import_course_pack.import_pack(source, 'demo')
            questions = load_packs(tmp)[0][0]['questions']
            self.assertEqual([q['answer'] for q in questions], ['X', ['X', 'Y'], 'true', '1/2', '<p>Result</p>'])
            self.assertEqual(questions[0]['options'][0], {'id': 'X', 'text': '<p><strong>One</strong></p>'})
            self.assertEqual([o['id'] for o in questions[2]['options']], ['true', 'false'])
            self.assertEqual(questions[3]['acceptedAnswers'], ['0.5'])
            records.write_text(json.dumps({**base, **rows[0], 'answer': {'md': 'Z'}}))
            with self.assertRaisesRegex(ValueError, '答案与选项不匹配'):
                import_course_pack.import_pack(source, 'demo')
            self.assertEqual(load_packs(tmp)[0][0]['questions'], questions)


if __name__ == '__main__':
    unittest.main()
