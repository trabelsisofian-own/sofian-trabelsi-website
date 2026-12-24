/* Mawadda marriage-contract certificate: one template used by
   - the website (instant DRAFT preview the couple can print / save as PDF), and
   - tools/mawadda_cert.mjs (the final, issued certificate).
   MWCert.build(data, {draft: bool, F: name => fontUrl, logo, mwlogo, date}) -> {css, html}
   Every rule is scoped under .mwc so it never touches the page it is shown in. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MWCert = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const e = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[m]));
  /* [arabic, german, english, turkish] */
  const L = {
    name: ['الاسم واللقب', 'Vor- und Nachname', 'Full name', 'Ad ve Soyad'], dob: ['تاريخ الميلاد', 'Geburtsdatum', 'Date of birth', 'Doğum tarihi'],
    id: ['رقم الهوية', 'Ausweisnummer', 'ID number', 'Kimlik numarası'], addr: ['العنوان', 'Anschrift', 'Address', 'Adres'],
    father: ['اسم الأب', 'Name des Vaters', "Father's name", 'Baba adı'], mother: ['اسم الأم', 'Name der Mutter', "Mother's name", 'Anne adı'],
    religion: ['الديانة', 'Religion', 'Religion', 'Din'],
    w1: ['الشاهد الأول', 'Erster Zeuge', 'First witness', 'Birinci tanık'], w2: ['الشاهد الثاني', 'Zweiter Zeuge', 'Second witness', 'İkinci tanık'],
    wali: ['اسم الولي', 'Wali (Vormund)', 'Wali (guardian)', 'Veli adı'], mahr: ['المهر', 'Brautgabe (Mahr)', 'Dowry (Mahr)', 'Mehir']
  };
  const P = {ink: '#14173d', gold: '#b8963c', goldd: '#8a6d22', line: '#d9c58a', th: '#fbf8ef', mute: '#555a86', mute2: '#6a6f93', mute3: '#8a8fae', paper: '#fff'};

  function build(d, o) {
    o = o || {};
    const draft = !!o.draft;
    const F = o.F || (n => n), logo = o.logo || '', mwlogo = o.mwlogo || '';
    const w = d.witnesses || [{}, {}];
    const lab = k => `<th><b>${L[k][0]}</b><small>${L[k][1]} · ${L[k][2]} · ${L[k][3]}</small></th>`;
    const fields = ['name', 'dob', 'id', 'addr', 'father', 'mother', 'religion'];
    const rows = fields.map(k => `<tr>${lab(k)}<td>${e(d.groom[k])}</td><td>${e(d.bride[k])}</td></tr>`).join('');
    const rows2 = [['w1', (w[0].name || '') + ' — ' + (w[0].id || '')], ['w2', (w[1].name || '') + ' — ' + (w[1].id || '')], ['wali', d.wali || '—'], ['mahr', d.mahr]]
      .map(r => `<tr>${lab(r[0])}<td colspan="2">${e(r[1])}</td></tr>`).join('');
    const dt = o.date || new Date();
    const dAr = dt.toLocaleDateString('ar', {year: 'numeric', month: 'long', day: 'numeric', calendar: 'gregory'});
    const dNum = dt.toLocaleDateString('de-DE', {day: '2-digit', month: '2-digit', year: 'numeric'});
    const star = (sz, op) => `<svg width="${sz}" height="${sz}" viewBox="-50 -50 100 100" style="opacity:${op}"><g fill="none" stroke="${P.gold}" stroke-width="3"><rect x="-30" y="-30" width="60" height="60"/><rect x="-30" y="-30" width="60" height="60" transform="rotate(45)"/><circle r="14" fill="${P.gold}" stroke="none"/></g></svg>`;
    const orn = pos => `<svg class="orn ${pos}" viewBox="0 0 100 100"><path d="M2 2H72M2 2V72" stroke="${P.gold}" stroke-width="2.4" fill="none"/><path d="M12 12H54M12 12V54" stroke="${P.ink}" stroke-width="1" fill="none"/><g transform="translate(30 30)"><rect x="-9" y="-9" width="18" height="18" fill="${P.gold}"/><rect x="-9" y="-9" width="18" height="18" fill="${P.ink}" transform="rotate(45)" opacity=".85"/></g><circle cx="58" cy="12" r="2.6" fill="${P.gold}"/><circle cx="12" cy="58" r="2.6" fill="${P.gold}"/></svg>`;
    const css = `
  @font-face{font-family:MWCAmiri;font-weight:400;src:url(${F('amiri-arabic-400-normal.woff2')})}
  @font-face{font-family:MWCAmiri;font-weight:700;src:url(${F('amiri-arabic-700-normal.woff2')})}
  @font-face{font-family:MWCKufi;font-weight:600;src:url(${F('reem-kufi-arabic-600-normal.woff2')})}
  @font-face{font-family:MWCKufi;font-weight:600;src:url(${F('reem-kufi-latin-600-normal.woff2')});unicode-range:U+0000-00FF}
  @font-face{font-family:MWCKufi;font-weight:600;src:url(${F('reem-kufi-latin-ext-600-normal.woff2')});unicode-range:U+0100-02AF}
  @font-face{font-family:MWCPlex;font-weight:400;src:url(${F('ibm-plex-sans-arabic-latin-400-normal.woff2')});unicode-range:U+0000-00FF}
  @font-face{font-family:MWCPlex;font-weight:400;src:url(${F('ibm-plex-sans-arabic-latin-ext-400-normal.woff2')});unicode-range:U+0100-02AF}
  @font-face{font-family:MWCPlex;font-weight:600;src:url(${F('ibm-plex-sans-arabic-latin-600-normal.woff2')});unicode-range:U+0000-00FF}
  @font-face{font-family:MWCPlex;font-weight:600;src:url(${F('ibm-plex-sans-arabic-latin-ext-600-normal.woff2')});unicode-range:U+0100-02AF}
  @page{size:A4;margin:0}
  .mwc,.mwc *{box-sizing:border-box}.mwc small{direction:ltr;unicode-bidi:isolate}
  .mwc{--ink:${P.ink};--gold:${P.gold};--goldd:${P.goldd};--line:${P.line};--th:${P.th};--mute:${P.mute};--mute2:${P.mute2};--mute3:${P.mute3};margin:0;font-family:MWCAmiri,MWCPlex,serif;color:var(--ink);background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact;text-align:start}
  .mwc .page{position:relative;width:210mm;height:297mm;padding:8mm;overflow:hidden;background:${P.paper}}
  .mwc .frame{position:relative;height:100%;border:1.3mm solid var(--ink);padding:1.5mm}
  .mwc .inner{position:relative;height:100%;border:.35mm solid var(--gold);padding:5mm 10mm 4mm;display:flex;flex-direction:column}
  .mwc .orn{position:absolute;width:19mm;height:19mm}.mwc .orn.tl{top:.8mm;left:.8mm}.mwc .orn.tr{top:.8mm;right:.8mm;transform:scaleX(-1)}.mwc .orn.bl{bottom:.8mm;left:.8mm;transform:scaleY(-1)}.mwc .orn.br{bottom:.8mm;right:.8mm;transform:scale(-1,-1)}
  .mwc .wm{position:absolute;left:50%;top:54%;width:135mm;transform:translate(-50%,-50%);opacity:.05}
  .mwc .top{text-align:center;position:relative}.mwc .top img{height:20mm}.mwc .top img.mwl{position:absolute;left:2mm;top:0;height:17mm}
  .mwc .bism{font-size:15px;color:var(--goldd);margin:.5mm 0 0}
  .mwc h1{font-family:MWCKufi;font-weight:600;font-size:31px;margin:1mm 0 0;line-height:1.3}
  .mwc .sub{font-family:MWCPlex;font-size:10.5px;letter-spacing:.4px;color:var(--mute);margin:0}
  .mwc .rule{display:flex;align-items:center;gap:3mm;justify-content:center;margin:1.5mm 0}.mwc .rule i{display:block;height:.4mm;width:42mm;background:linear-gradient(90deg,transparent,var(--gold))}.mwc .rule i:last-child{transform:scaleX(-1)}
  .mwc .lead{text-align:center;font-size:15.5px;margin:0;line-height:1.5}
  .mwc .lead small{display:block;font-family:MWCPlex;font-size:8.6px;color:var(--mute);line-height:1.45}
  .mwc table{width:100%;border-collapse:collapse;margin-top:2.5mm;position:relative;table-layout:fixed}
  .mwc th,.mwc td{border:.25mm solid var(--line);padding:.45mm 2mm;text-align:center;vertical-align:middle}
  .mwc th{width:35%;background:var(--th)}.mwc th b{display:block;font-size:13.5px;color:var(--ink)}.mwc th small{display:block;font-family:MWCPlex;font-size:7.8px;color:var(--mute2);line-height:1.35}
  .mwc td{font-size:15px;font-weight:700}
  .mwc thead th,.mwc thead td{background:var(--ink);color:#fff;border-color:var(--ink);font-family:MWCKufi;font-weight:600}
  .mwc thead th{width:35%}.mwc thead td{font-size:14px}.mwc thead small{color:#d9c58a;font-family:MWCPlex;font-weight:400;font-size:8.5px;display:block}
  .mwc .quote{text-align:center;margin:1.5mm 0 0;color:var(--goldd);font-size:15px;line-height:2.1;position:relative}.mwc .quote small{display:block;font-family:MWCPlex;font-size:8px;color:var(--mute3)}
  .mwc .sign{display:grid;grid-template-columns:repeat(6,1fr);gap:3mm;margin-top:auto;padding-top:6mm;text-align:center;font-size:11.5px;position:relative}
  .mwc .sign div{border-top:.3mm solid var(--ink);padding-top:1mm;line-height:1.3}.mwc .sign small{display:block;font-family:MWCPlex;font-size:6.6px;color:var(--mute2)}
  .mwc .foot{display:flex;justify-content:space-between;align-items:center;gap:6mm;margin-top:2mm;padding:1.5mm 9mm 3mm;border-top:.35mm solid var(--line);position:relative}
  .mwc .att{flex:1;text-align:center}.mwc .att .date{font-size:13px;color:var(--ink)}.mwc .att .date small{font-family:MWCPlex;font-size:8.2px;color:var(--mute2)}
  .mwc .att .by{margin-top:1mm;font-size:14px;font-weight:700;color:var(--ink);line-height:1.5}.mwc .att .by small{display:block;font-family:MWCPlex;font-weight:400;font-size:8.2px;color:var(--mute);line-height:1.4}
  .mwc .att .note{margin-top:1mm;font-size:10.5px;color:#666}.mwc .att .note small{font-family:MWCPlex;font-size:7.4px;color:var(--mute3)}
  .mwc .seal{flex:none;width:20mm;height:20mm;border-radius:50%;border:.5mm double var(--gold);display:grid;place-items:center;text-align:center;color:var(--goldd);font-family:MWCKufi;font-size:11px;line-height:1.35;transform:rotate(-8deg)}
  .mwc .dwm{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;z-index:3}
  .mwc .dwm span{transform:rotate(-30deg);text-align:center;font-family:MWCKufi;font-weight:600;font-size:86px;line-height:1.1;color:rgba(185,28,28,.15);border:2.2mm solid rgba(185,28,28,.15);padding:2mm 12mm;white-space:nowrap}
  .mwc .dwm small{display:block;font-family:MWCPlex;font-size:20px;letter-spacing:2px;direction:ltr}
  .mwc .dnote{text-align:center;margin:1.2mm 0 0;font-size:12.5px;color:#9b1c1c;font-weight:700;line-height:1.5;position:relative}
  .mwc .dnote small{display:block;font-family:MWCPlex;font-weight:400;font-size:8px;color:#a15b5b}`;

    const head = `<div class="top"><img class="mwl" src="${mwlogo}" alt=""><img src="${logo}" alt=""><p class="bism">بسم الله الرحمن الرحيم</p>
  <h1>${draft ? 'مسودة — ' : ''}شهادة عقد زواج إسلامي</h1>
  <p class="sub">Islamische Heiratsurkunde · Islamic Marriage Certificate · İslami Nikâh Belgesi${draft ? ' &nbsp;|&nbsp; ENTWURF · DRAFT · TASLAK' : ''}</p>
  <div class="rule"><i></i>${star(11, 1)}<i></i></div></div>`;

    let lead;
    if (draft) lead = `<p class="dnote">مسودة تلقائية للمعاينة فقط، مبنية على البيانات التي أدخلتماها. ليست شهادة معتمدة، ولا تُنسب إلى سفيان الطرابلسي ولا إلى المستشار.
      <small>Automatisch erstellter Entwurf nur zur Ansicht. Keine gültige Urkunde. · Automatically generated draft for preview only. Not a valid certificate. · Yalnızca önizleme için otomatik taslak; geçerli bir belge değildir.</small></p>`;
    else lead = `<p class="lead">تشهد «سفيان الطرابلسي للاستشارات الأسرية» بأنه جرى عقد الزواج بين الطرفين المذكورين أدناه.
   <small>Hiermit wird bescheinigt, dass zwischen den unten genannten Personen die Ehe geschlossen wurde. · This certifies that the marriage contract was concluded between the parties named below. · Aşağıda adı geçen taraflar arasında evlilik akdinin yapıldığını belgeler.</small></p>`;

    const quote = `<p class="quote">﴿ وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ﴾ <small>und Er hat zwischen euch Zuneigung und Barmherzigkeit gesetzt · and He placed between you affection and mercy · aranıza sevgi ve merhamet koydu (30:21)</small></p>`;

    const sign = `<div class="sign"><div>الزوج<small>Bräutigam · Groom<br>Damat</small></div><div>الزوجة<small>Braut · Bride<br>Gelin</small></div><div>الولي<small>Wali · Wali · Veli</small></div><div>الشاهد الأول<small>Zeuge 1 · Witness 1<br>Tanık 1</small></div><div>الشاهد الثاني<small>Zeuge 2 · Witness 2<br>Tanık 2</small></div><div>سفيان الطرابلسي<small>Sofian Trabelsi</small></div></div>`;
    const civil = `<div class="note">لا تحلّ هذه الشهادة محلّ وثيقة الزواج المدني؛ يُرجى مراجعة الجهات المختصة لإتمام إجراءاته. <small>Ersetzt nicht die standesamtliche Eheschließung; bitte die zuständigen Behörden kontaktieren. · Does not replace civil marriage registration; please contact the competent authorities. · Resmî nikâhın yerine geçmez; lütfen yetkili makamlara başvurunuz.</small></div>`;
    const foot = draft
      ? `<div class="foot"><div class="att"><div class="date">تاريخ إنشاء المسودة: ${e(dAr)} <span dir="ltr">${dNum}</span> · رقم الطلب: <b dir="ltr">${e(d.ref)}</b></div>
    <div class="by" style="color:#9b1c1c">لم يراجع المستشار هذه المسودة. تُصدَر الشهادة المعتمدة بعد مراجعة البيانات وتأكيدها منه.
      <small style="color:#a15b5b">Dieser Entwurf wurde nicht geprüft. Die gültige Urkunde wird nach Prüfung ausgestellt. · This draft has not been reviewed. The valid certificate is issued after review. · Bu taslak incelenmemiştir; geçerli belge inceleme sonrası düzenlenir.</small></div>${civil}</div></div>`
      : `<div class="foot"><div class="att">
    <div class="date">تاريخ الإصدار: ${e(dAr)} <span dir="ltr">${dNum}</span> · رقم الطلب: <b dir="ltr">${e(d.ref)}</b><br><small>Ausstellungsdatum · Date of issue · Düzenleme tarihi &nbsp;|&nbsp; Antragsnr. · Request no. · Başvuru no.</small></div>
    <div class="by">أجرى هذا العقد وشهد عليه: سفيان الطرابلسي
     <small>Diese Eheschließung wurde von Sofian Trabelsi vollzogen und bezeugt. · This marriage contract was conducted and witnessed by Sofian Trabelsi. · Bu nikâh akdi Sofian Trabelsi tarafından yapılmış ve şahitlik edilmiştir.</small></div>
    ${civil}
   </div><div class="seal">سفيان<br>الطرابلسي<br>للاستشارات</div></div>`;

    const html = `<div class="mwc${draft ? ' is-draft' : ''}" dir="rtl" lang="ar"><div class="page"><div class="frame"><div class="inner">${orn('tl')}${orn('tr')}${orn('bl')}${orn('br')}
  <img class="wm" src="${logo}" alt="">${draft ? `<div class="dwm"><span>مسودة<small>ENTWURF · DRAFT · TASLAK</small></span></div>` : ''}
  ${head}
  ${lead}
  <table><thead><tr><th></th><td>الزوج<small>Bräutigam · Groom · Damat</small></td><td>الزوجة<small>Braut · Bride · Gelin</small></td></tr></thead><tbody>${rows}</tbody></table>
  <table style="margin-top:2mm"><tbody>${rows2}</tbody></table>
  ${quote}
  ${draft ? '' : sign}
  ${foot}
  </div></div></div></div>`;
    return {css, html};
  }
  return {build, L};
});
