#!/usr/bin/env python3
"""Static checks for every skill in this repo. Run: python3 tests/static_checks.py

Checks:
- SKILL.md has YAML frontmatter with name (matching the folder) and description
- description is under Claude Code's 1024-character limit
- every templates/<file> a skill mentions exists, and every template is mentioned
- every ../<path> reference resolves
- a skill that leans on another (../<skill>/, "the <skill> skill's", "use/via the <skill> skill",
  "`/<skill>`'s") lists it in
  its frontmatter's requires: line, so install.sh installs it too; every requires: entry is a skill
- every ~/.claude/skill-config/<file> a skill reads is listed in SETUP.md
- skills with a templates/ folder have a "## First run" section that points to SETUP.md
- no personal details (terms from tests/personal_terms.txt, if present; that file is gitignored)
"""
import json
import pathlib
import re
import sys

from personal_terms import load_terms

ROOT = pathlib.Path(__file__).resolve().parent.parent
failures = []


def fail(skill, msg):
    failures.append(f"{skill}: {msg}")


setup = (ROOT / "SETUP.md").read_text()
skills = sorted(p.parent for p in ROOT.glob("*/SKILL.md"))
skill_names = {d.name for d in skills}

for d in skills:
    name = d.name
    text = (d / "SKILL.md").read_text()
    m = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if not m:
        fail(name, "no frontmatter")
        continue
    fm = dict(re.findall(r"^(\w+):\s*(.*)$", m.group(1), re.M))
    if fm.get("name") != name:
        fail(name, f"frontmatter name {fm.get('name')!r} != folder")
    desc = fm.get("description", "")
    if not desc:
        fail(name, "no description")
    elif len(desc) > 1024:
        fail(name, f"description is {len(desc)} chars (max 1024)")

    body = text[m.end():]
    mentioned = set(re.findall(r"templates/([\w.-]+)", body))
    present = {p.name for p in (d / "templates").glob("*")} if (d / "templates").exists() else set()
    for t in mentioned - present:
        fail(name, f"mentions templates/{t} but it doesn't exist")
    for t in present - mentioned:
        fail(name, f"templates/{t} is never mentioned in SKILL.md")
    if present and not re.search(r"^## First run", body, re.M):
        fail(name, "has templates but no '## First run' section")
    if "## First run" in body and "../SETUP.md" not in body:
        fail(name, "First run section doesn't point to ../SETUP.md")

    for ref in set(re.findall(r"\.\./([\w./-]+[\w])", body)):
        if not (d / ".." / ref).resolve().exists():
            fail(name, f"broken reference ../{ref}")

    requires = {r.strip() for r in fm.get("requires", "").split(",") if r.strip()}
    for r in requires - skill_names:
        fail(name, f"requires {r}, which isn't a skill in this repo")
    leans_on = set(re.findall(r"\.\./([\w-]+)/", body))
    leans_on |= set(re.findall(r"\bthe ([\w-]+) skill's\b", body))
    leans_on |= set(re.findall(r"\b(?:use|via) the ([\w-]+) skill\b", body))
    leans_on |= set(re.findall(r"`/([\w-]+)`'s", body))
    for r in sorted((leans_on & skill_names) - requires - {name}):
        fail(name, f"leans on {r} but doesn't list it in requires:")

    for cfg in set(re.findall(r"~/\.claude/skill-config/([\w./-]+[\w])", body)):
        top = cfg.split("/")[0]
        if f"`{cfg}`" not in setup and f"`{top}" not in setup:
            fail(name, f"reads skill-config/{cfg}, which SETUP.md doesn't list")

for j in ROOT.glob("*/templates/*.json"):
    try:
        json.loads(j.read_text())
    except ValueError as e:
        fail(j.parent.parent.name, f"{j.name} is not valid JSON: {e}")

# The repo's own GitHub URL (in the README's clone line) is allowed to name its owner.
import subprocess
try:
    origin = subprocess.run(["git", "-C", str(ROOT), "remote", "get-url", "origin"],
                            capture_output=True, text=True).stdout.strip()
    own_url = re.sub(r"^git@github.com:|^https://github.com/", "", origin).removesuffix(".git")
except OSError:
    own_url = ""

terms_file = ROOT / "tests" / "personal_terms.txt"
if terms_file.exists():
    terms = load_terms(terms_file)
    if terms:
        pattern = re.compile("|".join(re.escape(t) for t in terms), re.I)
        for f in ROOT.rglob("*"):
            if f.is_file() and ".git" not in f.parts and f != terms_file and f.name != "LICENSE":
                for n, line in enumerate(f.read_text(errors="ignore").splitlines(), 1):
                    if pattern.search(line.replace(own_url, "") if own_url else line):
                        fail(str(f.relative_to(ROOT)), f"line {n} has a personal term: {line.strip()[:80]}")

print(f"Checked {len(skills)} skills.")
for f in failures:
    print("FAIL ", f)
print("All static checks passed." if not failures else f"{len(failures)} failure(s).")
sys.exit(1 if failures else 0)
