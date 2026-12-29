// Online now and Trainee Monitoring show a signed-in person by their account's name. POST /api/heartbeat used to save the
// fullName the page sent, so a trainee could show up under anyone's name; it now takes the name from the account (the
// session's for the master account, which has no users row), whatever the body says.
// Run: node --no-warnings .github/scripts/heartbeat-name.mjs   (from the repository root; Node 22.13+)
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
const { createSessionToken } = await import(new URL('functions/_utils.js', ROOT).href);
const hb = await import(new URL('functions/api/heartbeat.js', ROOT).href);
const sql = new DatabaseSync(':memory:');
sql.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, first_name TEXT, mi TEXT, last_name TEXT, suffix TEXT, user_type TEXT, username TEXT UNIQUE, status TEXT);
    CREATE TABLE heartbeats (username TEXT PRIMARY KEY, full_name TEXT, batch_id TEXT, user_type TEXT, current_case TEXT, last_seen TEXT);
    INSERT INTO users (first_name, mi, last_name, user_type, username, status) VALUES ('Nia', 'Q', 'Newbie', 'Trainee', 'nia', 'Approved');`);
const env = { DB: d1(sql), TRAINING_DB: d1(sql), SESSION_SECRET: 'ci-secret' };
const beat = async (session, body) => {
    const cookie = 'lsh_session=' + await createSessionToken(session, env.SESSION_SECRET);
    const r = await hb.onRequestPost({ request: new Request('https://x/api/heartbeat', { method: 'POST', headers: { Cookie: cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), env });
    return { status: r.status, data: await r.json() };
};
let r = await beat({ sub: 1, username: 'nia', userType: 'Trainee', fullName: 'Nia Newbie', batchId: 'B1' }, { fullName: 'Head Trainer', currentCase: 'Opening a program' });
const row = sql.prepare(`SELECT full_name, current_case FROM heartbeats WHERE username = 'nia'`).get();
if (r.status !== 200 || !row) fail(`a trainee's heartbeat should be saved: ${r.status} ${JSON.stringify(r.data)}`);
else {
    if (row.full_name !== 'Nia Q. Newbie') fail(`the name shown should be the account's, not the one the page sent: ${row.full_name}`);
    if (row.current_case !== 'Opening a program') fail(`what they are doing is still the page's: ${row.current_case}`);
}
r = await beat({ sub: 'MASTER', username: 'LSHADMIN123', userType: 'Admin', fullName: 'System Administrator', batchId: 'MASTER-ADMIN' }, { fullName: 'Someone else' });
const m = sql.prepare(`SELECT full_name FROM heartbeats WHERE username = 'LSHADMIN123'`).get();
if (r.status !== 200 || !m || m.full_name !== 'System Administrator') fail(`the master account shows by its session's name: ${r.status} ${JSON.stringify(m)}`);
// 🔓 a trainee coming back after 9 idle hours carries on; an Admin's tab can't bring its session back
{
    const realNow = Date.now;
    for (const [session, want] of [[{ sub: 1, username: 'nia', userType: 'Trainee', fullName: 'Nia Newbie', batchId: 'B1' }, 200], [{ sub: 'MASTER', username: 'LSHADMIN123', userType: 'Admin', fullName: 'System Administrator' }, 401]]) {
        Date.now = () => realNow() - 9 * 3600 * 1000;   // signed in 9 hours ago
        const cookie = 'lsh_session=' + await createSessionToken(session, env.SESSION_SECRET);
        Date.now = realNow;
        sql.prepare(`UPDATE heartbeats SET last_seen = datetime('now', '-9 hours') WHERE username = ?`).run(session.username);
        const res = await hb.onRequestPost({ request: new Request('https://x/api/heartbeat', { method: 'POST', headers: { Cookie: cookie, 'Content-Type': 'application/json' }, body: '{}' }), env });
        if (res.status !== want) fail(`${session.userType} back after 9 idle hours: ${res.status} (expected ${want})`);
    }
}
if (failures.length) { console.log(`${failures.length} failure(s):`); failures.forEach((f, i) => console.log(`${i + 1}. ${f}`)); process.exit(1); }
console.log('Heartbeat name test passed (a signed-in person shows by their account\'s name, never one the page sends).');
