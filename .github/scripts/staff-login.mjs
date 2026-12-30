// 👁 The LSH Staff sign-in (staff-login.html, functions/api/login.js portalMode 'Staff') and its read-only partial admin view
// (requireSession's allowStaffRead in functions/_utils.js; staff-view.js on the pages).
// Checks: an account an admin ticked Staff (users.is_staff) signs in through it and its session carries staffView; a plain trainee
// is refused with the plain message, an admin is sent to the Admin sign-in; the same Staff account on the Trainee sign-in gets the
// plain trainee session. The staff session reads the watching panels (program-progress, attendance, heartbeat and activity-logs
// GETs; core.html, progress.html, attendance.html) and every admin write and every other admin read answers 403 (no account list,
// no server logs, no referrals, no settings); unticking Staff ends it at once; a write is never opened by the flag (GET only);
// an admin still does everything; a trainee (a Staff account signed in as a trainee too) still reads no admin endpoint; the staff view
// is signed out after 8 hours without activity (the admins' rule; a beat, /api/me or opening a page doesn't bring it back, an open tab's
// beat keeps it going), and a refused staff page goes to the Staff sign-in saying why (why=idle / why=notstaff).
// Run: node --no-warnings .github/scripts/staff-login.mjs   (from the repository root)
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const failures = [], ck = (ok, m) => { if (!ok) failures.push(m); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'staff-login-')); fs.cpSync('functions', path.join(tmp, 'functions'), { recursive: true }); fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
const load = (f) => import(pathToFileURL(path.join(tmp, 'functions', f)).href);
const u = await load('_utils.js');
const api = {};
for (const n of ['login', 'me', 'program-progress', 'attendance', 'heartbeat', 'activity-logs', 'update-user', 'update-status', 'update-access', 'create-user', 'revoke-user',
    'users', 'pending-registrations', 'server-logs', 'site-state', 'announcement', 'alert', 'pings', 'referrals', 'activities', 'lectures', 'gcal-schedule',
    'revoked-sweep', 'ai-usage', 'call-results', 'admin-password-check', 'topics', 'submissions', 'sso-check', 'activities-archive', 'ai-review']) api[n] = await load(`api/${n}.js`);
const mw = await load('_middleware.js'), accessControl = await load('access-control.js');

const sql = new DatabaseSync(':memory:');
const pw = await u.hashPassword('Correct-horse-1');
sql.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, first_name TEXT, mi TEXT, last_name TEXT, suffix TEXT, email TEXT, status TEXT, user_type TEXT, batch_id TEXT, training_start_date TEXT, created_at TEXT, password TEXT, is_staff INTEGER DEFAULT 0);
CREATE TABLE heartbeats (username TEXT PRIMARY KEY, full_name TEXT, batch_id TEXT, user_type TEXT, current_case TEXT, last_seen TEXT);
CREATE TABLE site_state (id INTEGER PRIMARY KEY, locked INTEGER, locked_by_batch TEXT, paused INTEGER, updated_at TEXT);
CREATE TABLE activity_log (id INTEGER PRIMARY KEY AUTOINCREMENT, actor_username TEXT, actor_batch TEXT, action TEXT, details TEXT, timestamp TEXT DEFAULT (datetime('now')));
CREATE TABLE topics (key TEXT PRIMARY KEY, name TEXT NOT NULL, sort_order INTEGER);
CREATE TABLE trainee_topic_access (trainee_username TEXT, topic_key TEXT, status TEXT, requested_at TEXT, decided_at TEXT, decided_by TEXT, PRIMARY KEY (trainee_username, topic_key));
INSERT INTO topics VALUES ('STANDARD TRAINING','Legal VA Foundational Track',1); INSERT INTO site_state VALUES (1,0,NULL,0,NULL);`);
const addUser = sql.prepare(`INSERT INTO users (id, username, first_name, last_name, email, status, user_type, batch_id, password, is_staff) VALUES (?,?,?,?,?,?,?,?,?,?)`);
addUser.run(1, 'stella', 'Stella', 'Staff', 's@x', 'Approved', 'Trainee', 'B100126', pw, 1);
addUser.run(2, 'tina', 'Tina', 'Trainee', 't@x', 'Approved', 'Trainee', 'B100126', pw, 0);
addUser.run(3, 'boss', 'Boss', 'Ana', 'b@x', 'Approved', 'Admin', null, pw, 0);
addUser.run(4, 'paula', 'Paula', 'Pending', 'p@x', 'Pending', 'Trainee', null, pw, 1);
const prepare = (q) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, run: async () => sql.prepare(q).run(...a), first: async () => sql.prepare(q).get(...a) || null, all: async () => ({ results: sql.prepare(q).all(...a) }) }; return o; };
const kv = new Map(), KV = { get: async (k, t) => { const v = kv.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; }, put: async (k, v) => { kv.set(k, v); }, delete: async (k) => { kv.delete(k); }, list: async ({ prefix = '' } = {}) => ({ keys: [...kv.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }) };
kv.set('ft:trainee:tina-trainee--b100126', JSON.stringify({ id: 'tina-trainee--b100126', name: 'Tina Trainee', batch: 'B100126', approved: true }));
const env = { DB: { prepare }, TRAINING_DB: { prepare }, COURSE_KV: KV, SESSION_SECRET: 'x', PORTAL_SSO_SECRET: 'sso', MASTER_ADMIN_PASSWORD: 'master-pass-1' };
const ORIGIN = { Origin: 'https://cm-training-activity.pages.dev' };

// ---------- the sign-in ----------
const login = async (username, portalMode, password = 'Correct-horse-1') => {
    const r = await api.login.onRequestPost({ request: new Request('https://x/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json', ...ORIGIN }, body: JSON.stringify({ username, password, portalMode }) }), env });
    const body = await r.json().catch(() => ({})); const set = r.headers.get('Set-Cookie') || '';
    const tok = (/lsh_session=([^;]+)/.exec(set) || [])[1] || '';
    return { status: r.status, body, cookie: tok ? 'lsh_session=' + tok : '', session: tok ? await u.verifySessionToken(tok, env.SESSION_SECRET) : null };
};
const staff = await login('stella', 'Staff');
ck(staff.status === 200 && staff.body.success === true && staff.session && staff.session.staffView === true && staff.body.user.staffView === true && staff.session.userType === 'Trainee',
    `an account ticked Staff cannot sign in through the Staff sign-in (or its session has no staffView): ${staff.status} ${JSON.stringify(staff.body).slice(0, 160)}`);
ck(!('password' in (staff.body.user || {})), 'the Staff sign-in sends the password hash back');
const plain = await login('tina', 'Staff');
ck(plain.status === 403 && plain.body.code === 'NOT_STAFF' && plain.body.error === "This account isn't marked Staff. Ask an admin to tick Staff for you." && !plain.cookie,
    `a plain trainee is not refused on the Staff sign-in with the plain message (or is signed in): ${plain.status} ${JSON.stringify(plain.body)}`);
const adminAsStaff = await login('boss', 'Staff');
ck(adminAsStaff.status === 403 && adminAsStaff.body.code === 'WRONG_PORTAL' && !adminAsStaff.cookie, `an admin account signs in on the Staff sign-in: ${adminAsStaff.status}`);
const pending = await login('paula', 'Staff');
ck(pending.status === 403 && !pending.cookie && /pending/i.test(pending.body.error || ''), `a pending account ticked Staff signs in on the Staff sign-in: ${pending.status}`);
ck((await login('stella', 'Staff', 'wrong-password-9')).status === 401, 'a wrong password on the Staff sign-in is not refused');
const staffAsTrainee = await login('stella', 'Trainee');
ck(staffAsTrainee.status === 200 && staffAsTrainee.session && !staffAsTrainee.session.staffView && !staffAsTrainee.body.user.staffView, 'a Staff account on the Trainee sign-in does not get the plain trainee session');
const tina = await login('tina', 'Trainee'); const boss = await login('boss', 'Admin');
ck(tina.status === 200 && boss.status === 200, `the trainee or admin sign-in broke: ${tina.status} ${boss.status}`);
ck((await login('tina', 'Nobody')).status === 400, 'an unknown portal is not refused');
const meOf = async (cookie) => (await (await api.me.onRequestGet({ request: new Request('https://x/api/me', { headers: { cookie } }), env })).json()).user || {};
ck((await meOf(staff.cookie)).staffView === true && !(await meOf(staffAsTrainee.cookie)).staffView && !(await meOf(tina.cookie)).staffView, '/api/me does not say which session is the staff view');

// ---------- the reads opened to the staff view ----------
const call = async (mod, method, url, cookie, body) => {
    const fn = api[mod]['onRequest' + method[0] + method.slice(1).toLowerCase()];
    if (!fn) throw new Error(`${mod} has no ${method}`);
    const r = await fn({ request: new Request('https://x' + url, { method, headers: { 'Content-Type': 'application/json', ...ORIGIN, ...(cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : undefined }), env, waitUntil: () => {} });
    return r.status;
};
const today = new Date().toISOString().slice(0, 10);
const READS = [['program-progress', '/api/program-progress?program=ft'], ['attendance', `/api/attendance?program=ft&date=${today}`], ['attendance', '/api/attendance?program=ft&batch=b100126&history=1'],
    ['heartbeat', '/api/heartbeat'], ['activity-logs', '/api/activity-logs']];
for (const [mod, url] of READS) {
    ck(await call(mod, 'GET', url, staff.cookie) === 200, `the staff view cannot read ${url}`);
    ck(await call(mod, 'GET', url, boss.cookie) === 200, `an admin cannot read ${url}`);
    ck(await call(mod, 'GET', url, tina.cookie) === 403, `a trainee can read ${url}`);
    ck(await call(mod, 'GET', url, staffAsTrainee.cookie) === 403, `a Staff account signed in as a trainee can read ${url}`);
    ck(await call(mod, 'GET', url, null) === 401, `a signed-out visitor can read ${url}`);
}

// ---------- every admin write (and every other admin read) stays the admins' ----------
const WRITES = [
    ['program-progress', 'POST', '/api/program-progress', { action: 'ARCHIVE_BATCH', program: 'ft', batch: 'B100126' }],
    ['attendance', 'POST', '/api/attendance', { program: 'ft', batch: 'b100126', date: today, rows: {} }],
    ['update-user', 'POST', '/api/update-user', { userId: 2, isStaff: true }],
    ['update-status', 'POST', '/api/update-status', { userId: 2, status: 'Revoked' }],
    ['update-access', 'POST', '/api/update-access', { username: 'tina' }],
    ['create-user', 'POST', '/api/create-user', { username: 'newbie', userType: 'Admin' }],
    ['revoke-user', 'POST', '/api/revoke-user', { userId: 2 }],
    ['revoke-user', 'GET', '/api/revoke-user'],
    ['users', 'GET', '/api/users'],
    ['pending-registrations', 'GET', '/api/pending-registrations'],
    ['server-logs', 'GET', '/api/server-logs'],
    ['site-state', 'POST', '/api/site-state', { action: 'PAUSE' }],
    ['announcement', 'POST', '/api/announcement', { text: 'hi' }],
    ['announcement', 'DELETE', '/api/announcement'],
    ['alert', 'POST', '/api/alert', { message: 'hi' }],
    ['alert', 'DELETE', '/api/alert'],
    ['pings', 'POST', '/api/pings', { message: 'hi' }],
    ['referrals', 'GET', '/api/referrals'],
    ['referrals', 'PATCH', '/api/referrals', { id: 1, status: 'Done' }],
    ['referrals', 'DELETE', '/api/referrals?id=1'],
    ['activities', 'POST', '/api/activities', { action: 'ADD', title: 'x' }],
    ['activities', 'DELETE', '/api/activities?id=1'],
    ['lectures', 'POST', '/api/lectures', { title: 'x', url: 'https://x' }],
    ['lectures', 'DELETE', '/api/lectures?id=1'],
    ['gcal-schedule', 'PUT', '/api/gcal-schedule', { track: 'standard', schedule: {} }],
    ['gcal-schedule', 'DELETE', '/api/gcal-schedule?track=standard'],
    ['revoked-sweep', 'POST', '/api/revoked-sweep', {}],
    ['ai-usage', 'GET', '/api/ai-usage'],
    ['call-results', 'GET', '/api/call-results'],
    ['admin-password-check', 'GET', '/api/admin-password-check'],
    ['admin-password-check', 'POST', '/api/admin-password-check', { password: 'x' }],
    ['sso-check', 'GET', '/api/sso-check'],
    ['activities-archive', 'GET', '/api/activities-archive'],
    ['ai-review', 'POST', '/api/ai-review', { submissionId: 1 }],
];
for (const [mod, method, url, body] of WRITES) {
    const st = await call(mod, method, url, staff.cookie, body);
    ck(st === 403, `the staff view is not refused ${method} ${url}: ${st}`);
}
// the inline admin checks still see a trainee: granting program access and grading refuse the staff view
ck(await call('topics', 'POST', '/api/topics', staff.cookie, { action: 'GRANT', topicKey: 'STANDARD TRAINING', traineeUsername: 'tina' }) === 403, 'the staff view can grant program access');
ck(!sql.prepare(`SELECT 1 FROM trainee_topic_access WHERE trainee_username = 'tina'`).get(), 'the staff view wrote a grant');
ck(Number(sql.prepare(`SELECT is_staff FROM users WHERE username = 'tina'`).get().is_staff) === 0 && sql.prepare(`SELECT status FROM users WHERE username = 'tina'`).get().status === 'Approved', 'the staff view changed an account');
{ const r = await accessControl.onRequest({ request: new Request('https://x/access-control', { headers: { cookie: staff.cookie } }), env });
  ck(r.status === 403 || r.status === 302 || r.status === 401, `the staff view opens the Access Control page: ${r.status}`); }
// an admin still writes (one of each kind is enough: the rest are unchanged)
ck(await call('update-user', 'POST', '/api/update-user', boss.cookie, { userId: 2, isStaff: false }) === 200, 'an admin can no longer edit an account');
ck(await call('users', 'GET', '/api/users', boss.cookie) === 200, 'an admin can no longer read the account list');

// ---------- the flag never opens a write; unticking Staff ends it ----------
{
    const r = await u.requireSession(new Request('https://x/api/program-progress', { method: 'POST', headers: { cookie: staff.cookie, ...ORIGIN } }), env, { adminOnly: true, allowStaffRead: true });
    ck(!r.ok && r.response.status === 403, 'allowStaffRead lets the staff view through on a POST');
    const r2 = await u.requireSession(new Request('https://x/api/heartbeat', { headers: { cookie: staff.cookie } }), env, { adminOnly: true });
    ck(!r2.ok && r2.response.status === 403, 'an adminOnly read without allowStaffRead lets the staff view in');
}
// (a hand-made session that claims staffView for an account not ticked Staff: refused)
const forged = 'lsh_session=' + await u.createSessionToken({ username: 'tina', userType: 'Trainee', fullName: 'Tina', batchId: 'B100126', staffView: true, pw: await u.passwordStamp(env, pw) }, env.SESSION_SECRET);
ck(await call('heartbeat', 'GET', '/api/heartbeat', forged) === 403, 'a staffView session of an account not ticked Staff reads an admin endpoint');
sql.prepare(`UPDATE users SET is_staff = 0 WHERE username = 'stella'`).run();
ck(await call('program-progress', 'GET', '/api/program-progress?program=ft', staff.cookie) === 403, 'unticking Staff does not end the staff view');
ck(!(await meOf(staff.cookie)).staffView, '/api/me still says staff view after Staff was unticked');
sql.prepare(`UPDATE users SET is_staff = 1 WHERE username = 'stella'`).run();

// ---------- the pages ----------
for (const [username, userType] of [['stella', 'Trainee'], ['tina', 'Trainee'], ['boss', 'Admin']]) await u.upsertSessionHeartbeat(env.DB, { username, fullName: username, batchId: 'B1', userType });
const hit = async (pathname, cookie) => {
    let passed = false;
    const res = await mw.onRequest({ request: new Request('https://p' + pathname, { headers: cookie ? { cookie } : {} }), env, next: async () => { passed = true; return new Response('page'); } });
    return { status: res.status, loc: res.headers.get('location'), passed };
};
for (const p of ['/core.html', '/progress.html', '/attendance.html', '/core']) {
    ck((await hit(p, staff.cookie)).passed, `the staff view cannot open ${p}`);
    ck((await hit(p, boss.cookie)).passed, `an admin cannot open ${p}`);
    const t = await hit(p, tina.cookie); ck(!t.passed && t.loc === '/admin-login.html', `a trainee can open ${p}`);
    ck(!(await hit(p, staffAsTrainee.cookie)).passed, `a Staff account signed in as a trainee can open ${p}`);
}
for (const p of ['/referrals.html', '/system.html', '/attendance-sync.gs', '/simulators/drafting/trainers/x.pdf']) {
    const r = await hit(p, staff.cookie); ck(!r.passed && r.status === 302, `the staff view can open ${p}`);
}
// the Staff sign-in's front door: a staff-view session goes on to the staff view; a trainee's session still sees the page
let fd = await hit('/staff-login.html', staff.cookie); ck(!fd.passed && fd.loc === '/core.html', `a signed-in staff view is not sent from the Staff sign-in to the staff view: ${fd.loc}`);
fd = await hit('/staff-login.html', tina.cookie); ck(fd.passed, 'a trainee who wants to sign in as staff is sent away from the Staff sign-in');
fd = await hit('/staff-login.html', null); ck(fd.passed && fd.status === 200, 'a signed-out visitor does not see the Staff sign-in');
// (unticked: its staff-view cookie is no longer sent on to the staff view, which would refuse it and bounce it to the Admin sign-in)
sql.prepare(`UPDATE users SET is_staff = 0 WHERE username = 'stella'`).run();
fd = await hit('/staff-login.html', staff.cookie); ck(fd.passed, `a staff-view session whose account was unticked is sent from the Staff sign-in to a page that refuses it: ${fd.loc}`);
sql.prepare(`UPDATE users SET is_staff = 1 WHERE username = 'stella'`).run();

// ---------- the staff view keeps the admins' 8-hour idle rule; a refused staff page goes back to the Staff sign-in, saying why ----------
{
    const idle = (who, ago) => sql.prepare(`INSERT OR REPLACE INTO heartbeats (username, full_name, batch_id, user_type, last_seen) VALUES (?, ?, 'B1', 'Trainee', datetime('now', ?))`).run(who, who, `-${ago} seconds`);
    idle('stella', 7 * 3600);
    ck(await call('program-progress', 'GET', '/api/program-progress?program=ft', staff.cookie) === 200, 'the staff view is signed out after 7 hours (under the 8-hour rule)');
    idle('stella', 9 * 3600); idle('tina', 9 * 3600);
    const r = await api['program-progress'].onRequestGet({ request: new Request('https://x/api/program-progress?program=ft', { headers: { ...ORIGIN, cookie: staff.cookie } }), env });
    const d = await r.json().catch(() => ({}));
    ck(r.status === 401 && d.code === 'SESSION_EXPIRED' && d.error === u.STAFF_IDLE_MESSAGE, `the staff view still reads after 9 hours without activity: ${r.status} ${JSON.stringify(d).slice(0, 160)}`);
    ck((await (await api.me.onRequestGet({ request: new Request('https://x/api/me', { headers: { cookie: staff.cookie } }), env })).status) === 401, '/api/me brings an idle staff-view session back');
    ck((await (await api.me.onRequestGet({ request: new Request('https://x/api/me', { headers: { cookie: tina.cookie } }), env })).status) === 200, 'a plain trainee idle 9 hours is signed out (a trainee never is)');
    // a beat from a staff-view tab idle 9 hours can't bring it back (the cookie signed in more than 8 hours ago, as it would be)
    const realNow = Date.now; Date.now = () => realNow() - 9 * 3600 * 1000;
    const oldStaff = 'lsh_session=' + await u.createSessionToken({ ...staff.session, iat: undefined, exp: undefined }, env.SESSION_SECRET);
    Date.now = realNow;
    const beat = await api.heartbeat.onRequestPost({ request: new Request('https://x/api/heartbeat', { method: 'POST', headers: { 'Content-Type': 'application/json', cookie: oldStaff }, body: '{}' }), env });
    ck(beat.status === 401, `a staff-view tab's beat after 9 idle hours brings the session back: ${beat.status}`);
    // opening a page doesn't bring it back either: the staff page goes to the Staff sign-in with why=idle, which then shows its form
    let h = await hit('/progress.html', staff.cookie);
    ck(!h.passed && h.loc === '/staff-login.html?why=idle&next=%2Fprogress.html', `an idle staff view opening Trainee Monitoring is not sent to the Staff sign-in, saying why: ${h.loc}`);
    h = await hit('/staff-login.html', staff.cookie); ck(h.passed, 'the Staff sign-in sends an idle staff view on instead of showing the form');
    h = await hit('/programs.html', staff.cookie); ck(!h.passed, 'opening LSH Academy Index brings an idle staff-view session back');
    ck(await call('heartbeat', 'GET', '/api/heartbeat', staff.cookie) === 401, 'opening a page brought an idle staff-view session back');
    // in use: the beat keeps it going
    idle('stella', 7 * 3600);
    ck((await api.heartbeat.onRequestPost({ request: new Request('https://x/api/heartbeat', { method: 'POST', headers: { 'Content-Type': 'application/json', cookie: staff.cookie }, body: '{}' }), env })).status === 200
        && await call('heartbeat', 'GET', '/api/heartbeat', staff.cookie) === 200, 'a staff-view tab in use is not kept signed in by its heartbeat');
    // unticked: each staff page goes to the Staff sign-in with why=notstaff; a plain trainee still to the Admin sign-in
    sql.prepare(`UPDATE users SET is_staff = 0 WHERE username = 'stella'`).run();
    for (const p of ['/core.html', '/progress.html', '/attendance.html']) {
        h = await hit(p, staff.cookie); ck(!h.passed && h.loc === '/staff-login.html?why=notstaff&next=' + encodeURIComponent(p), `an unticked staff view opening ${p} is not sent to the Staff sign-in, saying why: ${h.loc}`);
    }
    h = await hit('/referrals.html', staff.cookie); ck(h.loc === '/admin-login.html', `a staff view opening an admin-only page is not sent to the Admin sign-in: ${h.loc}`);
    sql.prepare(`UPDATE users SET is_staff = 1 WHERE username = 'stella'`).run();
    for (const who of ['stella', 'tina']) idle(who, 60);
}

// ---------- the page side: the option is on the sign-in pages, the staff view is read-only ----------
const page = fs.readFileSync('staff-login.html', 'utf8');
ck(/currentPortalMode = 'Staff'/.test(page) && /href="\/auth\.css"/.test(page) && page.indexOf('google-gate.js') > 0 && page.indexOf('google-gate.js') < page.indexOf('/portal.js'), 'staff-login.html does not sign in as Staff with the shared card and the Google step');
for (const f of ['trainee-login.html', 'admin-login.html', 'index.html']) ck(/href="\/staff-login\.html"/.test(fs.readFileSync(f, 'utf8')), `${f} has no way to the LSH Staff sign-in`);
for (const f of ['core.html', 'progress.html', 'attendance.html']) ck(/<script src="\/staff-view\.js"><\/script>/.test(fs.readFileSync(f, 'utf8')), `${f} does not load staff-view.js`);
const sv = fs.readFileSync('staff-view.js', 'utf8');
ck(/Staff view \(read-only\)/.test(sv) && /data-mc="people"/.test(sv) && /pg-arch-btn/.test(sv) && /At\.allPresent/.test(sv), 'staff-view.js does not badge the view or hide the write controls');
ck(!/\?v=/.test(page), 'staff-login.html writes a ?v= on a script');

if (failures.length) { console.error('Staff sign-in FAILED:\n - ' + failures.join('\n - ')); process.exit(1); }
console.log('Staff sign-in: only accounts ticked Staff (the plain message for anyone else), its session reads Grades, Trainee Monitoring, Attendance, Who\'s Online and Activity Logs and nothing else; every admin write answers 403; admins unchanged; trainees still read no admin endpoint.');
