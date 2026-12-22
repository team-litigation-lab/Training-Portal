// Master Control (core.html) opened in a new tab: a bookmark, a typed address, a restored browser.
// The tab has the signed cookie but no copy of the person in its own storage (setSession writes sessionStorage, which a new tab
// doesn't share). core.html used to send it straight to /admin-login.html, and the front door then sent the signed-in admin on to
// LSH Academy Index, so Master Control never opened from a fresh tab.
// Checks:
//   - signed in as an Admin (cookie only): a new tab at /core.html asks /api/me, keeps the answer and stays on Master Control;
//   - the same page opened from the signed-in tab's own context (a second tab) opens too;
//   - a Trainee's cookie goes to LSH Academy Index; signed out goes to the admin sign-in;
//   - a tab that already has the admin's copy opens Master Control without asking /api/me.
// Usage: node .github/scripts/core-new-tab.cjs   (from the repository root; needs `npm i playwright`)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd();
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const ANN = { username: 'ann', fullName: 'Ann Trainer', userType: 'Admin' };
const BOB = { username: 'bob', fullName: 'Bob Lee', userType: 'Trainee', batchId: 'B2' };
let me = null;   // who the cookie says is signed in (what /api/me answers)
let meCalls = 0;
const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    const send = (o, code) => { res.writeHead(code || 200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') { meCalls++; return me ? send({ success: true, user: me }) : send({ success: false, code: 'NOT_AUTHENTICATED' }, 401); }
    if (u.pathname.startsWith('/api/')) return send({ success: false, error: 'offline test' });
    const stub = (title) => { res.writeHead(200, { 'Content-Type': TYPES['.html'] }); res.end('<!doctype html><title>' + title + '</title>'); };
    if (u.pathname === '/admin-login.html') return stub('admin sign-in');
    if (u.pathname === '/programs.html') return stub('academy index');
    let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
const failures = [];
const check = (ok, m) => { console.log((ok ? 'PASS ' : 'FAIL ') + m); if (!ok) failures.push(m); };
(async () => {
    await new Promise(r => server.listen(Number(process.env.PORT) || 0, r));   // (PORT: a fixed port when several runs share a machine)
    const base = `http://localhost:${server.address().port}`;
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const fresh = async () => {
        const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 } });
        await ctx.route(x => !/^(localhost|127\.0\.0\.1)$/.test(x.hostname), r => r.abort());   // CDN scripts and fonts: not needed
        return ctx;
    };
    // Where a new tab at /core.html ends up (after any reload core.html does), and what the tab then holds.
    const open = async (ctx) => {
        const page = await ctx.newPage();
        page.on('dialog', d => d.dismiss());
        await page.goto(base + '/core.html', { waitUntil: 'load' }).catch(() => {});
        await page.waitForTimeout(1500);
        await page.waitForLoadState('load').catch(() => {});
        const where = new URL(page.url()).pathname;
        const held = await page.evaluate(() => sessionStorage.getItem('LSH_SESSION_V1')).catch(() => null);
        const shown = await page.evaluate(() => getComputedStyle(document.documentElement).visibility).catch(() => '');
        return { page, where, held: held ? JSON.parse(held) : null, shown };
    };

    // 1. An admin signed in (the cookie), a brand-new tab with nothing in it.
    me = ANN; meCalls = 0;
    let ctx = await fresh();
    let r = await open(ctx);
    check(r.where === '/core.html', `an admin's new tab stays on Master Control (ended on ${r.where})`);
    check(r.held && r.held.username === 'ann' && r.held.userType === 'Admin', 'the new tab keeps the admin from /api/me');
    check(r.shown === 'visible', 'Master Control is shown once the admin is known');
    check(meCalls >= 1, 'the new tab asked /api/me');
    // 2. A second tab in the same browser (new page, same context: the cookie, no shared sessionStorage).
    meCalls = 0;
    r = await open(ctx);
    check(r.where === '/core.html', `a second tab of the signed-in browser opens Master Control (ended on ${r.where})`);
    // 3. A tab that already has the admin's copy doesn't ask.
    meCalls = 0;
    const p3 = await ctx.newPage();
    await p3.goto(base + '/app.js'); await p3.evaluate((s) => sessionStorage.setItem('LSH_SESSION_V1', JSON.stringify(s)), ANN);
    await p3.goto(base + '/core.html', { waitUntil: 'load' }); await p3.waitForTimeout(800);
    check(new URL(p3.url()).pathname === '/core.html', 'a tab with the admin\'s copy opens Master Control');
    check(meCalls === 0, `a tab with the admin's copy doesn't ask /api/me first (asked ${meCalls})`);
    await ctx.close();

    // 4. A trainee's cookie: LSH Academy Index. 5. Signed out: the admin sign-in.
    me = BOB; ctx = await fresh(); r = await open(ctx);
    check(r.where === '/programs.html', `a trainee's new tab goes to LSH Academy Index (ended on ${r.where})`);
    await ctx.close();
    me = null; ctx = await fresh(); r = await open(ctx);
    check(r.where === '/admin-login.html', `a signed-out new tab goes to the admin sign-in (ended on ${r.where})`);
    await ctx.close();

    await browser.close(); server.close();
    if (failures.length) { console.log(`\n${failures.length} failure(s).`); process.exit(1); }
    console.log('Master Control in a new tab: all checks passed.');
})().catch(e => { console.error(e); process.exit(1); });
