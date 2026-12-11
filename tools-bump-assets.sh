#!/usr/bin/env bash
# Stamps font files, assets/style.css, assets/app.js and assets/fonts.css with a short
# content hash in every page, then writes matching font preload links.
# Run before every deploy.
set -e
cd "$(dirname "$0")"
# 1. font files referenced from fonts.css
for f in assets/fonts/*.woff2; do
  n=$(basename "$f"); h=$(sha1sum "$f" | cut -c1-10)
  sed -i -E "s#(fonts/$n)(\?v=[0-9a-f]+)?#\1?v=$h#g" assets/fonts.css
done
# 2. stylesheets and scripts in every page
for f in style.css app.js fonts.css; do
  h=$(sha1sum "assets/$f" | cut -c1-10)
  grep -rlE "assets/$f(\?v=[0-9a-f]+)?" --include=*.html . | while read -r page; do
    sed -i -E "s#assets/$f(\?v=[0-9a-f]+)?#assets/$f?v=$h#g" "$page"
  done
  echo "assets/$f -> ?v=$h"
done
# 3. font preload links, hashed from the stamped fonts.css
python3 tools-preload.py
