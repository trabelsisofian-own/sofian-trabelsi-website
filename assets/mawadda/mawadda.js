/* مودة للاستشارات الأسرية — platform module (Arabic first).
   Loaded before the main site script; uses its helpers (state, LAT, RUB, LANG, openSessionBooking) at call time only. */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const $ = (sel, el) => (el || document).querySelector(sel);
  const $$ = (sel, el) => [...(el || document).querySelectorAll(sel)];

  /* ---------- stages of the family journey ---------- */
  const STAGES = [
    {id: 'choice', t: 'التعارف واختيار الشريك', d: 'اعرف نفسك، وحدّد معاييرك، وتعرّف على الشريك بوعي لا بالعاطفة وحدها.'},
    {id: 'engagement', t: 'الخطوبة', d: 'حدود واضحة، وتوقعات معلنة، وقرار هادئ قبل العقد.'},
    {id: 'marriage', t: 'الحياة الزوجية', d: 'تواصل وثقة ومال وأهل… وكيف تعبران الأزمات معًا.'},
    {id: 'childbirth', t: 'الحمل والإنجاب', d: 'من قرار الإنجاب إلى أول أيام الأمومة والأبوة.'},
    {id: 'parenting', t: 'تربية الأطفال', d: 'من الطفولة المبكرة إلى المراهقة، في الوطن وفي المهجر.'}
  ];

  /* ---------- the four styles (from the book «فن إدارة الحياة الزوجية»، الفصل الثالث) ---------- */
  const STYLES = {
    hazim: {
      name: 'الحازم', sub: 'الإنجاز',
      traits: 'سريع القرار، يحب النتائج، يقود ويحسم.',
      need: 'الاحترام والاستقلالية.', challenge: 'قد يبدو متسلطًا.',
      withHim: 'كن مباشرًا ومختصرًا، وأعطه خيارات بدل الأوامر.',
      strengths: ['يتحمل المسؤولية ويحسم عند الأزمات', 'يضع أهدافًا ويتابع تنفيذها', 'صريح وواضح فلا يترك الأمور معلّقة'],
      struggles: ['قد يتخذ القرار منفردًا ثم يفاجئ شريكه به', 'قد يفسّر التأنّي على أنه ضعف', 'قد يتحدث بنبرة أمر دون قصد'],
      tips: ['قبل أي قرار يخص الأسرة اسأل: «ما رأيك؟» وانتظر الجواب فعلًا.', 'اجعل جملتك الأولى في الخلاف سؤالًا لا حكمًا.', 'امنح شريكك مساحة ليبادر ويقرر في مجاله.'],
      partner: 'شريك يحترم قيادتك ويقول رأيه بوضوح وهدوء، ولا ينافسك على كل قرار.'
    },
    mutafael: {
      name: 'المتفاعل', sub: 'التأثير',
      traits: 'اجتماعي، متحمس، مرح.',
      need: 'التقدير والاهتمام.', challenge: 'قد ينسى التفاصيل والوعود.',
      withHim: 'أظهر تقديرك له، وخصّص وقتًا للحديث والمرح.',
      strengths: ['يُدخل البهجة والحيوية على البيت', 'يبني علاقات دافئة مع الأهل والأصدقاء', 'متفائل ويحفّز من حوله'],
      struggles: ['قد ينسى المواعيد والتفاصيل الصغيرة', 'قد يبدأ بحماس ثم لا يكمل', 'قد يتأثر كثيرًا بالنقد وقلة التقدير'],
      tips: ['اكتب الوعود والمواعيد المهمة في تقويم مشترك.', 'اطلب ما تحتاجه من تقدير بوضوح بدل أن تنتظر أن يخمّنه شريكك.', 'خصّص وقتًا ثابتًا للإنجاز بعد وقت المرح.'],
      partner: 'شريك يقدّر حيويتك، ويذكّرك بلطف بالتفاصيل دون سخرية.'
    },
    mutaawin: {
      name: 'المتعاون', sub: 'الاستقرار',
      traits: 'هادئ، وفيّ، يتجنب الصدام.',
      need: 'الأمان والتقدير.', challenge: 'قد يكبت مشاعره حتى ينفجر.',
      withHim: 'امنحه شعورًا بالأمان، واسأله عن رأيه صراحةً فقد لا يبادر.',
      strengths: ['وفاء وصبر وحرص على راحة الأسرة', 'مُصغٍ جيد ويحتوي الآخرين', 'يحافظ على الاستقرار والروتين الدافئ'],
      struggles: ['قد يكتم الضيق حتى ينفجر دفعة واحدة', 'قد يوافق وهو غير راضٍ', 'يتأخر في قول «لا» أو في طلب حقه'],
      tips: ['تدرّب على قول «أنا منزعج من…» في وقتها وبنبرة هادئة.', 'حدّد موعدًا أسبوعيًا قصيرًا لمشاركة ما يضايقك.', 'لا تعدّ التعبير عن رأيك صدامًا.'],
      partner: 'شريك صبور يسألك عن رأيك، ولا يستغل هدوءك ولا يحمّلك فوق طاقتك.'
    },
    mudaqqiq: {
      name: 'المدقِّق', sub: 'الدقة',
      traits: 'منظم، تحليلي، حذر.',
      need: 'الوضوح والوقت.', challenge: 'قد يبدو ناقدًا أو باردًا.',
      withHim: 'أعطه وقتًا للتفكير وبيانات واضحة، ولا تضغط عليه بقرار فوري.',
      strengths: ['منظم ودقيق ويحمي البيت من الفوضى', 'يفكر قبل أن يقرر ويتجنب المخاطر', 'ملتزم بالمواعيد والتفاصيل'],
      struggles: ['قد يبدو ناقدًا أو باردًا دون قصد', 'قد يتأخر في القرار أو يبالغ في التحليل', 'قد يتضايق من العفوية والتغيير المفاجئ'],
      tips: ['اذكر ما أعجبك قبل أن تذكر ملاحظتك.', 'عبّر عن مشاعرك لا عن الأخطاء فقط.', 'اترك مساحة للعفوية في جدولك الأسبوعي.'],
      partner: 'شريك يمنحك وقتًا للتفكير ويحترم نظامك، ولا يضغط عليك بقرارات مفاجئة.'
    }
  };
  const STYLE_KEYS = ['hazim', 'mutafael', 'mutaawin', 'mudaqqiq'];

  /* ---------- 12 scenario questions: one answer per style, order shuffled when shown ---------- */
  const QUESTIONS = [
    {q: 'حين يكون هناك قرار مهم يخص البيت (سكن، سفر، مبلغ كبير)، أميل إلى:',
      a: {hazim: 'أن أحسم الأمر بسرعة وأتحمل المسؤولية.', mutafael: 'أن أناقشه بحماس مع من أحب وأبحث عن رأي يجمع الجميع.', mutaawin: 'أن أستشير الجميع وأقدّم راحة الأسرة وهدوءها.', mudaqqiq: 'أن أجمع المعلومات وأقارن الخيارات قبل أن أقرر.'}},
    {q: 'عندما يحدث خلاف مع شريكي:',
      a: {hazim: 'أريد حل المشكلة الآن والانتقال إلى ما بعدها.', mutafael: 'أعبّر عن مشاعري بصوت عالٍ ثم أنسى سريعًا.', mutaawin: 'أميل إلى الصمت وتجنّب الصدام حفاظًا على الهدوء.', mudaqqiq: 'أحتاج وقتًا لأفكر وأرتب حججي قبل الحديث.'}},
    {q: 'أسعد لحظاتي مع الأسرة حين:',
      a: {hazim: 'ننجز معًا هدفًا أو مشروعًا.', mutafael: 'نضحك ونخرج في نزهة ونصنع ذكريات.', mutaawin: 'نجتمع في هدوء وأمان وروتين مألوف.', mudaqqiq: 'تسير الأمور بنظام وترتيب ودون مفاجآت.'}},
    {q: 'أكثر ما يزعجني في الشريك:',
      a: {hazim: 'البطء والتردد وكثرة الأسئلة.', mutafael: 'الجمود والنقد وقلة المرح.', mutaawin: 'القسوة والصوت العالي والضغط.', mudaqqiq: 'الفوضى والوعود التي لا تُنفَّذ.'}},
    {q: 'حين أخطّط لإجازة:',
      a: {hazim: 'أحدد الوجهة والجدول وأقود التنفيذ.', mutafael: 'أترك مساحة للمفاجآت والعفوية والتجارب الجديدة.', mutaawin: 'أختار ما يُرضي الجميع ويريحهم.', mudaqqiq: 'أضع جدولًا مفصلًا وميزانية وحجوزات مسبقة.'}},
    {q: 'إذا أخطأ شريكي في حقي:',
      a: {hazim: 'أواجهه بوضوح وأطلب تغييرًا محددًا.', mutafael: 'أعبّر عن انزعاجي بانفعال وأحتاج أن يشعر بي.', mutaawin: 'أسامح وأتحمل، وقد أكتم الألم حتى ينفجر.', mudaqqiq: 'أراجع الوقائع بدقة وأتذكر التفاصيل.'}},
    {q: 'أحب أن يقدّرني شريكي على:',
      a: {hazim: 'إنجازي وقوتي وقدرتي على القيادة.', mutafael: 'حيويتي وإدخالي البهجة على البيت.', mutaawin: 'وفائي وصبري وحرصي على راحة الجميع.', mudaqqiq: 'إتقاني ودقتي وتنظيمي.'}},
    {q: 'في التعامل مع المال:',
      a: {hazim: 'أتخذ قرارات جريئة وأستثمر.', mutafael: 'أنفق على التجارب والهدايا والمناسبات.', mutaawin: 'أدّخر للأمان وأتجنب المخاطرة.', mudaqqiq: 'أراقب كل مصروف وأسجّله.'}},
    {q: 'حين أتعرض لضغط كبير:',
      a: {hazim: 'أزداد حزمًا ورغبة في السيطرة.', mutafael: 'أحتاج أن أتحدث وأفرّغ ما بداخلي مع أحد.', mutaawin: 'أنسحب وأتحمل بصمت.', mudaqqiq: 'أنشغل بالتحليل وأصير أكثر نقدًا وحذرًا.'}},
    {q: 'طريقتي في الحديث مع شريكي غالبًا:',
      a: {hazim: 'مباشرة ومختصرة.', mutafael: 'حماسية ومليئة بالقصص.', mutaawin: 'هادئة ولطيفة.', mudaqqiq: 'دقيقة ومفصّلة.'}},
    {q: 'أحتاج من شريكي في الأساس:',
      a: {hazim: 'الاحترام والاستقلالية.', mutafael: 'التقدير والاهتمام.', mutaawin: 'الأمان والاستقرار.', mudaqqiq: 'الوضوح والوقت للتفكير.'}},
    {q: 'أخاف في العلاقة من:',
      a: {hazim: 'فقدان السيطرة أو أن أبدو ضعيفًا.', mutafael: 'الرفض والتجاهل وفقدان الحماس.', mutaawin: 'الصراع والفراق.', mudaqqiq: 'الخطأ والفوضى وفقدان النظام.'}}
  ];

  /* ---------- notes for pairs of styles: training notes, not fixed rules ---------- */
  const PAIRS = {
    'hazim+hazim': {c: 'سباق على القرار: كلاهما يريد القيادة فيتحول النقاش إلى منافسة.', s: 'قوة مضاعفة في الإنجاز والحسم.', t: 'وزّعا مجالات القرار (المال لمن؟ السفر لمن؟) واتفقا على مهلة قبل القرارات الكبرى.'},
    'hazim+mutafael': {c: 'قد يرى الحازم شريكه غير جاد، وقد يشعر المتفاعل بالضغط وقلة التقدير.', s: 'إنجاز يصحبه مرح وحيوية.', t: 'يحدد المتفاعل موعدًا واضحًا لما يلتزم به، ويبدأ الحازم بالتقدير قبل التوجيه.'},
    'hazim+mutaawin': {c: 'قد يقود الحازم ظانًّا أن الصمت موافقة، بينما يكتم المتعاون ضيقه.', s: 'قيادة تحميها دماثة واحتواء.', t: 'يسأل الحازم عن الرأي ويستمع حتى النهاية، ويتدرب المتعاون على الاعتراض اللطيف المبكر.'},
    'hazim+mudaqqiq': {c: 'السرعة في مواجهة الحذر: الحازم يريد الحسم والمدقِّق يريد وقتًا.', s: 'قرارات سريعة ومدروسة في آن واحد.', t: 'اتفقا على مهلة محددة للقرار، وعلى المعلومات التي تُجمع قبله.'},
    'mutafael+mutafael': {c: 'حماس يرافقه تشتت: وعود كثيرة وتفاصيل منسية ومال يتبعثر.', s: 'بيت مرح مليء بالحياة.', t: 'استعينا بتقويم مشترك ونظام مالي بسيط، وحدّدا من يتابع التفاصيل.'},
    'mutafael+mutaawin': {c: 'يتكلم المتفاعل ويسكت المتعاون فتبدو العلاقة متوازنة وهي ليست كذلك.', s: 'دفء ومرح وأمان.', t: 'خصّصا وقتًا منتظمًا يُسأل فيه المتعاون عن رأيه، وتبادلا التقدير بصوت مسموع.'},
    'mutafael+mudaqqiq': {c: 'العفوية في مواجهة النظام: «أنت فوضوي» و«أنت جامد».', s: 'توازن بين المتعة والترتيب، كما في قصة هشام ومنى في الكتاب.', t: 'تقاسما الأدوار: المدقِّق يدير الجدول والميزانية، والمتفاعل يخطط للمفاجآت والنزهات.'},
    'mutaawin+mutaawin': {c: 'تجنّب الصدام يُراكم المشكلات دون كلام حتى تنفجر.', s: 'هدوء ووفاء واستقرار.', t: 'موعد أسبوعي ثابت لمصارحة لطيفة، وقاعدة: نتكلم عمّا يضايقنا خلال يومين.'},
    'mutaawin+mudaqqiq': {c: 'قد يغلب الصمت والبرود لأن كليهما لا يبادر بالتعبير عن مشاعره.', s: 'استقرار ودقة وهدوء.', t: 'عبارات ود صريحة ومنتظمة، وسؤال «كيف كان يومك؟» بتفاصيل حقيقية.'},
    'mudaqqiq+mudaqqiq': {c: 'نقد متبادل وتأجيل للقرارات وميل إلى الجمود.', s: 'بيت منظم وآمن ماليًا.', t: 'عبارات تقدير يومية، وخروج غير مخطط مرة كل فترة، ومهلة للقرارات لا تتجاوز أسبوعًا.'}
  };
  const pairKey = (a, b) => STYLE_KEYS.indexOf(a) <= STYLE_KEYS.indexOf(b) ? a + '+' + b : b + '+' + a;

  /* ---------- profile cards for the four styles (shown on the «اعرف نفسك» page) ---------- */
  const TYPE_META = {
    hazim: {color: '#b3374f', icon: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>'},
    mutafael: {color: '#c98a1b', icon: '<path d="M12 3l2.1 5.6 5.9.5-4.5 3.8 1.4 5.8L12 15.6 7.1 18.7l1.4-5.8L4 9.1l5.9-.5z"/>'},
    mutaawin: {color: '#3d8a64', icon: '<path d="M12 20s-7-4.3-7-9.7A4 4 0 0 1 12 7.6a4 4 0 0 1 7 2.7C19 15.7 12 20 12 20z"/><path d="M8.6 12.4l2.4 2.2 4.2-4.4"/>'},
    mudaqqiq: {color: '#3a5ca8', icon: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/><path d="M8 10.5h5M10.5 8v5" />'}
  };
  /* easier pairings and pairings that need awareness, with the reason taken from PAIRS (kept consistent with the compare tool) */
  const TYPE_FIT = {
    hazim: {ease: ['mutaawin', 'mutafael'], care: ['hazim', 'mudaqqiq']},
    mutafael: {ease: ['mutaawin', 'mudaqqiq'], care: ['mutafael', 'hazim']},
    mutaawin: {ease: ['mutafael', 'mudaqqiq'], care: ['mutaawin', 'hazim']},
    mudaqqiq: {ease: ['mutaawin', 'mutafael'], care: ['mudaqqiq', 'hazim']}
  };
  const TYPES_HTML = () => `
        <div class="mw-types-wrap" id="mwTypes">
          <h3>تعرّف على الأنماط الأربعة</h3>
          <p class="mw-types-lead">لكل نمط ما يميّزه وما يتعبه، ولا يوجد نمط «أفضل». المهم أن تعرف نمطك ونمط شريكك فتتفاهما بوعي.</p>
          <div class="mw-types">
            ${STYLE_KEYS.map(k => { const S = STYLES[k], M = TYPE_META[k], F = TYPE_FIT[k];
              const rows = (list, field) => list.map(o => `<li><strong>مع ${esc(STYLES[o].name)}:</strong> ${esc(PAIRS[pairKey(k, o)][field])}</li>`).join('');
              return `<article class="mw-type" style="--tc:${M.color}">
              <header><span class="mw-type-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${M.icon}</svg></span>
                <div><h4>${esc(S.name)}</h4><span class="mw-type-sub">${esc(S.sub)}</span></div></header>
              <p class="mw-type-def">${esc(S.traits)} يحتاج إلى: ${esc(S.need)}</p>
              <div class="mw-type-cols">
                <div class="mw-pos"><h5>الإيجابيات</h5><ul>${S.strengths.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
                <div class="mw-neg"><h5>السلبيات التي ينتبه لها</h5><ul>${S.struggles.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
              </div>
              <div class="mw-type-fit">
                <h5>ينسجم بسهولة أكبر مع</h5>
                <div class="mw-type-chips">${F.ease.map(o => `<span>${esc(STYLES[o].name)}</span>`).join('')}</div>
                <ul>${rows(F.ease, 's')}</ul>
                <h5>يحتاج وعيًا أكبر مع</h5>
                <div class="mw-type-chips care">${F.care.map(o => `<span>${esc(STYLES[o].name)}</span>`).join('')}</div>
                <ul>${rows(F.care, 'c')}</ul>
              </div>
              <p class="mw-type-with"><strong>كيف تتعامل معه؟</strong> ${esc(S.withHim)}</p>
              <button type="button" class="btn small" data-mw-setpair="${k}">قارن هذا النمط بنمط آخر</button>
            </article>`; }).join('')}
          </div>
          <p class="mw-fine">«ينسجم بسهولة» لا يعني أن العلاقة ناجحة تلقائيًا، و«يحتاج وعيًا» لا يعني أنها فاشلة. فنجاح الزواج يعتمد على كيفية التعامل مع الاختلاف أكثر من اتفاق الطباع.</p>
        </div>`;

  const SERVICES = [
    ['استشارة ما قبل الزواج', 'جلسة للمقبلين على الزواج: المعايير، والتوقعات، وأسئلة لا بد أن تُطرح.', 'جلسة ما قبل الزواج'],
    ['استشارة الأزواج', 'للأزواج الذين يريدون تحسين التواصل أو الخروج من دائرة الخلاف المتكرر.', 'الحياة الزوجية'],
    ['استشارة تربوية', 'للآباء والأمهات: العناد، الشاشات، المراهقة، والتربية في المهجر.', 'تربية الأطفال'],
    ['استشارة فردية في قرار الارتباط', 'لمن يحتار في اختيار الشريك أو إتمام الخطوبة.', 'التعارف واختيار الشريك'],
    ['تحليل نمط الشخصية', 'جلسة لفهم أسلوبك وأسلوب شريكك وكيف تتكاملان.', 'تحليل نمط الشخصية'],
    ['الأبوة الجديدة', 'لمن ينتظر طفلًا أو رُزق به حديثًا: الأدوار والإنهاك وحماية العلاقة.', 'الحمل والإنجاب']
  ];
  const FAQ = [
    ['هل الدورات فيديو أم نصية؟', 'الدورات نصية: لكل دورة وحدات مكتوبة وورش عمل تطبيقية وكتاب خاص بها، تقرؤها وتنفذها بالوقت الذي يناسبك.'],
    ['كيف أشترك وكيف أفتح الدورة؟', 'اضغط «اشترك في الدورة» وأرسل طلبك عبر واتساب أو البريد. بعد تأكيد الاشتراك يصلك رمز دخول خاص بك، تكتبه في «لدي رمز الدخول» فتُفتح الدورة.'],
    ['هل أستطيع تجربة الدورة قبل الاشتراك؟', 'نعم. في كل دورة وحدة مجانية تقرؤها فورًا بزر «جرّب وحدة مجانية»، لتعرف أسلوب الدورة قبل أن تشترك.'],
    ['كم أحتاج من الوقت؟', 'يُنصح بوحدة في الأسبوع وتنفيذ ورشتها مع الشريك أو وحدك، فتُنجَز الدورة في أسابيع قليلة. لا يوجد موعد محدد، وتمضي بحسب وقتك.'],
    ['هل يناسبني إن كنت وحدي دون شريك؟', 'نعم، خاصة دورتا «التهيئة للزواج» و«الخطوبة الواعية»، وفي كل ورشة نسخة للفرد. أما دورات الأزواج فالأفضل أن تُنفَّذ ورشها مع الشريك.'],
    ['هل تغني المنصة عن العلاج النفسي أو الاستشارة؟', 'لا. المنصة تثقيفية وتدريبية ولا تقدّم علاجًا ولا تشخيصًا ولا أحكامًا شرعية أو قانونية. إن كان في أسرتك عنف أو خطر أو أفكار بإيذاء النفس فاطلب مساعدة مختص أو الطوارئ فورًا.'],
    ['هل الاستشارة الأسرية عن بُعد أم حضورية؟', 'يُتفق على شكل الجلسة وموعدها عند التواصل. أرسل طلبك من «احجز استشارتك الأولى مجانًا» واذكر موضوعك.'],
    ['كيف أدفع وما سياسة الاسترداد؟', 'تُحدَّد طريقة الدفع وشروط الاشتراك عند تأكيد طلبك، قبل أي دفع. اسأل عمّا يهمك وقت التواصل.'],
    ['هل بياناتي محفوظة؟', 'لا يخزّن الموقع بيانات طلبك؛ تُرسَل رسالتك عبر واتساب أو بريدك فقط عند ضغطك «إرسال». التفاصيل في صفحة الخصوصية.'],
    ['هل المحتوى متاح بالألمانية أو الإنجليزية؟', 'حاليًا بالعربية فقط، وستُضاف ترجمات لاحقًا.']
  ];
  /* German strings for the marriage-contract pages (exact Arabic fragment -> German) */
  const DE_MAP = [
["اسم الولي (إن وُجد)", "Name des Wali (falls vorhanden)"],
["ملاحظات: المذهب الفقهي للعروسين، حال الولي…", "Anmerkungen: Rechtsschule (Madhhab) von Braut und Bräutigam, Situation des Wali …"],
["الزوج: جواز السفر أو بطاقة الهوية، شهادة عزوبية.", "Bräutigam: Reisepass oder Personalausweis, Ledigkeitsbescheinigung."],
["الزوجة: جواز السفر أو بطاقة الهوية، شهادة عزوبية.", "Braut: Reisepass oder Personalausweis, Ledigkeitsbescheinigung."],
["الشاهدان: جواز سفر أو بطاقة هوية لكل منهما. وتُؤكَّد القائمة النهائية عند التواصل.", "Trauzeugen: Reisepass oder Personalausweis für beide. Die endgültige Liste wird bei der Kontaktaufnahme bestätigt."],
[
"املآ البيانات بدقة، فتُطبع كما هي في شهادة عقد الزواج. تُشفَّر البيانات في جهازك قبل الإرسال، ولا يفتحها إلا مصدِر الشهادة. تُصدَر الشهادة من مودة وحدها بعد إتمام العقد، وتُرسَل إلى الزوجين.",
"Bitte füllen Sie die Angaben sorgfältig aus; sie werden unverändert in die Eheurkunde übernommen. Die Daten werden vor dem Versand auf Ihrem Gerät verschlüsselt und können nur vom Aussteller der Bescheinigung geöffnet werden. Die Bescheinigung wird ausschließlich von Mawadda nach der Eheschließung ausgestellt und an das Ehepaar gesendet."
],
["يسمح القانون الألماني بذلك، ولا تحلّ شهادة العقد الدينية محلّ وثيقة الزواج المدني، فيُرجى مراجعة الجهات المختصة لإتمام إجراءاته.", "Das deutsche Recht erlaubt dies. Die religiöse Bescheinigung ersetzt jedoch nicht die standesamtliche Eheschließung; bitte wenden Sie sich an die zuständigen Behörden, um diese abzuschließen."],
[
"نراجع طلبكما ونتواصل معكما على الهاتف الذي كتبتماه لتأكيد الموعد والوثائق. رسوم إجراء العقد وإصدار الشهادة 150 يورو، وتُؤكَّد طريقة السداد عند تأكيد الموعد.",
"Wir prüfen Ihren Antrag und melden uns unter der angegebenen Telefonnummer, um Termin und Unterlagen zu bestätigen. Die Gebühr für die Durchführung und die Ausstellung der Bescheinigung beträgt 150 €; die Zahlungsweise wird bei der Terminbestätigung bestätigt."
],
[
"لا تحلّ شهادة العقد الدينية محلّ وثيقة الزواج المدني. يُرجى مراجعة الجهات المختصة لإتمام إجراءات الزواج المدني وفق القانون المعمول به.",
"Die religiöse Bescheinigung ersetzt nicht die standesamtliche Eheschließung. Bitte wenden Sie sich an die zuständigen Behörden, um die zivile Eheschließung nach geltendem Recht abzuschließen."
],
[
"قدّما الطلب هنا، فنراجعه ونتواصل معكما لتأكيد الموعد. ومدة الانتظار تتوقف على المواعيد المتاحة، وتُبلَّغان بها عند التواصل.",
"Stellen Sie den Antrag hier. Wir prüfen ihn und melden uns zur Terminbestätigung. Die Wartezeit hängt von den verfügbaren Terminen ab und wird Ihnen bei der Kontaktaufnahme mitgeteilt."
],
[
"أربع خطوات واضحة من تجهيز الوثائق إلى يوم العقد. قدّما طلبكما، وستحصلان على رقم للطلب تتابعان به حالته في أي وقت.",
"Vier klare Schritte von den Unterlagen bis zum Tag der Eheschließung. Stellen Sie Ihren Antrag und erhalten Sie eine Antragsnummer, mit der Sie den Stand jederzeit verfolgen können."
],
[
"شروط الشهادة مسألة شرعية، فاسألا عالمًا موثوقًا. وإن لم تجدا شاهدين فاذكرا ذلك في الطلب وسنبحث معكما في الترتيب.",
"Die Voraussetzungen für Trauzeugen sind eine religiöse Frage; fragen Sie eine vertrauenswürdige Gelehrte bzw. einen vertrauenswürdigen Gelehrten. Falls Sie keine Zeugen finden, geben Sie dies im Antrag an, und wir suchen gemeinsam eine Lösung."
],
["تختلف أحكام الولاية في عقد الزواج باختلاف المذهب الفقهي المعتمد لدى الزوجين. لذا يلزم ذكر ذلك عند تقديم الطلب، مع بيان المذهب الفقهي للعروسين، لنرتّب العقد على الوجه الذي يوافقه.", "Die Regelungen zur Vormundschaft (Wali) bei der Eheschließung unterscheiden sich je nach islamischer Rechtsschule (Madhhab) der Eheleute. Bitte geben Sie dies bei der Antragstellung an und nennen Sie die Rechtsschule von Braut und Bräutigam, damit wir die Eheschließung entsprechend vorbereiten können."],
[
"لا توجد حالة لهذا الرقم بعد. قد لا يكون طلبكما وصلنا، أو لم تُحدَّث حالته. تأكدا من الرقم، أو تواصلا معنا.",
"Für diese Nummer liegt noch kein Status vor. Möglicherweise ist Ihr Antrag noch nicht bei uns eingegangen oder der Status wurde noch nicht aktualisiert. Bitte prüfen Sie die Nummer oder kontaktieren Sie uns."
],
[
"لا نعدكما بذلك. الأصل حضور الزوجين والشاهدين، وأي استثناء يُبحث عند التواصل ويُسأل فيه أهل العلم.",
"Das können wir nicht zusagen. Grundsätzlich sind Braut, Bräutigam und Trauzeugen anwesend; Ausnahmen besprechen wir bei der Kontaktaufnahme und klären sie mit Gelehrten."
],
[
"أوافق على استخدام هذه البيانات لإصدار الشهادة، وقد أخذتُ موافقة جميع الأشخاص المذكورين.",
"Ich stimme der Verwendung dieser Daten zur Ausstellung der Bescheinigung zu und habe die Einwilligung aller genannten Personen eingeholt."
],
[
"أرسلا الرسالة المشفّرة، وسنراجعها ونتواصل معكما. وتصلكما الشهادة بعد إتمام العقد.",
"Senden Sie die verschlüsselte Nachricht; wir prüfen sie und melden uns. Die Bescheinigung erhalten Sie nach der Eheschließung."
],
[
"رسوم إجراء عقد الزواج وإصدار الشهادة. تُؤكَّد طريقة السداد عند تأكيد الموعد.",
"Gebühr für die Durchführung der Eheschließung und die Ausstellung der Bescheinigung. Die Zahlungsweise wird bei der Terminbestätigung bestätigt."
],
[
"احتفظا به. الرقم للتنظيم فقط، ويكتمل الطلب بضغط «إرسال» في الرسالة المفتوحة.",
"Bitte aufbewahren. Die Nummer dient nur der Organisation; der Antrag ist erst abgeschlossen, wenn Sie in der geöffneten Nachricht auf „Senden“ drücken."
],
[
"الاتفاق مع ولي الزوجة (وإن تعذّر فاسألا عالمًا موثوقًا قبل الموعد)",
"Absprache mit dem Wali der Braut (falls nicht möglich, vor dem Termin eine vertrauenswürdige Gelehrte bzw. einen Gelehrten fragen)"
],
[
") لتعرفا حالته. تُحدَّث الحالة يدويًا، فقد تتأخر قليلًا عن الواقع.",
") um den Stand zu sehen. Der Status wird manuell aktualisiert und kann daher etwas verzögert sein."
],
[
"ضعا علامة على ما جهزتماه. القائمة النهائية تُؤكَّد عند التواصل.",
"Haken Sie ab, was Sie bereits haben. Die endgültige Liste wird bei der Kontaktaufnahme bestätigt."
],
[
"احتفظا به. الرسالة أدناه مشفّرة ولا يقرؤها غير مصدِر الشهادة.",
"Bitte aufbewahren. Die Nachricht unten ist verschlüsselt und nur vom Aussteller der Bescheinigung lesbar."
],
[
"اذكرا مدينتكما في الطلب، ونتفق معكما على الترتيب المناسب.",
"Geben Sie Ihre Städte im Antrag an; wir vereinbaren dann eine passende Lösung."
],
[
"اذكرا لغتكما المفضلة في الطلب ونتفق عليها عند التواصل.",
"Geben Sie Ihre bevorzugte Sprache im Antrag an; wir stimmen sie bei der Kontaktaufnahme ab."
],
[
"شهادة العزوبية (أو وثيقة الطلاق/الوفاة إن سبق الزواج)",
"Ledigkeitsbescheinigung (bzw. Scheidungs-/Sterbeurkunde bei früherer Ehe)"
],
[
"بارك الله لكما وبارك عليكما وجمع بينكما في خير.",
"Möge Gott Sie beide segnen und Sie in Gutem zusammenführen."
],
[
"نحتاج إلى معلومات إضافية منكما، وسنتواصل معكما.",
"Wir benötigen weitere Angaben von Ihnen und melden uns bei Ihnen."
],
[
"جواز السفر أو بطاقة الهوية لكل من الزوجين",
"Reisepass oder Personalausweis beider Ehepartner"
],
[
"سؤال ما يشكل من الأحكام قبل إتمام العقد",
"Offene religiöse Fragen vor dem Abschluss klären"
],
[
"لا نسكن في المدينة نفسها، هل يمكن ذلك؟",
"Wir wohnen nicht in derselben Stadt. Ist das möglich?"
],
[
"تعذّر تحميل الحالة الآن. حاولا لاحقًا.",
"Der Status kann gerade nicht geladen werden. Bitte versuchen Sie es später erneut."
],
[
"تعذّر التشفير. افتح الصفحة عبر https.",
"Die Verschlüsselung ist fehlgeschlagen. Bitte öffnen Sie die Seite über https."
],
[
"حضور الزوجين والشاهدين (وولي الزوجة)",
"Braut, Bräutigam und Trauzeugen (und der Wali der Braut) sind anwesend"
],
[
"السلام عليكم، هذه بيانات عقد الزواج.",
"Guten Tag, hier sind die Daten zur Eheschließung."
],
[
"الخطوة الرابعة: الحضور وإتمام العقد",
"Schritt 4: Anwesenheit und Abschluss"
],
[
"يلزم الموافقة على استخدام البيانات.",
"Die Einwilligung zur Datenverwendung ist erforderlich."
],
[
"هل يُشترط الزواج المدني قبل العقد؟",
"Muss vor der Eheschließung eine standesamtliche Eheschließung erfolgen?"
],
[
"الخطوة الثانية: إملاء بيانات العقد",
"Schritt 2: Daten zur Eheschließung eintragen"
],
[
"تم استلام طلبكما. سنراجعه قريبًا.",
"Ihr Antrag ist eingegangen. Wir prüfen ihn in Kürze."
],
[
"صدرت الشهادة وأُرسلت إلى بريدكما.",
"Die Bescheinigung wurde ausgestellt und an Ihre E-Mail-Adresse gesendet."
],
[
"الخطوة الثالثة: المراجعة والموعد",
"Schritt 3: Prüfung und Termin"
],
[
"هل يمكن العقد عبر مكالمة فيديو؟",
"Ist eine Eheschließung per Videoanruf möglich?"
],
[
"شاهدان: هويتهما أو جواز سفرهما",
"Zwei Trauzeugen: Ausweis oder Reisepass"
],
[
"تشفير البيانات وتجهيز الإرسال",
"Daten verschlüsseln und Versand vorbereiten"
],
[
"تعذّر النسخ، حدّد النص وانسخه",
"Kopieren nicht möglich – bitte Text markieren und kopieren"
],
[
"كيف نحصل على موعد وكم ننتظر؟",
"Wie bekommen wir einen Termin und wie lange müssen wir warten?"
],
[
"الخطوة الأولى: جهّزا الوثائق",
"Schritt 1: Unterlagen vorbereiten"
],
[
"الحضور قبل الموعد بربع ساعة",
"Eine Viertelstunde vor dem Termin da sein"
],
[
"الشاهد الثاني: الاسم واللقب",
"Zweiter Zeuge: Vor- und Nachname"
],
[
"أكملا جميع الحقول المطلوبة.",
"Bitte füllen Sie alle Pflichtfelder aus."
],
[
"بيانات عقد الزواج (مشفّرة):",
"Daten zur Eheschließung (verschlüsselt):"
],
[
"ماذا لو لم يكن للزوجة ولي؟",
"Was, wenn die Braut keinen Wali (Vormund) hat?"
],
[
"الشاهد الأول: الاسم واللقب",
"Erster Zeuge: Vor- und Nachname"
],
[
"الشاهد الثاني: رقم الهوية",
"Zweiter Zeuge: Ausweisnummer"
],
[
"الشاهد الأول: رقم الهوية",
"Erster Zeuge: Ausweisnummer"
],
[
"التالي: المراجعة والموعد",
"Weiter: Prüfung und Termin"
],
[
"مودة للاستشارات الأسرية",
"Mawadda – Familienberatung"
],
[
"اسما الأب والأم للزوجين",
"Namen von Vater und Mutter beider Ehepartner"
],
[
"العنوان الحالي للزوجين",
"Aktuelle Anschrift beider Ehepartner"
],
[
"التالي: إملاء البيانات",
"Weiter: Daten eintragen"
],
[
"اكتبا رقم طلبكما (مثل ",
"Geben Sie Ihre Antragsnummer ein (z. B. "
],
[
"بأي لغة يُعقد القران؟",
"In welcher Sprache wird die Eheschließung durchgeführt?"
],
[
"إحضار الوثائق الأصلية",
"Originalunterlagen mitbringen"
],
[
"لإرسال الشهادة إليكما",
"Für den Versand der Bescheinigung"
],
[
"أسئلة شائعة عن العقد",
"Häufige Fragen zur Eheschließung"
],
[
"ما الوثائق المطلوبة؟",
"Welche Unterlagen werden benötigt?"
],
[
"لم تقدّما طلبًا بعد.",
"Sie haben noch keinen Antrag gestellt."
],
[
"طلبكما قيد المراجعة.",
"Ihr Antrag wird geprüft."
],
[
"تم تأكيد موعد العقد.",
"Der Termin der Eheschließung ist bestätigt."
],
[
"الحضور وإتمام العقد",
"Anwesenheit und Abschluss"
],
[
"يوم العقد، تذكّرا:",
"Am Tag der Eheschließung bitte beachten:"
],
[
"بيانات عقد الزواج ",
"Daten zur Eheschließung "
],
[
"المهر المتفق عليه",
"Vereinbarte Brautgabe (Mahr)"
],
[
"متابعة حالة الطلب",
"Antragsstatus verfolgen"
],
[
"التالي: يوم العقد",
"Weiter: Tag der Eheschließung"
],
[
"البريد الإلكتروني",
"E-Mail-Adresse"
],
[
"المراجعة والموعد",
"Prüfung und Termin"
],
[
"إرسال عبر واتساب",
"Per WhatsApp senden"
],
[
"اكتبا رقم الطلب.",
"Bitte geben Sie die Antragsnummer ein."
],
[
"من يصلح شاهدًا؟",
"Wer kann Trauzeuge sein?"
],
[
"تم استلام الطلب",
"Antrag eingegangen"
],
[
"تم تأكيد الموعد",
"Termin bestätigt"
],
[
"إملاء البيانات",
"Daten eintragen"
],
[
"تجهيز الوثائق",
"Unterlagen vorbereiten"
],
[
"البدء من جديد",
"Neu beginnen"
],
[
"تاريخ الميلاد",
"Geburtsdatum"
],
[
"بيانات الزوجة",
"Angaben zur Braut"
],
[
"إرسال بالبريد",
"Per E-Mail senden"
],
[
"ابدآ الخطوات",
"Schritte starten"
],
[
"الاسم واللقب",
"Vor- und Nachname"
],
[
"بيانات الزوج",
"Angaben zum Bräutigam"
],
[
"الولي والمهر",
"Wali und Brautgabe"
],
[
"قيد المراجعة",
"In Prüfung"
],
[
"صدرت الشهادة",
"Bescheinigung ausgestellt"
],
[
"أقسام المنصة",
"Bereiche der Plattform"
],
[
"آخر تحديث: ",
"Letzte Aktualisierung: "
],
[
"مسار الصفحة",
"Brotkrumen-Navigation"
],
[
"تتبّع طلبك",
"Antrag verfolgen"
],
[
"رسوم العقد",
"Gebühr"
],
[
"رقم طلبكما",
"Ihre Antragsnummer"
],
[
"رقم الهوية",
"Ausweisnummer"
],
[
"رقم الهاتف",
"Telefonnummer"
],
[
"عرض الحالة",
"Status anzeigen"
],
[
"اسم الولي",
"Name des Wali"
],
[
"تنزيل ملف",
"Datei herunterladen"
],
[
"رقم الطلب",
"Antragsnummer"
],
[
"اسم الأب",
"Name des Vaters"
],
[
"اسم الأم",
"Name der Mutter"
],
[
"الشاهدان",
"Trauzeugen"
],
[
"تم النسخ",
"Kopiert"
],
[
"الرئيسية",
"Startseite"
],
[
"الخطوات",
"Die Schritte"
],
[
"العنوان",
"Anschrift"
],
[
"الديانة",
"Religion"
],
[
"الإسلام",
"Islam"
],
[
"المهر",
"Brautgabe (Mahr)"
],
[
"رجوع",
"Zurück"
],
[
"عقود الزواج",
"Eheschließung (Nikah)"
],
[
"مودة",
"Mawadda"
],
[
"نسخ",
"Kopieren"
]
];
  const isDe = () => typeof LANG !== 'undefined' && LANG === 'de';
  /* section names / page titles in the current site language (de, en, fr) via the site's translation table; Arabic when none */
  const nm = a => (typeof LANG !== 'undefined' && LANG !== 'ar' && typeof look === 'function' && look(a)) || a;
  const tr = s => { if (!isDe()) return s; let o = String(s); for (const [a, b] of DE_MAP) o = o.split(a).join(b); return o; };
  const NK_PAGES = {nikah: 1, nikahdata: 1, track: 1};
  const MWP_DE = {home: 'Startseite', session: 'Ablauf der Sitzung', packages: 'Pakete', book: 'Termin buchen', limits: 'Was wir nicht anbieten', tools: 'Kostenlose Hilfsmittel', method: 'Unser Ansatz', about: 'Über uns', how: 'So arbeiten wir', services: 'Beratung und Pakete', courses: 'Kurse', library: 'Problembibliothek', quiz: 'Lerne dich kennen', advisor: 'Für Berater', faq: 'Häufige Fragen', nikah: 'Eheschließung', nikahdata: 'Daten zur Eheschließung', track: 'Antrag verfolgen', survey: 'Bedürfnis-Umfrage', discover: 'Entdecke deinen Persönlichkeitstyp'};
  const MWP_TITLE_DE = {nikah: 'Eheschließung (Nikah)', nikahdata: 'Daten zur Eheschließung', track: 'Antrag verfolgen'};

  const NIKAH_FAQ = [
    ['ما الوثائق المطلوبة؟', 'الزوج: جواز السفر أو بطاقة الهوية، شهادة عزوبية.\nالزوجة: جواز السفر أو بطاقة الهوية، شهادة عزوبية.\nالشاهدان: جواز سفر أو بطاقة هوية لكل منهما. وتُؤكَّد القائمة النهائية عند التواصل.'],
    ['كيف نحصل على موعد وكم ننتظر؟', 'قدّما الطلب هنا، فنراجعه ونتواصل معكما لتأكيد الموعد. ومدة الانتظار تتوقف على المواعيد المتاحة، وتُبلَّغان بها عند التواصل.'],
    ['ماذا لو لم يكن للزوجة ولي؟', 'تختلف أحكام الولاية في عقد الزواج باختلاف المذهب الفقهي المعتمد لدى الزوجين. لذا يلزم ذكر ذلك عند تقديم الطلب، مع بيان المذهب الفقهي للعروسين، لنرتّب العقد على الوجه الذي يوافقه.'],
    ['هل يُشترط الزواج المدني قبل العقد؟', 'يسمح القانون الألماني بذلك، ولا تحلّ شهادة العقد الدينية محلّ وثيقة الزواج المدني، فيُرجى مراجعة الجهات المختصة لإتمام إجراءاته.'],
    ['من يصلح شاهدًا؟', 'شروط الشهادة مسألة شرعية، فاسألا عالمًا موثوقًا. وإن لم تجدا شاهدين فاذكرا ذلك في الطلب وسنبحث معكما في الترتيب.'],
    ['هل يمكن العقد عبر مكالمة فيديو؟', 'لا نعدكما بذلك. الأصل حضور الزوجين والشاهدين، وأي استثناء يُبحث عند التواصل ويُسأل فيه أهل العلم.'],
    ['لا نسكن في المدينة نفسها، هل يمكن ذلك؟', 'اذكرا مدينتكما في الطلب، ونتفق معكما على الترتيب المناسب.'],
    ['بأي لغة يُعقد القران؟', 'اذكرا لغتكما المفضلة في الطلب ونتفق عليها عند التواصل.']
  ];
  let COURSES = [];
  const COURSES_N = 10;
  const KEYPREFIX = 'mw-code-';

  /* ---------- state ---------- */
  let LIB = null, ADV = null, loading = null, loadError = false;
  const flt = {stage: 'all', q: ''};
  const quiz = {i: 0, order: [], answers: [], done: false};

  const base = 'assets/mawadda/';
  function ensureData() {
    if (loading) return loading;
    loading = Promise.all([
      fetch(base + 'problems.json').then(r => { if (!r.ok) throw 0; return r.json(); }),
      fetch(base + 'advisor.json').then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => null),
      fetch(base + 'courses.json').then(r => r.ok ? r.json() : []).catch(() => [])
    ]).then(([p, a, c]) => { LIB = p; ADV = a; COURSES = c; loadError = false; })
      .catch(() => { loadError = true; loading = null; });
    return loading;
  }

  const lat = (k, o) => (typeof LAT === 'function' ? LAT(k, o) : '');
  const ic = k => (typeof secIcon === 'function' ? secIcon(k) : '');
  const rub = () => (typeof RUB === 'string' ? RUB : '');
  const stageName = id => (STAGES.find(s => s.id === id) || {}).t || '';

  /* ---------- pages: every tab is its own page ---------- */
  const MWP = {home: 'الرئيسية', about: 'من نحن', how: 'كيف نعمل', session: 'كيف تتم الجلسة', packages: 'الباقات', book: 'احجز موعدًا', limits: 'ما لا نقدمه', tools: 'أدوات مجانية', method: 'منهجنا', services: 'الخدمات والباقات', courses: 'الدورات', library: 'مكتبة المشكلات', quiz: 'اعرف نفسك', advisor: 'للمستشار', faq: 'أسئلة شائعة', nikah: 'عقود الزواج', nikahdata: 'بيانات عقد الزواج', track: 'تتبّع الطلب', discover: 'اكتشف نمط شخصيتك', survey: 'استبيان الاحتياجات'};
  const MWP_TITLE = {about: 'من نحن: المستشار ومنهجنا', how: 'كيف نعمل: الجلسة وحدود الخدمة والأسئلة', session: 'كيف تتم الجلسة؟', packages: 'الباقات والأسعار', book: 'احجز موعد استشارتك', limits: 'ما لا نقدمه', tools: 'أدوات أسرية مجانية للتحميل', method: 'منهجنا في الإرشاد الأسري', services: 'الاستشارات الأسرية والباقات', courses: 'الدورات التدريبية', library: 'مكتبة المشكلات ورحلة الأسرة', quiz: 'اعرف نفسك: أسلوبك في التعامل', advisor: 'للمستشار الأسري', faq: 'أسئلة شائعة', nikah: 'عقود الزواج', nikahdata: 'بيانات عقد الزواج', track: 'تتبّع الطلب', discover: 'اكتشف نمط شخصيتك', survey: 'استبيان الاحتياجات: ما الذي يحتاجه كل منا؟'};
  const MWP_GO = {'mw-for': 'home', 'mw-about': 'about', 'mw-services': 'services', 'mw-courses': 'courses', 'mw-stages': 'library', 'mw-problems': 'library', 'mw-quiz': 'quiz', 'mw-advisor': 'advisor', 'mw-faq': 'how', 'mw-session': 'how', 'mw-limits': 'how', 'mw-packages': 'services', 'mw-method': 'about', 'mw-nikah': 'nikah'};
  /* two-level navigation: a few main sections, each with its own sub-pages */
  const MW_GROUPS = [
    {id: 'services', t: 'الخدمات', pages: ['services', 'courses', 'nikah']},
    {id: 'tools', t: 'اختبارات وأدوات', pages: ['quiz', 'survey', 'library', 'tools']},
    {id: 'about', t: 'عن مودة', pages: ['about', 'how']}
  ];
  const MW_EXTRA_GROUP = {nikahdata: 'services', track: 'services', advisor: 'about'};
  window.MW_ALIAS = {packages: ['services', 'mw-packages'], method: ['about', 'mw-method'], session: ['how', 'mw-session'], limits: ['how', 'mw-limits'], faq: ['how', 'mw-faq']};
  const mwGroupOf = pg => { const g = MW_GROUPS.find(x => x.pages.includes(pg)); return g ? g.id : (MW_EXTRA_GROUP[pg] || ''); };
  window.MW_NAV = {groups: MW_GROUPS, groupOf: mwGroupOf, hash: k => (k === 'home' ? 'mawadda' : 'mawadda-' + k)};
  let curPage = 'home';

  const SEC = {
    for: () => `
      <section class="block" id="mw-for"><div class="wrap">
        <div class="sec-head"><div>${ic('people')}<h2>لمن مودة؟</h2><div class="flourish">${rub()}${rub()}</div>
          <p>لكل مرحلة من مراحل الأسرة طريق واضح، ولكل سؤال جهة تجيب عنه.</p></div></div>
        <div class="mw-cards mw-for">
          <div class="mw-card"><span class="mw-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2.2 5.2-5.2 2.2 2.2-5.2z"/><circle cx="12" cy="12" r=".6"/></svg></span><h3>المقبلون على الزواج</h3><p>اعرف نفسك، وحدّد معاييرك، وتعلّم كيف تختار بوعي.</p></div>
          <div class="mw-card"><span class="mw-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="15" r="5.6"/><path d="M8.6 5.2l1.5-2.2h3.8l1.5 2.2-3.4 3.4z"/><path d="M8.6 5.2h6.8"/></svg></span><h3>المخطوبون</h3><p>اتفقا على التوقعات والحدود قبل العقد، لا بعده.</p></div>
          <div class="mw-card"><span class="mw-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-10.4A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.5c0 5.8-7.5 10.4-7.5 10.4z"/></svg></span><h3>الأزواج</h3><p>تواصل أفضل، وخلاف أهدأ، ومودة تتجدد.</p></div>
          <div class="mw-card"><span class="mw-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.6" cy="6.4" r="2.1"/><path d="M2.6 19.5v-4.4a3 3 0 0 1 6 0v4.4"/><circle cx="18.4" cy="6.4" r="2.1"/><path d="M15.4 19.5v-4.4a3 3 0 0 1 6 0v4.4"/><circle cx="12" cy="12.4" r="1.6"/><path d="M10.2 19.5v-2.1a1.8 1.8 0 0 1 3.6 0v2.1"/></svg></span><h3>الآباء والأمهات</h3><p>من الحمل إلى المراهقة: تربية بحزم ودفء، في الوطن وفي المهجر.</p></div>
          <div class="mw-card"><span class="mw-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7.5" width="18" height="12.5" rx="2.2"/><path d="M9 7.5V5.6A1.6 1.6 0 0 1 10.6 4h2.8A1.6 1.6 0 0 1 15 5.6v1.9"/><path d="M3 13.2h18"/><path d="M10.5 13.2v1.6h3v-1.6"/></svg></span><h3>المستشارون والمدربون</h3><p>إطار مهني وأخلاقي وأدوات تدريب عملية.</p></div>
        </div>
      </div></section>
    `,
    services: () => `
      <section class="block alt" id="mw-services"><div class="wrap">
        <div class="sec-head"><div>${ic('services')}<h2>الاستشارات الأسرية</h2><div class="flourish">${rub()}${rub()}</div>
          <p>جلسات فردية أو للزوجين، يُتفق على شكلها وموعدها عند التواصل. يُرسَل الطلب عبر واتساب أو البريد.</p></div></div>
        <div class="mw-cards">
          ${SERVICES.map(v => `<div class="mw-card"><h3>${esc(v[0])}</h3><p>${esc(v[1])}</p>
            <button type="button" class="btn small" data-session data-topic="${esc(v[2])}">اطلب هذه الاستشارة</button></div>`).join('')}
        </div>
      </div></section>
    `,
    courses: () => `
      <section class="block" id="mw-courses"><div class="wrap">
        <div class="sec-head"><div>${ic('courses')}<h2>الدورات التدريبية</h2><div class="flourish">${rub()}${rub()}</div>
          <p>لكل دورة وحدات تدريبية، وورش عمل تطبيقية، وكتاب خاص بها. المحتوى مغلق ولا يُفتح إلا للمشتركين برمز الدخول.</p></div></div>
        <div class="mw-courses" id="mwCourses"><p class="mw-loading">جارٍ التحميل…</p></div>
        <div class="mw-how">
          <h3>كيف تعمل الدورات؟</h3>
          <ol>
            <li><strong>اشترك</strong> في الدورة التي تناسبك بإرسال طلبك.</li>
            <li><strong>استلم رمز الدخول</strong> الخاص بك بعد تأكيد الاشتراك.</li>
            <li><strong>افتح الدورة</strong> بالرمز: دروسها وورش عملها وكتابها.</li>
          </ol>
          <button type="button" class="btn small" data-mw-unlock="">لدي رمز دخول</button>
        </div>
      </div></section>
    `,
    stages: () => `
      <section class="block alt" id="mw-stages"><div class="wrap">
        <div class="sec-head"><div>${ic('journey')}<h2>رحلة الأسرة (مجانًا)</h2><div class="flourish">${rub()}${rub()}</div>
          <p>خمس مراحل تمرّ بها كل أسرة، ولكل مرحلة تحدياتها وأدواتها. اختر مرحلتك لتصل إلى مشكلاتها وحلولها.</p></div></div>
        <div class="mw-stages">
          ${STAGES.map((s, i) => `<button type="button" class="mw-stage" data-mw-stage="${s.id}">
            <span class="mw-stage-n" aria-hidden="true">${i + 1}</span>
            <span class="mw-stage-t">${esc(s.t)}</span>
            <span class="mw-stage-d">${esc(s.d)}</span>
            <span class="mw-stage-c" data-mw-count="${s.id}"></span></button>`).join('')}
        </div>
      </div></section>
    `,
    problems: () => `
      <section class="block" id="mw-problems"><div class="wrap">
        <div class="sec-head"><div>${ic('library')}<h2>مكتبة المشكلات الأسرية</h2><div class="flourish">${rub()}${rub()}</div>
          <p>لكل مشكلة: كيف تظهر، وما أسبابها، وخطوات عملية للحل، وما يجب تجنّبه، ومتى تطلب مختصًا.</p></div></div>
        <div class="mw-tools">
          <div class="mw-chips" role="group" aria-label="تصفية حسب المرحلة">
            <button type="button" class="mw-chip" data-mw-filter="all" aria-pressed="true">الكل</button>
            ${STAGES.map(s => `<button type="button" class="mw-chip" data-mw-filter="${s.id}" aria-pressed="false">${esc(s.t)}</button>`).join('')}
          </div>
          <label class="mw-search"><span class="sr-only">ابحث في المشكلات</span>
            <input type="search" id="mwSearch" placeholder="ابحث: «الغيرة»، «المال»، «الشاشات»…" autocomplete="off"></label>
        </div>
        <p class="mw-count" id="mwCount" aria-live="polite"></p>
        <div class="mw-list" id="mwList"><p class="mw-loading">جارٍ تحميل المكتبة…</p></div>
      </div></section>
    `,
    quiz: () => `
      <section class="block" id="mw-quiz"><div class="wrap">
        <div class="sec-head"><div>${ic('quiz')}<h2>اعرف نفسك: أسلوبك في التعامل</h2><div class="flourish">${rub()}${rub()}</div>
          <p>اثنا عشر سؤالًا قصيرًا تكشف أسلوبك الغالب بين أربعة أساليب، وما تحتاجه، وما قد يتعبك ويتعب شريكك، وكيف تتفاهم مع من يختلف عنك.</p></div></div>
        <div class="mw-quiz" id="mwQuiz"></div>
        <div class="mw-note"><strong>تنبيه:</strong> هذا الاختبار أداة تدريبية مبسّطة مأخوذة من فصل «أنماط الشخصيات» في كتاب «فن إدارة الحياة الزوجية»، وليس تشخيصًا علميًا. هو للفهم لا للحكم؛ فلا تضع نفسك أو شريكك في خانة وتغلق الباب، فالناس أعقد من أي تصنيف.</div>

        ${TYPES_HTML()}

        <div class="mw-pair" id="mwPair">
          <h3>قارن بين نمطين</h3>
          <p>ماذا يحدث حين يلتقي أسلوبان؟ اختر نمطك ونمط شريكك (أو خطيبك) لتعرف مواضع التكامل ومواضع الاحتكاك.</p>
          <div class="mw-pair-sel">
            <label><span>نمطي</span><select id="mwA">${STYLE_KEYS.map(k => `<option value="${k}">${STYLES[k].name} (${STYLES[k].sub})</option>`).join('')}</select></label>
            <label><span>نمط شريكي</span><select id="mwB">${STYLE_KEYS.map(k => `<option value="${k}">${STYLES[k].name} (${STYLES[k].sub})</option>`).join('')}</select></label>
          </div>
          <div class="mw-pair-out" id="mwPairOut" aria-live="polite"></div>
        </div>

        <div class="mw-who">
          <h3>من هو الشريك الذي يناسبني؟</h3>
          <ul>
            <li><strong>التشابه الكامل ليس شرطًا للسعادة.</strong> فأثر تشابه سمات الشخصية في الرضا الزوجي يبدو محدودًا، بينما تلعب طريقة التعامل مع الخلاف والتقدير المتبادل دورًا أكبر.</li>
            <li><strong>السؤال الأهم:</strong> ليس «هل نختلف؟» فنحن نختلف حتمًا، بل «كيف نتعامل مع اختلافنا؟».</li>
            <li><strong>ما الذي تفعله إذن؟</strong> اكتب خمس صفات لا تتنازل عنها (القيم والدين والأمانة والاحترام…) وخمسًا تستطيع المرونة فيها، ثم قارن بها من تتعرف عليه.</li>
          </ul>
          <div class="mw-who-actions">
            <button type="button" class="btn small" data-mw-open="choice-02">معايير اختيار الشريك</button>
            <button type="button" class="btn small" data-mw-open="choice-07">أسئلة أساسية قبل الاتفاق</button>
            <button type="button" class="btn small" data-mw-open="choice-08">علامات تحذير</button>
          </div>
        </div>
      </div></section>
    `,
    advisor: () => `
      <section class="block" id="mw-advisor"><div class="wrap">
        <div class="sec-head"><div>${ic('advisor')}<h2>للمستشار الأسري</h2><div class="flourish">${rub()}${rub()}</div>
          <p>إطار عملي لمن يعمل في الاستشارة الأسرية أو يتدرب عليها: مراحل الجلسة، والمهارات، وأخلاقيات المهنة، ومتى تُحيل.</p></div></div>
        <div id="mwAdvisor"><p class="mw-loading">جارٍ التحميل…</p></div>
      </div></section>
    `,
    faq: () => `
      <section class="block" id="mw-faq"><div class="wrap">
        <div class="sec-head"><div>${ic('faq')}<h2>أسئلة شائعة</h2><div class="flourish">${rub()}${rub()}</div></div></div>
        <div class="mw-faq">
          ${FAQ.map(f => `<details class="mw-acc"><summary>${esc(f[0])}</summary><div class="mw-acc-b"><p>${esc(f[1])}</p></div></details>`).join('')}
        </div>
      </div></section>
    `,
    help: () => `
      <section class="block" id="mw-help"><div class="wrap">
        <div class="mw-help">
          <div>
            ${ic('help')}<h2>هل تحتاج إلى استشارة؟</h2><div class="flourish">${rub()}${rub()}</div>
            <p>أرسل طلبك وسنتواصل معك لتحديد موعد مناسب.</p>
            <button type="button" class="btn gold" data-session>اطلب استشارة أسرية</button>
          </div>
          <div class="mw-safety" role="note">
            <h3>سلامتك أولًا</h3>
            <p>هذه المنصة تثقيفية وتدريبية، ولا تغني عن استشارة مختص أسري أو نفسي أو طبي أو قانوني أو شرعي.</p>
            <ul>
              <li>إن كنت تتعرض لعنف أو تهديد، أو تخاف على سلامتك أو سلامة أطفالك، فاتصل فورًا برقم الطوارئ في بلدك. في ألمانيا: <bdi dir="ltr">110</bdi> أو <bdi dir="ltr">112</bdi>، وخط مساعدة النساء المعنّفات <bdi dir="ltr"><bdi dir="ltr">116 016</bdi></bdi> (على مدار الساعة).</li>
              <li>إن راودتك أفكار بإيذاء نفسك، فاطلب مساعدة فورية من الطوارئ أو من شخص تثق به.</li>
              <li>للأحكام الشرعية (الطلاق، الحضانة، النفقة…) راجع عالمًا موثوقًا.</li>
            </ul>
          </div>
        </div>
      </div></section>
    `,
  };

  const WIZ = {cfv: {}, step: 1, ref: '', checks: {}, f: {groom: '', bride: '', gdob: '', bdob: '', email: '', phone: '', city: '', when: '', notes: ''}, err: ''};
  const WZ_STEPS = ['تجهيز الوثائق', 'إملاء البيانات', 'المراجعة والموعد', 'الحضور وإتمام العقد'];

  const NIKAH0 = () => `
      <div class="mw-nk">
        <div class="mw-nk-top"><div class="wrap mw-nk-herogrid">
          <div class="mw-nk-arch" aria-hidden="true">
            <svg viewBox="0 0 400 560" focusable="false">
              <defs><linearGradient id="mwArch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--band)"/><stop offset="1" style="stop-color:var(--band-deep)"/></linearGradient>
                <pattern id="mwPat" width="60" height="60" patternUnits="userSpaceOnUse"><g fill="none" stroke="#D9B964" stroke-opacity=".28" stroke-width="1.5"><rect x="10" y="10" width="40" height="40"/><rect x="10" y="10" width="40" height="40" transform="rotate(45 30 30)"/></g></pattern></defs>
              <path d="M10 540V230C10 120 120 50 200 18C280 50 390 120 390 230V540Z" fill="url(#mwArch)"/>
              <path d="M10 540V230C10 120 120 50 200 18C280 50 390 120 390 230V540Z" fill="url(#mwPat)"/>
              <g fill="none" stroke="#D9B964" stroke-width="3" stroke-linejoin="round"><rect x="110" y="190" width="180" height="180" rx="6"/><rect x="110" y="190" width="180" height="180" rx="6" transform="rotate(45 200 280)"/><circle cx="200" cy="280" r="84" stroke-width="2" opacity=".55"/></g>
              <path d="M200 340C150 306 158 262 182 262C193 262 200 270 200 277C200 270 207 262 218 262C242 262 250 306 200 340Z" fill="#D9B964"/>
              <path d="M200 210a20 20 0 1 0 17 28a16 16 0 1 1-17-28Z" fill="#D9B964" transform="translate(0 -10)"/>
              <rect x="10" y="540" width="380" height="10" fill="#D9B964"/>
            </svg>
          </div>
          <div class="mw-nk-herotext">
            <p class="mw-nk-eyebrow">مودة للاستشارات الأسرية</p>
            <h2>عقود الزواج</h2>
            <div class="mw-nk-line" aria-hidden="true"></div>
            <p>أربع خطوات واضحة من تجهيز الوثائق إلى يوم العقد. قدّما طلبكما، وستحصلان على رقم للطلب تتابعان به حالته في أي وقت.</p>
            <div class="mw-nk-btns"><button type="button" class="mw-nk-btn solid" data-wz-goto="1">ابدآ الخطوات</button><a class="mw-nk-btn" href="#mawadda-track" data-go="mawadda-track">تتبّع طلبك</a></div>
          </div>
        </div></div>
        <div class="mw-nk-sec alt" id="mw-wiz"><div class="wrap">
          <h3 class="mw-nk-t">${ic('steps')}الخطوات</h3>
          <div id="mwWiz"></div>
        </div></div>
        <div class="mw-nk-sec"><div class="wrap">
          <h3 class="mw-nk-t">${ic('fee')}رسوم العقد</h3>
          <div class="mw-nk-fee"><strong dir="ltr">150 €</strong><span>رسوم إجراء عقد الزواج وإصدار الشهادة. تُؤكَّد طريقة السداد عند تأكيد الموعد.</span></div>
        </div></div>
        <div class="mw-nk-sec alt"><div class="wrap">
          <h3 class="mw-nk-t">${ic('faq')}أسئلة شائعة عن العقد</h3>
          <div class="mw-nk-faq">
            ${NIKAH_FAQ.map(f => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1]).replace(/\n/g, '<br>')}</p></details>`).join('')}
          </div>
        </div></div>
        <div class="mw-nk-frieze" aria-hidden="true"></div>
      </div>`;

  /* ---------- marriage-contract data form -> encrypted package for the issuer ---------- */
  const fld = (n, l, o = {}) => `<label class="mw-wz-f${o.full ? ' full' : ''}"><span>${l}${o.opt ? '' : ' *'}</span><input data-cf="${n}" ${o.type ? `type="${o.type}"` : ''} ${o.ltr ? 'dir="ltr"' : ''} value="${esc((WIZ.cfv && WIZ.cfv[n]) || o.val || '')}" autocomplete="off"></label>`;
  const personFields = (k, t) => `<fieldset class="mw-cf-set"><legend>${t}</legend><div class="mw-wz-form">
      ${fld(k + '.name', 'الاسم واللقب')}${fld(k + '.dob', 'تاريخ الميلاد', {type: 'date', ltr: 1})}
      ${fld(k + '.id', 'رقم الهوية', {ltr: 1})}${fld(k + '.addr', 'العنوان')}
      ${fld(k + '.father', 'اسم الأب')}${fld(k + '.mother', 'اسم الأم')}
      ${fld(k + '.religion', 'الديانة', {val: 'الإسلام'})}</div></fieldset>`;
  const certFormInner0 = () => `<div class="mw-cf">
      <p class="mw-wz-lead">املآ البيانات بدقة، فتُطبع كما هي في شهادة عقد الزواج. تُشفَّر البيانات في جهازك قبل الإرسال، ولا يفتحها إلا مصدِر الشهادة. تُصدَر الشهادة من مودة وحدها بعد إتمام العقد، وتُرسَل إلى الزوجين.</p>
      <div id="mwCf">
        ${personFields('groom', 'بيانات الزوج')}${personFields('bride', 'بيانات الزوجة')}
        <fieldset class="mw-cf-set"><legend>الشاهدان</legend><div class="mw-wz-form">
          ${fld('w1.name', 'الشاهد الأول: الاسم واللقب')}${fld('w1.id', 'الشاهد الأول: رقم الهوية', {ltr: 1})}
          ${fld('w2.name', 'الشاهد الثاني: الاسم واللقب')}${fld('w2.id', 'الشاهد الثاني: رقم الهوية', {ltr: 1})}</div></fieldset>
        <fieldset class="mw-cf-set"><legend>الولي والمهر</legend><div class="mw-wz-form">
          ${fld('wali', 'اسم الولي (إن وُجد)', {opt: 1})}${fld('mahr', 'المهر')}${fld('notes', 'ملاحظات: المذهب الفقهي للعروسين، حال الولي…', {full: 1, opt: 1})}</div></fieldset>
        <fieldset class="mw-cf-set"><legend>لإرسال الشهادة إليكما</legend><div class="mw-wz-form">
          ${fld('email', 'البريد الإلكتروني', {type: 'email', ltr: 1})}${fld('phone', 'رقم الهاتف', {type: 'tel', ltr: 1, opt: 1})}</div></fieldset>
        <label class="mw-wz-list"><span style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" data-cf-consent style="width:20px;height:20px;flex:none;accent-color:var(--accent)"> <span>أوافق على استخدام هذه البيانات لإصدار الشهادة، وقد أخذتُ موافقة جميع الأشخاص المذكورين.</span></span></label>
        <p class="mw-wz-err" id="mwCfErr" role="alert"></p>
        <div class="mw-wz-act"><button type="button" class="mw-nk-btn solid" data-cf-submit>تشفير البيانات وتجهيز الإرسال</button></div>
      </div>
      <div id="mwCfOut" hidden></div>
    </div>`;
  const NIKAH = () => tr(NIKAH0());
  const certFormInner = () => tr(certFormInner0());
  const TRACK = () => tr(TRACK0());
  const CERTFORM = () => `<div class="mw-nk-sec"><div class="wrap">${certFormInner()}</div></div>`;

  const b64e = u => btoa(String.fromCharCode(...new Uint8Array(u)));
  async function cfEncrypt(obj) {
    if (!window.crypto || !crypto.subtle) throw new Error('nocrypto');
    const pub = await (await fetch(base + 'cert-pub.json')).json();
    const rk = await crypto.subtle.importKey('jwk', pub, {name: 'RSA-OAEP', hash: 'SHA-256'}, false, ['encrypt']);
    const ak = await crypto.subtle.generateKey({name: 'AES-GCM', length: 256}, true, ['encrypt']);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const c = await crypto.subtle.encrypt({name: 'AES-GCM', iv}, ak, new TextEncoder().encode(JSON.stringify(obj)));
    const k = await crypto.subtle.encrypt({name: 'RSA-OAEP'}, rk, await crypto.subtle.exportKey('raw', ak));
    return btoa(JSON.stringify({v: 1, k: b64e(k), iv: b64e(iv), c: b64e(c)}));
  }
  async function cfSubmit(root) {
    const g = n => ((root.querySelector(`[data-cf="${n}"]`) || {}).value || '').trim();
    const person = k => ({name: g(k + '.name'), dob: g(k + '.dob'), id: g(k + '.id'), addr: g(k + '.addr'), father: g(k + '.father'), mother: g(k + '.mother'), religion: g(k + '.religion')});
    const d = {ref: 'MW-' + Array.from(crypto.getRandomValues(new Uint8Array(5)), n => '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'[n % 32]).join(''),
      groom: person('groom'), bride: person('bride'), witnesses: [{name: g('w1.name'), id: g('w1.id')}, {name: g('w2.name'), id: g('w2.id')}],
      wali: g('wali'), mahr: g('mahr'), notes: g('notes'), contact: {email: g('email'), phone: g('phone')}};
    const err = $('#mwCfErr', root);
    const miss = [d.groom, d.bride].some(p => Object.values(p).some(v => !v)) || d.witnesses.some(w => !w.name || !w.id) || !d.mahr || !d.contact.email;
    if (miss) { err.textContent = tr('أكملا جميع الحقول المطلوبة.'); return; }
    if (!$('[data-cf-consent]', root).checked) { err.textContent = tr('يلزم الموافقة على استخدام البيانات.'); return; }
    err.textContent = '';
    let pack;
    try { pack = await cfEncrypt(d); } catch (e) { err.textContent = tr('تعذّر التشفير. افتح الصفحة عبر https.'); return; }
    const out = $('#mwCfOut', root), c = state.contact;
    out.hidden = false; $('#mwCf', root).hidden = true;
    out.innerHTML = tr(`<div class="mw-wz-card"><div class="mw-wz-ref"><span>رقم طلبكما</span><strong dir="ltr">${d.ref}</strong><small>احتفظا به. الرسالة أدناه مشفّرة ولا يقرؤها غير مصدِر الشهادة.</small></div>
      <p class="mw-wz-lead">أرسلا الرسالة المشفّرة، وسنراجعها ونتواصل معكما. وتصلكما الشهادة بعد إتمام العقد.</p>
      <textarea class="mw-cf-pack" readonly dir="ltr">${pack}</textarea>
      <div class="mw-wz-act">
        ${c.email ? '<button type="button" class="mw-nk-btn solid" data-cf-send="mail">إرسال بالبريد</button>' : ''}
        ${c.whatsapp ? '<button type="button" class="mw-nk-btn" data-cf-send="wa">إرسال عبر واتساب</button>' : ''}
        <button type="button" class="mw-nk-btn" data-cf-copy>نسخ</button>
        <button type="button" class="mw-nk-btn" data-cf-dl>تنزيل ملف</button></div></div>`);
    out.dataset.pack = pack; out.dataset.ref = d.ref;
    WIZ.ref = d.ref; WIZ.f.groom = d.groom.name;
    if ($('#mwWiz', root)) out.querySelector('.mw-wz-act').insertAdjacentHTML('beforeend', tr('<button type="button" class="mw-nk-btn solid" data-wz-goto="3">التالي: المراجعة والموعد</button>'));
    out.scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  const TRK_STEPS = [['received', 'تم استلام الطلب'], ['review', 'قيد المراجعة'], ['confirmed', 'تم تأكيد الموعد'], ['issued', 'صدرت الشهادة']];
  const TRK_MSG = {received: 'تم استلام طلبكما. سنراجعه قريبًا.', review: 'طلبكما قيد المراجعة.', need: 'نحتاج إلى معلومات إضافية منكما، وسنتواصل معكما.', confirmed: 'تم تأكيد موعد العقد.', issued: 'صدرت الشهادة وأُرسلت إلى بريدكما.'};
  const TRACK0 = () => `<div class="mw-nk-sec"><div class="wrap mw-cf">
      <p class="mw-wz-lead">اكتبا رقم طلبكما (مثل <b dir="ltr">MW-XXXXX</b>) لتعرفا حالته. تُحدَّث الحالة يدويًا، فقد تتأخر قليلًا عن الواقع.</p>
      <div class="mw-wz-card"><div class="mw-wz-form"><label class="mw-wz-f full"><span>رقم الطلب</span><input id="mwTrkRef" dir="ltr" autocapitalize="characters" placeholder="MW-XXXXX" value="${esc(WIZ.ref || '')}"></label></div>
      <div class="mw-wz-act"><button type="button" class="mw-nk-btn solid" data-trk-go>عرض الحالة</button></div>
      <div id="mwTrkOut" aria-live="polite"></div></div></div></div>`;
  async function trkCheck(root) {
    const out = $('#mwTrkOut', root), ref = (($('#mwTrkRef', root) || {}).value || '').replace(/[\s-]/g, '').toUpperCase();
    if (!ref) { out.innerHTML = tr('<p class="mw-wz-err">اكتبا رقم الطلب.</p>'); return; }
    try {
      const db = await (await fetch(base + 'status.json', {cache: 'no-cache'})).json();
      const h = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ref))), b => b.toString(16).padStart(2, '0')).join('');
      const r = db[h];
      if (!r) { out.innerHTML = tr('<p class="mw-wz-lead">لا توجد حالة لهذا الرقم بعد. قد لا يكون طلبكما وصلنا، أو لم تُحدَّث حالته. تأكدا من الرقم، أو تواصلا معنا.</p>'); return; }
      const idx = TRK_STEPS.findIndex(x => x[0] === r.s);
      out.innerHTML = tr(`<ol class="mw-wz-bar">${TRK_STEPS.map((t, i) => `<li class="${i < idx ? 'done' : i === idx ? 'on' : ''}"><button type="button" disabled><b>${i <= idx ? '✓' : i + 1}</b><span>${t[1]}</span></button></li>`).join('')}</ol>
        <p class="mw-wz-lead"><b>${esc(TRK_MSG[r.s] || '')}</b>${(isDe() && r.nd) || (!isDe() && r.n) ? '<br>' + esc(isDe() ? r.nd : r.n) : ''}<br><small>آخر تحديث: ${esc(r.d || '')}</small></p>`);
    } catch (e) { out.innerHTML = tr('<p class="mw-wz-err">تعذّر تحميل الحالة الآن. حاولا لاحقًا.</p>'); }
  }

  /* ---------- needs survey (men / women) ---------- */
  const SV_NEEDS = {
    m: ['الاحترام والتقدير', 'الثناء والتشجيع على جهدي', 'السكينة والراحة في البيت', 'الثقة والدعم في قراراتي', 'القرب العاطفي والحميمية', 'وقت خاص بي دون ضغط', 'الصدق والوضوح بيننا', 'تفهّم ضغوط العمل والمسؤولية', 'المشاركة في تدبير شؤون البيت', 'الاحتواء عند الغضب أو الخطأ'],
    f: ['الاحترام والتقدير', 'الأمان العاطفي والطمأنينة', 'الاستماع والاهتمام بما أقول', 'الكلمة الطيبة والعبارات الحانية', 'المشاركة في القرارات', 'الاستقرار المادي والنفقة', 'وقت خاص نقضيه معًا', 'العون في البيت وتربية الأبناء', 'الصدق والوضوح بيننا', 'الاحتواء والصبر عند الخلاف']
  };
  const SV = {step: 0, role: '', own: ['', '', ''], picks: [], res: null, cnt: null};
  const SV_CODE = r => 'sv-' + r + '-';
  const SURVEY = () => `
    <section class="block"><div class="wrap">
      <div class="sec-head"><div>${ic('quiz')}<h2>استبيان الاحتياجات</h2><div class="flourish">${rub()}${rub()}</div>
        <p>ثلاث خطوات قصيرة. اكتب أهم ما تحتاجه من شريكك، ثم صوّت على ما يقترحه فريق مودة، وشاهد النتيجة في النهاية.</p></div></div>
      <p class="mw-sv-anon">🔒 مجهول الهوية (Anonym): لا اسم، لا بريد، لا تسجيل، ولا نربط تصويتك بك.</p>
      <div class="mw-sv" id="mwSurvey"></div>
    </div></section>`;
  function svBar() {
    return `<ol class="mw-wz-bar">${['من أنت؟', 'احتياجاتك', 'التصويت', 'النتيجة'].map((t, i) => `<li class="${i < SV.step ? 'done' : i === SV.step ? 'on' : ''}"><button type="button" disabled><b>${i < SV.step ? '✓' : i + 1}</b><span>${t}</span></button></li>`).join('')}</ol>`;
  }
  /* participants = votes / 3 (every participant casts exactly three votes) */
  const svPeople = n => Math.round((n || 0) / 3);
  const svCountHtml = () => {
    const c = SV.cnt; if (!c) return '';
    const tot = (c.m || 0) + (c.f || 0); if (tot < 1) return '';
    return `<p class="mw-sv-count" role="status"><span class="mw-sv-count-n">${tot}</span><span class="mw-sv-count-t">${tot === 1 ? 'مشارك' : 'مشاركين'} في الاستبيان حتى الآن<small>${c.m || 0} من الرجال · ${c.f || 0} من النساء</small></span></p>`;
  };
  function svCounts(root) {
    if (SV.cnt && SV.cnt.at && Date.now() - SV.cnt.at < 60000) return;
    const code = typeof GC_CODE !== 'undefined' ? GC_CODE : ''; if (!code) return;
    const one = (r, i) => fetch(`https://${code}.goatcounter.com/counter/${SV_CODE(r)}${i}.json`).then(x => x.ok ? x.json() : null).then(d => d ? parseInt(String(d.count).replace(/\D/g, ''), 10) || 0 : 0).catch(() => 0);
    Promise.all(['m', 'f'].map(r => Promise.all(SV_NEEDS[r].map((_, i) => one(r, i))).then(a => svPeople(a.reduce((x, y) => x + y, 0)))))
      .then(([m, f]) => { SV.cnt = {m, f, at: Date.now()}; if (document.body.contains(root) && (SV.step === 0 || SV.step === 3)) renderSurvey(root); });
  }
  function renderSurvey(root) {
    const box = $('#mwSurvey', root); if (!box) return;
    const list = SV_NEEDS[SV.role] || [];
    let h = svBar() + svCountHtml();
    if (SV.step === 0) {
      h += `<p class="mw-wz-lead">اختر ما ينطبق عليك لنعرض عليك الاحتياجات المناسبة.</p>
        <div class="mw-sv-roles"><button type="button" class="mw-opt" data-sv-role="m"><b>أنا رجل</b><span>ما الذي أحتاجه من زوجتي؟</span></button>
        <button type="button" class="mw-opt" data-sv-role="f"><b>أنا امرأة</b><span>ما الذي أحتاجه من زوجي؟</span></button></div>`;
    } else if (SV.step === 1) {
      h += `<p class="mw-wz-lead">اذكر <b>أهم ثلاث احتياجات</b> لك من شريك الحياة، بكلماتك أنت.</p>
        <div class="mw-sv-own">${[0, 1, 2].map(i => `<label>الاحتياج ${['الأول', 'الثاني', 'الثالث'][i]}<input type="text" maxlength="90" data-sv-own="${i}" value="${esc(SV.own[i])}" placeholder="مثال: أن أشعر بالاحترام"></label>`).join('')}</div>
        <p class="mw-wz-err" id="mwSvErr" role="alert"></p>
        <div class="mw-q-nav"><button type="button" class="btn small" data-sv-go="0">السابق</button><button type="button" class="btn" data-sv-go="2">التالي: التصويت</button></div>`;
    } else if (SV.step === 2) {
      h += `<p class="mw-wz-lead">هذه <b>عشرة احتياجات</b> يقترحها فريق مودة. اختر <b>ثلاثة</b> منها تراها الأهم لك (<span id="mwSvCnt">${SV.picks.length}</span>/3).</p>
        <div class="mw-sv-list">${list.map((t, i) => `<button type="button" class="mw-opt${SV.picks.includes(i) ? ' on' : ''}" data-sv-pick="${i}" aria-pressed="${SV.picks.includes(i)}"><span class="mw-sv-n">${i + 1}</span>${esc(t)}</button>`).join('')}</div>
        <div class="mw-q-nav"><button type="button" class="btn small" data-sv-go="1">السابق</button><button type="button" class="btn" data-sv-go="3"${SV.picks.length === 3 ? '' : ' disabled'}>أرسل صوتي وأرِني النتيجة</button></div>`;
    } else {
      const res = SV.res, tot = res ? res.reduce((a, b) => a + b, 0) : 0;
      h += `<p class="mw-wz-lead">شكرًا لمشاركتك. هذه نتيجتك ونتيجة المشاركين ${SV.role === 'm' ? 'من الرجال' : 'من النساء'}.</p>
        <h3 class="mw-sv-h">احتياجاتك التي كتبتها</h3><ul class="mw-sv-mine">${SV.own.filter(Boolean).map(t => `<li>${esc(t)}</li>`).join('') || '<li>لم تكتب احتياجات.</li>'}</ul>
        <h3 class="mw-sv-h">نتيجة التصويت</h3>
        ${res === null ? '<p class="mw-loading">جارٍ تحميل النتيجة…</p>' : tot > 0 ? `<ol class="mw-sv-res">${list.map((t, i) => ({t, i, v: res[i]})).sort((a, b) => b.v - a.v).map(r => `<li class="${SV.picks.includes(r.i) ? 'mine' : ''}"><span class="mw-sv-t">${esc(r.t)}${SV.picks.includes(r.i) ? ' <em>اختيارك</em>' : ''}</span><span class="mw-sv-bar"><i style="width:${Math.round(r.v * 100 / tot)}%"></i></span><b>${Math.round(r.v * 100 / tot)}%</b></li>`).join('')}</ol>
          <p class="mw-sv-note">النسبة هي حصة كل احتياج من مجموع الأصوات (لكل مشارك ثلاثة أصوات).</p>`
        : `<p class="mw-sv-note">اختياراتك: ${SV.picks.map(i => '«' + esc(list[i]) + '»').join('، ')}.<br>تظهر النسب الإجمالية حين يصل عدد كافٍ من الأصوات، فعُد لاحقًا.</p>`}
        <div class="mw-q-nav"><button type="button" class="btn small" data-sv-go="send">أرسل إجاباتي لفريق مودة (اختياري)</button><button type="button" class="btn small" data-sv-go="again">ابدأ من جديد</button></div>
        <p class="mw-sv-note">تصويتك أعلاه مجهول تمامًا. أما الإرسال عبر واتساب فاختياري، وسيظهر لنا رقمك عندها.</p>
        <div class="mw-sv-cta"><p>تعرّف على نمط شخصيتك أيضًا، مجانًا:</p><a class="btn" href="#mawadda-quiz" data-go="mawadda-quiz">اعرف نفسك</a></div>`;
    }
    box.innerHTML = h;
  }
  function svVote() {
    const role = SV.role, key = 'mw_sv_' + role;
    let done = false; try { done = localStorage.getItem(key) === '1'; } catch (e) {}
    if (!done && window.goatcounter && window.goatcounter.count) {
      SV.picks.forEach(i => { try { window.goatcounter.count({path: SV_CODE(role) + i, title: 'Mawadda survey', event: true}); } catch (e) {} });
      try { localStorage.setItem(key, '1'); } catch (e) {}
    }
  }
  function svLoad(root) {
    const role = SV.role; SV.res = null;
    const code = typeof GC_CODE !== 'undefined' ? GC_CODE : '';
    if (!code) { SV.res = SV_NEEDS[role].map(() => 0); renderSurvey(root); return; }
    setTimeout(() => {
      Promise.all(SV_NEEDS[role].map((_, i) => fetch(`https://${code}.goatcounter.com/counter/${SV_CODE(role)}${i}.json`).then(r => r.ok ? r.json() : null).then(d => d ? parseInt(String(d.count).replace(/\D/g, ''), 10) || 0 : 0).catch(() => 0)))
        .then(a => { SV.res = a; SV.cnt = Object.assign({}, SV.cnt || {}, {[role]: svPeople(a.reduce((x, y) => x + y, 0))}); SV.cnt.at = 0; if (!('m' in SV.cnt)) SV.cnt.m = 0; if (!('f' in SV.cnt)) SV.cnt.f = 0; if (SV.step === 3 && document.body.contains(root)) renderSurvey(root); svCounts(root); });
    }, 1500);
  }
  function svClick(e, root) {
    const r = e.target.closest('[data-sv-role]'); if (r) { SV.role = r.dataset.svRole; SV.picks = []; SV.step = 1; renderSurvey(root); return true; }
    const pk = e.target.closest('[data-sv-pick]');
    if (pk) { const i = +pk.dataset.svPick, k = SV.picks.indexOf(i); if (k >= 0) SV.picks.splice(k, 1); else if (SV.picks.length < 3) SV.picks.push(i); renderSurvey(root); return true; }
    const g = e.target.closest('[data-sv-go]'); if (!g) return false;
    const to = g.dataset.svGo;
    if (to === 'again') { SV.step = 0; SV.role = ''; SV.own = ['', '', '']; SV.picks = []; SV.res = null; renderSurvey(root); return true; }
    if (to === 'send') {
      const l = SV_NEEDS[SV.role];
      sendRequest('', ['استبيان الاحتياجات (' + (SV.role === 'm' ? 'رجل' : 'امرأة') + ')', 'احتياجاتي بكلماتي: ' + (SV.own.filter(Boolean).join(' / ') || '—'), 'اخترت من القائمة: ' + SV.picks.map(i => l[i]).join(' / ')], 'السلام عليكم، هذه إجاباتي في استبيان الاحتياجات على منصة مودة.', 'استبيان الاحتياجات – مودة', 'wa'); return true;
    }
    if (to === '2' && SV.own.filter(x => x.trim()).length < 1) { const er = $('#mwSvErr', root); if (er) er.textContent = 'اكتب احتياجًا واحدًا على الأقل للمتابعة.'; return true; }
    if (to === '3') { if (SV.picks.length !== 3) return true; svVote(); SV.step = 3; renderSurvey(root); svLoad(root); window.scrollTo({top: 0, behavior: 'smooth'}); return true; }
    SV.step = +to; renderSurvey(root); return true;
  }

  /* ---------- how a session works ---------- */
  const SESSION_QA = [
      ['كم تستغرق الجلسة؟', '45 دقيقة، يليها وقت راحة قبل الجلسة التالية.'],
      ['عن بُعد أم حضوري؟', 'تختار عند الحجز. الصيغتان متاحتان بحسب المواعيد.'],
      ['هل يجب أن يحضر الزوجان معًا؟', 'ليس شرطًا. تُقدَّم جلسات فردية وجلسات للزوجين، ونقترح ما يناسب حالتك.'],
      ['هل أسجّل الجلسة أو تُسجَّل؟', 'لا تُسجَّل الجلسات دون موافقة صريحة منك.'],
      ['ماذا لو تعذّر حضوري؟', 'أبلغنا مسبقًا لنؤجّل الموعد أو نخصصه لغيرك.']
  ];
  const SESSION = (withQa) => {
    const steps = [
      ['1', 'الحجز', 'تقترح الموعد الذي يناسبك وتذكر الموضوع بإيجاز، ثم نردّ عليك قريبًا ونؤكد الموعد.'],
      ['2', 'قبل الجلسة', 'نرسل لك تذكيرًا بالموعد ورابط الجلسة إن كانت عن بُعد. جهّز ما تريد قوله، ولا حاجة لأي تحضير آخر.'],
      ['3', 'الجلسة (45 دقيقة)', 'استقبال وتعريف بالسرية، ثم الإصغاء إليك وتوضيح الصورة، ثم تحديد الأولويات، ثم خطة عملية قصيرة.'],
      ['4', 'بعد الجلسة', 'تخرج بخطوات محددة تطبقها، ويمكنك حجز جلسة متابعة أو الانتقال إلى باقة تناسب حالتك.']
    ];
    return `
    <section class="block"><div class="wrap">
      <div class="sec-head"><div>${ic('steps')}<h2>رحلتك في أربع خطوات</h2><div class="flourish">${rub()}${rub()}</div></div></div>
      <ol class="mw-wz-bar mw-ss-steps">${steps.map(x => `<li class="on"><button type="button" disabled><b>${x[0]}</b><span>${x[1]}</span></button></li>`).join('')}</ol>
      <div class="mw-cards">${steps.map(x => `<div class="mw-card"><h3>${x[0]}. ${x[1]}</h3><p>${x[2]}</p></div>`).join('')}</div>
    </div></section>
    ${withQa === false ? '' : `<section class="block alt"><div class="wrap">
      <div class="sec-head"><div>${ic('help')}<h2>أسئلة عن الجلسة</h2><div class="flourish">${rub()}${rub()}</div></div></div>
      <div class="mw-faq">${SESSION_QA.map(q => `<details class="mw-prob"><summary><h3>${q[0]}</h3><span class="mw-more" aria-hidden="true"></span></summary><div class="mw-body"><p>${q[1]}</p></div></details>`).join('')}</div>
      <div class="mw-ab-cta"><p>سرّية ما يُعرض في الجلسة مبدأ أساسي. وللاطلاع على حدود الخدمة: <a href="#mawadda-limits" data-go="mawadda-limits">ما لا نقدمه</a>.</p>
        <button type="button" class="btn gold" data-session>احجز استشارتك الأولى مجانًا</button></div>
    </div></section>`}`;
  };
  const FAQ_ALL = () => `
    <section class="block"><div class="wrap">
      <div class="sec-head"><div>${ic('faq')}<h2>أسئلة شائعة</h2><div class="flourish">${rub()}${rub()}</div></div></div>
      <div class="mw-faq">${SESSION_QA.concat(FAQ).map(f => `<details class="mw-acc"><summary>${esc(f[0])}</summary><div class="mw-acc-b"><p>${esc(f[1])}</p></div></details>`).join('')}</div>
      <div class="mw-ab-cta"><p>سرّية ما يُعرض في الجلسة مبدأ أساسي. وللاطلاع على حدود الخدمة: <a href="#mawadda-limits" data-go="mawadda-limits">ما لا نقدمه</a>.</p>
        <button type="button" class="btn gold" data-session>احجز استشارتك الأولى مجانًا</button></div>
    </div></section>`;

  /* ---------- packages ---------- */
  const PACKAGES = () => `
    <section class="block"><div class="wrap">
      <div class="sec-head"><div>${ic('fee')}<h2>اختر ما يناسبك</h2><div class="flourish">${rub()}${rub()}</div>
        <p>نبدأ دائمًا بجلسة تعريفية مجانية، ثم نقترح الباقة الأنسب لحالتك. لا التزام قبل أن تطمئن.</p></div></div>
      <div class="mw-pk-grid" id="mwPkg"><p class="mw-loading">جارٍ تحميل الباقات…</p></div>
      <p class="mw-sv-note" id="mwPkgNote"></p>
      <div class="mw-ab-cta"><p>تريد أيضًا: <a href="#mawadda-nikah" data-go="mawadda-nikah">خدمة عقد الزواج</a> (150 €) أو <a href="#mawadda-courses" data-go="mawadda-courses">الدورات التدريبية</a>.</p>
        <button type="button" class="btn gold" data-session>ابدأ بالجلسة التعريفية المجانية</button></div>
    </div></section>`;
  function renderPackages(root) {
    const box = $('#mwPkg', root); if (!box) return;
    fetch('assets/mawadda/packages.json', {cache: 'no-cache'}).then(r => r.json()).then(d => {
      if (!document.body.contains(root)) return;
      const fmt = p => p.price === 0 ? 'مجانًا' : p.price == null ? 'السعر عند الحجز' : p.price + ' ' + (d.currency || '€');
      box.innerHTML = d.packages.map(p => `<article class="mw-pk${p.tag ? ' hot' : ''}${p.price === 0 ? ' free' : ''}">${p.tag ? `<span class="mw-pk-tag">${esc(p.tag)}</span>` : ''}
        <h3>${esc(p.name)}</h3><p class="mw-pk-price${p.price == null ? ' tbd' : ''}">${fmt(p)}</p>
        <p class="mw-pk-meta">${p.sessions > 1 ? p.sessions + ' جلسات' : 'جلسة واحدة'} · ${p.minutes} دقيقة للجلسة</p>
        <p class="mw-pk-for">${esc(p.for || '')}</p><ul>${(p.points || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <button type="button" class="btn${p.price === 0 ? ' gold' : ''}" data-session data-topic="${p.id === 'premarital' ? 'جلسة ما قبل الزواج' : ''}">${p.price === 0 ? 'احجز مجانًا' : 'احجز وسنوضح لك التفاصيل'}</button></article>`).join('');
      const n = $('#mwPkgNote', root); if (n) n.textContent = 'الأسعار تُحدَّد معكم عند الحجز بحسب الباقة.';
    }).catch(() => { box.innerHTML = '<p class="mw-loading">تعذّر تحميل الباقات الآن. تواصل معنا وسنوافيك بالتفاصيل.</p>'; });
  }

  /* ---------- what we do not offer ---------- */
  const LIMITS = () => {
    const items = [
      ['help', 'ليست علاجًا نفسيًا ولا تشخيصًا طبيًا', 'الاستشارة الأسرية إرشاد وتوجيه وبناء مهارات. لا نشخّص اضطرابات نفسية ولا نصف أدوية ولا نقدّم علاجًا.', 'عند الاكتئاب أو القلق الشديد أو الأفكار المؤذية: الطبيب أو المعالج النفسي، وفي ألمانيا «Telefonseelsorge» مجانًا على <bdi dir="ltr">0800 111 0 111</bdi>.'],
      ['library', 'ليست فتوى شرعية ملزمة', 'نتناول الجانب التربوي والأخلاقي والعملي للمشكلة، ونشير إلى الأصول الشرعية العامة. أما الفتوى في واقعة محددة فلا تصدر في جلسة الاستشارة.', 'للفتوى: عالم أو جهة إفتاء موثوقة في بلدك.'],
      ['faq', 'ليست استشارة قانونية ولا تمثيلًا أمام الجهات', 'لا نقدّم مشورة في الطلاق والحضانة والنفقة والإقامة من الناحية القانونية، ولا نمثّل أحدًا أمام المحاكم أو الدوائر.', 'للمسائل القانونية: محامٍ مختص أو مركز استشارة قانونية.'],
      ['nikah', 'شهادة العقد لا تغني عن الزواج المدني', 'خدمة عقود الزواج تُنظّم العقد الديني وتصدر شهادة به. ولا نصدر وثيقة زواج رسمية، ولا تحلّ شهادتنا محلّ الزواج المدني.', 'للزواج المدني: الجهة المختصة (Standesamt) في بلدكما.'],
      ['people', 'لا نتعامل مع حالات العنف والخطر الفوري', 'إن كان أحد في خطر على سلامته الجسدية أو يتعرض للعنف أو التهديد، فالأولوية للحماية قبل أي جلسة.', 'في ألمانيا: الشرطة <bdi dir="ltr">110</bdi>، الإسعاف <bdi dir="ltr">112</bdi>، و«Hilfetelefon» لضحايا العنف على <bdi dir="ltr">116 016</bdi> (مجاني وبعدة لغات).'],
      ['services', 'لا ننحاز لطرف ولا نحكم من المخطئ', 'نستمع للطرفين بإنصاف ونساعد على الحوار والحل. ولا نتواصل مع الطرف الآخر دون علمه وموافقته.', ''],
      ['quiz', 'لا نعد بنتائج مضمونة', 'نقدّم الأدوات والتوجيه بأمانة، وتبقى النتيجة رهن التزام الطرفين وجهدهما.', '']
    ];
    return `
    <section class="block"><div class="wrap">
      <div class="sec-head"><div>${ic('help')}<h2>حدود خدمتنا بوضوح</h2><div class="flourish">${rub()}${rub()}</div>
        <p>الشفافية من الاحترافية. نذكر لك ما لا نقدمه، وإلى من تتجه فيه، حتى تحصل على المساعدة المناسبة.</p></div></div>
      <div class="mw-lim-grid">${items.map(([i, t, d, r]) => `<article class="mw-lim"><h3>${ic(i)}${t}</h3><p>${d}</p>${r ? `<p class="mw-lim-ref"><b>إلى من تتجه؟</b> ${r}</p>` : ''}</article>`).join('')}</div>
      <div class="mw-ab-cta"><p>ما نقدّمه: إرشاد أسري، ومرافقة قبل الزواج وبعده، وتدريب على مهارات الحوار والتعامل، وتوجيه أخلاقي وتربوي.</p>
        <button type="button" class="btn gold" data-session>احجز استشارتك الأولى مجانًا</button></div>
    </div></section>`;
  };

  /* ---------- free tools + methodology ---------- */
  const TOOL_LIST = [
    ['dialogue-agreement', 'اتفاقية الحوار بيننا', 'ثماني قواعد يتفق عليها الزوجان لتبقى الخلافات حوارًا لا جرحًا، مع كلمة سرية للاستراحة وتوقيع الطرفين.', 'للزوجين'],
    ['premarital-questions', 'أسئلة أساسية قبل الاتفاق', 'ستة محاور (القيم، التواصل، المال، الأهل، الأسرة والعمل، الصحة) تُقرأ بصدق مع من تفكر في الارتباط به.', 'للمقبلين على الزواج'],
    ['family-budget', 'خطة الميزانية الأسرية', 'جدول للدخل والمصاريف الشهرية وثلاثة أسئلة يتحاور فيها الزوجان حول المال والادخار.', 'للزوجين'],
    ['needs-expectations', 'احتياجاتي وتوقعاتي', 'ورقة تكتب فيها أهم احتياجاتك وما لا تتنازل عنه وما تستطيع المرونة فيه، ثم تتبادلها مع شريكك.', 'للفرد وللزوجين']
  ];
  const TOOLS = () => `
    <section class="block"><div class="wrap">
      <div class="sec-head"><div>${ic('book')}<h2>أدوات أسرية مجانية</h2><div class="flourish">${rub()}${rub()}</div>
        <p>أوراق عملية بصيغة PDF، حمّلها واطبعها واستعملها في بيتك. بلا تسجيل ولا رسوم.</p></div></div>
      <div class="mw-pk-grid">${TOOL_LIST.map(t => `<article class="mw-pk free"><span class="mw-pk-tag">${t[3]}</span><h3>${t[1]}</h3><p>${t[2]}</p>
        <a class="btn gold" href="assets/mawadda/tools/${t[0]}.pdf" download>تحميل الورقة (PDF)</a></article>`).join('')}</div>
      <div class="mw-cards" style="margin-top:22px"><a class="mw-card" href="couples-games/"><h3>مسابقات الأزواج</h3>
        <p>ست ألعاب قصيرة، وحوار موجّه خطوة بخطوة، للتعارف وحل الخلافات بهدوء: «كم تعرفني؟»، وأنماط الشخصية، ولغات الحب، وأسلوب الخلاف، ومن يقوم بماذا؟، وأكثر ما يرهقني. تلعبانها على جهاز واحد أو كلٌّ من جهازه، وتبقى الإجابات عندكما ولا تُحفظ على خادم.</p>
        <span class="mw-go">ابدآ اللعب</span></a>
      <a class="mw-card" href="family-plan/"><h3>خطة الأسرة الناجحة</h3>
        <p>منصة للتخطيط الاستراتيجي لأسرتكما: الرؤية لعشرين سنة في ستة مجالات (علاقتكما بالله، والفكر، والعاطفة والعلاقات، والصحة، والوظيفة، والمال)، ثم القيم والرسالة، وأهداف خمس سنوات وسنة وشهر، والوسائل. معها خطة نموذجية واقعية، وتطبعانها أو تحفظانها، وتبقى كتابتكما في متصفحكما فقط. تُفتح برمز الدخول لمشتركي مودة وعملائها.</p>
        <span class="mw-go">افتح المنصة</span></a></div>
      <div class="mw-ab-cta"><p>الأوراق وسيلة تساعد على الحوار، ولا تغني عن جلسة مع مستشار حين تحتاج إليها. وللاطلاع على حدود الخدمة: <a href="#mawadda-limits" data-go="mawadda-limits">ما لا نقدمه</a>.</p>
        <button type="button" class="btn gold" data-session>احجز استشارتك الأولى مجانًا</button></div>
    </div></section>`;

  const METHOD = () => {
    const steps = [
      ['1', 'اعرف نفسك', 'نبدأ بك أنت: طبعك، وأسلوبك في الحوار، وما تحتاجه وما تخافه. وفي الموقع اختبار مجاني لأنماط الشخصية الأربعة.', 'quiz', 'ابدأ الاختبار'],
      ['2', 'افهم شريكك', 'لكل إنسان نمط واحتياجات مختلفة. نتعلم قراءة ما يحتاجه الآخر بدل أن نفترض أنه مثلنا.', 'survey', 'استبيان الاحتياجات'],
      ['3', 'تحاورا بأدب', 'مهارات عملية: الإصغاء، والتعبير عن الشعور بدل الاتهام، والاستراحة عند الغضب، والاتفاق على قواعد الحوار.', 'tools', 'أدوات مجانية'],
      ['4', 'خطة عملية', 'نخرج من الجلسة بخطوات صغيرة محددة تطبقونها في بيتكم، لا بكلام عام يُنسى.', 'session', 'كيف تتم الجلسة'],
      ['5', 'متابعة وثبات', 'نراجع ما تغيّر ونعدّل الخطة، ونبني العادات الجيدة حتى تثبت.', 'packages', 'الباقات']
    ];
    const principles = [
      ['help', 'أصل الأسرة المودة والرحمة', 'ننطلق من قوله تعالى: «وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً». فهدفنا بيت تسوده السكينة، لا ربح جولة في خلاف.'],
      ['people', 'الشخصية تُفهم ولا تُحارَب', 'الاختلاف بين الزوجين طبيعي. نتعلم كيف نستثمره بدل أن نحاول تغيير الآخر ليشبهنا.'],
      ['steps', 'السلوك لا الأشخاص', 'نعالج ما يحدث ويتكرر بين الطرفين، ولا نحكم على أحد بأنه «سيئ».'],
      ['quiz', 'خطوات صغيرة قابلة للتطبيق', 'التغيير الدائم يأتي من عادات صغيرة تتكرر، لا من وعود كبيرة.'],
      ['faq', 'السرية والاحترام', 'ما يُعرض في الجلسة يبقى بين المستشار وأصحابه، ونحترم قرار كل أسرة.']
    ];
    return `
    <section class="block"><div class="wrap">
      <div class="sec-head"><div>${ic('steps')}<h2>طريقتنا في خمس خطوات</h2><div class="flourish">${rub()}${rub()}</div>
        <p>منهج بسيط يمشي بالأسرة من فهم النفس إلى حوار هادئ وخطة تُطبَّق.</p></div></div>
      <ol class="mw-wz-bar mw-ss-steps">${steps.map(x => `<li class="on"><button type="button" disabled><b>${x[0]}</b><span>${x[1]}</span></button></li>`).join('')}</ol>
      <div class="mw-cards">${steps.map(x => `<a class="mw-card" href="#mawadda-${x[3]}" data-go="mawadda-${x[3]}"><h3>${x[0]}. ${x[1]}</h3><p>${x[2]}</p><span class="mw-go">${x[4]}</span></a>`).join('')}</div>
    </div></section>
    <section class="block alt"><div class="wrap">
      <div class="sec-head"><div>${ic('help')}<h2>المبادئ التي نعمل بها</h2><div class="flourish">${rub()}${rub()}</div></div></div>
      <div class="mw-lim-grid">${principles.map(([i, t, d]) => `<article class="mw-lim"><h3>${ic(i)}${t}</h3><p>${d}</p></article>`).join('')}</div>
      <div class="mw-ab-cta"><p>للتعرف على المستشار وخبرته: <a href="#mawadda-about" data-go="mawadda-about">عن المستشار</a>. ولحدود الخدمة: <a href="#mawadda-limits" data-go="mawadda-limits">ما لا نقدمه</a>.</p>
        <button type="button" class="btn gold" data-session>احجز استشارتك الأولى مجانًا</button></div>
    </div></section>`;
  };

  /* ---------- booking request ---------- */
  const BK = {topic: '', mode: 'online', f: {name: '', phone: '', city: '', notes: '', date: '', part: '', alt: ''}, sent: false};
  const BK_TOPICS = ['التعارف واختيار الشريك', 'الخطوبة', 'الحياة الزوجية', 'الحمل والإنجاب', 'تربية الأطفال', 'تحليل نمط الشخصية', 'جلسة ما قبل الزواج', 'موضوع آخر'];
  const BK_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const BK_PARTS = ['صباحًا (10:00 إلى 12:00)', 'ظهرًا (12:00 إلى 14:00)', 'بعد الظهر (14:00 إلى 16:00)', 'مساءً (16:00 إلى 18:00)', 'أي وقت يناسبكم'];
  const BOOK = () => `
    <section class="block"><div class="wrap">
      <div class="sec-head"><div>${ic('services')}<h2>احجز استشارتك الأولى مجانًا</h2><div class="flourish">${rub()}${rub()}</div>
        <p>اقترح الموعد الذي يناسبك، وسنردّ عليك قريبًا لتأكيده. مدة الجلسة 45 دقيقة.</p></div></div>
      <div class="mw-bk" id="mwBook"></div>
    </div></section>`;
  const bkWhen = () => {
    const f = BK.f, out = [];
    if (f.date) out.push(BK_DAYS[new Date(f.date + 'T00:00:00').getDay()] + ' ' + f.date + (f.part ? ' (' + f.part + ')' : ''));
    if (f.alt.trim()) out.push(f.alt.trim());
    return out;
  };
  function bkMsg() {
    const w = bkWhen();
    return ['السلام عليكم، أرغب في حجز استشارة أسرية (الاستشارة الأولى مجانية).', 'الموعد المقترح: ' + w.join(' / '), 'الجلسة: ' + (BK.mode === 'in' ? 'حضورية' : 'عن بُعد'),
      BK.topic ? 'الموضوع: ' + BK.topic : '', 'الاسم: ' + BK.f.name, 'الهاتف: ' + BK.f.phone, BK.f.city ? 'المدينة: ' + BK.f.city : '', BK.f.notes ? 'ملاحظات: ' + BK.f.notes : ''].filter(Boolean);
  }
  function renderBook(root) {
    const box = $('#mwBook', root); if (!box) return;
    if (BK.sent) {
      box.innerHTML = `<div class="mw-bk-done"><h3>تم تجهيز طلبك ✓</h3><p>موعدك المقترح: <b>${esc(bkWhen().join(' / '))}</b> (بتوقيت برلين).<br>سنردّ عليك قريبًا لتأكيد الموعد. إن لم تُرسل الرسالة، اضغط أحد الزرين.</p>
        <div class="mw-q-nav"><button type="button" class="btn small" data-bk-send="wa">أرسل عبر واتساب</button><button type="button" class="btn small" data-bk-send="mail">أرسل بالبريد</button></div>
        <p><button type="button" class="btn small" data-bk-again>إرسال طلب آخر</button></p></div>`; return;
    }
    const t = new Date(new Date().toLocaleString('en-US', {timeZone: 'Europe/Berlin'})); t.setDate(t.getDate() + 1);
    const min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    box.innerHTML = `
      <div class="mw-bk-side mw-bk-one">
        <p class="mw-sv-note">مواعيد العمل بتوقيت برلين: الاثنين إلى الخميس من 10:00 إلى 18:00، والسبت والأحد من 10:00 إلى 13:00. الجمعة عطلة.</p>
        <label class="mw-bk-f">الموضوع<select data-bk-f="topic"><option value="">اختر الموضوع (اختياري)</option>${BK_TOPICS.map(x => `<option${BK.topic === x ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
        <div class="mw-bk-mode"><button type="button" class="${BK.mode === 'online' ? 'on' : ''}" data-bk-mode="online">عن بُعد</button><button type="button" class="${BK.mode === 'in' ? 'on' : ''}" data-bk-mode="in">حضوري</button></div>
        <h3>الموعد الذي يناسبك</h3>
        <label class="mw-bk-f">اليوم المقترح<input data-bk-f="date" type="date" min="${min}" value="${esc(BK.f.date)}"></label>
        <label class="mw-bk-f">الوقت المناسب<select data-bk-f="part"><option value="">اختر الفترة</option>${BK_PARTS.map(x => `<option${BK.f.part === x ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
        <label class="mw-bk-f">أيام أو أوقات أخرى تناسبك (اختياري)<textarea data-bk-f="alt" rows="2" placeholder="مثال: أي مساء من الأسبوع القادم">${esc(BK.f.alt)}</textarea></label>
        <h3>بياناتك</h3>
        <label class="mw-bk-f">الاسم الأول فقط (دون اللقب) *<input data-bk-f="name" value="${esc(BK.f.name)}" autocomplete="name"></label>
        <label class="mw-bk-f">رقم الهاتف (واتساب) *<input data-bk-f="phone" type="tel" dir="ltr" value="${esc(BK.f.phone)}" autocomplete="tel"></label>
        <label class="mw-bk-f">المدينة والبلد<input data-bk-f="city" value="${esc(BK.f.city)}"></label>
        <label class="mw-bk-f">ملاحظات<textarea data-bk-f="notes" rows="2">${esc(BK.f.notes)}</textarea></label>
        <p class="mw-wz-err" id="mwBkErr" role="alert"></p>
        <button type="button" class="btn gold mw-big" data-bk-go>أرسل طلب الموعد</button>
        <p class="mw-sv-note">سنردّ عليك قريبًا لتأكيد الموعد أو لنقترح عليك وقتًا قريبًا منه. الاستشارة الأولى مجانية.</p>
      </div>`;
  }
  function bkClick(e, root) {
    if (!$('#mwBook', root)) return false;
    const g = sel => e.target.closest(sel);
    let el;
    if ((el = g('[data-bk-mode]'))) { BK.mode = el.dataset.bkMode; renderBook(root); return true; }
    if (g('[data-bk-again]')) { BK.sent = false; BK.f.date = ''; BK.f.part = ''; BK.f.alt = ''; renderBook(root); return true; }
    if ((el = g('[data-bk-send]'))) { sendRequest('', bkMsg(), '', 'حجز موعد استشارة – مودة', el.dataset.bkSend); return true; }
    if (g('[data-bk-go]')) {
      const er = $('#mwBkErr', root);
      if (!bkWhen().length) { er.textContent = 'اقترح يومًا أو وقتًا يناسبك.'; return true; }
      if (!BK.f.name.trim() || !BK.f.phone.trim()) { er.textContent = 'أدخل اسمك الأول ورقم هاتفك.'; return true; }
      BK.sent = true; renderBook(root); sendRequest('', bkMsg(), '', 'حجز موعد استشارة – مودة', 'wa'); return true;
    }
    return false;
  }

  /* ---------- about the counselor ---------- */
  const ABOUT = () => {
    const pr = (state && state.profile) || {};
    const li = a => `<ul class="mw-ab-list">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    const blk = (icon, title, body) => `<section class="mw-ab-blk"><h3>${ic(icon)}${title}</h3>${body}</section>`;
    return `
    <section class="block"><div class="wrap">
      <div class="mw-prof">
        ${pr.photo ? `<img class="mw-prof-ph" src="${esc(pr.photo)}" alt="سفيان الطرابلسي" width="170" height="170">` : ''}
        <div class="mw-prof-tx">
          <h2>سفيان الطرابلسي</h2>
          <p class="mw-prof-role">مستشار أسري ومدرب معتمد في التنمية الذاتية ومهارات القيادة</p>
          <p class="mw-prof-exp"><b>+20</b> سنة من الخبرة في الإرشاد الأسري</p>
          <p class="mw-prof-q">«أوقفتُ نفسي لإعادة تشكيل عقل الإنسان وقلبه: عقله ليتحرر من الوهم والجهل، وقلبه ليتحرر من الخوف واليأس.»</p>
          <div class="mw-hero-actions" style="justify-content:flex-start"><button type="button" class="btn" data-session>احجز استشارتك الأولى مجانًا</button></div>
        </div>
      </div>
      <div class="mw-ab-grid">
        ${blk('people', 'في الإصلاح والإرشاد الأسري', `<p>بخبرة تزيد على عشرين سنة في الإرشاد الأسري، يجمع في عمله مع الأسر بين التأصيل الشرعي والمهارات التدريبية الحديثة. يرافق الأزواج والمقبلين على الزواج في ألمانيا وتونس، ويعمل على الإصلاح بين الزوجين، والإرشاد قبل الزواج، وفهم الشخصيات وأساليب التعامل، وبناء الحوار والاحترام داخل البيت.</p>
          <p>وقد قدّم دورة «فن السعادة الزوجية» وغيرها من الدورات في تونس وألمانيا وسويسرا.</p>`)}
        ${blk('courses', 'الدورات التدريبية', li(['فن السعادة الزوجية', 'خماسية النجاح', 'المفاتيح السبعة للتغيير', 'كن مبادرًا', 'التخطيط الاستراتيجي', 'فن الإلقاء الرائع', 'ألف كتابك الأول']) + '<p class="mw-ab-note">قُدّمت في تونس وألمانيا وسويسرا.</p>')}
        ${blk('library', 'المؤهلات العلمية', li(['إجازة تطبيقية في الشريعة وأصول الدين', 'دراسة في معهد الشريعة وأصول الدين بالمعهد الأوروبي للعلوم الإنسانية بباريس', 'مدرّب معتمد في الإصلاح والإرشاد الأسري', 'مدرّب معتمد في التنمية الذاتية', 'مدرّب معتمد في مهارات القيادة']))}
        ${blk('quiz', 'الإجازات في الحديث الشريف', li(['صحيح البخاري', 'صحيح مسلم', 'سنن أبي داود', 'الشمائل المحمدية', 'الأربعون النووية']))}
        ${blk('services', 'المسيرة المهنية والمجتمعية', li(['مؤسس جمعية «واحة الشباب»', 'مؤسس ومدير «منتدى المسلمين الثقافي»', 'مؤسس ومدير المدرسة العربية «الأحبة»', 'نائب مدير المركز الإسلامي (سابقًا)', 'مدير المكتب الإعلامي بهيئة العلماء (سابقًا)', 'خطيب مسجد الأحبة، ومحاضر في الجمعيات والمساجد']))}
        ${blk('help', 'الإعلام والبرامج', li(['مقدّم ومعدّ برامج على قنوات «أم تونيزيا» و«هداية» و«الزيتونة»', 'من برامجه: «من وصايا الحبيب»، «مع الله»، «كان قرآنًا يمشي»، «نجوم المبدعين»، «رحلة حاج»، «الإيمان والحياة»، «التشكيلة»']))}
      </div>
      <div class="mw-ab-cta"><p>سرّية الجلسات مبدأ أساسي: ما يُعرض فيها يبقى بين المستشار وأصحابه.</p>
        <button type="button" class="btn gold" data-session>احجز استشارتك الأولى مجانًا</button></div>
    </div></section>`;
  };

  const PROMO = () => `
    <section class="block"><div class="wrap">
      <div class="sec-head"><div>${ic('quiz')}<h2>لماذا تعرف نفسك أولًا؟</h2><div class="flourish">${rub()}${rub()}</div></div></div>
      <div class="mw-cards">
        <div class="mw-card"><h3>تفهم طبعك</h3><p>تعرف كيف تتصرف تحت الضغط، وكيف تُحب وتُعبّر، وما الذي يُغضبك.</p></div>
        <div class="mw-card"><h3>تعرف ما تحتاجه</h3><p>تحدد الصفات التي تناسبك في شريك الحياة، فتختار عن وعي لا عن انطباع عابر.</p></div>
        <div class="mw-card"><h3>تتجنب الخلافات</h3><p>تعرف مواضع ضعفك مسبقًا فتعالجها قبل أن تتحول إلى مشكلات في الزواج.</p></div>
      </div>
    </div></section>
    <section class="block alt"><div class="wrap">
      <div class="sec-head"><div>${ic('people')}<h2>أي نمط أنت؟</h2><div class="flourish">${rub()}${rub()}</div></div></div>
      <div class="mw-cards">
        ${STYLE_KEYS.map(k => `<div class="mw-card"><h3>${esc(STYLES[k].name)} <small>· ${esc(STYLES[k].sub)}</small></h3><p>${esc(STYLES[k].traits)}</p></div>`).join('')}
      </div>
    </div></section>
    <section class="block"><div class="wrap mw-promo-cta">
      <h2>ابدأ رحلتك بمعرفة نفسك</h2>
      <p>الاختبار مجاني ونتيجته تصلك فورًا، مع نصائح عملية تناسب نمطك.</p>
      <a class="btn mw-big" href="#mawadda-quiz" data-go="mawadda-quiz">اكتشف نمط شخصيتك مجانًا</a>
    </div></section>`;

  window.mawaddaHtml = function () {
    const page = MWP[window.MW_PAGE] ? window.MW_PAGE : 'home';
    curPage = page;
    const ltr = typeof LANG !== 'undefined' && LANG !== 'ar';
    const nkDe = isDe() && !!NK_PAGES[page];
    const note = ltr && !nkDe
      ? `<p class="mw-langnote" dir="ltr" lang="${LANG}" data-noi18n="1">${LANG === 'de'
        ? 'Dieser Bereich („Mawadda – Familienberatung“) ist vorerst nur auf Arabisch verfügbar. Übersetzungen folgen.'
        : LANG === 'fr' ? 'Cette section (« Mawadda – Conseil familial ») n’est pour l’instant disponible qu’en arabe. Les traductions suivront.'
        : 'This section (“Mawadda – Family Counseling”) is currently available in Arabic only. Translations will follow.'}</p>` : '';
    const hero = page === 'discover' ? `
      <section class="page-hero mw-hero mw-promo">${lat('latGold', .55)}
        <div class="wrap">
          <img class="mw-logo sm" src="assets/mawadda/logo-family.svg?v=2" alt="شعار مودة" width="88" height="88"><br><span class="mw-free-badge">✦ مجاني بالكامل ✦</span>
          <h1>اكتشف نمط شخصيتك</h1>
          <div class="flourish">${rub()}${rub()}</div>
          <p class="mw-promo-line">اعرف نفسك قبل أن تعرف زوجك المستقبلي</p>
          <p class="page-intro">اختبار قصير من ${QUESTIONS.length} سؤالًا يكشف أسلوبك في التعامل، وما تحتاجه من شريك حياتك، وما قد يُتعبك في العلاقة. بلا تسجيل، وبلا رسوم، ونتيجتك فورية.</p>
          <div class="mw-hero-actions">
            <a class="btn gold mw-big" href="#mawadda-quiz" data-go="mawadda-quiz">ابدأ الاختبار المجاني الآن</a>
          </div>
          <ul class="mw-trust"><li>مجاني تمامًا</li><li>دون تسجيل</li><li>نتيجة فورية</li><li>يستغرق دقائق</li></ul>
        </div>
      </section>` : page === 'home' ? `
      <section class="page-hero mw-hero">${lat('latGold', .55)}
        <div class="wrap">
          <nav class="crumbs" aria-label="مسار الصفحة"><span aria-current="page">${nm('مودة')}</span></nav>
          <img class="mw-logo" src="assets/mawadda/logo-family.svg?v=2" alt="شعار مودة" width="168" height="168">
          <h1>${nm('مودة للاستشارات الأسرية')}</h1>
          <div class="flourish">${rub()}${rub()}</div>
          <p class="page-intro">منصة متكاملة لبناء الأسرة السعيدة: استشارات أسرية، ودورات تدريبية مع ورش عمل وكتاب خاص بكل دورة، ومكتبة حلول مجانية.</p>
          <ul class="mw-trust">
            <li>جلسات فردية وللزوجين</li><li>${COURSES_N} دورات تدريبية</li><li>ورش عمل وكتاب لكل دورة</li><li>مكتبة وأدوات مجانية</li>
          </ul>
        </div>
      </section>` : `
      <section class="page-hero mw-hero mw-pagehead">${lat('latGold', .55)}
        <div class="wrap">
          <img class="mw-logo md" src="assets/mawadda/logo-family.svg?v=2" alt="${nkDe ? 'Mawadda Logo' : 'شعار مودة'}" width="104" height="104">
          ${nkDe ? `<nav class="crumbs" aria-label="Brotkrumen-Navigation"><a href="#mawadda" data-go="mawadda">Mawadda</a>${rub()}<span aria-current="page">${MWP_DE[page]}</span></nav>
          <h1>${MWP_TITLE_DE[page]}</h1>` : `<nav class="crumbs" aria-label="مسار الصفحة"><a href="#mawadda" data-go="mawadda">${nm('مودة')}</a>${rub()}<span aria-current="page">${nm(MWP[page])}</span></nav>
          <h1>${nm(MWP_TITLE[page])}</h1>`}
          <div class="flourish">${rub()}${rub()}</div>
        </div>
      </section>`;
    const pname = k => (isDe() ? MWP_DE[k] : nm(MWP[k]));
    const PERSON = () => {
      const pr = (state && state.profile) || {};
      const ar = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      const links = [['about', 'السيرة الذاتية'], ['hajj', 'الحج والعمرة'], ['books', 'الكتب'], ['videos', 'الفيديوهات'], ['friday', 'خطب الجمعة'], ['contact', 'التواصل']];
      return `
      <section class="block mw-person-sec"><div class="wrap">
        <div class="mw-person">
          ${pr.photo ? `<span class="mw-person-ph"><img src="${esc(pr.photo)}" alt="سفيان الطرابلسي" width="150" height="150" loading="lazy"></span>` : ''}
          <div class="mw-person-tx">
            <span class="mw-person-eyebrow">المستشار</span>
            <h2>سفيان الطرابلسي</h2>
            <p class="mw-person-role">مستشار أسري ومدرب معتمد · باحث في السيرة النبوية</p>
            <p>أكثر من عشرين سنة في الإرشاد الأسري، ودورات في تونس وألمانيا وسويسرا. ومن موقعه الشخصي: السيرة والمؤلفات، ودليل الحج والعمرة، والمحاضرات والخطب المصوّرة.</p>
            <div class="mw-person-links">${links.map(l => `<a href="#${l[0]}" data-go="${l[0]}">${l[1]}</a>`).join('')}</div>
            <div class="mw-person-act"><a class="btn gold" href="#mawadda-about" data-go="mawadda-about">تعرّف على المستشار</a>
              <a class="btn on-band" href="#home" data-go="home">الموقع الشخصي ${ar}</a></div>
          </div>
        </div>
      </div></section>`;
    };
    const quick = () => `
      <section class="block alt"><div class="wrap">
        <div class="sec-head"><div>${ic('grid')}<h2>ماذا تجد في مودة؟</h2><div class="flourish">${rub()}${rub()}</div></div></div>
        <div class="mw-cards mw-grps">
          ${[['services', 'جلسات فردية أو للزوجين في كل مراحل الأسرة، وباقات وأسعار واضحة، ودورات تدريبية، وخدمة عقود الزواج.'], ['tools', 'اعرف نفسك وعبّر عن احتياجاتك، وتعلّم من مشكلات أسرية وحلول عملية، وحمّل أوراقًا جاهزة مجانًا.'], ['about', 'من نحن؟ المستشار ومنهجنا، وكيف تتم الجلسة، وما حدود الخدمة، وأجوبة الأسئلة الشائعة.']].map(([gid, desc]) => {
            const g = MW_GROUPS.find(x => x.id === gid);
            return `<div class="mw-card mw-grp"><h3><a href="#mawadda-${g.pages[0]}" data-go="mawadda-${g.pages[0]}">${nm(g.t)}</a></h3><p>${desc}</p>
              <div class="mw-chips">${g.pages.map(k => `<a href="#mawadda-${k}" data-go="mawadda-${k}">${pname(k)}</a>`).join('')}${g.id === 'tools' ? `<a href="/couples-games/">${nm('مسابقات الأزواج')}</a><a href="/family-plan/">${nm('خطة الأسرة الناجحة')}</a>` : ''}</div>
              <a class="mw-go" href="#mawadda-${g.pages[0]}" data-go="mawadda-${g.pages[0]}">افتح</a></div>`; }).join('')}
        </div>
      </div></section>`;
    const jump = a => `<nav class="mw-jump" aria-label="أقسام الصفحة"><div class="wrap">${a.map(x => `<button type="button" data-mw-go="${x[0]}">${x[1]}</button>`).join('')}</div></nav>`;
    const fold = (id, t, body) => `<details class="mw-fold" id="${id}" open><summary><span class="wrap"><b>${t}</b><i class="mw-more" aria-hidden="true"></i></span></summary>${body}</details>`;
    const bodies = {
      home: () => SEC.for() + quick() + PERSON() + SEC.help(),
      services: () => jump([['mw-services', 'الاستشارات'], ['mw-packages', 'الباقات والأسعار']]) + SEC.services() + `<div id="mw-packages">${PACKAGES()}</div>` + SEC.help(),
      courses: () => SEC.courses() + SEC.help(),
      library: () => SEC.stages() + SEC.problems() + SEC.help(),
      quiz: () => SEC.quiz() + SEC.help(),
      advisor: () => SEC.advisor() + SEC.help(),
      faq: () => SEC.faq() + SEC.help(),
      nikah: () => NIKAH(),
      nikahdata: () => CERTFORM(),
      track: () => TRACK(),
      discover: () => PROMO(),
      survey: () => SURVEY(),
      about: () => jump([['mw-about', 'المستشار'], ['mw-method', 'منهجنا']]) + `<div id="mw-about">${ABOUT()}</div><div id="mw-method">${METHOD()}</div>`,
      book: () => BOOK(),
      how: () => jump([['mw-session', 'كيف تتم الجلسة'], ['mw-limits', 'ما لا نقدمه'], ['mw-faq', 'أسئلة شائعة']]) + fold('mw-session', 'كيف تتم الجلسة', SESSION(false)) + fold('mw-limits', 'ما لا نقدمه', LIMITS()) + fold('mw-faq', 'أسئلة شائعة', FAQ_ALL()) + SEC.help(),
      limits: () => LIMITS(),
      tools: () => TOOLS(),
      method: () => METHOD(),
      session: () => SESSION(),
      packages: () => PACKAGES()
    };
    return `
    <div class="mw" dir="${nkDe ? 'ltr' : 'rtl'}" lang="${nkDe ? 'de' : 'ar'}" data-noi18n="1" data-page="${page}">
      ${hero}
      ${note}
      ${bodies[page]()}
    </div>`;
  };

  /* ---------- problem cards ---------- */
  const list = (arr, ord) => arr && arr.length ? `<${ord ? 'ol' : 'ul'}>${arr.map(x => `<li>${esc(x)}</li>`).join('')}</${ord ? 'ol' : 'ul'}>` : '';

  function probCard(p) {
    const rel = (p.related || []).map(id => LIB.find(x => x.id === id)).filter(Boolean);
    return `<details class="mw-prob" id="${esc(p.id)}" data-stage="${esc(p.stage)}">
      <summary>
        <span class="mw-tag">${esc(stageName(p.stage))}</span>
        <h3>${esc(p.title)}</h3>
        <p class="mw-sum">${esc(p.summary)}</p>
        <span class="mw-more" aria-hidden="true"></span>
      </summary>
      <div class="mw-body">
        ${p.signs && p.signs.length ? `<h4>كيف تظهر المشكلة</h4>${list(p.signs)}` : ''}
        ${p.causes && p.causes.length ? `<h4>لماذا تحدث</h4>${list(p.causes)}` : ''}
        ${p.steps && p.steps.length ? `<h4>خطوات عملية للحل</h4>${list(p.steps, true)}` : ''}
        ${p.avoid && p.avoid.length ? `<h4>تجنّب</h4>${list(p.avoid)}` : ''}
        ${p.say ? `<blockquote class="mw-say"><span>جملة تساعدك على بدء الحوار</span>«${esc(p.say)}»</blockquote>` : ''}
        ${p.seek_help ? `<div class="mw-seek"><strong>متى تطلب مختصًا؟</strong> ${esc(p.seek_help)}</div>` : ''}
        <div class="mw-body-actions">
          <button type="button" class="btn small" data-session data-topic="${esc(stageName(p.stage))}">اطلب استشارة في هذا الموضوع</button>
          ${rel.map(r => `<button type="button" class="mw-rel" data-mw-open="${esc(r.id)}">${esc(r.title)}</button>`).join('')}
        </div>
      </div>
    </details>`;
  }

  const norm = s => String(s || '').replace(/[ً-ْٰـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();

  function renderList(root) {
    const box = $('#mwList', root), cnt = $('#mwCount', root);
    if (!box) return;
    if (loadError) { box.innerHTML = '<p class="mw-loading">تعذّر تحميل المكتبة الآن. حدّث الصفحة وحاول مرة أخرى.</p>'; cnt.textContent = ''; return; }
    if (!LIB) return;
    const q = norm(flt.q.trim());
    const items = LIB.filter(p => (flt.stage === 'all' || p.stage === flt.stage) &&
      (!q || norm([p.title, p.summary, (p.tags || []).join(' '), (p.signs || []).join(' '), (p.causes || []).join(' ')].join(' ')).includes(q)));
    box.innerHTML = items.length ? items.map(probCard).join('') : '<p class="mw-loading">لا توجد نتائج مطابقة. جرّب كلمة أخرى أو اختر «الكل».</p>';
    cnt.textContent = items.length ? `${items.length} من ${LIB.length} موضوعًا` : '';
    $$('[data-mw-filter]', root).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mwFilter === flt.stage)));
  }

  function renderCounts(root) {
    if (!LIB) return;
    $$('[data-mw-count]', root).forEach(el => {
      const n = LIB.filter(p => p.stage === el.dataset.mwCount).length;
      el.textContent = n ? n + ' موضوعًا' : '';
    });
  }

  /* ---------- advisor ---------- */
  function renderAdvisor(root) {
    const box = $('#mwAdvisor', root);
    if (!box) return;
    if (!ADV) { box.innerHTML = '<p class="mw-loading">سيُضاف هذا القسم قريبًا.</p>'; return; }
    const acc = (title, body, open) => `<details class="mw-acc"${open ? ' open' : ''}><summary>${esc(title)}</summary><div class="mw-acc-b">${body}</div></details>`;
    box.innerHTML = `
      ${ADV.intro ? `<p class="mw-adv-intro">${esc(ADV.intro)}</p>` : ''}
      ${(ADV.session_flow || []).length ? acc('مراحل الجلسة الاستشارية', `<ol class="mw-flow">${ADV.session_flow.map(s => `<li><strong>${esc(s.title)}</strong>${list(s.points)}</li>`).join('')}</ol>`, true) : ''}
      ${(ADV.skills || []).length ? acc('مهارات المستشار', `<ul class="mw-defs">${ADV.skills.map(s => `<li><strong>${esc(s.name)}</strong> ${esc(s.how)}</li>`).join('')}</ul>`) : ''}
      ${(ADV.tools || []).length ? acc('أدوات عملية', `<ul class="mw-defs">${ADV.tools.map(s => `<li><strong>${esc(s.name)}</strong> ${esc(s.use)}</li>`).join('')}</ul>`) : ''}
      ${(ADV.ethics || []).length ? acc('أخلاقيات المهنة', list(ADV.ethics)) : ''}
      ${(ADV.referral_signs || []).length ? acc('متى تُحيل فورًا؟', `<div class="mw-seek">${list(ADV.referral_signs)}</div>`) : ''}
      ${(ADV.mistakes || []).length ? acc('أخطاء شائعة للمستشار المبتدئ', list(ADV.mistakes)) : ''}`;
  }

  /* ---------- courses ---------- */
  const li = a => '<ul>' + a.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>';
  function courseCard(c) {
    return `<article class="mw-course" id="mwc-${c.id}">
      <span class="mw-tag">${esc(stageName(c.stage) || 'للمستشارين')}</span>
      <h3>${esc(c.title)}</h3>
      <p class="mw-aud">${esc(c.audience)}</p>
      <p>${esc(c.pitch)}</p>
      <h4>ماذا ستتعلم؟</h4>${li(c.outcomes)}
      <div class="mw-badges"><span>${c.modules.length} وحدات</span><span>${c.workshops_n || c.workshops.length} ورش عمل</span><span>كتاب خاص</span>${c.extras ? '<span>عرض تقديمي</span>' : ''}</div>
      ${c.price ? `<p class="mw-price"><strong>${c.price} €</strong> <small>شاملة الكتاب والورش</small></p>` : ''}
      <details class="mw-det"><summary>تفاصيل الدورة</summary>
        <h4>الوحدات</h4><ol>${c.modules.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <h4>ورش العمل</h4>${li(c.workshops)}
        <h4>الكتاب المرافق</h4><p>${esc(c.book.title)}</p>${c.extras ? '<h4>ومعها</h4>' + li(c.extras) : ''}</details>
      <div class="mw-course-actions">
        <button type="button" class="btn gold small" data-mw-join="${c.id}">اشترك في الدورة</button>
        <button type="button" class="btn small" data-mw-sample="${c.id}">جرّب وحدة مجانية</button>
        <button type="button" class="btn small" data-mw-unlock="${c.id}"><span aria-hidden="true">🔒</span> لدي رمز الدخول</button>
        ${c.promo ? `<a class="btn small" href="${esc(c.promo)}">عن الدورة</a>` : ''}
      </div></article>`;
  }
  function renderLearn(root) {
    const box = $('#mwCourses', root);
    if (!box) return;
    box.innerHTML = COURSES.length ? COURSES.map(courseCard).join('') : '<p class="mw-loading">تعذّر تحميل الدورات الآن.</p>';
  }

  function sendRequest(title, lines, msgAr, mailSubject, how) {
    const c = state.contact, t = lines.join('\n');
    const msg = msgAr + '\n' + t;
    const url = how === 'mail' ? `mailto:${c.email}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(msg)}`
      : `https://wa.me/${String(c.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener');
  }

  /* ---------- marriage contract: step-by-step wizard ---------- */
  const WZ_DOCS = [
    ['id', 'جواز السفر أو بطاقة الهوية لكل من الزوجين'],
    ['single', 'شهادة العزوبية (أو وثيقة الطلاق/الوفاة إن سبق الزواج)'],
    ['parents', 'اسما الأب والأم للزوجين'],
    ['addr', 'العنوان الحالي للزوجين'],
    ['mahr', 'المهر المتفق عليه'],
    ['wali', 'الاتفاق مع ولي الزوجة (وإن تعذّر فاسألا عالمًا موثوقًا قبل الموعد)'],
    ['wit', 'شاهدان: هويتهما أو جواز سفرهما']
  ];
  const WZ_DAY = ['الحضور قبل الموعد بربع ساعة', 'إحضار الوثائق الأصلية', 'حضور الزوجين والشاهدين (وولي الزوجة)', 'سؤال ما يشكل من الأحكام قبل إتمام العقد'];

  function renderWiz(root) {
    const box = $('#mwWiz', root); if (!box) return;
    const st = WIZ.step, c = state.contact;
    const bar = `<ol class="mw-wz-bar">${WZ_STEPS.map((t, i) => `<li class="${i + 1 === st ? 'on' : i + 1 < st ? 'done' : ''}"><button type="button" data-wz-goto="${i + 1}"${i + 1 > 2 && !WIZ.ref ? ' disabled' : ''}><b>${i + 1 < st ? '✓' : i + 1}</b><span>${t}</span></button></li>`).join('')}</ol>`;
    let body = '';
    if (st === 1) {
      body = `<h4>الخطوة الأولى: جهّزا الوثائق</h4><p class="mw-wz-lead">ضعا علامة على ما جهزتماه. القائمة النهائية تُؤكَّد عند التواصل.</p>
        <ul class="mw-wz-list">${WZ_DOCS.map(d => `<li><label><input type="checkbox" data-wz-chk="${d[0]}"${WIZ.checks[d[0]] ? ' checked' : ''}> <span>${esc(d[1])}</span></label></li>`).join('')}</ul>
        <div class="mw-wz-act"><button type="button" class="mw-nk-btn solid" data-wz-goto="2">التالي: إملاء البيانات</button></div>
        <p class="mw-wz-note">لا تحلّ شهادة العقد الدينية محلّ وثيقة الزواج المدني. يُرجى مراجعة الجهات المختصة لإتمام إجراءات الزواج المدني وفق القانون المعمول به. </p>
`;
    } else if (st === 2) {
      body = `<h4>الخطوة الثانية: إملاء بيانات العقد</h4>${certFormInner()}`;
    } else if (st === 3) {
      body = `<h4>الخطوة الثالثة: المراجعة والموعد</h4>
        ${WIZ.ref ? `<div class="mw-wz-ref"><span>رقم طلبكما</span><strong dir="ltr">${esc(WIZ.ref)}</strong><small>احتفظا به. الرقم للتنظيم فقط، ويكتمل الطلب بضغط «إرسال» في الرسالة المفتوحة.</small></div>` : '<p class="mw-wz-lead">لم تقدّما طلبًا بعد.</p>'}
        <p class="mw-wz-lead">نراجع طلبكما ونتواصل معكما على الهاتف الذي كتبتماه لتأكيد الموعد والوثائق. رسوم إجراء العقد وإصدار الشهادة 150 يورو، وتُؤكَّد طريقة السداد عند تأكيد الموعد.</p>
        <div class="mw-wz-act">
          <button type="button" class="mw-nk-btn" data-wz-status="1">متابعة حالة الطلب</button>
          <button type="button" class="mw-nk-btn solid" data-wz-goto="4">التالي: يوم العقد</button>
          <button type="button" class="mw-wz-link" data-wz-goto="2">رجوع</button>
        </div>`;
    } else {
      body = `<h4>الخطوة الرابعة: الحضور وإتمام العقد</h4><p class="mw-wz-lead">يوم العقد، تذكّرا:</p>
        <ul class="mw-wz-list plain">${WZ_DAY.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        <p class="mw-wz-lead mw-wz-dua">بارك الله لكما وبارك عليكما وجمع بينكما في خير.</p>
        <div class="mw-wz-act"><button type="button" class="mw-nk-btn" data-wz-goto="1">البدء من جديد</button></div>`;
    }
    box.innerHTML = tr(bar + '<div class="mw-wz-card">' + body + '</div>');
  }

  function openNikahStatus() {
    const c = state.contact;
    const btns = (c.whatsapp ? '<button class="btn" value="wa">إرسال عبر واتساب</button>' : '') + (c.email ? '<button class="btn ghost" value="mail">إرسال بالبريد</button>' : '');
    openDialog('متابعة طلب عقد القران', 'أدخلا رقم طلبكما فنرد عليكما بحالته.',
      `<label class="field"><span>رقم الطلب *</span><input name="ref" dir="ltr" autocapitalize="characters" value="${esc(WIZ.ref)}" placeholder="MW-XXXXX"></label>
       <label class="field"><span>اسم أحد الزوجين *</span><input name="name" value="${esc(WIZ.f.groom || '')}"></label>`,
      btns, (how, fd) => {
        const r = (fd.get('ref') || '').trim(), n = (fd.get('name') || '').trim();
        if (!r || !n) { form.querySelector('#dlgErr').textContent = 'أدخلا رقم الطلب والاسم.'; return; }
        sendRequest('', [`رقم الطلب: ${r}`, `الاسم: ${n}`], 'السلام عليكم، أرغب في متابعة حالة طلب عقد القران.', 'متابعة طلب عقد القران ' + r, how);
        dlg.close();
      });
  }

  function openJoin(cid) {
    const c = state.contact;
    const btns = (c.whatsapp ? '<button class="btn" value="wa">إرسال عبر واتساب</button>' : '') + (c.email ? '<button class="btn ghost" value="mail">إرسال بالبريد</button>' : '');
    openDialog('الاشتراك في دورة', 'يُرسَل طلبك مباشرة، وبعد تأكيد الاشتراك يصلك رمز الدخول الخاص بك.',
      `<label class="field"><span>الدورة *</span><select name="course">${COURSES.map(x => `<option value="${x.id}"${x.id === cid ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</select></label>
       <label class="field"><span>الاسم الكامل *</span><input name="name" autocomplete="name"></label>
       <label class="field"><span>رقم الهاتف *</span><input name="phone" type="tel" dir="ltr" autocomplete="tel"></label>
       <label class="field"><span>المدينة والبلد</span><input name="city"></label>
       <label class="field"><span>ملاحظات</span><textarea name="notes" style="min-height:70px"></textarea></label>`,
      btns, (how, fd) => {
        const name = (fd.get('name') || '').trim(), phone = (fd.get('phone') || '').trim();
        if (!name || !phone) { form.querySelector('#dlgErr').textContent = 'أدخل اسمك ورقم هاتفك لإرسال الطلب.'; return; }
        const co = COURSES.find(x => x.id === fd.get('course')) || {};
        sendRequest('', [`الدورة: ${co.title || ''}`, `الاسم: ${name}`, `الهاتف: ${phone}`, fd.get('city') ? `المدينة: ${fd.get('city')}` : '', fd.get('notes') ? `ملاحظات: ${fd.get('notes')}` : ''].filter(Boolean),
          'السلام عليكم، أرغب في الاشتراك في دورة.', 'الاشتراك في دورة: ' + (co.title || ''), how);
        dlg.close(); toast('فُتحت رسالة طلبك، اضغط «إرسال» لإتمامه.');
      });
  }

  /* ---------- locked course: decrypt in the browser with the subscriber's code ---------- */
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function decryptCourse(cid, code) {
    if (!window.crypto || !crypto.subtle) throw new Error('nocrypto');
    const r = await fetch(base + 'locked/' + cid + '.json');
    if (!r.ok) throw new Error('nofile');
    const d = await r.json();
    const norm2 = String(code).replace(/[\s-]+/g, '').toUpperCase();
    const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(norm2), 'PBKDF2', false, ['deriveKey']);
    for (const w of d.wraps) {
      try {
        const wk = await crypto.subtle.deriveKey({name: 'PBKDF2', salt: unb64(w.salt), iterations: d.iter, hash: 'SHA-256'}, km, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
        const raw = await crypto.subtle.decrypt({name: 'AES-GCM', iv: unb64(w.iv)}, wk, unb64(w.ct));
        const ck = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
        const pt = await crypto.subtle.decrypt({name: 'AES-GCM', iv: unb64(d.iv)}, ck, unb64(d.ct));
        return JSON.parse(new TextDecoder().decode(pt));
      } catch (e) { /* try next */ }
    }
    throw new Error('badcode');
  }

  function openUnlock(cid, auto) {
    const saved = (() => { try { return cid ? localStorage.getItem(KEYPREFIX + cid) || '' : ''; } catch (e) { return ''; } })();
    const run = async (id, code) => {
      const data = await decryptCourse(id, code);
      try { localStorage.setItem(KEYPREFIX + id, code); } catch (e) {}
      showViewer(COURSES.find(x => x.id === id), data);
    };
    if (auto && saved) { run(cid, saved).catch(() => openUnlock(cid, false)); return; }
    openDialog('فتح الدورة', 'أدخل رمز الدخول الذي وصلك بعد الاشتراك.',
      `<label class="field"><span>الدورة *</span><select name="course">${COURSES.map(x => `<option value="${x.id}"${x.id === cid ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</select></label>
       <label class="field"><span>رمز الدخول *</span><input name="code" dir="ltr" autocomplete="off" autocapitalize="characters" placeholder="XXXX-XXXX-XXXX" value="${esc(saved)}"></label>`,
      '<button class="btn gold" value="open">فتح</button>', async (how, fd) => {
        const code = (fd.get('code') || '').trim(), err = form.querySelector('#dlgErr');
        if (!code) { err.textContent = 'أدخل رمز الدخول.'; return; }
        err.textContent = 'جارٍ التحقق…';
        try { await run(fd.get('course'), code); dlg.close(); }
        catch (e) { err.textContent = e.message === 'nocrypto' ? 'يتطلب فتح الدورة اتصالًا آمنًا (https).' : e.message === 'nofile' ? 'لم يُنشر محتوى هذه الدورة بعد. سنخبرك عند فتحها.' : 'الرمز غير صحيح. تحقق منه أو تواصل معنا.'; }
      });
  }

  function openSample(cid) {
    fetch(base + 'samples/' + cid + '.json').then(r => { if (!r.ok) throw 0; return r.json(); })
      .then(d => { d.sample = true; showViewer(COURSES.find(x => x.id === cid), d); })
      .catch(() => toast('تعذّر تحميل الوحدة المجانية الآن.'));
  }

  function deckPane(sl, i) {
    const one = (x, n) => {
      const b = x.k === 'title' ? `<h2>${esc(x.t)}</h2><p>${esc(x.s || '')}</p>`
        : x.k === 'big' ? `<h2>${esc(x.t)}</h2><p class="big">${esc(x.s || '')}</p>`
        : `<h2>${esc(x.t)}</h2><ul>${(x.b || []).map(y => `<li>${esc(y)}</li>`).join('')}</ul>`;
      return `<section class="mw-slide ${esc(x.k || 'bullets')}" data-slide="${n}"${n ? ' hidden' : ''}>${b}</section>`;
    };
    return `<div class="mw-v-pane mw-deck" data-pane="slides" data-n="0"${i ? ' hidden' : ''}>
      <div class="mw-deck-stage">${sl.map(one).join('')}</div>
      <div class="mw-deck-nav"><button type="button" class="btn small" data-deck="prev">السابق</button><span data-deck-n>1 / ${sl.length}</span><button type="button" class="btn small" data-deck="next">التالي</button><button type="button" class="btn small" data-deck="full">ملء الشاشة</button></div>
      <p class="mw-deck-hint">يمكنك التنقل بمفاتيح الأسهم. الطباعة تُخرج كل شريحة في صفحة.</p></div>`;
  }
  function deckGo(v, dir) {
    const d = v.querySelector('.mw-deck'); if (!d) return;
    const all = d.querySelectorAll('[data-slide]'); let n = +d.dataset.n + dir;
    n = Math.max(0, Math.min(all.length - 1, n)); d.dataset.n = n;
    all.forEach((x, i) => x.hidden = i !== n);
    d.querySelector('[data-deck-n]').textContent = (n + 1) + ' / ' + all.length;
  }

  function showViewer(c, d) {
    const old = document.getElementById('mwViewer'); if (old) old.remove();
    const tabs = [['lessons', 'الدروس', d.lessons], ['workshops', 'ورش العمل', d.workshops], ['book', 'الكتاب', d.book ? [d.book] : []], ['slides', 'العرض التقديمي', d.slides]].filter(t => t[2] && t[2].length);
    const v = document.createElement('div');
    v.id = 'mwViewer'; v.className = 'mw-viewer'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.dir = 'rtl'; v.lang = 'ar'; v.dataset.noi18n = '1';
    v.innerHTML = `<div class="mw-v-box"><header><div><small>دورة</small><h2>${esc(c ? c.title : '')}</h2></div>
        <div><button type="button" class="btn small" data-v="print">طباعة</button> <button type="button" class="btn small" data-v="close">إغلاق</button></div></header>
      ${d.intro ? `<p class="mw-v-intro">${esc(d.intro)}</p>` : ''}
      ${d.sample ? '<div class="mw-v-sample"><span>هذه وحدة مجانية من الدورة. باقي الوحدات وورش العمل والكتاب لمشتركي الدورة.</span> <button type="button" class="btn gold small" data-v="join">اشترك في الدورة</button></div>' : ''}
      <div class="mw-v-tabs" role="tablist">${tabs.map((t, i) => `<button type="button" role="tab" data-tab="${t[0]}" aria-selected="${i === 0}">${t[1]}</button>`).join('')}</div>
      ${tabs.map((t, i) => t[0] === 'slides' ? deckPane(t[2], i) : `<div class="mw-v-pane" data-pane="${t[0]}"${i ? ' hidden' : ''}>${t[2].map(x => `<article><h3>${esc(x.title)}</h3>${x.pdf ? '<p><a class="btn gold small" data-pdf download="book.pdf">تحميل الكتاب (PDF)</a></p>' : ''}<div>${x.html || ''}</div></article>`).join('')}</div>`).join('')}
    </div>`;
    if (d.book && d.book.pdf) {
      const bytes = unb64(d.book.pdf), url = URL.createObjectURL(new Blob([bytes], {type: 'application/pdf'}));
      $$('[data-pdf]', v).forEach(a => { a.href = url; a.download = (d.book.title || 'book') + '.pdf'; });
    }
    document.body.appendChild(v); document.body.style.overflow = 'hidden';
    const close = () => { v.remove(); document.body.style.overflow = ''; };
    v.addEventListener('click', e => {
      const t = e.target.closest('[data-tab]');
      if (t) { $$('[data-tab]', v).forEach(b => b.setAttribute('aria-selected', String(b === t))); $$('[data-pane]', v).forEach(p => p.hidden = p.dataset.pane !== t.dataset.tab); return; }
      const dk = e.target.closest('[data-deck]');
      if (dk) {
        if (dk.dataset.deck === 'full') { const st = v.querySelector('.mw-deck-stage'); if (st.requestFullscreen) st.requestFullscreen().catch(() => {}); } else deckGo(v, dk.dataset.deck === 'next' ? 1 : -1);
        return;
      }
      const a = e.target.closest('[data-v]'); if (!a) return;
      if (a.dataset.v === 'close') close(); else if (a.dataset.v === 'join') { close(); openJoin(c.id); } else window.print();
    });
    document.addEventListener('keydown', function k(e) {
      if (!document.body.contains(v)) { document.removeEventListener('keydown', k); return; }
      if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); return; }
      const dp = v.querySelector('.mw-deck');
      if (dp && !dp.hidden && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || ''))) { e.preventDefault(); deckGo(v, e.key === 'ArrowLeft' ? 1 : -1); }
    });
  }

  /* ---------- quiz ---------- */
  const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

  function quizStart() {
    quiz.i = 0; quiz.answers = []; quiz.done = false;
    quiz.order = QUESTIONS.map(() => shuffle(STYLE_KEYS));
  }

  function renderQuiz(root) {
    const box = $('#mwQuiz', root);
    if (!box) return;
    if (!quiz.order.length && !quiz.done && quiz.i === 0 && !quiz.started) {
      box.innerHTML = `<div class="mw-quiz-intro"><p>اقرأ كل سؤال، واختر الإجابة الأقرب إلى طبعك <strong>في الغالب</strong>، لا إلى ما تتمنى أن تكونه.</p>
        <button type="button" class="btn gold" data-mw-quiz="start">ابدأ الاختبار</button></div>`;
      return;
    }
    if (quiz.done) { box.innerHTML = resultHtml(); const sel = $('#mwA', root); return; }
    const n = QUESTIONS.length, i = quiz.i, q = QUESTIONS[i];
    box.innerHTML = `<div class="mw-q" aria-live="polite">
        <div class="mw-prog"><span>السؤال ${i + 1} من ${n}</span><div class="mw-bar"><i style="width:${Math.round(i / n * 100)}%"></i></div></div>
        <h3>${esc(q.q)}</h3>
        <div class="mw-opts" role="radiogroup" aria-label="${esc(q.q)}">
          ${quiz.order[i].map(k => `<button type="button" class="mw-opt${quiz.answers[i] === k ? ' on' : ''}" role="radio" aria-checked="${quiz.answers[i] === k}" data-mw-ans="${k}">${esc(q.a[k])}</button>`).join('')}
        </div>
        <div class="mw-q-nav">${i > 0 ? '<button type="button" class="btn small" data-mw-quiz="back">السابق</button>' : '<span></span>'}
          <button type="button" class="btn small" data-mw-quiz="restart">إعادة البدء</button></div>
      </div>`;
  }

  function scores() {
    const s = {hazim: 0, mutafael: 0, mutaawin: 0, mudaqqiq: 0};
    quiz.answers.forEach(k => { if (k) s[k]++; });
    return s;
  }

  function resultHtml() {
    const s = scores(), total = QUESTIONS.length;
    const rank = STYLE_KEYS.slice().sort((a, b) => s[b] - s[a] || STYLE_KEYS.indexOf(a) - STYLE_KEYS.indexOf(b));
    const p1 = rank[0], p2 = rank[1], tie = s[p2] === s[p1] || s[p2] >= s[p1] - 1;
    const st = STYLES[p1];
    return `<div class="mw-result">
      <p class="mw-kicker">أسلوبك الغالب</p>
      <h3 class="mw-style">${esc(st.name)} <small>(${esc(st.sub)})</small></h3>
      ${s[p2] > 0 ? `<p class="mw-second">${tie ? 'ولديك قرب واضح من أسلوب' : 'ويليه أسلوب'} <strong>${esc(STYLES[p2].name)}</strong>. أغلبنا مزيج، ويغلب علينا أسلوب أو اثنان.</p>` : ''}
      <div class="mw-bars">${rank.map(k => `<div class="mw-brow"><span>${esc(STYLES[k].name)}</span><div class="mw-bar"><i style="width:${Math.round(s[k] / total * 100)}%"></i></div><b>${s[k]}</b></div>`).join('')}</div>
      <div class="mw-grid2">
        <div><h4>سماتك الغالبة</h4><p>${esc(st.traits)}</p><h4>ما تحتاجه</h4><p>${esc(st.need)}</p><h4>تحدّيك في الزواج</h4><p>${esc(st.challenge)}</p></div>
        <div><h4>نقاط قوتك</h4>${list(st.strengths)}<h4>قد يتعبك ويتعب شريكك</h4>${list(st.struggles)}</div>
      </div>
      <h4>ثلاث خطوات تخدمك</h4>${list(st.tips, true)}
      <h4>كيف يتفاهم معك الآخرون؟</h4><p>${esc(st.withHim)}</p>
      <h4>ما قد يناسبك في الشريك</h4><p>${esc(st.partner)} وتذكّر أن التشابه ليس شرطًا؛ المهم الاحترام وحسن إدارة الاختلاف.</p>
      <div class="mw-q-nav"><button type="button" class="btn small" data-mw-quiz="restart">أعد الاختبار</button>
        <button type="button" class="btn small" data-mw-setpair="${p1}">قارن مع نمط شريكي</button>
        <button type="button" class="btn gold small" data-session data-topic="تحليل نمط الشخصية: ${esc(st.name)}">اطلب استشارة</button></div>
    </div>`;
  }

  function renderPair(root) {
    const a = $('#mwA', root), b = $('#mwB', root), out = $('#mwPairOut', root);
    if (!a || !b || !out) return;
    const k = pairKey(a.value, b.value), p = PAIRS[k], A = STYLES[a.value], B = STYLES[b.value];
    out.innerHTML = p ? `<div class="mw-pair-card"><h4>${esc(A.name)} + ${esc(B.name)}</h4>
        <p><strong>موضع الاحتكاك:</strong> ${esc(p.c)}</p>
        <p><strong>موضع التكامل:</strong> ${esc(p.s)}</p>
        <p><strong>ما يساعدكما:</strong> ${esc(p.t)}</p>
        <p class="mw-fine">ملاحظات تدريبية للتفكير، وليست قاعدة ثابتة.</p></div>` : '';
  }

  /* ---------- wiring ---------- */
  function scrollToId(id, root) {
    const el = document.getElementById(id) || $('#' + id, root);
    if (el && el.tagName === 'DETAILS') el.open = true;
    if (el) el.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
  }

  function openProblem(id, root) {
    if (!$('#mwSearch', root)) { window.MW_OPEN = id; setTimeout(() => { window.MW_OPEN = null; }, 4000); location.hash = 'mawadda-library'; return; }
    ensureData().then(() => {
      const p = LIB && LIB.find(x => x.id === id);
      if (!p) return;
      flt.stage = p.stage; flt.q = ''; const s = $('#mwSearch', root); if (s) s.value = '';
      renderList(root);
      const d = document.getElementById(id);
      if (d) { d.open = true; scrollToId(id, root); }
    });
  }

  window.mawaddaMount = function () {
    const root = $('.mw');
    if (!root) return;
    flt.stage = 'all'; flt.q = '';
    quiz.i = 0; quiz.answers = []; quiz.done = false; quiz.order = []; quiz.started = false;
    SV.step = 0; SV.role = ''; SV.own = ['', '', '']; SV.picks = []; SV.res = null;
    renderQuiz(root); renderPair(root); renderWiz(root); renderSurvey(root); svCounts(root); if (window.MW_TOPIC) { BK.topic = window.MW_TOPIC; window.MW_TOPIC = ''; } if ($('#mwBook', root)) renderBook(root); renderPackages(root);
    ensureData().then(() => { if (!document.body.contains(root)) return; renderList(root); renderCounts(root); renderAdvisor(root); renderLearn(root);  if (window.MW_OPEN) openProblem(window.MW_OPEN, root); });

    root.addEventListener('input', e => {
      const bf = e.target.closest('[data-bk-f]'); if (bf) { const k = bf.dataset.bkF; if (k === 'topic') BK.topic = bf.value; else BK.f[k] = bf.value; return; }
      const so = e.target.closest('[data-sv-own]'); if (so) { SV.own[+so.dataset.svOwn] = so.value; return; }
      const cf = e.target.closest('[data-cf]'); if (cf) { WIZ.cfv[cf.dataset.cf] = cf.value; return; }
      const ck = e.target.closest('[data-wz-chk]'); if (ck) WIZ.checks[ck.dataset.wzChk] = ck.checked;
    });
    root.addEventListener('click', e => {
      if (svClick(e, root) || bkClick(e, root)) return;
      if (e.target.closest('[data-cf-submit]')) { cfSubmit(root); return; }
      const out = $('#mwCfOut', root), cs = e.target.closest('[data-cf-send]');
      if (cs && out) { sendRequest('', [tr('رقم الطلب') + ': ' + out.dataset.ref, tr('بيانات عقد الزواج (مشفّرة):'), out.dataset.pack], tr('السلام عليكم، هذه بيانات عقد الزواج.'), tr('بيانات عقد الزواج ') + out.dataset.ref, cs.dataset.cfSend); return; }
      if (e.target.closest('[data-cf-copy]') && out) { (navigator.clipboard ? navigator.clipboard.writeText(out.dataset.pack) : Promise.reject()).then(() => toast(tr('تم النسخ')), () => toast(tr('تعذّر النسخ، حدّد النص وانسخه'))); return; }
      if (e.target.closest('[data-cf-dl]') && out) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out.dataset.pack], {type: 'text/plain'})); a.download = out.dataset.ref + '.txt'; a.click(); return; }
      const jn = e.target.closest('[data-mw-join]'); if (jn) { openJoin(jn.dataset.mwJoin); return; }
      const wg = e.target.closest('[data-wz-goto]');
      if (wg) { WIZ.step = +wg.dataset.wzGoto || 1; WIZ.err = ''; renderWiz(root); scrollToId('mw-wiz', root); return; }
      if (e.target.closest('[data-wz-status]')) { location.hash = 'mawadda-track'; return; }
      if (e.target.closest('[data-trk-go]')) { trkCheck(root); return; }
      if (e.target.closest('[data-mw-nikah-status]')) { openNikahStatus(); return; }
      if (e.target.closest('[data-mw-nikah]')) { location.hash = 'mawadda-nikah'; return; }
      const sm = e.target.closest('[data-mw-sample]'); if (sm) { openSample(sm.dataset.mwSample); return; }
      const un = e.target.closest('[data-mw-unlock]'); if (un) { openUnlock(un.dataset.mwUnlock, true); return; }
      const go = e.target.closest('[data-mw-go]');
      if (go) { const pg = MWP_GO[go.dataset.mwGo]; if (pg && pg !== curPage) location.hash = pg === 'home' ? 'mawadda' : 'mawadda-' + pg; else scrollToId(go.dataset.mwGo, root); return; }
      const st = e.target.closest('[data-mw-stage]'); if (st && curPage === 'library') { flt.stage = st.dataset.mwStage; flt.q = ''; const s = $('#mwSearch', root); if (s) s.value = ''; renderList(root); scrollToId('mw-problems', root); return; }
      const fl = e.target.closest('[data-mw-filter]'); if (fl) { flt.stage = fl.dataset.mwFilter; renderList(root); return; }
      const op = e.target.closest('[data-mw-open]'); if (op) { openProblem(op.dataset.mwOpen, root); return; }
      const qa = e.target.closest('[data-mw-ans]');
      if (qa) {
        quiz.answers[quiz.i] = qa.dataset.mwAns; renderQuiz(root);
        setTimeout(() => { if (quiz.i < QUESTIONS.length - 1) quiz.i++; else quiz.done = true; renderQuiz(root); const b = $('#mwQuiz', root); if (b) b.scrollIntoView({block: 'nearest'}); }, 220);
        return;
      }
      const qn = e.target.closest('[data-mw-quiz]');
      if (qn) {
        const a = qn.dataset.mwQuiz;
        if (a === 'start' || a === 'restart') { quizStart(); quiz.started = a === 'start' || true; renderQuiz(root); }
        if (a === 'back' && quiz.i > 0) { quiz.i--; renderQuiz(root); }
        return;
      }
      const sp = e.target.closest('[data-mw-setpair]');
      if (sp) { const a = $('#mwA', root); if (a) { a.value = sp.dataset.mwSetpair; renderPair(root); scrollToId('mwPair', root); } return; }
    });
    const search = $('#mwSearch', root);
    if (search) { let t; search.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { flt.q = search.value; renderList(root); }, 150); }); }
    ['mwA', 'mwB'].forEach(id => { const el = $('#' + id, root); if (el) el.addEventListener('change', () => renderPair(root)); });
  };
})();
