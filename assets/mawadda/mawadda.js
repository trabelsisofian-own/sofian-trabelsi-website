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

  /* ---------- state ---------- */
  let LIB = null, ADV = null, loading = null, loadError = false;
  const flt = {stage: 'all', q: ''};
  const quiz = {i: 0, order: [], answers: [], done: false};

  const base = 'assets/mawadda/';
  function ensureData() {
    if (loading) return loading;
    loading = Promise.all([
      fetch(base + 'problems.json').then(r => { if (!r.ok) throw 0; return r.json(); }),
      fetch(base + 'advisor.json').then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => null)
    ]).then(([p, a]) => { LIB = p; ADV = a; loadError = false; })
      .catch(() => { loadError = true; loading = null; });
    return loading;
  }

  const lat = (k, o) => (typeof LAT === 'function' ? LAT(k, o) : '');
  const rub = () => (typeof RUB === 'string' ? RUB : '');
  const stageName = id => (STAGES.find(s => s.id === id) || {}).t || '';

  /* ---------- page ---------- */
  window.mawaddaHtml = function () {
    const ltr = typeof LANG !== 'undefined' && LANG !== 'ar';
    const note = ltr
      ? `<p class="mw-langnote" dir="ltr" lang="${LANG}" data-noi18n="1">${LANG === 'de'
        ? 'Dieser Bereich („Mawadda – Familienberatung“) ist vorerst nur auf Arabisch verfügbar. Übersetzungen folgen.'
        : 'This section (“Mawadda – Family Counseling”) is currently available in Arabic only. Translations will follow.'}</p>` : '';
    return `
    <div class="mw" dir="rtl" lang="ar" data-noi18n="1">
      <section class="page-hero mw-hero">${lat('latGold', .55)}
        <div class="wrap">
          <nav class="crumbs" aria-label="مسار الصفحة"><a href="#top" data-go="top">الرئيسية</a>${rub()}<span aria-current="page">مودة</span></nav>
          <h1>مودة للاستشارات الأسرية</h1>
          <div class="flourish">${rub()}${rub()}</div>
          <p class="page-intro">من التعارف إلى الخطوبة والزواج والإنجاب وتربية الأبناء: رفيقك في بناء بيت مستقر وسعيد.</p>
          <div class="mw-hero-actions">
            <button type="button" class="btn gold" data-mw-go="mw-quiz">اعرف نمطك</button>
            <button type="button" class="btn on-band" data-mw-go="mw-problems">تصفّح المشكلات</button>
            <button type="button" class="btn on-band" data-session>اطلب استشارة</button>
          </div>
        </div>
      </section>
      ${note}
      <nav class="mw-subnav" aria-label="أقسام المنصة"><div class="wrap">
        <button type="button" data-mw-go="mw-stages">رحلة الأسرة</button>
        <button type="button" data-mw-go="mw-problems">مكتبة المشكلات</button>
        <button type="button" data-mw-go="mw-quiz">اعرف نفسك</button>
        <button type="button" data-mw-go="mw-learn">الدورات والكتب</button>
        <button type="button" data-mw-go="mw-advisor">للمستشار الأسري</button>
      </div></nav>

      <section class="block" id="mw-stages"><div class="wrap">
        <div class="sec-head"><div><h2>رحلة الأسرة</h2><div class="flourish">${rub()}${rub()}</div>
          <p>خمس مراحل تمرّ بها كل أسرة، ولكل مرحلة تحدياتها وأدواتها. اختر مرحلتك لتصل إلى مشكلاتها وحلولها.</p></div></div>
        <div class="mw-stages">
          ${STAGES.map((s, i) => `<button type="button" class="mw-stage" data-mw-stage="${s.id}">
            <span class="mw-stage-n" aria-hidden="true">${i + 1}</span>
            <span class="mw-stage-t">${esc(s.t)}</span>
            <span class="mw-stage-d">${esc(s.d)}</span>
            <span class="mw-stage-c" data-mw-count="${s.id}"></span></button>`).join('')}
        </div>
      </div></section>

      <section class="block alt" id="mw-problems"><div class="wrap">
        <div class="sec-head"><div><h2>مكتبة المشكلات الأسرية</h2><div class="flourish">${rub()}${rub()}</div>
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

      <section class="block" id="mw-quiz"><div class="wrap">
        <div class="sec-head"><div><h2>اعرف نفسك: أسلوبك في التعامل</h2><div class="flourish">${rub()}${rub()}</div>
          <p>اثنا عشر سؤالًا قصيرًا تكشف أسلوبك الغالب بين أربعة أساليب، وما تحتاجه، وما قد يتعبك ويتعب شريكك، وكيف تتفاهم مع من يختلف عنك.</p></div></div>
        <div class="mw-quiz" id="mwQuiz"></div>
        <div class="mw-note"><strong>تنبيه:</strong> هذا الاختبار أداة تدريبية مبسّطة مأخوذة من فصل «أنماط الشخصيات» في كتاب «فن إدارة الحياة الزوجية»، وليس تشخيصًا علميًا. هو للفهم لا للحكم؛ فلا تضع نفسك أو شريكك في خانة وتغلق الباب، فالناس أعقد من أي تصنيف.</div>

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

      <section class="block alt" id="mw-learn"><div class="wrap">
        <div class="sec-head"><div><h2>الدورات والكتب التدريبية</h2><div class="flourish">${rub()}${rub()}</div>
          <p>مواد تدريبية تعمّق ما تقرؤه هنا، وستُضاف إلى المنصة دورات وكتب جديدة تباعًا.</p></div></div>
        <div class="mw-cards" id="mwLearn"></div>
      </div></section>

      <section class="block" id="mw-advisor"><div class="wrap">
        <div class="sec-head"><div><h2>للمستشار الأسري</h2><div class="flourish">${rub()}${rub()}</div>
          <p>إطار عملي لمن يعمل في الاستشارة الأسرية أو يتدرب عليها: مراحل الجلسة، والمهارات، وأخلاقيات المهنة، ومتى تُحيل.</p></div></div>
        <div id="mwAdvisor"><p class="mw-loading">جارٍ التحميل…</p></div>
      </div></section>

      <section class="block alt" id="mw-help"><div class="wrap">
        <div class="mw-help">
          <div>
            <h2>هل تحتاج إلى استشارة؟</h2><div class="flourish">${rub()}${rub()}</div>
            <p>أرسل طلبك وسنتواصل معك لتحديد موعد مناسب.</p>
            <button type="button" class="btn gold" data-session>اطلب استشارة أسرية</button>
          </div>
          <div class="mw-safety" role="note">
            <h3>سلامتك أولًا</h3>
            <p>هذه المنصة تثقيفية وتدريبية، ولا تغني عن استشارة مختص أسري أو نفسي أو طبي أو قانوني أو شرعي.</p>
            <ul>
              <li>إن كنت تتعرض لعنف أو تهديد، أو تخاف على سلامتك أو سلامة أطفالك، فاتصل فورًا برقم الطوارئ في بلدك. في ألمانيا: <bdi dir="ltr">110</bdi> أو <bdi dir="ltr">112</bdi>، وخط مساعدة النساء المعنّفات <bdi dir="ltr">116 016</bdi> (على مدار الساعة).</li>
              <li>إن راودتك أفكار بإيذاء نفسك، فاطلب مساعدة فورية من الطوارئ أو من شخص تثق به.</li>
              <li>للأحكام الشرعية (الطلاق، الحضانة، النفقة…) راجع عالمًا موثوقًا.</li>
            </ul>
          </div>
        </div>
      </div></section>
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

  /* ---------- courses and books (from the site's own data) ---------- */
  function renderLearn(root) {
    const box = $('#mwLearn', root);
    if (!box || typeof state === 'undefined') return;
    const fam = /زوج|أسر|اسر|بيت|مودة/;
    const cut = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s; };
    const courses = (state.courses || []).filter(c => fam.test((c.title || '') + ' ' + (c.desc || '').slice(0, 80)));
    const books = (state.books || []).filter(b => b.id === 'bk-zawaj');
    const card = (kind, id, title, desc) => `<a class="mw-card" href="#${esc(id)}" data-go="${esc(id)}"><span class="mw-kind">${kind}</span><h3>${esc(title)}</h3><p>${esc(cut(desc, 130))}</p><span class="mw-go">التفاصيل</span></a>`;
    box.innerHTML =
      courses.map(c => card('دورة تدريبية', c.id, c.title, c.desc)).join('') +
      books.map(b => card('كتاب تدريبي', b.id, (b.title || '').split('—')[0].trim(), b.desc)).join('') +
      `<button type="button" class="mw-card mw-card-btn" data-mw-go="mw-quiz"><span class="mw-kind">أداة تفاعلية</span><h3>اختبار «اعرف نفسك»</h3><p>اكتشف أسلوبك في التعامل في ثلاث دقائق، وتعرّف على ما يناسبك وما يحتاجه شريكك.</p><span class="mw-go">ابدأ الآن</span></button>`;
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
    if (el) el.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
  }

  function openProblem(id, root) {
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
    renderQuiz(root); renderPair(root); renderLearn(root);
    ensureData().then(() => { if (!document.body.contains(root)) return; renderList(root); renderCounts(root); renderAdvisor(root); });

    root.addEventListener('click', e => {
      const go = e.target.closest('[data-mw-go]'); if (go) { scrollToId(go.dataset.mwGo, root); return; }
      const st = e.target.closest('[data-mw-stage]'); if (st) { flt.stage = st.dataset.mwStage; flt.q = ''; const s = $('#mwSearch', root); if (s) s.value = ''; renderList(root); scrollToId('mw-problems', root); return; }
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
