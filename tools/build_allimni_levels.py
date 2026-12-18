#!/usr/bin/env python3
"""Derive /allimni/levels/index.html from /allimni/index.html (same app code, levels-only main)."""
import re, sys
src = open('allimni/index.html', encoding='utf-8').read()
main = '''<main>
<section class="sec lvpage" id="levels"><div class="wrap">
  <div class="head"><h1 id="lvTitle"></h1><p data-i18n="lvp.sub">اختر المستوى المناسب لعمر طفلك، وابدأ بالتسجيل من بطاقته.</p></div>
  <div id="lvBox"></div>
  <p class="lv-back"><a class="btn line" href="/allimni/" data-i18n="lvp.back">العودة إلى الصفحة الرئيسية</a></p>
</div></section>

<section class="band"><div class="wrap">
  <h2 data-i18n="contact.title">تواصل معنا</h2>
  <p data-i18n="contact.text">لأي سؤال عن البرامج أو الاشتراكات أو المدارس، راسلنا وسنرد عليك في أقرب وقت.</p>
  <a class="btn gold" href="/allimni/#faq" data-contact data-i18n="contact.title">تواصل معنا</a>
</div></section>
</main>'''
out = re.sub(r'<main>.*?</main>', lambda m: main, src, count=1, flags=re.S)
# nav: hash links point back to the home page; levels link stays on this page
a = out.index('<nav class="sn-links"'); b = out.index('</nav>', a)
nav = out[a:b]
nav = nav.replace('href="#top"', 'href="/allimni/"').replace('href="/allimni/levels/"', 'href="/allimni/levels/"')
for k in ('how', 'steps', 'try', 'faq'):
    nav = nav.replace('href="#%s"' % k, 'href="/allimni/#%s"' % k)
out = out[:a] + nav + out[b:]
out = re.sub(r'<title>.*?</title>', '<title>مستويات علمني أكاديمي للأطفال</title>', out, count=1)
out = re.sub(r'(<meta name="description" data-i18n-meta="meta.desc" content=")[^"]*', r'\1مستويات علمني أكاديمي: البراعم والمستكشفون والمبدعون، ماذا يتعلّم الطفل في كل مستوى وكم يستغرق', out, count=1)
out = out.replace('data-i18n-meta="meta.desc"', 'data-i18n-meta="lvp.meta"', 1)
out = out.replace('<link rel="canonical" href="https://www.sofian-trabelsi.de/allimni/">','<link rel="canonical" href="https://www.sofian-trabelsi.de/allimni/levels/">',1)
out += '' if out.endswith('\n') else '\n'
open('allimni/levels/index.html', 'w', encoding='utf-8').write(out)
print('levels page', len(out))
