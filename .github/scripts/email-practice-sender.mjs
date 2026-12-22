// Email Replies' "send it to my inbox" (POST /api/email-practice) names who asked for the practice email in the email itself
// ("You received this because … asked for a practice email") and on its row (who_name, who_batch: a revoke finds the person's
// rows by that name). The name and batch used to come from the request body, which the page fills in and anyone can change, so
// a signed-in person could send a practice email to anyone's inbox in someone else's name. They now come from the signed-in
// account; only the program (which course opened the simulator) is still the page's.
// Run: node --no-warnings .github/scripts/email-practice-sender.mjs   (from the repository root; Node 22.13+)
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';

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
const ep = await import(new URL('functions/api/email-practice.js', ROOT).href);
const { createSessionToken } = await import(new URL('functions/_utils.js', ROOT).href);

const sql = new DatabaseSync(':memory:');
sql.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, first_name TEXT, mi TEXT, last_name TEXT, suffix TEXT, user_type TEXT, batch_id TEXT, username TEXT UNIQUE, password TEXT, status TEXT);
    CREATE TABLE heartbeats (username TEXT PRIMARY KEY, full_name TEXT, batch_id TEXT, user_type TEXT, current_case TEXT, last_seen TEXT);
    CREATE TABLE site_state (id INTEGER PRIMARY KEY, locked INTEGER, locked_by_batch TEXT, paused INTEGER, updated_at TEXT);
    INSERT INTO site_state VALUES (1, 0, NULL, 0, NULL);
    INSERT INTO users (first_name, mi, last_name, user_type, batch_id, username, status) VALUES ('Jamie', 'R', 'Cruz', 'Trainee', 'B100526', 'jcruz', 'Approved');
    INSERT INTO heartbeats (username, last_seen) VALUES ('jcruz', datetime('now'));`);
const pack = fs.readFileSync(new URL('simulators/reply-packs/emails.json', ROOT), 'utf8');
const scenario = JSON.parse(pack).emails[0].id;
const env = { DB: d1(sql), TRAINING_DB: d1(sql), SESSION_SECRET: 'ci-secret',
    POSTMARK_SERVER_TOKEN: 'pm', EMAIL_FROM: 'LSH <t@example.com>', EMAIL_INBOUND_ADDRESS: 'in@inbound.example.com', EMAIL_INBOUND_SECRET: 'sec',
    ASSETS: { fetch: async () => new Response(pack, { headers: { 'Content-Type': 'application/json' } }) } };
// the email service: kept here, never called
const sent = [];
globalThis.fetch = async (url, init) => { sent.push({ url: String(url), body: JSON.parse(init.body) }); return new Response(JSON.stringify({ ErrorCode: 0 }), { status: 200 }); };

const ORIGIN = 'https://cm-training-activity.pages.dev';
// (the session's own name is stale on purpose: the account's name is the one used)
const cookie = 'lsh_session=' + await createSessionToken({ sub: 1, username: 'jcruz', userType: 'Trainee', fullName: 'Jamie Cruz', batchId: 'B100526' }, env.SESSION_SECRET);
const r = await ep.onRequestPost({ request: new Request(ORIGIN + '/api/email-practice', { method: 'POST', headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'send', emailId: scenario, to: 'someone@example.com', who: { name: 'Head Trainer Ana', batch: 'B999999', program: 'CM' } }) }), env });
const data = await r.json();
if (r.status !== 200 || !data.token) fail(`a signed-in trainee's practice email should be sent: ${r.status} ${JSON.stringify(data)}`);
else {
    const text = (sent[0] && sent[0].body.TextBody) || '';
    if (!/because Jamie R\. Cruz asked for a practice email/.test(text)) fail(`the email should name the signed-in account: ${text.split('\n').pop()}`);
    if (/Head Trainer Ana/.test(text)) fail('the email must not name whoever the page said');
    const row = sql.prepare(`SELECT who_name, who_batch, program FROM email_practice WHERE token = ?`).get(data.token);
    if (!row || row.who_name !== 'Jamie R. Cruz' || row.who_batch !== 'B100526') fail(`the row should be the account's name and batch: ${JSON.stringify(row)}`);
    if (!row || row.program !== 'CM') fail(`the program is still the page's: ${JSON.stringify(row)}`);
}

if (failures.length) { console.log(`${failures.length} failure(s):`); failures.forEach((f, i) => console.log(`${i + 1}. ${f}`)); process.exit(1); }
console.log('Email practice sender test passed (the practice email names the signed-in account, never a name the page sends).');
