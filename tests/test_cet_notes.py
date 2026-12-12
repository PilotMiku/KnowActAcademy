import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from build_cet_notes import pick_preview, topic_meta


class CetNotesTests(unittest.TestCase):
    def test_topic_meta_splits_writing_titles(self):
        self.assertEqual(topic_meta('001｜2026年6月第1套｜城市生活与自然'), {
            'no': '001', 'exam': '2026年6月第1套', 'topic': '城市生活与自然',
        })
        self.assertEqual(topic_meta('C4-001｜2026年6月第1套｜校园机器人的未来应用'), {
            'no': 'C4-001', 'exam': '2026年6月第1套', 'topic': '校园机器人的未来应用',
        })

    def test_topic_meta_splits_translation_titles(self):
        self.assertEqual(topic_meta('001科技与医疗'), {
            'no': '001', 'exam': '', 'topic': '科技与医疗',
        })
        self.assertEqual(topic_meta('写作高频词汇'), {})

    def test_preview_skips_markdown_tables(self):
        topics = [
            ('overview', '学习说明', '表格说明'),
            ('material-001', '001｜题目', '| 段落 | 本篇功能 | 可以模仿的做法 |\n'
                                       '| --- | --- | --- |\n'
                                       '**材料说明：**个人英文作文此前已提供；下面保留个人原文，再给出便于学习的中文理解。'),
        ]
        preview = pick_preview(topics)
        self.assertNotIn('|', preview)
        self.assertIn('个人英文作文此前已提供', preview)


if __name__ == '__main__':
    unittest.main()
