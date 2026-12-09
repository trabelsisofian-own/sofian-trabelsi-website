/**
 * Mawadda booking -> Google Calendar (Google Apps Script web app).
 * - GET  ?action=busy  -> {ok:true, busy:[["2026-12-14 10:00","2026-12-14 10:45"], ...]}  (times only, no titles)
 * - POST (text/plain JSON) {date,time,mode,topic,pack,hp} -> creates a calendar event.
 *   The visitor's personal details arrive already encrypted in `pack`; they are stored as-is in the event
 *   description and can only be read with your private key (see /decrypt/ on the website).
 * Setup: see README.md in this folder.
 */
var CONFIG = {
  CALENDAR_ID: 'primary',        // or a dedicated calendar's ID (Calendar settings > Integrate calendar)
  TZ: 'Europe/Berlin',
  SLOT_MINUTES: 45,
  DAYS_AHEAD: 60,
  NOTIFY_EMAIL: '',              // optional: email that receives a short notice of each new booking (no personal data)
  EVENT_TITLE: 'مودة: حجز استشارة (بانتظار التأكيد)'
};

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function fmt_(d) { return Utilities.formatDate(d, CONFIG.TZ, 'yyyy-MM-dd HH:mm'); }
function cal_() { return CONFIG.CALENDAR_ID === 'primary' ? CalendarApp.getDefaultCalendar() : CalendarApp.getCalendarById(CONFIG.CALENDAR_ID); }

function busy_(from, to) {
  return cal_().getEvents(from, to).map(function (e) { return [fmt_(e.getStartTime()), fmt_(e.getEndTime())]; });
}

function doGet(e) {
  try {
    var now = new Date(), end = new Date(now.getTime() + CONFIG.DAYS_AHEAD * 864e5);
    return json_({ok: true, busy: busy_(now, end), slot: CONFIG.SLOT_MINUTES});
  } catch (err) { return json_({ok: false, error: 'busy'}); }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var b = JSON.parse(e.postData.contents || '{}');
    if (b.hp) return json_({ok: true});                                   // honeypot: silently drop bots
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date || '') || !/^\d{2}:\d{2}$/.test(b.time || '')) return json_({ok: false, error: 'format'});
    if (!b.pack || String(b.pack).length > 6000) return json_({ok: false, error: 'pack'});
    var start = Utilities.parseDate(b.date + ' ' + b.time, CONFIG.TZ, 'yyyy-MM-dd HH:mm');
    var end = new Date(start.getTime() + CONFIG.SLOT_MINUTES * 60000);
    var now = new Date();
    if (start < now || start > new Date(now.getTime() + CONFIG.DAYS_AHEAD * 864e5)) return json_({ok: false, error: 'range'});
    if (cal_().getEvents(start, end).length) return json_({ok: false, error: 'taken'});   // re-check right before writing
    var mode = b.mode === 'in' ? 'حضوري' : 'عن بُعد';
    var topic = String(b.topic || '').slice(0, 80);
    var desc = 'الطريقة: ' + mode + '\n' + (topic ? 'الموضوع: ' + topic + '\n' : '') +
      '\nبيانات الزائر (مشفّرة، تُفكّ بمفتاحك الخاص في صفحة /decrypt/):\n' + b.pack;
    cal_().createEvent(CONFIG.EVENT_TITLE, start, end, {description: desc});
    if (CONFIG.NOTIFY_EMAIL) MailApp.sendEmail(CONFIG.NOTIFY_EMAIL, 'حجز جديد في مودة', 'موعد جديد بانتظار التأكيد: ' + b.date + ' ' + b.time + ' (' + mode + '). التفاصيل المشفّرة في وصف الحدث في تقويمك.');
    return json_({ok: true});
  } catch (err) { return json_({ok: false, error: 'server'}); }
  finally { try { lock.releaseLock(); } catch (x) {} }
}
