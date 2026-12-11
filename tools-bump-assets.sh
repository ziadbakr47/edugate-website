#!/usr/bin/env bash
# Stamps assets/style.css, assets/app.js and assets/fonts.css with a short content hash
# in every page, so a changed file always gets a new URL. Run before every deploy.
set -e
cd "$(dirname "$0")"
for f in style.css app.js fonts.css; do
  h=$(sha1sum "assets/$f" | cut -c1-10)
  grep -rlE "assets/$f(\?v=[0-9a-f]+)?" --include=*.html . | while read -r page; do
    sed -i -E "s#assets/$f(\?v=[0-9a-f]+)?#assets/$f?v=$h#g" "$page"
  done
  echo "assets/$f -> ?v=$h"
done
