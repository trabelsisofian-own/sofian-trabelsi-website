// Builds the free printable tools (PDF) for Mawadda -> assets/mawadda/tools/*.pdf
// Run: NODE_PATH=$(npm root -g) node tools/make_tool_pdfs.mjs
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const {chromium} = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(ROOT, 'assets/mawadda/logo-family.svg')).toString('base64');
const line = (n = 1, h = 26) => Array.from({length: n}, () => `<div class="ln" style="height:${h}px"></div>`).join('');
const box = t => `<div class="q"><span class="cb"></span><span class="qt">${t}</span><div class="ln sm"></div></div>`;
const TOOLS = [
 {f: 'dialogue-agreement', title: 'اتفاقية الحوار بيننا', sub: 'قواعد نتفق عليها حين نتحدث، خاصة عند الخلاف',
  body: `<ol class="rules">${[
   'نتحدث عن <b>السلوك</b> لا عن الشخص: «حين حدث كذا شعرتُ بكذا»، لا «أنت دائمًا…».',
   'لا نستخدم كلمتي <b>«دائمًا»</b> و<b>«أبدًا»</b>.',
   'كل منا يُنهي كلامه <b>دون مقاطعة</b>، ثم يعيد ما سمعه قبل أن يرد.',
   'إن اشتد الغضب نأخذ <b>استراحة 20 دقيقة</b> ثم نعود إلى الحديث، ولا نهرب منه.',
   'لا نفتح الأمور الكبيرة وقت التعب أو الجوع أو أمام الأولاد.',
   'لا نذكر الأهل بسوء، ولا نستدعي أخطاء الماضي أثناء الخلاف.',
   'نختم كل حوار بـ <b>ما اتفقنا عليه</b>، ونشكر بعضنا على الاستماع.',
   'إن تكرر الخلاف نفسه، نطلب <b>مساعدة</b> مستشار أو كبير حكيم، ولا نتركه يكبر.'].map(r => `<li>${r}</li>`).join('')}</ol>
   <div class="fld"><b>كلمتنا السرية لإيقاف الخلاف مؤقتًا:</b> ${line(1, 22)}</div>
   <div class="fld"><b>قاعدة نضيفها نحن:</b> ${line(2, 24)}</div>
   <div class="sig"><div>الزوج<br>${line(1, 30)}</div><div>الزوجة<br>${line(1, 30)}</div><div>التاريخ<br>${line(1, 30)}</div></div>`},
 {f: 'premarital-questions', title: 'أسئلة أساسية قبل الاتفاق', sub: 'اقرأها مع من تفكر في الارتباط به، وسجّل الإجابات بصدق',
  body: [
   ['القيم والدين', ['ما موقع الدين في حياتنا اليومية وكيف نتصور البيت؟', 'ما الأمور التي لا نتنازل عنها في القيم والأخلاق؟', 'كيف نتصور تربية أولادنا دينيًا وتربويًا؟']],
   ['التواصل والخلاف', ['كيف يتصرف كل منا عند الغضب؟', 'من يبدأ بالصلح وكيف؟', 'كيف نحب أن يُقال لنا النقد؟']],
   ['المال', ['ما مصادر الدخل وما الالتزامات والديون إن وُجدت؟', 'من يدير المال وكيف نتخذ قرارات الإنفاق الكبيرة؟', 'ما موقفنا من الادخار والصدقة؟']],
   ['الأهل والسكن', ['ما دور الأهل في حياتنا وحدود تدخلهم؟', 'أين نسكن ومن يقترب من الأهل أكثر؟']],
   ['الأسرة والعمل', ['كم نريد من الأولاد ومتى؟', 'كيف نتصور عمل كل منا وتقسيم أعباء البيت؟']],
   ['الصحة والماضي', ['هل هناك أمر صحي أو ظرف سابق يجب أن يُعرف قبل الاتفاق؟', 'ما الذي يقلقني الآن ولم أقله بعد؟']]
  ].map(([h, qs]) => `<h3>${h}</h3>${qs.map(box).join('')}`).join('')},
 {f: 'family-budget', title: 'خطة الميزانية الأسرية', sub: 'اكتبا معًا دخلكما ومصاريفكما شهريًا، لتروا الصورة بوضوح',
  body: `<table><tr><th>البند</th><th>المبلغ الشهري</th><th>ملاحظات</th></tr>
   ${['دخل الزوج', 'دخل الزوجة (إن وُجد)', 'دخل آخر'].map(t => `<tr class="inc"><td>${t}</td><td></td><td></td></tr>`).join('')}
   <tr class="tot"><td>مجموع الدخل</td><td></td><td></td></tr>
   ${['السكن (إيجار/قسط)', 'الفواتير (كهرباء، ماء، إنترنت، هاتف)', 'الطعام', 'المواصلات', 'التأمين والصحة', 'الأولاد والتعليم', 'ديون وأقساط', 'الصدقة', 'الادخار', 'متفرقات وترفيه'].map(t => `<tr><td>${t}</td><td></td><td></td></tr>`).join('')}
   <tr class="tot"><td>مجموع المصاريف</td><td></td><td></td></tr><tr class="tot"><td>الباقي (دخل − مصاريف)</td><td></td><td></td></tr></table>
   <h3>ثلاثة أسئلة نتحاور فيها</h3>${['ما الذي يمكن أن نقلله دون أن يؤذي بيتنا؟', 'كم نريد أن ندّخر هذا العام ولأي هدف؟', 'من يتابع الميزانية ومتى نراجعها معًا؟'].map(box).join('')}`},
 {f: 'needs-expectations', title: 'احتياجاتي وتوقعاتي', sub: 'اكتب لنفسك أولًا، ثم تبادل الورقة مع شريكك واقرآها معًا',
  body: `<h3>أهم ثلاث احتياجات لي من شريك حياتي</h3>${[1, 2, 3].map(n => `<div class="num"><b>${n}</b>${line(1, 24)}</div>`).join('')}
   <h3>خمس صفات لا أتنازل عنها</h3>${[1, 2, 3, 4, 5].map(n => `<div class="num"><b>${n}</b>${line(1, 22)}</div>`).join('')}
   <h3>خمس أمور أستطيع المرونة فيها</h3>${[1, 2, 3, 4, 5].map(n => `<div class="num"><b>${n}</b>${line(1, 22)}</div>`).join('')}
   <h3>ما الذي أخافه أو يقلقني؟</h3>${line(2, 24)}`}
];
const css = `@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:'IBM Plex Sans Arabic','Amiri',sans-serif;color:#2b1a24;font-size:14.5px;line-height:1.7}
.pg{width:210mm;min-height:297mm;padding:14mm 16mm;position:relative}.pg:before{content:"";position:absolute;inset:6mm;border:1.4px solid #d9b45a;border-radius:6mm;pointer-events:none}
.hd{display:flex;align-items:center;gap:14px;border-bottom:2px solid #8a2b52;padding-bottom:10px;margin-bottom:14px}.hd img{width:64px;height:64px}
.hd h1{margin:0;font-family:'Reem Kufi','Amiri',serif;font-size:30px;color:#8a2b52;line-height:1.3}.hd p{margin:0;color:#6a4a5a;font-size:14px}
h3{color:#8a2b52;margin:14px 0 6px;font-size:16px}.rules{padding-inline-start:22px;margin:0 0 12px}.rules li{margin-bottom:9px}
.ln{border-bottom:1.2px solid #bfa7b2;margin:2px 0}.fld{margin:12px 0}.sig{display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;margin-top:22px}
.q{display:grid;grid-template-columns:20px 1fr;gap:2px 8px;margin-bottom:6px}.cb{width:15px;height:15px;border:1.5px solid #8a2b52;border-radius:3px;margin-top:5px}.q .ln.sm{grid-column:2;height:20px}
table{width:100%;border-collapse:collapse}th,td{border:1px solid #cdb6c1;padding:7px 9px;text-align:right}th{background:#f6e3ea;color:#8a2b52}.tot td{background:#fbf1f4;font-weight:700}.inc td:first-child{font-weight:600}td{height:26px}
.num{display:grid;grid-template-columns:26px 1fr;gap:8px;align-items:end;margin-bottom:4px}.num b{width:24px;height:24px;border-radius:50%;background:#8a2b52;color:#fff;display:grid;place-items:center;font-size:13px}
.cmp{font-size:13.5px;line-height:1.55}.cmp h3{margin:9px 0 4px}.cmp .q{margin-bottom:3px}.cmp .q .ln.sm{height:15px}
.ft{position:absolute;bottom:10mm;left:16mm;right:16mm;display:flex;justify-content:space-between;font-size:12px;color:#8a6a7a;direction:ltr}`;
const browser = await chromium.launch(); const pg = await browser.newPage();
for (const t of TOOLS) {
  const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><link rel="stylesheet" href="file://${ROOT}/assets/fonts/fonts.css"><style>${css}</style></head><body><div class="pg ${t.f==='premarital-questions'?'cmp':''}">
  <div class="hd"><img src="${logo}"><div><h1>${t.title}</h1><p>${t.sub}</p></div></div>${t.body}
  <div class="ft"><span>sofian-trabelsi.de/mawadda</span><span>مودة للاستشارات الأسرية · سفيان الطرابلسي</span></div></div></body></html>`;
  const tmp = path.join(ROOT, 'assets/mawadda/tools/_t.html'); fs.writeFileSync(tmp, html);
  await pg.goto('file://' + tmp); await pg.waitForTimeout(500);
  await pg.pdf({path: path.join(ROOT, 'assets/mawadda/tools', t.f + '.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true});
  fs.unlinkSync(tmp);
}
await browser.close(); console.log('ok');
