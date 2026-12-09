// Generates shareable landing shims (/<slug>/index.html) with their own title/description/OG image,
// the OG images (assets/share/<slug>.png), sitemap.xml and robots.txt.
// Run:  NODE_PATH=$(npm root -g) node tools/make_share_pages.mjs
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const {chromium} = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const BASE = 'https://www.sofian-trabelsi.de';
const PAGES = [
  {slug: 'mawadda', hash: 'mawadda', title: 'مودة للاستشارات الأسرية', sub: 'استشارات أسرية، دورات، ومكتبة حلول مجانية', badge: 'الاستشارة الأولى مجانية',
   desc: 'مودة منصة للاستشارات الأسرية مع سفيان الطرابلسي: استشارات للأزواج والمقبلين على الزواج، دورات تدريبية، ومكتبة حلول مجانية. الاستشارة الأولى مجانية.'},
  {slug: 'discover', hash: 'mawadda-discover', title: 'اكتشف نمط شخصيتك', sub: 'اعرف نفسك قبل أن تعرف زوجك المستقبلي', badge: 'اختبار مجاني',
   desc: 'اختبار مجاني قصير يكشف نمط شخصيتك وأسلوبك في التعامل وما تحتاجه من شريك حياتك. اعرف نفسك قبل أن تعرف زوجك المستقبلي. بلا تسجيل ونتيجة فورية.'},
  {slug: 'quiz', hash: 'mawadda-quiz', title: 'اعرف نفسك: أسلوبك في التعامل', sub: 'اختبار مجاني لأنماط الشخصية في الحياة الزوجية', badge: 'مجاني',
   desc: 'اختبار مجاني لأنماط الشخصية الأربعة في الحياة الزوجية: الحازم، المتفاعل، المتعاون، المدقق. تعرّف على نمطك ونقاط قوتك وما يناسبك في الشريك.'},
  {slug: 'survey', hash: 'mawadda-survey', title: 'استبيان الاحتياجات', sub: 'ما الذي يحتاجه كل منا من شريك الحياة؟', badge: 'مجهول الهوية',
   desc: 'استبيان مجهول الهوية للرجال والنساء: اذكر أهم ثلاث احتياجات لك من شريك الحياة، وصوّت على اقتراحات مودة، وشاهد النتيجة في النهاية.'},
  {slug: 'book', hash: 'mawadda-book', title: 'احجز موعد استشارتك', sub: 'الاستشارة الأولى مجانية، عن بُعد أو حضوري', badge: 'الأولى مجانية',
   desc: 'احجز موعدك للاستشارة الأسرية مع سفيان الطرابلسي من التقويم: جلسة 45 دقيقة، عن بُعد أو حضوري. الاستشارة الأولى مجانية.'},
  {slug: 'about-counselor', hash: 'mawadda-about', title: 'عن المستشار سفيان الطرابلسي', sub: 'أكثر من 20 سنة من الخبرة في الإرشاد الأسري', badge: 'مدرب معتمد',
   desc: 'سفيان الطرابلسي: مستشار أسري ومدرب معتمد في الإصلاح والإرشاد الأسري والتنمية الذاتية، بخبرة تزيد على عشرين سنة، ودورات في تونس وألمانيا وسويسرا.'},
  {slug: 'free-tools', hash: 'mawadda-tools', title: 'أدوات أسرية مجانية', sub: 'اتفاقية الحوار، أسئلة قبل الاتفاق، الميزانية', badge: 'تحميل مجاني',
   desc: 'أوراق أسرية مجانية بصيغة PDF: اتفاقية الحوار بين الزوجين، أسئلة أساسية قبل الاتفاق، خطة الميزانية الأسرية، وورقة الاحتياجات والتوقعات.'},
  {slug: 'method', hash: 'mawadda-method', title: 'منهجنا في الإرشاد الأسري', sub: 'من معرفة النفس إلى خطة عملية ومتابعة', badge: 'منهج واضح',
   desc: 'منهج مودة في الإرشاد الأسري في خمس خطوات: اعرف نفسك، افهم شريكك، تحاورا بأدب، خطة عملية، ومتابعة، ومبادئ نعمل بها.'},
  {slug: 'packages', hash: 'mawadda-packages', title: 'الباقات', sub: 'من الجلسة التعريفية المجانية إلى برامج المتابعة', badge: 'ابدأ مجانًا',
   desc: 'باقات الاستشارة الأسرية في مودة: جلسة تعريفية مجانية، جلسة فردية، جلسة للزوجين، برنامج المقبلين على الزواج، وحزمة المتابعة الأسرية.'}
];
const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
fs.mkdirSync(path.join(ROOT, 'assets/share'), {recursive: true});
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(ROOT, 'assets/mawadda/logo-family.svg')).toString('base64');
const browser = await chromium.launch(); const pg = await browser.newPage({viewport: {width: 1200, height: 630}});
for (const p of PAGES) {
  const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><link rel="stylesheet" href="file://${ROOT}/assets/fonts/fonts.css"><style>
  *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;font-family:'IBM Plex Sans Arabic','Amiri',sans-serif;color:#fff;background:linear-gradient(135deg,#b45a7e 0%,#8a2b52 55%,#5d1b38 100%);position:relative;overflow:hidden}
  .ring{position:absolute;inset:18px;border:2px solid rgba(243,220,146,.65);border-radius:26px}
  .wrap{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:60px 80px;gap:40px}
  .tx{flex:1}.badge{display:inline-block;background:#f3dc92;color:#3a2a05;font-weight:700;font-size:30px;padding:8px 26px;border-radius:999px;margin-bottom:26px}
  h1{font-family:'Reem Kufi','Amiri',serif;font-size:86px;line-height:1.25;margin:0 0 18px;font-weight:700}
  .sub{font-size:38px;line-height:1.6;color:#f3dc92;margin:0}
  .lg{width:330px;height:330px;filter:drop-shadow(0 10px 30px rgba(0,0,0,.35));flex:none}
  .foot{position:absolute;bottom:38px;inset-inline:80px;display:flex;justify-content:space-between;align-items:center;font-size:26px;opacity:.95}
  .foot img{height:54px}</style></head><body><div class="ring"></div>
  <div class="wrap"><div class="tx"><span class="badge">${esc(p.badge)}</span><h1>${esc(p.title)}</h1><p class="sub">${esc(p.sub)}</p></div><img class="lg" src="${logo}"></div>
  <div class="foot"><span>sofian-trabelsi.de</span><span>سفيان الطرابلسي</span></div></body></html>`;
  const f = path.join(ROOT, 'assets/share', '_tmp.html'); fs.writeFileSync(f, html);
  await pg.goto('file://' + f); await pg.waitForTimeout(600);
  await pg.screenshot({path: path.join(ROOT, 'assets/share', p.slug + '.png')});
  fs.unlinkSync(f);
  const url = `${BASE}/${p.slug}/`, img = `${BASE}/assets/share/${p.slug}.png`, ttl = esc(p.title + ' | مودة — سفيان الطرابلسي');
  const page = `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${ttl}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="ar_AR"><meta property="og:site_name" content="مودة للاستشارات الأسرية">
<meta property="og:title" content="${ttl}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${ttl}"><meta name="twitter:description" content="${esc(p.desc)}"><meta name="twitter:image" content="${img}">
<link rel="icon" type="image/png" href="../assets/logo-mark.png">
<meta http-equiv="refresh" content="0; url=../#${p.hash}"><script>location.replace('../#${p.hash}');</script>
<style>body{font-family:sans-serif;text-align:center;padding:60px 20px;color:#333}a{color:#8a2b52}</style></head>
<body><h1>${esc(p.title)}</h1><p>${esc(p.desc)}</p><p><a href="../#${p.hash}">افتح الصفحة</a></p></body></html>
`;
  fs.mkdirSync(path.join(ROOT, p.slug), {recursive: true}); fs.writeFileSync(path.join(ROOT, p.slug, 'index.html'), page);
}
await browser.close();
const today = new Date().toISOString().slice(0, 10);
const urls = [BASE + '/', ...PAGES.map(p => `${BASE}/${p.slug}/`), BASE + '/impressum.html', BASE + '/datenschutz.html'];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u, i) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod><priority>${i === 0 ? '1.0' : '0.8'}</priority></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /decrypt/\n\nSitemap: ${BASE}/sitemap.xml\n`);
console.log('done', PAGES.length);
