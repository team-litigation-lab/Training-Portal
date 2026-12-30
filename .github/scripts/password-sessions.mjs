// A new password ends the account's other sessions. Sessions are signed cookies, and the heartbeat that keeps one alive is one
// row per username that any of the account's sessions (and the new sign-in) refreshes, so deleting it on a password change did not
// end the others: an old cookie opened /api/me or a page and was alive again, and every API took it. A session now carries a
// fingerprint of the password it was signed in with (_utils.js passwordStamp), and everything that reads the account checks it.
// Checks: Forgot password and an admin's reset (Master Control → Edit) end every session signed in with the old password (the
// APIs, /api/me, the heartbeat, LSH Academy Index); the new password signs in; an admin who changes their own password keeps the
// browser they changed it from, and their other browser is signed out; a session from before the fingerprint is taken, stamped by
// its first beat, then ended by the next change like any other; the Master Account's session is untouched.
// Run: node --no-warnings .github/scripts/password-sessions.mjs   (from the repository root; Node 22.13+)
import { DatabaseSync } from 'node:sqlite';

const ROOT = new URL('../../', import.meta.url);
const failures = []; const fail = (m) => failures.push(m);
function d1(db) {
    return { prepare(sql) {
        const make = (args) => ({ bind: (...a) => make(a),
            async run() { const r = db.prepare(sql).run(...args); return { success: true, meta: { changes: r.changes } }; },
            async first() { const r = db.prepare(sql).get(...args); return r === undefined ? null : { ...r }; },
            async all() { return { results: db.prepare(sql).all(...args).map(r => ({ ...r })) }; } });
        return make([]);
    } };
}
const imp = (p) => import(new URL(p, ROOT).href);
const login = await imp('functions/api/login.js');
const setpw = await imp('functions/api/set-password.js');
const editUser = await imp('functions/api/update-user.js');
const me = await imp('functions/api/me.js');
const hb = await imp('functions/api/heartbeat.js');
const mw = await imp('functions/_middleware.js');
const u = await imp('functions/_utils.js');

const sql = new DatabaseSync(':memory:');
sql.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, first_name TEXT, mi TEXT, last_name TEXT, suffix TEXT, email TEXT, user_type TEXT, batch_id TEXT, username TEXT UNIQUE, password TEXT NOT NULL, status TEXT, training_start_date TEXT, created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE heartbeats (username TEXT PRIMARY KEY, full_name TEXT, batch_id TEXT, user_type TEXT, current_case TEXT, last_seen TEXT);
    CREATE TABLE activity_log (id INTEGER PRIMARY KEY AUTOINCREMENT, actor_username TEXT, actor_batch TEXT, action TEXT, details TEXT, created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE deleted_users (username TEXT, user_type TEXT, batch_id TEXT, email TEXT, full_name TEXT, deleted_by TEXT, deleted_at TEXT);
    CREATE TABLE site_state (id INTEGER PRIMARY KEY, locked INTEGER, locked_by_batch TEXT, paused INTEGER, updated_at TEXT);
    INSERT INTO site_state VALUES (1, 0, NULL, 0, NULL);`);
const env = { DB: d1(sql), TRAINING_DB: d1(sql), SESSION_SECRET: 'ci-secret', MASTER_ADMIN_PASSWORD: 'ci-master-pass', POSTMARK_SERVER_TOKEN: 'ci-token', EMAIL_FROM: 'portal@example.com' };
let resetCode = '';   // the last one emailed (kept here instead of sent)
globalThis.fetch = async (url, init) => { resetCode = (/ is (\d{8})\b/.exec(JSON.parse(init.body).TextBody) || [])[1]; return new Response('{"ErrorCode":0}'); };
const add = async (username, type, password, email) => sql.prepare(`INSERT INTO users (first_name, last_name, email, user_type, batch_id, username, password, status) VALUES ('F', 'L', ?, ?, ?, ?, ?, 'Approved')`)
    .run(email, type, type === 'Trainee' ? 'B100526' : null, username, await u.hashPassword(password));
await add('nia', 'Trainee', 'old-password-1', 'nia@example.com');
await add('coach', 'Admin', 'coach-pass-1', 'coach@example.com');
await add('lead', 'Admin', 'lead-pass-1', 'lead@example.com');
const idOf = (n) => sql.prepare(`SELECT id FROM users WHERE username = ?`).get(n).id;

const ORIGIN = 'https://cm-training-activity.pages.dev';
const tokenOf = (setCookie) => (/lsh_session=([^;]*)/.exec(setCookie || '') || [])[1] || '';
const signIn = async (portalMode, username, password) => {
    const r = await login.onRequestPost({ request: new Request(ORIGIN + '/api/login', { method: 'POST', body: JSON.stringify({ portalMode, username, password }) }), env });
    return tokenOf(r.headers.get('set-cookie'));
};
const req = (path, token, init = {}) => new Request(ORIGIN + path, { ...init, headers: { Cookie: 'lsh_session=' + token, Origin: ORIGIN, 'Content-Type': 'application/json', ...(init.headers || {}) } });
// every way a session is used: an API (requireSession), /api/me, a heartbeat, LSH Academy Index (the middleware)
const uses = async (token) => ({
    api: (await u.requireSession(req('/api/x', token), env)).ok,
    me: (await me.onRequestGet({ request: req('/api/me', token), env })).status === 200,
    beat: (await hb.onRequestPost({ request: req('/api/heartbeat', token, { method: 'POST', body: '{}' }), env })).status === 200,
    page: (await mw.onRequest({ request: req('/programs.html', token), env, next: async () => new Response('page') })).status === 200
});
const expect = async (token, alive, what) => {
    const got = await uses(token);
    for (const [k, v] of Object.entries(got)) if (v !== alive) fail(`${what}: ${k} should ${alive ? 'take' : 'refuse'} the session`);
};

const setPw = (body) => setpw.onRequestPost({ request: new Request(ORIGIN + '/api/set-password', { method: 'POST', body: JSON.stringify({ username: 'nia', email: 'nia@example.com', ...body }) }), env });
const forgot = async (newPassword) => { await setPw({ mode: 'forgot-send' }); return setPw({ mode: 'forgot', code: resetCode, newPassword }); };

// 1. two browsers signed in, then Forgot password: both are signed out, everywhere, and stay out once the new one signs in
const a = await signIn('Trainee', 'nia', 'old-password-1'), b = await signIn('Trainee', 'nia', 'old-password-1');
if (!a || !b) fail('the trainee should sign in');
await expect(a, true, 'a fresh sign-in');
let r = await forgot('new-password-2');
if (r.status !== 200) fail(`Forgot password should save the new password: ${r.status}`);
await expect(a, false, 'browser A after Forgot password');
const fresh = await signIn('Trainee', 'nia', 'new-password-2');
if (!fresh) fail('the new password should sign in');
await expect(fresh, true, 'the sign-in with the new password');
await expect(b, false, 'browser B after the new password signed in (its heartbeat row is alive again)');
if (await signIn('Trainee', 'nia', 'old-password-1')) fail('the old password must not sign in');
const why = await (await me.onRequestGet({ request: req('/api/me', a), env })).json();
if (why.code !== 'NOT_AUTHENTICATED' || !/password was changed/i.test(why.error || '')) fail(`the ended session should be told why: ${JSON.stringify(why)}`);

// 2. an admin resets the trainee's password in Master Control: the trainee's session ends; the admin's doesn't
const coach = await signIn('Admin', 'coach', 'coach-pass-1');
r = await editUser.onRequestPost({ request: req('/api/update-user', coach, { method: 'POST', body: JSON.stringify({ userId: idOf('nia'), password: 'reset-by-coach-3' }) }), env });
if (r.status !== 200) fail(`an admin's reset should save: ${r.status} ${JSON.stringify(await r.json())}`);
if (r.headers.get('set-cookie')) fail('resetting someone else\'s password must not touch the admin\'s own cookie');
await expect(fresh, false, 'the trainee after an admin reset their password');
await expect(coach, true, 'the admin who reset it');

// 3. an admin changes their own password: the browser they did it from stays signed in, their other browser doesn't
const leadHere = await signIn('Admin', 'lead', 'lead-pass-1'), leadThere = await signIn('Admin', 'lead', 'lead-pass-1');
r = await editUser.onRequestPost({ request: req('/api/update-user', leadHere, { method: 'POST', body: JSON.stringify({ userId: idOf('lead'), password: 'lead-pass-2' }) }), env });
const leadNew = tokenOf(r.headers.get('set-cookie'));
if (r.status !== 200 || !leadNew) fail(`an admin changing their own password should get this browser's session back: ${r.status}`);
else await expect(leadNew, true, 'the admin\'s own browser after changing their password');
await expect(leadHere, false, 'the admin\'s cookie from before their change');
await expect(leadThere, false, 'the admin\'s other browser after their change');

// 4. a session signed in before the fingerprint existed is taken, stamped by its first beat, and ended by the next change
sql.prepare(`INSERT OR REPLACE INTO heartbeats (username, last_seen) VALUES ('nia', datetime('now'))`).run();   // (in use: its page beats)
const old = await u.createSessionToken({ sub: idOf('nia'), username: 'nia', userType: 'Trainee', fullName: 'F L', batchId: 'B100526' }, env.SESSION_SECRET);
await expect(old, true, 'a session from before the fingerprint');
const beat = await hb.onRequestPost({ request: req('/api/heartbeat', old, { method: 'POST', body: '{}' }), env });
const stamped = tokenOf(beat.headers.get('set-cookie'));
const ses = stamped && await u.verifySessionToken(stamped, env.SESSION_SECRET);
if (!ses || !ses.pw || ses.username !== 'nia') fail('an old session\'s first beat should hand it back stamped with the current password');
await expect(stamped, true, 'the stamped old session');
await forgot('new-password-4');
await expect(stamped, false, 'the stamped old session after the next change');

// 5. the Master Account (no users row) is untouched
const master = await signIn('Admin', u.MASTER_USERNAME, 'ci-master-pass');
if (!master) fail('the master account should sign in');
else if ((await u.verifySessionToken(master, env.SESSION_SECRET)).pw) fail('the master account\'s session carries no password fingerprint');
else if (!(await u.requireSession(req('/api/x', master), env)).ok) fail('the master account\'s session should be taken');

if (failures.length) { console.log(`${failures.length} failure(s):`); failures.forEach((f, i) => console.log(`${i + 1}. ${f}`)); process.exit(1); }
console.log('Password sessions test passed (a new password ends every session signed in with the old one; the admin who changes their own keeps this browser).');
