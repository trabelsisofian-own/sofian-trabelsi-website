{
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const num=(v,sign)=>`<bdi dir="ltr">${sign&&v>0?'+':v<0?'−':''}${Math.abs(v).toLocaleString('en')}</bdi>`;
const IC={m:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#E8C964"/><circle cx="12" cy="12" r="6" fill="none" stroke="#a86a00" stroke-width="2"/></svg>',e:'<svg viewBox="0 0 24 24"><path d="M14 1L4 14h7l-2 9 11-14h-7z" fill="#35b0b5"/></svg>',l:'<svg viewBox="0 0 24 24"><path d="M12 21C-6 9 6-2 12 6c6-8 18 3 0 15z" fill="#C9A227"/></svg>'};
const FX={m:'المال',e:'الطاقة',l:'المودة'};
let G=null;            // {mode:'local'|'net', run, names, hijab, seat, moves}
let ui={scr:'home',n0:'',n1:'',hijab:true,name:''}, draft={}, seen=0, view=0, cover=false, lone=false, busy=false, net=null, S=null, lastHtml='';
const nm=i=>esc(G.names[i]||['الزوج','الزوجة'][i]);
const toast=t=>{ const e=$('toast'); e.textContent=t; e.style.display='block'; clearTimeout(toast.t); toast.t=setTimeout(()=>e.style.display='none',5000) };
const newRun=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const paint=h=>{ if(h===lastHtml) return; lastHtml=h; $('main').innerHTML=h; for(const e of $('main').querySelectorAll('input')) e.value=(e.id==='note'?draft.note:ui[e.id])||'' };
const top=()=>{ $('main').scrollTop=0; const r=$('main').getBoundingClientRect(); if(r.top<0) scrollTo(0,0) };

/* الحفظ */
const me=()=>G.mode==='local'?view:G.seat;
const saveLocal=()=>ls.set('yby-local',{run:G.run,names:G.names,hijab:G.hijab,moves:G.moves});
const seenKey=()=>'yby-seen-'+G.run+(G.mode==='net'?'-'+G.seat:'');
async function submit(m){
  if(busy) return; const k=S.pending.key+'-'+me();
  if(draft.note?.trim()) m.note=draft.note.trim().slice(0,80);
  if(G.mode==='net'){ busy=true; render();
    try{ await net.db.collection('moves').doc(G.run+'.'+k).set({run:G.run,k,...m}) }catch(e){ busy=false; toast('لم يُحفظ الاختيار. تأكد من الاتصال ومن أن لديك صلاحية التعديل، ثم أعد المحاولة.'); render(); return } busy=false }
  G.moves={...G.moves,[k]:m}; draft={}; lone=false;
  if(G.mode==='local'){ saveLocal(); const n=S.results.length; S=simulate(G.run,G.moves); if(S.results.length===n){ view=1-view; cover=true } }
  render(); top() }
function openLocal(d){ G={mode:'local',seat:null,...d}; seen=ls.get(seenKey())??0; draft={}; S=simulate(G.run,G.moves); startTurn(); render(); top() }
function startTurn(){ if(G.mode!=='local'||!S.pending) return; const h=S.pending.has; view=h[0]?1:h[1]?0:(S.results.length%2); cover=true }

/* هاتفان */
async function connect(){
  ui.scr='net'; if(net?.db){ render(); return }
  net={state:'load'}; render(); const t=setTimeout(()=>{ if(net.state==='load'){ net.state='slow'; render() } },10000);
  const db=await window.P2P.db().catch(()=>null), user=db&&{id:async()=>window.P2P.uid};
  if(!db){ clearTimeout(t); net={state:'none'}; render(); return }
  net.db=db; net.uid=(await user?.id?.())||null;
  const err=()=>{ clearTimeout(t); net.state='err'; if(G?.mode==='net'){ chEnd(); G=S=null; draft={} } render() };
  db.doc('game/current').onSnapshot(s=>{ if(!s.exists&&s.metadata.fromCache) return; clearTimeout(t); net.state='ok'; const run=s.exists?s.data().run:null; if(run!==net.run){ net.run=run; follow(run,err) } render() },err) }
function follow(run,err){
  net.off?.forEach(f=>f()); net.off=[]; net.seats={}; net.moves={}; if(G?.mode==='net'){ G=null; S=null; draft={} }
  if(!run) return;
  net.off.push(net.db.collection('seats').where('run','==',run).onSnapshot(q=>{ net.seats={}; q.docs.forEach(d=>{ const v=d.data(); if(v.seat===0||v.seat===1) net.seats[v.seat]=v }); if(G?.mode==='net') names(); else { const s=ls.get('yby-seat-'+run); if((s===0||s===1)&&net.seats[s]&&ui.scr==='net') sit(s) } render() },err));
  net.off.push(net.db.collection('moves').where('run','==',run).onSnapshot(q=>{ net.moves={}; q.docs.forEach(d=>{ const v=d.data(); net.moves[v.k]=clean(v) }); net.got=!q.metadata.fromCache||net.got;
    if(G?.mode==='net'){ G.moves=net.moves; const pk=S.pending?.key; S=simulate(G.run,G.moves); if(S.pending?.key!==pk){ draft={}; lone=false } } render() },err)) }
const clean=v=>({alone:v.alone===true,pick:Array.isArray(v.pick)?v.pick.filter(n=>n>=0&&n<6):(+v.pick||0),note:typeof v.note==='string'?v.note.slice(0,80):''});
const names=()=>{ G.names=[0,1].map(i=>net.seats[i]?.name||''); G.hijab=net.seats[1]?.hijab!==false };
function sit(s){ G={mode:'net',run:net.run,seat:s,moves:net.moves}; names(); S=simulate(G.run,G.moves); seen=ls.get(seenKey())??(S.results.length>1?S.results.length:0); ls.set('yby-seat-'+net.run,s); draft={} }
async function claim(s){
  if(busy) return; const old=net.seats[s];
  if(!old){ const name=(ui.name||'').trim().slice(0,16); if(!name){ toast('اكتب اسمك أولًا.'); return }
    busy=true; try{ await net.db.collection('seats').doc(net.run+'.'+s).set({run:net.run,seat:s,name,uid:net.uid,hijab:ui.hijab}); net.seats[s]={name,hijab:ui.hijab,uid:net.uid} }
    catch{ busy=false; toast('تعذر الانضمام. اطلب من شريكك منحك صلاحية التعديل من زر المشاركة.'); return } busy=false }
  sit(s); render(); top() }
async function netNew(){ if(busy) return; busy=true; const run=newRun();
  try{ await net.db.doc('game/current').set({run}) }catch{ toast('تعذر بدء لعبة جديدة. تحتاج إلى صلاحية التعديل.') } busy=false; render() }

/* الشاشات */
const fxList=fx=>`<span class="fx">${['m','e','l'].filter(k=>fx[k]).map(k=>`<i>${FX[k]} ${num(fx[k],1)}</i>`).join('')||'<i>بلا تكلفة</i>'}</span>`;
const hijabPick=()=>`<label>مظهر الزوجة في الرسم</label><div class="two"><button data-a="hij:1" aria-pressed="${ui.hijab}" class="opt">بحجاب</button><button data-a="hij:0" aria-pressed="${!ui.hijab}" class="opt">بدون حجاب</button></div>`;
function home(){ const l=ls.get('yby-local');
  return `<h1>يدًا بيد</h1><p>ابنيا بيتكما وحياتكما معًا. كل عمل يحتاج إلى الاثنين، وما يفعله طرف وحده لا يكتمل.</p>
  ${l?'<button class="go" data-a="resume">متابعة لعبتنا على هذا الجهاز</button>':''}
  <button class="${l?'':'go'}" data-a="net" style="width:100%;margin-top:10px">العبا من هاتفين مختلفين</button>
  <button data-a="scr:local" style="width:100%;margin-top:10px">${l?'لعبة جديدة':'لنبدأ اللعب'}</button>
  <h3>كيف تلعبان؟</h3><ul><li><b>اختارا سرًا</b>، ثم تُكشف الإجابتان. إن اختلفتما، تحدثا وحاولا ثانية.</li><li><b>تبادلا ما تعرفان.</b> كل طرف يرى نصف المعلومات فقط.</li><li><b>تقاسما التعب.</b> ما يرهق أحدكما قد يكون سهلًا على الآخر.</li><li><b>تحركا معًا.</b> بعد كل مشروع تحدٍّ حركي قصير: طرف يتحرك والآخر يعدّ.</li></ul><p class="soft" style="margin-top:28px">واتساب: <a href="https://wa.me/4917682010828"><bdi dir="ltr">+49 176 82010828</bdi></a> · <a href="https://www.sofian-trabelsi.de/"><bdi dir="ltr">www.sofian-trabelsi.de</bdi></a><br><a href="/">موقع سفيان الطرابلسي</a> · <a href="/impressum.html">Impressum</a> · <a href="/datenschutz.html">Datenschutz</a></p>` }
function localSetup(){ return `<h2>من سيلعب؟</h2><label for="n0">اسم الزوج</label><input id="n0" maxlength="16" autocomplete="off"><label for="n1">اسم الزوجة</label><input id="n1" maxlength="16" autocomplete="off">${hijabPick()}<button class="go" data-a="startLocal">لنبدأ</button><button class="plain" data-a="scr:home">رجوع</button>` }
function netScr(){ const s=net?.state, back='<button class="plain" data-a="scr:home">رجوع</button>';
  if(s==='none') return `<h2>لم يتم الاتصال</h2><p>أُلغي الاتصال أو أن المتصفح لا يدعم الاتصال المباشر. جرّبا مرة ثانية من متصفح حديث، أو العبا على جهاز واحد.</p><button class="go" data-a="reconnect">إعادة المحاولة</button><button class="go" data-a="scr:local">اللعب على جهاز واحد</button>${back}`;
  if(s==='err') return `<h2>انقطع الاتصال بشريكك</h2><p>اتصال جديد يكمل لعبتكما من حيث توقفتما، فاللعبة محفوظة على هاتفيكما.</p><button class="go" data-a="reconnect">اتصال جديد</button>${back}`;
  if(s!=='ok') return `<h2>جارٍ الاتصال…</h2><p>${s==='slow'?'الاتصال أبطأ من المعتاد. ما زلنا نحاول.':'نبحث عن لعبتكما.'}</p>${back}`;
  if(!net.run) return `<h2>لا توجد لعبة بعد</h2><p>ابدأ اللعبة، ثم ليفتح شريكك الصفحة نفسها على هاتفه.</p><button class="go" data-a="netNew">بدء لعبة جديدة</button>${back}`;
  const free=[0,1].filter(i=>!net.seats[i]);
  return `<h2>من أنت؟</h2>${free.length?`<label for="name">اسمك</label><input id="name" maxlength="16" autocomplete="off">${free.includes(1)?hijabPick():''}<h3>اختر مكانك</h3>`:'<p>اختر مكانك لتكمل اللعبة.</p>'}
  <div class="two">${[0,1].map(i=>{ const t=net.seats[i], other=t&&t.uid&&net.uid&&t.uid!==net.uid; return `<button data-a="claim:${i}" ${other?'disabled':''}>${['الزوج','الزوجة'][i]}${t?`<br><small>${esc(t.name)}${other?' (مشغول)':''}</small>`:''}</button>` }).join('')}</div>${window.P2P.leave?'<button class="plain" data-a="leaveRoom">غرفة أخرى</button>':''}${back}` }
const stageOf=q=>q.type==='event'?'حدث مفاجئ':q.p.stage;
function task(q,ro){ const i=me(), p=q.p; let h='';
  if(q.ph==='vote') h=`<h3>${esc(p.ask||'ماذا نفعل؟')}</h3><div class="opts">${p.opts.map((o,k)=>`<button class="opt" data-a="pick:${k}" aria-pressed="${draft.pick===k}" ${ro?'disabled':''}><span><b>${o.t}</b><small>${o.d}</small></span>${fxList(o.fx)}</button>`).join('')}</div>`;
  else if(p.kind==='split'){ const c=q.pz.sees[i], d=[p.a,p.b][c]; h=`<div class="know"><b>أنت ترى: ${d.label}</b><br>${d.rule}. الشرط الآخر عند ${nm(1-i)}، فتحدثا.</div><h3>${p.task}</h3><div class="opts">${q.pz.items.map((t,k)=>`<button class="opt" data-a="pick:${k}" aria-pressed="${draft.pick===k}" ${ro?'disabled':''}><b>${t.n}</b><span class="fx" style="font-size:18px">${num(t.v[c])} ${d.unit}</span></button>`).join('')}</div>` }
  else { const sel=Array.isArray(draft.pick)?draft.pick:[], sum=sel.reduce((s,t)=>s+q.pz.costs[t][i],0);
    h=`<div class="know"><b>تعبك أنت فقط ظاهر هنا</b><br>اسأل ${nm(1-i)} عن الأرقام المقابلة. كل مهمة لشخص واحد، ولكل طرف مهمتان على الأقل.</div><h3>${p.task}</h3><div class="opts">${p.tasks.map((t,k)=>`<button class="opt" data-a="tog:${k}" aria-pressed="${sel.includes(k)}" ${ro?'disabled':''}><b>${t}</b><span class="fx">تعب ${num(q.pz.costs[k][i])}</span></button>`).join('')}</div>${ro?'':`<p style="margin-top:12px">مهامك: ${sel.length}، ومجموع التعب: ${sum}</p>`}` }
  return h }
function turn(q){ const i=me(), o=1-i, roles=q.ph==='do'&&q.p.kind==='roles', ok=roles?draft.pick?.length:draft.pick!=null;
  if(G.mode==='local'&&cover) return `<p class="who">${stageOf(q)}: ${q.p.title}</p><h2>الهاتف الآن مع ${nm(i)}</h2><p>${q.ph==='vote'?'الاختيار سري. لا تنظرا معًا!':'لا تكشفا الشاشة، لكن تحدثا بحرية عن كل ما تريانه.'}</p><button class="go" data-a="uncover">أنا ${nm(i)}، أظهر دوري</button>`;
  const head=`<p class="who">${stageOf(q)}، دور ${nm(i)}</p><h2>${q.p.title}</h2><p>${q.ph==='vote'?q.p.story:`اتفقتما على: ${q.p.opts[q.choice].t}. بقي التنفيذ.`}</p>${q.rd?`<p class="soft">المحاولة ${q.rd+1} من ${MAX_ROUNDS} للاتفاق</p>`:''}`;
  if(q.has[i]) return head+`<p><b>سُجل اختيارك.</b></p>${q.ph==='do'?task(q,true):''}<div id="status"></div>${aloneBtn(o)}`;
  return head+task(q)+`<label for="note">رسالة لشريكك (اختياري)</label><input id="note" maxlength="80" autocomplete="off"><button class="go" data-a="send" ${ok&&!busy?'':'disabled'}>${busy?'جارٍ الحفظ…':'تأكيد الاختيار'}</button>${G.mode==='local'&&q.ph==='do'&&!q.has[o]?`<button data-a="hand" style="width:100%;margin-top:10px">تسليم الهاتف إلى ${nm(o)} قبل التأكيد</button>`:''}<div id="status"></div>${q.has[o]?'':aloneBtn(o)}` }
const aloneBtn=o=>lone?`<div class="pick" style="margin-top:14px">العمل دون ${nm(o)} سيفشل وتخسران بعض المال والمودة. هل تريد ذلك؟<div class="two" style="margin-top:10px"><button data-a="alone">نعم، وحدي</button><button data-a="lone">لا، ننتظر</button></div></div>`:'<button class="plain" data-a="lone">سأفعلها وحدي</button>';
function picks(r){ const show=m=>!m?'لم يشارك':m.alone?'تصرّف وحده':r.ph==='vote'?r.p.opts[m.pick]?.t:r.p.kind==='split'?r.pz.items[m.pick]?.n:m.pick.map(t=>r.p.tasks[t]).join('، ');
  return `<div class="two">${[0,1].map(i=>{ const m=[r.a,r.b][i]; return `<div class="pick"><b>${nm(i)}</b>${m?.alone?'عمل دون الشريك':show(m)}${m?.note?`<q>${esc(m.note)}</q>`:''}</div>` }).join('')}</div>` }
const fits=(d,v)=>v>=d.ok[0]&&v<=d.ok[1];
const checks=r=>{ const it=r.pz.items[r.a.pick]; return `<ul class="checks">${[r.p.a,r.p.b].map((d,c)=>{ const ok=fits(d,it.v[c]); return `<li class="${ok?'yes':'no'}"><b>${ok?'✓ تحقق':'✗ لم يتحقق'}</b><span>${d.rule}</span><small>${it.n}: ${num(it.v[c])} ${d.unit}</small></li>` }).join('')}</ul>` };
const contact=(h,p)=>`<div class="contact"><h3>${h}</h3><p>${p}</p><a class="btn" href="https://www.sofian-trabelsi.de/#mawadda-book">احجز استشارتك الآن</a><p class="lines">واتساب: <a href="https://wa.me/4917682010828"><bdi dir="ltr">+49 176 82010828</bdi></a><br>الموقع: <a href="https://www.sofian-trabelsi.de/"><bdi dir="ltr">www.sofian-trabelsi.de</bdi></a></p></div>`;
function result(r){ let t,d='';
  if(r.out==='agreed'){ t=r.first?'فكرتما في الشيء نفسه':'وصلتما إلى اتفاق'; d=`الاختيار: ${r.p.opts[r.choice].t}. الآن وقت التنفيذ معًا.` }
  if(r.out==='event'){ t=r.first?'اتفاق من أول مرة':'اتفقتما بعد حديث'; d=`${r.p.title}: ${r.p.opts[r.choice].t}.` }
  if(r.out==='built'){ t='اكتمل: '+r.p.title; d=`${r.p.done} وصل دخل الشهر: ${num(SALARY)}.` }
  if(r.out==='differ'){ t=r.ph==='vote'?'رأيان مختلفان':r.p.kind==='split'?'لم تختارا الشيء نفسه':'التوزيع لم يكتمل'; const L=a=>a.map(x=>r.p.tasks[x]).join('، ');
    d=r.miss?[r.miss.length?`بلا صاحب: ${L(r.miss)}.`:'',r.dup.length?`اختارها الاثنان: ${L(r.dup)}.`:''].join(' '):r.ph==='vote'?'ليخبر كل طرف الآخر: لماذا اخترت هذا؟ ثم اختارا مرة ثانية.':'قارنا الأرقام التي لديكما، ثم اختارا ثانية.' }
  const retry=r.out==='fail'&&r.type==='project'&&r.after.l>0;
  if(r.out==='fail'){ t=r.why==='wrong'?'أحسنتما الاتفاق، لكن الخيار لم يناسبكما':'لم ينجح الأمر هذه المرة';
    d={alone:'لا يكتمل شيء بيد واحدة. جرّبا معًا.',noagree:'ثلاث محاولات دون اتفاق. خذا نفسًا، ثم عودا إلى الموضوع.',unfair:'طرف واحد حمل كل شيء تقريبًا. لكل طرف مهمتان على الأقل.',wrong:'اخترتما الشيء نفسه، فلم تنقص المودة. لكن الخيار الصحيح يحقق الشرطين معًا.'}[r.why]+(retry?(r.ph==='do'?' في المحاولة القادمة ستتغير الأرقام، فليقرأ كل طرف أرقامه للآخر قبل الاختيار.':' يمكنكما المحاولة من جديد.'):'') }
  const df=(l,v)=>v?`<span class="${v>0?'up':'down'}">${l} ${num(v,1)}</span>`:'', x=r.before,y=r.after;
  const delta=df('المال',y.m-x.m)+(y.e[0]-x.e[0]===y.e[1]-x.e[1]?df('الطاقة',y.e[0]-x.e[0]):[0,1].map(i=>df('طاقة '+nm(i),y.e[i]-x.e[i])).join(''))+df('المودة',y.l-x.l);
  return `<p class="who">${stageOf(r)}</p><h2>${t}</h2><p>${d}</p>${r.why==='wrong'?checks(r):''}${picks(r)}<div class="delta">${delta}</div>${r.notes.map(n=>`<p>${n.debt?'أنتما في دَين، والهم يأخذ من المودة. وفّرا في الخطوة القادمة.':`${nm(n.tired)}: الطاقة نفدت، ويحتاج الأمر إلى راحة. خففا الحمل في المرة القادمة.`}</p>`).join('')}<button class="go" data-a="next">${retry?'حاولا مرة أخرى':'متابعة'}</button>` }
/* تحدي الحركة: بوابة في الواجهة فقط، لا تدخل في حساب النتائج */
let ch=null, chT=0;
const needsMove=r=>r.out==='built'&&r.si<S.total-1;
const chOn=()=>ch&&G&&ch.run===G.run&&ch.seen===seen;
const chStop=()=>{ clearInterval(chT); chT=0 };
const chEnd=()=>{ chStop(); ch=null };
const chMove=()=>{ const m=ch.calm?CALM[ch.k%CALM.length]:MOVES[ch.k%MOVES.length]; return {...m,s:m.s+ch.extra} };
const secs=s=>s>10?`${s} ثانية`:`${s} ثوانٍ`;
function chOpen(r){ chStop(); const k=r.si/2; ch={run:G.run,seen,k,who:G.mode==='net'?G.seat:k%2,turn:0,ph:'ready',n:0,extra:0,calm:false} }
function chStart(){ if(ch.ph==='count'||ch.ph==='run') return; chStop(); ch.ph='count'; ch.n=0; ch.end=Date.now()+3000;
  chT=setInterval(()=>{ if(!chOn()) return chEnd(); const left=ch.end-Date.now();
    if(left<=0){ if(ch.ph==='count'){ ch.ph='run'; ch.end=Date.now()+chMove().s*1000 } else { chStop(); ch.ph=G.mode==='net'?'ask':'lost' } render(); return }
    const e=$('tm'); if(e) e.textContent=Math.ceil(left/1000) },100) }
function chTap(){ if(ch.ph!=='run') return; ch.n++; const m=chMove(); if(ch.n>=m.n){ chStop(); ch.ph='won' } else { const e=$('cn'); if(e) e.textContent=ch.n } }
function chScreen(){ const m=chMove(), w=nm(ch.who), o=nm(1-ch.who), net=G.mode==='net', last=net||ch.turn===1;
  const calm=ch.calm?'<button class="plain" data-a="chCalm">العودة إلى التمرين الأول</button>':'<button class="plain" data-a="chCalm">لا يناسبني الآن، أريد تمرينًا أهدأ</button>';
  const head=`<p class="who">استراحة حركة، دور ${w}</p>`;
  if(ch.ph==='count') return head+`<h2>استعداد…</h2><div class="big" id="tm">3</div><p>${m.t}: ${m.n} مرات في ${secs(m.s)}</p>`;
  if(ch.ph==='run') return net?head+`<h2>${m.t}</h2><div class="big" id="tm">${m.s}</div><p>المطلوب: ${m.n} مرات</p>`
    :head+`<p class="clock">الوقت المتبقي: <b id="tm">${m.s}</b></p><button class="tap" data-a="chTap"><b><span id="cn">0</span> من ${m.n}</b><small>${o}: اضغط هنا مع كل حركة</small></button>`;
  if(ch.ph==='ask') return head+`<h2>انتهى الوقت</h2><p>هل اكتملت ${m.n} مرات؟</p><button class="go" data-a="chYes">نعم، اكتملت</button><button data-a="chAgain" style="width:100%;margin-top:10px">لا، محاولة أخرى بوقت أطول</button>`;
  if(ch.ph==='lost') return head+`<h2>اقتربتما!</h2><p>العدد: ${ch.n} من ${m.n}. في المحاولة القادمة وقت أطول.</p><button class="go" data-a="chAgain">محاولة أخرى</button>${calm}`;
  if(ch.ph==='won') return head+`<h2>أحسنتما!</h2><p>${last?'تحركتما، والآن تكملان بناء بيتكما.':`اكتمل تحدي ${w}. الآن دور ${o}، فتبادلا الهاتف.`}</p><button class="go" data-a="chNext">${last?'مواصلة اللعبة':'دور '+o}</button>`;
  return head+`<h2>${m.t}</h2><p><b>${m.n} مرات في ${secs(m.s)}.</b> ${m.d}</p><p>${net?'ضع الهاتف أمامك، ثم ابدأ. يعد العداد ثلاث ثوانٍ قبل البداية.':`الهاتف في يد ${o} للعدّ: ضغطة على الزر مع كل حركة.`}</p><button class="go" data-a="chStart">ابدأ</button>${calm}` }
function finale(){ const win=S.over==='win', s=S.stats, low=S.money<1500?'اكتبا ميزانية الشهر معًا على ورقة واحدة':S.love<60?'اخرجا في نزهة قصيرة دون هواتف':Math.min(...S.energy)<50?'تبادلا مهمة منزلية واحدة لمدة أسبوع':'اطبخا وصفة جديدة معًا';
  return `<h2>${!win?'حان وقت استراحة':S.love>=80&&S.money>0?'بيت عامر بالمودة':S.love>=50?'بداية قوية لحياة طويلة':'بيت قائم، والمودة تحتاج إلى عناية'}</h2><p>${win?'انتهت السنة الأولى، وبيتكما قائم بأيديكما معًا.':'نفدت المودة قبل أن يكتمل البيت. كل بيت يمر بأيام صعبة، والبداية الجديدة متاحة.'}</p>
  <div class="two"><div class="pick"><b>اتفاق من أول مرة</b>${s.first}</div><div class="pick"><b>خلاف تحدثتما فيه</b>${s.talks}</div><div class="pick"><b>مشاريع مكتملة</b>${S.built.length} من 6</div><div class="pick"><b>تصرف منفرد</b>${s.alone}</div></div>
  <h3>مهمة لكما هذا الأسبوع</h3><p>${low}.</p><button class="go" data-a="again">لعبة جديدة</button>${contact('هل تريدان خطوة أبعد من اللعبة؟','جلسة مع المستشار الأسري سفيان الطرابلسي تساعدكما على الحوار والتفاهم.')}` }
const album=()=>S.album.length?`<details id="album"><summary>ألبوم الذكريات (${S.album.length})</summary><ul>${S.album.map(a=>`<li><b>${a.t}</b> (${a.o}): ${a.d}</li>`).join('')}</ul></details>`:'';
const foot=()=>`<button class="plain" data-a="exit">الخروج إلى الشاشة الرئيسية</button>`;
let sceneKey='', shown=[];
function render(){
  const r=G&&S?.results[seen], v=r?{money:r.after.m,energy:r.after.e,love:r.after.l}:S;
  const built=G?(r?S.results.slice(0,seen+1).filter(x=>x.out==='built').map(x=>x.p.id):S.built):PROJECTS.map(p=>p.id), k=JSON.stringify([built,G?v.love:80,G?.names,G?G.hijab:ui.hijab]);
  if(k!==sceneKey){ sceneKey=k; $('scene').innerHTML=drawScene(built,G?v.love:80,G?G.names.map(esc):['',''],G?G.hijab:ui.hijab,G?built.filter(x=>!shown.includes(x)):[]); shown=built }
  $('hud').className=G?'on':''; 
  if(!G){ paint({home,local:localSetup,net:netScr}[ui.scr]()); return }
  const at=(r||S.pending)?.si;
  $('hud').innerHTML=`<span title="المال">${IC.m}${num(v.money)}</span><span title="المودة">${IC.l}${v.love}%</span><span title="الطاقة">${IC.e}<bdi>${nm(0)}</bdi> ${v.energy[0]}، <bdi>${nm(1)}</bdi> ${v.energy[1]}</span>${at!=null?`<small>الخطوة ${at+1} من ${S.total}</small>`:''}`;
  paint(r&&chOn()?chScreen()+(ch.ph==='run'?'':foot()):r?result(r):S.over?finale()+album()+foot():turn(S.pending)+album()+foot());
  const st=$('status'); if(st&&S.pending){ const o=1-me(); st.textContent=S.pending.has[me()]?`بانتظار ${G.names[o]||'شريكك'}. المشروع لا يكتمل دون الطرفين.`:S.pending.has[o]?`${G.names[o]||'شريكك'}: تم الاختيار، وبقي اختيارك.`:G.mode==='net'&&!G.names[o]?'لم ينضم شريكك بعد. أرسل إليه رابط الصفحة.':'' } }

const advance=()=>{ seen++; ls.set(seenKey(),seen); if(seen>=S.results.length) startTurn(); top() };
const act={
  scr:v=>{ ui.scr=v }, reconnect:()=>{ net?.off?.forEach(f=>f()); net=null; connect() }, leaveRoom:()=>{ net?.off?.forEach(f=>f()); window.P2P.leave?.(); net=null; connect() }, hij:v=>{ ui.hijab=v==='1' }, net:connect, netNew, claim:v=>claim(+v),
  resume:()=>openLocal(ls.get('yby-local')),
  startLocal:()=>{ const n=[ui.n0,ui.n1].map(x=>(x||'').trim().slice(0,16)); if(!n[0]||!n[1]) return toast('اكتبا الاسمين أولًا.'); openLocal({run:newRun(),names:n,hijab:ui.hijab,moves:{}}); saveLocal() },
  uncover:()=>{ cover=false; draft={}; top() }, hand:()=>{ view=1-view; cover=true; draft={}; lone=false; top() },
  pick:v=>{ draft.pick=+v }, tog:v=>{ const s=new Set(draft.pick||[]); s.has(+v)?s.delete(+v):s.add(+v); draft.pick=[...s].sort() },
  send:()=>submit({pick:draft.pick}), lone:()=>{ lone=!lone }, alone:()=>submit({pick:0,alone:true}),
  chStart, chTap, chYes:()=>{ ch.ph='won' }, chCalm:()=>{ ch.calm=!ch.calm; ch.extra=0; ch.ph='ready' }, chAgain:()=>{ ch.extra+=2; ch.ph='ready'; chStart() },
  chNext:()=>{ if(G.mode==='local'&&ch.turn===0){ ch={...ch,turn:1,who:1-ch.who,ph:'ready',n:0,extra:0,calm:false}; top(); return } chEnd(); advance() },
  next:()=>{ const r=S.results[seen]; if(r&&needsMove(r)){ chOpen(r); top() } else advance() },
  again:()=>{ if(G.mode==='local'){ ui.scr='local'; ui.n0=G.names[0]; ui.n1=G.names[1]; ui.hijab=G.hijab; G=S=null } else netNew() },
  exit:()=>{ chEnd(); G=S=null; ui.scr='home'; draft={}; lone=false } };
$('main').addEventListener('click',e=>{ const b=e.target.closest('[data-a]'); if(!b||b.disabled) return; const [a,v]=b.dataset.a.split(':'); const id=b.dataset.a; act[a](v); render(); document.querySelector(`[data-a="${id}"]`)?.focus({preventScroll:true}) });
$('main').addEventListener('input',e=>{ if(e.target.id==='note') draft.note=e.target.value; else ui[e.target.id]=e.target.value });

/* إصدار جديد من الصفحة لا يفقد مكان اللاعب */
const hot=window.claude?.hot; hot?.snapshot?.(()=>({ui,draft,view,cover,mode:G?.mode||null}));
const boot=d=>{ if(d?.ui) ui={...ui,...d.ui}; 
  if(d?.mode==='local'&&ls.get('yby-local')){ openLocal(ls.get('yby-local')); view=d.view; cover=d.cover; draft=d.draft||{} } else if(d?.mode==='net'||ui.scr==='net'||window.P2P?.hasOffer()) { connect(); return }
  render() };
hot?.ready?hot.ready(boot):boot(hot?.data);
}
