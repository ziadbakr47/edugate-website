#!/usr/bin/env python3
"""Write font preload links into every page, hashed to match fonts.css. Idempotent.

Removes any previous font preload links first (including ones that a past run
misplaced inside the stylesheet href), then inserts them just before the
fonts.css stylesheet link.
"""
import glob, re

css = open('assets/fonts.css', encoding='utf-8').read()
def stamp(name):
    m = re.search(r'fonts/%s\?v=([0-9a-f]+)' % re.escape(name), css)
    if not m:
        raise SystemExit('no hash for ' + name + ' in assets/fonts.css')
    return m.group(1)

PRELOAD = ['IBMPlexSansArabic-400.woff2', 'Cairo-800.woff2']
def block(prefix):
    return ''.join(
        '<link rel="preload" href="%sfonts/%s?v=%s" as="font" type="font/woff2" crossorigin>'
        % (prefix, fn, stamp(fn)) for fn in PRELOAD)

STRAY = re.compile(r'<link rel="preload" href="[^"]*fonts/[^"]*"[^>]*>')
SHEET = re.compile(r'<link rel="stylesheet" href="((?:\.\./)*assets/fonts\.css\?v=[0-9a-f]+)">')

changed = stray_fixed = 0
for page in glob.glob('**/*.html', recursive=True):
    if page.startswith('portal/'):
        continue
    s = open(page, encoding='utf-8').read()
    orig = s
    if STRAY.search(s):
        s = STRAY.sub('', s)
        stray_fixed += 1
    m = SHEET.search(s)
    if not m:
        print('no fonts.css link:', page)
        continue
    prefix = m.group(1)[:m.group(1).index('fonts.css')]
    s = s.replace(m.group(0), block(prefix) + m.group(0), 1)
    if s != orig:
        open(page, 'w', encoding='utf-8').write(s)
        changed += 1
print('pages rewritten:', changed, '| pages that had misplaced preload links:', stray_fixed)
