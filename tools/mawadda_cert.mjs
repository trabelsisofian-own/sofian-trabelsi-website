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
  const F = n => new URL('../assets/fonts/' + n, import.meta.url).href;
  const mwlogo = 'data:image/svg+xml;base64,' + fs.readFileSync(new URL('../assets/mawadda/logo-family.svg', import.meta.url)).toString('base64');
  const logo = 'data:image/png;base64,' + fs.readFileSync(new URL('../assets/logo.png', import.meta.url)).toString('base64');
  // the certificate itself lives in assets/mawadda/cert-template.js (also used for the website's draft preview)
  const MWCert = (await import('module')).createRequire(import.meta.url)('../assets/mawadda/cert-template.js');
  const {css, html: body} = MWCert.build(d, {F, logo, mwlogo});
  const html = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>body{margin:0}${css}</style>${body}</html>`;
  const {chromium} = (await import('module')).createRequire(import.meta.url)('playwright');
  const tmp = new URL('../.cert-tmp.html', import.meta.url); fs.writeFileSync(tmp, html);
  const br = await chromium.launch(); const pg = await br.newPage();
  await pg.goto(tmp.href); await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({path: c, format: 'A4', printBackground: true}); await br.close(); fs.unlinkSync(tmp);
  fs.writeFileSync(c.replace(/\.pdf$/, '') + '.contact.txt', `${d.contact.email}\n${d.contact.phone}\nnotes:\n${d.notes || ''}\n`);
  console.log('certificate ->', c, '| send it to:', d.contact.email || d.contact.phone);
} else console.log('usage: keygen <priv> | issue <priv> <encrypted.txt> <out.pdf>');
