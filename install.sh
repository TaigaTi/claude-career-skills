#!/usr/bin/env bash
# Link skills from this repo into ~/.claude/skills.
# Usage: ./install.sh              # every skill
#        ./install.sh job-hunt todo # only these, plus the skills they require
# Never overwrites an existing skill or file; it reports and skips it.
set -euo pipefail

repo="$(cd "$(dirname "$0")" && pwd)"
dest="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"
mkdir -p "$dest"

if [[ $# -gt 0 ]]; then
  skills=("$@")
else
  skills=()
  for d in "$repo"/*/; do
    [[ -f "$d/SKILL.md" ]] && skills+=("$(basename "$d")")
  done
fi

link() { # link <source> <target> [note]
  local src=$1 dst=$2 note=${3:-}
  if [[ -L "$dst" && "$(readlink "$dst")" == "$src" ]]; then
    echo "  ok       $(basename "$dst") (already linked)"
  elif [[ -e "$dst" || -L "$dst" ]]; then
    echo "  SKIPPED  $(basename "$dst")$note: something already exists at $dst"
  else
    ln -s "$src" "$dst"
    echo "  linked   $(basename "$dst")$note"
  fi
}

requires() { # requires <skill>: the skills in its frontmatter's requires: line
  sed -n '2,/^---$/s/^requires:[[:space:]]*//p' "$repo/$1/SKILL.md" | tr ',' ' '
}

queued() { # queued <skill>
  local q
  for q in "${queue[@]}"; do [[ $q == "$1" ]] && return 0; done
  return 1
}

echo "Installing into $dest"
link "$repo/SETUP.md" "$dest/SETUP.md"

queue=("${skills[@]}")
why=()
for s in "${skills[@]}"; do why+=(""); done
i=0
while (( i < ${#queue[@]} )); do
  s=${queue[i]} note=${why[i]}
  i=$((i + 1))
  if [[ ! -f "$repo/$s/SKILL.md" ]]; then
    echo "  unknown  $s$note (no $s/SKILL.md in this repo)"
    continue
  fi
  link "$repo/$s" "$dest/$s" "$note"
  for r in $(requires "$s"); do
    queued "$r" || { queue+=("$r"); why+=(" (needed by $s)"); }
  done
done

echo
echo "Done. Restart Claude Code. Your settings will be saved in ~/.claude/skill-config/ on first use."
