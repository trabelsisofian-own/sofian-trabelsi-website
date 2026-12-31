/* اللعب عن بعد عبر خادم الغرف (workers/yby-signal). إن لم يكن الخادم متاحًا تبقى طريقة p2p.js كما هي. */
{
const BASE=(['localhost','127.0.0.1'].includes(location.hostname)&&localStorage.getItem('yby-relay-dev'))||'https://yby-signal.mawadda-sofian.workers.dev';
const KEY='yby-room', old=window.P2P, hashCode=()=>location.hash.match(/^#r=(\d{4})$/)?.[1];
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let R=null; try{ R=JSON.parse(localStorage.getItem(KEY)) }catch{} // {room, code, joined, docs}
let docs=new Map(R?.docs||[]), ws=null, listeners=[], tick=0, up=null, tries=0, timer=0, beat=0, active=false, resolve=null, ov=null, waiting=false;
const save=()=>{ try{ if(R) localStorage.setItem(KEY,JSON.stringify({...R,docs:[...docs]})); else localStorage.removeItem(KEY) }catch{} };
const notify=()=>{ for(const l of [...listeners]) try{ l.fire() }catch(e){ console.error(e) } };
const apply=(p,d,t)=>{ const o=docs.get(p); if(o&&o.t>=t) return false; docs.set(p,{d,t}); return true };
const send=m=>{ if(ws?.readyState===1) ws.send(JSON.stringify(m)) };
const api=async(path,body)=>{ try{ const r=await fetch(BASE+path,{method:'POST',body:JSON.stringify(body||{})}); return {st:r.status,...await r.json().catch(()=>({}))} }catch{ return {st:0} } };
async function alive(){ if(up) return true; const c=new AbortController(), t=setTimeout(()=>c.abort(),5000); try{ const r=await fetch(BASE+'/health',{signal:c.signal}); up=r.ok&&(await r.json()).v===2 }catch{ up=false } clearTimeout(t); return up }

const db={
  doc:p=>({ set:async d=>{ const t=Math.max(Date.now()*1000+(++tick%1000),(docs.get(p)?.t||0)+1); apply(p,d,t); save(); send({op:'set',p,d,t}); notify() },
    onSnapshot(cb,err){ return sub(()=>{ const v=docs.get(p); cb({exists:!!v,metadata:{fromCache:false},data:()=>v?structuredClone(v.d):undefined}) },err) } }),
  collection:c=>{ const q=(f,v)=>({ where:(f2,op,v2)=>q(f2,v2), onSnapshot:(cb,err)=>sub(()=>cb({metadata:{fromCache:false},docs:[...docs].filter(([p,x])=>p.startsWith(c+'/')&&(!f||x.d[f]===v)).map(([p,x])=>({id:p.slice(c.length+1),data:()=>structuredClone(x.d)}))}),err) });
    return { doc:id=>db.doc(c+'/'+id), ...q() } } };
function sub(fire,err){ const l={fire,err}; listeners.push(l); setTimeout(()=>{ if(listeners.includes(l)) fire() },0); return ()=>{ listeners=listeners.filter(x=>x!==l) } }

/* الاتصال: يعود تلقائيًا بعد قفل الهاتف أو ضعف الشبكة */
const bar=t=>{ let e=$('#relaybar'); if(!t){ e?.remove(); return } if(!e){ e=document.createElement('div'); e.id='relaybar'; e.setAttribute('role','status'); e.style.cssText='position:fixed;top:0;inset-inline:0;z-index:40;background:var(--sun);color:#14134A;font-weight:700;text-align:center;padding:8px 14px'; document.body.appendChild(e) } e.textContent=t };
function open(){ clearTimeout(timer); clearInterval(beat); if(!active||!R) return; const w=ws=new WebSocket(BASE.replace(/^http/,'ws')+'/ws/'+R.room); let heard=Date.now();
  w.onmessage=e=>{ if(w!==ws) return; heard=Date.now(); if(e.data==='pong') return; let m; try{ m=JSON.parse(e.data) }catch{ return }
    if(m.op==='sync'){ let ch=false; for(const [p,v] of m.docs) if(apply(p,v.d,v.t)) ch=true;
      if('joined' in m){ tries=0; bar(''); R.joined=m.joined; R.code=m.code; const have=new Map(m.docs), mine=[...docs].filter(([p,v])=>!(have.get(p)?.t>=v.t)); if(mine.length) send({op:'sync',docs:mine}); state() }
      save(); if(ch) notify() }
    else if(m.op==='joined'){ R.joined=true; R.code=null; save(); state() } };
  w.onclose=e=>{ if(w!==ws||!active) return; clearInterval(beat);
    if(e.code===4404){ active=false; bar(''); R.gone=true; save(); if(resolve) menu(); else for(const l of [...listeners]) try{ l.err?.() }catch{} return }
    if(++tries>1) bar('انقطع الاتصال، نعيد المحاولة… اختياراتك محفوظة.'); timer=setTimeout(open,Math.min(8000,500*2**tries)) };
  beat=setInterval(()=>{ if(Date.now()-heard>45000) again(); else if(w.readyState===1) w.send('ping') },20000) }
const again=()=>{ const w=ws; ws=null; try{ w?.close() }catch{} open() };
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'&&active){ tries=0; again() } });
addEventListener('online',()=>{ if(active){ tries=0; again() } });

/* الواجهة */
const close=()=>{ ov?.remove(); ov=null; waiting=false };
function overlay(h){ if(!ov){ ov=document.createElement('div'); ov.style.cssText='position:fixed;inset:0;z-index:50;background:rgba(20,19,74,.72);display:grid;place-items:center;padding:16px;overflow:auto'; document.body.appendChild(ov) }
  ov.innerHTML=`<div role="dialog" aria-modal="true" style="background:var(--bg);color:var(--ink);border-radius:20px;max-width:520px;width:100%;padding:22px">${h}</div>` }
const done=v=>{ close(); const r=resolve; resolve=null; r?.(v) };
const cancel=()=>{ active=false; clearTimeout(timer); clearInterval(beat); ws?.close(); bar(''); done(null) };
const on=(id,f)=>{ const e=$('#'+id); if(e) e.onclick=f };
const start=()=>{ active=true; tries=0; again() };
function state(){ if(!resolve) return; if(R.joined) return done(db); showCode() }
function showCode(){ waiting=true; const c=R.code;
  if(!c){ overlay('<h2>انتهت صلاحية الرمز</h2><p>لم ينضم شريكك خلال 30 دقيقة.</p><button class="go" id="rn">رمز جديد</button><button class="plain" id="rx">إلغاء</button>'); on('rx',cancel); on('rn',async()=>{ const r=await api('/room/'+R.room+'/code'); if(r.ok){ R.code=r.code; save(); showCode() } else if(r.r==='gone'){ R.gone=true; menu() } else again() }); return }
  const url=location.origin+location.pathname+'#r='+c;
  overlay(`<h2>رمز الغرفة</h2><p dir="ltr" style="font:800 60px/1.1 'IBM Plex Sans Arabic',sans-serif;letter-spacing:.18em;text-align:center;color:var(--rose);margin:14px 0">${esc(c)}</p><p>أرسله إلى شريكك. يفتح الرابط، أو يفتح اللعبة ويكتب الرمز.</p><a href="https://wa.me/?text=${encodeURIComponent(`تعال نلعب «يدًا بيد» معًا. رمز الغرفة: ${c}\n${url}`)}" target="_blank" rel="noopener" class="golink">إرسال بالواتساب</a><p class="soft" style="margin-top:12px" role="status">بانتظار شريكك… يمكنك الخروج إلى الواتساب والعودة، فالغرفة تبقى مفتوحة.</p><button class="plain" id="rx">إلغاء</button>`); on('rx',cancel) }
async function create(keep){ overlay('<h2>نفتح الغرفة…</h2>'); const r=await api('/new'); if(!r.ok) return fail(r.st===429?'محاولات كثيرة. انتظر بضع دقائق ثم أعد المحاولة.':'تعذر فتح الغرفة. تأكد من الاتصال ثم أعد المحاولة.');
  if(!keep){ docs=new Map(); apply('game/current',{run:Date.now().toString(36)+Math.random().toString(36).slice(2,6)},Date.now()*1000) }
  R={room:r.room,code:r.code,joined:false}; save(); showCode(); start() }
async function join(code){ if(R&&!R.gone&&(R.code===code||R.from===code)){ overlay('<h2>نعود إلى الغرفة…</h2>'); return start() }
  overlay('<h2>جارٍ الانضمام…</h2>'); const r=await api('/join',{code});
  if(!r.ok) return fail(r.st===404?'الرمز غير صحيح، أو انتهت صلاحيته، أو استُعمل من قبل. اطلب من شريكك رمزًا جديدًا.':r.st===429?'محاولات كثيرة. انتظر بضع دقائق ثم أعد المحاولة.':'تعذر الاتصال. تأكد من الإنترنت ثم أعد المحاولة.');
  docs=new Map(); R={room:r.room,code:null,joined:true,from:code}; save(); start() }
const fail=t=>{ overlay(`<h2>لم ينجح ذلك</h2><p>${t}</p><button class="go" id="rb">رجوع</button>`); on('rb',menu) };
function menu(){ const cont=R&&!R.gone, game=R?.gone&&docs.size>1;
  overlay(`<h2>اللعب من هاتفين</h2>${cont?`<button class="go" id="rc0">${R.joined?'متابعة لعبتنا':'العودة إلى غرفتي'}</button>`:''}${game?'<p>انتهت الغرفة السابقة بعد 24 ساعة، لكن لعبتكما محفوظة على هاتفك.</p><button class="go" id="rk">غرفة جديدة تكمل اللعبة نفسها</button>':''}
  <button class="${cont||game?'':'go'}" id="rh" style="width:100%;margin-top:10px">${cont||game?'غرفة ولعبة جديدتان':'فتح غرفة جديدة'}</button>
  <label for="rc">لدي رمز من شريكي</label><input id="rc" inputmode="numeric" maxlength="4" placeholder="0000" dir="ltr" autocomplete="off" style="text-align:center;font-size:24px;letter-spacing:.2em"><button id="rj" style="width:100%;margin-top:8px">انضمام</button>
  <p class="soft" style="margin-top:14px">تمر الأسماء والاختيارات والرسائل القصيرة عبر خادم الغرفة، وتُحذف منه بعد 24 ساعة من فتحها. <a href="/datenschutz.html#spiel-raum">الخصوصية</a></p><button class="plain" id="rx">إلغاء</button>`);
  on('rx',cancel); on('rh',()=>create(false)); on('rk',()=>create(true)); on('rc0',()=>{ overlay('<h2>جارٍ الاتصال…</h2><button class="plain" id="rx">إلغاء</button>'); on('rx',cancel); start() });
  on('rj',()=>{ const c=$('#rc').value.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim(); if(/^\d{4}$/.test(c)) join(c); else $('#rc').focus() }) }

window.P2P={ uid:old.uid, hasOffer:()=>!!hashCode()||old.hasOffer(),
  leave(){ if(!up) return; active=false; clearTimeout(timer); clearInterval(beat); ws?.close(); bar(''); listeners=[] },
  async db(){ if(old.hasOffer()) return old.db();
    const code=hashCode(); if(!await alive()){ if(code) history.replaceState(null,'',location.pathname); return old.db() }
    if(active&&R?.joined&&!resolve) return db;
    listeners=[]; const p=new Promise(r=>resolve=r);
    if(code){ history.replaceState(null,'',location.pathname); join(code) } else menu();
    return p } };
}
