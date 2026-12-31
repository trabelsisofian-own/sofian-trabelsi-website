/* اللعب عن بعد: اتصال مباشر بين الهاتفين (WebRTC) بلا خادم.
   لا يُحفظ شيء عند أحد: تنتقل اختيارات اللعبة بين الجهازين فقط. */
{
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const SIGNAL=''; // رابط الخادم الوسيط بعد نشره (workers/yby-signal). فارغ = نسخ ولصق يدويًا.
const KEY='yby-p2p-docs', UID='yby-uid';
let uid=localStorage.getItem(UID); if(!uid){ uid=Math.random().toString(36).slice(2)+Date.now().toString(36); try{ localStorage.setItem(UID,uid) }catch{} }
let docs=new Map(); try{ for(const [k,v] of JSON.parse(localStorage.getItem(KEY)||'[]')) docs.set(k,v) }catch{}
let ch=null, pc=null, ready=null, resolveReady=null, listeners=[], tick=0, lost=false;
const persist=()=>{ try{ localStorage.setItem(KEY,JSON.stringify([...docs])) }catch{} };
const nextT=()=>Date.now()*1000+(++tick%1000);
const send=m=>{ if(ch&&ch.readyState==='open') ch.send(JSON.stringify(m)) };
const snapDoc=p=>{ const v=docs.get(p); return {exists:!!v,metadata:{fromCache:false},data:()=>v?structuredClone(v.d):undefined} };
const colDocs=(col,f,val)=>[...docs].filter(([p,v])=>p.startsWith(col+'/')&&(!f||v.d[f]===val)).map(([p,v])=>({id:p.slice(col.length+1),data:()=>structuredClone(v.d)}));
const notify=()=>{ for(const l of [...listeners]){ try{ l.fire() }catch{} } };
function apply(p,d,t){ const o=docs.get(p); if(o&&o.t>t) return false; docs.set(p,{d,t}); return true }
const db={
  doc(p){ return { set:async d=>{ const t=nextT(); apply(p,d,t); persist(); send({op:'set',p,d,t}); notify() },
    onSnapshot(cb,err){ const l={fire:()=>cb(snapDoc(p)),err}; listeners.push(l); setTimeout(()=>l.fire(),0); return ()=>{ listeners=listeners.filter(x=>x!==l) } } } },
  collection(c){ const q=(f,v)=>({ where:(f2,op,v2)=>q(f2,v2),
      onSnapshot(cb,err){ const l={fire:()=>cb({docs:colDocs(c,f,v),metadata:{fromCache:false}}),err}; listeners.push(l); setTimeout(()=>l.fire(),0); return ()=>{ listeners=listeners.filter(x=>x!==l) } } });
    return { doc:id=>db.doc(c+'/'+id), where:(f,op,v)=>q(f,v), ...q() } } };
function onMsg(e){ let m; try{ m=JSON.parse(e.data) }catch{ return }
  if(m.op==='set'){ if(apply(m.p,m.d,m.t)){ persist(); notify() } }
  else if(m.op==='sync'){ let ch2=false; for(const [p,v] of m.docs) if(apply(p,v.d,v.t)) ch2=true; if(ch2){ persist(); notify() } } }
function wire(c){ ch=c; c.onopen=()=>{ lost=false; send({op:'sync',docs:[...docs]}); notify(); resolveReady?.(db); closeOverlay() };
  c.onmessage=onMsg; c.onclose=()=>{ lost=true; for(const l of listeners) try{ l.err?.() }catch{}; ready=null };
  if(c.readyState==='open') c.onopen() }

/* ضغط رمز الاتصال ليكون قصيرًا */
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function pack(obj){ const s=new Blob([JSON.stringify(obj)]).stream().pipeThrough(new CompressionStream('deflate-raw')); return b64(new Uint8Array(await new Response(s).arrayBuffer())) }
async function unpack(code){ const s=new Blob([unb64(code.trim())]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return JSON.parse(await new Response(s).text()) }
const newPC=()=>new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}]});
const gathered=p=>new Promise(res=>{ if(p.iceGatheringState==='complete') return res(); const t=setTimeout(res,4500); p.addEventListener('icegatheringstatechange',()=>{ if(p.iceGatheringState==='complete'){ clearTimeout(t); res() } }) });
const link=code=>location.origin+location.pathname+'#j='+code;

const sig=async(path,body)=>{ const r=await fetch(SIGNAL+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}); let j={}; try{ j=await r.json() }catch{} return {st:r.status,...j} };

/* واجهة الاقتران */
let ov=null;
function closeOverlay(){ ov?.remove(); ov=null }
function overlay(html){ if(!ov){ ov=document.createElement('div'); ov.style.cssText='position:fixed;inset:0;z-index:50;background:rgba(20,19,74,.72);display:grid;place-items:center;padding:16px;overflow:auto'; document.body.appendChild(ov) }
  ov.innerHTML=`<div role="dialog" aria-modal="true" style="background:var(--bg);color:var(--ink);border-radius:20px;max-width:520px;width:100%;padding:22px;box-shadow:0 30px 80px rgba(0,0,0,.4)">${html}</div>`; return ov }
const box=(id,v)=>`<textarea id="${id}" readonly rows="3" style="width:100%;font:13px/1.4 monospace;direction:ltr;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--ink);padding:10px">${esc(v)}</textarea>`;
const copy=async t=>{ try{ await navigator.clipboard.writeText(t); return true }catch{ return false } };
const wa=t=>'https://wa.me/?text='+encodeURIComponent(t);
function bindCopy(id,text,btn){ $(btn).onclick=async()=>{ const ok=await copy(text); $(btn).textContent=ok?'تم النسخ ✓':'انسخ يدويًا من الصندوق'; if(!ok) $(id).select() } }

async function host(){
  overlay('<h2>جارٍ تجهيز الغرفة…</h2><p>لحظات.</p>');
  pc=newPC(); const c=pc.createDataChannel('yby'); wire(c);
  await pc.setLocalDescription(await pc.createOffer()); await gathered(pc);
  const code=await pack({t:'o',s:pc.localDescription.sdp}), url=link(code);
  if(SIGNAL){ try{ let room=null; for(let i=0;i<8&&!room;i++){ const c=String(1000+Math.floor(Math.random()*9000)); const r=await sig('/r/'+c,{offer:code}); if(r.st===200&&r.ok) room=c; else if(r.st!==409) throw 0 }
      if(room){ overlay(`<h2>رمز الغرفة</h2><p>اطلب من شريكك أن يفتح اللعبة ويضغط «لدي رمز الغرفة» ثم يكتب هذا الرمز:</p><p dir="ltr" style="font:800 56px/1.1 monospace;letter-spacing:.2em;text-align:center;color:var(--rose);margin:14px 0">${room}</p><p class="soft" id="msg">بانتظار شريكك… (الرمز صالح 10 دقائق)</p><button class="plain" id="cancel">إلغاء</button>`);
        $('#cancel').onclick=()=>{ stopPoll=true; pc.close(); closeOverlay(); resolveReady?.(null) }; let stopPoll=false;
        for(let i=0;i<400&&!stopPoll;i++){ await new Promise(r=>setTimeout(r,1500)); if(ch&&ch.readyState==='open') return; const r=await sig('/r/'+room+'/answer').catch(()=>({})); if(r.answer){ await pc.setRemoteDescription({type:'answer',sdp:(await unpack(r.answer)).s}); return } }
        return } }catch{} }
  overlay(`<h2>الخطوة ١: أرسل الرابط إلى شريكك</h2><p>يفتح شريكك الرابط على هاتفه، فيظهر له رمز قصير يرسله إليك.</p>
    ${box('lnk',url)}<div class="two" style="margin:10px 0"><button id="cp1">نسخ الرابط</button><a id="wa1" href="${wa('تعال نلعب «يدًا بيد» معًا من هاتفينا: '+url)}" target="_blank" rel="noopener"><button style="width:100%">إرسال بالواتساب</button></a></div>
    <h2 style="font-size:24px">الخطوة ٢: الصق رمز شريكك</h2><textarea id="ans" rows="3" placeholder="الصق هنا الرمز الذي أرسله لك" style="width:100%;font:13px/1.4 monospace;direction:ltr;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--ink);padding:10px"></textarea>
    <button class="go" id="join">اتصال</button><p id="msg" class="soft"></p><button class="plain" id="cancel">إلغاء</button>`);
  bindCopy('lnk',url,'#cp1');
  $('#cancel').onclick=()=>{ pc.close(); closeOverlay(); resolveReady?.(null) };
  $('#join').onclick=async()=>{ try{ const a=await unpack($('#ans').value); if(a.t!=='a') throw 0; $('#msg').textContent='جارٍ الاتصال…'; await pc.setRemoteDescription({type:'answer',sdp:a.s});
      setTimeout(()=>{ if(!ch||ch.readyState!=='open'){ const m=$('#msg'); if(m) m.textContent='لم يكتمل الاتصال. قد تكون الشبكتان تمنعان الاتصال المباشر، جرّبا الواي فاي نفسه، أو أعيدا المحاولة.' } },12000) }
    catch{ $('#msg').textContent='الرمز غير صحيح. انسخه كاملًا من رسالة شريكك.' } } }
async function guestRoom(room){
  overlay('<h2>جارٍ الانضمام…</h2><p>لحظات.</p>');
  const r=await sig('/r/'+room).catch(()=>({}));
  if(!r.offer){ overlay('<h2>الرمز غير صحيح أو انتهت صلاحيته</h2><p>اطلب من شريكك رمزًا جديدًا.</p><button class="go" id="x">إغلاق</button>'); $('#x').onclick=()=>{ closeOverlay(); resolveReady?.(null) }; return }
  return guest(r.offer,room) }
async function guest(offerCode,room){
  overlay('<h2>جارٍ الانضمام…</h2><p>لحظات.</p>');
  let o; try{ o=await unpack(offerCode); if(o.t!=='o') throw 0 }catch{ overlay('<h2>الرابط غير صحيح</h2><p>اطلب من شريكك رابطًا جديدًا.</p><button class="go" id="x">إغلاق</button>'); $('#x').onclick=()=>{ closeOverlay(); resolveReady?.(null) }; return }
  pc=newPC(); pc.ondatachannel=e=>wire(e.channel);
  await pc.setRemoteDescription({type:'offer',sdp:o.s}); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc);
  const code=await pack({t:'a',s:pc.localDescription.sdp});
  if(room){ const r=await sig('/r/'+room+'/answer',{answer:code}).catch(()=>({})); if(r.ok){ overlay('<h2>جارٍ الاتصال بشريكك…</h2><p>لحظات.</p><button class="plain" id="cancel">إلغاء</button>'); $('#cancel').onclick=()=>{ pc.close(); closeOverlay(); resolveReady?.(null) }; return } }
  overlay(`<h2>أرسل هذا الرمز إلى شريكك</h2><p>انسخه وأرسله له (واتساب مثلًا)، فيلصقه عنده ويبدأ الاتصال.</p>${box('ans',code)}
    <div class="two" style="margin:10px 0"><button id="cp2">نسخ الرمز</button><a href="${wa(code)}" target="_blank" rel="noopener"><button style="width:100%">إرسال بالواتساب</button></a></div>
    <p class="soft" id="msg">بانتظار اتصال شريكك…</p><button class="plain" id="cancel">إلغاء</button>`);
  bindCopy('ans',code,'#cp2'); $('#cancel').onclick=()=>{ pc.close(); closeOverlay(); resolveReady?.(null) } }

window.P2P={ uid, hasOffer:()=>/^#j=/.test(location.hash),
  async db(){ if(ch&&ch.readyState==='open') return db;
    if(!('RTCPeerConnection' in window)||!('CompressionStream' in window)) return null;
    if(!ready) ready=new Promise(r=>resolveReady=r);
    const m=location.hash.match(/^#j=(.+)$/); if(m){ history.replaceState(null,'',location.pathname); guest(m[1]) }
    else { overlay(`<h2>اللعب من هاتفين</h2><p>يتصل هاتفاكما ببعضهما مباشرة، ولا يُحفظ شيء على أي خادم.</p><button class="go" id="h">إنشاء غرفة وإرسال رابطها</button><p class="soft" style="margin-top:12px">إن وصلك رابط من شريكك، افتحه مباشرة.</p>${SIGNAL?'<label for="rc">لدي رمز الغرفة</label><input id="rc" inputmode="numeric" maxlength="4" placeholder="0000" dir="ltr" autocomplete="off"><button id="rj" style="width:100%;margin-top:8px">انضمام</button>':''}<button class="plain" id="c">إلغاء</button>`);
      $('#h').onclick=host; if(SIGNAL) $('#rj').onclick=()=>{ const c=($('#rc').value||'').trim(); if(/^\d{4}$/.test(c)) guestRoom(c); else $('#rc').focus() }; $('#c').onclick=()=>{ closeOverlay(); resolveReady?.(null) } }
    return ready } };
}
