#!/usr/bin/env python3
"""Write font preload links into every page, hashed to match fonts.css. Idempotent."""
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

PAT = re.compile(r'<link rel="preload" href="[^"]*fonts/[^"]*"[^>]*>'
                 r'(?:<link rel="preload" href="[^"]*fonts/[^"]*"[^>]*>)*')

changed = 0
for page in glob.glob('**/*.html', recursive=True):
    if page.startswith('portal/'):
        continue
    s = open(page, encoding='utf-8').read()
    m = re.search(r'(?:\.\./)*assets/fonts\.css', s)
    if not m:
        continue
    href = m.group(0)
    prefix = href[:-len('fonts.css')]          # "assets/" or "../assets/"
    new = block(prefix)
    s2 = PAT.sub(new, s, count=1) if PAT.search(s) else s.replace(href, new + href, 1)
    if s2 != s:
        open(page, 'w', encoding='utf-8').write(s2)
        changed += 1
print('preload links written to', changed, 'pages')
