#!/usr/bin/env bash
# Netlify build for the WAJHA GROUP site. Same steps as the Surge preview job.
set -euo pipefail

python3 -m pip install --quiet --disable-pip-version-check pillow

# rebrand.py writes to _wajha; keep its output directory overridable
sed -i "s|^OUT = '_wajha'|OUT = os.environ.get('WAJHA_OUT', '_wajha')|" .github/wajha/rebrand.py
python3 .github/wajha/rebrand.py

printf '\n' >> _wajha/assets/style.css
cat .github/wajha/extra.css >> _wajha/assets/style.css
python3 .github/wajha/portal_fix.py

# strip the old domain, add the tests routes, drop dead font preloads
python3 .github/wajha/site_fixes.py _wajha "${WAJHA_ORIGIN:-https://wajha-site.netlify.app}"

echo "build done: $(find _wajha -name '*.html' | wc -l) pages"
