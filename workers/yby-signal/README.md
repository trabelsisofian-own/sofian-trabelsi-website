# yby-signal: خادم غرف لعبة «يدًا بيد»

يربط هاتفين برمز من 4 أرقام، ويمرر بينهما الأسماء والاختيارات والرسائل القصيرة. الرمز يعمل مرة واحدة خلال 30 دقيقة، وتُحذف بيانات الغرفة كلها بعد 24 ساعة من فتحها.

## التفعيل (مرة واحدة)
[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/trabelsisofian-own/sofian-trabelsi-website/tree/main/workers/yby-signal)

اترك الاسم `yby-signal` كما هو. اللعبة تتصل بـ `https://yby-signal.mawadda-sofian.workers.dev` (السطر `BASE` في `yadan-biyad/relay.js`) وتكتشف الخادم تلقائيًا. إن لم يكن متاحًا تعود اللعبة إلى طريقة نسخ الرابط والرمز.

## تجربة محلية
`npx wrangler dev --var DEV_ORIGIN:http://localhost:8123`
