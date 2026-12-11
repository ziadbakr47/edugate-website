#!/usr/bin/env bash
# Copies the partner portal's current build output into ./portal/ in this repo.
# The portal is developed in the private repo edugate-portal; this repo holds the
# exact copy that gets deployed. Run this in the same commit as any portal change,
# then bump the service-worker version and deploy. Never edit ./portal/ by hand.
set -e
cd "$(dirname "$0")"
SRC="${1:-$HOME/edugate-repos/edugate-portal}"
[ -d "$SRC" ] || { echo "portal source not found: $SRC" >&2; exit 1; }
rm -rf portal && mkdir -p portal
rsync -a --exclude='.git/' --exclude='sync.sh' "$SRC/" portal/
echo "portal/ refreshed from $SRC — $(find portal -type f | wc -l) files"
echo "now run: bash tools-bump-assets.sh && git add -A && git commit"
