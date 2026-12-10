#!/usr/bin/env bash
# Before an automated pull request is merged: builds <base-sha> (what main looks like without this change) next to
# the already-built dist/ (with the change) and runs scripts/site-diff.mjs on the two. Exits 1 if a page, link,
# heading or data file that works on main would be lost. The findings go to $RUNNER_TEMP/site-guard.md.
#
#   scripts/site-guard.sh <base-sha>
set -euo pipefail

base=$1
out="${RUNNER_TEMP:-/tmp}/site-guard.md"
work="${RUNNER_TEMP:-/tmp}/site-guard-base"

git fetch --no-tags --quiet --depth=1 origin "$base"
rm -rf "$work"
git worktree add --quiet --detach "$work" FETCH_HEAD
(cd "$work" && npm ci --no-audit --no-fund --silent && npx astro build > /dev/null)

set +e
node scripts/site-diff.mjs "$work/dist" dist | tee "$out.log"
status=${PIPESTATUS[0]}
set -e
git worktree remove --force "$work" || true

{
  if [ "$status" = 0 ]; then
    echo "Site check passed: every page, link and data file of main still works."
  else
    echo "Site check failed: merging this would break pages or links that work on the live site now."
    echo
    grep '^FAIL' "$out.log" | head -40 | sed 's/^FAIL  /- /'
  fi
} > "$out"
exit "$status"
