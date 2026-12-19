#!/bin/bash
# Runs after Claude edits a file: fixes lint, formats, and reports what is left.
# Exit code 2 sends stderr back to Claude, so it fixes the rest itself.

file=$(jq -r '.tool_input.file_path // empty')
cd "$CLAUDE_PROJECT_DIR" || exit 0

# Only files of this project, and only once the tools are installed.
[[ "$file" == "$CLAUDE_PROJECT_DIR"/* && -f "$file" && -x node_modules/.bin/prettier ]] || exit 0

failed=0

if [[ "$file" =~ \.(astro|ts|js|mjs)$ ]]; then
  lint=$(node_modules/.bin/eslint --fix --no-warn-ignored "$file" 2>&1) || { echo "$lint" >&2; failed=2; }
fi

# Last, so the final formatting is always Prettier's.
format=$(node_modules/.bin/prettier --write --ignore-unknown --log-level warn "$file" 2>&1) || { echo "$format" >&2; failed=2; }

exit $failed
