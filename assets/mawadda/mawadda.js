/* مودة للاستشارات الأسرية — platform module (Arabic first).
   Loaded before the main site script; uses its helpers (state, LAT, RUB, openSessionBooking) at call time only. */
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
    ['هل الاستشارة الأسرية عن بُعد أم حضورية؟', 'الاستشارة الأولى المجانية تكون عن بُعد، عبر الإنترنت. أما الجلسات اللاحقة فيُتفق على شكلها وموعدها عند التواصل. أرسل طلبك من «احجز استشارتك الأولى مجانًا» واذكر موضوعك.'],
    ['كيف أدفع وما سياسة الاسترداد؟', 'تُحدَّد طريقة الدفع وشروط الاشتراك عند تأكيد طلبك، قبل أي دفع. اسأل عمّا يهمك وقت التواصل.'],
    ['هل بياناتي محفوظة؟', 'لا يخزّن الموقع بيانات طلبك؛ تُرسَل رسالتك عبر واتساب أو بريدك فقط عند ضغطك «إرسال». التفاصيل في صفحة الخصوصية.'],
    ['هل المحتوى متاح بالألمانية أو الإنجليزية؟', 'حاليًا بالعربية فقط، وستُضاف ترجمات لاحقًا.']
  ];
  /* marriage-contract pages (steps, data form, tracking) come in Arabic, German, English and Turkish with a language switch; the rest of the site stays Arabic */
  const NK_LANGS = [['ar', 'العربية'], ['de', 'Deutsch'], ['en', 'English'], ['tr', 'Türkçe']];
  const NK_PAGES = ['nikah', 'nikahdata', 'track'];
  let NKL = 'ar';
  try { const l = localStorage.getItem('mw-nk-lang'); if (NK_LANGS.some(x => x[0] === l)) NKL = l; } catch (e) {}
  const NK_TX = {"eyebrow": ["مودة للاستشارات الأسرية", "Mawadda – Familienberatung", "Mawadda Family Counselling", "Mawadda Aile Danışmanlığı"], "mawadda": ["مودة", "Mawadda", "Mawadda", "Mawadda"], "crumbsAria": ["مسار الصفحة", "Brotkrumen-Navigation", "Breadcrumb", "Sayfa yolu"], "langAria": ["اللغة", "Sprache", "Language", "Dil"], "t_nikah": ["عقود الزواج", "Eheschließung (Nikah)", "Marriage contracts (Nikah)", "Nikâh akdi"], "t_nikahdata": ["بيانات عقد الزواج", "Daten zur Eheschließung", "Marriage contract details", "Nikâh akdi bilgileri"], "t_track": ["تتبّع الطلب", "Antrag verfolgen", "Track your request", "Başvuru takibi"], "heroP": ["أربع خطوات واضحة من تجهيز الوثائق إلى يوم العقد. قدّما طلبكما، وستحصلان على رقم للطلب تتابعان به حالته في أي وقت.", "Vier klare Schritte von den Unterlagen bis zum Tag der Eheschließung. Stellen Sie Ihren Antrag und erhalten Sie eine Antragsnummer, mit der Sie den Stand jederzeit verfolgen können.", "Four clear steps from preparing your documents to the day of the contract. Submit your request and you will receive a request number to follow its status at any time.", "Belgeleri hazırlamaktan akit gününe kadar dört net adım. Başvurunuzu yapın; durumunu istediğiniz zaman takip edebileceğiniz bir başvuru numarası alırsınız."], "start": ["ابدآ الخطوات", "Schritte starten", "Start the steps", "Adımlara başla"], "trackBtn": ["تتبّع طلبك", "Antrag verfolgen", "Track your request", "Başvurunuzu takip edin"], "steps": ["الخطوات", "Die Schritte", "The steps", "Adımlar"], "feeT": ["رسوم العقد", "Gebühr", "Fee", "Ücret"], "feeTx": ["رسوم إجراء عقد الزواج وإصدار الشهادة. تُؤكَّد طريقة السداد عند تأكيد الموعد.", "Gebühr für die Durchführung der Eheschließung und die Ausstellung der Bescheinigung. Die Zahlungsweise wird bei der Terminbestätigung bestätigt.", "Fee for conducting the marriage contract and issuing the certificate. The payment method is confirmed when the appointment is confirmed.", "Akdin yapılması ve belgenin düzenlenmesi için ücret. Ödeme şekli randevu onaylandığında netleştirilir."], "faqT": ["أسئلة شائعة عن العقد", "Häufige Fragen zur Eheschließung", "Frequently asked questions about the contract", "Akit hakkında sık sorulan sorular"], "f1q": ["ما الوثائق المطلوبة؟", "Welche Unterlagen werden benötigt?", "What documents are required?", "Hangi belgeler gerekli?"], "f1a": ["الزوج: جواز السفر أو بطاقة الهوية، شهادة عزوبية.\nالزوجة: جواز السفر أو بطاقة الهوية، شهادة عزوبية.\nالشاهدان: جواز سفر أو بطاقة هوية لكل منهما. وتُؤكَّد القائمة النهائية عند التواصل.", "Bräutigam: Reisepass oder Personalausweis, Ledigkeitsbescheinigung.\nBraut: Reisepass oder Personalausweis, Ledigkeitsbescheinigung.\nTrauzeugen: Reisepass oder Personalausweis für beide. Die endgültige Liste wird bei der Kontaktaufnahme bestätigt.", "Groom: passport or ID card, certificate of no impediment (single status).\nBride: passport or ID card, certificate of no impediment (single status).\nWitnesses: passport or ID card for each. The final list is confirmed when we get in touch.", "Damat: pasaport veya kimlik kartı, bekârlık belgesi.\nGelin: pasaport veya kimlik kartı, bekârlık belgesi.\nŞahitler: her biri için pasaport veya kimlik kartı. Nihai liste iletişim sırasında onaylanır."], "f2q": ["كيف نحصل على موعد وكم ننتظر؟", "Wie bekommen wir einen Termin und wie lange müssen wir warten?", "How do we get an appointment, and how long is the wait?", "Nasıl randevu alırız, ne kadar beklemeliyiz?"], "f2a": ["قدّما الطلب هنا، فنراجعه ونتواصل معكما لتأكيد الموعد. ومدة الانتظار تتوقف على المواعيد المتاحة، وتُبلَّغان بها عند التواصل.", "Stellen Sie den Antrag hier. Wir prüfen ihn und melden uns zur Terminbestätigung. Die Wartezeit hängt von den verfügbaren Terminen ab und wird Ihnen bei der Kontaktaufnahme mitgeteilt.", "Submit your request here and we will review it and contact you to confirm the appointment. The waiting time depends on the available slots, and you will be told when we contact you.", "Başvurunuzu buradan yapın; inceleyip randevuyu teyit etmek için sizinle iletişime geçeriz. Bekleme süresi uygun randevulara bağlıdır ve iletişim sırasında bildirilir."], "f3q": ["ماذا لو لم يكن للزوجة ولي؟", "Was, wenn die Braut keinen Wali (Vormund) hat?", "What if the bride has no wali (guardian)?", "Gelinin velisi yoksa ne olur?"], "f3a": ["تختلف أحكام الولاية في عقد الزواج باختلاف المذهب الفقهي المعتمد لدى الزوجين. لذا يلزم ذكر ذلك عند تقديم الطلب، مع بيان المذهب الفقهي للعروسين، لنرتّب العقد على الوجه الذي يوافقه.", "Die Regelungen zur Vormundschaft (Wali) bei der Eheschließung unterscheiden sich je nach islamischer Rechtsschule (Madhhab) der Eheleute. Bitte geben Sie dies bei der Antragstellung an und nennen Sie die Rechtsschule von Braut und Bräutigam, damit wir die Eheschließung entsprechend vorbereiten können.", "The rules on guardianship (wali) in a marriage contract differ according to the school of Islamic law (madhhab) the couple follow. Please therefore state this when you submit your request, together with the madhhab of both spouses, so that we can arrange the contract in the way that fits it.", "Nikâhta velâyet hükümleri, çiftin tabi olduğu fıkıh mezhebine göre farklılık gösterir. Bu nedenle başvuru sırasında bunu ve her iki eşin mezhebini belirtmeniz gerekir; akdi buna uygun şekilde düzenleyelim."], "f4q": ["هل يُشترط الزواج المدني قبل العقد؟", "Muss vor der Eheschließung eine standesamtliche Eheschließung erfolgen?", "Is a civil marriage required before the contract?", "Akitten önce resmî nikâh şart mı?"], "f4a": ["يسمح القانون الألماني بذلك، ولا تحلّ شهادة العقد الدينية محلّ وثيقة الزواج المدني، فيُرجى مراجعة الجهات المختصة لإتمام إجراءاته.", "Das deutsche Recht erlaubt dies. Die religiöse Bescheinigung ersetzt jedoch nicht die standesamtliche Eheschließung; bitte wenden Sie sich an die zuständigen Behörden, um diese abzuschließen.", "German law permits this. The religious marriage certificate does not replace the civil marriage record, so please contact the competent authorities to complete the civil procedures.", "Alman hukuku buna izin verir. Dinî nikâh belgesi resmî evlilik belgesinin yerini tutmaz; resmî işlemler için lütfen yetkili makamlara başvurun."], "f5q": ["من يصلح شاهدًا؟", "Wer kann Trauzeuge sein?", "Who can be a witness?", "Kimler şahit olabilir?"], "f5a": ["شروط الشهادة مسألة شرعية، فاسألا عالمًا موثوقًا. وإن لم تجدا شاهدين فاذكرا ذلك في الطلب وسنبحث معكما في الترتيب.", "Die Voraussetzungen für Trauzeugen sind eine religiöse Frage; fragen Sie eine vertrauenswürdige Gelehrte bzw. einen vertrauenswürdigen Gelehrten. Falls Sie keine Zeugen finden, geben Sie dies im Antrag an, und wir suchen gemeinsam eine Lösung.", "The conditions for witnesses are a religious question, so please ask a trusted scholar. If you cannot find two witnesses, mention it in your request and we will look into arrangements together.", "Şahitlik şartları şer'î bir konudur; lütfen güvendiğiniz bir âlime danışın. İki şahit bulamazsanız bunu başvuruda belirtin; birlikte bir düzenleme araştırırız."], "f6q": ["هل يمكن العقد عبر مكالمة فيديو؟", "Ist eine Eheschließung per Videoanruf möglich?", "Can the contract be conducted by video call?", "Akit görüntülü görüşmeyle yapılabilir mi?"], "f6a": ["لا نعدكما بذلك. الأصل حضور الزوجين والشاهدين، وأي استثناء يُبحث عند التواصل ويُسأل فيه أهل العلم.", "Das können wir nicht zusagen. Grundsätzlich sind Braut, Bräutigam und Trauzeugen anwesend; Ausnahmen besprechen wir bei der Kontaktaufnahme und klären sie mit Gelehrten.", "We cannot promise this. The rule is that the couple and the witnesses are present; any exception is discussed when we get in touch and scholars are consulted.", "Bunu garanti edemeyiz. Esas olan çiftin ve şahitlerin hazır bulunmasıdır; herhangi bir istisna iletişim sırasında görüşülür ve ehl-i ilme danışılır."], "f7q": ["لا نسكن في المدينة نفسها، هل يمكن ذلك؟", "Wir wohnen nicht in derselben Stadt. Ist das möglich?", "We do not live in the same city. Is that possible?", "Aynı şehirde oturmuyoruz, mümkün mü?"], "f7a": ["اذكرا مدينتكما في الطلب، ونتفق معكما على الترتيب المناسب.", "Geben Sie Ihre Städte im Antrag an; wir vereinbaren dann eine passende Lösung.", "State your cities in the request and we will agree on a suitable arrangement with you.", "Başvuruda şehirlerinizi belirtin; size uygun bir düzenleme üzerinde anlaşırız."], "f8q": ["بأي لغة يُعقد القران؟", "In welcher Sprache wird die Eheschließung durchgeführt?", "In which language is the contract conducted?", "Akit hangi dilde yapılır?"], "f8a": ["اذكرا لغتكما المفضلة في الطلب ونتفق عليها عند التواصل.", "Geben Sie Ihre bevorzugte Sprache im Antrag an; wir stimmen sie bei der Kontaktaufnahme ab.", "State your preferred language in the request and we will agree on it when we get in touch.", "Tercih ettiğiniz dili başvuruda belirtin; iletişim sırasında üzerinde anlaşırız."], "s1": ["تجهيز الوثائق", "Unterlagen vorbereiten", "Prepare documents", "Belgeleri hazırlama"], "s2": ["إملاء البيانات", "Daten eintragen", "Enter details", "Bilgileri girme"], "s3": ["المراجعة والموعد", "Prüfung und Termin", "Review and appointment", "İnceleme ve randevu"], "s4": ["الحضور وإتمام العقد", "Anwesenheit und Abschluss", "Attendance and completion", "Katılım ve akdin tamamlanması"], "h1": ["الخطوة الأولى: جهّزا الوثائق", "Schritt 1: Unterlagen vorbereiten", "Step 1: Prepare the documents", "1. Adım: Belgeleri hazırlayın"], "h1lead": ["ضعا علامة على ما جهزتماه. القائمة النهائية تُؤكَّد عند التواصل.", "Haken Sie ab, was Sie bereits haben. Die endgültige Liste wird bei der Kontaktaufnahme bestätigt.", "Tick what you have already prepared. The final list is confirmed when we get in touch.", "Hazırladıklarınızı işaretleyin. Nihai liste iletişim sırasında onaylanır."], "doc_id": ["جواز السفر أو بطاقة الهوية لكل من الزوجين", "Reisepass oder Personalausweis beider Ehepartner", "Passport or ID card of both spouses", "Her iki eşin pasaportu veya kimlik kartı"], "doc_single": ["شهادة العزوبية (أو وثيقة الطلاق/الوفاة إن سبق الزواج)", "Ledigkeitsbescheinigung (bzw. Scheidungs-/Sterbeurkunde bei früherer Ehe)", "Certificate of no impediment (or divorce/death certificate if previously married)", "Bekârlık belgesi (daha önce evlilik varsa boşanma/vefat belgesi)"], "doc_parents": ["اسما الأب والأم للزوجين", "Namen von Vater und Mutter beider Ehepartner", "Names of the father and mother of both spouses", "Her iki eşin anne ve baba adları"], "doc_addr": ["العنوان الحالي للزوجين", "Aktuelle Anschrift beider Ehepartner", "Current address of both spouses", "Her iki eşin güncel adresi"], "doc_mahr": ["المهر المتفق عليه", "Vereinbarte Brautgabe (Mahr)", "The agreed mahr (bridal gift)", "Üzerinde anlaşılan mehir"], "doc_wali": ["الاتفاق مع ولي الزوجة (وإن تعذّر فاسألا عالمًا موثوقًا قبل الموعد)", "Absprache mit dem Wali der Braut (falls nicht möglich, vor dem Termin eine vertrauenswürdige Gelehrte bzw. einen Gelehrten fragen)", "Agreement with the bride’s wali (if not possible, ask a trusted scholar before the appointment)", "Gelinin veliyle mutabakat (mümkün değilse randevudan önce güvenilir bir âlime danışın)"], "doc_wit": ["شاهدان: هويتهما أو جواز سفرهما", "Zwei Trauzeugen: Ausweis oder Reisepass", "Two witnesses: their ID or passport", "İki şahit: kimlikleri veya pasaportları"], "nextData": ["التالي: إملاء البيانات", "Weiter: Daten eintragen", "Next: enter details", "Sonraki: bilgileri girin"], "civilNote": ["لا تحلّ شهادة العقد الدينية محلّ وثيقة الزواج المدني. يُرجى مراجعة الجهات المختصة لإتمام إجراءات الزواج المدني وفق القانون المعمول به.", "Die religiöse Bescheinigung ersetzt nicht die standesamtliche Eheschließung. Bitte wenden Sie sich an die zuständigen Behörden, um die zivile Eheschließung nach geltendem Recht abzuschließen.", "The religious marriage certificate does not replace the civil marriage record. Please contact the competent authorities to complete the civil marriage procedures in accordance with the applicable law.", "Dinî nikâh belgesi resmî evlilik belgesinin yerini tutmaz. Resmî evlilik işlemlerini yürürlükteki hukuka uygun biçimde tamamlamak için lütfen yetkili makamlara başvurun."], "h2": ["الخطوة الثانية: إملاء بيانات العقد", "Schritt 2: Daten zur Eheschließung eintragen", "Step 2: Enter the contract details", "2. Adım: Akit bilgilerini girin"], "h3": ["الخطوة الثالثة: المراجعة والموعد", "Schritt 3: Prüfung und Termin", "Step 3: Review and appointment", "3. Adım: İnceleme ve randevu"], "refLabel": ["رقم طلبكما", "Ihre Antragsnummer", "Your request number", "Başvuru numaranız"], "refKeep": ["احتفظا به. الرقم للتنظيم فقط، ويكتمل الطلب بضغط «إرسال» في الرسالة المفتوحة.", "Bitte aufbewahren. Die Nummer dient nur der Organisation; der Antrag ist erst abgeschlossen, wenn Sie in der geöffneten Nachricht auf „Senden“ drücken.", "Keep it. The number is for organisation only; the request is complete once you press “Send” in the message that opens.", "Saklayın. Numara yalnızca düzen içindir; başvuru, açılan mesajda «Gönder»e bastığınızda tamamlanır."], "noReq": ["لم تقدّما طلبًا بعد.", "Sie haben noch keinen Antrag gestellt.", "You have not submitted a request yet.", "Henüz başvuru yapmadınız."], "reviewLead": ["نراجع طلبكما ونتواصل معكما على الهاتف الذي كتبتماه لتأكيد الموعد والوثائق. رسوم إجراء العقد وإصدار الشهادة 150 يورو، وتُؤكَّد طريقة السداد عند تأكيد الموعد.", "Wir prüfen Ihren Antrag und melden uns unter der angegebenen Telefonnummer, um Termin und Unterlagen zu bestätigen. Die Gebühr für die Durchführung und die Ausstellung der Bescheinigung beträgt 150 €; die Zahlungsweise wird bei der Terminbestätigung bestätigt.", "We review your request and contact you on the phone number you gave to confirm the appointment and the documents. The fee for conducting the contract and issuing the certificate is €150, and the payment method is confirmed when the appointment is confirmed.", "Başvurunuzu inceler, randevuyu ve belgeleri teyit etmek için yazdığınız telefondan sizinle iletişime geçeriz. Akdin yapılması ve belgenin düzenlenmesi ücreti 150 avrodur; ödeme şekli randevu onaylandığında netleştirilir."], "trackStatusBtn": ["متابعة حالة الطلب", "Antragsstatus verfolgen", "Follow request status", "Başvuru durumunu takip et"], "nextDay": ["التالي: يوم العقد", "Weiter: Tag der Eheschließung", "Next: the day of the contract", "Sonraki: akit günü"], "back": ["رجوع", "Zurück", "Back", "Geri"], "h4": ["الخطوة الرابعة: الحضور وإتمام العقد", "Schritt 4: Anwesenheit und Abschluss", "Step 4: Attendance and completion of the contract", "4. Adım: Katılım ve akdin tamamlanması"], "dayLead": ["يوم العقد، تذكّرا:", "Am Tag der Eheschließung bitte beachten:", "On the day of the contract, remember:", "Akit günü şunları unutmayın:"], "d1": ["الحضور قبل الموعد بربع ساعة", "Eine Viertelstunde vor dem Termin da sein", "Arrive a quarter of an hour before the appointment", "Randevudan çeyrek saat önce gelin"], "d2": ["إحضار الوثائق الأصلية", "Originalunterlagen mitbringen", "Bring the original documents", "Belgelerin asıllarını getirin"], "d3": ["حضور الزوجين والشاهدين (وولي الزوجة)", "Braut, Bräutigam und Trauzeugen (und der Wali der Braut) sind anwesend", "The couple and the two witnesses (and the bride’s wali) are present", "Çift ve iki şahit (ve gelinin velisi) hazır bulunur"], "d4": ["سؤال ما يشكل من الأحكام قبل إتمام العقد", "Offene religiöse Fragen vor dem Abschluss klären", "Ask about any religious ruling you are unsure of before the contract is completed", "Akit tamamlanmadan önce şüpheli olan hükümleri sorun"], "dua": ["بارك الله لكما وبارك عليكما وجمع بينكما في خير.", "Möge Gott Sie beide segnen und Sie in Gutem zusammenführen.", "May God bless you both, shower blessings upon you and unite you in goodness.", "Allah sizi mübarek kılsın, üzerinize bereket versin ve ikinizi hayırda birleştirsin."], "restart": ["البدء من جديد", "Neu beginnen", "Start again", "Baştan başla"], "trkLead": ["اكتبا رقم طلبكما (مثل <b dir=\"ltr\">MW-XXXXX</b>) لتعرفا حالته. تُحدَّث الحالة يدويًا، فقد تتأخر قليلًا عن الواقع.", "Geben Sie Ihre Antragsnummer ein (z. B. <b dir=\"ltr\">MW-XXXXX</b>), um den Stand zu sehen. Der Status wird manuell aktualisiert und kann daher etwas verzögert sein.", "Enter your request number (e.g. <b dir=\"ltr\">MW-XXXXX</b>) to see its status. The status is updated manually, so it may lag slightly behind reality.", "Durumunu görmek için başvuru numaranızı yazın (örn. <b dir=\"ltr\">MW-XXXXX</b>). Durum elle güncellenir, bu yüzden gerçekten biraz geride kalabilir."], "trkRef": ["رقم الطلب", "Antragsnummer", "Request number", "Başvuru numarası"], "trkGo": ["عرض الحالة", "Status anzeigen", "Show status", "Durumu göster"], "trkNoRef": ["اكتبا رقم الطلب.", "Bitte geben Sie die Antragsnummer ein.", "Please enter the request number.", "Lütfen başvuru numarasını yazın."], "trkNone": ["لا توجد حالة لهذا الرقم بعد. قد لا يكون طلبكما وصلنا، أو لم تُحدَّث حالته. تأكدا من الرقم، أو تواصلا معنا.", "Für diese Nummer liegt noch kein Status vor. Möglicherweise ist Ihr Antrag noch nicht bei uns eingegangen oder der Status wurde noch nicht aktualisiert. Bitte prüfen Sie die Nummer oder kontaktieren Sie uns.", "There is no status for this number yet. Your request may not have reached us yet, or its status has not been updated. Check the number or contact us.", "Bu numara için henüz bir durum yok. Başvurunuz bize ulaşmamış ya da durumu henüz güncellenmemiş olabilir. Numarayı kontrol edin veya bizimle iletişime geçin."], "trkErr": ["تعذّر تحميل الحالة الآن. حاولا لاحقًا.", "Der Status kann gerade nicht geladen werden. Bitte versuchen Sie es später erneut.", "The status cannot be loaded right now. Please try again later.", "Durum şu anda yüklenemiyor. Lütfen daha sonra tekrar deneyin."], "trkUpd": ["آخر تحديث: ", "Letzte Aktualisierung: ", "Last updated: ", "Son güncelleme: "], "trk_received": ["تم استلام الطلب", "Antrag eingegangen", "Request received", "Başvuru alındı"], "trk_review": ["قيد المراجعة", "In Prüfung", "Under review", "İnceleniyor"], "trk_confirmed": ["تم تأكيد الموعد", "Termin bestätigt", "Appointment confirmed", "Randevu onaylandı"], "trk_issued": ["صدرت الشهادة", "Bescheinigung ausgestellt", "Certificate issued", "Belge düzenlendi"], "msg_received": ["تم استلام طلبكما. سنراجعه قريبًا.", "Ihr Antrag ist eingegangen. Wir prüfen ihn in Kürze.", "Your request has been received. We will review it shortly.", "Başvurunuz alındı. Kısa süre içinde inceleyeceğiz."], "msg_review": ["طلبكما قيد المراجعة.", "Ihr Antrag wird geprüft.", "Your request is under review.", "Başvurunuz inceleniyor."], "msg_need": ["نحتاج إلى معلومات إضافية منكما، وسنتواصل معكما.", "Wir benötigen weitere Angaben von Ihnen und melden uns bei Ihnen.", "We need some more information from you and will get in touch.", "Sizden bazı ek bilgilere ihtiyacımız var, iletişime geçeceğiz."], "msg_confirmed": ["تم تأكيد موعد العقد.", "Der Termin der Eheschließung ist bestätigt.", "The contract appointment has been confirmed.", "Akit randevusu onaylandı."], "msg_issued": ["صدرت الشهادة وأُرسلت إلى بريدكما.", "Die Bescheinigung wurde ausgestellt und an Ihre E-Mail-Adresse gesendet.", "The certificate has been issued and sent to your email.", "Belge düzenlendi ve e-posta adresinize gönderildi."]};
  const nk = k => { const v = NK_TX[k]; return v ? (v[NK_LANGS.findIndex(x => x[0] === NKL)] || v[0]) : ''; };
  const NK_FAQ = [1, 2, 3, 4, 5, 6, 7, 8].map(i => ['f' + i + 'q', 'f' + i + 'a']);
  const nkDir = () => (NKL === 'ar' ? 'rtl' : 'ltr');
  const nkBar = () => `<div class="mw-nk-langbar"><div class="wrap"><div class="mw-nk-lang" role="group" aria-label="${NK_TX.langAria.join(' / ')}">${NK_LANGS.map(x => `<button type="button" data-nk-lang="${x[0]}" lang="${x[0]}" aria-pressed="${x[0] === NKL}">${x[1]}</button>`).join('')}</div></div></div>`;
  let COURSES = [];
  const COURSES_N = 10;
  const KEYPREFIX = 'mw-code-';

  /* ---------- state ---------- */
  let LIB = null, ADV = null, loading = null, loadError = false;
  const flt = {stage: 'all', q: ''};
  const quiz = {i: 0, order: [], answers: [], done: false, unlocked: false};
  const QKN_SALT = 'mawadda-kn:', QKN_HASH = ["126bc8f1e7976d76a873009c8c74986549ba861d84c467fb908251acf192e628", "49e05ffe5b0afd1a57fb388a1f717b893373c3cfcccb7cf6c26fcff63562d70b", "2fd9cd6396fcbcf37aa8b66e26998c963a626a86e02222ce9bab5c10093b0b9d", "4052bd9770a2c7063e90f8fa9d68d0d6de0de2465cdcc16b5d736398903e1aba", "c2db299e04b4468651e30342ecf64d0d211fd0b062d614910708f9f7b4dd170e", "341e14cc48a6c58f2bf92cd1b268cd6fce0ce4183dec28095a473a935ad100ba", "bda3327f85baaa8974c1b5325f2dcef692cdce843c90e45044da9c68d60476f5", "a02471d009f36329938fb101f0124a1991b8bcf18d658c9e39dfeed258533d51", "38242329375dad6df499db1b6db9248c137dabb0235696b728e57e39e10357e9", "42678a77fd6bead683bd02c331a308818f1fee1cb7ec31f52c7b0f14858bb43a", "0c4d6c1ccc1fc93224f1af3adbd63c2c34541ca29535b3c040cf32e4f3687721", "5c8d70a6a8aa8133c8b0796662c042676ea5362cf47ce30894448e47bd77e68d", "eb418475e7d34fb8b6cf380a0fc6acdedd0fd51a6e2821c578bdadd4a4905568", "294e5a77cf2ef3a420406c3dd5f026b58a129ed84034412658e280560916bfc3", "852bb93f2e708c782b4b9b7c4e48f11876c18b28f51fe1e75ef5adbf204c00b9", "fc938758f26c1f73a1b0234d79c6f68544350483c3f32ef2fa387ef1fb4656e0", "5b5a7ba446becbc1738a48f93377bbafafd85417e3377fdc889ae2ee91d934b0", "a0bf25d3e6826d86797d2584ad912a936f3d99a4b3b95e7c2ac5e05ec995f440", "7c276b3fd5674bc4d6fd8152aca2e8831d0b7b21420672242faf1d8529ba1b17", "67086d8c360f55030ed268aea6d8b5c4869d5ac061bb94fefffe0a64839b664e", "13126e06bca495f403b642024242258ddc405864fd2f589cf98bb66d988623e4", "1dc1052451d76e9ed6a2fc2af44bb88ec8b8989169cddaf31f745317e322055e", "193b8fc525dd79a3e0f49e635214d52d60f53914e402192a66a65e910cd73804", "f79eca30e6844ba861a3912388445071fc598ad3f493ab63e9e36beaa24af590", "972873a9e0ff403af7e2401914898c938b56b703f48a1345da78de1f6fcea12d", "e75776a6da6774c51791350db54f55368773505dad55d8217f0c86f947534a0d", "96e4e3a4d1bbe72cb9a58c2e8cfdded904d8af9d46da703d3e62a625a6acd83e", "cb88417dac65d45dbf6a7cdaba7c2f3a431f43e022273e31785e084c1cb3cf2f", "c37d399decaf9658fe980c7eb0c83963dd320707599a7d990fe7bdb41fb4e814", "238a44613b5b285efe217bf9758a4cb8d78ba5b7d9388caf129d51ea8cb98495", "58692f0fe409f87d6ad16f705f250a1bfa64eedb0e1e316294a82282c603aab0", "b429dd4283732d9f17a9b6ed3e478fe13c9a2e90702d67f0d3bad1fff48c12b6", "aa792e2e423da0499360f43a40ee6c9e987ebd45d353890edc2cd22591341773", "9e69d319f2c056ea4a9d5fc796133c339d444ecc666ae3faa78ec1aec3e9d173", "e4e92e015d0b4555bd2dbcf8e3dbf7feb84f403a56f7671638fb39a13c1b30f9", "9eb852bc19d28096cb2c6d907c576f64155a89b2e2ae0f4d95206a997417c999", "0377c50f0875ed5b01817178aee35c43e24fd11fe65a0d1157691593e3473fbb", "3e286637f0246731e2e32c28e8b06d8c7c4fd1580c7aae6473b5c9d7d3cc8fad", "2f69343181704eb81893bb3975876554f7638b35e76699e123a47948d7092225", "e6a6e5d45754116979db1b8a40c440733afa57e379380f03fb50a0d558d250c1", "b3a380eb7569c7d64b9c59ac2b8d28baa2031688c6ea48199babad1fbf9cd8a8", "bafb1357aa112b1ab603aa37a180842a61a5a9c237ad0113954bf3c22a50d489", "3a65149da85ba668f3bbf52310f0dda381e3e8d3133082dcbc2ff4cc2d634603", "202fbd35ed2bb7ee44011294e8b7759643b7e11ebe4d22178318f8f4d37c0857", "1e76226e5e366fb0d74363c3cf34e4f96188bfba077d51eb0eb0a77d18ccc01d", "66a05ff5c2d094193a5c58d6a42ca38e12539430c4d2eb7a50bc8e063259b448", "fd7c0a843bac97b290e09fe54f0d70ee4a148eb7979b5a346d3e2165e80f65f7", "7ed6ce96a8c6eff32d1e71e069a81d56881dfaaeef5e4b48445d2f1b08d6d002", "def3682ef756c6d6d61a1e3deb4f20456c78b65f2835acf963b98414e02783e3", "c34a865301a11046508652631f8aa50c4e578dba901f319ae43605c10f6e4cb0"];
  try { if (sessionStorage.getItem('mw-kn') === '1') quiz.unlocked = true; } catch (e) {}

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
  const MWP = {home: 'الرئيسية', about: 'من نحن', how: 'كيف نعمل', session: 'كيف تتم الجلسة', packages: 'الباقات', book: 'احجز موعدًا', limits: 'ما لا نقدمه', tools: 'أدوات مجانية', method: 'منهجنا', services: 'الخدمات والباقات', courses: 'الدورات', library: 'مكتبة المشكلات', quiz: 'اعرف نفسك', advisor: 'للمستشار', faq: 'أسئلة شائعة', nikah: 'عقود الزواج', nikahdata: 'بيانات عقد الزواج', track: 'تتبّع الطلب', discover: 'اكتشف نمط شخصيتك', survey: 'استبيان الاحتياجات', happiness: 'السعادة الزوجية'};
  const MWP_TITLE = {about: 'من نحن: المستشار ومنهجنا', how: 'كيف نعمل: الجلسة وحدود الخدمة والأسئلة', session: 'كيف تتم الجلسة؟', packages: 'الباقات والأسعار', book: 'احجز موعد استشارتك', limits: 'ما لا نقدمه', tools: 'أدوات أسرية مجانية للتحميل', method: 'منهجنا في الإرشاد الأسري', services: 'الاستشارات الأسرية والباقات', courses: 'الدورات التدريبية', library: 'مكتبة المشكلات ورحلة الأسرة', quiz: 'اعرف نفسك: أسلوبك في التعامل', advisor: 'للمستشار الأسري', faq: 'أسئلة شائعة', nikah: 'عقود الزواج', nikahdata: 'بيانات عقد الزواج', track: 'تتبّع الطلب', discover: 'اكتشف نمط شخصيتك', survey: 'استبيان الاحتياجات: ما الذي يحتاجه كل منا؟', happiness: 'استبيان السعادة الزوجية: كم أنتما سعيدان؟'};
  const MWP_GO = {'mw-for': 'home', 'mw-about': 'about', 'mw-services': 'services', 'mw-courses': 'courses', 'mw-stages': 'library', 'mw-problems': 'library', 'mw-quiz': 'quiz', 'mw-advisor': 'advisor', 'mw-faq': 'how', 'mw-session': 'how', 'mw-limits': 'how', 'mw-packages': 'services', 'mw-method': 'about', 'mw-nikah': 'nikah'};
  /* two-level navigation: a few main sections, each with its own sub-pages */
  const MW_GROUPS = [
    {id: 'services', t: 'الخدمات', pages: ['services', 'courses', 'nikah']},
    {id: 'tools', t: 'اختبارات وأدوات', pages: ['quiz', 'library', 'tools']},
    {id: 'about', t: 'عن مودة', pages: ['about', 'how']}
  ];
  const MW_EXTRA_GROUP = {nikahdata: 'services', track: 'services', advisor: 'about', survey: 'services', happiness: 'services'};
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
          <p>تعرّف على الأساليب الأربعة في التعامل: ما يميّز كل أسلوب، وما يحتاجه، وما قد يتعبه ويتعب شريكه. ثم اطلب اختبار نمط شخصيتك لنرد عليك بنتيجته.</p></div></div>
        <div class="mw-quiz" id="mwQuiz"></div>
        <div class="mw-note"><strong>تنبيه:</strong> هذا الاختبار أداة تدريبية مبسّطة مأخوذة من فصل «أنماط الشخصيات» في كتاب «فن إدارة الحياة الزوجية»، وليس تشخيصًا علميًا. هو للفهم لا للحكم؛ فلا تضع نفسك أو شريكك في خانة وتغلق الباب، فالناس أعقد من أي تصنيف.</div>

        ${TYPES_HTML()}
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
  const WZ_STEPS = () => [1, 2, 3, 4].map(n => nk('s' + n));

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
            <p class="mw-nk-eyebrow">${nk('eyebrow')}</p>
            <h2>${nk('t_nikah')}</h2>
            <div class="mw-nk-line" aria-hidden="true"></div>
            <p>${nk('heroP')}</p>
            <div class="mw-nk-btns"><button type="button" class="mw-nk-btn solid" data-wz-goto="1">${nk('start')}</button><a class="mw-nk-btn" href="#mawadda-track" data-go="mawadda-track">${nk('trackBtn')}</a></div>
          </div>
        </div></div>
        <div class="mw-nk-sec alt" id="mw-wiz"><div class="wrap">
          <h3 class="mw-nk-t">${ic('steps')}${nk('steps')}</h3>
          <div id="mwWiz"></div>
        </div></div>
        <div class="mw-nk-sec"><div class="wrap">
          <h3 class="mw-nk-t">${ic('fee')}${nk('feeT')}</h3>
          <div class="mw-nk-fee"><strong dir="ltr">150 €</strong><span>${nk('feeTx')}</span></div>
        </div></div>
        <div class="mw-nk-sec alt"><div class="wrap">
          <h3 class="mw-nk-t">${ic('faq')}${nk('faqT')}</h3>
          <div class="mw-nk-faq">
            ${NK_FAQ.map(f => `<details><summary>${esc(nk(f[0]))}</summary><p>${esc(nk(f[1])).replace(/\n/g, '<br>')}</p></details>`).join('')}
          </div>
        </div></div>
        <div class="mw-nk-frieze" aria-hidden="true"></div>
      </div>`;


  /* ---------- the data form is offered in Arabic, German, English and Turkish (the rest of the site stays Arabic) ---------- */
  const CF_TX = {
    ar: {
      intro: 'املآ البيانات بدقة، فتُطبع كما هي في شهادة عقد الزواج. تُشفَّر البيانات في جهازك قبل الإرسال، ولا يفتحها إلا مصدِر الشهادة. بعد التشفير تحصلان فورًا على مسودة للمعاينة تطبعانها أو تحفظانها PDF. أما الشهادة المعتمدة فتُصدَر من مودة وحدها بعد مراجعة البيانات وإتمام العقد، وتُرسَل إلى الزوجين.',
      groom: 'بيانات الزوج', bride: 'بيانات الزوجة', name: 'الاسم واللقب', dob: 'تاريخ الميلاد', id: 'رقم الهوية', addr: 'العنوان', father: 'اسم الأب', mother: 'اسم الأم', religion: 'الديانة', religionVal: 'الإسلام',
      witnesses: 'الشاهدان', w1name: 'الشاهد الأول: الاسم واللقب', w1id: 'الشاهد الأول: رقم الهوية', w2name: 'الشاهد الثاني: الاسم واللقب', w2id: 'الشاهد الثاني: رقم الهوية',
      waliMahr: 'الولي والمهر', wali: 'اسم الولي (إن وُجد)', mahr: 'المهر', notes: 'ملاحظات: المذهب الفقهي للعروسين، حال الولي…',
      sendLegend: 'لإرسال الشهادة إليكما', email: 'البريد الإلكتروني', phone: 'رقم الهاتف',
      consent: 'أوافق على استخدام هذه البيانات لإصدار الشهادة، وقد أخذتُ موافقة جميع الأشخاص المذكورين.', submit: 'تشفير البيانات وتجهيز الإرسال',
      errFill: 'أكملا جميع الحقول المطلوبة.', errConsent: 'يلزم الموافقة على استخدام البيانات.', errCrypto: 'تعذّر التشفير. افتح الصفحة عبر https.',
      ref: 'رقم طلبكما', keep: 'احتفظا به. الرسالة أدناه مشفّرة ولا يقرؤها غير مصدِر الشهادة.', sendMsg: 'أرسلا الرسالة المشفّرة، وسنراجعها ونتواصل معكما. وتصلكما الشهادة المعتمدة بعد إتمام العقد.',
      draftBtn: 'معاينة مسودة الشهادة (PDF)', draftNote: 'المسودة تُنشأ تلقائيًا في جهازكما من بياناتكما، وعليها علامة «مسودة». ليست شهادة معتمدة.',
      mail: 'إرسال بالبريد', wa: 'إرسال عبر واتساب', copy: 'نسخ', dl: 'تنزيل ملف', next: 'التالي: المراجعة والموعد', copied: 'تم النسخ', copyFail: 'تعذّر النسخ، حدّد النص وانسخه',
      print: 'طباعة / حفظ PDF', close: 'إغلاق', ovNote: 'هذه مسودة للمعاينة فقط، وليست شهادة معتمدة. تُصدَر الشهادة المعتمدة بعد مراجعة المستشار.', ovLoad: 'تعذّر تحميل قالب الشهادة. جرّبا لاحقًا.'
    },
    de: {
      intro: 'Bitte füllen Sie die Angaben sorgfältig aus; sie werden genau so in der Heiratsurkunde gedruckt. Die Daten werden auf Ihrem Gerät verschlüsselt, bevor sie gesendet werden, und nur die ausstellende Stelle kann sie öffnen. Nach der Verschlüsselung erhalten Sie sofort einen Entwurf zur Ansicht, den Sie drucken oder als PDF speichern können. Die gültige Urkunde stellt allein Mawadda nach Prüfung der Daten und nach Abschluss der Eheschließung aus und sendet sie dem Paar.',
      groom: 'Angaben zum Bräutigam', bride: 'Angaben zur Braut', name: 'Vor- und Nachname', dob: 'Geburtsdatum', id: 'Ausweisnummer', addr: 'Anschrift', father: 'Name des Vaters', mother: 'Name der Mutter', religion: 'Religion', religionVal: 'Islam',
      witnesses: 'Zeugen', w1name: 'Erster Zeuge: Vor- und Nachname', w1id: 'Erster Zeuge: Ausweisnummer', w2name: 'Zweiter Zeuge: Vor- und Nachname', w2id: 'Zweiter Zeuge: Ausweisnummer',
      waliMahr: 'Wali und Brautgabe (Mahr)', wali: 'Name des Wali (falls vorhanden)', mahr: 'Brautgabe (Mahr)', notes: 'Anmerkungen: Rechtsschule (Madhhab) der Brautleute, Situation des Wali …',
      sendLegend: 'Zum Versand der Urkunde an Sie', email: 'E-Mail', phone: 'Telefonnummer',
      consent: 'Ich stimme der Verwendung dieser Daten zur Ausstellung der Urkunde zu und habe die Einwilligung aller genannten Personen eingeholt.', submit: 'Daten verschlüsseln und Versand vorbereiten',
      errFill: 'Bitte alle Pflichtfelder ausfüllen.', errConsent: 'Die Einwilligung zur Datenverwendung ist erforderlich.', errCrypto: 'Verschlüsselung nicht möglich. Bitte die Seite über https öffnen.',
      ref: 'Ihre Antragsnummer', keep: 'Bitte aufbewahren. Die Nachricht unten ist verschlüsselt, und nur die ausstellende Stelle kann sie lesen.', sendMsg: 'Senden Sie die verschlüsselte Nachricht; wir prüfen sie und melden uns. Die gültige Urkunde erhalten Sie nach Abschluss der Eheschließung.',
      draftBtn: 'Entwurf der Urkunde ansehen (PDF)', draftNote: 'Der Entwurf wird automatisch auf Ihrem Gerät aus Ihren Angaben erstellt und ist als „Entwurf“ gekennzeichnet. Er ist keine gültige Urkunde.',
      mail: 'Per E-Mail senden', wa: 'Über WhatsApp senden', copy: 'Kopieren', dl: 'Datei herunterladen', next: 'Weiter: Prüfung und Termin', copied: 'Kopiert', copyFail: 'Kopieren nicht möglich; Text markieren und kopieren',
      print: 'Drucken / Als PDF speichern', close: 'Schließen', ovNote: 'Dies ist nur ein Entwurf zur Ansicht und keine gültige Urkunde. Die gültige Urkunde wird nach Prüfung durch den Berater ausgestellt.', ovLoad: 'Die Vorlage konnte nicht geladen werden. Bitte später erneut versuchen.'
    },
    en: {
      intro: 'Please fill in the details carefully; they are printed exactly as entered on the marriage certificate. Your data is encrypted on your device before sending, and only the issuer can open it. After encryption you instantly get a draft to preview, which you can print or save as PDF. The valid certificate is issued by Mawadda alone, after the data has been reviewed and the marriage contract concluded, and is sent to the couple.',
      groom: "Groom's details", bride: "Bride's details", name: 'Full name', dob: 'Date of birth', id: 'ID number', addr: 'Address', father: "Father's name", mother: "Mother's name", religion: 'Religion', religionVal: 'Islam',
      witnesses: 'Witnesses', w1name: 'First witness: full name', w1id: 'First witness: ID number', w2name: 'Second witness: full name', w2id: 'Second witness: ID number',
      waliMahr: 'Guardian (Wali) and dowry (Mahr)', wali: "Wali's name (if any)", mahr: 'Dowry (Mahr)', notes: "Notes: the couple's school of law (madhhab), the wali's situation …",
      sendLegend: 'To send the certificate to you', email: 'Email', phone: 'Phone number',
      consent: 'I agree to the use of this data to issue the certificate, and I have obtained the consent of all persons named.', submit: 'Encrypt data and prepare sending',
      errFill: 'Please complete all required fields.', errConsent: 'Consent to the use of the data is required.', errCrypto: 'Encryption failed. Please open the page over https.',
      ref: 'Your request number', keep: 'Keep it. The message below is encrypted, and only the issuer can read it.', sendMsg: 'Send the encrypted message; we will review it and contact you. You receive the valid certificate after the contract is concluded.',
      draftBtn: 'Preview draft certificate (PDF)', draftNote: 'The draft is generated automatically on your device from your details and is marked “Draft”. It is not a valid certificate.',
      mail: 'Send by email', wa: 'Send via WhatsApp', copy: 'Copy', dl: 'Download file', next: 'Next: review and appointment', copied: 'Copied', copyFail: 'Could not copy; select the text and copy it',
      print: 'Print / Save as PDF', close: 'Close', ovNote: 'This is a preview draft only, not a valid certificate. The valid certificate is issued after review by the counselor.', ovLoad: 'The certificate template could not be loaded. Please try again later.'
    },
    tr: {
      intro: 'Lütfen bilgileri dikkatle doldurun; evlilik belgesine aynen basılacaktır. Veriler gönderilmeden önce cihazınızda şifrelenir ve yalnızca belgeyi düzenleyen kişi açabilir. Şifrelemeden sonra hemen önizleme için bir taslak alırsınız; yazdırabilir veya PDF olarak kaydedebilirsiniz. Geçerli belge, veriler incelendikten ve nikâh akdi tamamlandıktan sonra yalnızca Mawadda tarafından düzenlenir ve çifte gönderilir.',
      groom: 'Damadın bilgileri', bride: 'Gelinin bilgileri', name: 'Ad ve soyad', dob: 'Doğum tarihi', id: 'Kimlik numarası', addr: 'Adres', father: 'Baba adı', mother: 'Anne adı', religion: 'Din', religionVal: 'İslam',
      witnesses: 'Tanıklar', w1name: 'Birinci tanık: ad ve soyad', w1id: 'Birinci tanık: kimlik numarası', w2name: 'İkinci tanık: ad ve soyad', w2id: 'İkinci tanık: kimlik numarası',
      waliMahr: 'Veli ve mehir', wali: 'Velinin adı (varsa)', mahr: 'Mehir', notes: 'Notlar: çiftin mezhebi, velinin durumu …',
      sendLegend: 'Belgenin size gönderilmesi için', email: 'E-posta', phone: 'Telefon numarası',
      consent: 'Bu verilerin belgenin düzenlenmesi için kullanılmasını kabul ediyorum ve adı geçen tüm kişilerin onayını aldım.', submit: 'Verileri şifrele ve göndermeye hazırla',
      errFill: 'Lütfen tüm zorunlu alanları doldurun.', errConsent: 'Verilerin kullanımına onay gereklidir.', errCrypto: 'Şifreleme yapılamadı. Lütfen sayfayı https üzerinden açın.',
      ref: 'Başvuru numaranız', keep: 'Saklayın. Aşağıdaki mesaj şifrelidir ve yalnızca belgeyi düzenleyen kişi okuyabilir.', sendMsg: 'Şifreli mesajı gönderin; inceleyip sizinle iletişime geçeceğiz. Geçerli belgeyi akit tamamlandıktan sonra alırsınız.',
      draftBtn: 'Belge taslağını önizle (PDF)', draftNote: 'Taslak, bilgilerinizden cihazınızda otomatik oluşturulur ve «Taslak» olarak işaretlidir. Geçerli bir belge değildir.',
      mail: 'E-postayla gönder', wa: 'WhatsApp ile gönder', copy: 'Kopyala', dl: 'Dosyayı indir', next: 'İleri: inceleme ve randevu', copied: 'Kopyalandı', copyFail: 'Kopyalanamadı; metni seçip kopyalayın',
      print: 'Yazdır / PDF olarak kaydet', close: 'Kapat', ovNote: 'Bu yalnızca önizleme taslağıdır, geçerli bir belge değildir. Geçerli belge danışmanın incelemesinden sonra düzenlenir.', ovLoad: 'Belge şablonu yüklenemedi. Lütfen daha sonra tekrar deneyin.'
    }
  };
  /* form texts follow the language chosen with the switch at the top of the page */
  const cfT = k => (CF_TX[NKL] && CF_TX[NKL][k]) || CF_TX.ar[k];
  const cfM = cfT, cfL = cfT, cfS = cfT;

  /* ---------- marriage-contract data form -> encrypted package for the issuer ---------- */
  const fld = (n, k, o = {}) => `<label class="mw-wz-f${o.full ? ' full' : ''}"><span>${cfT(k)}${o.opt ? '' : ' *'}</span><input data-cf="${n}" ${o.type ? `type="${o.type}"` : ''} ${o.ltr ? 'dir="ltr"' : ''} value="${esc((WIZ.cfv && WIZ.cfv[n]) || o.val || '')}" autocomplete="off"></label>`;
  const personFields = (k, t) => `<fieldset class="mw-cf-set"><legend>${t}</legend><div class="mw-wz-form">
      ${fld(k + '.name', 'name')}${fld(k + '.dob', 'dob', {type: 'date', ltr: 1})}
      ${fld(k + '.id', 'id', {ltr: 1})}${fld(k + '.addr', 'addr')}
      ${fld(k + '.father', 'father')}${fld(k + '.mother', 'mother')}
      ${fld(k + '.religion', 'religion', {val: cfT('religionVal')})}</div></fieldset>`;
  const certFormInner0 = inWiz => `<div class="mw-cf">
      <p class="mw-wz-lead">${cfL('intro')}</p>
      <div id="mwCf"${CF_PACK ? ' hidden' : ''}>
        ${personFields('groom', cfM('groom'))}${personFields('bride', cfM('bride'))}
        <fieldset class="mw-cf-set"><legend>${cfM('witnesses')}</legend><div class="mw-wz-form">
          ${fld('w1.name', 'w1name')}${fld('w1.id', 'w1id', {ltr: 1})}
          ${fld('w2.name', 'w2name')}${fld('w2.id', 'w2id', {ltr: 1})}</div></fieldset>
        <fieldset class="mw-cf-set"><legend>${cfM('waliMahr')}</legend><div class="mw-wz-form">
          ${fld('wali', 'wali', {opt: 1})}${fld('mahr', 'mahr')}${fld('notes', 'notes', {full: 1, opt: 1})}</div></fieldset>
        <fieldset class="mw-cf-set"><legend>${cfM('sendLegend')}</legend><div class="mw-wz-form">
          ${fld('email', 'email', {type: 'email', ltr: 1})}${fld('phone', 'phone', {type: 'tel', ltr: 1, opt: 1})}</div></fieldset>
        <label class="mw-wz-list"><span style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" data-cf-consent style="width:20px;height:20px;flex:none;accent-color:var(--accent)"> <span>${cfL('consent')}</span></span></label>
        <p class="mw-wz-err" id="mwCfErr" role="alert"></p>
        <div class="mw-wz-act"><button type="button" class="mw-nk-btn solid" data-cf-submit>${cfM('submit')}</button></div>
      </div>
      ${CF_PACK ? cfOutHtml(inWiz) : '<div id="mwCfOut" hidden></div>'}
    </div>`;
  const NIKAH = () => NIKAH0();
  const certFormInner = w => certFormInner0(w);
  const TRACK = () => TRACK0();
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
  let CF_LAST = null, CF_PACK = '', certMod = null;
  const cfOutHtml = inWiz => {
    const c = state.contact, d = CF_LAST;
    return `<div id="mwCfOut" data-pack="${CF_PACK}" data-ref="${d.ref}"><div class="mw-wz-card"><div class="mw-wz-ref"><span>${cfM('ref')}</span><strong dir="ltr">${d.ref}</strong><small>${cfL('keep')}</small></div>
      <p class="mw-wz-lead">${cfL('sendMsg')}</p>
      <div class="mw-wz-act"><button type="button" class="mw-nk-btn solid" data-cf-draft>${cfM('draftBtn')}</button></div>
      <p class="mw-wz-note">${cfL('draftNote')}</p>
      <textarea class="mw-cf-pack" readonly dir="ltr">${CF_PACK}</textarea>
      <div class="mw-wz-act">
        ${c.email ? `<button type="button" class="mw-nk-btn solid" data-cf-send="mail">${cfM('mail')}</button>` : ''}
        ${c.whatsapp ? `<button type="button" class="mw-nk-btn" data-cf-send="wa">${cfM('wa')}</button>` : ''}
        <button type="button" class="mw-nk-btn" data-cf-copy>${cfM('copy')}</button>
        <button type="button" class="mw-nk-btn" data-cf-dl>${cfM('dl')}</button>
        ${inWiz ? `<button type="button" class="mw-nk-btn solid" data-wz-goto="3">${cfM('next')}</button>` : ''}</div></div></div>`;
  };
  const loadCertMod = () => certMod || (certMod = window.MWCert ? Promise.resolve(window.MWCert) : new Promise((res, rej) => {
    const sc = document.createElement('script'); sc.src = base + 'cert-template.js?v=1';
    sc.onload = () => res(window.MWCert); sc.onerror = () => { certMod = null; rej(new Error('load')); }; document.head.appendChild(sc);
  }));
  /* instant DRAFT certificate, built in the visitor's own browser; printed or saved as PDF from the print dialog */
  async function cfDraft() {
    if (!CF_LAST) return;
    let M; try { M = await loadCertMod(); } catch (e) { toast(cfS('ovLoad')); return; }
    const url = p => new URL(p, document.baseURI).href;
    const r = M.build(CF_LAST, {draft: true, F: n => url('assets/fonts/' + n), logo: url('assets/logo.png'), mwlogo: url(base + 'logo-family.svg')});
    const old = document.getElementById('mwCertOv'); if (old) old.remove();
    const ov = document.createElement('div'); ov.id = 'mwCertOv'; ov.setAttribute('dir', 'ltr'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'مسودة الشهادة');
    ov.innerHTML = `<style>${r.css}
      #mwCertOv{position:fixed;inset:0;z-index:10000;background:#e8e6df;overflow:auto;-webkit-overflow-scrolling:touch;font-family:system-ui,sans-serif}
      #mwCertOv .cv-bar{position:sticky;top:0;z-index:5;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:10px;background:#14173d}
      #mwCertOv .cv-bar button{font:700 15px/1.2 system-ui,sans-serif;border:0;padding:10px 18px;cursor:pointer;background:#fff;color:#14173d}
      #mwCertOv .cv-bar button.go{background:#b8963c;color:#14173d}
      #mwCertOv .cv-note{max-width:760px;margin:10px auto 0;padding:0 14px;text-align:center;font:14px/1.7 system-ui,sans-serif;color:#9b1c1c;direction:rtl}
      #mwCertOv .cv-fit{margin:12px auto 30px;overflow:hidden}
      #mwCertOv .cv-sc{width:210mm;height:297mm;transform-origin:top left}
      @media print{body.mw-cert-open>*:not(#mwCertOv){display:none!important}
        #mwCertOv{position:static!important;overflow:visible!important;background:#fff!important}
        #mwCertOv .cv-bar,#mwCertOv .cv-note{display:none!important}
        #mwCertOv .cv-fit{margin:0!important;width:auto!important;height:auto!important;overflow:visible!important}
        #mwCertOv .cv-sc{transform:none!important}}
    </style>
    <div class="cv-bar"><button type="button" class="go" data-cv="print">${cfM('print')}</button><button type="button" data-cv="close">${cfM('close')}</button></div>
    <p class="cv-note" dir="${nkDir()}">${cfL('ovNote')}</p>
    <div class="cv-fit"><div class="cv-sc">${r.html}</div></div>`;
    document.body.appendChild(ov); document.body.classList.add('mw-cert-open');
    const fit = ov.querySelector('.cv-fit'), sc = ov.querySelector('.cv-sc'), W = 793.7, H = 1122.5;
    const scale = () => { const k = Math.min(1, (ov.clientWidth - 16) / W); sc.style.transform = 'scale(' + k + ')'; fit.style.width = W * k + 'px'; fit.style.height = H * k + 'px'; };
    scale(); window.addEventListener('resize', scale);
    const close = () => { window.removeEventListener('resize', scale); document.removeEventListener('keydown', onKey); ov.remove(); document.body.classList.remove('mw-cert-open'); };
    const onKey = ev => { if (ev.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    ov.addEventListener('click', ev => { const b = ev.target.closest('[data-cv]'); if (!b) return; if (b.dataset.cv === 'close') close(); else { (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => window.print()); } });
  }
  async function cfSubmit(root) {
    const g = n => ((root.querySelector(`[data-cf="${n}"]`) || {}).value || '').trim();
    const person = k => ({name: g(k + '.name'), dob: g(k + '.dob'), id: g(k + '.id'), addr: g(k + '.addr'), father: g(k + '.father'), mother: g(k + '.mother'), religion: g(k + '.religion')});
    const d = {ref: 'MW-' + Array.from(crypto.getRandomValues(new Uint8Array(5)), n => '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'[n % 32]).join(''),
      groom: person('groom'), bride: person('bride'), witnesses: [{name: g('w1.name'), id: g('w1.id')}, {name: g('w2.name'), id: g('w2.id')}],
      wali: g('wali'), mahr: g('mahr'), notes: g('notes'), contact: {email: g('email'), phone: g('phone')}};
    const err = $('#mwCfErr', root);
    const miss = [d.groom, d.bride].some(p => Object.values(p).some(v => !v)) || d.witnesses.some(w => !w.name || !w.id) || !d.mahr || !d.contact.email;
    if (miss) { err.innerHTML = cfL('errFill'); return; }
    if (!$('[data-cf-consent]', root).checked) { err.innerHTML = cfL('errConsent'); return; }
    err.textContent = '';
    let pack;
    try { pack = await cfEncrypt(d); } catch (e) { err.innerHTML = cfL('errCrypto'); return; }
    CF_LAST = d; CF_PACK = pack;
    const inWiz = !!$('#mwWiz', root);
    $('#mwCf', root).hidden = true;
    $('#mwCfOut', root).outerHTML = cfOutHtml(inWiz);
    const out = $('#mwCfOut', root);
    WIZ.ref = d.ref; WIZ.f.groom = d.groom.name;
    out.scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  const TRK_IDS = ['received', 'review', 'confirmed', 'issued'];
  const TRACK0 = () => `<div class="mw-nk-sec"><div class="wrap mw-cf">
      <p class="mw-wz-lead">${nk('trkLead')}</p>
      <div class="mw-wz-card"><div class="mw-wz-form"><label class="mw-wz-f full"><span>${nk('trkRef')}</span><input id="mwTrkRef" dir="ltr" autocapitalize="characters" placeholder="MW-XXXXX" value="${esc(WIZ.ref || '')}"></label></div>
      <div class="mw-wz-act"><button type="button" class="mw-nk-btn solid" data-trk-go>${nk('trkGo')}</button></div>
      <div id="mwTrkOut" aria-live="polite"></div></div></div></div>`;
  async function trkCheck(root) {
    const out = $('#mwTrkOut', root), ref = (($('#mwTrkRef', root) || {}).value || '').replace(/[\s-]/g, '').toUpperCase();
    if (!ref) { out.innerHTML = '<p class="mw-wz-err">' + nk('trkNoRef') + '</p>'; return; }
    try {
      const db = await (await fetch(base + 'status.json', {cache: 'no-cache'})).json();
      const h = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ref))), b => b.toString(16).padStart(2, '0')).join('');
      const r = db[h];
      if (!r) { out.innerHTML = '<p class="mw-wz-lead">' + nk('trkNone') + '</p>'; return; }
      const idx = TRK_IDS.indexOf(r.s);
      out.innerHTML = `<ol class="mw-wz-bar">${TRK_IDS.map((t, i) => `<li class="${i < idx ? 'done' : i === idx ? 'on' : ''}"><button type="button" disabled><b>${i <= idx ? '✓' : i + 1}</b><span>${nk('trk_' + t)}</span></button></li>`).join('')}</ol>
        <p class="mw-wz-lead"><b>${esc(nk('msg_' + r.s))}</b>${r.n ? '<br>' + esc(r.n) : ''}<br><small>${nk('trkUpd')}${esc(r.d || '')}</small></p>`;
    } catch (e) { out.innerHTML = '<p class="mw-wz-err">' + nk('trkErr') + '</p>'; }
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
        <div class="mw-sv-cta"><p>تعرّف على أساليب التعامل الأربعة أيضًا:</p><a class="btn" href="#mawadda-quiz" data-go="mawadda-quiz">اعرف نفسك</a></div>`;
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


  /* ---------- marital happiness survey (anonymous; each answer is only counted, never linked to a person) ---------- */
  const HP_Q = [
    ['الصداقة', 'أشعر أن شريك حياتي صديقي المقرّب.', 'خصّصا 15 دقيقة كل يوم للحديث دون هاتف، عن اليوم لا عن المشكلات.'],
    ['التواصل', 'أستطيع أن أقول ما أشعر به لشريكي دون خوف من السخرية أو الغضب.', 'ابدأ الجملة بـ«أنا أشعر…» بدل «أنت دائمًا…»، فهي أقرب إلى أن تُسمَع.'],
    ['الاحترام', 'نتعامل باحترام حتى حين نختلف.', 'اتفقا على كلمات وأساليب لا تُستعمل في الخلاف، مثل الصراخ والتهكم.'],
    ['حلّ الخلاف', 'حين نختلف نصل إلى حلّ يرضينا ولا نكرّر الخلاف نفسه.', 'إذا اشتدّ النقاش فخذا استراحة عشرين دقيقة ثم عودا إليه بهدوء.'],
    ['التقدير', 'أشعر أن جهدي مُقدَّر، وأقدّر جهد شريكي.', 'قل كل يوم شكرًا صادقًا على أمر محدد فعله، لا شكرًا عامًا.'],
    ['القرب', 'أشعر بالقرب العاطفي مع شريكي بما يرضينا.', 'القرب يبدأ بالتفاصيل الصغيرة: لمسة حانية، كلمة طيبة، اهتمام بما يشغل الآخر.'],
    ['الأهداف المشتركة', 'لنا أهداف وأحلام مشتركة نعمل لها معًا.', 'اجلسا مرة في الشهر وارسما معًا هدفًا واحدًا صغيرًا للأسرة وخطوته الأولى.'],
    ['الثقة والأمان', 'أثق بشريكي وأشعر بالأمان معه.', 'الثقة تُبنى بالوفاء بالوعود الصغيرة وبالصدق حتى حين يكون صعبًا.'],
    ['الوقت المشترك', 'نقضي وقتًا ممتعًا معًا بانتظام.', 'ثبّتا موعدًا أسبوعيًا لكما وحدكما، ولو ساعة، ولا يُلغى إلا لضرورة.'],
    ['الجانب الإيماني', 'نتشارك أجواءً إيمانية في بيتنا، كالدعاء والصلاة والعمل الخيّر.', 'ابدآ بعادة صغيرة مشتركة: دعاء قبل النوم، أو صدقة أسبوعية معًا.']
  ];
  const HP_SCALE = ['لا أوافق إطلاقًا', 'لا أوافق', 'محايد', 'أوافق', 'أوافق بشدة'];
  const HP_BANDS = [
    ['سعادة زوجية عالية', 'علاقتكما في حال طيبة. حافظا على ما يجمعكما، وواصلا الاستثمار في التفاصيل الصغيرة.'],
    ['سعادة جيدة تحتاج تعزيزًا', 'فيها أسس قوية، وفيها أبواب يمكن أن تفتحاها لتصير أقرب وأهدأ.'],
    ['علاقة فيها جوانب قوة وجوانب تحتاج عملًا', 'هذا شائع، وهو فرصة: اختارا جانبًا واحدًا أو اثنين وابدآ بهما بخطوات صغيرة ثابتة.'],
    ['علاقة تحتاج اهتمامًا الآن', 'لا يعني هذا أن الأمر ميؤوس منه. الكثير من العلاقات تتحسن حين تجد من يعين على الحوار. ننصحك بجلسة مع مستشار.']
  ];
  const HP = {step: 0, i: 0, a: [], res: null, cnt: null};
  const hpBand = sum => sum >= 43 ? 0 : sum >= 36 ? 1 : sum >= 28 ? 2 : 3;
  const HAPPY = () => `
    <section class="block"><div class="wrap">
      <div class="sec-head"><div>${ic('quiz')}<h2>استبيان السعادة الزوجية</h2><div class="flourish">${rub()}${rub()}</div>
        <p>عشر عبارات قصيرة عن علاقتكما. اختر ما يوافق شعورك، وتعرّف على جوانب القوة وما يحتاج عناية، مع خطوة عملية لكل جانب.</p></div></div>
      <p class="mw-sv-anon">🔒 مجهول الهوية (Anonym): لا اسم، لا بريد، لا تسجيل. نعدّ الإجابات فقط ولا نربطها بك.</p>
      <div class="mw-sv" id="mwHappy"></div>
    </div></section>`;
  const hpCode = (k, v) => 'hp-' + k + (v == null ? '' : '-' + v);
  const hpFetch = code => { const g = typeof GC_CODE !== 'undefined' ? GC_CODE : ''; return g ? fetch(`https://${g}.goatcounter.com/counter/${code}.json`).then(r => r.ok ? r.json() : null).then(d => d ? parseInt(String(d.count).replace(/\D/g, ''), 10) || 0 : 0).catch(() => 0) : Promise.resolve(0); };
  function hpCounts(root) {
    if (HP.cnt && HP.cnt.at && Date.now() - HP.cnt.at < 60000) return;
    hpFetch(hpCode('n')).then(n => { HP.cnt = {n, at: Date.now()}; if (document.body.contains(root) && HP.step === 0) renderHappy(root); });
  }
  function hpVote() {
    let done = false; try { done = localStorage.getItem('mw_hp') === '1'; } catch (e) {}
    if (done || !window.goatcounter || !window.goatcounter.count) return;
    const sum = HP.a.reduce((x, y) => x + y, 0), ev = [hpCode('n'), hpCode('b', hpBand(sum))];
    HP.a.forEach((v, i) => { if (v >= 4) ev.push(hpCode('q', i)); });
    ev.forEach(p => { try { window.goatcounter.count({path: p, title: 'Mawadda happiness', event: true}); } catch (e) {} });
    try { localStorage.setItem('mw_hp', '1'); } catch (e) {}
  }
  function hpLoad(root) {
    HP.res = null;
    setTimeout(() => {
      Promise.all([hpFetch(hpCode('n')), Promise.all(HP_Q.map((_, i) => hpFetch(hpCode('q', i)))), Promise.all([0, 1, 2, 3].map(b => hpFetch(hpCode('b', b))))])
        .then(([n, q, b]) => { HP.res = {n, q, b}; HP.cnt = {n, at: Date.now()}; if (HP.step === 2 && document.body.contains(root)) renderHappy(root); });
    }, 1500);
  }
  function renderHappy(root) {
    const box = $('#mwHappy', root); if (!box) return;
    let h = '';
    if (HP.step === 0) {
      const n = HP.cnt && HP.cnt.n;
      h = (n >= 5 ? `<p class="mw-sv-count" role="status"><span class="mw-sv-count-n">${n}</span><span class="mw-sv-count-t">شاركوا في الاستبيان حتى الآن</span></p>` : '') +
        `<div class="mw-hp-intro"><p>تستغرق الإجابة دقيقتين تقريبًا. أجب بصدق، فلا توجد إجابة صحيحة وأخرى خاطئة، والنتيجة لك أنت.</p>
        <button type="button" class="btn" data-hp-go="start">ابدأ الاستبيان</button>
        <p class="mw-sv-note">هذا الاستبيان للتأمل والحوار بين الزوجين، وليس تشخيصًا ولا بديلًا عن استشارة مختص.</p></div>`;
    } else if (HP.step === 1) {
      const i = HP.i, q = HP_Q[i], cur = HP.a[i];
      h = `<div class="mw-hp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${HP_Q.length}" aria-valuenow="${i + 1}"><span style="width:${(i + 1) / HP_Q.length * 100}%"></span></div>
        <p class="mw-hp-count">العبارة ${i + 1} من ${HP_Q.length} · ${esc(q[0])}</p>
        <h3 class="mw-hp-q">${esc(q[1])}</h3>
        <div class="mw-hp-scale" role="group" aria-label="مدى الموافقة">${HP_SCALE.map((t, k) => `<button type="button" class="mw-opt${cur === k + 1 ? ' on' : ''}" data-hp-ans="${k + 1}" aria-pressed="${cur === k + 1}"><b>${k + 1}</b><span>${t}</span></button>`).join('')}</div>
        <div class="mw-q-nav"><button type="button" class="btn small" data-hp-go="prev">${i === 0 ? 'إلغاء' : 'السابق'}</button>
        <button type="button" class="btn" data-hp-go="next"${cur ? '' : ' disabled'}>${i === HP_Q.length - 1 ? 'أرِني النتيجة' : 'التالي'}</button></div>`;
    } else {
      const a = HP.a, sum = a.reduce((x, y) => x + y, 0), b = hpBand(sum), r = HP.res;
      const ord = a.map((v, i) => ({v, i})).sort((x, y) => y.v - x.v || x.i - y.i), top = ord.slice(0, 3), low = ord.slice().reverse().slice(0, 3).filter(x => x.v <= 4);
      const row = x => `<li><b>${esc(HP_Q[x.i][0])}</b> · ${esc(HP_SCALE[x.v - 1])}</li>`;
      const showAgg = r && r.n >= 5;
      h = `<p class="mw-wz-lead">شكرًا لمشاركتك. هذه نتيجتك.</p>
        <div class="mw-hp-score"><div class="mw-hp-big"><b>${sum}</b><span>من 50</span></div><div><h3>${esc(HP_BANDS[b][0])}</h3><p>${esc(HP_BANDS[b][1])}</p></div></div>
        <h3 class="mw-sv-h">جوانب القوة عندكما</h3><ul class="mw-sv-mine">${top.map(row).join('')}</ul>
        <h3 class="mw-sv-h">ما يستحق عناية، وخطوة لكل جانب</h3>
        ${low.length ? `<ul class="mw-hp-tips">${low.map(x => `<li><b>${esc(HP_Q[x.i][0])}</b><span>${esc(HP_Q[x.i][2])}</span></li>`).join('')}</ul>` : '<p class="mw-sv-note">كل إجاباتك مرتفعة، فواصلا على ما أنتما عليه.</p>'}
        <h3 class="mw-sv-h">إجاباتك مقابل المشاركين</h3>
        ${r === null ? '<p class="mw-loading">جارٍ تحميل نتيجة المشاركين…</p>' : showAgg ? `<ol class="mw-sv-res mw-hp-res">${HP_Q.map((q, i) => ({q, i, p: Math.round(r.q[i] / r.n * 100)})).map(x => `<li><span class="mw-sv-t">${esc(x.q[0])} <em>${esc(HP_SCALE[a[x.i] - 1])}</em></span><span class="mw-sv-bar"><i style="width:${Math.min(100, x.p)}%"></i></span><span class="mw-sv-p">${x.p}%</span></li>`).join('')}</ol>
          <p class="mw-sv-note">النسبة هي حصة المشاركين (${r.n} مشاركًا) الذين اختاروا «أوافق» أو «أوافق بشدة» في هذه العبارة. إجاباتك وحدها لا تظهر لأحد.</p>` : '<p class="mw-sv-note">تظهر مقارنة المشاركين حين يصل عددهم إلى خمسة على الأقل، فعُد لاحقًا.</p>'}
        <p class="mw-sv-note">هذه النتيجة للتأمل والحوار، وليست تشخيصًا ولا حكمًا على علاقتكما.</p>
        <div class="mw-q-nav"><button type="button" class="btn small" data-hp-go="send">أرسل نتيجتي للمستشار (اختياري)</button><button type="button" class="btn small" data-hp-go="again">ابدأ من جديد</button></div>
        <div class="mw-sv-cta"><p>${b >= 2 ? 'إن أحببتما أن نعمل على هذه الجوانب معًا، فالاستشارة الأولى مجانية:' : 'تعرّف على أساليب التعامل الأربعة أيضًا:'}</p>${b >= 2 ? '<a class="btn" href="#mawadda-book" data-go="mawadda-book">احجز استشارتك الأولى مجانًا</a>' : '<a class="btn" href="#mawadda-quiz" data-go="mawadda-quiz">اعرف نفسك</a>'}</div>`;
    }
    box.innerHTML = h;
  }
  function hpClick(e, root) {
    const an = e.target.closest('[data-hp-ans]'); if (an) { HP.a[HP.i] = +an.dataset.hpAns; renderHappy(root); return true; }
    const g = e.target.closest('[data-hp-go]'); if (!g) return false;
    const to = g.dataset.hpGo;
    if (to === 'start') { HP.step = 1; HP.i = 0; HP.a = []; renderHappy(root); return true; }
    if (to === 'prev') { if (HP.i === 0) { HP.step = 0; } else HP.i--; renderHappy(root); return true; }
    if (to === 'next') { if (!HP.a[HP.i]) return true; if (HP.i < HP_Q.length - 1) { HP.i++; renderHappy(root); } else { hpVote(); HP.step = 2; renderHappy(root); hpLoad(root); window.scrollTo({top: 0, behavior: 'smooth'}); } return true; }
    if (to === 'again') { HP.step = 0; HP.i = 0; HP.a = []; HP.res = null; renderHappy(root); return true; }
    if (to === 'send') {
      const sum = HP.a.reduce((x, y) => x + y, 0);
      sendRequest('', ['استبيان السعادة الزوجية', 'المجموع: ' + sum + ' من 50 (' + HP_BANDS[hpBand(sum)][0] + ')', HP_Q.map((q, i) => q[0] + ': ' + HP.a[i]).join(' / ')], 'السلام عليكم، هذه نتيجتي في استبيان السعادة الزوجية على منصة مودة.', 'استبيان السعادة الزوجية – مودة', 'wa'); return true;
    }
    return false;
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
        <p>نبدأ دائمًا بجلسة تعريفية مجانية (45 دقيقة عبر الإنترنت، مرة واحدة لكل أسرة)، ثم نقترح الباقة الأنسب لحالتك. لا التزام قبل أن تطمئن.</p></div></div>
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
      let plain = 0;
      box.innerHTML = d.packages.map(p => `<article class="mw-pk${p.tag ? ' hot' : ''}${p.price === 0 ? ' free' : ''}${!p.tag && p.price !== 0 && (plain++ % 2 === 1) ? ' alt' : ''}">${p.tag ? `<span class="mw-pk-tag">${esc(p.tag)}</span>` : ''}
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
      <div class="mw-ab-cta"><p>الأوراق وسيلة تساعد على الحوار، ولا تغني عن جلسة مع مستشار حين تحتاج إليها. وللاطلاع على حدود الخدمة: <a href="#mawadda-limits" data-go="mawadda-limits">ما لا نقدمه</a>.</p>
        <button type="button" class="btn gold" data-session>احجز استشارتك الأولى مجانًا</button></div>
    </div></section>`;

  const METHOD = () => {
    const steps = [
      ['1', 'اعرف نفسك', 'نبدأ بك أنت: طبعك، وأسلوبك في الحوار، وما تحتاجه وما تخافه. وفي الموقع اختبار مجاني لأنماط الشخصية الأربعة.', 'quiz', 'ابدأ الاختبار'],
      ['2', 'افهم شريكك', 'لكل إنسان نمط واحتياجات مختلفة. نتعلم قراءة ما يحتاجه الآخر بدل أن نفترض أنه مثلنا.', 'courses', 'الدورات'],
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
        <p>اقترح الموعد الذي يناسبك، وسنردّ عليك قريبًا لتأكيده. الاستشارة الأولى مجانية: جلسة تعريفية مدتها 45 دقيقة عبر الإنترنت، مرة واحدة لكل أسرة، وغير ملزمة بأي اشتراك.</p></div></div>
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
        <p class="mw-sv-note">الاستشارة الأولى المجانية تكون عن بُعد، عبر الإنترنت.</p>
        <h3>الموعد الذي يناسبك</h3>
        <label class="mw-bk-f">اليوم المقترح<input data-bk-f="date" type="date" min="${min}" value="${esc(BK.f.date)}"></label>
        <label class="mw-bk-f">الوقت المناسب<select data-bk-f="part"><option value="">اختر الفترة</option>${BK_PARTS.map(x => `<option${BK.f.part === x ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
        <label class="mw-bk-f">أيام أو أوقات أخرى تناسبك (اختياري)<textarea data-bk-f="alt" rows="2" placeholder="مثال: أي مساء من الأسبوع القادم">${esc(BK.f.alt)}</textarea></label>
        <h3>بياناتك</h3>
        <label class="mw-bk-f">الاسم الأول فقط (دون اللقب) *<input data-bk-f="name" value="${esc(BK.f.name)}" autocomplete="name"></label>
        <label class="mw-bk-f">رقم الهاتف (واتساب) *<input data-bk-f="phone" type="tel" dir="ltr" value="${esc(BK.f.phone)}" autocomplete="tel"></label>
        <label class="mw-bk-f">المدينة والبلد<input data-bk-f="city" value="${esc(BK.f.city)}"></label>
        <label class="mw-bk-f">ملاحظات<small style="display:block;font-weight:400;opacity:.75">لا تكتب هنا تفاصيل حساسة (صحية أو دينية أو عن أشخاص آخرين). سنسألك عمّا يلزم في الجلسة.</small><textarea data-bk-f="notes" rows="2">${esc(BK.f.notes)}</textarea></label>
        <p class="mw-wz-err" id="mwBkErr" role="alert"></p>
        <button type="button" class="btn gold mw-big" data-bk-go>أرسل طلب الموعد</button>
        <p class="mw-sv-note">بإرسالك هذه البيانات توافق على استخدامها للرد على طلبك وتنظيم الموعد أو التسجيل فقط، ولا نشاركها مع أحد. يمكنك سحب موافقتك أو طلب حذف بياناتك في أي وقت. التفاصيل في <a href="datenschutz.html" target="_blank" rel="noopener">سياسة الخصوصية</a>.</p>
        <p class="mw-sv-note">سنردّ عليك قريبًا لتأكيد الموعد أو لنقترح عليك وقتًا قريبًا منه. الاستشارة الأولى مجانية: 45 دقيقة عبر الإنترنت، مرة واحدة لكل أسرة.</p>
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
      <p>اطلب اختبار نمط شخصيتك ونرد عليك بنتيجته مع نصائح عملية تناسب نمطك.</p>
      <a class="btn mw-big" href="#mawadda-quiz" data-go="mawadda-quiz">اطلب اختبار نمط شخصيتك</a>
    </div></section>`;

  window.mawaddaHtml = function () {
    const page = MWP[window.MW_PAGE] ? window.MW_PAGE : 'home';
    curPage = page;
    const isNk = NK_PAGES.indexOf(page) >= 0;
    const apHeroX = page === 'courses' ? `<p class="mw-ap-sub">وحدات تدريبية، وورش عمل تطبيقية، وكتاب خاص بكل دورة. المحتوى مغلق ولا يُفتح إلا للمشتركين برمز الدخول.</p>
          <div class="mw-ap-cta"><button type="button" class="ap-pill" data-mw-go="mw-courses">استعرض الدورات</button><button type="button" class="ap-lnk" data-mw-unlock="">لدي رمز الدخول</button></div>` : page === 'services' ? `<p class="mw-ap-sub">نبدأ بجلسة تعريفية مجانية، ثم نقترح الباقة الأنسب لحالتك.</p>
          <div class="mw-ap-cta"><button type="button" class="ap-pill" data-session>احجز استشارتك الأولى مجانًا</button><button type="button" class="ap-lnk" data-mw-go="mw-packages">الباقات والأسعار</button></div>` : '';
    const hero = page === 'discover' ? `
      <section class="page-hero mw-hero mw-promo">${lat('latGold', .55)}
        <div class="wrap">
          <img class="mw-logo sm" src="assets/mawadda/logo-family.svg?v=2" alt="شعار مودة" width="88" height="88"><br><span class="mw-free-badge">✦ اعرف نفسك ✦</span>
          <h1>اكتشف نمط شخصيتك</h1>
          <div class="flourish">${rub()}${rub()}</div>
          <p class="mw-promo-line">اعرف نفسك قبل أن تعرف زوجك المستقبلي</p>
          <p class="page-intro">تعرّف على أساليب التعامل الأربعة، ثم اطلب اختبار نمط شخصيتك: املأ بياناتك وسنرد عليك عبر واتساب أو البريد.</p>
          <div class="mw-hero-actions">
            <a class="btn gold mw-big" href="#mawadda-quiz" data-go="mawadda-quiz">اطلب اختبار نمط شخصيتك</a>
          </div>
          <ul class="mw-trust"><li>أربعة أساليب</li><li>رد عبر واتساب أو البريد</li><li>خطوات عملية</li></ul>
        </div>
      </section>` : page === 'home' ? `
      <section class="page-hero mw-hero mw-ap-hero">${lat('latGold', .55)}
        <div class="wrap">
          <img class="mw-logo" src="assets/mawadda/logo-family.svg?v=2" alt="شعار مودة" width="168" height="168">
          <h1>مودة للاستشارات الأسرية</h1>
          <p class="mw-ap-tag">بيتٌ أهدأ. علاقةٌ أقوى.</p>
          <p class="mw-ap-sub">استشارات أسرية، ودورات تدريبية، ومكتبة حلول مجانية في مكان واحد.</p>
          <div class="mw-ap-cta">
            <a class="ap-pill" href="#mawadda-book" data-go="mawadda-book">احجز استشارتك الأولى مجانًا</a>
            <a class="ap-lnk" href="#mawadda-quiz" data-go="mawadda-quiz">اكتشف نمط شخصيتك</a>
          </div>
        </div>
      </section>` : `
      <section class="page-hero mw-hero mw-pagehead${page === 'services' || page === 'courses' ? ' mw-ap-hero' : ''}">${lat('latGold', .55)}
        <div class="wrap">
          <img class="mw-logo md" src="assets/mawadda/logo-family.svg?v=2" alt="شعار مودة" width="104" height="104">
          <nav class="crumbs" aria-label="${isNk ? nk('crumbsAria') : 'مسار الصفحة'}"><a href="#mawadda" data-go="mawadda">${isNk ? nk('mawadda') : 'مودة'}</a>${rub()}<span aria-current="page">${isNk ? nk('t_' + page) : MWP[page]}</span></nav>
          <h1>${isNk ? nk('t_' + page) : MWP_TITLE[page]}</h1>
          <div class="flourish">${rub()}${rub()}</div>
          ${apHeroX}
        </div>
      </section>`;
    const pname = k => MWP[k];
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
            return `<div class="mw-card mw-grp"><h3><a href="#mawadda-${g.pages[0]}" data-go="mawadda-${g.pages[0]}">${g.t}</a></h3><p>${desc}</p>
              <div class="mw-chips">${g.pages.map(k => `<a href="#mawadda-${k}" data-go="mawadda-${k}">${pname(k)}</a>`).join('')}</div>
              <a class="mw-go" href="#mawadda-${g.pages[0]}" data-go="mawadda-${g.pages[0]}">افتح</a></div>`; }).join('')}
        </div>
      </div></section>`;
    /* home page in the style of large, calm product tiles: one idea per tile, two links each */
    const tl = (href, t, go) => `<a class="ap-lnk" href="${href}"${go ? ` data-go="${go}"` : ''}>${t}</a>`;
    const tile = (cls, eyebrow, h, p, links, vis) => `<article class="ap-tile ${cls}"><div class="ap-txt"><span class="ap-eyebrow">${eyebrow}</span><h3>${h}</h3><p>${p}</p><div class="ap-links">${links}</div></div><div class="ap-vis" aria-hidden="true">${vis}</div></article>`;
    const pat = [['الحازم', '#B8741A'], ['المتفاعل', '#A23B63'], ['المتعاون', '#1F7490'], ['المدقّق', '#2B2A78']];
    const apTiles = () => `
      <section class="block mw-ap-sec"><div class="wrap mw-ap-wrap"><div class="ap-grid">
        ${tile('t-ivory full', 'الاستشارات الأسرية', 'جلسات تُنصت إليكما،<br>وخطوات تُصلح.', 'جلسات فردية وللزوجين في كل مراحل الأسرة، بخطة واضحة وسرّية تامة.',
          tl('#mawadda-book', 'احجز موعدًا', 'mawadda-book') + tl('#mawadda-services', 'الباقات والأسعار', 'mawadda-services'),
          '<span class="ap-glow"></span><img src="assets/mawadda/logo-family.svg?v=2" alt="" width="240" height="240" loading="lazy">')}
        ${tile('t-gold full', 'اعرف نفسك', 'اعرف نفسك قبل أن<br>تعرف شريك حياتك.', 'تعرّف على أساليب التعامل الأربعة، ثم اطلب اختبار نمط شخصيتك ونرد عليك بنتيجته.',
          tl('#mawadda-quiz', 'اعرف نمط شخصيتك', 'mawadda-quiz'),
          '<div class="ap-dots">' + pat.map(x => `<span style="--c:${x[1]}">${x[0]}</span>`).join('') + '</div>')}
        ${tile('t-band', 'الدورات', 'عشر دورات<br>تبني بيتًا.', 'ورش عمل وكتاب خاص بكل دورة، وبداية مجانية بوحدة تجريبية.',
          tl('#mawadda-courses', 'استعرض الدورات', 'mawadda-courses'),
          '<span class="ap-big">10</span>')}
        ${tile('t-ivory', 'عقود الزواج', 'من الوثائق إلى<br>يوم العقد.', 'أربع خطوات واضحة، ومعاينة شهادة فورية بأربع لغات.',
          tl('#mawadda-nikah', 'ابدآ الخطوات', 'mawadda-nikah') + tl('#mawadda-track', 'تتبّع طلبك', 'mawadda-track'),
          '<svg viewBox="0 0 200 240" width="170" height="204" focusable="false"><path d="M10 235V105C10 55 60 25 100 8C140 25 190 55 190 105V235Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M100 150c-26-18-22-40-8-40 5 0 8 3 8 8 0-5 3-8 8-8 14 0 18 22-8 40Z" fill="currentColor"/><path d="M100 62a14 14 0 1 0 12 20a11 11 0 1 1-12-20Z" fill="currentColor"/></svg>')}
        ${tile('t-ivory full', 'مكتبة المشكلات', 'لكل مشكلة أسرية<br>طريق واضح.', 'حلول عملية مجانية مرتبة بمراحل الأسرة، من قبل الزواج إلى تربية الأبناء.',
          tl('#mawadda-library', 'تصفّح المكتبة', 'mawadda-library'),
          '<div class="ap-chips">' + STAGES.map(x => `<span>${esc(x.t)}</span>`).join('') + '</div>')}
      </div></div></section>`;
    /* the rest of the home page in the same tile style: who it is for, the counselor, and help */
    const apFor = () => {
      const ics = (SEC.for().match(/<svg viewBox="0 0 24 24"[\s\S]*?<\/svg>/g) || []);
      const rows = [
        ['المقبلون على الزواج', 'اعرف نفسك، وحدّد معاييرك، وتعلّم كيف تختار بوعي.', '#mawadda-quiz', 'mawadda-quiz', 'اعرف نفسك'],
        ['المخطوبون', 'اتفقا على التوقعات والحدود قبل العقد، لا بعده.', '#mawadda-nikah', 'mawadda-nikah', 'عقد الزواج'],
        ['الأزواج', 'تواصل أفضل، وخلاف أهدأ، ومودة تتجدد.', '#mawadda-services', 'mawadda-services', 'الجلسات والباقات'],
        ['الآباء والأمهات', 'من الحمل إلى المراهقة: تربية بحزم ودفء، في الوطن وفي المهجر.', '#mawadda-courses', 'mawadda-courses', 'الدورات'],
        ['المستشارون والمدربون', 'إطار مهني وأخلاقي وأدوات تدريب عملية.', '#mawadda-advisor', 'mawadda-advisor', 'صفحة المستشارين']];
      return `
      <section class="block mw-ap-sec" id="mw-for"><div class="wrap mw-ap-wrap">
        <div class="ap-head"><h2>لمن مودة؟</h2><p>لكل مرحلة من مراحل الأسرة طريق واضح، ولكل سؤال جهة تجيب عنه.</p></div>
        <div class="ap-grid">
          ${rows.map((r, i) => `<article class="ap-tile ${['t-gold', 't-band', 't-ivory', 't-gold', 't-band'][i]} sm${i === 4 ? ' full' : ''}"><div class="ap-txt"><span class="ap-ic" aria-hidden="true">${ics[i] || ''}</span><h3>${r[0]}</h3><p>${r[1]}</p><div class="ap-links">${tl(r[2], r[4], r[3])}</div></div></article>`).join('')}
        </div>
      </div></section>`;
    };
    const apPerson = () => {
      const pr = (state && state.profile) || {};
      const links = [['about', 'السيرة الذاتية'], ['hajj', 'الحج والعمرة'], ['books', 'الكتب'], ['videos', 'الفيديوهات'], ['friday', 'خطب الجمعة'], ['contact', 'التواصل']];
      return `
      <section class="block mw-ap-sec"><div class="wrap mw-ap-wrap"><div class="ap-grid">
        <article class="ap-tile t-ivory full"><div class="ap-txt"><span class="ap-eyebrow">المستشار</span><h3>سفيان الطرابلسي</h3>
          <p>مستشار أسري ومدرب معتمد · باحث في السيرة النبوية. أكثر من عشرين سنة في الإرشاد الأسري، ودورات في تونس وألمانيا وسويسرا.</p>
          <div class="ap-links">${tl('#mawadda-about', 'تعرّف على المستشار', 'mawadda-about')}${tl('#home', 'الموقع الشخصي', 'home')}</div>
          <div class="ap-minis">${links.map(l => `<a href="#${l[0]}" data-go="${l[0]}">${l[1]}</a>`).join('')}</div></div>
          ${pr.photo ? `<div class="ap-vis" aria-hidden="true"><span class="ap-glow"></span><img class="ap-photo" src="${esc(pr.photo)}" alt="" width="220" height="220" loading="lazy"></div>` : ''}
        </article></div></div></section>`;
    };
    const apHelp = () => {
      const safe = (SEC.help().match(/<div class="mw-safety"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/) || [])[1] || '';
      return `
      <section class="block mw-ap-sec" id="mw-help"><div class="wrap mw-ap-wrap"><div class="ap-grid">
        <article class="ap-tile t-gold"><div class="ap-txt"><span class="ap-eyebrow">ابدآ من هنا</span><h3>هل تحتاج إلى<br>استشارة؟</h3><p>أرسل طلبك وسنتواصل معك لتحديد موعد مناسب.</p>
          <div class="ap-links"><button type="button" class="ap-pill dark" data-session>اطلب استشارة أسرية</button></div></div></article>
        <article class="ap-tile t-deep ap-safe"><div class="ap-txt">${safe}</div></article>
      </div></div></section>`;
    };
    const apServices = () => {
      const ics = (SEC.for().match(/<svg viewBox="0 0 24 24"[\s\S]*?<\/svg>/g) || []);
      const P = a => `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${a}</svg>`;
      const icon = [ics[1], ics[2], ics[3], ics[0], P('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>'), P('<path d="M4 11h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z"/><path d="M8 11V7M12 11V6M16 11V7"/>')];
      const cls = ['t-ivory', 't-gold', 't-band', 't-ivory', 't-gold', 't-band'];
      return `
      <section class="block mw-ap-sec" id="mw-services"><div class="wrap mw-ap-wrap">
        <div class="ap-head"><h2>الاستشارات الأسرية</h2><p>جلسات فردية أو للزوجين، يُتفق على شكلها وموعدها عند التواصل. يُرسَل الطلب عبر واتساب أو البريد.</p></div>
        <div class="ap-grid">${SERVICES.map((v, i) => `<article class="ap-tile ${cls[i % 6]} sm"><div class="ap-txt"><span class="ap-ic" aria-hidden="true">${icon[i] || ''}</span><h3>${esc(v[0])}</h3><p>${esc(v[1])}</p><div class="ap-links"><button type="button" class="ap-lnk" data-session data-topic="${esc(v[2])}">اطلب هذه الاستشارة</button></div></div></article>`).join('')}</div>
      </div></section>
      <section class="block mw-ap-sec" id="mw-packages"><div class="wrap mw-ap-wrap">
        <div class="ap-head"><h2>اختر ما يناسبك</h2><p>نبدأ دائمًا بجلسة تعريفية مجانية (45 دقيقة عبر الإنترنت، مرة واحدة لكل أسرة)، ثم نقترح الباقة الأنسب لحالتك. لا التزام قبل أن تطمئن.</p></div>
        <div class="mw-pk-grid ap-pk" id="mwPkg"><p class="mw-loading">جارٍ تحميل الباقات…</p></div>
        <p class="mw-sv-note ap-note" id="mwPkgNote"></p>
      </div></section>
      <section class="block mw-ap-sec"><div class="wrap mw-ap-wrap"><div class="ap-grid">
        ${tile('t-band sm', 'عقود الزواج', 'خدمة عقد الزواج<br>وشهادته.', 'تنظيم العقد الديني وإصدار شهادة به، برسوم 150 يورو.', tl('#mawadda-nikah', 'ابدآ الخطوات', 'mawadda-nikah'), '')}
        ${tile('t-ivory sm', 'الدورات', 'عشر دورات<br>تبني بيتًا.', 'ورش عمل وكتاب خاص بكل دورة، وبداية مجانية بوحدة تجريبية.', tl('#mawadda-courses', 'استعرض الدورات', 'mawadda-courses'), '')}
      </div></div></section>`;
    };
    const apCourses = () => `
      <section class="block mw-ap-sec"><div class="wrap mw-ap-wrap">
        <div class="ap-head"><h2>كيف تعمل الدورات؟</h2></div>
        <div class="ap-grid ap-grid6">
          <article class="ap-tile t-ivory sm s2"><div class="ap-txt"><span class="ap-num">1</span><h3>اشترك</h3><p>في الدورة التي تناسبك بإرسال طلبك.</p></div></article>
          <article class="ap-tile t-gold sm s2"><div class="ap-txt"><span class="ap-num">2</span><h3>استلم رمز الدخول</h3><p>الخاص بك بعد تأكيد الاشتراك.</p></div></article>
          <article class="ap-tile t-band sm s2"><div class="ap-txt"><span class="ap-num">3</span><h3>افتح الدورة</h3><p>بالرمز: دروسها وورش عملها وكتابها.</p><div class="ap-links"><button type="button" class="ap-lnk" data-mw-unlock="">لدي رمز الدخول</button></div></div></article>
        </div>
      </div></section>
      <section class="block mw-ap-sec" id="mw-courses"><div class="wrap mw-ap-wrap">
        <div class="ap-head"><h2>الدورات التدريبية</h2><p>اختر الدورة التي تناسب مرحلتك، وجرّب وحدة منها مجانًا قبل أن تشترك.</p></div>
        <div class="ap-grid ap-courses" id="mwCourses"><p class="mw-loading">جارٍ التحميل…</p></div>
      </div></section>`;
    const jump = a => `<nav class="mw-jump" aria-label="أقسام الصفحة"><div class="wrap">${a.map(x => `<button type="button" data-mw-go="${x[0]}">${x[1]}</button>`).join('')}</div></nav>`;
    const fold = (id, t, body) => `<details class="mw-fold" id="${id}" open><summary><span class="wrap"><b>${t}</b><i class="mw-more" aria-hidden="true"></i></span></summary>${body}</details>`;
    const bodies = {
      home: () => apTiles() + apFor() + apPerson() + apHelp(),
      services: () => apServices() + apHelp(),
      courses: () => apCourses() + apHelp(),
      library: () => SEC.stages() + SEC.problems() + SEC.help(),
      quiz: () => SEC.quiz() + SEC.help(),
      advisor: () => SEC.advisor() + SEC.help(),
      faq: () => SEC.faq() + SEC.help(),
      nikah: () => nkBar() + NIKAH(),
      nikahdata: () => nkBar() + CERTFORM(),
      track: () => nkBar() + TRACK(),
      discover: () => PROMO(),
      survey: () => SURVEY(),
      happiness: () => HAPPY(),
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
    <div class="mw" dir="${isNk ? nkDir() : 'rtl'}" lang="${isNk ? NKL : 'ar'}" data-page="${page}">
      ${hero}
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
    function courseCard(c, i) {
    const cls = ['t-ivory', 't-gold', 't-band'][(i || 0) % 3], pill = cls === 't-band' ? 'ap-pill' : 'ap-pill dark';
    return `<article class="ap-tile ap-course ${cls}" id="mwc-${c.id}"><div class="ap-txt">
      <span class="ap-eyebrow">${esc(stageName(c.stage) || 'للمستشارين')}</span>
      <h3>${esc(c.title)}</h3>
      <p class="ap-aud">${esc(c.audience)}</p>
      <p>${esc(c.pitch)}</p>
      ${c.price ? `<p class="ap-price"><strong>${c.price} €</strong><small>شاملة الكتاب والورش</small></p>` : ''}
      <div class="ap-badges"><span>${c.modules.length} وحدات</span><span>${c.workshops_n || c.workshops.length} ورش عمل</span><span>كتاب خاص</span>${c.extras ? '<span>عرض تقديمي</span>' : ''}</div>
      <div class="ap-links"><button type="button" class="${pill}" data-mw-join="${c.id}">اشترك في الدورة</button>
        <button type="button" class="ap-lnk" data-mw-sample="${c.id}">جرّب وحدة مجانية</button>
        <button type="button" class="ap-lnk" data-mw-unlock="${c.id}">لدي رمز الدخول</button>
        ${c.survey ? `<a class="ap-lnk" href="#mawadda-survey" data-go="mawadda-survey">استبيان الاحتياجات</a>` : ''}
        ${c.happiness ? `<a class="ap-lnk" href="#mawadda-happiness" data-go="mawadda-happiness">استبيان السعادة الزوجية</a>` : ''}
        ${c.games ? `<a class="ap-lnk" href="/couples-games/">مسابقات الأزواج</a>` : ''}
        ${c.plan ? `<a class="ap-lnk" href="/family-plan/">منصة خطة الأسرة الناجحة</a>` : ''}
        ${c.promo ? `<a class="ap-lnk" href="${esc(c.promo)}">عن الدورة</a>` : ''}</div>
      <details class="ap-det"><summary>تفاصيل الدورة</summary><div class="ap-detbody">
        <h4>ماذا ستتعلم؟</h4>${li(c.outcomes)}
        <h4>الوحدات</h4><ol>${c.modules.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <h4>ورش العمل</h4>${li(c.workshops)}
        <h4>الكتاب المرافق</h4><p>${esc(c.book.title)}</p>${c.extras ? '<h4>ومعها</h4>' + li(c.extras) : ''}</div></details>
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
  const WZ_DOCS = ['id', 'single', 'parents', 'addr', 'mahr', 'wali', 'wit'];

  function renderWiz(root) {
    const box = $('#mwWiz', root); if (!box) return;
    const st = WIZ.step, c = state.contact;
    const bar = `<ol class="mw-wz-bar">${WZ_STEPS().map((t, i) => `<li class="${i + 1 === st ? 'on' : i + 1 < st ? 'done' : ''}"><button type="button" data-wz-goto="${i + 1}"${i + 1 > 2 && !WIZ.ref ? ' disabled' : ''}><b>${i + 1 < st ? '✓' : i + 1}</b><span>${t}</span></button></li>`).join('')}</ol>`;
    let body = '';
    if (st === 1) {
      body = `<h4>${nk('h1')}</h4><p class="mw-wz-lead">${nk('h1lead')}</p>
        <ul class="mw-wz-list">${WZ_DOCS.map(d => `<li><label><input type="checkbox" data-wz-chk="${d}"${WIZ.checks[d] ? ' checked' : ''}> <span>${esc(nk('doc_' + d))}</span></label></li>`).join('')}</ul>
        <div class="mw-wz-act"><button type="button" class="mw-nk-btn solid" data-wz-goto="2">${nk('nextData')}</button></div>
        <p class="mw-wz-note">${nk('civilNote')}</p>
`;
    } else if (st === 2) {
      body = `<h4>${nk('h2')}</h4>${certFormInner(true)}`;
    } else if (st === 3) {
      body = `<h4>${nk('h3')}</h4>
        ${WIZ.ref ? `<div class="mw-wz-ref"><span>${nk('refLabel')}</span><strong dir="ltr">${esc(WIZ.ref)}</strong><small>${nk('refKeep')}</small></div>` : '<p class="mw-wz-lead">' + nk('noReq') + '</p>'}
        <p class="mw-wz-lead">${nk('reviewLead')}</p>
        <div class="mw-wz-act">
          <button type="button" class="mw-nk-btn" data-wz-status="1">${nk('trackStatusBtn')}</button>
          <button type="button" class="mw-nk-btn solid" data-wz-goto="4">${nk('nextDay')}</button>
          <button type="button" class="mw-wz-link" data-wz-goto="2">${nk('back')}</button>
        </div>`;
    } else {
      body = `<h4>${nk('h4')}</h4><p class="mw-wz-lead">${nk('dayLead')}</p>
        <ul class="mw-wz-list plain">${[1, 2, 3, 4].map(n => `<li>${esc(nk('d' + n))}</li>`).join('')}</ul>
        <p class="mw-wz-lead mw-wz-dua">${nk('dua')}</p>
        <div class="mw-wz-act"><button type="button" class="mw-nk-btn" data-wz-goto="1">${nk('restart')}</button></div>`;
    }
    box.innerHTML = bar + '<div class="mw-wz-card">' + body + '</div>';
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

  function openQuizRequest() {
    const c = state.contact;
    const btns = (c.whatsapp ? '<button class="btn" value="wa">إرسال عبر واتساب</button>' : '') + (c.email ? '<button class="btn ghost" value="mail">إرسال بالبريد</button>' : '');
    openDialog('طلب اختبار «اعرف نمط شخصيتك»', 'املأ بياناتك وسنرد عليك عبر واتساب أو البريد الإلكتروني.',
      `<label class="field"><span>الاسم الأول فقط (دون اللقب) *</span><input name="name" autocomplete="given-name"></label>
       <label class="field"><span>رقم الهاتف (واتساب) *</span><input name="phone" type="tel" dir="ltr" autocomplete="tel"></label>
       <label class="field"><span>البريد الإلكتروني</span><input name="email" type="email" dir="ltr" autocomplete="email"></label>
       <label class="field"><span>المدينة والبلد</span><input name="city"></label>
       <label class="field" style="display:flex;gap:8px;align-items:flex-start;font-size:13.5px"><input type="checkbox" name="consent" style="margin-top:4px"><span>بإرسالك هذه البيانات توافق على استخدامها للرد على طلبك فقط.</span></label>`,
      btns, (how, fd) => {
        const name = (fd.get('name') || '').trim(), phone = (fd.get('phone') || '').trim();
        if (!fd.get('consent')) { form.querySelector('#dlgErr').textContent = 'يلزم الموافقة على استخدام بياناتك للرد على طلبك.'; return; }
        if (!name || !phone) { form.querySelector('#dlgErr').textContent = 'أدخل اسمك ورقم هاتفك لإرسال الطلب.'; return; }
        sendRequest('', ['الطلب: اختبار اعرف نمط شخصيتك', `الاسم: ${name}`, `الهاتف: ${phone}`, fd.get('email') ? `البريد: ${fd.get('email')}` : '', fd.get('city') ? `المدينة: ${fd.get('city')}` : ''].filter(Boolean),
          'السلام عليكم، أرغب في اختبار «اعرف نمط شخصيتك».', 'طلب اختبار اعرف نمط شخصيتك', how);
        dlg.close(); toast('فُتحت رسالة طلبك، اضغط «إرسال» لإتمامه.');
      });
  }

  function openJoin(cid) {
    const c = state.contact;
    const btns = (c.whatsapp ? '<button class="btn" value="wa">إرسال عبر واتساب</button>' : '') + (c.email ? '<button class="btn ghost" value="mail">إرسال بالبريد</button>' : '');
    openDialog('الاشتراك في دورة', 'يُرسَل طلبك مباشرة، وبعد تأكيد الاشتراك يصلك رمز الدخول الخاص بك.',
      `<label class="field"><span>الدورة *</span><select name="course">${COURSES.map(x => `<option value="${x.id}"${x.id === cid ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</select></label>
       <label class="field"><span>الاسم الأول فقط (دون اللقب) *</span><input name="name" autocomplete="name"></label>
       <label class="field"><span>رقم الهاتف *</span><input name="phone" type="tel" dir="ltr" autocomplete="tel"></label>
       <label class="field"><span>المدينة والبلد</span><input name="city"></label>
       <label class="field"><span>ملاحظات</span><span style="display:block;font-size:12.5px;opacity:.75;font-weight:400">لا تكتب هنا تفاصيل حساسة (صحية أو دينية أو عن أشخاص آخرين). سنسألك عمّا يلزم في الجلسة.</span><textarea name="notes" style="min-height:70px"></textarea></label>
       <label class="field" style="display:flex;gap:8px;align-items:flex-start;font-size:13.5px"><input type="checkbox" name="consent" style="margin-top:4px"><span>بإرسالك هذه البيانات توافق على استخدامها للرد على طلبك وتنظيم الموعد أو التسجيل فقط، ولا نشاركها مع أحد. يمكنك سحب موافقتك أو طلب حذف بياناتك في أي وقت. التفاصيل في <a href="datenschutz.html" target="_blank" rel="noopener">سياسة الخصوصية</a>.</span></label>`,
      btns, (how, fd) => {
        const name = (fd.get('name') || '').trim(), phone = (fd.get('phone') || '').trim();
        if (!fd.get('consent')) { form.querySelector('#dlgErr').textContent = 'يلزم الموافقة على استخدام بياناتك للرد على طلبك.'; return; }
        if (!name || !phone) { form.querySelector('#dlgErr').textContent = 'أدخل اسمك ورقم هاتفك لإرسال الطلب.'; return; }
        const co = COURSES.find(x => x.id === fd.get('course')) || {};
        sendRequest('', [`الدورة: ${co.title || ''}`, `الاسم: ${name}`, `الهاتف: ${phone}`, fd.get('city') ? `المدينة: ${fd.get('city')}` : '', fd.get('notes') ? `ملاحظات: ${fd.get('notes')}` : ''].filter(Boolean),
          'السلام عليكم، أرغب في الاشتراك في دورة.', 'الاشتراك في دورة: ' + (co.title || ''), how);
        dlg.close(); toast('فُتحت رسالة طلبك، اضغط «إرسال» لإتمامه.');
      });
  }

  /* ---------- locked course: decrypt in the browser with the subscriber's code ---------- */
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const COURSE_CODES = {}; /* codes accepted in this session, so extra files of a course (the book PDF) can be fetched on demand */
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
      COURSE_CODES[id] = code;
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
        <div>${c && c.survey ? '<button type="button" class="btn small" data-v="survey">استبيان الاحتياجات</button> ' : ''}${c && c.happiness ? '<button type="button" class="btn small" data-v="happiness">استبيان السعادة الزوجية</button> ' : ''}${c && c.games ? '<button type="button" class="btn small" data-v="games">مسابقات الأزواج</button> ' : ''}${c && c.plan ? '<button type="button" class="btn small" data-v="plan">منصة الخطة</button> ' : ''}<button type="button" class="btn small" data-v="print">طباعة</button> <button type="button" class="btn small" data-v="close">إغلاق</button></div></header>
      ${d.intro ? `<p class="mw-v-intro">${esc(d.intro)}</p>` : ''}
      ${d.sample ? '<div class="mw-v-sample"><span>هذه وحدة مجانية من الدورة. باقي الوحدات وورش العمل والكتاب لمشتركي الدورة.</span> <button type="button" class="btn gold small" data-v="join">اشترك في الدورة</button></div>' : ''}
      <div class="mw-v-tabs" role="tablist">${tabs.map((t, i) => `<button type="button" role="tab" data-tab="${t[0]}" aria-selected="${i === 0}">${t[1]}</button>`).join('')}</div>
      ${tabs.map((t, i) => t[0] === 'slides' ? deckPane(t[2], i) : `<div class="mw-v-pane" data-pane="${t[0]}"${i ? ' hidden' : ''}>${t[2].map(x => `<article><h3>${esc(x.title)}</h3>${x.pdf ? '<p><a class="btn gold small" data-pdf download="book.pdf">تحميل الكتاب (PDF)</a></p>' : x.pdfFile ? `<p><button type="button" class="btn gold small" data-pdf-file="${esc(x.pdfFile)}">تحميل الكتاب (PDF)</button> <small data-pdf-status></small></p>` : ''}<div>${x.html || ''}</div></article>`).join('')}</div>`).join('')}
    </div>`;
    if (d.book && d.book.pdf) {
      const bytes = unb64(d.book.pdf), url = URL.createObjectURL(new Blob([bytes], {type: 'application/pdf'}));
      $$('[data-pdf]', v).forEach(a => { a.href = url; a.download = (d.book.title || 'book') + '.pdf'; });
    }
    /* the book PDF is a separate encrypted file: fetched and decrypted only when the subscriber asks for it */
    $$('[data-pdf-file]', v).forEach(btn => btn.addEventListener('click', async () => {
      const st = btn.parentNode.querySelector('[data-pdf-status]'), file = btn.dataset.pdfFile, code = COURSE_CODES[c && c.id];
      if (!code) { if (st) st.textContent = 'افتح الدورة برمزك من جديد ثم حمّل الكتاب.'; return; }
      btn.disabled = true; if (st) st.textContent = 'جارٍ تحميل الكتاب، قد يستغرق لحظات…';
      try {
        const pdfData = await decryptCourse(file, code);
        const url = URL.createObjectURL(new Blob([unb64(pdfData.pdf)], {type: 'application/pdf'}));
        const a = document.createElement('a'); a.href = url; a.download = ((d.book && d.book.title) || 'book') + '.pdf';
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
        if (st) st.textContent = '';
      } catch (e) { if (st) st.textContent = 'تعذّر تحميل الكتاب. حاول مرة أخرى أو تواصل معنا.'; }
      btn.disabled = false;
    }));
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
      if (a.dataset.v === 'close') close(); else if (a.dataset.v === 'survey') { close(); location.hash = 'mawadda-survey'; } else if (a.dataset.v === 'happiness') { close(); location.hash = 'mawadda-happiness'; } else if (a.dataset.v === 'games') { location.href = '/couples-games/'; } else if (a.dataset.v === 'plan') { location.href = '/family-plan/'; } else if (a.dataset.v === 'join') { close(); openJoin(c.id); } else window.print();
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
    if (!quiz.unlocked) {
      box.innerHTML = `<div class="mw-quiz-intro"><h3>اختبار «اعرف نمط شخصيتك»</h3><p>أدخل رمز الاختبار الذي أرسلناه إليك لتبدأ.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:10px 0"><input id="mwQCode" dir="ltr" autocomplete="off" placeholder="XXXX-XXXX-XXXX" style="max-width:240px;text-align:center;letter-spacing:.06em"><button type="button" class="btn gold" data-mw-qcode="1">فتح الاختبار</button></div>
        <p id="mwQErr" class="note" role="alert" style="color:var(--bad,#b3261e)"></p>
        <p>ليس لديك رمز؟ <button type="button" class="btn small" data-mw-quizreq="1">اطلب الاختبار</button></p></div>`;
      return;
    }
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
    HP.step = 0; HP.i = 0; HP.a = []; HP.res = null;
    renderQuiz(root); renderPair(root); renderWiz(root); renderSurvey(root); renderHappy(root); svCounts(root); if (window.MW_TOPIC) { BK.topic = window.MW_TOPIC; window.MW_TOPIC = ''; } if ($('#mwBook', root)) renderBook(root); renderPackages(root);
    ensureData().then(() => { if (!document.body.contains(root)) return; renderList(root); renderCounts(root); renderAdvisor(root); renderLearn(root);  if (window.MW_OPEN) openProblem(window.MW_OPEN, root); });

    root.addEventListener('input', e => {
      const bf = e.target.closest('[data-bk-f]'); if (bf) { const k = bf.dataset.bkF; if (k === 'topic') BK.topic = bf.value; else BK.f[k] = bf.value; return; }
      const so = e.target.closest('[data-sv-own]'); if (so) { SV.own[+so.dataset.svOwn] = so.value; return; }
      const cf = e.target.closest('[data-cf]'); if (cf) { WIZ.cfv[cf.dataset.cf] = cf.value; return; }
      const ck = e.target.closest('[data-wz-chk]'); if (ck) WIZ.checks[ck.dataset.wzChk] = ck.checked;
    });
    root.addEventListener('click', e => {
      if (svClick(e, root) || hpClick(e, root) || bkClick(e, root)) return;
      const nl = e.target.closest('[data-nk-lang]');
      if (nl) {
        const l = nl.dataset.nkLang; if (!NK_LANGS.some(x => x[0] === l) || l === NKL) return;
        NKL = l; try { localStorage.setItem('mw-nk-lang', l); } catch (er) {}
        const y = window.scrollY; if (typeof render === 'function') { render(); window.scrollTo(0, y); }
        return;
      }
      if (e.target.closest('[data-cf-submit]')) { cfSubmit(root); return; }
      if (e.target.closest('[data-cf-draft]')) { cfDraft(); return; }
      const out = $('#mwCfOut', root), cs = e.target.closest('[data-cf-send]');
      if (cs && out) { sendRequest('', ['رقم الطلب' + ': ' + out.dataset.ref, 'بيانات عقد الزواج (مشفّرة):', out.dataset.pack], 'السلام عليكم، هذه بيانات عقد الزواج.', 'بيانات عقد الزواج ' + out.dataset.ref, cs.dataset.cfSend); return; }
      if (e.target.closest('[data-cf-copy]') && out) { (navigator.clipboard ? navigator.clipboard.writeText(out.dataset.pack) : Promise.reject()).then(() => toast(cfS('copied')), () => toast(cfS('copyFail'))); return; }
      if (e.target.closest('[data-cf-dl]') && out) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out.dataset.pack], {type: 'text/plain'})); a.download = out.dataset.ref + '.txt'; a.click(); return; }
      const jn = e.target.closest('[data-mw-join]'); if (jn) { openJoin(jn.dataset.mwJoin); return; }
      if (e.target.closest('[data-mw-quizreq]')) { openQuizRequest(); return; }
      if (e.target.closest('[data-mw-qcode]')) {
        const raw = (($('#mwQCode', root) || {}).value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), er = $('#mwQErr', root);
        if (raw.length !== 12 || !(window.crypto && crypto.subtle)) { if (er) er.textContent = 'الرمز غير صحيح. تأكد منه وأعد المحاولة.'; return; }
        crypto.subtle.digest('SHA-256', new TextEncoder().encode(QKN_SALT + raw)).then(b => {
          const h = Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
          if (QKN_HASH.indexOf(h) > -1) { quiz.unlocked = true; try { sessionStorage.setItem('mw-kn', '1'); } catch (e) {} renderQuiz(root); }
          else if (er) er.textContent = 'الرمز غير صحيح. تأكد منه وأعد المحاولة.';
        }, () => { if (er) er.textContent = 'تعذّر التحقق من الرمز على هذا المتصفح.'; });
        return;
      }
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
