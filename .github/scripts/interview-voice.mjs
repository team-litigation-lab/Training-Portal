// The Mock Interview's voice endpoint (functions/api/interview-voice.js): sign-in, input, the daily cap and what the page gets back.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { pathToFileURL } from 'node:url'; import { DatabaseSync } from 'node:sqlite';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'voice-')); let failed = 0;
const check = (ok, what) => { console.log((ok ? 'PASS ' : 'FAIL ') + what); if (!ok) failed++; };
const src = fs.readFileSync('functions/api/interview-voice.js', 'utf8')
    .replace("import { json, requireSession } from '../_utils.js';", "const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'Content-Type': 'application/json' } }); const requireSession = async (r) => r.headers.get('X-In') ? { ok: true } : { ok: false, response: json({ success: false }, 401) };")
    .replace("import { guardPublicSim } from '../_sim-guard.js';", 'const guardPublicSim = async () => null;');
fs.writeFileSync(path.join(tmp, 'v.mjs'), src);
const { onRequestPost } = await import(pathToFileURL(path.join(tmp, 'v.mjs')).href);
const sql = new DatabaseSync(':memory:');
const db = { prepare: (q) => { const s = sql.prepare(q), o = (a) => ({ run: async () => s.run(...a), first: async () => s.get(...a) || null }); return { bind: (...a) => o(a), ...o([]) }; } };
let asked = [], broken = false;
const AI = { run: async (model, input) => { asked.push({ model, ...input }); if (broken) throw new Error('down'); return new Response('mp3', { status: 200 }); } };
const post = (body, env = {}, signedIn = true) => onRequestPost({ request: new Request('https://p/api/interview-voice', { method: 'POST', headers: signedIn ? { 'X-In': '1' } : {}, body: JSON.stringify(body) }), env: { AI, TRAINING_DB: db, VOICE_DAILY_CHARS: '100', ...env } });
const line = 'x'.repeat(40);
check(/^\[ai\]\s*\nbinding = "AI"/m.test(fs.readFileSync('wrangler.toml', 'utf8')), 'wrangler.toml lists the AI binding (a deployment drops one set only in the dashboard)');
check((await post({ who: 'karen', text: line }, {}, false)).status === 401 && !asked.length, 'signed-in people only');
check((await post({ who: 'karen', text: line }, { AI: undefined })).status === 501, 'no voice service set up says so (the page uses the browser voice)');
check((await post({ who: 'constructor', text: line })).status === 400 && (await post({ who: 'karen', text: ' ' })).status === 400 && (await post({ who: 'karen', text: 'x'.repeat(901) })).status === 400 && !asked.length, 'only the four interviewers and a short text');
let r = await post({ who: 'victor', text: line });
check(r.status === 200 && r.headers.get('Content-Type') === 'audio/mpeg' && asked[0].speaker === 'saturn' && asked[0].text === line, 'a line comes back as speech in that interviewer’s voice');
await post({ who: 'karen', text: line }); r = await post({ who: 'karen', text: line });
check(r.status === 429 && asked.length === 2, 'past the daily cap no speech is made');
check((await post({ who: 'karen', text: 'x'.repeat(20) })).status === 200, 'what is left of the cap can still be used');
sql.exec('DELETE FROM interview_voice_day');
check((await post({ who: 'karen', text: 'x'.repeat(101) })).status === 429, 'one line longer than the whole cap is refused too');
broken = true; check((await post({ who: 'karen', text: line })).status === 502, 'a failing voice service is an error, not a crash'); broken = false; asked = [];
check((await post({ who: 'karen', text: line }, { TRAINING_DB: { prepare() { throw new Error('db'); } } })).status === 503 && !asked.length, 'without the counter nothing is spent');
fs.rmSync(tmp, { recursive: true, force: true }); process.exit(failed ? 1 : 0);
