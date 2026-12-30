// ✉ The Staff CLE report's Monday email (staff-report-email.gs), run against stand-ins for Google's services: the key is made once and
// never written in the file; it goes to the account that runs it and nobody else; a part that can't be read sends a notice, never
// half a report; names are escaped in the email and can't run as a formula in the attached file.
// Run: node .github/scripts/staff-report-email.mjs   (from the repository root)
import fs from 'node:fs'; import vm from 'node:vm';
const failures = [], ck = (ok, m) => { if (!ok) failures.push(m); }, src = fs.readFileSync('staff-report-email.gs', 'utf8');
ck(!/[\w.+-]+@[\w-]+\.\w/.test(src), 'an email address is written in the script (this repository is public)');
const props = {}, sent = [], log = [], asked = []; let triggers = [], key = null, broken = '', uuid = 0;
const courses = ['ftstaff', 'lvstaff', 'cmstaff', 'ilstaff'].map(id => ({ id, label: 'Course ' + id, days: 5, unit: id === 'ftstaff' ? 'lessons' : 'days', tracked: true }));
const R = (course, name, status, o = {}) => ({ course, name, batch: 'S1', username: name, account: 'active', status, done: 5, total: 5, unit: course === 'ftstaff' ? 'lessons' : 'days', average: null, checksOpen: [], completedAt: null, lastActive: null, assignedAt: null, ...o });
const ago = (d) => new Date(Date.now() - d * 864e5).toISOString();
let rows = [R('ftstaff', 'Ana Cruz', 'completed', { average: 91, completedAt: ago(2) }), R('lvstaff', 'Ana Cruz', 'completed', { completedAt: ago(20) }), R('ftstaff', 'Ben Diaz', 'check-not-passed', { checksOpen: [3, 5] }),
    R('cmstaff', '=cmd|<img src=x>', 'check-not-passed', { checksOpen: [2] }), R('ilstaff', 'Cy "C" Eno', 'not-started', { assignedAt: '2026-12-01 02:00:00' })], notes = [];
const ctx = vm.createContext({ Intl, Date, JSON, Math, isNaN, Logger: { log: (x) => log.push(x) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
    Utilities: { getUuid: () => `0000000${++uuid}-1111-4222-8333-444444444444`, newBlob: (data, type, name) => ({ data, type, name }) },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'runner' }) }, MailApp: { sendEmail: (m) => sent.push(m) },
    ScriptApp: { WeekDay: { MONDAY: 'MON' }, getProjectTriggers: () => triggers.slice(), deleteTrigger: (t) => { triggers = triggers.filter(x => x !== t); },
        newTrigger: (fn) => { const t = { fn, getHandlerFunction: () => fn }, b = { timeBased: () => b, onWeekDay: (d) => { t.day = d; return b; }, atHour: (h) => { t.hour = h; return b; }, inTimezone: (z) => { t.zone = z; return b; }, create: () => { triggers.push(t); return t; } }; return b; } },
    UrlFetchApp: { fetch: (url, o) => { const q = new URL(url).searchParams.get('courses'), say = (c, b) => ({ getResponseCode: () => c, getContentText: () => typeof b === 'string' ? b : JSON.stringify(b) });
        asked.push(q); if (!key) return say(404, { success: false, error: 'not set up' }); if (o.headers.Authorization !== 'Bearer ' + key) return say(401, { success: false, error: 'Wrong key' });
        if (!q) return say(200, { success: true, courses }); if (broken && q.includes(broken)) return say(502, '<html>bad gateway'); return say(200, { success: true, rows: rows.filter(r => q.split(',').includes(r.course)), notes }); } } });
vm.runInContext(src, ctx);
const run = (fn) => { try { vm.runInContext(fn + '()', ctx); return ''; } catch (e) { return e.message; } };

run('start'); ck(props.REPORT_KEY && props.REPORT_KEY.length === 64 && log.join().includes(props.REPORT_KEY) && !sent.length && !triggers.length, 'the first run should only make and show the key');
const made = props.REPORT_KEY; const early = run('start'); ck(/not set up/.test(early) && early.includes(made) && props.REPORT_KEY === made && !sent.length && !triggers.length, `run again before Cloudflare has the key: ${early}`);
key = made; ck(run('start') === '' && sent.length === 1 && triggers.length === 1 && triggers[0].day === 'MON' && triggers[0].zone === 'America/New_York', 'once the key is in place: one report, one Monday schedule');
run('start'); ck(triggers.length === 1, 'running start twice doubles the Monday email');
const m = sent[0]; ck(m.to === 'runner' && !m.cc && !m.bcc, `sent to someone else: ${m.to}`);
ck(m.subject === 'Staff CLE report: 1 completed this week', `subject: ${m.subject}`);
ck(m.htmlBody.includes('Ana Cruz') && !m.htmlBody.includes('Course lvstaff') && /Lesson 3, Lesson 5/.test(m.htmlBody) && /Day 2/.test(m.htmlBody) && /Lesson 3, Lesson 5/.test(m.body), 'this week’s completions, or the checks still to pass, are wrong');
ck(!/<img/.test(m.htmlBody) && /&lt;img/.test(m.htmlBody), 'a name is not escaped');
const csv = m.attachments[0].data; ck(csv.split('\r\n').length === 6 && csv.includes(`"'=cmd|`) && csv.includes('"Cy ""C"" Eno"') && csv.includes('"2026-11-30"') && /\.csv$/.test(m.attachments[0].name), 'the attached file is missing a row, a day is not Eastern, or a name can run as a formula');
ck(asked.filter(Boolean).every(q => q.split(',').length <= 3), 'asks for more courses at once than the portal can read');
sent.length = 0; broken = 'ilstaff'; run('emailReport'); ck(sent.length === 1 && /could not be made/.test(sent[0].subject) && !sent[0].attachments && /502/.test(sent[0].body) && sent[0].to === 'runner', 'a part that fails should send a notice, not half a report'); broken = '';
sent.length = 0; notes = ['Part of it is missing: X.']; rows = []; run('emailReport'); ck(/part missing/.test(sent[0].subject) && /Part of it is missing/.test(sent[0].htmlBody) && /Nobody finished/.test(sent[0].body), 'the portal’s own warning is not passed on, or an empty week breaks it');
rows = Array.from({ length: 60 }, (_, i) => R('ftstaff', 'P ' + i, 'check-not-passed', { checksOpen: [1] })); sent.length = 0; run('emailReport'); ck(/and 20 more/.test(sent[0].body) && sent[0].attachments[0].data.split('\r\n').length === 61, 'a long list is cut without saying so');
run('stop'); ck(!triggers.length, 'stop leaves the schedule on');
if (process.env.OUT) fs.writeFileSync(process.env.OUT, m.htmlBody);
if (failures.length) { console.error('Staff report email FAILED:\n - ' + failures.join('\n - ')); process.exit(1); }
console.log('Staff report email: one key, one recipient, one Monday schedule; never half a report; names are safe.');
