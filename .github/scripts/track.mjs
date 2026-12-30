// 🎙 Client Matching Essentials' calls back to the Portal (functions/_track-pass.js, api/verify-ticket.js, api/track.js): who gets a pass, what it
// opens, that the account is read again each time, and that a score is saved under the pass's own person.
// Run: node --no-warnings .github/scripts/track.mjs   (from the repository root)
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'track-')); let failed = 0;
const check = (ok, what) => { console.log((ok ? 'PASS ' : 'FAIL ') + what); if (!ok) failed++; };
fs.cpSync('functions', path.join(tmp, 'functions'), { recursive: true }); fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
fs.writeFileSync(path.join(tmp, 'functions/_ai-gateway.js'), 'export const asked = []; export async function runAi(db, env, o) { asked.push(o); return { status: 200, body: { success: true, text: "hi" } }; }');
const load = (f) => import(pathToFileURL(path.join(tmp, 'functions', f)).href);
const launch = await load('api/launch.js'), vt = await load('api/verify-ticket.js'), track = await load('api/track.js'), tp = await load('_track-pass.js'), { asked } = await load('_ai-gateway.js');
const sql = new DatabaseSync(':memory:');
sql.exec(`CREATE TABLE users (id TEXT, username TEXT, first_name TEXT, mi TEXT, last_name TEXT, suffix TEXT, status TEXT, user_type TEXT, batch_id TEXT);
CREATE TABLE site_state (id INTEGER PRIMARY KEY, locked INTEGER, locked_by_batch TEXT, paused INTEGER); INSERT INTO site_state VALUES (1,0,NULL,0);
INSERT INTO users VALUES ('1','ann','Ann',NULL,'Lee',NULL,'Approved','Trainee','B010126'),('2','coach','Coach',NULL,'Ana',NULL,'Approved','Admin',NULL)`);
const stmt = (q) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, run: async () => sql.prepare(q).run(...a), first: async () => sql.prepare(q).get(...a) || null, all: async () => ({ results: sql.prepare(q).all(...a) }) }; return o; };
const env = { DB: { prepare: stmt }, TRAINING_DB: { prepare: stmt }, PORTAL_SSO_SECRET: 's3cret', SIM_RATE_LIMIT: '20' };
const verify = async (who) => { const r = await vt.onRequestPost({ env, request: new Request('https://p/api/verify-ticket', { method: 'POST', body: JSON.stringify({ ticket: await launch.makeTicket(env.PORTAL_SSO_SECRET, who) }) }) }); return r.json(); };
const call = async (pass, body) => { const r = await track.onRequestPost({ env, request: new Request('https://p/api/track', { method: 'POST', headers: { Authorization: 'Bearer ' + pass }, body: typeof body === 'string' ? body : JSON.stringify(body) }) }); return { s: r.status, ...(await r.json()) }; };
const ann = { first: 'Ann', last: 'Lee', batch: 'B010126', uid: '1' }, ai = { action: 'ai', system: 's', messages: [{ role: 'user', text: 'x' }] };
const me = await verify({ ...ann, aud: 'clienttrack' }); check(me.ok && !!me.pass, 'the track is given the person’s pass with their sign-in');
check(!(await verify({ ...ann, aud: 'websitetrack' })).pass && !(await verify({ ...ann, aud: 'kb' })).pass, 'no other tool is given one');
const st = await verify({ ...ann, aud: 'STAFF CLIENT INTERVIEW PREP' }), web = await verify({ ...ann, aud: 'STAFF WEBSITE MANAGEMENT' });
check(st.ok && st.p === 'STAFF CLIENT INTERVIEW PREP' && (await call(st.pass, ai)).s === 200, 'its staff edition is checked here too, and gets a pass'); asked.length = 0;
check(web.ok && !web.pass && !(await verify({ ...ann, aud: 'STAFF INTAKE' })).ok && !(await verify({ ...ann, aud: 'CLIENT INTERVIEW PREP' })).ok, 'the other tracks’ staff editions are checked and get none; no other program’s ticket is read here');
let r = await call(me.pass, ai); check(r.s === 200 && r.text === 'hi' && asked[0].user === 'ann' && asked[0].review === false, 'the AI answers, counted as that person, never from the review reserve');
r = await call(me.pass, { action: 'result', score: 71.6, scenario: 'Intake', summary: 'Passed', username: 'coach', simulator: 'LSH Devbox' });
const row = sql.prepare('SELECT * FROM simulator_results').get(); check(r.s === 200 && row.username === 'ann' && row.full_name.includes('Ann') && row.score === 72 && row.simulator === 'Mock Client Interview', 'a score is saved as theirs, under this simulator, whatever the request names');
check((await call(me.pass, { action: 'result' })).s === 400 && (await call(me.pass, { action: 'x' })).s === 400 && (await call(me.pass, 'null')).s === 400 && (await call(me.pass, { action: 'ai', messages: [] })).s === 400 && (await call(me.pass, { ...ai, system: 'x'.repeat(40001) })).s === 413, 'no score, an unknown action, a broken or an oversized request is refused');
const [p, sig] = me.pass.split('.'), forged = Buffer.from(JSON.stringify({ k: 'clienttrack', r: 'a', u: '', exp: Date.now() + 1e6 })).toString('base64url');
check((await call('', ai)).s === 401 && (await call(forged + '.' + sig, ai)).s === 401 && (await call(p + '.AAAA', ai)).s === 401 && (await call(await launch.makeTicket(env.PORTAL_SSO_SECRET, { ...ann, aud: 'clienttrack' }), ai)).s === 401, 'no pass, a forged one, or a ticket used as a pass is refused');
check((await call(await tp.makePass(env.PORTAL_SSO_SECRET, { tool: 'clienttrack', u: '1' }, Date.now() - 9 * 3600000), ai)).s === 401, 'a pass ends after 8 hours');
check((await vt.verifyTicket(env.PORTAL_SSO_SECRET, me.pass)).ok === false, 'a pass is no sign-in ticket');
const boss = await verify({ admin: true, name: 'Coach Ana', uid: '2', aud: 'clienttrack' }), master = await verify({ admin: true, name: '', aud: 'clienttrack' });
check((await call(boss.pass, ai)).s === 200 && (await call(master.pass, ai)).s === 200 && !(await verify({ admin: true, name: 'Someone', aud: 'clienttrack' })).pass, 'trainers and the Master Account too; a named trainer with no account gets none');
check((await call(await tp.makePass(env.PORTAL_SSO_SECRET, { tool: 'clienttrack', admin: true, u: '1' }), ai)).s === 401, 'a trainee’s account never passes as a trainer');
sql.exec('UPDATE site_state SET locked = 1'); check((await call(me.pass, ai)).s === 423, 'a locked Portal answers no one'); sql.exec('UPDATE site_state SET locked = 0');
sql.exec("UPDATE users SET status = 'Revoked' WHERE id = '1'"); check((await call(me.pass, ai)).s === 401, 'a revoked account stops at once'); sql.exec("UPDATE users SET status = 'Approved' WHERE id = '1'");
let last; for (let i = 0; i < 21; i++) last = await call(me.pass, ai); check(last.s === 429 && (await call(boss.pass, ai)).s === 200, 'too many requests stops that person, not the class');
fs.rmSync(tmp, { recursive: true, force: true }); process.exit(failed ? 1 : 0);
