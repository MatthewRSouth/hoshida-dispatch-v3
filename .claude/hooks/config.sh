#!/usr/bin/env bash
# Single place to set the commands the hooks run. Leave a value empty to skip that check.
# Keep these in sync with the Commands section of CLAUDE.md.

# Run after every Edit/Write on a matching file. The edited file path is appended to LINT_CMD.
TYPECHECK_CMD="npm run typecheck --silent"  # runs next typegen first
LINT_CMD="npx eslint --max-warnings=0"

# File extensions the edit hook cares about (regex, matched against the file path).
CHECK_EXTENSIONS='\.(ts|tsx|js|jsx|mjs|cjs)$'

# Run when Claude tries to finish a turn, only if the working tree has changes.
TEST_CMD="npm test --silent"

# Examples for other stacks:
#   Expo / React Native: TYPECHECK_CMD="npx tsc --noEmit"; TEST_CMD="npx jest --silent"
#   Godot (GDScript):    TYPECHECK_CMD=""; LINT_CMD="gdlint"; CHECK_EXTENSIONS='\.gd$'; TEST_CMD="godot --headless -s addons/gut/gut_cmdln.gd -gexit"
#   Python:              TYPECHECK_CMD="mypy ."; LINT_CMD="ruff check"; CHECK_EXTENSIONS='\.py$'; TEST_CMD="pytest -q"
