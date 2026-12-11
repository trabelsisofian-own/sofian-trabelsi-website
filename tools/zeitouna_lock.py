#!/usr/bin/env python3
"""Lock the Zeitouna learning platform behind per-student access codes.

The site is static, so the platform's script (all lessons, tests, texts and
logic) is stored encrypted. A random master key encrypts it; that key is
wrapped once per code, so every student gets a different code and one code can
be revoked without touching the others. Nothing opens without a valid code.

Usage (keep SOURCE and CODES files OUTSIDE this public repository):
  python3 tools/zeitouna_lock.py build  SOURCE.html CODES.txt   # writes zeitouna/app/index.html
  python3 tools/zeitouna_lock.py unlock zeitouna/app/index.html OUT.html CODE
  python3 tools/zeitouna_lock.py newcodes 10

CODES file: one per line:  CODE  [kids|adults|all]  [exp=YYYY-MM-DD]  [# note]
  A code is 16 characters (XXXX-XXXX-XXXX-XXXX). Its first group is a public id
  (shown inside the platform as the subscription number, so a leaked code can be
  traced to the student it was issued to); the browser uses it to find the right
  entry at once, so the number of codes does not slow the login down.
  exp= makes the code stop working after that date (the visitor's clock is used).
  scope kids   = only the kids portal; adults = only the adults portal; all (default).
  scope lv:<track>[,<track>...] = only those levels (pre, adults=A1, adultsL2..4, kids, kidsL1..5).
  Every level's lessons, tests and stories are encrypted separately with their own key:
  the ZFULL data in the source (between /*ZDATA*/ and /*ZDATA-END*/) and the starter
  units of kids, pre and A1 (the ZBASE data, between /*ZBASE*/ and /*ZBASE-END*/). A
  code only carries the keys of the levels it covers, so a student cannot read the
  other levels, even in the page source. What every code can read is only the platform
  program itself (interface, texts, logic).
To add a student add a line and rebuild; to revoke, delete the line, rebuild and
publish (anything already opened or downloaded stays readable).
SOURCE.html must contain  <main id="app"></main>  and end with one
final <script>...</script> (the application).
"""
import sys, re, json, base64, secrets, os, gzip
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

ITER = 200_000
b64 = lambda b: base64.b64encode(b).decode()
norm = lambda c: ''.join(c.split()).replace('-', '').upper()
MAIN = '<main id="app"></main>'
G0, G1 = '<!--ZT-GATE-START-->', '<!--ZT-GATE-END-->'
L0, L1 = '<!--ZT-LOADER-START-->', '<!--ZT-LOADER-END-->'
ID_LEN = 4
DST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'zeitouna', 'app', 'index.html')

# data regions of the application that are encrypted per level (prefix 'b.' = the starter units of that level)
REGIONS = [('ZDATA', 'ZFULL', 'window.ZT_TRK', ''), ('ZBASE', 'ZBASE', 'window.ZT_BASE', 'b.')]
def region_re(m, v): return re.compile(r'/\*' + m + r'\*/const ' + v + r'=(.*?);/\*' + m + r'-END\*/', re.S)
def region_place(m, v, w): return '/*' + m + '*/const ' + v + '=' + w + '||{};/*' + m + '-END*/'
KIDS = re.compile(r'kids|kidsL\d')

def zjson(o):
    return json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')

def tracks_for(scope, allt):
    base = lambda t: t[2:] if t.startswith('b.') else t
    if scope == 'all': return list(allt)
    if scope == 'kids': return [t for t in allt if KIDS.fullmatch(base(t))]
    if scope == 'adults': return [t for t in allt if not KIDS.fullmatch(base(t))]
    if scope.startswith('lv:'): return [t for t in allt if base(t) in scope[3:].split(',')]
    return list(allt)

def kdf(code, salt):
    return PBKDF2HMAC(hashes.SHA256(), 32, salt, ITER).derive(norm(code).encode())

GATE = '''<section class="wrap" id="gate" style="padding:56px 20px 64px;max-width:520px;text-align:center">
<h1 style="font-family:var(--display);margin:0 0 8px;font-size:2rem">زيتونة أكاديمي</h1>
<p style="margin:0 0 4px">للدخول إلى المنصة اكتب رمز الدخول الذي أرسلته إليك الأكاديمية بعد التسجيل وإتمام الدفع.</p>
<p class="note" style="direction:ltr;margin:0 0 20px">Zugangscode eingeben · Enter your access code</p>
<form id="gateForm" autocomplete="off" style="text-align:start">
<label for="gateCode" style="font-weight:600">رمز الدخول <span class="note" style="direction:ltr;display:inline">/ Code</span></label>
<input type="text" id="gateCode" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" dir="ltr" placeholder="XXXX-XXXX-XXXX" style="display:block;width:100%;margin:8px 0 12px;padding:14px;border:1.5px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:1.2rem;text-align:center;letter-spacing:.12em">
<label class="check" style="font-weight:500;margin:0 0 12px"><input type="checkbox" id="gateKeep" checked><span>ابقَ مسجّلًا على هذا الجهاز <span class="note" style="direction:ltr;display:inline">/ Angemeldet bleiben</span></span></label>
<div id="gateMsg" class="banner fail" style="display:none" role="alert"></div>
<button class="btn primary" type="submit" id="gateBtn" style="width:100%">فتح المنصة · Öffnen</button></form>
<p class="note" style="margin-top:18px">ليس لديك رمز؟ <a style="color:var(--royal);font-weight:700" href="/zeitouna/#register">سجّل في الأكاديمية</a> وسنرسل لك الرمز بعد الدفع.<br><span style="direction:ltr;display:inline-block">Noch kein Code? Melde dich an, wir senden ihn nach der Zahlung.</span></p>
<p class="note"><a style="color:var(--royal)" href="/zeitouna/">← الصفحة التعريفية</a></p></section>'''

LOADER = r'''<script>
(function(){'use strict';
var P=JSON.parse(document.getElementById('ztData').textContent);
var form=document.getElementById('gateForm'),inp=document.getElementById('gateCode'),msg=document.getElementById('gateMsg'),btn=document.getElementById('gateBtn'),keep=document.getElementById('gateKeep'),KEY='zt-access-code';
function u8(s){var d=atob(s),a=new Uint8Array(d.length);for(var i=0;i<d.length;i++)a[i]=d.charCodeAt(i);return a}
function norm(c){return c.replace(/\s+/g,'').replace(/-/g,'').toUpperCase()}
function show(t){msg.style.display='block';msg.textContent=t}
function fail(t){show(t);btn.disabled=false;btn.textContent='فتح المنصة · Öffnen';inp.focus()}
function clearSaved(){try{localStorage.removeItem(KEY);sessionStorage.removeItem(KEY)}catch(e){}}
window.ztLock=function(){clearSaved();location.href='/zeitouna/app/'};
function loadTracks(o){window.ZT_TRK={};window.ZT_BASE={};var ks=Object.keys(o.t||{});
  return Promise.all(ks.map(function(t){var e=(P.trk||{})[t];if(!e)return;
    return crypto.subtle.importKey('raw',u8(o.t[t]),'AES-GCM',false,['decrypt']).then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:u8(e.iv)},k,u8(e.ct))})
    .then(function(b){return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text()}).then(function(tx){if(t.indexOf('b.')===0)window.ZT_BASE[t.slice(2)]=JSON.parse(tx);else window.ZT_TRK[t]=JSON.parse(tx)})}))}
function tryWrap(raw,code,quiet){
  var w=P.wraps[code.slice(0,4)];
  function bad(){clearSaved();btn.disabled=false;btn.textContent='فتح المنصة · Öffnen';if(!quiet)fail('الرمز غير صحيح. تأكد منه أو تواصل مع الأكاديمية. / Code ungültig.')}
  if(!w){bad();return}
  crypto.subtle.deriveKey({name:'PBKDF2',salt:u8(w.salt),iterations:P.iter,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['decrypt'])
  .then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:u8(w.iv)},k,u8(w.ct))})
  .then(function(pt){
    var o=JSON.parse(new TextDecoder().decode(pt));
    if(o.x&&new Date().toISOString().slice(0,10)>o.x){clearSaved();btn.disabled=false;btn.textContent='فتح المنصة · Öffnen';show('انتهت صلاحية هذا الرمز. تواصل مع الأكاديمية للتجديد. / Code abgelaufen.');return}
    return crypto.subtle.importKey('raw',u8(o.k),'AES-GCM',false,['decrypt']).then(function(mk){
      return crypto.subtle.decrypt({name:'AES-GCM',iv:u8(P.iv)},mk,u8(P.ct))}).then(function(js){
      function run(txt){
        try{(keep.checked?localStorage:sessionStorage).setItem(KEY,code)}catch(e){}
        window.ZT_SCOPE=o.s||'all';window.ZT_ID=code.slice(0,4);window.ZT_EXP=o.x||'';
        var s=document.createElement('script');s.textContent=txt;document.body.appendChild(s)}
      if(!P.z){run(new TextDecoder().decode(js));return}
      if(typeof DecompressionStream==='undefined'){fail('هذا المتصفح قديم ولا يفتح المنصة. حدّث المتصفح. / Browser zu alt.');return}
      return new Response(new Blob([js]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(function(b){var txt=new TextDecoder().decode(b);return loadTracks(o).then(function(){run(txt)})})})
  }).catch(bad);
}
function open(code,quiet){
  if(!(window.crypto&&crypto.subtle&&window.TextEncoder)){fail('هذا المتصفح لا يدعم فتح المنصة. استعمل متصفحًا حديثًا واتصالًا آمنًا (https).');return}
  code=norm(code);btn.disabled=true;btn.textContent='جارٍ التحقق… · Prüfung…';msg.style.display='none';
  crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']).then(function(raw){tryWrap(raw,code,quiet)});
}
form.addEventListener('submit',function(e){e.preventDefault();if(!inp.value.trim()){inp.focus();return}open(inp.value,false)});
try{var saved=localStorage.getItem(KEY)||sessionStorage.getItem(KEY);if(saved)open(saved,true)}catch(e){}
})();
</script>'''

def parse_codes(path):
    out, ids = [], set()
    for line in open(path, encoding='utf-8'):
        body = line.split('#')[0].split()
        if not body: continue
        c = norm(body[0])
        if not re.fullmatch(r'[A-Z0-9]{16}', c): sys.exit('code must be 16 characters: ' + body[0])
        scope, exp = 'all', ''
        for t in body[1:]:
            if t.lower().startswith('exp='):
                exp = t[4:]
                if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', exp): sys.exit('bad date: ' + t)
            elif t.lower() in ('kids', 'adults', 'all'): scope = t.lower()
            elif re.fullmatch(r'lv:(pre|adults|adultsL[2-6]|kids|kidsL[1-5])(,(pre|adults|adultsL[2-6]|kids|kidsL[1-5]))*', t): scope = t  # one or more levels (track ids)
            else: sys.exit('bad token: ' + t)
        if c[:ID_LEN] in ids: sys.exit('duplicate id: ' + c[:ID_LEN])
        ids.add(c[:ID_LEN]); out.append((c, scope, exp))
    if not out: sys.exit('no codes')
    return out

def build(src, codes_file):
    s = open(src, encoding='utf-8').read()
    if MAIN not in s: sys.exit('main#app not found')
    i = s.rindex('<script>'); j = s.rindex('</script>')
    if j < i or not s[j+9:].strip().startswith('</body>'): sys.exit('expected the application script to be the last script')
    js = s[i+8:j]
    tracks = {}
    for m, v, w, pre in REGIONS:
        zm = region_re(m, v).search(js)
        d = json.loads(zm.group(1)) if zm else {}
        if zm and d:
            js = js[:zm.start()] + region_place(m, v, w) + js[zm.end():]
            for t, x in d.items(): tracks[pre + t] = x
    key, iv = secrets.token_bytes(32), secrets.token_bytes(12)
    data = {'v': 1, 'z': 1, 'iter': ITER, 'iv': b64(iv), 'ct': b64(AESGCM(key).encrypt(iv, gzip.compress(js.encode(), 9, mtime=0), None)), 'trk': {}, 'wraps': {}}
    tkeys = {}
    for t, d in tracks.items():
        tk, tiv = secrets.token_bytes(32), secrets.token_bytes(12)
        tkeys[t] = tk
        data['trk'][t] = {'iv': b64(tiv), 'ct': b64(AESGCM(tk).encrypt(tiv, gzip.compress(json.dumps(d, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0), None))}
    for c, scope, exp in parse_codes(codes_file):
        salt, wiv = secrets.token_bytes(16), secrets.token_bytes(12)
        payload = json.dumps({'k': b64(key), 's': scope, 'x': exp, 't': {t: b64(tkeys[t]) for t in tracks_for(scope, tkeys)}}).encode()
        data['wraps'][c[:ID_LEN]] = {'salt': b64(salt), 'iv': b64(wiv), 'ct': b64(AESGCM(kdf(c, salt)).encrypt(wiv, payload, None))}
    page = s[:i] + L0 + '<script id="ztData" type="application/json">' + json.dumps(data, separators=(',', ':')) + '</script>' + LOADER + L1 + s[j+9:]
    page = page.replace(MAIN, '<main id="app">' + G0 + GATE + G1 + '</main>')
    open(DST, 'w', encoding='utf-8').write(page)
    print('wrote', os.path.normpath(DST), len(page), 'bytes,', len(data['wraps']), 'codes')

def unlock(src, out, code):
    s = open(src, encoding='utf-8').read()
    P = json.loads(re.search(r'<script id="ztData" type="application/json">(.*?)</script>', s, re.S).group(1))
    w = P['wraps'].get(norm(code)[:ID_LEN])
    if not w: sys.exit('code not valid')
    try: o = json.loads(AESGCM(kdf(code, base64.b64decode(w['salt']))).decrypt(base64.b64decode(w['iv']), base64.b64decode(w['ct']), None))
    except Exception: sys.exit('code not valid')
    raw = AESGCM(base64.b64decode(o['k'])).decrypt(base64.b64decode(P['iv']), base64.b64decode(P['ct']), None)
    js = (gzip.decompress(raw) if P.get('z') else raw).decode()
    if P.get('trk'):
        for m, v, w, pre in REGIONS:
            got = {}
            for t, e in P['trk'].items():
                if t.startswith('b.') == (pre == 'b.') and t in o.get('t', {}):
                    got[t[len(pre):]] = json.loads(gzip.decompress(AESGCM(base64.b64decode(o['t'][t])).decrypt(base64.b64decode(e['iv']), base64.b64decode(e['ct']), None)))
            js = js.replace(region_place(m, v, w), '/*' + m + '*/const ' + v + '=' + zjson(got) + ';/*' + m + '-END*/')
    a, b = s.index(L0), s.index(L1) + len(L1)
    page = s[:a] + '<script>' + js + '</script>' + s[b:]
    ga, gb = page.index(G0), page.index(G1) + len(G1)
    open(out, 'w', encoding='utf-8').write(page[:ga] + page[gb:])
    print('unlocked ->', out)

def newcodes(n):
    al = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    seen = set()
    while len(seen) < n:
        c = ''.join(secrets.choice(al) for _ in range(16))
        if c[:ID_LEN] in seen: continue
        seen.add(c[:ID_LEN]); print('-'.join(c[i:i+4] for i in range(0, 16, 4)))

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['build'] and len(a) == 3: build(a[1], a[2])
    elif a[:1] == ['unlock'] and len(a) == 4: unlock(*a[1:])
    elif a[:1] == ['newcodes'] and len(a) == 2: newcodes(int(a[1]))
    else: print(__doc__)
