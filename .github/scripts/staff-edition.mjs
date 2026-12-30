// 🧑‍💼 Staff editions (COURSE-PROGRAMS.md "Staff editions"): hidden from trainees, granted by an admin (or, for STAFF FOUNDATIONAL, an
// account an admin ticked Staff: users.is_staff, set only through api/update-user.js), results to the staff course.
// Run: node --no-warnings .github/scripts/staff-edition.mjs   (from the repository root)
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const failures = [], ck = (ok, m) => { if (!ok) failures.push(m); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'staff-')); fs.cpSync('functions', path.join(tmp, 'functions'), { recursive: true }); fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
const load = (f) => import(pathToFileURL(path.join(tmp, 'functions', f)).href);
const [topics, launch, sims, calls, drafts, u, upd, usersApi] = await Promise.all(['api/topics.js', 'api/launch.js', 'api/sim-results.js', 'api/call-results.js', 'api/drafting-drafts.js', '_utils.js', 'api/update-user.js', 'api/users.js'].map(load));
const KEY = 'STAFF FOUNDATIONAL';
const sql = new DatabaseSync(':memory:');
sql.exec(`CREATE TABLE users (id INTEGER, username TEXT, first_name TEXT, mi TEXT, last_name TEXT, suffix TEXT, email TEXT, status TEXT, user_type TEXT, batch_id TEXT, training_start_date TEXT, created_at TEXT, password TEXT);
CREATE TABLE heartbeats (username TEXT PRIMARY KEY, full_name TEXT, batch_id TEXT, user_type TEXT, current_case TEXT, last_seen TEXT);
CREATE TABLE site_state (id INTEGER PRIMARY KEY, locked INTEGER, locked_by_batch TEXT, paused INTEGER, updated_at TEXT);
CREATE TABLE activity_log (id INTEGER PRIMARY KEY AUTOINCREMENT, actor_username TEXT, actor_batch TEXT, action TEXT, details TEXT, timestamp TEXT DEFAULT (datetime('now')));
CREATE TABLE topics (key TEXT PRIMARY KEY, name TEXT NOT NULL, sort_order INTEGER);
CREATE TABLE trainee_topic_access (trainee_username TEXT, topic_key TEXT REFERENCES topics(key), status TEXT, requested_at TEXT, decided_at TEXT, decided_by TEXT, PRIMARY KEY (trainee_username, topic_key));
INSERT INTO topics VALUES ('STANDARD TRAINING','Legal VA Foundational Track',1); INSERT INTO site_state VALUES (1,0,NULL,0,NULL);
INSERT INTO users VALUES (1,'stella','Stella',NULL,'Staff',NULL,'s@x','Approved','Trainee','B100126',NULL,NULL,NULL),(2,'tina','Tina',NULL,'Trainee',NULL,'t@x','Approved','Trainee','B100126',NULL,NULL,NULL),(3,'boss','Boss',NULL,'Ana',NULL,'b@x','Approved','Admin','B1',NULL,NULL,NULL),(4,'sam','Sam',NULL,'Staffer',NULL,'m@x','Approved','Trainee','B100126',NULL,NULL,NULL);
INSERT INTO heartbeats SELECT username, first_name, batch_id, user_type, NULL, datetime('now') FROM users; PRAGMA foreign_keys = ON;`);
const prepare = (q) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, run: async () => sql.prepare(q).run(...a), first: async () => sql.prepare(q).get(...a) || null, all: async () => ({ results: sql.prepare(q).all(...a) }) }; return o; };
const kv = new Map(), KV = { get: async (k, t) => { const v = kv.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; }, put: async (k, v) => { kv.set(k, v); }, delete: async (k) => { kv.delete(k); }, list: async ({ prefix = '' } = {}) => ({ keys: [...kv.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }) };
const env = { DB: { prepare }, TRAINING_DB: { prepare }, COURSE_KV: KV, SESSION_SECRET: 'x', PORTAL_SSO_SECRET: 'sso', AI_GATEWAY_SECRET: 'gw' };
const cookie = {}; for (const [n, t] of [['stella', 'Trainee'], ['tina', 'Trainee'], ['boss', 'Admin'], ['sam', 'Trainee']]) cookie[n] = 'lsh_session=' + await u.createSessionToken({ username: n, userType: t, fullName: n, batchId: 'B100126' }, env.SESSION_SECRET);
const req = (url, who, body, h = {}) => new Request('https://x' + url, { method: body ? 'POST' : 'GET', headers: Object.assign({ 'Content-Type': 'application/json' }, who ? { cookie: cookie[who] } : {}, h), body: body ? JSON.stringify(body) : undefined });
const list = async (who) => (await (await topics.onRequestGet({ request: req('/api/topics', who), env, waitUntil: () => {} })).json()).topics.map(t => t.key);
const act = async (who, b) => (await topics.onRequestPost({ request: req('/api/topics', who, Object.assign({ topicKey: KEY }, b)), env })).status;
const open = async (who) => { const r = await launch.onRequestGet({ request: req('/api/launch?program=' + encodeURIComponent(KEY), who), env }); return { status: r.status, at: r.headers.get('Location') || '' }; };

ck((await list('boss')).includes(KEY), 'an admin is not sent the staff edition');
ck((await list('boss')).filter(k => k === KEY).length === 1 && sql.prepare('SELECT count(*) n FROM topics WHERE key = ?').get(KEY).n === 1, 'the topic is not in the table exactly once');
ck(!(await list('tina')).includes(KEY) && !(await list(null)).includes(KEY), 'a trainee or a visitor is sent the staff edition');
ck(await act('tina', { action: 'REQUEST_ACCESS' }) === 403, 'a trainee can request the staff edition');
ck((await open('tina')).status === 403, 'a trainee can open the staff edition');
ck(await act('boss', { action: 'GRANT', traineeUsername: 'stella' }) === 200, 'an admin cannot grant the staff edition');
ck((await list('stella')).includes(KEY), 'granted staff do not see it');
const o = await open('stella'); const tk = o.at && JSON.parse(Buffer.from(new URL(o.at).searchParams.get('ticket').split('.')[0], 'base64url').toString());
ck(o.status === 302 && o.at.startsWith('https://staffcle.legalsupporthelp.workers.dev/') && tk.p === KEY, `granted staff cannot open it: ${o.status}`);

// 🧑‍💼 the Staff checkbox (users.is_staff): only an admin ticks it (api/update-user.js); a ticked account sees and opens STAFF
// FOUNDATIONAL without a grant, and no other staff edition; an unticked trainee still doesn't, a granted one still does
const edit = async (who, body) => (await upd.onRequestPost({ request: req('/api/update-user', who, body), env })).status;
const staffCol = (n = 'sam') => { try { return sql.prepare('SELECT is_staff FROM users WHERE username = ?').get(n)?.is_staff; } catch (e) { return undefined; } };
ck(!(await list('sam')).includes(KEY) && (await open('sam')).status === 403, 'an unticked trainee sees or opens the staff edition before an admin ticks Staff');
ck(await edit('sam', { userId: 4, isStaff: true }) !== 200 && Number(staffCol() || 0) !== 1, 'a trainee can tick Staff on their own account');
ck(await edit('tina', { userId: 4, isStaff: true }) !== 200 && Number(staffCol() || 0) !== 1, 'a trainee can tick Staff on someone else');
ck(await edit('boss', { userId: 4, isStaff: true }) === 200 && Number(staffCol()) === 1, 'an admin cannot tick Staff (users.is_staff not saved)');
ck(Number(staffCol('tina') || 0) === 0, 'ticking one account ticked another');
// (an admin account can't be ticked Staff, as Edit shows it: the server says so plainly and saves nothing; unticking is always fine)
{ const r = await upd.onRequestPost({ request: req('/api/update-user', 'boss', { userId: 3, isStaff: true }), env }); const d = await r.json();
  ck(r.status === 400 && /admin account can't be ticked Staff/.test(d.error || '') && Number(staffCol('boss') || 0) === 0, `an admin account can be ticked Staff: ${r.status} ${JSON.stringify(d)}`);
  ck(await edit('boss', { userId: 3, isStaff: false }) === 200, 'unticking Staff on an admin account (nothing to change) is refused'); }
const ul = await (await usersApi.onRequestGet({ request: req('/api/users', 'boss'), env, waitUntil: () => {} })).json();
ck(Array.isArray(ul) && ul.find(x => x.username === 'sam')?.isStaff === true && ul.find(x => x.username === 'tina')?.isStaff === false, 'the admin account list does not say who is Staff');
ck((await (await usersApi.onRequestGet({ request: req('/api/users', 'sam'), env, waitUntil: () => {} }))).status !== 200, 'a trainee can read the account list');
ck((await list('sam')).includes(KEY), 'a Staff-ticked account is not sent STAFF FOUNDATIONAL');
const so = await open('sam'); const stk = so.at && JSON.parse(Buffer.from(new URL(so.at).searchParams.get('ticket').split('.')[0], 'base64url').toString());
ck(so.status === 302 && so.at.startsWith('https://staffcle.legalsupporthelp.workers.dev/') && stk.p === KEY, `a Staff-ticked account cannot open STAFF FOUNDATIONAL without a grant: ${so.status}`);
ck(!sql.prepare('SELECT 1 FROM trainee_topic_access WHERE trainee_username = ?').get('sam'), 'ticking Staff wrote a grant instead of using the marker');
ck(!(await list('tina')).includes(KEY) && (await open('tina')).status === 403, 'an unticked trainee sees or opens the staff edition once someone else is Staff');
ck((await list('stella')).includes(KEY) && (await open('stella')).status === 302, 'a granted (unticked) account lost the staff edition');
ck(await edit('boss', { userId: 4, isStaff: false }) === 200 && !(await list('sam')).includes(KEY) && (await open('sam')).status === 403, 'unticking Staff leaves the staff edition open');
ck(await edit('boss', { userId: 4, isStaff: true }) === 200, 'an admin cannot tick Staff again');

kv.set('ftstaff:trainee:stella-staff--b100126', '{}'); kv.set('ft:trainee:tina-trainee--b100126', '{}');
const sim = async (who, program) => (await (await sims.onRequestPost({ request: req('/api/sim-results', who, { simulator: 'Google Calendar', score: 80, who: { program } }), env })).json()).course;
ck(await sim('stella', 'FTSTAFF') === 'ftstaff:simresults:stella-staff--b100126' && await sim('stella', 'FT') === 'ftstaff:simresults:stella-staff--b100126', 'staff simulator results do not reach the staff course');
ck(await sim('tina', 'FT') === 'ft:simresults:tina-trainee--b100126', 'a trainee\'s result left the trainee course');
const call = async (first, last, program) => (await (await calls.onRequestPost({ request: req('/api/call-results', null, { first, last, batch: 'B100126', via: 'ringchannel', call: { id: 'c1', program, line: 'Reception Mock Calls', lesson: 4, title: 't', score: 90 } }, { 'X-Gateway-Key': 'gw' }), env })).json()).course?.key;
ck(await call('Stella', 'Staff', 'FT') === 'ftstaff:callsim:stella-staff--b100126', 'a staff call does not reach the staff course');
ck(await call('Tina', 'Trainee', 'FT') === 'ft:callsim:tina-trainee--b100126', 'a trainee\'s call left the trainee course');
ck(new URLSearchParams(launch.callsQuery(new URLSearchParams('program=FTSTAFF&line=Reception'))).get('program') === 'FT', 'Ring Channel is sent a program it does not know');
for (const [p, pre, st] of [['CM', 'cm:', 'cmstaff:'], ['PD', 'pd:', 'pdstaff:'], ['EA', '', 'eapastaff:']]) {
    kv.set(`${st}trainee:stella-staff--b100126`, '{}');
    ck(await sim('stella', p) === `${st}simresults:stella-staff--b100126` && await sim('tina', p) === `${pre}simresults:tina-trainee--b100126`, `${p}: a simulator result went to the wrong course`);
}
ck(await call('Stella', 'Staff', 'CM') === 'cmstaff:callsim:stella-staff--b100126' && await call('Tina', 'Trainee', 'CM') === 'cm:callsim:tina-trainee--b100126', 'a CM call went to the wrong course');
kv.set('ftstaff:lorassign:stella-staff--b100126', '{"case":2}'); kv.set('ft:lorassign:tina-trainee--b100126', '{"case":3}');
ck((await drafts.assignedCase(env, 'stella')).case === 2 && (await drafts.assignedCase(env, 'tina')).case === 3, 'the LOR case is read from the wrong course');
// every other staff edition is the course's own site, opened by a ticket for STAFF <topic>: the same rules, its own records
const TRACK = { 'STAFF WEBSITE MANAGEMENT': 'websitetrack', 'STAFF SOCIAL MEDIA MANAGEMENT': 'socialtrack', 'STAFF AI PROFICIENCY TRAINING': 'aitrack', 'STAFF CLIENT INTERVIEW PREP': 'clienttrack' };
const others = Object.keys(launch.SSO_PROGRAMS).filter(k => k.startsWith('STAFF ') && k !== KEY);
ck(others.length >= 17, 'staff editions are missing from launch.js');
for (const key of others) {
    const go = async (who) => { const r = await launch.onRequestGet({ request: req('/api/launch?program=' + encodeURIComponent(key), who), env }); return { status: r.status, at: r.headers.get('Location') || '' }; };
    // (the four free tracks have no trainee program: their trainees open them as a tool)
    ck(launch.SSO_PROGRAMS[key] === (launch.SSO_PROGRAMS[key.slice(6)] || launch.SSO_TOOLS[TRACK[key]]), `${key}: not the course's own address`);
    ck((await list('boss')).includes(key), `${key}: an admin is not sent it`);
    ck(!(await list('tina')).includes(key) && !(await list('stella')).includes(key), `${key}: someone not granted it is sent it`);
    ck(!(await list('sam')).includes(key) && (await go('sam')).status === 403, `${key}: ticking Staff opens it without a grant (only STAFF FOUNDATIONAL is open to Staff)`);
    ck(await act('stella', { action: 'REQUEST_ACCESS', topicKey: key }) === 403 && (await go('stella')).status === 403, `${key}: opens or can be requested without a grant`);
    ck(await act('boss', { action: 'GRANT', traineeUsername: 'stella', topicKey: key }) === 200, `${key}: an admin cannot grant it`);
    const g = await go('stella'), t = g.at && JSON.parse(Buffer.from(new URL(g.at).searchParams.get('ticket').split('.')[0], 'base64url').toString());
    ck(g.status === 302 && g.at.startsWith(launch.SSO_PROGRAMS[key]) && t.p === key, `${key}: granted staff cannot open it: ${g.status}`);
}
// the Staff CLE Index (programs.html?index=staff) has a card for each, and the LSH Academy Index one card that opens it
const page = fs.readFileSync('programs.html', 'utf8'), groups = page.slice(page.indexOf('const STAFF_GROUPS'), page.indexOf('];', page.indexOf('const STAFF_GROUPS')));
for (const key of [KEY, ...others]) ck(groups.includes(`'${key}'`), `${key}: no card on the Staff CLE Index`);
ck(page.includes("'STAFF CLE'] }") && page.includes('href="/programs.html?index=staff"'), 'the LSH Academy Index has no Staff CLE card');
if (failures.length) { console.error('Staff edition FAILED:\n - ' + failures.join('\n - ')); process.exit(1); }
console.log('Staff edition: hidden from trainees, granted by an admin (Staff Foundational open to accounts an admin ticked Staff), opened with its own ticket; staff results go to the staff course and trainees\' stay in theirs.');
