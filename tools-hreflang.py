#!/usr/bin/env python3
"""Rewrite hreflang alternates so every page lists only language versions that exist."""
import glob, os, re

LANGS = ['ar', 'en', 'fa', 'ru', 'tk', 'uz']
BASE = 'https://edugatestudy.com/'
files = set(glob.glob('**/*.html', recursive=True))

def url_of(path):
    return BASE + ('' if path == 'index.html' else path[:-len('index.html')] if path.endswith('/index.html') else path)

changed = 0
for page in sorted(files):
    if page.startswith('portal/'):
        continue
    head = page.split('/')[0]
    lang = head if head in LANGS else 'ar'
    rel = page[len(lang) + 1:] if lang != 'ar' else page
    alts = []
    for L in LANGS:
        cand = rel if L == 'ar' else L + '/' + rel
        if cand in files:
            alts.append((L, url_of(cand)))
    xdef = url_of(rel) if rel in files else url_of(page)
    new = ''.join('<link rel="alternate" hreflang="%s" href="%s">' % (l, u) for l, u in alts)
    new += '<link rel="alternate" hreflang="x-default" href="%s">' % xdef
    s = open(page, encoding='utf-8').read()
    pat = re.compile(r'(<link rel="alternate" hreflang="[^"]*" href="[^"]*">)+')
    if not pat.search(s):
        print('no alternate block:', page)
        continue
    s2 = pat.sub(new, s, count=1)
    if s2 != s:
        open(page, 'w', encoding='utf-8').write(s2)
        changed += 1
print('hreflang rewritten on', changed, 'pages')
