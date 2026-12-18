function alMascot(size=90,mood="happy"){
 const S="#F2C79B",SD="#C98E5C",N="#2E3560",G="#C9A227",H="#3A2618";
 const arm=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${N}" stroke-width="9" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="5.6" fill="${S}" stroke="${SD}" stroke-width="1.6"/>`;
 let arms,mouth,brows=`<path d="M40 50 q6 -4 13 -1 M67 49 q7 -3 13 1" fill="none" stroke="${H}" stroke-width="2.6" stroke-linecap="round"/>`;
 if(mood==="cheer"){arms=arm(38,96,16,74)+arm(82,96,104,74);mouth=`<path d="M48 70 Q60 86 72 70 Z" fill="#8E1F3A" stroke="${SD}" stroke-width="1.8" stroke-linejoin="round"/><path d="M53 77 Q60 83 67 77 Q60 74 53 77Z" fill="#F29BB4"/>`}
 else if(mood==="think"){arms=arm(38,100,26,112)+arm(82,98,70,92);mouth=`<path d="M53 75 Q60 72 67 75" fill="none" stroke="${SD}" stroke-width="3" stroke-linecap="round"/>`;brows=`<path d="M40 49 q6 -3 13 0 M67 46 q7 -5 13 -1" fill="none" stroke="${H}" stroke-width="2.6" stroke-linecap="round"/>`}
 else{arms=arm(38,100,24,112)+arm(82,96,102,84);mouth=`<path d="M49 70 Q60 81 71 70" fill="none" stroke="${SD}" stroke-width="3.2" stroke-linecap="round"/>`}
 const eye=cx=>`<ellipse cx="${cx}" cy="58" rx="5.2" ry="6.6" fill="#1B1A2A"/><circle cx="${cx+1.8}" cy="55.6" r="2.2" fill="#fff"/><circle cx="${cx-1.6}" cy="60.6" r="1.1" fill="#fff"/>`;
 return `<svg width="${size}" height="${size*1.17}" viewBox="0 0 120 140" role="img" aria-label="علمني" style="overflow:visible">
 <path d="M48 112 L46 130 M72 112 L74 130" stroke="#222845" stroke-width="10" stroke-linecap="round"/>
 <ellipse cx="42" cy="133" rx="11" ry="5" fill="#fff" stroke="#222845" stroke-width="2"/><ellipse cx="78" cy="133" rx="11" ry="5" fill="#fff" stroke="#222845" stroke-width="2"/>
 ${arms}
 <path d="M36 92 Q36 86 46 86 L74 86 Q84 86 84 92 L86 118 Q60 124 34 118 Z" fill="${N}"/>
 <path d="M52 86 L60 96 L68 86 Z" fill="#fff"/><path d="M56 94 L60 98 L64 94 L66 100 L54 100 Z" fill="${G}"/>
 <rect x="54" y="80" width="12" height="9" rx="3" fill="${S}"/>
 <ellipse cx="60" cy="58" rx="30" ry="29" fill="${S}" stroke="${SD}" stroke-width="2.2"/>
 <ellipse cx="29.5" cy="60" rx="4.2" ry="6" fill="${S}" stroke="${SD}" stroke-width="1.8"/><ellipse cx="90.5" cy="60" rx="4.2" ry="6" fill="${S}" stroke="${SD}" stroke-width="1.8"/>
 <path d="M31 50 Q32 30 60 28 Q88 30 89 50 Q80 38 66 40 Q58 36 50 40 Q38 38 31 50Z" fill="${H}"/>
 ${brows}${eye(48)}${eye(72)}
 <path d="M60 62 q-2 5 1 7" fill="none" stroke="${SD}" stroke-width="2" stroke-linecap="round"/>
 <circle cx="40" cy="68" r="5" fill="#F29BB4" opacity=".55"/><circle cx="80" cy="68" r="5" fill="#F29BB4" opacity=".55"/>
 ${mouth}
 <path d="M24 28 L60 12 L96 28 L60 44 Z" fill="${N}" stroke="#1b2040" stroke-width="2" stroke-linejoin="round"/>
 <path d="M40 36 L40 46 Q60 56 80 46 L80 36 L60 44 Z" fill="#232A52"/>
 <path d="M60 28 L92 30 L92 44" fill="none" stroke="${G}" stroke-width="2.4" stroke-linecap="round"/><circle cx="92" cy="47" r="4" fill="${G}"/><path d="M92 47 l-2 9 M92 47 l2 9" stroke="${G}" stroke-width="2.4" stroke-linecap="round"/>
 <circle cx="60" cy="28" r="3" fill="${G}"/>
 </svg>`}


function alGrandpa(size=400,mood="smile"){
 const S="#E8B98A",SD="#B98355",W="#FBFBFD",WD="#C9CEDA",N="#2E3560",G="#C9A227",R="#F6F1E4",RD="#CFC4A8";
 const arm = mood==="point"
  ? `<path d="M80 98 L104 62" stroke="${R}" stroke-width="12" stroke-linecap="round"/><path d="M80 98 L104 62" stroke="${RD}" stroke-width="12" stroke-linecap="round" opacity=".25"/><circle cx="105" cy="59" r="6.5" fill="${S}" stroke="${SD}" stroke-width="1.6"/><path d="M105 54 L106 44" stroke="${S}" stroke-width="4.5" stroke-linecap="round"/>`
  : `<path d="M82 100 L98 118" stroke="${R}" stroke-width="12" stroke-linecap="round"/><circle cx="99" cy="120" r="6.5" fill="${S}" stroke="${SD}" stroke-width="1.6"/>`;
 return `<svg width="${size}" height="${size*1.25}" viewBox="0 0 120 150" role="img" aria-label="الجدّ" style="overflow:visible">
 <!-- cane -->
 <path d="M24 146 L26 104" stroke="#7A4E2B" stroke-width="5" stroke-linecap="round"/><path d="M26 104 Q26 94 18 94 Q12 94 12 100" fill="none" stroke="#7A4E2B" stroke-width="5" stroke-linecap="round"/>
 <!-- robe -->
 <path d="M32 92 Q32 84 44 84 L76 84 Q88 84 88 92 L94 140 Q60 148 26 140 Z" fill="${R}" stroke="${RD}" stroke-width="2"/>
 <ellipse cx="44" cy="144" rx="12" ry="5" fill="#3A2A20"/><ellipse cx="76" cy="144" rx="12" ry="5" fill="#3A2A20"/>
 <!-- vest -->
 <path d="M34 94 Q34 86 46 86 L54 86 L60 132 L38 136 Z" fill="${N}"/><path d="M86 94 Q86 86 74 86 L66 86 L60 132 L82 136 Z" fill="${N}"/>
 <path d="M54 86 L60 100 L66 86 Z" fill="${W}"/>
 <circle cx="55" cy="112" r="1.8" fill="${G}"/><circle cx="65" cy="112" r="1.8" fill="${G}"/>
 <!-- left arm (cane side) -->
 <path d="M38 98 L26 106" stroke="${R}" stroke-width="12" stroke-linecap="round"/><circle cx="25" cy="104" r="6.5" fill="${S}" stroke="${SD}" stroke-width="1.6"/>
 ${arm}
 <rect x="53" y="78" width="14" height="10" rx="4" fill="${S}"/>
 <!-- head -->
 <ellipse cx="60" cy="56" rx="29" ry="28" fill="${S}" stroke="${SD}" stroke-width="2.2"/>
 <ellipse cx="31" cy="58" rx="4.4" ry="6.4" fill="${S}" stroke="${SD}" stroke-width="1.8"/><ellipse cx="89" cy="58" rx="4.4" ry="6.4" fill="${S}" stroke="${SD}" stroke-width="1.8"/>
 <!-- white hair at sides -->
 <path d="M31 52 Q28 62 33 70 Q34 60 38 54Z" fill="${W}" stroke="${WD}" stroke-width="1.2"/><path d="M89 52 Q92 62 87 70 Q86 60 82 54Z" fill="${W}" stroke="${WD}" stroke-width="1.2"/>
 <!-- taqiyah -->
 <path d="M33 38 Q34 16 60 15 Q86 16 87 38 Q76 31 60 31 Q44 31 33 38Z" fill="${W}" stroke="${WD}" stroke-width="2"/>
 <path d="M38 33 Q60 25 82 33 M42 27 Q60 20 78 27" fill="none" stroke="${G}" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>
 <!-- brows -->
 <path d="M42 46 q6 -4 13 -1 M65 45 q7 -3 13 1" fill="none" stroke="${W}" stroke-width="3.6" stroke-linecap="round"/><path d="M42 46 q6 -4 13 -1 M65 45 q7 -3 13 1" fill="none" stroke="${WD}" stroke-width="1" stroke-linecap="round"/>
 <!-- smiling eyes -->
 <path d="M44 55 Q49 49 54 55 M66 55 Q71 49 76 55" fill="none" stroke="#1B1A2A" stroke-width="3" stroke-linecap="round"/>
 <!-- glasses -->
 <circle cx="49" cy="55" r="9.5" fill="#fff" fill-opacity=".18" stroke="${G}" stroke-width="2.2"/><circle cx="71" cy="55" r="9.5" fill="#fff" fill-opacity=".18" stroke="${G}" stroke-width="2.2"/><path d="M58.5 54 Q60 52 61.5 54 M39.5 54 L33 52 M80.5 54 L87 52" fill="none" stroke="${G}" stroke-width="2.2" stroke-linecap="round"/>
 <circle cx="40" cy="66" r="4.6" fill="#E89B8C" opacity=".5"/><circle cx="80" cy="66" r="4.6" fill="#E89B8C" opacity=".5"/>
 <path d="M60 60 q-2 4 1 6" fill="none" stroke="${SD}" stroke-width="2" stroke-linecap="round"/>
 <!-- beard + mustache -->
 <path d="M32 64 Q30 84 44 88 Q60 96 76 88 Q90 84 88 64 Q86 74 78 76 Q70 70 60 72 Q50 70 42 76 Q34 74 32 64Z" fill="${W}" stroke="${WD}" stroke-width="1.6" stroke-linejoin="round"/>
 <path d="M47 71 Q53 66 60 70 Q67 66 73 71 Q66 75 60 73 Q54 75 47 71Z" fill="${W}" stroke="${WD}" stroke-width="1.4" stroke-linejoin="round"/>
 <path d="M52 79 Q60 85 68 79" fill="none" stroke="#B5735E" stroke-width="2.6" stroke-linecap="round"/>
 </svg>`}

(function(){function go(){[].forEach.call(document.querySelectorAll('[data-char]'),function(el){var p=el.getAttribute('data-char').split(':');var f=p[0]==='grandpa'?alGrandpa:alMascot;el.innerHTML=f(+p[2]||200,p[1]);var s=el.querySelector('svg');if(s){s.setAttribute('aria-hidden','true');s.removeAttribute('role');s.removeAttribute('aria-label');}})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();})();
