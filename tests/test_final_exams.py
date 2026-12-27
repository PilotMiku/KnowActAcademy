"""Check that published final exams still match the proofread source pages."""
from base64 import b64decode
from io import BytesIO
import json
from pathlib import Path
import sys
import unittest

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DOCUMENTS = ROOT / 'experiments/pdf-documents'
sys.path.insert(0, str(ROOT / 'scripts'))
sys.path.insert(0, str(DOCUMENTS))
from final_exam_sources import check_transcriptions, load_exam_sources
from publish_final_exams import read_columns, read_formulas


class FinalExamTests(unittest.TestCase):
    def content(self, columns):
        # Compare captions and image dimensions across different WebP encoders.
        def normalize(token):
            self.assertIn(token[0], {'m', 't', 'fig'})
            if token[0] != 'fig':
                return token
            with Image.open(BytesIO(b64decode(token[2], validate=True))) as image:
                self.assertEqual(image.format, 'WEBP')
                image.verify()
                return ['fig', token[1], image.size]

        return [[[normalize(token) for token in line] for line in column] for column in columns]

    def test_published_text_and_equations_match_every_page(self):
        site = ROOT / 'dist'
        check_transcriptions(ROOT, site)
        sources = load_exam_sources(ROOT)
        catalog = json.loads((site / 'data/final-exams.json').read_text())
        columns = []
        expected = set()
        for paper in catalog['papers']:
            identity = paper['id']
            file = site / 'final-exams' / f"{identity}.{paper['revision']}.json"
            for kind, pages in json.loads(file.read_text())['parts'].items():
                for page in pages:
                    number = page['number']
                    with self.subTest(paper=identity, kind=kind, number=number):
                        if kind == 'solutions':
                            md = DOCUMENTS / 'final-exam-solutions' / f'{identity}-{number}.md'
                        else:
                            self.assertIs(page.get('reviewed'), True)
                            suffix = '' if kind == 'paper' else '-' + kind
                            md = DOCUMENTS / 'final-exam-reviewed' / f'{identity}{suffix}-{number}.md'
                        expected.add(md)
                        original = ROOT / sources[page['source']]['path']
                        lines = read_columns(md, original, number)
                        self.assertEqual(self.content(page['columns']), self.content(lines))
                        columns.append(lines)
        self.assertEqual(expected, set(DOCUMENTS.glob('final-exam-reviewed/*.md')) |
                         set(DOCUMENTS.glob('final-exam-solutions/*.md')))
        read_formulas(columns, use_ocr=False)
