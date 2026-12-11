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

CODES file: one per line:  CODE  [kids|adults|all]  [# student name]
  scope kids   = only the kids portal; adults = only the adults portal; all (default).
  The scope is enforced by the platform interface; it is a convenience, not a
  second lock: a student who holds any valid code can read the whole script.
To add a student add a line and rebuild; to revoke, delete the line, rebuild and
publish (anything already opened or downloaded stays readable).
SOURCE.html must contain  <main id="app"></main>  and end with one
final <script>...</script> (the application).
"""
import sys, re, json, base64, secrets, os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

ITER = 200_000
b64 = lambda b: base64.b64encode(b).decode()
norm = lambda c: ''.join(c.split()).replace('-', '').upper()
MAIN = '<main id="app"></main>'
G0, G1 = '<!--ZT-GATE-START-->', '<!--ZT-GATE-END-->'
L0, L1 = '<!--ZT-LOADER-START-->', '<!--ZT-LOADER-END-->'
DST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'zeitouna', 'app', 'index.html')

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
function tryWrap(i,raw,code,quiet){
  if(i>=P.wraps.length){clearSaved();if(quiet){btn.disabled=false;btn.textContent='فتح المنصة · Öffnen';return}fail('الرمز غير صحيح. تأكد منه أو تواصل مع الأكاديمية. / Code ungültig.');return}
  var w=P.wraps[i];
  crypto.subtle.deriveKey({name:'PBKDF2',salt:u8(w.salt),iterations:P.iter,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['decrypt'])
  .then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:u8(w.iv)},k,u8(w.ct))})
  .then(function(pt){
    var o=JSON.parse(new TextDecoder().decode(pt));
    return crypto.subtle.importKey('raw',u8(o.k),'AES-GCM',false,['decrypt']).then(function(mk){
      return crypto.subtle.decrypt({name:'AES-GCM',iv:u8(P.iv)},mk,u8(P.ct))}).then(function(js){
      try{(keep.checked?localStorage:sessionStorage).setItem(KEY,code)}catch(e){}
      window.ZT_SCOPE=o.s||'all';
      var s=document.createElement('script');s.textContent=new TextDecoder().decode(js);document.body.appendChild(s)})
  },function(){return 'no'}).then(function(r){if(r==='no')tryWrap(i+1,raw,code,quiet)},function(){tryWrap(i+1,raw,code,quiet)});
}
function open(code,quiet){
  if(!(window.crypto&&crypto.subtle&&window.TextEncoder)){fail('هذا المتصفح لا يدعم فتح المنصة. استعمل متصفحًا حديثًا واتصالًا آمنًا (https).');return}
  code=norm(code);btn.disabled=true;btn.textContent='جارٍ التحقق… · Prüfung…';msg.style.display='none';
  crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']).then(function(raw){tryWrap(0,raw,code,quiet)});
}
form.addEventListener('submit',function(e){e.preventDefault();if(!inp.value.trim()){inp.focus();return}open(inp.value,false)});
try{var saved=localStorage.getItem(KEY)||sessionStorage.getItem(KEY);if(saved)open(saved,true)}catch(e){}
})();
</script>'''

def parse_codes(path):
    out = []
    for line in open(path, encoding='utf-8'):
        body = line.split('#')[0].split()
        if not body: continue
        scope = body[1].lower() if len(body) > 1 else 'all'
        if scope not in ('kids', 'adults', 'all'): sys.exit('bad scope: ' + line.strip())
        out.append((body[0], scope))
    if not out: sys.exit('no codes')
    if len({norm(c) for c, _ in out}) != len(out): sys.exit('duplicate code')
    return out

def build(src, codes_file):
    s = open(src, encoding='utf-8').read()
    if MAIN not in s: sys.exit('main#app not found')
    i = s.rindex('<script>'); j = s.rindex('</script>')
    if j < i or not s[j+9:].strip().startswith('</body>'): sys.exit('expected the application script to be the last script')
    js = s[i+8:j]
    key, iv = secrets.token_bytes(32), secrets.token_bytes(12)
    data = {'v': 1, 'iter': ITER, 'iv': b64(iv), 'ct': b64(AESGCM(key).encrypt(iv, js.encode(), None)), 'wraps': []}
    for c, scope in parse_codes(codes_file):
        salt, wiv = secrets.token_bytes(16), secrets.token_bytes(12)
        payload = json.dumps({'k': b64(key), 's': scope}).encode()
        data['wraps'].append({'salt': b64(salt), 'iv': b64(wiv), 'ct': b64(AESGCM(kdf(c, salt)).encrypt(wiv, payload, None))})
    page = s[:i] + L0 + '<script id="ztData" type="application/json">' + json.dumps(data, separators=(',', ':')) + '</script>' + LOADER + L1 + s[j+9:]
    page = page.replace(MAIN, '<main id="app">' + G0 + GATE + G1 + '</main>')
    open(DST, 'w', encoding='utf-8').write(page)
    print('wrote', os.path.normpath(DST), len(page), 'bytes,', len(data['wraps']), 'codes')

def unlock(src, out, code):
    s = open(src, encoding='utf-8').read()
    P = json.loads(re.search(r'<script id="ztData" type="application/json">(.*?)</script>', s, re.S).group(1))
    for w in P['wraps']:
        try:
            o = json.loads(AESGCM(kdf(code, base64.b64decode(w['salt']))).decrypt(base64.b64decode(w['iv']), base64.b64decode(w['ct']), None))
            break
        except Exception: continue
    else: sys.exit('code not valid')
    js = AESGCM(base64.b64decode(o['k'])).decrypt(base64.b64decode(P['iv']), base64.b64decode(P['ct']), None).decode()
    a, b = s.index(L0), s.index(L1) + len(L1)
    page = s[:a] + '<script>' + js + '</script>' + s[b:]
    ga, gb = page.index(G0), page.index(G1) + len(G1)
    open(out, 'w', encoding='utf-8').write(page[:ga] + page[gb:])
    print('unlocked ->', out)

def newcodes(n):
    al = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    for _ in range(n): print('-'.join(''.join(secrets.choice(al) for _ in range(4)) for _ in range(3)))

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['build'] and len(a) == 3: build(a[1], a[2])
    elif a[:1] == ['unlock'] and len(a) == 4: unlock(*a[1:])
    elif a[:1] == ['newcodes'] and len(a) == 2: newcodes(int(a[1]))
    else: print(__doc__)
