"""Tests for decoupled course pack validation and build-time composition."""
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))

from course_packs import compose_bank, copy_pack_assets, load_packs, verify_pack_assets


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
        self.assertTrue(merged['revision'].startswith(base_rev + '-p'))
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


if __name__ == '__main__':
    unittest.main()
