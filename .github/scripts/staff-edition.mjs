// 🧑‍💼 Staff editions (COURSE-PROGRAMS.md "Staff editions"): hidden from trainees, granted by an admin, results to the staff course.
// Run: node --no-warnings .github/scripts/staff-edition.mjs   (from the repository root)
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const failures = [], ck = (ok, m) => { if (!ok) failures.push(m); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'staff-')); fs.cpSync('functions', path.join(tmp, 'functions'), { recursive: true }); fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
const load = (f) => import(pathToFileURL(path.join(tmp, 'functions', f)).href);
const [topics, launch, sims, calls, drafts, u] = await Promise.all(['api/topics.js', 'api/launch.js', 'api/sim-results.js', 'api/call-results.js', 'api/drafting-drafts.js', '_utils.js'].map(load));
const KEY = 'STAFF FOUNDATIONAL';
const sql = new DatabaseSync(':memory:');
sql.exec(`CREATE TABLE users (id INTEGER, username TEXT, first_name TEXT, mi TEXT, last_name TEXT, suffix TEXT, email TEXT, status TEXT, user_type TEXT, batch_id TEXT, training_start_date TEXT, created_at TEXT, password TEXT);
CREATE TABLE heartbeats (username TEXT PRIMARY KEY, full_name TEXT, batch_id TEXT, user_type TEXT, current_case TEXT, last_seen TEXT);
CREATE TABLE site_state (id INTEGER PRIMARY KEY, locked INTEGER, locked_by_batch TEXT, paused INTEGER, updated_at TEXT);
CREATE TABLE activity_log (id INTEGER PRIMARY KEY AUTOINCREMENT, actor_username TEXT, actor_batch TEXT, action TEXT, details TEXT, timestamp TEXT DEFAULT (datetime('now')));
CREATE TABLE topics (key TEXT PRIMARY KEY, name TEXT NOT NULL, sort_order INTEGER);
CREATE TABLE trainee_topic_access (trainee_username TEXT, topic_key TEXT REFERENCES topics(key), status TEXT, requested_at TEXT, decided_at TEXT, decided_by TEXT, PRIMARY KEY (trainee_username, topic_key));
INSERT INTO topics VALUES ('STANDARD TRAINING','Legal VA Foundational Track',1); INSERT INTO site_state VALUES (1,0,NULL,0,NULL);
INSERT INTO users VALUES (1,'stella','Stella',NULL,'Staff',NULL,'s@x','Approved','Trainee','B100126',NULL,NULL,NULL),(2,'tina','Tina',NULL,'Trainee',NULL,'t@x','Approved','Trainee','B100126',NULL,NULL,NULL),(3,'boss','Boss',NULL,'Ana',NULL,'b@x','Approved','Admin','B1',NULL,NULL,NULL);
INSERT INTO heartbeats SELECT username, first_name, batch_id, user_type, NULL, datetime('now') FROM users; PRAGMA foreign_keys = ON;`);
const prepare = (q) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, run: async () => sql.prepare(q).run(...a), first: async () => sql.prepare(q).get(...a) || null, all: async () => ({ results: sql.prepare(q).all(...a) }) }; return o; };
const kv = new Map(), KV = { get: async (k, t) => { const v = kv.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; }, put: async (k, v) => { kv.set(k, v); }, delete: async (k) => { kv.delete(k); }, list: async ({ prefix = '' } = {}) => ({ keys: [...kv.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }) };
const env = { DB: { prepare }, TRAINING_DB: { prepare }, COURSE_KV: KV, SESSION_SECRET: 'x', PORTAL_SSO_SECRET: 'sso', AI_GATEWAY_SECRET: 'gw' };
const cookie = {}; for (const [n, t] of [['stella', 'Trainee'], ['tina', 'Trainee'], ['boss', 'Admin']]) cookie[n] = 'lsh_session=' + await u.createSessionToken({ username: n, userType: t, fullName: n, batchId: 'B100126' }, env.SESSION_SECRET);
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
ck(o.status === 302 && o.at.startsWith('https://foundational-staff.legalsupporthelp.workers.dev/') && tk.p === KEY, `granted staff cannot open it: ${o.status}`);

kv.set('ftstaff:trainee:stella-staff--b100126', '{}'); kv.set('ft:trainee:tina-trainee--b100126', '{}');
const sim = async (who, program) => (await (await sims.onRequestPost({ request: req('/api/sim-results', who, { simulator: 'Google Calendar', score: 80, who: { program } }), env })).json()).course;
ck(await sim('stella', 'FTSTAFF') === 'ftstaff:simresults:stella-staff--b100126' && await sim('stella', 'FT') === 'ftstaff:simresults:stella-staff--b100126', 'staff simulator results do not reach the staff course');
ck(await sim('tina', 'FT') === 'ft:simresults:tina-trainee--b100126', 'a trainee\'s result left the trainee course');
const call = async (first, last, program) => (await (await calls.onRequestPost({ request: req('/api/call-results', null, { first, last, batch: 'B100126', via: 'ringchannel', call: { id: 'c1', program, line: 'Reception Mock Calls', lesson: 4, title: 't', score: 90 } }, { 'X-Gateway-Key': 'gw' }), env })).json()).course?.key;
ck(await call('Stella', 'Staff', 'FT') === 'ftstaff:callsim:stella-staff--b100126', 'a staff call does not reach the staff course');
ck(await call('Tina', 'Trainee', 'FT') === 'ft:callsim:tina-trainee--b100126', 'a trainee\'s call left the trainee course');
ck(new URLSearchParams(launch.callsQuery(new URLSearchParams('program=FTSTAFF&line=Reception'))).get('program') === 'FT', 'Ring Channel is sent a program it does not know');
kv.set('ftstaff:lorassign:stella-staff--b100126', '{"case":2}'); kv.set('ft:lorassign:tina-trainee--b100126', '{"case":3}');
ck((await drafts.assignedCase(env, 'stella')).case === 2 && (await drafts.assignedCase(env, 'tina')).case === 3, 'the LOR case is read from the wrong course');
if (failures.length) { console.error('Staff edition FAILED:\n - ' + failures.join('\n - ')); process.exit(1); }
console.log('Staff edition: hidden from trainees, granted by an admin, opened with its own ticket; staff results go to the staff course and trainees\' stay in theirs.');
