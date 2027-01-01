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
        title='الاختبارات — قيد الإعداد | وجهة جروب',
        crumb='الاختبارات',
        h1='الاختبارات — قيد الإعداد',
        lead='نجهّز دليلًا مفصّلًا لاختبارات القبول العالمية: آي إل تي إس، توفل، سات، أكت، جي آر إي، جي مات، بي تي إي، والاختبارات التركية. لم يُنشر بعد.',
        note='لو محتاج معلومة عن اختبار معيّن أو موعد قريب أو درجة مطلوبة لجامعة، كلّمنا على واتساب ونساعدك مباشرة.',
        cta='تواصل عبر واتساب',
        back='نموذج التقديم',
        home='الرئيسية',
    ),
    'en': dict(
        title='Tests — in preparation | WAJHA GROUP',
        crumb='Tests',
        h1='Tests — in preparation',
        lead='We are preparing a detailed guide to the admission tests: IELTS, TOEFL, SAT, ACT, GRE, GMAT, PTE and the Turkish exams. It is not published yet.',
        note='If you need a specific test, a nearby date or the score a university asks for, message us on WhatsApp and we will help directly.',
        cta='Message us on WhatsApp',
        back='Application form',
        home='Home',
    ),
    'fa': dict(
        title='آزمون‌ها — در حال آماده‌سازی | وجهة جروب',
        crumb='آزمون‌ها',
        h1='آزمون‌ها — در حال آماده‌سازی',
        lead='راهنمای کامل آزمون‌های پذیرش را آماده می‌کنیم: آیلتس، تافل، SAT، ACT، GRE، GMAT، PTE و آزمون‌های ترکی. هنوز منتشر نشده است.',
        note='اگر به اطلاعات یک آزمون، تاریخ نزدیک یا نمره‌ای که دانشگاه می‌خواهد نیاز دارید، در واتساپ پیام بدهید تا مستقیم کمک کنیم.',
        cta='پیام در واتساپ',
        back='فرم درخواست',
        home='خانه',
    ),
    'ru': dict(
        title='Тесты — в подготовке | WAJHA GROUP',
        crumb='Тесты',
        h1='Тесты — в подготовке',
        lead='Мы готовим подробный гид по вступительным тестам: IELTS, TOEFL, SAT, ACT, GRE, GMAT, PTE и турецкие экзамены. Он ещё не опубликован.',
        note='Если нужен конкретный тест, ближайшая дата или балл, который требует университет, напишите нам в WhatsApp — поможем сразу.',
        cta='Написать в WhatsApp',
        back='Форма заявки',
        home='Главная',
    ),
    'tk': dict(
        title='Synaglar — taýýarlanýar | WAJHA GROUP',
        crumb='Synaglar',
        h1='Synaglar — taýýarlanýar',
        lead='Kabul synaglary boýunça jikme-jik gollanma taýýarlaýarys: IELTS, TOEFL, SAT, ACT, GRE, GMAT, PTE we türk synaglary. Ol entek çap edilmedi.',
        note='Belli bir synag, ýakyn sene ýa-da uniwersitetiň talap edýän bahasy barada maglumat gerek bolsa, WhatsApp arkaly ýazyň — göni kömek ederis.',
        cta='WhatsApp arkaly ýaz',
        back='Arza formasy',
        home='Baş sahypa',
    ),
    'uz': dict(
        title='Testlar — tayyorlanmoqda | WAJHA GROUP',
        crumb='Testlar',
        h1='Testlar — tayyorlanmoqda',
        lead='Qabul testlari boʻyicha batafsil qoʻllanma tayyorlayapmiz: IELTS, TOEFL, SAT, ACT, GRE, GMAT, PTE va turk imtihonlari. U hali chop etilmagan.',
        note='Muayyan test, yaqin sana yoki universitet talab qiladigan ball kerak boʻlsa, WhatsApp orqali yozing — toʻgʻridan-toʻgʻri yordam beramiz.',
        cta='WhatsApp orqali yozish',
        back='Ariza shakli',
        home='Bosh sahifa',
    ),
}


def notice_main(lang, slug):
    c = COPY[lang]
    sub = f'<p style="margin:0 0 6px;color:#6d7a8a;font-size:14px">/{slug}/</p>' if slug else ''
    return (
        '<main><section class="phead ph-faq"><div class="wrap">'
        f'<nav class="crumbs" aria-label="breadcrumb"><a href="/{"" if lang == "ar" else lang + "/"}">{c["home"]}</a>'
        f' <span>/</span> <em>{c["crumb"]}</em></nav>'
        f'<h1>{c["h1"]}</h1><p>{c["lead"]}</p></div></section>'
        '<section class="sec"><div class="wrap" style="max-width:760px">'
        f'{sub}<p style="font-size:17px;line-height:1.8;margin:0 0 22px">{c["note"]}</p>'
        '<div class="row" style="display:flex;gap:12px;flex-wrap:wrap">'
        f'<a class="btn btn-lg" href="{WHATSAPP}?text={c["crumb"]}">{c["cta"]}</a>'
        f'<a class="btn btn-ghost btn-lg" href="/{"" if lang == "ar" else lang + "/"}contact/">{c["back"]}</a>'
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
            # the page sits one or two levels down: make every asset link root-absolute
            page = re.sub(r'(href|src)="\.\./([^"]*)"', r'\1="/\2"', page)
            page = re.sub(r'(href|src)="\.\./"', r'\1="/"', page)
            page = strip_old_domain(page)
            dest = os.path.join(ROOT, prefix, 'tests', slug, 'index.html')
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            with open(dest, 'w', encoding='utf-8') as fh:
                fh.write(page)
            made += 1
    print('site_fixes: tests pages written: %d' % made)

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
