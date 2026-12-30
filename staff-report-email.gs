/* ============================================================
   🎓 Staff CLE completion report by email (Google Apps Script)
   Emails the report (/staff-report.html on LSH Nexus) every Monday
   morning, with every row attached as a CSV file. It goes to ONE person:
   the Google account that runs this script. No address is written here.

   Set up once, signed in to the Google account that should get it:
     1. Go to script.google.com → New project. Paste this whole file in
        place of what's there and save.
     2. Choose "start" next to Run, then Run. Allow the permissions Google
        asks for. The log shows a key.
     3. In Cloudflare Pages → the portal's project → Settings → Variables
        and Secrets (Production), add that key as a secret named
        STAFF_REPORT_KEY, and redeploy.
     4. Run "start" again. The first report arrives in a minute, and then
        every Monday.
   Run "stop" to turn it off. The key only reads this report.
   ============================================================ */
var REPORT_URL = 'https://cm-training-activity.pages.dev/api/staff-report';
var PAGE_URL = 'https://cm-training-activity.pages.dev/staff-report.html';
var ZONE = 'America/New_York';
var HOUR = 8;            // Monday, between 8 and 9 AM Eastern
var COURSES_A_READ = 3;  // as the page asks: each request's reads fit the portal's budget
var STATUS = { 'completed': 'Completed', 'check-not-passed': 'Check not passed', 'in-progress': 'In progress', 'not-started': 'Not started', 'not-tracked': 'Not tracked' };

function start() {
  var props = PropertiesService.getScriptProperties(), key = props.getProperty('REPORT_KEY');
  if (!key) {
    key = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    props.setProperty('REPORT_KEY', key);
    Logger.log('Step 1 of 2 done. Add this in Cloudflare as a secret named STAFF_REPORT_KEY, redeploy, then run start again:\n\n' + key);
    return;
  }
  var report;
  try { report = readReport_(key); }
  catch (e) { throw new Error(e.message + ' The key to add in Cloudflare as STAFF_REPORT_KEY is: ' + key); }
  send_(report);
  stop();
  ScriptApp.newTrigger('emailReport').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(HOUR).inTimezone(ZONE).create();
  Logger.log('Done. The first report is on its way to ' + me_() + ', and one comes every Monday morning.');
}

function stop() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'emailReport') ScriptApp.deleteTrigger(t); });
}

// Monday's run. If any part can't be read, the email says so: never half a report that looks complete.
function emailReport() {
  var report;
  try { report = readReport_(PropertiesService.getScriptProperties().getProperty('REPORT_KEY')); }
  catch (e) {
    MailApp.sendEmail({ to: me_(), subject: 'Staff CLE report: could not be made this week', name: 'LSH Nexus',
      body: 'This week’s staff completion report could not be made.\n\n' + e.message + '\n\nOpen it in the portal instead: ' + PAGE_URL });
    return;
  }
  send_(report);
}

function me_() { return Session.getEffectiveUser().getEmail(); }

function send_(report) {
  var mail = buildEmail(report, new Date());
  MailApp.sendEmail({ to: me_(), subject: mail.subject, body: mail.text, htmlBody: mail.html, name: 'LSH Nexus',
    attachments: [Utilities.newBlob('\ufeff' + mail.csv, 'text/csv', mail.file)] });
}

function readReport_(key) {
  var get = function (query) {
    var res = UrlFetchApp.fetch(REPORT_URL + query, { headers: { Authorization: 'Bearer ' + key }, muteHttpExceptions: true, followRedirects: false }), data = {};
    try { data = JSON.parse(res.getContentText()); } catch (e) {}
    if (res.getResponseCode() !== 200 || !data.success) throw new Error('The portal said: ' + (data.error || 'HTTP ' + res.getResponseCode()));
    return data;
  };
  var base = get(''), rows = [], notes = [];
  for (var i = 0; i < base.courses.length; i += COURSES_A_READ) {
    var part = get('?courses=' + base.courses.slice(i, i + COURSES_A_READ).map(function (c) { return c.id; }).join(','));
    rows = rows.concat(part.rows); notes = notes.concat(part.notes || []);
  }
  return { courses: base.courses, rows: rows, notes: notes };
}

/* ---------- the email itself (plain JavaScript: tested in .github/scripts/staff-report-email.mjs) ---------- */
function buildEmail(report, now) {
  var label = {}; report.courses.forEach(function (c) { label[c.id] = c.label; });
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var stamp = function (v) { if (!v) return null; var d = new Date(/^\d{4}-\d\d-\d\d \d/.test(v) ? v.replace(' ', 'T') + 'Z' : v); return isNaN(d) ? null : d; };
  var day = function (v) { var d = stamp(v); return d ? new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d) : ''; };
  var shown = function (v) { var d = stamp(v); return d ? new Intl.DateTimeFormat('en-US', { timeZone: ZONE, month: 'short', day: 'numeric', year: 'numeric' }).format(d) : ''; };
  var toPass = function (r) { return r.status !== 'check-not-passed' ? '' : 'Knowledge Check to pass: ' + r.checksOpen.map(function (n) { return (r.unit === 'lessons' ? 'Lesson ' : 'Day ') + n; }).join(', '); };
  var order = Object.keys(STATUS), rows = report.rows.slice().sort(function (a, b) {
    return order.indexOf(a.status) - order.indexOf(b.status) || a.name.localeCompare(b.name) || String(label[a.course]).localeCompare(String(label[b.course])); });
  var of = function (s) { return rows.filter(function (r) { return r.status === s; }); };
  var weekAgo = now.getTime() - 7 * 864e5, people = {};
  rows.forEach(function (r) { people[r.username || r.name + '|' + r.batch] = 1; });
  var fresh = of('completed').filter(function (r) { var d = stamp(r.completedAt); return d && d.getTime() > weekAgo; });
  var tiles = [[Object.keys(people).length, 'Staff members'], [of('completed').length, 'Courses completed'], [of('in-progress').length, 'In progress'], [of('check-not-passed').length, 'Check not passed'], [of('not-started').length, 'Not started']];
  var lists = [['Completed in the last 7 days', fresh, function (r) { return shown(r.completedAt) + (r.average == null ? '' : ', average ' + r.average + '%'); }, 'Nobody finished a course this week.'],
    ['Finished, with a Knowledge Check still to pass', of('check-not-passed'), toPass, 'Nobody.']];
  var MOST = 40, more = function (n) { return n > MOST ? 'and ' + (n - MOST) + ' more in the attached file' : ''; };

  var html = '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#0f172a;max-width:640px">'
    + '<h2 style="margin:0 0 4px;font-size:20px">Staff CLE completion report</h2><p style="margin:0 0 16px;color:#475569">As of ' + esc(shown(now.toISOString())) + '</p>'
    + report.notes.map(function (n) { return '<p style="background:#fff7ed;border:1px solid #fdba74;padding:10px 12px">' + esc(n) + '</p>'; }).join('')
    + '<table cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-bottom:8px">' + tiles.map(function (t) { return '<tr><td style="padding:4px 20px 4px 0">' + t[1] + '</td><td style="padding:4px 0;text-align:right"><b>' + t[0] + '</b></td></tr>'; }).join('') + '</table>'
    + lists.map(function (l) {
      return '<h3 style="margin:20px 0 6px;font-size:16px">' + l[0] + '</h3>' + (l[1].length ? '<ul style="margin:0;padding-left:20px">' + l[1].slice(0, MOST).map(function (r) { return '<li style="margin:3px 0"><b>' + esc(r.name) + '</b>, ' + esc(label[r.course] || r.course) + '<br><span style="color:#475569">' + esc(l[2](r)) + '</span></li>'; }).join('') + '</ul>' + (more(l[1].length) ? '<p>' + more(l[1].length) + '</p>' : '') : '<p style="margin:0">' + l[3] + '</p>');
    }).join('')
    + '<p style="margin:22px 0 0">Every person and course is in the attached file. <a href="' + PAGE_URL + '">Open the report in LSH Nexus</a></p></div>';
  var text = ['Staff CLE completion report, as of ' + shown(now.toISOString()), ''].concat(report.notes, tiles.map(function (t) { return t[1] + ': ' + t[0]; }));
  lists.forEach(function (l) { text = text.concat(['', l[0]], l[1].length ? l[1].slice(0, MOST).map(function (r) { return '- ' + r.name + ', ' + (label[r.course] || r.course) + ': ' + l[2](r); }).concat(more(l[1].length) || []) : [l[3]]); });
  text = text.concat(['', 'Every person and course is in the attached file. The report: ' + PAGE_URL]);

  // (a name that starts like a formula is kept as text, as in the page's own CSV)
  var cell = function (v) { var s = String(v == null ? '' : v); return '"' + (/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""') + '"'; };
  var csv = [['Staff member', 'Group', 'Course', 'Status', 'Finished', 'Out of', 'Unit', 'Average score %', 'Completed on', 'Last active', 'Given access', 'Note']]
    .concat(rows.map(function (r) { return [r.name, r.batch, label[r.course] || r.course, STATUS[r.status] || r.status, r.done, r.total, r.unit, r.average, day(r.completedAt), day(r.lastActive), day(r.assignedAt), toPass(r)]; }))
    .map(function (x) { return x.map(cell).join(','); }).join('\r\n');
  return { subject: 'Staff CLE report: ' + fresh.length + ' completed this week' + (report.notes.length ? ' (part missing)' : ''), html: html, text: text.join('\n'), csv: csv, file: 'staff-cle-completion-' + day(now.toISOString()) + '.csv' };
}
