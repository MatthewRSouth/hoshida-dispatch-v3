#!/usr/bin/env bash
# PreToolUse hook for planning/review agents: allow Write/Edit only under docs/.
set -uo pipefail

FILE_PATH="$(jq -r '.tool_input.file_path // empty')"
PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(pwd)}"

case "$FILE_PATH" in
  "$PROJECT_DIR"/docs/*|docs/*) exit 0 ;;
  *)
    echo "This agent may only write under docs/. Blocked: $FILE_PATH" >&2
    exit 2
    ;;
esac
