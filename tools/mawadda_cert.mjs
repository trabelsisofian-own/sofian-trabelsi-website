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
  const mwlogo = 'data:image/svg+xml;base64,' + fs.readFileSync(new URL('../assets/mawadda/logo-family.svg', import.meta.url)).toString('base64');
  const logo = 'data:image/png;base64,' + fs.readFileSync(new URL('../assets/logo.png', import.meta.url)).toString('base64');
  // [arabic, german, english, turkish]
  const L = {
    name: ['الاسم واللقب', 'Vor- und Nachname', 'Full name', 'Ad ve Soyad'], dob: ['تاريخ الميلاد', 'Geburtsdatum', 'Date of birth', 'Doğum tarihi'],
    id: ['رقم الهوية', 'Ausweisnummer', 'ID number', 'Kimlik numarası'], addr: ['العنوان', 'Anschrift', 'Address', 'Adres'],
    father: ['اسم الأب', 'Name des Vaters', "Father's name", 'Baba adı'], mother: ['اسم الأم', 'Name der Mutter', "Mother's name", 'Anne adı'],
    religion: ['الديانة', 'Religion', 'Religion', 'Din'],
    w1: ['الشاهد الأول', 'Erster Zeuge', 'First witness', 'Birinci tanık'], w2: ['الشاهد الثاني', 'Zweiter Zeuge', 'Second witness', 'İkinci tanık'],
    wali: ['اسم الولي', 'Wali (Vormund)', 'Wali (guardian)', 'Veli adı'], mahr: ['المهر', 'Brautgabe (Mahr)', 'Dowry (Mahr)', 'Mehir']
  };
  const lab = k => `<th><b>${L[k][0]}</b><small>${L[k][1]} · ${L[k][2]} · ${L[k][3]}</small></th>`;
  const fields = ['name', 'dob', 'id', 'addr', 'father', 'mother', 'religion'];
  const gr = ['dob'];
  const rows = fields.map(k => `<tr>${lab(k)}<td>${e(d.groom[k])}</td><td>${e(d.bride[k])}</td></tr>`).join('');
  const rows2 = [['w1', d.witnesses[0].name + ' — ' + d.witnesses[0].id], ['w2', d.witnesses[1].name + ' — ' + d.witnesses[1].id], ['wali', d.wali || '—'], ['mahr', d.mahr]]
    .map(r => `<tr>${lab(r[0])}<td colspan="2">${e(r[1])}</td></tr>`).join('');
  const dt = new Date();
  const dAr = dt.toLocaleDateString('ar', {year: 'numeric', month: 'long', day: 'numeric', calendar: 'gregory'});
  const dNum = dt.toLocaleDateString('de-DE', {day: '2-digit', month: '2-digit', year: 'numeric'});
  const star = (sz, o) => `<svg width="${sz}" height="${sz}" viewBox="-50 -50 100 100" style="opacity:${o}"><g fill="none" stroke="#b8963c" stroke-width="3"><rect x="-30" y="-30" width="60" height="60"/><rect x="-30" y="-30" width="60" height="60" transform="rotate(45)"/><circle r="14" fill="#b8963c" stroke="none"/></g></svg>`;
  const orn = pos => `<svg class="orn ${pos}" viewBox="0 0 100 100"><path d="M2 2H72M2 2V72" stroke="#b8963c" stroke-width="2.4" fill="none"/><path d="M12 12H54M12 12V54" stroke="#14173d" stroke-width="1" fill="none"/><g transform="translate(30 30)"><rect x="-9" y="-9" width="18" height="18" fill="#b8963c"/><rect x="-9" y="-9" width="18" height="18" fill="#14173d" transform="rotate(45)" opacity=".85"/></g><circle cx="58" cy="12" r="2.6" fill="#b8963c"/><circle cx="12" cy="58" r="2.6" fill="#b8963c"/></svg>`;
  const html = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>
  @font-face{font-family:Amiri;font-weight:400;src:url(${F('amiri-arabic-400-normal.woff2')})}
  @font-face{font-family:Amiri;font-weight:700;src:url(${F('amiri-arabic-700-normal.woff2')})}
  @font-face{font-family:Kufi;font-weight:600;src:url(${F('reem-kufi-arabic-600-normal.woff2')})}
  @font-face{font-family:Kufi;font-weight:600;src:url(${F('reem-kufi-latin-600-normal.woff2')});unicode-range:U+0000-00FF}
  @font-face{font-family:Kufi;font-weight:600;src:url(${F('reem-kufi-latin-ext-600-normal.woff2')});unicode-range:U+0100-02AF}
  @font-face{font-family:Plex;font-weight:400;src:url(${F('ibm-plex-sans-arabic-latin-400-normal.woff2')});unicode-range:U+0000-00FF}
  @font-face{font-family:Plex;font-weight:400;src:url(${F('ibm-plex-sans-arabic-latin-ext-400-normal.woff2')});unicode-range:U+0100-02AF}
  @font-face{font-family:Plex;font-weight:600;src:url(${F('ibm-plex-sans-arabic-latin-600-normal.woff2')});unicode-range:U+0000-00FF}
  @font-face{font-family:Plex;font-weight:600;src:url(${F('ibm-plex-sans-arabic-latin-ext-600-normal.woff2')});unicode-range:U+0100-02AF}
  @page{size:A4;margin:0}*{box-sizing:border-box}small{direction:ltr;unicode-bidi:isolate}
  body{margin:0;font-family:Amiri,Plex,serif;color:#14173d;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .page{position:relative;width:210mm;height:297mm;padding:8mm;overflow:hidden}
  .frame{position:relative;height:100%;border:1.3mm solid #14173d;padding:1.5mm}
  .inner{position:relative;height:100%;border:.35mm solid #b8963c;padding:5mm 10mm 4mm;display:flex;flex-direction:column}
  .orn{position:absolute;width:19mm;height:19mm}.orn.tl{top:.8mm;left:.8mm}.orn.tr{top:.8mm;right:.8mm;transform:scaleX(-1)}.orn.bl{bottom:.8mm;left:.8mm;transform:scaleY(-1)}.orn.br{bottom:.8mm;right:.8mm;transform:scale(-1,-1)}
  .wm{position:absolute;left:50%;top:54%;width:135mm;transform:translate(-50%,-50%);opacity:.05}
  .top{text-align:center;position:relative}.top img{height:20mm}.top img.mwl{position:absolute;left:2mm;top:0;height:17mm}
  .bism{font-size:15px;color:#8a6d22;margin:.5mm 0 0}
  h1{font-family:Kufi;font-weight:600;font-size:31px;margin:1mm 0 0;line-height:1.3}
  .sub{font-family:Plex;font-size:10.5px;letter-spacing:.4px;color:#555a86;margin:0}
  .rule{display:flex;align-items:center;gap:3mm;justify-content:center;margin:1.5mm 0}.rule i{display:block;height:.4mm;width:42mm;background:linear-gradient(90deg,transparent,#b8963c)}.rule i:last-child{transform:scaleX(-1)}
  .lead{text-align:center;font-size:15.5px;margin:0;line-height:1.5}
  .lead small{display:block;font-family:Plex;font-size:8.6px;color:#555a86;line-height:1.45}
  table{width:100%;border-collapse:collapse;margin-top:2.5mm;position:relative;table-layout:fixed}
  th,td{border:.25mm solid #d9c58a;padding:.45mm 2mm;text-align:center;vertical-align:middle}
  th{width:35%;background:#fbf8ef}th b{display:block;font-size:13.5px;color:#14173d}th small{display:block;font-family:Plex;font-size:7.8px;color:#6a6f93;line-height:1.35}
  td{font-size:15px;font-weight:700}
  thead th,thead td{background:#14173d;color:#fff;border-color:#14173d;font-family:Kufi;font-weight:600}
  thead th{width:35%}thead td{font-size:14px}thead small{color:#d9c58a;font-family:Plex;font-weight:400;font-size:8.5px;display:block}
  .quote{text-align:center;margin:1.5mm 0 0;color:#8a6d22;font-size:15px;line-height:2.1;position:relative}.quote small{display:block;font-family:Plex;font-size:8px;color:#8a8fae}
  .sign{display:grid;grid-template-columns:repeat(6,1fr);gap:3mm;margin-top:auto;padding-top:6mm;text-align:center;font-size:11.5px;position:relative}
  .sign div{border-top:.3mm solid #14173d;padding-top:1mm;line-height:1.3}.sign small{display:block;font-family:Plex;font-size:6.6px;color:#6a6f93}
  .foot{display:flex;justify-content:space-between;align-items:center;gap:6mm;margin-top:2mm;padding:1.5mm 9mm 3mm;border-top:.35mm solid #d9c58a;position:relative}
  .att{flex:1;text-align:center}.att .date{font-size:13px;color:#14173d}.att .date small{font-family:Plex;font-size:8.2px;color:#6a6f93}
  .att .by{margin-top:1mm;font-size:14px;font-weight:700;color:#14173d;line-height:1.5}.att .by small{display:block;font-family:Plex;font-weight:400;font-size:8.2px;color:#555a86;line-height:1.4}
  .att .note{margin-top:1mm;font-size:10.5px;color:#666}.att .note small{font-family:Plex;font-size:7.4px;color:#8a8fae}
  .seal{flex:none;width:20mm;height:20mm;border-radius:50%;border:.5mm double #b8963c;display:grid;place-items:center;text-align:center;color:#8a6d22;font-family:Kufi;font-size:11px;line-height:1.35;transform:rotate(-8deg)}
  </style><div class="page"><div class="frame"><div class="inner">${orn('tl')}${orn('tr')}${orn('bl')}${orn('br')}
  <img class="wm" src="${logo}" alt="">
  <div class="top"><img class="mwl" src="${mwlogo}" alt=""><img src="${logo}" alt=""><p class="bism">بسم الله الرحمن الرحيم</p><h1>شهادة عقد زواج</h1>
  <p class="sub">Heiratsurkunde · Marriage Certificate · Evlilik Belgesi</p>
  <div class="rule"><i></i>${star(11, 1)}<i></i></div></div>
  <p class="lead">تشهد «مودة للاستشارات الأسرية» بأنه جرى عقد الزواج بين الطرفين المذكورين أدناه.
   <small>Hiermit wird bescheinigt, dass zwischen den unten genannten Personen die Ehe geschlossen wurde. · This certifies that the marriage contract was concluded between the parties named below. · Aşağıda adı geçen taraflar arasında evlilik akdinin yapıldığını belgeler.</small></p>
  <table><thead><tr><th></th><td>الزوج<small>Bräutigam · Groom · Damat</small></td><td>الزوجة<small>Braut · Bride · Gelin</small></td></tr></thead><tbody>${rows}</tbody></table>
  <table style="margin-top:2mm"><tbody>${rows2}</tbody></table>
  <p class="quote">﴿ وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ﴾ <small>und Er hat zwischen euch Zuneigung und Barmherzigkeit gesetzt · and He placed between you affection and mercy · aranıza sevgi ve merhamet koydu (30:21)</small></p>
  <div class="sign"><div>الزوج<small>Bräutigam · Groom<br>Damat</small></div><div>الزوجة<small>Braut · Bride<br>Gelin</small></div><div>الولي<small>Wali · Wali · Veli</small></div><div>الشاهد الأول<small>Zeuge 1 · Witness 1<br>Tanık 1</small></div><div>الشاهد الثاني<small>Zeuge 2 · Witness 2<br>Tanık 2</small></div><div>سفيان الطرابلسي<small>Sofian Trabelsi</small></div></div>
  <div class="foot"><div class="att">
    <div class="date">تاريخ الإصدار: ${e(dAr)} <span dir="ltr">${dNum}</span> · رقم الطلب: <b dir="ltr">${e(d.ref)}</b><br><small>Ausstellungsdatum · Date of issue · Düzenleme tarihi &nbsp;|&nbsp; Antragsnr. · Request no. · Başvuru no.</small></div>
    <div class="by">أجرى هذا العقد وشهد عليه: سفيان الطرابلسي
     <small>Diese Eheschließung wurde von Sofian Trabelsi vollzogen und bezeugt. · This marriage contract was conducted and witnessed by Sofian Trabelsi. · Bu nikâh akdi Sofian Trabelsi tarafından yapılmış ve şahitlik edilmiştir.</small></div>
    <div class="note">لا تحلّ هذه الشهادة محلّ وثيقة الزواج المدني؛ يُرجى مراجعة الجهات المختصة لإتمام إجراءاته. <small>Ersetzt nicht die standesamtliche Eheschließung; bitte die zuständigen Behörden kontaktieren. · Does not replace civil marriage registration; please contact the competent authorities. · Resmî nikâhın yerine geçmez; lütfen yetkili makamlara başvurunuz.</small></div>
   </div><div class="seal">مودة<br>للاستشارات<br>الأسرية</div></div>
  </div></div></div></html>`;
  const {chromium} = (await import('module')).createRequire(import.meta.url)('playwright');
  const tmp = new URL('../.cert-tmp.html', import.meta.url); fs.writeFileSync(tmp, html);
  const br = await chromium.launch(); const pg = await br.newPage();
  await pg.goto(tmp.href); await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({path: c, format: 'A4', printBackground: true}); await br.close(); fs.unlinkSync(tmp);
  fs.writeFileSync(c.replace(/\.pdf$/, '') + '.contact.txt', `${d.contact.email}\n${d.contact.phone}\nnotes:\n${d.notes || ''}\n`);
  console.log('certificate ->', c, '| send it to:', d.contact.email || d.contact.phone);
} else console.log('usage: keygen <priv> | issue <priv> <encrypted.txt> <out.pdf>');
