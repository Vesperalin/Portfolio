#!/bin/bash

file=$(jq -r '.tool_input.file_path // empty')
cd "$CLAUDE_PROJECT_DIR" || exit 0

[[ "$file" == "$CLAUDE_PROJECT_DIR"/* && -f "$file" && -x node_modules/.bin/prettier ]] || exit 0

failed=0

if [[ "$file" =~ \.(astro|ts|js|mjs)$ ]]; then
  lint=$(node_modules/.bin/eslint --fix --no-warn-ignored "$file" 2>&1) || { echo "$lint" >&2; failed=2; }
fi

format=$(node_modules/.bin/prettier --write --ignore-unknown --log-level warn "$file" 2>&1) || { echo "$format" >&2; failed=2; }

exit $failed
