// محرك اللعبة: الحالة تُحسب دائمًا من حركات اللاعبَين، فلا يحدث تعارض بين الهاتفين
function rng(str){ let h=2166136261; for(const c of str) h=Math.imul(h^c.charCodeAt(0),16777619);
  return ()=>{ h=(h+0x6D2B79F5)|0; let t=Math.imul(h^h>>>15,1|h); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296 } }
function shuffle(a,r){ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]] } return a }
function plan(run){ const ev=shuffle(EVENTS,rng(run+'ev')), out=[];
  PROJECTS.forEach((p,i)=>{ out.push({type:'project',p}); if(i<PROJECTS.length-1) out.push({type:'event',p:ev[i]}) }); return out }
function puzzle(run,si,att,p){ const r=rng(run+'|'+si+'|'+att), val=(d,ok)=>{ const [lo,hi]=ok?d.ok:d.bad; return lo+d.step*Math.floor(r()*(Math.floor((hi-lo)/d.step)+1)) };
  if(p.kind==='split'){ const pat=shuffle([[1,1],[1,0],[1,0],[0,1],[0,1]],r);
    return { items:p.items.map((n,i)=>({n,v:[val(p.a,pat[i][0]),val(p.b,pat[i][1])]})), answer:pat.findIndex(x=>x[0]&&x[1]), sees:(si/2+att)%2?[1,0]:[0,1] } }
  const c=()=>4+Math.floor(r()*3), x=()=>10+Math.floor(r()*4), kinds=shuffle([[1,0],[1,0],[0,1],[0,1],[1,1],[0,0]],r);
  return { costs:kinds.map(([a,b])=>[a?c():x(), b?c():x()]) } }
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function simulate(run,moves){
  const S={money:START.money,energy:[START.energy,START.energy],love:START.love,built:[],album:[],results:[],stats:{first:0,talks:0,alone:0,fails:0},pending:null,over:null};
  const steps=plan(run); S.total=steps.length;
  const snap=()=>({m:S.money,e:[...S.energy],l:S.love});
  const add=fx=>{ S.money+=fx.m||0; S.love=clamp(S.love+(fx.l||0),0,100); [0,1].forEach(i=>S.energy[i]=clamp(S.energy[i]+(fx.e||0)+(fx.es?fx.es[i]:0),0,100)) };
  const push=(r,before)=>{ r.notes=r.notes||[];
    if(r.end){ [0,1].forEach(i=>{ if(S.energy[i]<=0){ S.energy[i]=25; S.love=clamp(S.love-6,0,100); r.notes.push({tired:i}) } });
      if(S.money<0){ S.love=clamp(S.love-5,0,100); r.notes.push({debt:1}) } }
    r.before=before; r.after=snap(); S.results.push(r) };
  for(let si=0;si<steps.length;si++){
    const {type,p}=steps[si]; let att=0, ph='vote', rd=0, choice=null, first=true;
    for(;;){
      const key=[si,att,ph,rd].join('-'), a=moves[key+'-0'], b=moves[key+'-1'], base={key,si,att,ph,rd,type,p,choice}, before=snap();
      if(ph==='do') base.pz=puzzle(run,si,att,p);
      const fail=why=>{ S.stats.fails++; if(why==='alone') S.stats.alone++;
        // اتفاق على خيار لا يناسب الشرطين لا ينقص المودة: الاتفاق نفسه نجاح
        add(type==='project'?{m:-250,e:-5,l:why==='wrong'?0:-5}:{m:-200,e:-6,l:-5});
        push({...base,out:'fail',why,a,b,end:true},before); };
      if((a&&a.alone)||(b&&b.alone)){ fail('alone'); if(S.love<=0) break; if(type==='event') break; att++; rd=0; continue }
      if(!a||!b){ S.pending={...base,has:[!!a,!!b],mine:[a,b]}; return S }
      let same, wrong=false, detail={};
      if(ph==='vote'||p.kind==='split'){ same=a.pick===b.pick; if(same&&ph==='do') wrong=a.pick!==base.pz.answer }
      else { const n=p.tasks.map((_,i)=>a.pick.includes(i)+b.pick.includes(i)); detail={miss:n.flatMap((v,i)=>v?[]:[i]),dup:n.flatMap((v,i)=>v>1?[i]:[])};
        same=!detail.miss.length&&!detail.dup.length; if(same) wrong=Math.min(a.pick.length,b.pick.length)<2 }
      if(!same){ first=false; S.stats.talks++;
        if(rd+1<MAX_ROUNDS){ add({l:-1}); push({...base,...detail,out:'differ',a,b},before); rd++; continue }
        fail('noagree'); if(S.love<=0||type==='event') break; att++; rd=0; continue }
      if(wrong){ fail(p.kind==='split'?'wrong':'unfair'); if(S.love<=0) break; att++; rd=0; first=false; continue }
      if(type==='event'){ const o=p.opts[a.pick]; if(first) S.stats.first++; add(o.fx); add({l:first?2:1}); push({...base,out:'event',choice:a.pick,first,a,b,end:true},before); break }
      if(ph==='vote'){ choice=a.pick; if(first) S.stats.first++; add({l:first?2:1}); push({...base,choice,out:'agreed',first,a,b},before); ph='do'; att=0; rd=0; first=true; continue }
      // نجاح المشروع
      const es=p.kind==='roles'?[0,1].map(i=>-[a,b][i].pick.reduce((s,t)=>s+base.pz.costs[t][i],0)):[-5,-5];
      add(p.opts[choice].fx); add({m:SALARY,l:1,es:es.map(v=>v+16)}); S.built.push(p.id); S.album.push({id:p.id,t:p.title,o:p.opts[choice].t,d:p.done});
      push({...base,out:'built',a,b,es,end:true},before); break;
    }
    if(S.love<=0){ S.over='rest'; return S }
  }
  S.over='win'; return S }
if(typeof module!=='undefined') module.exports={simulate,puzzle,plan,PROJECTS:typeof PROJECTS==='undefined'?null:PROJECTS};
