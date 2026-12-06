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
  const person = (t, p) => `<h3>${t}</h3><table>${[['الاسم واللقب', p.name], ['تاريخ الميلاد', p.dob], ['رقم الهوية', p.id], ['العنوان', p.addr], ['اسم الأب', p.father], ['اسم الأم', p.mother], ['الديانة', p.religion]].map(r => `<tr><th>${r[0]}</th><td>${e(r[1])}</td></tr>`).join('')}</table>`;
  const today = new Date().toLocaleDateString('ar', {year: 'numeric', month: 'long', day: 'numeric', calendar: 'gregory'});
  const html = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>
  @page{size:A4;margin:0}body{margin:0;font-family:'Noto Naskh Arabic','Noto Sans Arabic','DejaVu Sans',sans-serif;color:#14173d}
  .f{margin:14mm;border:3px double #b8963c;padding:12mm;min-height:255mm;box-sizing:border-box}
  h1{text-align:center;color:#14173d;font-size:30px;margin:0}.sub{text-align:center;color:#b8963c;margin:4px 0 14px}
  h3{color:#b8963c;border-bottom:1px solid #d9c58a;margin:14px 0 4px}table{width:100%;border-collapse:collapse}
  th{width:32%;text-align:right;color:#555;font-weight:normal;padding:3px 0}td{padding:3px 0}
  .ref{text-align:center;margin:8px 0}.sign{display:flex;justify-content:space-around;margin-top:26px;text-align:center}.sign div{width:40%;border-top:1px solid #14173d;padding-top:6px}
  .note{font-size:12px;color:#555;margin-top:14px;text-align:center}</style><div class="f">
  <h1>شهادة عقد زواج</h1><div class="sub">مودة للاستشارات الأسرية</div>
  <div class="ref">رقم الطلب: <b dir="ltr">${e(d.ref)}</b> &nbsp;·&nbsp; تاريخ الإصدار: ${e(today)}</div>
  ${person('بيانات الزوج', d.groom)}${person('بيانات الزوجة', d.bride)}
  <h3>الشاهدان</h3><table>${d.witnesses.map((w, i) => `<tr><th>الشاهد ${i + 1}</th><td>${e(w.name)} — هوية: ${e(w.id)}</td></tr>`).join('')}</table>
  <h3>الولي والمهر</h3><table><tr><th>اسم الولي</th><td>${e(d.wali)}</td></tr><tr><th>المهر</th><td>${e(d.mahr)}</td></tr></table>
  <div class="sign"><div>توقيع الزوج</div><div>توقيع الزوجة</div></div>
  <div class="sign"><div>الشاهد الأول</div><div>الشاهد الثاني</div></div>
  <div class="sign"><div>الولي</div><div>المأذون / الجهة المصدِرة</div></div>
  <p class="note">لا تُغني هذه الشهادة عن وثيقة الزواج المدنية حيث يُشترط ذلك. تُصدَر هذه الشهادة من مودة وحدها بعد إتمام العقد.</p></div></html>`;
  const {chromium} = (await import('module')).createRequire(import.meta.url)('playwright');
  const br = await chromium.launch(); const pg = await br.newPage();
  await pg.setContent(html); await pg.pdf({path: c, format: 'A4', printBackground: true}); await br.close();
  fs.writeFileSync(c.replace(/\.pdf$/, '') + '.contact.txt', `${d.contact.email}\n${d.contact.phone}\n`);
  console.log('certificate ->', c, '| send it to:', d.contact.email || d.contact.phone);
} else console.log('usage: keygen <priv> | issue <priv> <encrypted.txt> <out.pdf>');
