// A page that opens doesn't replay old pings (Broadcast & Ping). Its first /api/pings (or /api/live?pings=1) has no
// ?since=: the answer must be the LATEST pings, so the page's cursor (the last one, portal.js applyPingsData) is now.
// It used to be the oldest 20, so once more than 20 had been sent, the next polls showed every later old ping again.
// Run: node --no-warnings .github/scripts/ping-cursor.mjs   (from the repository root; Node 22.13+)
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
const pings = await import(new URL('functions/api/pings.js', ROOT).href);

const sql = new DatabaseSync(':memory:');
sql.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, first_name TEXT, mi TEXT, last_name TEXT, suffix TEXT, user_type TEXT, username TEXT UNIQUE, status TEXT);
    CREATE TABLE heartbeats (username TEXT PRIMARY KEY, full_name TEXT, batch_id TEXT, user_type TEXT, current_case TEXT, last_seen TEXT);
    CREATE TABLE site_state (id INTEGER PRIMARY KEY, locked INTEGER, locked_by_batch TEXT, paused INTEGER);
    CREATE TABLE pings (id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT, target TEXT NOT NULL, fired_at TEXT, by TEXT);
    INSERT INTO users (first_name, last_name, user_type, username, status) VALUES ('Matt', 'G', 'Admin', 'MattG', 'Approved'), ('Nia', 'N', 'Trainee', 'nia', 'Approved');
    INSERT INTO heartbeats (username, last_seen) VALUES ('nia', datetime('now'));`);
// 30 pings over the last 30 days, every one to everyone; the newest is ping 30
const add = sql.prepare(`INSERT INTO pings (text, target, fired_at, by) VALUES (?, 'ALL', datetime('now', ?), 'MattG')`);
for (let i = 1; i <= 30; i++) add.run('Ping ' + i, `-${31 - i} days`);
const env = { DB: d1(sql), TRAINING_DB: d1(sql), SESSION_SECRET: 'ci-secret' };
const cookie = 'lsh_session=' + await createSessionToken({ sub: 2, username: 'nia', batchId: '', userType: 'Trainee', fullName: 'Nia N' }, env.SESSION_SECRET);
const get = async (since) => (await pings.onRequestGet({ request: new Request('https://x/api/pings' + (since ? '?since=' + encodeURIComponent(since) : ''), { headers: { Cookie: cookie } }), env })).json();

// the page's first ask: the latest pings, oldest first, so the last one is the newest ping
const first = await get('');
const texts = (first.pings || []).map(p => p.text);
if (texts[texts.length - 1] !== 'Ping 30') fail(`the first ask should end with the newest ping (the page's cursor): ${texts.join(', ')}`);
if (texts.length > 20 || texts[0] !== 'Ping 11') fail(`and hold the latest 20 in order: ${texts.join(', ')}`);
// the next poll, from that cursor, has nothing to show
const next = await get(first.pings && first.pings.length ? first.pings[first.pings.length - 1].fired_at : '');
if ((next.pings || []).length) fail(`the next poll replayed old pings: ${(next.pings || []).map(p => p.text).join(', ')}`);
// a ping sent now is the one the next poll shows
add.run('Fresh', '+0 seconds');
const fresh = await get(first.pings[first.pings.length - 1].fired_at);
if ((fresh.pings || []).map(p => p.text).join() !== 'Fresh') fail(`a new ping should be the only one shown: ${JSON.stringify(fresh.pings)}`);

if (failures.length) { console.log(`${failures.length} failure(s):`); failures.forEach((f, i) => console.log(`${i + 1}. ${f}`)); process.exit(1); }
console.log('Ping cursor test passed (a page that opens starts from the newest ping, and never replays old ones).');
