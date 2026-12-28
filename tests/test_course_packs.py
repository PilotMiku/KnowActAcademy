"""Tests for decoupled course pack validation and build-time composition."""
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))

from course_packs import compose_bank, copy_pack_assets, load_packs, verify_pack_assets
import import_course_pack


class CoursePackTests(unittest.TestCase):
    def test_chemistry_pack_loads_and_composes_without_mutating_base(self):
        base_bank = json.loads((ROOT / 'dist/data/bank.json').read_text(encoding='utf-8'))
        base_len = len(base_bank['questions'])
        base_rev = base_bank['revision']
        base_subjects = len(base_bank['subjects'])

        packs = load_packs(ROOT)
        self.assertTrue(any(p['id'] == 'chemistry' for p, _ in packs))

        merged, summary = compose_bank(base_bank, ROOT)
        self.assertEqual(len(base_bank['questions']), base_len)
        self.assertEqual(base_bank['revision'], base_rev)
        self.assertEqual(len(base_bank['subjects']), base_subjects)

        self.assertEqual(merged['sourceRevision'], base_rev)
        self.assertRegex(merged['revision'], r'^pdf-[a-f0-9]{16}$')
        self.assertNotEqual(merged['revision'], base_rev)
        self.assertEqual(merged['revision'], compose_bank(base_bank, ROOT)[0]['revision'])
        self.assertEqual(len(merged['subjects']), base_subjects + len(summary))
        chem = next(s for s in merged['subjects'] if s['id'] == 'chemistry')
        self.assertEqual(chem['symbol'], 'C')
        chem_questions = [q for q in merged['questions'] if q['subjectId'] == 'chemistry']
        self.assertEqual(len(chem_questions), 302)
        self.assertTrue(all(q['type'] == 'solution' for q in chem_questions))
        self.assertTrue(all(q['answerOrigin'] == 'ai' for q in chem_questions))
        self.assertTrue(all(q['source']['format'] == 'pack' for q in chem_questions))

    def test_copy_and_verify_pack_assets(self):
        with tempfile.TemporaryDirectory() as tmp:
            copied = copy_pack_assets(ROOT, tmp)
            self.assertEqual(copied, 9)
            verified = verify_pack_assets(ROOT, tmp)
            self.assertEqual(verified, 9)

    def test_import_replaces_only_a_validated_pack(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(import_course_pack, 'ROOT', Path(tmp)):
            source = Path(tmp) / 'source'
            source.mkdir()
            (source / 'meta.json').write_text(json.dumps({'name': 'Course'}))
            (source / 'taxonomy.json').write_text(json.dumps({
                'nodes': [{'id': 'chapter', 'level': 1, 'name': 'Chapter'}],
            }))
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


if __name__ == '__main__':
    unittest.main()
