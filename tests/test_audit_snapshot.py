import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import audit_questions as audit


class AuditSnapshotTests(unittest.TestCase):
    def test_build_reproduces_every_row_without_local_artifacts(self):
        read = audit.read

        def tracked_only(name, default=None):
            self.assertTrue(name.startswith('data/'), name)
            return read(name, default)

        with patch.object(audit, 'read', tracked_only):
            report = audit.scan()
        self.assertEqual(report, read('data/question-audit.json'))
        self.assertEqual(audit.publish_evidence(report), read(audit.EVIDENCE))

    def test_rejects_wrong_bank_and_inexact_question_coverage(self):
        questions = [{'id': 'a'}, {'id': 'b'}]
        for digest, ids in [('old', ['a', 'b']), ('current', ['a']),
                            ('current', ['a', 'b', 'a']), ('current', ['a', 'c'])]:
            with self.subTest(digest=digest, ids=ids), self.assertRaises(ValueError):
                audit.unpack_evidence({
                    'bankSha256': digest,
                    'groups': [{'transcription': 'source-checked', 'prose': 'visually-restored', 'ids': ids}],
                }, 'current', questions)
