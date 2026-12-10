#!/usr/bin/env python3
"""Lock a whole static page behind an access code (AES-GCM, key from PBKDF2).

The site has no server, so "locking" means the page's application script is
stored encrypted and only decrypted in the visitor's browser after the code is
typed. Anything left in the page shell (CSS, header, title, gate text) stays
public; everything in the encrypted script (all texts, logic) does not.

Usage (the code is NEVER stored in the repository; pass it on the command line):
  python3 tools/lock_page.py lock   PLAIN.html  OUT.html  CODE
  python3 tools/lock_page.py unlock LOCKED.html OUT.html  CODE   # back to editable source

PLAIN.html must contain  <main class="wrap" id="app"></main>  and end with one
final  <script>...</script>  (the application). Codes are case-insensitive and
trimmed. A copy of the plain page already published earlier stays readable in
git history and in anyone's cache: locking protects from now on only.
"""
import sys, re, json, base64, secrets
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

ITER = 400_000
b64 = lambda b: base64.b64encode(b).decode()
norm = lambda c: c.strip().lower()
MAIN = '<main class="wrap" id="app"></main>'
G0, G1 = '<!--LOCK-GATE-START-->', '<!--LOCK-GATE-END-->'
L0, L1 = '<!--LOCK-LOADER-START-->', '<!--LOCK-LOADER-END-->'

def key_for(code, salt):
    return PBKDF2HMAC(hashes.SHA256(), 32, salt, ITER).derive(norm(code).encode())

GATE = '''<section class="card hero" id="gate"><span class="pill">برمز الدخول</span><h1>خطة الأسرة الناجحة</h1>
<p>هذه المنصة مخصّصة لمشتركي مودة وعملائها. اكتب رمز الدخول لفتحها.</p>
<form id="gateForm" autocomplete="off" style="max-width:340px;margin:0 auto;text-align:right">
<div class="field"><label for="gateCode">رمز الدخول</label><input type="password" id="gateCode" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" dir="ltr" style="text-align:center"></div>
<div id="gateMsg" class="warn" style="display:none" role="alert"></div>
<div class="row" style="justify-content:center"><button class="btn" type="submit" id="gateBtn">فتح المنصة</button></div></form>
<p class="note" style="margin-top:16px">ليس لديك رمز؟ <a style="color:var(--accent);font-weight:700" href="/#mawadda-book">احجز استشارتك الأولى مجانًا</a> أو <a style="color:var(--accent);font-weight:700" href="/family-plan-course/">تعرّف على دورة التخطيط الاستراتيجي للأسرة</a>.</p></section>'''

LOADER = r'''<script>
(function(){'use strict';
var P=JSON.parse(document.getElementById('lockData').textContent);
var form=document.getElementById('gateForm'),inp=document.getElementById('gateCode'),msg=document.getElementById('gateMsg'),btn=document.getElementById('gateBtn');
var theme=document.getElementById('themeBtn');
function tg(){var r=document.documentElement,d=r.getAttribute('data-theme');var dark=d?d==='dark':window.matchMedia('(prefers-color-scheme:dark)').matches;r.setAttribute('data-theme',dark?'light':'dark')}
if(theme)theme.addEventListener('click',tg);
function u8(s){var d=atob(s),a=new Uint8Array(d.length);for(var i=0;i<d.length;i++)a[i]=d.charCodeAt(i);return a}
function fail(t){msg.style.display='block';msg.textContent=t;btn.disabled=false;inp.value='';inp.focus()}
function open(code,quiet){
  if(!(window.crypto&&crypto.subtle&&window.TextEncoder)){fail('هذا المتصفح لا يدعم فتح المنصة. استعمل متصفحًا حديثًا واتصالًا آمنًا (https).');return}
  btn.disabled=true;msg.style.display='none';
  crypto.subtle.importKey('raw',new TextEncoder().encode(code.trim().toLowerCase()),'PBKDF2',false,['deriveKey']).then(function(m){
    return crypto.subtle.deriveKey({name:'PBKDF2',salt:u8(P.salt),iterations:P.iter,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['decrypt'])
  }).then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:u8(P.iv)},k,u8(P.ct))}).then(function(pt){
    var js=JSON.parse(new TextDecoder().decode(pt)).js;
    try{sessionStorage.setItem('mw_gate_fp',code.trim().toLowerCase())}catch(e){}
    if(theme)theme.removeEventListener('click',tg);
    var s=document.createElement('script');s.textContent=js;document.body.appendChild(s);
  }).catch(function(){
    try{sessionStorage.removeItem('mw_gate_fp')}catch(e){}
    if(quiet){btn.disabled=false;return}
    fail('الرمز غير صحيح.')
  });
}
form.addEventListener('submit',function(e){e.preventDefault();if(!inp.value.trim()){inp.focus();return}open(inp.value,false)});
try{var saved=sessionStorage.getItem('mw_gate_fp');if(saved)open(saved,true)}catch(e){}
})();
</script>'''

def lock(src, out, code):
    s = open(src, encoding='utf-8').read()
    if MAIN not in s: sys.exit('main#app not found')
    i = s.rindex('<script>'); j = s.rindex('</script>')
    if j < i or not s[j+9:].strip().startswith('</body>'):
        sys.exit('expected the application script to be the last script')
    js = s[i+8:j]
    salt, iv = secrets.token_bytes(16), secrets.token_bytes(12)
    ct = AESGCM(key_for(code, salt)).encrypt(iv, json.dumps({'js': js}, ensure_ascii=False).encode(), None)
    data = json.dumps({'v': 1, 'iter': ITER, 'salt': b64(salt), 'iv': b64(iv), 'ct': b64(ct)})
    page = s[:i] + L0 + '<script id="lockData" type="application/json">' + data + '</script>' + LOADER + L1 + s[j+9:]
    page = page.replace(MAIN, '<main class="wrap" id="app">' + G0 + GATE + G1 + '</main>')
    open(out, 'w', encoding='utf-8').write(page)
    print('locked ->', out, len(page), 'bytes')

def unlock(src, out, code):
    s = open(src, encoding='utf-8').read()
    m = re.search(r'<script id="lockData" type="application/json">(.*?)</script>', s, re.S)
    if not m: sys.exit('lock data not found')
    P = json.loads(m.group(1))
    pt = AESGCM(key_for(code, base64.b64decode(P['salt']))).decrypt(base64.b64decode(P['iv']), base64.b64decode(P['ct']), None)
    js = json.loads(pt.decode())['js']
    a, b = s.index(L0), s.index(L1) + len(L1)
    page = s[:a] + '<script>' + js + '</script>' + s[b:]
    ga, gb = page.index(G0), page.index(G1) + len(G1)
    page = page[:ga] + page[gb:]
    open(out, 'w', encoding='utf-8').write(page)
    print('unlocked ->', out, len(page), 'bytes')

if __name__ == '__main__':
    if len(sys.argv) != 5 or sys.argv[1] not in ('lock', 'unlock'):
        sys.exit(__doc__)
    {'lock': lock, 'unlock': unlock}[sys.argv[1]](*sys.argv[2:])
