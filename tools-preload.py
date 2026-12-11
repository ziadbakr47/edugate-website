#!/usr/bin/env python3
"""Insert font preload links into every page, hashed to match fonts.css."""
import glob, os, re

css = open('assets/fonts.css', encoding='utf-8').read()
def stamp(name):
    m = re.search(r'fonts/%s\?v=([0-9a-f]+)' % re.escape(name), css)
    return m.group(1) if m else ''

PRELOAD = [('IBMPlexSansArabic-400.woff2', 'body'), ('Cairo-800.woff2', 'display')]
parts = []
for fn, _ in PRELOAD:
    v = stamp(fn)
    if not v:
        raise SystemExit('no hash for ' + fn + ' in assets/fonts.css')
    parts.append((fn, v))

MARK = 'data-preload-fonts'
block = lambda prefix: ''.join(
    '<link rel="preload" href="%sfonts/%s?v=%s" as="font" type="font/woff2" crossorigin>' % (prefix, fn, v)
    for fn, v in parts)

changed = 0
for page in glob.glob('**/*.html', recursive=True):
    if page.startswith('portal/'):
        continue
    s = open(page, encoding='utf-8').read()
    m = re.search(r'(?:\.\./)*assets/fonts\.css', s)
    if not m:
        continue
    href = m.group(0)
    prefix = href[:-len('assets/fonts.css')]
    new = block(prefix)
    if MARK in s:
        s2 = re.sub(r'<link rel="preload"[^>]*' + MARK + r'[^>]*>', '', s)
        s2 = re.sub(r'(<link rel="preload"[^>]*fonts/[^>]*>)+', new, s2, count=1)
    else:
        s2 = s.replace(href, new + href, 1)
    if s2 != s:
        open(page, 'w', encoding='utf-8').write(s2)
        changed += 1
print('preload links written to', changed, 'pages')
