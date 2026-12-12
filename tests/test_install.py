import os
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def install(dest, *skills):
    env = {**os.environ, "CLAUDE_SKILLS_DIR": str(dest)}
    return subprocess.run([str(ROOT / "install.sh"), *skills], env=env,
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
            self.assertEqual(installed, {"SETUP.md", "resume-update", "interview-prep", "job-hunt", "work-log"})
            self.assertEqual(out.count("job-hunt"), 1)

    def test_skill_without_requirements_installs_alone(self):
        with tempfile.TemporaryDirectory() as tmp:
            install(tmp, "todo")

            self.assertEqual({p.name for p in Path(tmp).iterdir()}, {"SETUP.md", "todo"})


if __name__ == "__main__":
    unittest.main()
