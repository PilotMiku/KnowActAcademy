import unittest
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from independent_recompute import option_value, unique_match
from transcription_audit import attach_reviews, option_comparison, variant_digest


class CandidateReviewTests(unittest.TestCase):
    def test_matching_needs_all_options_and_one_result(self):
        options = [{'id': 'B'}, {'id': 'A'}]
        self.assertIsNone(unique_match(1, options, [1, None]))
        self.assertIsNone(unique_match(1, options, [1, 1.0001]))
        self.assertEqual(unique_match(1, options, [1, 2]), 'B')

    def test_formula_requires_review_and_matching_pack(self):
        key, version = 'a'*24, 'b'*16
        image = f'<p><img src="/api/question-figure/{version}/{key}" alt="公式"></p>'
        entry = {'version': version, 'latex': r'\frac{1}{2};', 'review':'visually-checked-original'}
        self.assertEqual(option_value(image, {key:entry}), 0.5)
        self.assertIsNone(option_value(image.replace(version, 'c'*16), {key:entry}))
        self.assertIsNone(option_value(image, {key:{**entry,'review':'draft'}}))
        self.assertIsNone(option_value(image+image, {key:entry}))

    def test_option_order_and_multiplicity_are_distinct(self):
        def q(texts, answer):
            return {'options':[{'id':k,'text':s} for k,s in zip('ABC', texts)], 'answer':answer}
        first = q('xyy','A')
        self.assertEqual(option_comparison([first,q('yxy','B')]),'same-choice')
        self.assertEqual(option_comparison([first,q('yxy','A')]),'different-choice')
        self.assertEqual(option_comparison([first,q('xxy','A')]),'different-options')

    def test_variant_review_requires_exact_coverage_and_unchanged_source(self):
        ids = ['one', 'two']
        questions = {k: dict(id=k, stem='same', options=[dict(id='A', text=k)],
                             answer='A', answerVerified=True) for k in ids}
        groups = [dict(questionIds=ids, comparison='different-options')]
        review = dict(questionIds=ids, answers=['A', 'A'], reason='checked',
                      sha256=variant_digest(questions.values()))
        for invalid in ([], [review, review], [dict(review, answers=['A', None])],
                        [dict(review, answers=['A', 'B'])], [dict(review, numericOnly=['two'])]):
            with self.assertRaises(ValueError):
                attach_reviews(groups, questions, invalid)
        self.assertEqual(attach_reviews(groups, questions, [review]), {'matchingLetters': 2})
        questions['two']['options'][0]['text'] = 'changed'
        with self.assertRaisesRegex(ValueError, '已变化'):
            attach_reviews(groups, questions, [review])
