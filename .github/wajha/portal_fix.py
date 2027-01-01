"""Finish the WAJHA rebrand inside the portal copy.

The site-wide transform in rebrand.py handles the name and palette. The portal
also carries a few lowercase strings that are shown to people or seeded as demo
accounts, so they are rewritten here, consistently, in every build directory.
"""
import os

FILES = (
    'portal/index.html', 'portal/core.js', 'portal/data.js', 'portal/views.js',
    'portal/contract.js', 'portal/bind.js', 'portal/i18n6.js', 'portal/portal.css',
)

SUBS = (
    # the login wordmark is built in JS as Edu<b>gate</b>
    ('<span>Edu<b>gate</b></span>', '<span>WAJHA GROUP</span>'),
    ('"<i>E</i>"', '"<i>W</i>"'),
    ('\u0625\u062f\u064a\u0648\u062c\u064a\u062a', '\u0648\u062c\u0647\u0629 \u062c\u0631\u0648\u0628'),
    ('@demo.edugate', '@demo.wajha'),
    ('www.edugatestudy.com', 'www.wajhagroup.com'),
    ('edugatestudy.com', 'wajhagroup.com'),
    ('Edugate', 'WAJHA GROUP'),
    ('EDUGATE', 'WAJHA GROUP'),
)

for out in ('_wajha', '_wajha_live'):
    if not os.path.isdir(out):
        continue
    for rel in FILES:
        p = os.path.join(out, rel)
        if not os.path.exists(p):
            continue
        s = open(p, encoding='utf-8').read()
        o = s
        for a, b in SUBS:
            s = s.replace(a, b)
        if s != o:
            open(p, 'w', encoding='utf-8').write(s)
            print('portal fixed:', rel)
print('portal pass done')
