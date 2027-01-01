#!/usr/bin/env python3
"""Content fixes for the WAJHA GROUP site build.

Two defects, both fixed here so they travel with every deploy:

1. Every page pointed its canonical, og:url, og:image and six hreflang links at
   edugatestudy.com — a domain we do not own. Those are stripped. The share
   image is set to a real file on the site itself (assets/og.jpg), using the
   origin of the build being deployed. Canonical and hreflang come back when the
   site goes live on its own domain.

2. The /tests/ section (11 routes x 6 languages) 404'd from a menu item that
   appears on every page. Each route now serves one honest page, in the language
   of its section, that says the section is being prepared and offers WhatsApp.

Run: python3 site_fixes.py <build-dir> [origin]
"""
import os
import re
import sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else '_wajha'
ORIGIN = (sys.argv[2] if len(sys.argv) > 2 else os.environ.get('WAJHA_ORIGIN')
          or 'https://wajha-preview.surge.sh').rstrip('/')
WHATSAPP = 'https://wa.me/905358693525'

LANGS = [('', 'ar'), ('en/', 'en'), ('fa/', 'fa'), ('ru/', 'ru'), ('tk/', 'tk'), ('uz/', 'uz')]
SLUGS = ['ielts', 'toefl', 'sat', 'act', 'gre', 'gmat', 'pte', 'tus', 'uds', 'yos']

COPY = {
    'ar': dict(
        title='الاختبارات | وجهة جروب',
        crumb='الاختبارات',
        h1='الاختبارات',
        lead='صفحة الاختبارات مش منشورة على الموقع دلوقتي. مش بنحط محتوى ناقص، ولما يكون عندنا محتوى جاهز هننشره هنا.',
        note='في الوقت الحالي، لو محتاج معلومة عن اختبار معيّن أو الدرجة المطلوبة في جامعة، كلّمنا على واتساب ونساعدك.',
        cta='تواصل عبر واتساب',
        back='نموذج التقديم',
        home='الرئيسية',
    ),
    'en': dict(
        title='Tests | WAJHA GROUP',
        crumb='Tests',
        h1='Tests',
        lead='The tests section is not published yet. We do not put incomplete content on the site; when we have it ready it will appear here.',
        note='For now, if you need a specific test or the score a university asks for, message us on WhatsApp and we will help.',
        cta='Message us on WhatsApp',
        back='Application form',
        home='Home',
    ),
    'fa': dict(
        title='آزمون‌ها | وجهة جروب',
        crumb='آزمون‌ها',
        h1='آزمون‌ها',
        lead='بخش آزمون‌ها هنوز در سایت منتشر نشده است. محتوای ناقص نمی‌گذاریم؛ هر وقت آماده شد همین‌جا منتشر می‌شود.',
        note='در این فاصله، اگر به اطلاعات یک آزمون یا نمره‌ای که دانشگاه می‌خواهد نیاز دارید، در واتساپ پیام بدهید تا کمک کنیم.',
        cta='پیام در واتساپ',
        back='فرم درخواست',
        home='خانه',
    ),
    'ru': dict(
        title='Тесты | WAJHA GROUP',
        crumb='Тесты',
        h1='Тесты',
        lead='Раздел тестов пока не опубликован. Мы не выкладываем неполный материал; когда он будет готов, он появится здесь.',
        note='Пока что, если нужен конкретный тест или балл, который требует университет, напишите нам в WhatsApp — поможем.',
        cta='Написать в WhatsApp',
        back='Форма заявки',
        home='Главная',
    ),
    'tk': dict(
        title='Synaglar | WAJHA GROUP',
        crumb='Synaglar',
        h1='Synaglar',
        lead='Synaglar bölümi saýtda entek çap edilmedi. Doly däl material goýmaýarys; taýýar bolanda şu ýerde peýda bolar.',
        note='Häzirlikçe, belli bir synag ýa-da uniwersitetiň talap edýän bahasy gerek bolsa, WhatsApp arkaly ýazyň — kömek ederis.',
        cta='WhatsApp arkaly ýaz',
        back='Arza formasy',
        home='Baş sahypa',
    ),
    'uz': dict(
        title='Testlar | WAJHA GROUP',
        crumb='Testlar',
        h1='Testlar',
        lead='Testlar boʻlimi hozircha saytda chop etilmagan. Toʻliq boʻlmagan material qoʻymaymiz; tayyor boʻlganda shu yerda chiqadi.',
        note='Hozircha muayyan test yoki universitet talab qiladigan ball kerak boʻlsa, WhatsApp orqali yozing — yordam beramiz.',
        cta='WhatsApp orqali yozish',
        back='Ariza shakli',
        home='Bosh sahifa',
    ),
}


def notice_main(lang, slug):
    c = COPY[lang]
    sub = ''
    return (
        '<main><section class="phead ph-faq"><div class="wrap">'
        f'<nav class="crumbs" aria-label="breadcrumb"><a href="/{"" if lang == "ar" else lang + "/"}">{c["home"]}</a>'
        f' <span>/</span> <em>{c["crumb"]}</em></nav>'
        f'<h1>{c["h1"]}</h1><p>{c["lead"]}</p></div></section>'
        '<section class="sec"><div class="wrap" style="max-width:760px">'
        f'{sub}<p style="font-size:17px;line-height:1.8;margin:0 0 22px">{c["note"]}</p>'
        '<div class="row" style="display:flex;gap:12px;flex-wrap:wrap">'
        f'<a class="btn btn-gold btn-lg" href="{WHATSAPP}?text={c["crumb"]}">{c["cta"]}</a>'
        f'<a class="btn btn-line btn-lg" href="/{"" if lang == "ar" else lang + "/"}contact/">{c["back"]}</a>'
        '</div></div></section></main>'
    )


LIVE = 'wajhagroup.com' in ORIGIN


def strip_old_domain(html, page_url=None):
    """Remove every reference to the domain we do not own."""
    if LIVE and page_url:
        html = re.sub(r'(<link[^>]*rel="canonical"[^>]*href=")[^"]*(")',
                      r'\g<1>' + page_url + r'\g<2>', html)
    else:
        html = re.sub(r'\s*<link[^>]*rel="canonical"[^>]*>', '', html)
    html = re.sub(r'\s*<meta[^>]*property="og:url"[^>]*>', '', html)
    html = re.sub(r'\s*<link[^>]*rel="alternate"[^>]*hreflang="[^"]*"[^>]*>', '', html)
    html = re.sub(r'(<meta[^>]*property="og:image"[^>]*content=")[^"]*(")',
                  r'\g<1>' + ORIGIN + r'/assets/og.jpg\g<2>', html)
    html = re.sub(r'(<meta[^>]*name="twitter:image"[^>]*content=")[^"]*(")',
                  r'\g<1>' + ORIGIN + r'/assets/og.jpg\g<2>', html)
    html = html.replace('https://edugatestudy.com', '')
    html = re.sub(r'(href|content)="//edugatestudy\.com[^"]*"', r'\1=""', html)
    return html


def walk_html():
    for base, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in ('.git', 'node_modules')]
        for f in files:
            if f.endswith('.html'):
                yield os.path.join(base, f)


def main():
    if not os.path.isdir(ROOT):
        sys.exit('site_fixes: no build directory %r' % ROOT)

    changed = 0
    for path in walk_html():
        with open(path, encoding='utf-8') as fh:
            src = fh.read()
        out = strip_old_domain(src)
        if out != src:
            with open(path, 'w', encoding='utf-8') as fh:
                fh.write(out)
            changed += 1
    print('site_fixes: head cleaned on %d pages' % changed)

    # ---- the tests section: one honest page per route, in the section's language
    made = 0
    for prefix, lang in LANGS:
        tpl_path = os.path.join(ROOT, prefix, 'faq', 'index.html')
        if not os.path.exists(tpl_path):
            print('site_fixes: no template for %r, skipped' % (prefix or 'ar'))
            continue
        with open(tpl_path, encoding='utf-8') as fh:
            tpl = fh.read()
        c = COPY[lang]
        for slug in [''] + SLUGS:
            page = tpl
            page = re.sub(r'<title>[^<]*</title>', '<title>%s</title>' % c['title'], page, count=1)
            page = re.sub(r'(<meta name="description" content=")[^"]*(")',
                          r'\g<1>' + c['lead'].replace('"', '&quot;') + r'\g<2>', page, count=1)
            page = re.sub(r'<main>[\s\S]*?</main>', notice_main(lang, slug), page, count=1)
            # the page sits one or two levels down: make every reference root-absolute.
            # srcset matters: the header logo is a <picture> whose webp source is a
            # srcset, and a failed <source> shows as a broken image with no fallback.
            page = re.sub(r'(href|src|srcset|poster)="\.\./([^"]*)"', r'\1="/\2"', page)
            page = re.sub(r'(href|src|srcset|poster)="\.\./"', r'\1="/"', page)
            page = re.sub(r'url\(\.\./([^)]*)\)', r'url(/\1)', page)
            page = strip_old_domain(page)
            dest = os.path.join(ROOT, prefix, 'tests', slug, 'index.html')
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            with open(dest, 'w', encoding='utf-8') as fh:
                fh.write(page)
            made += 1
    print('site_fixes: tests pages written: %d' % made)

    # ---- preloads for fonts that are not in the build (old brand faces) cost a request each
    dropped = []
    for path in walk_html():
        with open(path, encoding='utf-8') as fh:
            src = fh.read()
        def _keep(m):
            href = m.group(0)
            for ref in re.findall(r'href="([^"]+)"', href):
                clean = ref.split('?')[0].lstrip('/')
                if clean.startswith('assets/fonts/') and not os.path.exists(os.path.join(ROOT, clean)):
                    dropped.append(clean)
                    return ''
            return m.group(0)
        out = re.sub(r'<link[^>]*rel="preload"[^>]*as="font"[^>]*>', _keep, src)
        if out != src:
            with open(path, 'w', encoding='utf-8') as fh:
                fh.write(out)
    print('site_fixes: dead font preloads removed: %d' % len(dropped))

    # ---- nothing may mention the old domain any more
    leftovers = []
    for base, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in ('.git', 'node_modules')]
        for f in files:
            if not f.endswith(('.html', '.css', '.js', '.json', '.xml', '.txt', '.webmanifest')):
                continue
            p = os.path.join(base, f)
            try:
                with open(p, encoding='utf-8') as fh:
                    t = fh.read()
            except UnicodeDecodeError:
                continue
            if 'edugatestudy' in t.lower():
                leftovers.append(os.path.relpath(p, ROOT))
    if leftovers:
        print('site_fixes: FAILED, old domain still in %d files' % len(leftovers))
        for p in leftovers[:10]:
            print('   ', p)
        sys.exit(1)
    print('site_fixes: old domain gone from the whole build')


if __name__ == '__main__':
    main()
