import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def install(dest, *skills, repo=ROOT):
    env = {**os.environ, "CLAUDE_SKILLS_DIR": str(dest)}
    return subprocess.run([str(Path(repo) / "install.sh"), *skills], env=env,
                          capture_output=True, text=True, check=True).stdout


class TestInstall(unittest.TestCase):
    def test_named_skill_brings_its_requirements(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = install(tmp, "apply-to-job")

            installed = {p.name for p in Path(tmp).iterdir()}
            self.assertEqual(installed, {"SETUP.md", "apply-to-job", "application-answers", "job-hunt"})
            self.assertIn("linked   job-hunt (needed by apply-to-job)", out)

    def test_shared_requirement_is_linked_once(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = install(tmp, "resume-update", "interview-prep")

            installed = {p.name for p in Path(tmp).iterdir()}
            self.assertEqual(installed, {"SETUP.md", "resume-update", "interview-prep", "job-hunt", "work-log",
                                         "application-answers"})
            self.assertEqual(out.count("job-hunt"), 1)

    def test_skill_without_requirements_installs_alone(self):
        with tempfile.TemporaryDirectory() as tmp:
            install(tmp, "todo")

            self.assertEqual({p.name for p in Path(tmp).iterdir()}, {"SETUP.md", "todo"})

    def test_chains_cycles_and_unknown_requirements(self):
        with tempfile.TemporaryDirectory() as repo, tempfile.TemporaryDirectory() as dest:
            shutil.copy(ROOT / "install.sh", repo)
            shutil.copy(ROOT / "SETUP.md", repo)
            for name, requires in {"a": "b", "b": "c, a, nope", "c": ""}.items():
                (Path(repo) / name).mkdir()
                line = f"requires: {requires}\n" if requires else ""
                (Path(repo) / name / "SKILL.md").write_text(f"---\nname: {name}\n{line}---\n")

            out = install(dest, "a", repo=repo)

            self.assertEqual({p.name for p in Path(dest).iterdir()}, {"SETUP.md", "a", "b", "c"})
            self.assertIn("linked   b (needed by a)", out)
            self.assertIn("linked   c (needed by b)", out)
            self.assertEqual(out.count("linked   a"), 1)
            self.assertIn("unknown  nope (needed by b)", out)


if __name__ == "__main__":
    unittest.main()
