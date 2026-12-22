// A sign-in ticket signs in to the Portal once. The Portal redeems a course's ticket itself (a simulator page opened with
// ?ticket=, functions/_middleware.js, and POST /api/ticket-login: ticketSession in functions/api/ticket-login.js). A trainer's
// ticket was taken once; a trainee's could be used again and again until it expired, so a copy (browser history, a shared
// screen, a forwarded link) signed that trainee in anywhere for 5 minutes. Now every ticket works once.
// Checks: a trainee's ticket signs in, then is refused (code 'used') at /api/ticket-login and on a simulator page, where the
// visitor is sent to the sign-in page instead; someone already signed in on that browser keeps their session; a different ticket
// for the same trainee still works; a trainer's ticket still works once.
// Run: node --no-warnings .github/scripts/ticket-once.mjs   (from the repository root; Node 22.13+)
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
const tl = await imp('functions/api/ticket-login.js');
const mw = await imp('functions/_middleware.js');
const { makeTicket } = await imp('functions/api/launch.js');

const sql = new DatabaseSync(':memory:');
sql.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, first_name TEXT, mi TEXT, last_name TEXT, suffix TEXT, email TEXT, user_type TEXT, batch_id TEXT, username TEXT UNIQUE, password TEXT, status TEXT);
    CREATE TABLE heartbeats (username TEXT PRIMARY KEY, full_name TEXT, batch_id TEXT, user_type TEXT, current_case TEXT, last_seen TEXT);
    CREATE TABLE activity_log (id INTEGER PRIMARY KEY AUTOINCREMENT, actor_username TEXT, actor_batch TEXT, action TEXT, details TEXT, created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE site_state (id INTEGER PRIMARY KEY, locked INTEGER, locked_by_batch TEXT, paused INTEGER, updated_at TEXT);
    INSERT INTO site_state VALUES (1, 0, NULL, 0, NULL);
    INSERT INTO users (first_name, last_name, user_type, batch_id, username, password, status) VALUES ('Jamie', 'Cruz', 'Trainee', 'B100526', 'jcruz', 'x', 'Approved'),
        ('Tina', 'Trainer', 'Admin', NULL, 'tina', 'y', 'Approved');`);
const env = { DB: d1(sql), TRAINING_DB: d1(sql), SESSION_SECRET: 'ci-secret', PORTAL_SSO_SECRET: 'sso-secret' };
const ORIGIN = 'https://cm-training-activity.pages.dev';
// a course's tool ticket for Jamie (js/lsh-tool-links.js → the course's /api/auth/tool-ticket)
const traineeTicket = () => makeTicket(env.PORTAL_SSO_SECRET, { first: 'Jamie', last: 'Cruz', batch: 'B100526', uid: '1', aud: 'tool' });
const viaApi = async (ticket) => {
    const r = await tl.onRequestPost({ request: new Request(ORIGIN + '/api/ticket-login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticket }) }), env });
    return { status: r.status, cookie: r.headers.get('set-cookie') || '', body: await r.json() };
};
const viaPage = async (ticket, cookie = '') => {
    const r = await mw.onRequest({ request: new Request(ORIGIN + '/simulators/gcal.html?ticket=' + encodeURIComponent(ticket), { headers: cookie ? { Cookie: cookie } : {} }), env, next: async () => new Response('page') });
    return { status: r.status, location: r.headers.get('Location') || '', cookie: r.headers.get('set-cookie') || '' };
};

// 1. /api/ticket-login: once
const t1 = await traineeTicket();
let a = await viaApi(t1);
if (a.status !== 200 || !/lsh_session=/.test(a.cookie)) fail(`a trainee's ticket should sign in once: ${a.status} ${JSON.stringify(a.body)}`);
a = await viaApi(t1);
if (a.status !== 401 || a.body.code !== 'used' || a.cookie) fail(`the same ticket must not sign in again: ${a.status} ${JSON.stringify(a.body)}`);

// 2. a simulator page's ?ticket=: once; the second time it's the sign-in page, and a browser already signed in keeps its session
const t2 = await traineeTicket();
let p = await viaPage(t2);
if (p.status !== 302 || !/lsh_session=/.test(p.cookie) || p.location !== '/simulators/gcal.html') fail(`a simulator page's ticket should sign in and drop the ticket: ${p.status} ${p.location}`);
const session = (/lsh_session=[^;]*/.exec(p.cookie) || [''])[0];
p = await viaPage(t2);
if (p.cookie || !/^\/trainee-login\.html\?next=/.test(p.location)) fail(`a used ticket on a simulator page must not sign in (the sign-in page instead): ${p.status} ${p.location} ${p.cookie}`);
p = await viaPage(t2, session);
if (p.status !== 200) fail(`someone already signed in on that browser still opens the page with a used ticket in the address: ${p.status} ${p.location}`);
if ((await viaApi(t2)).status !== 401) fail('a ticket used on a page must not sign in at /api/ticket-login either');

// 3. a fresh ticket for the same trainee still works
if ((await viaApi(await traineeTicket())).status !== 200) fail('a new ticket for the same trainee should still sign in');

// 4. a trainer's ticket: once, as before
const tt = await makeTicket(env.PORTAL_SSO_SECRET, { admin: true, name: 'Tina Trainer', aud: 'tool' });
if ((await viaApi(tt)).status !== 200) fail('a trainer\'s ticket should sign in once');
a = await viaApi(tt);
if (a.status !== 401 || a.body.code !== 'used') fail(`a trainer's ticket must not sign in twice: ${a.status} ${JSON.stringify(a.body)}`);

if (failures.length) { console.log(`${failures.length} failure(s):`); failures.forEach((f, i) => console.log(`${i + 1}. ${f}`)); process.exit(1); }
console.log('Ticket once test passed (every sign-in ticket the Portal redeems signs in once).');
