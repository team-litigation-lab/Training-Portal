// 🎓 The Staff CLE completion report in a browser (staff-report.html): the table, filters, tiles and CSV agree; a name is never run as
// code; a part that fails shows no report instead of half of one; it fits a phone; the Staff CLE Index links to it for an admin only.
// Usage: node .github/scripts/staff-report.cjs   (from the repository root; needs `npm i playwright`; SHOTS=<dir> saves screenshots)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const failures = [], ck = (ok, m) => { if (!ok) failures.push(m); }; const ROOT = process.cwd();
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
const courses = [['ftstaff', 'Foundational Training', 8, 'lessons'], ['lvstaff', 'Lien Verification Training', 3, 'days'], ['cmstaff', 'Case Management Training', 5, 'days'], ['ilstaff', 'Immigration Law Training', null, 'days']].map(([id, label, days, unit]) => ({ id, label, days, unit, tracked: id !== 'ilstaff' }));
const R = (course, name, status, done, total, o = {}) => ({ course, name, batch: 'S1', username: name, account: 'active', status, done, total, unit: course === 'ftstaff' ? 'lessons' : 'days', average: null, checksOpen: [], completedAt: null, lastActive: null, assignedAt: null, ...o });
const ROWS = [R('ftstaff', 'Ana Cruz', 'completed', 8, 8, { average: 91, completedAt: '2026-12-10T12:00:00.000Z', lastActive: '2026-12-10T12:00:00.000Z' }), R('lvstaff', 'Ana Cruz', 'completed', 3, 3, { average: 88, completedAt: '2026-11-20T12:00:00.000Z' }),
    R('lvstaff', 'Ben Diaz', 'check-not-passed', 3, 3, { average: 74, checksOpen: [2] }), R('cmstaff', 'Ben Diaz', 'in-progress', 2, 5, { average: 80 }), R('ftstaff', 'Cy Eno', 'not-started', 0, 8, { assignedAt: '2026-12-01 08:00:00' }),
    R('ilstaff', 'Cy Eno', 'not-tracked', 0, null), R('cmstaff', '=cmd|<img src=x onerror="window.HACKED=1">', 'in-progress', 1, 5)];
let fail = false;
const server = http.createServer((q, s) => { const url = new URL(q.url, 'http://x'), send = (o, c = 200) => { s.writeHead(c, { 'Content-Type': 'application/json' }); s.end(JSON.stringify(o)); };
    if (url.pathname === '/api/staff-report') { const c = url.searchParams.get('courses'); if (!c) return send({ success: true, courses, generatedAt: '2026-12-29T12:00:00.000Z' }); if (fail && c.includes('ilstaff')) return send({ success: false, error: 'Course data could not be read.' }, 500); return send({ success: true, notes: [], rows: ROWS.filter(r => c.split(',').includes(r.course)) }); }
    if (url.pathname === '/api/topics') return send({ success: true, topics: [{ key: 'STAFF FOUNDATIONAL', name: 'Foundational Training (Staff)' }], access: [{ topic_key: 'STAFF FOUNDATIONAL', status: 'Approved' }], programs: ['STAFF FOUNDATIONAL'] });
    if (url.pathname.startsWith('/api/')) return send({ success: false, error: 'offline test' });
    const f = path.join(ROOT, url.pathname); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); s.end(fs.readFileSync(f)); });
(async () => {
    await new Promise(r => server.listen(0, r)); const base = `http://localhost:${server.address().port}`, b = await chromium.launch();
    const open = async (url, vp = { width: 1440, height: 900 }, userType = 'Admin') => { const c = await b.newContext({ viewport: vp, deviceScaleFactor: process.env.SHOTS ? 2 : 1, acceptDownloads: true, timezoneId: 'America/Los_Angeles' }); await c.addInitScript((t) => localStorage.setItem('LSH_SESSION_V1', JSON.stringify({ username: 'boss', fullName: 'Boss Ana', userType: t, batchId: 'S1' })), userType);
        const p = await c.newPage(); p.on('pageerror', e => failures.push(`${url}: page error: ${e.message}`)); await p.goto(base + url); return p; };
    const p = await open('/staff-report.html'); await p.waitForSelector('.sr-table');
    const rows = () => p.locator('.sr-table tbody tr').count(), tiles = async () => (await p.locator('.sr-tile b').allTextContents()).join();
    ck(await rows() === 7 && await tiles() === '4,2,2,1,1', `table ${await rows()}, tiles ${await tiles()}`);
    const text = await p.innerText('.sr-table'); ck(/8 of 8 lessons/.test(text) && /Knowledge Check to pass: Day 2/.test(text) && /Kept in their browser only/.test(text) && /Given access/.test(text), 'a row does not explain itself');
    ck(!(await p.evaluate(() => window.HACKED)), 'a name was run as code');
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/report.png' });
    await p.context().grantPermissions(['clipboard-read', 'clipboard-write']); await p.click('.sr-mail summary'); await p.click('#sr-script'); await p.waitForSelector('text=✓ Copied');
    ck((await p.evaluate(() => navigator.clipboard.readText())) === fs.readFileSync('staff-report-email.gs', 'utf8'), 'the email script is not copied whole'); if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/mail.png', fullPage: true });
    await p.selectOption('#sr-status', 'completed'); ck(await rows() === 2 && (await tiles()).startsWith('1,2,0'), 'status filter');
    await p.fill('#sr-from', '2026-12-01'); await p.fill('#sr-to', '2026-12-10'); ck(await rows() === 1, 'completed-between filter (the last day counts)');
    await p.emulateMedia({ media: 'print' }); ck(await p.isVisible('.sr-print') && /Completed from/.test(await p.innerText('#srPrint')) && !(await p.isVisible('.sr-filters')) && !(await p.isVisible('.sim-top')), 'the printed report should say what it covers and drop the controls'); if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/print.png' }); await p.emulateMedia({ media: 'screen' });
    await p.fill('#sr-from', ''); await p.fill('#sr-to', ''); await p.selectOption('#sr-status', ''); await p.fill('#sr-q', 'cmd');
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#sr-csv')]); const csv = fs.readFileSync(await dl.path(), 'utf8');
    ck(csv.split('\r\n').length === 2 && csv.includes(`"'=cmd|`), 'the CSV is not the rows on screen, or a name can run as a formula'); await p.fill('#sr-q', 'nobody'); ck(/Nobody matches/.test(await p.innerText('#srList')), 'no message when nothing matches');
    const m = await open('/staff-report.html', { width: 390, height: 844 }); await m.waitForSelector('.sr-table'); ck(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'scrolls sideways on a phone'); if (process.env.SHOTS) await m.screenshot({ path: process.env.SHOTS + '/phone.png' });
    fail = true; const e = await open('/staff-report.html'); await e.waitForSelector('text=could not be read'); ck(await e.locator('.sr-table').count() === 0, 'half a report is shown when a part fails'); fail = false;
    const link = (x) => x.locator('a[href="/staff-report.html"]').count();
    const a = await open('/programs.html?index=staff'); await a.waitForSelector('.topic-group'); ck(await link(a) === 1, 'an admin has no link on the Staff CLE Index'); if (process.env.SHOTS) await a.screenshot({ path: process.env.SHOTS + '/index.png' });
    const t = await open('/programs.html?index=staff', undefined, 'Trainee'); await t.waitForSelector('.topic-group'); ck(await link(t) === 0, 'staff see the report link');
    await b.close(); server.close(); if (failures.length) { console.error('Staff report page FAILED:\n - ' + failures.join('\n - ')); process.exit(1); } console.log('Staff report page: table, filters, print, CSV, phone, and its link on the Staff CLE Index.');
})().catch(e => { console.error(e); process.exit(1); });
