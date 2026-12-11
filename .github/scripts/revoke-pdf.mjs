// 📄 Revoke with Google Drive set up: the full record is filed to the batch folder, then handed to the browser, which makes
// the PDF (records-pdf.js) and sends it back; the PDF is filed as "<First Last> - <Batch>.pdf" in GDRIVE_RECORDS_FOLDER, and
// only then is anything deleted. No password reaches the browser or the Drive; a PDF the Drive refuses, or one that isn't
// base64, deletes nothing; a browser that couldn't make one goes on (the full record is on the Drive) and says so.
// Run: node --no-warnings .github/scripts/revoke-pdf.mjs   (from the repository root)
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rv-'));
const put = (name, text) => { const p = path.join(tmp, name); fs.writeFileSync(p, text); return pathToFileURL(p).href; };
put('_programs.js', fs.readFileSync('functions/_programs.js', 'utf8'));   // (_ft-block.js and _purge.js read the program list from beside them)
const utilsUrl = put('_utils.mjs', fs.readFileSync('functions/_utils.js', 'utf8'));
const driveUrl = put('_drive.mjs', fs.readFileSync('functions/_drive.js', 'utf8'));
const ftBlockUrl = put('_ft-block.mjs', fs.readFileSync('functions/_ft-block.js', 'utf8').replace("'./_utils.js'", `'${utilsUrl}'`));
const purgeUrl = put('_purge.mjs', fs.readFileSync('functions/_purge.js', 'utf8').replace("'./_utils.js'", `'${utilsUrl}'`).replace("'./_ft-block.js'", `'${ftBlockUrl}'`));
const revoke = await import(put('revoke-user.mjs', fs.readFileSync('functions/api/revoke-user.js', 'utf8')
    .replace("'../_utils.js'", `'${utilsUrl}'`).replace("'../_drive.js'", `'${driveUrl}'`).replace("'../_purge.js'", `'${purgeUrl}'`).replace("'../_ft-block.js'", `'${ftBlockUrl}'`)));
const u = await import(utilsUrl);
const purge = await import(purgeUrl);

const sql = new DatabaseSync(':memory:');
sql.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT, first_name TEXT, mi TEXT, last_name TEXT, suffix TEXT, email TEXT, status TEXT, user_type TEXT, batch_id TEXT, training_start_date TEXT, password TEXT, created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE heartbeats (username TEXT PRIMARY KEY, full_name TEXT, batch_id TEXT, user_type TEXT, current_case TEXT, last_seen TEXT);
CREATE TABLE deleted_users (username TEXT, user_type TEXT, batch_id TEXT, email TEXT, full_name TEXT, deleted_by TEXT, deleted_at TEXT);
CREATE TABLE activity_log (id INTEGER PRIMARY KEY AUTOINCREMENT, actor_username TEXT, actor_batch TEXT, action TEXT, details TEXT, timestamp TEXT DEFAULT (datetime('now')));
CREATE TABLE site_state (id INTEGER PRIMARY KEY, locked INTEGER, locked_by_batch TEXT, paused INTEGER, updated_at TEXT);
CREATE TABLE submissions (id INTEGER PRIMARY KEY AUTOINCREMENT, trainee_username TEXT, trainee_name TEXT, activity_title TEXT, status TEXT, score INTEGER, submitted_at TEXT);
CREATE TABLE simulator_results (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT, full_name TEXT, simulator TEXT, scenario TEXT, score INTEGER, summary TEXT, created_at TEXT);
CREATE TABLE calsim_records (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT, track TEXT, scenario TEXT, score INTEGER, updated_at TEXT);
CREATE TABLE gcal_drafts (username TEXT, track TEXT, data TEXT, updated_at TEXT);
CREATE TABLE gcal_reviews (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT, track TEXT, status TEXT, score INTEGER, created_at TEXT);
CREATE TABLE trainee_topic_access (trainee_username TEXT, topic_key TEXT, status TEXT);
INSERT INTO site_state VALUES (1, 0, NULL, 0, NULL);
INSERT INTO users (username, first_name, last_name, email, status, user_type, batch_id) VALUES
 ('matt','Matt','Gan','m@x','Approved','Admin','B1'),
 ('ana','Ana','Reyes','a@x','Approved','Trainee','B101026'),
 ('ben','Ben','Cruz','b@x','Approved','Trainee','B101026');
INSERT INTO heartbeats VALUES ('ana','Ana Reyes','B101026','Trainee',NULL,datetime('now')),
 ('matt','Matt Gan','B1','Admin',NULL,datetime('now'));
INSERT INTO submissions (trainee_username, trainee_name, activity_title, status, score, submitted_at) VALUES
 ('ana','Ana Reyes','Day 1 activity','Graded',88,datetime('now')),
 ('ben','Ben Cruz','Day 1 activity','Graded',75,datetime('now'));
INSERT INTO simulator_results (username, full_name, simulator, scenario, score, summary, created_at) VALUES
 ('ana','Ana Reyes','Email Workspace','CM inbox',91,'ok',datetime('now')),
 (NULL,'ana reyes','Docket System','Harlow',70,'ok',datetime('now')),
 ('ben','Ben Cruz','Email Workspace','CM inbox',64,'ok',datetime('now'));
INSERT INTO calsim_records (username, track, scenario, score, updated_at) VALUES ('ana','cm','Litigation week',80,datetime('now'));
INSERT INTO gcal_drafts VALUES ('ana','cm','{}',datetime('now'));
INSERT INTO gcal_reviews (username, track, status, score, created_at) VALUES ('ana','cm','final',85,datetime('now'));
INSERT INTO trainee_topic_access VALUES ('ana','CM TRAINING','Approved'),('ben','CM TRAINING','Approved');
UPDATE users SET password = 'pbkdf2:100000:salt:HASHVALUE';`);

const stmt = (q) => { let a = []; const o = { bind: (...x) => { a = x; return o; },
    run: async () => { const r = sql.prepare(q).run(...a); return { meta: { changes: Number(r.changes || 0) } }; },
    first: async () => sql.prepare(q).get(...a) || null, all: async () => ({ results: sql.prepare(q).all(...a) }) }; return o; };

// The course's own KV: Ana's progress and her trainer's feedback, and Ben's beside them.
const kvData = new Map([
    ['cm:trainee:t-ana', { id: 't-ana', name: 'Ana Reyes', batch: 'B101026', dayProgress: { 1: { done: true, score: 88 } }, lastActive: '2026-10-20T00:00:00Z' }],
    ['cm:feedback:t-ana', { days: { 1: { rating: 'Strong', status: 'sent' } } }],
    ['cm:trainee:t-ben', { id: 't-ben', name: 'Ben Cruz', batch: 'B101026', dayProgress: { 1: { done: true, score: 75 } } }],
    // every family of hers, sub-keyed ones too (CM's actup:<id>:<activity>, backup:<id>:<time>, checkin:<date>:<id>, the -admin
    // families, uid:<portalUid>, the alias for her id now) — and a trainee whose id merely starts like hers, whose keys stay
    ['cm:actup:t-ana:act1', { name: 'release.pdf' }], ['cm:backup:t-ana:1700000000', { v: 1 }], ['cm:checkin:2026-11-01:t-ana', { timeIn: '9:00' }],
    ['cm:trainee-admin:t-ana', { note: 'x' }], ['cm:feedback-admin:t-ana', { note: 'y' }], ['cm:drivework:t-ana', { g: 1 }],
    ['cm:uid:u77', { id: 't-ana', name: 'Ana Reyes' }], ['cm:trainee-alias:ana-reyes--b101026', 't-ana'],
    ['cm:trainee:t-ana2', { id: 't-ana2', name: 'Anna Ng', batch: 'B101026' }], ['cm:actup:t-ana2:act1', { name: 'keep.pdf' }], ['cm:uid:u88', { id: 't-ana2' }],
    // EA / PA's prefix is '': a key of hers there would be 'feedback:t-ana'; a CM key is never read as EA's
    ['cm:access:blocked', { ids: {} }]
]);
kvData.get('cm:trainee:t-ana').portalUid = 'u77';
const kv = {
    list: async ({ prefix, cursor }) => ({ keys: [...kvData.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true, cursor: null }),
    get: async (k) => (kvData.has(k) ? kvData.get(k) : null),
    delete: async (k) => { kvData.delete(k); }
};
// Google Drive set up: a service account (a real RSA key, made here) and Google stood in for
const { privateKey } = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const pem = '-----BEGIN PRIVATE KEY-----\n' + Buffer.from(await crypto.subtle.exportKey('pkcs8', privateKey)).toString('base64') + '\n-----END PRIVATE KEY-----';
const env = { DB: { prepare: stmt }, TRAINING_DB: { prepare: stmt }, COURSE_KV: kv, SESSION_SECRET: 'test-secret',
    GDRIVE_SA_EMAIL: 'sa@p.iam.gserviceaccount.com', GDRIVE_SA_KEY: pem, GDRIVE_ARCHIVE_FOLDER: 'SHARED', GDRIVE_RECORDS_FOLDER: 'RECORDS' };
const uploads = []; let folders = 0, failPdf = false;
globalThis.fetch = async (url, init = {}) => {
    const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
    url = String(url);
    if (url === 'https://oauth2.googleapis.com/token') return J({ access_token: 'tok' });
    if (url.startsWith('https://www.googleapis.com/drive/v3/files?q=')) return J({ files: [] });
    if (url.startsWith('https://www.googleapis.com/drive/v3/files?')) { folders++; return J({ id: 'f' + folders, webViewLink: 'https://drive/f' + folders }); }
    if (url.startsWith('https://www.googleapis.com/upload/drive/v3/files')) {
        const raw = Buffer.from(init.body instanceof Uint8Array ? init.body : new TextEncoder().encode(String(init.body)));
        const meta = JSON.parse(/\{"name":.*?"parents":\[.*?\]\}/.exec(raw.toString('latin1'))[0]);
        if (failPdf && /\.pdf$/.test(meta.name)) return J({ error: { message: 'storage quota' } }, 403);
        uploads.push({ meta, raw }); return J({ id: 'u' + uploads.length, webViewLink: 'https://drive/file/' + uploads.length });
    }
    throw new Error('unexpected fetch ' + url);
};

const failures = [];
const check = (ok, m) => { console.log((ok ? 'PASS ' : 'FAIL ') + m); if (!ok) failures.push(m); };
const cookieFor = async (username, userType, batchId = 'B1') => 'lsh_session=' + await u.createSessionToken({ username, userType, fullName: username, batchId }, env.SESSION_SECRET);
const req = (cookie, body) => new Request('https://p/api/x', { method: 'POST', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const read = async (res) => ({ status: res.status, body: await res.json().catch(() => ({})) });
const one = (q, ...a) => sql.prepare(q).get(...a);
const idOf = (username) => (one(`SELECT id FROM users WHERE username = ?`, username) || {}).id;
const trainer = await cookieFor('matt', 'Admin');
const post = async (body) => read(await revoke.onRequestPost({ request: req(trainer, body), env }));
const finish = async (r, userId) => { for (let n = 0; r.status === 200 && r.body.more && n < 50; n++) r = await post({ userId }); return r; };

const ana = idOf('ana');
let r = await post({ userId: ana });
check(r.status === 200 && r.body.needsPdf && !r.body.needsBackup, `with the Drive set up, the first step hands the record back for its PDF: ${r.status} ${r.body.error || ''}`);
check(uploads.some(x => /\.json$/.test(x.meta.name)) && uploads.some(x => /\.csv$/.test(x.meta.name)), 'the full record (JSON and CSV) is already on the Drive');
check(r.body.records && r.body.records.account && r.body.records.account.username === 'ana' && !('password' in r.body.records.account), 'the record handed to the browser has no password');
check(!uploads.some(x => x.raw.toString('latin1').includes('HASHVALUE')), 'and no password reached the Drive');
check(!!idOf('ana'), 'nothing is deleted while the PDF is still to come');

r = await post({ userId: ana, pdf: 'not base64!' });
check(r.status === 400 && !!idOf('ana'), 'a PDF that is not base64 is refused, and nothing is deleted');
failPdf = true;
const pdfBytes = Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3 Ana Reyes - B101026\n%%EOF', 'latin1');
r = await post({ userId: ana, pdf: pdfBytes.toString('base64') });
check(r.status === 502 && /nothing was deleted/.test(r.body.error || '') && !!idOf('ana'), 'a PDF the Drive refuses deletes nothing');
failPdf = false;
r = await post({ userId: ana, pdf: pdfBytes.toString('base64') });
check(r.status === 200 && r.body.more && r.body.step === 'account', `the PDF filed, the revoke goes on to the deleting: ${r.status} ${r.body.error || ''}`);
const pdfUp = uploads.find(x => /\.pdf$/.test(x.meta.name));
check(pdfUp && pdfUp.meta.name === 'Ana Reyes - B101026.pdf', `it is named "<First Last> - <Batch>.pdf": ${pdfUp && pdfUp.meta.name}`);
check(pdfUp && pdfUp.meta.parents[0] === 'RECORDS', 'in the trainee-records folder (GDRIVE_RECORDS_FOLDER)');
check(pdfUp && pdfUp.raw.includes(pdfBytes) && /Content-Type: application\/pdf/.test(pdfUp.raw.toString('latin1')), 'byte for byte, as a PDF');
r = await finish(r, ana);
check(r.status === 200 && r.body.done && /drive\/file/.test(r.body.pdf || ''), 'the revoke finishes and gives the PDF\'s link');
check(!idOf('ana'), 'and the account is gone');

const ben = idOf('ben');
r = await post({ userId: ben });
check(r.body.needsPdf, 'Ben: the record handed back for its PDF');
r = await finish(await post({ userId: ben, pdfFailed: true }), ben);
check(r.status === 200 && r.body.done && r.body.pdfMissing && !r.body.pdf, 'a browser that couldn\'t make the PDF: the revoke still finishes (the full record is on the Drive) and says so');
check(uploads.filter(x => /\.pdf$/.test(x.meta.name)).length === 1, 'and no PDF was filed for him');

const d = await import(driveUrl);
check(d.recordsPdfName({ first_name: 'Mary Noime', last_name: 'Llegado', batch_id: 'B111626' }) === 'Mary Noime Llegado - B111626.pdf', 'the name is the first and last name, then the batch');
check(d.recordsPdfName({ first_name: 'A/B', last_name: 'C:D', batch_id: null }) === 'AB CD - No batch.pdf', 'with what a file name can\'t hold taken out');

if (failures.length) { console.error(`\n${failures.length} check(s) failed.`); process.exit(1); }
console.log('\nRevoke PDF test passed (the record is on the Drive, then its PDF, "<First Last> - <Batch>.pdf", and only then is anything deleted).');
