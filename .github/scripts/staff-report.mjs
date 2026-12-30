// 🎓 The Staff CLE completion report's figures (functions/api/staff-report.js): admins only; Completed = every day finished and every
// Knowledge Check passed, whichever way the course records it; people given a course who never opened it are listed; nothing is written.
// Run: node --no-warnings .github/scripts/staff-report.mjs   (from the repository root)
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const failures = [], ck = (ok, m) => { if (!ok) failures.push(m); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'staffrep-')); fs.cpSync('functions', path.join(tmp, 'functions'), { recursive: true }); fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
const load = (f) => import(pathToFileURL(path.join(tmp, 'functions', f)).href);
const [rep, mw, u, programs] = await Promise.all(['api/staff-report.js', '_middleware.js', '_utils.js', '_programs.js'].map(load));
const sql = new DatabaseSync(':memory:');
sql.exec(`CREATE TABLE users (id INTEGER, username TEXT, first_name TEXT, mi TEXT, last_name TEXT, suffix TEXT, email TEXT, status TEXT, user_type TEXT, batch_id TEXT, password TEXT, is_staff INTEGER DEFAULT 0);
CREATE TABLE heartbeats (username TEXT PRIMARY KEY, full_name TEXT, batch_id TEXT, user_type TEXT, current_case TEXT, last_seen TEXT);
CREATE TABLE site_state (id INTEGER PRIMARY KEY, locked INTEGER, locked_by_batch TEXT, paused INTEGER, updated_at TEXT); INSERT INTO site_state VALUES (1,0,NULL,0,NULL);
CREATE TABLE trainee_topic_access (trainee_username TEXT, topic_key TEXT, status TEXT, requested_at TEXT, decided_at TEXT, decided_by TEXT);
INSERT INTO users (username, first_name, last_name, status, user_type, batch_id, is_staff) VALUES ('ana','Ana','Cruz','Approved','Trainee','S1',0),('ben','Ben','Diaz','Approved','Trainee','S1',1),('cy','Cy','Eno','Approved','Trainee','S1',0),
 ('gone','Gail','Old','Suspended','Trainee','S1',0),('boss','Boss','Ana','Approved','Admin','S1',0),('d1','Dee','Twin','Approved','Trainee','S1',0),('d2','Dee','Twin','Approved','Trainee','S2',0);
INSERT INTO trainee_topic_access VALUES ('ana','STAFF LIEN VERIFICATION','Approved',NULL,'2026-12-01 08:00:00','boss'),('ben','STAFF LIEN VERIFICATION','Approved',NULL,'2026-12-02 08:00:00','boss'),
 ('cy','STAFF LIEN VERIFICATION','Suspended',NULL,NULL,'boss'),('gone','STAFF LIEN VERIFICATION','Approved',NULL,NULL,'boss'),('ana','STAFF IMMIGRATION LAW','Approved',NULL,NULL,'boss'),('ana','LIEN VERIFICATION','Approved',NULL,NULL,'boss');
INSERT INTO heartbeats SELECT username, first_name, batch_id, user_type, NULL, datetime('now') FROM users;`);
const prepare = (q) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, run: async () => sql.prepare(q).run(...a), first: async () => sql.prepare(q).get(...a) || null, all: async () => ({ results: sql.prepare(q).all(...a) }) }; return o; };
const kv = new Map(); let writes = 0, ops = 0;
const KV = { get: async (k, t) => { ops++; const v = kv.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; }, put: async () => { writes++; }, delete: async () => { writes++; },
    list: async ({ prefix = '' }) => { ops++; return { keys: [...kv.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }; } };
const env = { DB: { prepare }, TRAINING_DB: { prepare }, COURSE_KV: KV, SESSION_SECRET: 'x' };
const cookie = {}; for (const [n, t, x] of [['ana', 'Trainee'], ['ben', 'Trainee', { staffView: true }], ['boss', 'Admin']]) cookie[n] = 'lsh_session=' + await u.createSessionToken({ username: n, userType: t, fullName: n, batchId: 'S1', ...x }, 'x');
const req = (url, who) => new Request('https://x' + url, { headers: who ? { cookie: cookie[who] } : {} });
const ask = async (q, who = 'boss') => { const r = await rep.onRequestGet({ request: req('/api/staff-report' + q, who), env }); return { status: r.status, body: await r.json() }; };
const set = (k, v) => kv.set(k, JSON.stringify(v));
const row = async (course, name) => (await ask('?courses=' + course)).body.rows.filter(r => r.name === name);

// who may read it
ck((await ask('', null)).status === 401 && (await ask('?courses=lvstaff', 'ana')).status === 403 && (await ask('?courses=lvstaff', 'ben')).status === 403, 'someone who is not an admin can read the report');
const page = async (who) => { const r = await mw.onRequest({ request: req('/staff-report.html', who), env, next: async () => new Response('page') }); return r.status; };
ck(await page('boss') === 200 && await page('ana') === 302 && await page(null) === 302 && await page('ben') === 302, 'the page is not admins only');
// the Monday email's key: off until it's set, opens this report only, and a wrong one never falls back to the sign-in
const keyed = async (key, who, q = '') => (await rep.onRequestGet({ request: new Request('https://x/api/staff-report' + q, { headers: { Authorization: 'Bearer ' + key, ...(who ? { cookie: cookie[who] } : {}) } }), env })).status;
ck(await keyed('k'.repeat(64)) === 404 && await keyed('') === 404, 'a key works before STAFF_REPORT_KEY is set'); env.STAFF_REPORT_KEY = 'k'.repeat(64);
ck(await keyed('k'.repeat(64)) === 200 && await keyed('k'.repeat(64), null, '?courses=lvstaff') === 200, 'the right key is refused');
ck(await keyed('k'.repeat(63)) === 401 && await keyed('') === 401 && await keyed('wrong', 'boss') === 401 && (await ask('', null)).status === 401, 'a wrong, short or empty key gets the report');
const base = (await ask('')).body.courses;
ck(base.length === programs.COURSE_PROGRAMS.filter(p => p.staff).length && base.every(c => c.tracked && c.days), `every staff course should be listed and tracked: ${base.filter(c => !c.tracked).map(c => c.id)}`);
ck((await ask('?courses=lv')).status === 400 && (await ask('?courses=lvstaff,nope')).status === 400, 'a trainee course or an unknown one is accepted');

// a course on the shared engine: done = steps gone through, the check's score is in progress:<id>
const D = (n, check = true) => ({ done: true, step: 9, doneAt: `2026-12-0${n + 1}T10:00:00.000Z`, modules: { [`d${n}-deck`]: true, ...(check ? { [`d${n}-check`]: true } : {}) } });
const lv = (days, practice, id = 'ana-cruz--s1', name = 'Ana Cruz', batch = 'S1') => { set('lvstaff:trainee:' + id, { id, name, batch, approved: true, dayProgress: days, lastActive: '2026-12-10T00:00:00.000Z' }); if (practice) set('lvstaff:progress:' + id, { practice }); };
const P = (best, d) => ({ best, last: best, runs: 1, at: `2026-12-0${d}T09:00:00.000Z` });
let r = (await row('lvstaff', 'Ana Cruz'));
ck(r.length === 1 && r[0].status === 'not-started' && r[0].assignedAt === '2026-12-01 08:00:00' && r[0].total === 3, `given but never opened: ${JSON.stringify(r)}`);
lv({}, null); r = await row('lvstaff', 'Ana Cruz'); ck(r.length === 1 && r[0].status === 'not-started', 'opened, nothing done: should be Not started, once');
lv({ 1: D(1) }, { 'd1-check': P(90, 2) }); r = (await row('lvstaff', 'Ana Cruz'))[0];
ck(r.status === 'in-progress' && r.done === 1 && r.average === 90 && !r.completedAt, `one day of three: ${JSON.stringify(r)}`);
lv({ 1: D(1), 2: D(2), 3: D(3) }, { 'd1-check': P(90, 2), 'd2-check': P(79, 3), 'd2-sim': P(10, 3) }); r = (await row('lvstaff', 'Ana Cruz'))[0];
ck(r.status === 'check-not-passed' && r.checksOpen.join() === '2,3' && !r.completedAt, `finished with a check at 79 and one not taken must not be Completed: ${JSON.stringify(r)}`);
lv({ 1: D(1), 2: D(2), 3: D(3) }, { 'd1-check': P(90, 2), 'd2-check': P(80, 8), 'd3-check': P(100, 4) }); r = (await row('lvstaff', 'Ana Cruz'))[0];
ck(r.status === 'completed' && r.completedAt === '2026-12-08T09:00:00.000Z' && r.average === 90, `finished, every check at 80 or above, on the day the last was passed: ${JSON.stringify(r)}`);
// who is and isn't listed
let all = (await ask('?courses=lvstaff')).body.rows;
ck(all.some(x => x.name === 'Ben Diaz') && !all.some(x => ['Cy Eno', 'Gail Old', 'Boss Ana'].includes(x.name)), `suspended access, a closed account or an admin is listed: ${all.map(x => x.name)}`);
lv({ 1: D(1) }, null, 'ben-diaz--old', 'Ben Diaz', 'OLD'); all = await row('lvstaff', 'Ben Diaz');
ck(all.length === 1 && all[0].username === 'ben' && all[0].batch === 'S1' && all[0].status === 'in-progress', `moved to another group: listed twice or under the old one: ${JSON.stringify(all)}`);
lv({ 1: D(1) }, null, 'dee-twin--s9', 'Dee Twin', 'S9'); all = await row('lvstaff', 'Dee Twin');
ck(all.length === 1 && all[0].username === null && all[0].account === 'none', 'a record two accounts could own was given to one of them');
set('lvstaff:access:blocked', { ids: { 'dee-twin--s9': { why: 'offboarded' } } }); ck((await row('lvstaff', 'Dee Twin')).length === 0, 'someone whose access was revoked is listed'); 
// a course whose done means passed (70), its days numbered 11 to 15
const cm = {}; for (let n = 11; n <= 15; n++) cm[n] = { done: true, score: 70, date: '2026-12-20T00:00:00.000Z', history: [{ score: 60, passed: false, date: '2026-12-05T00:00:00.000Z' }, { score: 70, passed: true, date: `2026-12-${n}T00:00:00.000Z` }] };
set('cmstaff:trainee:ana-cruz--s1', { id: 'ana-cruz--s1', name: 'Ana Cruz', batch: 'S1', dayProgress: cm }); r = (await row('cmstaff', 'Ana Cruz'))[0];
ck(r.status === 'completed' && r.done === 5 && r.average === 70 && r.completedAt === '2026-12-15T00:00:00.000Z', `Case Management: ${JSON.stringify(r)}`);
set('cmstaff:trainee:ana-cruz--s1', { id: 'ana-cruz--s1', name: 'Ana Cruz', batch: 'S1', dayProgress: { 11: { done: false, score: 60, history: [{ score: 60, passed: false }] } } }); r = (await row('cmstaff', 'Ana Cruz'))[0];
ck(r.status === 'in-progress' && r.done === 0, `a failed check is a start, not a pass: ${JSON.stringify(r)}`);
// lessons, no checks
const L = {}; for (let n = 1; n <= 11; n++) L[n] = D(1, false);
set('commstaff:trainee:ana-cruz--s1', { id: 'ana-cruz--s1', name: 'Ana Cruz', batch: 'S1', dayProgress: L }); r = (await row('commstaff', 'Ana Cruz'))[0];
ck(r.status === 'completed' && r.unit === 'lessons' && r.total === 11 && r.average === null, `Communication Mastery: ${JSON.stringify(r)}`);
// Foundational: 70 passes a lesson; one finished below it before the pass mark, or open again since, is gone through with its check open
const { standing, staffCourses } = await load('api/staff-report.js');
const ft = (l3) => { const x = {}; for (let n = 1; n <= 8; n++) x[n] = { done: true, score: 80, date: '2026-12-10T00:00:00.000Z' }; x[3] = l3; return standing(staffCourses().find(c => c.id === 'ftstaff'), { dayProgress: x }, null); };
ck(ft({ done: true, score: 70 }).status === 'completed' && ft({ done: true }).status === 'completed', 'Foundational at 70, or a lesson with no check, should be Completed');
for (const l3 of [{ done: true, score: 69 }, { done: false, score: 69 }]) { const x = ft(l3); ck(x.status === 'check-not-passed' && x.checksOpen.join() === '3' && x.done === 8 && !x.completedAt, `Foundational at 69 should be Check not passed: ${JSON.stringify(x)}`); }
ck(ft({}).status === 'in-progress', 'a Foundational lesson not taken should be In progress');
// Immigration Law (its worker/staff.js): a day is done once its check is passed (70)
const im = (n) => Object.fromEntries([1, 2, 3, 4, 5].map((d) => [d, d <= n ? { step: 20, score: 80, done: true, doneAt: `2026-12-1${d}T10:00:00.000Z` } : { step: 4, score: 60 }]));
r = await row('ilstaff', 'Ana Cruz'); ck(r.length === 1 && r[0].status === 'not-started', 'Immigration, given and never opened: should be Not started');
for (const [n, want] of [[4, 'in-progress'], [5, 'completed']]) { set('ilstaff:trainee:ana-cruz--s1', { id: 'ana-cruz--s1', name: 'Ana Cruz', batch: 'S1', dayProgress: im(n) }); r = await row('ilstaff', 'Ana Cruz');
    ck(r.length === 1 && r[0].status === want && r[0].done === n && r[0].completedAt === (n === 5 ? '2026-12-15T10:00:00.000Z' : null), `Immigration, ${n} of 5: ${JSON.stringify(r)}`); }
r = await row('ftstaff', 'Ben Diaz'); ck(r.length === 1 && r[0].status === 'not-started', 'an account ticked Staff has Foundational without a grant and should be listed');
ck((await row('ftstaff', 'Ana Cruz')).length === 0, 'someone never given Foundational is listed');
// too much to read: said, never silent; and under Cloudflare's 1,000 a request
for (let i = 0; i < 700; i++) lv({ 1: D(1) }, {}, `p-${i}--s1`, `P ${i}`);
ops = 0; const big = (await ask('?courses=lvstaff,csstaff,hsstaff')).body; ck(big.notes.length === 1 && ops <= 1000, `a report too big for one request must say so (${big.notes.length} note, ${ops} reads)`);
ck(writes === 0, 'the report wrote to the course records');
if (failures.length) { console.error('Staff report FAILED:\n - ' + failures.join('\n - ')); process.exit(1); }
console.log('Staff report: admins only, one meaning of Completed for every course, everyone given a course is listed, nothing written.');
