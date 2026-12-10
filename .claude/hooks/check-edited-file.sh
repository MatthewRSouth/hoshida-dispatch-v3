#!/usr/bin/env bash
# PostToolUse hook (Edit|Write|MultiEdit): lint the edited file, then typecheck the project.
# Exit 2 sends stderr back to Claude so it fixes the problem; exit 0 means all clear.
set -uo pipefail

PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(pwd)}"
# shellcheck source=config.sh
source "$PROJECT_DIR/.claude/hooks/config.sh"

# Skip until dependencies are installed in this checkout (fresh repo or new worktree),
# otherwise npx tries to download tools and every edit fails.
[[ -d node_modules ]] || exit 0

if ! command -v jq >/dev/null 2>&1; then
  echo "check-edited-file: jq not installed, skipping checks" >&2
  exit 0
fi

FILE_PATH="$(jq -r '.tool_input.file_path // empty')"
[[ -z "$FILE_PATH" ]] && exit 0
[[ "$FILE_PATH" =~ $CHECK_EXTENSIONS ]] || exit 0
[[ -f "$FILE_PATH" ]] || exit 0

# Run from the hook's working directory (a worktree when the implementor is isolated).
FAILED=0
REPORT=""

if [[ -n "${LINT_CMD:-}" ]]; then
  if ! OUT="$($LINT_CMD "$FILE_PATH" 2>&1)"; then
    FAILED=1
    REPORT+=$'Lint failed for '"$FILE_PATH"$':\n'"$(echo "$OUT" | tail -n 40)"$'\n\n'
  fi
fi

if [[ -n "${TYPECHECK_CMD:-}" ]]; then
  if ! OUT="$($TYPECHECK_CMD 2>&1)"; then
    FAILED=1
    REPORT+=$'Typecheck failed:\n'"$(echo "$OUT" | tail -n 40)"$'\n'
  fi
fi

if [[ $FAILED -ne 0 ]]; then
  printf '%s' "$REPORT" >&2
  exit 2
fi
exit 0
