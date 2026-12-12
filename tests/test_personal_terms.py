import tempfile
import unittest
from pathlib import Path

from personal_terms import load_terms


class TestLoadTerms(unittest.TestCase):
    def test_empty_file_returns_empty_list(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "terms.txt"
            path.write_text("")

            self.assertEqual(load_terms(path), [])

    def test_comment_only_file_returns_empty_list(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "terms.txt"
            path.write_text("# comment\n   # indented comment\n\n   \n")

            self.assertEqual(load_terms(path), [])

    def test_valid_terms_are_preserved(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "terms.txt"
            path.write_text("Alice\n# comment\n\n Bob \n")

            self.assertEqual(load_terms(path), ["Alice", "Bob"])


if __name__ == "__main__":
    unittest.main()
