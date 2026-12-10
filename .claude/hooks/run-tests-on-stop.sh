#!/usr/bin/env bash
# Stop hook: run the test suite before Claude ends its turn, but only if files changed.
# Exit 2 keeps Claude working and shows it the failures.
set -uo pipefail

PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(pwd)}"
# shellcheck source=config.sh
source "$PROJECT_DIR/.claude/hooks/config.sh"

# Skip until dependencies are installed in this checkout (fresh repo or new worktree),
# otherwise npx tries to download tools and every edit fails.
[[ -d node_modules ]] || exit 0

INPUT="$(cat)"

# Avoid loops: if this hook already forced a continuation, let Claude stop.
if command -v jq >/dev/null 2>&1 && [[ "$(echo "$INPUT" | jq -r '.stop_hook_active // false')" == "true" ]]; then
  exit 0
fi

[[ -z "${TEST_CMD:-}" ]] && exit 0

# Skip when nothing changed (questions, reviews, planning).
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  if git diff --quiet HEAD -- 2>/dev/null && [[ -z "$(git ls-files --others --exclude-standard)" ]]; then
    exit 0
  fi
fi

if ! OUT="$($TEST_CMD 2>&1)"; then
  {
    echo "Tests failed. Fix them before finishing (or explain why they should change):"
    echo "$OUT" | tail -n 60
  } >&2
  exit 2
fi
exit 0
