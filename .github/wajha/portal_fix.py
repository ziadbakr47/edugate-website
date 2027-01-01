"""Finish the WAJHA rebrand inside the portal copy.

The site-wide transform in rebrand.py handles the name and palette. The portal
also carries a few lowercase strings that are shown to people or seeded as demo
accounts, so they are rewritten here, consistently, in every build directory.
"""
import os, re, shutil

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

LOGO_OLD = (
    "(lg?'<img src=\"'+lg+'\" alt=\"\">':\"<i>W</i>\")",
    "(lg?'<img src=\"'+lg+'\" alt=\"\">':\"<i>E</i>\")",
)
LOGO_NEW = "'<img src=\"/assets/logo-rev.png\" alt=\"WAJHA GROUP\" class=\"lgm\">'"

CSS_EXTRA = """
/* WAJHA portal overrides */
.logo{background:none!important;gap:0}
.logo .lgm{width:260px;max-width:100%;height:auto;display:block;background:none!important;border-radius:0!important;box-shadow:none!important}
aside .logo .lgm{width:150px}
@media (max-width:760px){.logo .lgm{width:200px}aside .logo .lgm{width:130px}}
"""

for out in ('_wajha', '_wajha_live'):
    if not os.path.isdir(out):
        continue
    for asset in ('mark-cream.png', 'logo-rev.png'):
        src = os.path.join('.github', 'wajha', asset)
        dst = os.path.join(out, 'assets', asset)
        if os.path.exists(src) and os.path.isdir(os.path.dirname(dst)):
            shutil.copyfile(src, dst)
    cssp = os.path.join(out, 'portal', 'portal.css')
    if os.path.exists(cssp):
        c = open(cssp, encoding='utf-8').read()
        if 'WAJHA portal overrides' not in c:
            open(cssp, 'a', encoding='utf-8').write('\n' + CSS_EXTRA + '\n')
    for rel in FILES:
        p = os.path.join(out, rel)
        if not os.path.exists(p):
            continue
        s = open(p, encoding='utf-8').read()
        o = s
        for a, b in SUBS:
            s = s.replace(a, b)
        for _lo in LOGO_OLD:
            s = s.replace(_lo, LOGO_NEW)
        s = s.replace(LOGO_NEW + "+'<span>WAJHA GROUP</span></div>'", LOGO_NEW + "+'</div>'")
        if s != o:
            open(p, 'w', encoding='utf-8').write(s)
            print('portal fixed:', rel)
print('portal pass done')

# --- tagline: "study in Turkey" -> "study abroad", every language ---
TAGLINE = (
    ('\u0627\u0633\u062a\u0634\u0627\u0631\u0627\u062a \u0627\u0644\u062f\u0631\u0627\u0633\u0629 \u0641\u064a \u062a\u0631\u0643\u064a\u0627',
     '\u0627\u0633\u062a\u0634\u0627\u0631\u0627\u062a \u0627\u0644\u062f\u0631\u0627\u0633\u0629 \u0641\u064a \u0627\u0644\u062e\u0627\u0631\u062c'),
    ('Study Consultancy in Turkey', 'Study Consultancy Abroad'),
    ('Study in Turkey and abroad', 'Study abroad'),
    ('\u0627\u0644\u062f\u0631\u0627\u0633\u0629 \u0641\u064a \u062a\u0631\u0643\u064a\u0627 \u0648\u0627\u0644\u062e\u0627\u0631\u062c',
     '\u0627\u0644\u062f\u0631\u0627\u0633\u0629 \u0641\u064a \u0627\u0644\u062e\u0627\u0631\u062c'),
    ("Ta'lim xizmatlari", 'Xorijda ta\u02bclim maslahati'),
    ('Ta&#x27;lim xizmatlari', 'Xorijda ta\u02bclim maslahati'),
    ('\u041e\u0431\u0440\u0430\u0437\u043e\u0432\u0430\u0442\u0435\u043b\u044c\u043d\u044b\u0435 \u043a\u043e\u043d\u0441\u0443\u043b\u044c\u0442\u0430\u0446\u0438\u0438 \u0432 \u0422\u0443\u0440\u0446\u0438\u0438',
     '\u041e\u0431\u0440\u0430\u0437\u043e\u0432\u0430\u0442\u0435\u043b\u044c\u043d\u044b\u0435 \u043a\u043e\u043d\u0441\u0443\u043b\u044c\u0442\u0430\u0446\u0438\u0438 \u0437\u0430 \u0440\u0443\u0431\u0435\u0436\u043e\u043c'),
    ('\u0645\u0634\u0627\u0648\u0631\u0647 \u062a\u062d\u0635\u06cc\u0644\u06cc \u062f\u0631 \u062a\u0631\u06a9\u06cc\u0647',
     '\u0645\u0634\u0627\u0648\u0631\u0647 \u062a\u062d\u0635\u06cc\u0644\u06cc \u062f\u0631 \u062e\u0627\u0631\u062c \u0627\u0632 \u06a9\u0634\u0648\u0631'),
    ('T\u00fcrki\u00fdede okuw maslahaty', 'Da\u015fary \u00fdurtda okuw maslahaty'),
    ('Turkiyada ta\u02bclim maslahati', 'Xorijda ta\u02bclim maslahati'),
)
TEXT_EXT = ('.html', '.css', '.js', '.json', '.webmanifest', '.xml', '.txt')
for out in ('_wajha', '_wajha_live'):
    if not os.path.isdir(out):
        continue
    for root, dirs, files in os.walk(out):
        dirs[:] = [d for d in dirs if d not in ('.git', 'assets')]
        for f in files:
            if os.path.splitext(f)[1].lower() not in TEXT_EXT:
                continue
            p = os.path.join(root, f)
            try:
                s2 = open(p, encoding='utf-8').read()
            except UnicodeDecodeError:
                continue
            o2 = s2
            for a, b in TAGLINE:
                s2 = s2.replace(a, b)
            if s2 != o2:
                open(p, 'w', encoding='utf-8').write(s2)
print('tagline pass done')
