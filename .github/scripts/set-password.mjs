// Choosing a password without an administrator: a trainer account made with no password chooses its first one at
// sign-in, and an approved account resets a forgotten one with a one-time code emailed to the address on file (never with the
// username and email alone; off when email isn't set up). The account
// stays Approved either way. Also: the no-password marker is never accepted as a password, the first-password step
// can't replace a password that's already set, and the old imported "unclaimed:" accounts aren't offered it.
// Run: node .github/scripts/set-password.mjs   (from the repository root; Node 22.13+)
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
const login = await import(new URL('functions/api/login.js', ROOT).href);
const setpw = await import(new URL('functions/api/set-password.js', ROOT).href);
const { hashPassword, SET_PASSWORD_MARK } = await import(new URL('functions/_utils.js', ROOT).href);

const sql = new DatabaseSync(':memory:');
sql.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, first_name TEXT, mi TEXT, last_name TEXT, suffix TEXT, email TEXT, user_type TEXT, batch_id TEXT, username TEXT UNIQUE, password TEXT NOT NULL, status TEXT, training_start_date TEXT, created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE heartbeats (username TEXT PRIMARY KEY, full_name TEXT, batch_id TEXT, user_type TEXT, current_case TEXT, last_seen TEXT);
    CREATE TABLE activity_log (id INTEGER PRIMARY KEY AUTOINCREMENT, actor_username TEXT, actor_batch TEXT, action TEXT, details TEXT, created_at TEXT DEFAULT (datetime('now')));`);
const env = { DB: d1(sql), SESSION_SECRET: 'ci-secret', MASTER_ADMIN_PASSWORD: 'ci-master-pass', POSTMARK_SERVER_TOKEN: 'ci-token', EMAIL_FROM: 'portal@example.com' };
// the reset emails, kept here instead of sent: the last code and who it went to
const mail = []; let mailDown = false;
globalThis.fetch = async (url, init) => {
    if (String(url) !== 'https://api.postmarkapp.com/email') throw new Error('unexpected fetch: ' + url);
    if (mailDown) return new Response('{"ErrorCode":406}', { status: 422 });
    const b = JSON.parse(init.body); mail.push({ to: b.To, code: (/ is (\d{8})\b/.exec(b.TextBody) || [])[1] });
    return new Response('{"ErrorCode":0}');
};
const post = async (mod, body) => { const r = await mod.onRequestPost({ request: new Request('http://x/api', { method: 'POST', body: JSON.stringify(body) }), env }); return { status: r.status, cookie: r.headers.get('set-cookie') || '', data: await r.json().catch(() => ({})) }; };
const add = (u, type, status, password, email = '') => sql.prepare(`INSERT INTO users (first_name, last_name, email, user_type, username, password, status) VALUES ('F', 'L', ?, ?, ?, ?, ?)`).run(email, type, u, password, status);

const MARK = SET_PASSWORD_MARK + 'new';
add('MattG', 'Admin', 'Approved', MARK);
add('nia', 'Trainee', 'Approved', await hashPassword('old-password-1'), 'Nia@Example.com');
add('pending1', 'Trainee', 'Pending', await hashPassword('old-password-1'), 'p@example.com');
add('imp_old', 'Trainee', 'Approved', 'unclaimed:abc');

// 1. a new trainer: the username alone (empty password, or anything typed) asks for a password
let r = await post(login, { portalMode: 'Admin', username: 'MattG', password: '' });
if (r.data.code !== 'SET_PASSWORD' || r.cookie) fail(`a new trainer should be asked to choose a password: ${r.status} ${JSON.stringify(r.data)}`);
r = await post(login, { portalMode: 'Admin', username: 'MattG', password: MARK });
if (r.cookie) fail('the no-password marker signed in as a password');
r = await post(login, { portalMode: 'Trainee', username: 'MattG', password: MARK });
if (r.cookie) fail('the no-password marker signed in through the trainee portal');

// 2. they choose one, stay approved, and it signs in
r = await post(setpw, { mode: 'first', username: 'MattG', portalMode: 'Admin', newPassword: 'Matt-pass-2026' });
if (!r.data.success) fail(`a new trainer could not choose a password: ${JSON.stringify(r.data)}`);
let row = sql.prepare(`SELECT * FROM users WHERE username = 'MattG'`).get();
if (row.status !== 'Approved' || !/^pbkdf2:/.test(row.password)) fail(`after choosing a password the trainer should be Approved with a hashed password: ${row.status} ${row.password.slice(0, 7)}`);
r = await post(login, { portalMode: 'Admin', username: 'MattG', password: 'Matt-pass-2026' });
if (r.status !== 200 || !/lsh_session=/.test(r.cookie)) fail(`the trainer's new password doesn't sign in: ${JSON.stringify(r.data)}`);

// 3. once set, the first-password step can't replace it
r = await post(setpw, { mode: 'first', username: 'MattG', portalMode: 'Admin', newPassword: 'someone-else-1' });
if (r.data.success) fail('the first-password step replaced a password that was already set');
r = await post(setpw, { mode: 'first', username: 'nia', portalMode: 'Trainee', newPassword: 'someone-else-1' });
if (r.data.success) fail("the first-password step replaced a trainee's password");
r = await post(setpw, { mode: 'first', username: 'imp_old', portalMode: 'Trainee', newPassword: 'someone-else-1' });
if (r.data.success) fail('an old imported unclaimed account was offered the first-password step');
r = await post(login, { portalMode: 'Trainee', username: 'imp_old', password: '' });
if (r.data.code === 'SET_PASSWORD') fail('an old imported unclaimed account was asked to choose a password');

// 4. forgot password: the username and email alone change nothing; the code emailed to the address on file does, once
const send = (username, email) => post(setpw, { mode: 'forgot-send', username, email });
const reset = (username, email, code, newPassword) => post(setpw, { mode: 'forgot', username, email, code, newPassword });
const clearLimits = () => sql.exec(`DELETE FROM login_failures`);   // (the sign-in throttle has its own checks)
const later = (ms) => sql.exec(`UPDATE password_reset_codes SET sent_at = sent_at - ${ms}, window_at = window_at - ${ms}, expires_at = expires_at - ${ms}`);
const stored = () => sql.prepare(`SELECT password FROM users WHERE username = 'nia'`).get().password;
const before = stored();
r = await post(setpw, { mode: 'forgot', username: 'nia', email: 'nia@example.com', newPassword: 'new-password-2' });
if (r.data.success || stored() !== before) fail('the username and email alone reset a password');
r = await send('nia', ' nia@example.COM ');
const same = JSON.stringify([r.status, r.data]);
if (!r.data.success || mail.length !== 1 || mail[0].to !== 'nia@example.com' || !mail[0].code) fail(`a code should be emailed to the address on file: ${same} ${mail.length}`);
const code = mail[0].code;
if (JSON.stringify(r.data).includes(code)) fail('the answer gives the code away');
if (JSON.stringify(sql.prepare(`SELECT * FROM password_reset_codes`).all()).includes(code)) fail('the code is stored as it is');
if (stored() !== before) fail('asking for a code changed the password');
await send('nia', 'nia@example.com');
if (mail.length !== 1) fail('a second code went out within a minute');
r = await reset('nia', 'nia@example.com', code === '00000000' ? '11111111' : '00000000', 'new-password-2');
if (r.data.success) fail('a wrong code reset the password');
r = await reset('nia', 'wrong@example.com', code, 'new-password-2');
if (r.data.success) fail('the right code worked with the wrong email');
r = await reset('nia', 'nia@example.com', code, 'short');
if (r.data.success) fail('a password under 8 characters was saved');
r = await reset('nia', 'nia@example.com', code, 'old-password-1');
if (r.data.success) fail('a reset to the same password was saved');
// two requests with the right code at the same moment: one saves
const both = await Promise.all([reset('nia', 'nia@example.com', code, 'new-password-2'), reset('nia', 'nia@example.com', code, 'new-password-2')]);
if (both.filter((x) => x.data.success).length !== 1) fail(`a code should work exactly once: ${JSON.stringify(both.map((x) => x.data))}`);
row = sql.prepare(`SELECT * FROM users WHERE username = 'nia'`).get();
if (row.status !== 'Approved') fail(`a reset sent the account back to ${row.status}`);
r = await post(login, { portalMode: 'Trainee', username: 'nia', password: 'new-password-2' });
if (!/lsh_session=/.test(r.cookie)) fail(`the reset password doesn't sign in: ${JSON.stringify(r.data)}`);
r = await post(login, { portalMode: 'Trainee', username: 'nia', password: 'old-password-1' });
if (r.cookie) fail('the old password still signs in after a reset');
if ((await reset('nia', 'nia@example.com', code, 'new-password-3')).data.success) fail('a used code worked again');

// 5. five wrong tries end a code (whatever connection they come from), 15 minutes end it, a new one replaces it, 5 an hour
clearLimits(); await send('nia', 'nia@example.com');
let last = mail.at(-1).code; const wrong = last === '12345678' ? '87654321' : '12345678';
for (let i = 0; i < 5; i++) { clearLimits(); await reset('nia', 'nia@example.com', wrong, 'new-password-3'); }
clearLimits();
if ((await reset('nia', 'nia@example.com', last, 'new-password-3')).data.success) fail('a code still worked after 5 wrong tries');
later(61e3); await send('nia', 'nia@example.com');
if (mail.length !== 3) fail(`a new code should go out after a minute: ${mail.length}`);
const older = last; last = mail.at(-1).code;
if (older !== last && (await reset('nia', 'nia@example.com', older, 'new-password-3')).data.success) fail('a replaced code worked');
later(15 * 60e3);
if ((await reset('nia', 'nia@example.com', last, 'new-password-3')).data.success) fail('a code worked after 15 minutes');
for (let i = 0; i < 6; i++) { later(61e3); clearLimits(); await send('nia', 'nia@example.com'); }
if (mail.length !== 6) fail(`at most 5 codes an hour: ${mail.length - 1} went out`);
later(3600e3); clearLimits(); await send('nia', 'nia@example.com');
if (mail.length !== 7) fail('a code should go out again after the hour');
last = mail.at(-1).code; sql.exec(`UPDATE users SET email = 'moved@example.com' WHERE username = 'nia'`);
if ((await reset('nia', 'moved@example.com', last, 'new-password-3')).data.success) fail('a code sent to the old address worked after the email changed');
sql.exec(`UPDATE users SET email = 'Nia@Example.com' WHERE username = 'nia'`);

// no match, no email on file, not approved: the same answer as a match, and nothing is sent. The Master Account: refused
const sentSoFar = mail.length;
for (const [username, email, why] of [['nia', 'wrong@example.com', 'the wrong email'], ['nobody', 'x@example.com', 'an unknown username'], ['MattG', 'x@example.com', 'an account with no email on file'], ['pending1', 'p@example.com', 'a pending registration']]) {
    clearLimits(); r = await send(username, email);
    if (JSON.stringify([r.status, r.data]) !== same) fail(`asking for a code with ${why} answers differently: ${JSON.stringify(r.data)}`);
    if ((await reset(username, email, '12345678', 'x-password-9')).data.success) fail(`forgot password should refuse ${why}`);
}
if (mail.length !== sentSoFar) fail('a code was emailed without a match');
if ((await send('LSHADMIN123', 'a@b.co')).data.success) fail('the Master Account was offered a reset');
// Postmark refusing the email reads the same; without the email settings Forgot password is off and says so
later(2 * 3600e3); clearLimits(); mailDown = true; r = await send('nia', 'nia@example.com'); mailDown = false;
if (JSON.stringify([r.status, r.data]) !== same) fail('an email that could not be sent answers differently');
for (const k of ['POSTMARK_SERVER_TOKEN', 'EMAIL_FROM']) {
    const v = env[k]; delete env[k];
    for (const x of [await send('nia', 'nia@example.com'), await reset('nia', 'nia@example.com', last, 'x-password-9')]) if (x.data.code !== 'RESET_OFF') fail(`without ${k} a reset should be off: ${JSON.stringify(x.data)}`);
    env[k] = v;
}
clearLimits();

// 6. an ordinary sign-in with no password typed is still told to enter both
r = await post(login, { portalMode: 'Trainee', username: 'nia', password: '' });
if (r.cookie || r.status !== 400) fail(`an empty password should be refused for an account that has one: ${r.status}`);

if (failures.length) { console.log(`${failures.length} failure(s):`); failures.forEach((f, i) => console.log(`${i + 1}. ${f}`)); process.exit(1); }
console.log('Set-password test passed (a new trainer chooses a first password, forgot password needs the emailed code, accounts stay approved).');
