// Issuer-only tool for Mawadda marriage-contract certificates.
//   node tools/mawadda_cert.mjs keygen <private-key-file>      -> writes private JWK, updates assets/mawadda/cert-pub.json
//   node tools/mawadda_cert.mjs issue <private-key-file> <encrypted-text-file> <out.pdf>
import fs from 'fs';
const [,, cmd, a, b, c] = process.argv;
const subtle = globalThis.crypto.subtle;
const b64 = s => Uint8Array.from(Buffer.from(s, 'base64'));
if (cmd === 'keygen') {
  const kp = await subtle.generateKey({name: 'RSA-OAEP', modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256'}, true, ['encrypt', 'decrypt']);
  fs.writeFileSync(a, JSON.stringify(await subtle.exportKey('jwk', kp.privateKey)));
  fs.writeFileSync(new URL('../assets/mawadda/cert-pub.json', import.meta.url), JSON.stringify(await subtle.exportKey('jwk', kp.publicKey)));
  console.log('private key ->', a, '(keep it secret and backed up)');
} else if (cmd === 'issue') {
  const jwk = JSON.parse(fs.readFileSync(a, 'utf8'));
  const priv = await subtle.importKey('jwk', jwk, {name: 'RSA-OAEP', hash: 'SHA-256'}, false, ['decrypt']);
  const pack = JSON.parse(Buffer.from(fs.readFileSync(b, 'utf8').replace(/\s+/g, ''), 'base64').toString());
  const raw = await subtle.decrypt({name: 'RSA-OAEP'}, priv, b64(pack.k));
  const key = await subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  const d = JSON.parse(new TextDecoder().decode(await subtle.decrypt({name: 'AES-GCM', iv: b64(pack.iv)}, key, b64(pack.c))));
  const e = s => String(s ?? '').replace(/[&<>"]/g, m => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[m]));
  const F = n => new URL('../assets/fonts/' + n, import.meta.url).href;
  const logo = 'data:image/png;base64,' + fs.readFileSync(new URL('../assets/logo.png', import.meta.url)).toString('base64');
  const row = (l, v) => `<div class="r"><span>${l}</span><b>${e(v)}</b></div>`;
  const person = (t, p) => `<section class="card"><h3>${t}</h3>${[['الاسم واللقب', p.name], ['تاريخ الميلاد', p.dob], ['رقم الهوية', p.id], ['العنوان', p.addr], ['اسم الأب', p.father], ['اسم الأم', p.mother], ['الديانة', p.religion]].map(r => row(r[0], r[1])).join('')}</section>`;
  const today = new Date().toLocaleDateString('ar', {year: 'numeric', month: 'long', day: 'numeric', calendar: 'gregory'});
  const orn = pos => `<svg class="orn ${pos}" viewBox="0 0 100 100" aria-hidden="true"><path d="M2 2H70M2 2V70" stroke="#b8963c" stroke-width="2.4" fill="none"/><path d="M12 12H52M12 12V52" stroke="#b8963c" stroke-width="1" fill="none"/><path d="M22 22l8-8 8 8-8 8z" fill="#b8963c"/><circle cx="52" cy="12" r="2.4" fill="#14173d"/><circle cx="12" cy="52" r="2.4" fill="#14173d"/></svg>`;
  const star = '<svg class="wm" viewBox="-50 -50 100 100"><g fill="none" stroke="#b8963c" stroke-width=".8"><rect x="-30" y="-30" width="60" height="60"/><rect x="-30" y="-30" width="60" height="60" transform="rotate(45)"/><circle r="38"/><circle r="22"/><rect x="-15" y="-15" width="30" height="30" transform="rotate(22.5)"/></g></svg>';
  const html = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>
  @font-face{font-family:Amiri;font-weight:400;src:url(${F('amiri-arabic-400-normal.woff2')})}
  @font-face{font-family:Amiri;font-weight:700;src:url(${F('amiri-arabic-700-normal.woff2')})}
  @font-face{font-family:Amiri;font-weight:400;src:url(${F('amiri-latin-400-normal.woff2')});unicode-range:U+0000-00FF}
  @font-face{font-family:Amiri;font-weight:700;src:url(${F('amiri-latin-700-normal.woff2')});unicode-range:U+0000-00FF}
  @font-face{font-family:Kufi;font-weight:600;src:url(${F('reem-kufi-arabic-600-normal.woff2')})}
  @page{size:A4;margin:0}*{box-sizing:border-box}
  body{margin:0;font-family:Amiri,serif;color:#14173d;background:#fbf7ec;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .page{position:relative;width:210mm;height:297mm;padding:9mm;overflow:hidden}
  .frame{position:relative;height:100%;border:1.4mm solid #14173d;padding:1.6mm}
  .inner{position:relative;height:100%;border:.35mm solid #b8963c;padding:6mm 11mm 4mm;display:flex;flex-direction:column}
  .orn{position:absolute;width:20mm;height:20mm}.orn.tl{top:1mm;left:1mm}.orn.tr{top:1mm;right:1mm;transform:scaleX(-1)}.orn.bl{bottom:1mm;left:1mm;transform:scaleY(-1)}.orn.br{bottom:1mm;right:1mm;transform:scale(-1,-1)}
  .wm{position:absolute;left:50%;top:50%;width:150mm;height:150mm;transform:translate(-50%,-50%);opacity:.09}
  .top{text-align:center;position:relative}.top img{height:25mm}
  .bism{font-size:17px;color:#8a6d22;margin:2mm 0 0}
  h1{font-family:Kufi,Amiri;font-weight:600;font-size:34px;margin:2mm 0 0;color:#14173d;letter-spacing:.5px}
  .rule{display:flex;align-items:center;gap:3mm;justify-content:center;margin:2.5mm 0}.rule i{display:block;height:.4mm;width:38mm;background:linear-gradient(90deg,transparent,#b8963c)}.rule i:last-child{transform:scaleX(-1)}.rule b{width:2.4mm;height:2.4mm;background:#b8963c;transform:rotate(45deg)}
  .lead{text-align:center;font-size:17px;margin:0 0 3mm;color:#333a6b}
  .two{display:grid;grid-template-columns:1fr 1fr;gap:5mm;position:relative}
  .card{border:.35mm solid #d9c58a;background:rgba(255,255,255,.55);padding:3mm 4.5mm}
  .card h3{margin:0 0 2mm;text-align:center;font-family:Kufi,Amiri;font-weight:600;font-size:17px;color:#fff;background:#14173d;padding:1.2mm 0}
  .r{display:flex;flex-direction:column;align-items:center;text-align:center;padding:.5mm 0;border-bottom:.2mm dotted #cdbb86}.r:last-child{border:0}.r span{color:#8a6d22;font-size:12.5px;line-height:1.2}.r b{font-weight:700;font-size:16px;line-height:1.35}
  .row2{display:grid;grid-template-columns:1fr 1fr;gap:5mm;margin-top:3.5mm;position:relative}
  .sign{display:grid;grid-template-columns:repeat(3,1fr);gap:7mm;margin-top:auto;padding-top:6mm;text-align:center;font-size:14px;position:relative}.sign div{border-top:.3mm solid #14173d;padding-top:1.5mm}
  .foot{display:flex;justify-content:space-between;align-items:center;margin-top:3mm;padding-top:2mm;border-top:.35mm solid #d9c58a;font-size:12.5px;color:#555;position:relative;padding-inline:12mm;padding-bottom:6mm}
  .seal{width:23mm;height:23mm;border-radius:50%;border:.5mm double #b8963c;display:grid;place-items:center;text-align:center;color:#8a6d22;font-family:Kufi,Amiri;font-size:12px;line-height:1.35;transform:rotate(-8deg)}
  .note{max-width:105mm;line-height:1.7}
  </style><div class="page"><div class="frame"><div class="inner">${orn('tl')}${orn('tr')}${orn('bl')}${orn('br')}${star}
  <div class="top"><img src="${logo}" alt=""><p class="bism">بسم الله الرحمن الرحيم</p><h1>شهادة عقد زواج</h1>
  <div class="rule"><i></i><b></b><i></i></div></div>
  <p class="lead">تشهد «مودة للاستشارات الأسرية» بأنه جرى عقد الزواج بين الطرفين المذكورين أدناه، وفق البيانات الآتية:</p>
  <div class="two">${person('الزوج', d.groom)}${person('الزوجة', d.bride)}</div>
  <div class="row2">
   <section class="card"><h3>الشاهدان</h3>${d.witnesses.map((w, i) => row('الشاهد ' + ['الأول', 'الثاني'][i], w.name + ' — ' + w.id)).join('')}</section>
   <section class="card"><h3>الولي والمهر</h3>${row('اسم الولي', d.wali)}${row('المهر', d.mahr)}</section></div>
  <div class="sign"><div>الزوج</div><div>الزوجة</div><div>الولي</div><div>الشاهد الأول</div><div>الشاهد الثاني</div><div>الجهة المصدِرة</div></div>
  <div class="foot"><div class="note">رقم الطلب: <b dir="ltr">${e(d.ref)}</b> · تاريخ الإصدار: ${e(today)}<br>لا تُغني هذه الشهادة عن وثيقة الزواج المدنية حيث يُشترط ذلك، وتُصدَر من مودة وحدها.</div>
   <div class="seal">مودة<br>للاستشارات<br>الأسرية</div></div>
  </div></div></div></html>`;
  const {chromium} = (await import('module')).createRequire(import.meta.url)('playwright');
  const tmp = new URL('../.cert-tmp.html', import.meta.url); fs.writeFileSync(tmp, html);
  const br = await chromium.launch(); const pg = await br.newPage();
  await pg.goto(tmp.href); await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({path: c, format: 'A4', printBackground: true}); await br.close(); fs.unlinkSync(tmp);
  fs.writeFileSync(c.replace(/\.pdf$/, '') + '.contact.txt', `${d.contact.email}\n${d.contact.phone}\n`);
  console.log('certificate ->', c, '| send it to:', d.contact.email || d.contact.phone);
} else console.log('usage: keygen <priv> | issue <priv> <encrypted.txt> <out.pdf>');
