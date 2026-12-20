/* Mawadda couple assessment - core data & code format (runs only in the browser; nothing is sent anywhere) */
window.MW=(function(){
const DOMAINS=[
 {id:'comm',name:'التواصل',items:['نستطيع أن نتحدث عن مشاعرنا بصراحة دون خوف من السخرية أو الغضب.','أشعر أن شريكي يستمع إليّ حتى أُكمل كلامي.','نتحدث معاً عن أمور أكثر من ترتيبات البيت والمهام.']},
 {id:'conf',name:'إدارة الخلاف',items:['عندما نختلف، نبحث عن حل ولا نكتفي بالاتهام واللوم.','نستطيع أن نتوقف ونهدأ ثم نعود إلى الموضوع.','نادراً ما نعيد فتح خلافات قديمة في كل نقاش.']},
 {id:'trust',name:'الثقة',items:['أثق بصدق شريكي فيما يقوله لي.','أشعر بالأمان حين أشارك شريكي أسراري.','نحترم ما اتفقنا عليه ونفي بوعودنا لبعضنا.']},
 {id:'close',name:'القرب العاطفي',items:['أشعر أن شريكي يقدّرني ويهتم بي.','نقضي وقتاً ممتعاً معاً بانتظام.','أشعر بالقرب من شريكي عاطفياً.']},
 {id:'kids',name:'التربية',na:true,items:['نتفق في الأمور الكبرى لتربية الأبناء.','نتعاون في رعاية الأبناء ومتابعتهم.','نختلف في التربية دون أن نفقد احترامنا لبعضنا أمام الأبناء.']},
 {id:'money',name:'المال',items:['نتحدث عن المال بوضوح وهدوء.','نتفق على أولويات الإنفاق والادخار.','أشعر أن القرارات المالية بيننا عادلة.']},
 {id:'family',name:'تدخل الأهل',items:['أشعر أن الأهل لا يتدخلون في شؤوننا أكثر من اللازم.','نتفق على حدود العلاقة مع أهل كل منا.','أشعر أن شريكي يقف معي في المواقف المتعلقة بأهلنا.']},
 {id:'stress',name:'الضغوط الخارجية',items:['نواجه ضغوط العمل والغربة والظروف معاً كفريق.','ضغوط الحياة لا تُفرَغ على علاقتنا بشكل متكرر.','لدينا وقت للراحة والتجدد رغم الانشغال.']},
 {id:'sat',name:'الرضا العام',items:['أنا راضٍ عن علاقتنا الزوجية بصورة عامة.','أرى أن علاقتنا تسير في اتجاه جيد.','أتصور أن علاقتنا بعد سنة ستكون أفضل أو أكثر استقراراً.']}
];
const SAFETY=[
 {bit:1,q:'أخاف من شريكي أو من ردة فعله.'},
 {bit:2,q:'تعرّضتُ للضرب أو الأذى الجسدي أو التهديد من شريكي.'},
 {bit:4,q:'شريكي يتحكم في مالي أو تنقلاتي أو اتصالاتي، أو يعزلني عن أهلي وأصدقائي.'},
 {bit:8,q:'راودتني أفكار بإيذاء نفسي أو بإنهاء حياتي.'}
];
const LIKERT=['لا أوافق إطلاقاً','لا أوافق','محايد','أوافق','أوافق تماماً'];
const b36=n=>n.toString(36).toUpperCase().padStart(2,'0');
function band(s){return s==null?'na':s>=70?'good':s>=50?'mid':'low'}
function domainScore(vals){const v=vals.filter(x=>x>0);if(!v.length)return null;const m=v.reduce((a,b)=>a+b,0)/v.length;return Math.round((m-1)/4*100)}
function checksum(s){let t=0;for(let i=0;i<s.length;i++)t=(t*31+s.charCodeAt(i))%1296;return b36(t)}
function encode(role,date,scores,flags){
 const d=date.toISOString().slice(2,10).replace(/-/g,'');
 const sc=scores.map(s=>s==null?'__':b36(s)).join('');
 const body=`M1${role}${d}${sc}${(flags&15).toString(16).toUpperCase()}`;
 return body+checksum(body);
}
function decode(code){
 const c=(code||'').replace(/[\s-]/g,'').toUpperCase();
 const m=c.match(/^M1([HWX])(\d{6})([0-9A-Z_]{18})([0-9A-F])([0-9A-Z]{2})$/);
 if(!m)return null;
 if(checksum(c.slice(0,-2))!==m[5])return {error:'checksum'};
 const scores=[];for(let i=0;i<9;i++){const p=m[3].slice(i*2,i*2+2);scores.push(p==='__'?null:parseInt(p,36))}
 const dt=m[2];return {role:m[1],date:`20${dt.slice(0,2)}-${dt.slice(2,4)}-${dt.slice(4,6)}`,scores,flags:parseInt(m[4],16)};
}
function pretty(code){return code.replace(/^(M1[HWX])(\d{6})(.{18})(.)(.{2})$/,'$1-$2-$3-$4-$5')}
function analyse(scores){
 const arr=DOMAINS.map((d,i)=>({id:d.id,name:d.name,score:scores[i]})).filter(x=>x.score!=null);
 const strengths=arr.filter(x=>x.score>=70).sort((a,b)=>b.score-a.score).slice(0,3);
 const focus=arr.slice().sort((a,b)=>a.score-b.score).slice(0,3);
 return {strengths,focus};
}
return {DOMAINS,SAFETY,LIKERT,band,domainScore,encode,decode,pretty,analyse};
})();
