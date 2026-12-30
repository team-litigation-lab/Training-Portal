// 👁 The LSH Staff sign-in and its read-only view, in a browser (staff-login.html, staff-view.js, portal-nav.js staffHtml).
// Checks:
//   - the Trainee sign-in, the Admin sign-in and the main page link to the LSH Staff sign-in; it signs in as 'Staff' and lands on
//     the staff view (core.html); a plain trainee is shown the server's "isn't marked Staff" message and stays signed out;
//   - Master Control in the staff view: the "👁 Staff view (read-only)" badge; the menu has Grades & Progress, Attendance and
//     Online & Activity and none of People & Access, Referrals, Broadcast & Ping, AI Usage; Online & Activity opens Who's Online
//     with no Server Logs, and the panel tabs are only the watching ones;
//   - Trainee Monitoring: the badge, the data, and no Archive / Restore / Save to Drive; Attendance: the badge, every box turned off,
//     no "Mark the rest Present"; nothing in the staff view writes (no POST, PUT, PATCH or DELETE leaves the page);
//   - an admin's Master Control is unchanged (People & Access and Archive batch still there, no badge);
//   - Trainee Monitoring and Attendance opened in a new tab by a staff member ask /api/me and stay; a staff view signed out after
//     8 hours without activity, or no longer ticked Staff, goes back to the Staff sign-in, which says why (an admin to the Admin sign-in,
//     which says so too).
// SHOTS=<dir> also saves the sign-in page and the staff view at 1366×768.
// Usage: node .github/scripts/staff-view.cjs   (from the repository root; needs `npm i playwright`)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd();
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const STAFF = { username: 'stella', fullName: 'Stella Staff', userType: 'Trainee', batchId: 'B100126', staffView: true };
const ADMIN = { username: 'ann', fullName: 'Ann Trainer', userType: 'Admin' };
const today = new Date().toISOString().slice(0, 10);
const PROGRESS = { success: true, connected: true, programs: [{ id: 'ft', label: 'Standard Foundational Training' }], program: 'ft', archivedBatches: [], simulators: { byId: {}, byName: {} }, portalWork: { byId: {}, byName: {} }, calsim: {}, accountNames: {},
    trainees: [{ id: 'tina-trainee--b100126', name: 'Tina Trainee', batch: 'B100126', program: 'ft', programLabel: 'Standard Foundational Training', status: 'Approved', daysDone: 3, daysTotal: 8, kcAvg: 88, practiceAvg: 90, days: {} }], traineeFeedback: [] };
const ATTENDANCE = { success: true, connected: true, programs: [{ id: 'ft', label: 'Standard Foundational Training' }], program: 'ft', date: today, lessons: [],
    batches: [{ batch: 'B100126', key: 'b100126', trainees: [{ id: 'tina-trainee--b100126', name: 'Tina Trainee' }], record: null, day: 3, training: '', checkins: {} }] };
let writes = [], loginBody = null, me = null, refuse = 0;   // me: what /api/me answers; refuse: 401 (idle) or 403 (unticked) on the staff reads and beats
const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    const send = (o, code) => { res.writeHead(code || 200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/login') {
        let b = ''; req.on('data', c => { b += c; }); req.on('end', () => {
            loginBody = JSON.parse(b || '{}');
            if (loginBody.username === 'stella' && loginBody.portalMode === 'Staff') return send({ success: true, user: { ...STAFF } });
            send({ success: false, code: 'NOT_STAFF', error: "This account isn't marked Staff. Ask an admin to tick Staff for you." }, 403);
        });
        return;
    }
    if (u.pathname.startsWith('/api/') && req.method !== 'GET' && !['/api/heartbeat', '/api/logout'].includes(u.pathname)) writes.push(req.method + ' ' + u.pathname);
    if (u.pathname === '/api/me') return me ? send({ success: true, user: me }) : send({ success: false, code: 'NOT_AUTHENTICATED' }, 401);
    if (refuse === 401 && ['/api/program-progress', '/api/attendance', '/api/heartbeat'].includes(u.pathname)) return send({ success: false, code: 'SESSION_EXPIRED', idle: true, error: 'You were signed out of the staff view after 8 hours without activity. Sign in again to carry on.' }, 401);
    if (refuse === 403 && ['/api/program-progress', '/api/attendance'].includes(u.pathname)) return send({ success: false, error: 'Admin access required.' }, 403);
    if (u.pathname === '/api/program-progress') return send(PROGRESS);
    if (u.pathname === '/api/attendance') return send(ATTENDANCE);
    if (u.pathname === '/api/heartbeat' && req.method === 'GET') return send([{ username: 'tina', full_name: 'Tina Trainee', batch_id: 'B100126', user_type: 'Trainee', current_case: 'Dashboard', last_seen: new Date().toISOString() }]);
    if (u.pathname === '/api/activity-logs') return send({ success: true, logs: [] });
    if (u.pathname.startsWith('/api/')) return send({ success: false, error: 'offline test' });
    let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
const failures = [];
const check = (ok, m) => { console.log((ok ? 'PASS ' : 'FAIL ') + m); if (!ok) failures.push(m); };
const SHOTS = process.env.SHOTS || '';
(async () => {
    await new Promise(r => server.listen(Number(process.env.PORT) || 0, r));   // (PORT: a fixed port when several runs share a machine)
    const base = `http://localhost:${server.address().port}`;
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const errors = [];
    const ctxAs = async (who) => {
        const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
        if (!process.env.CDN) await ctx.route(x => !/^(localhost|127\.0\.0\.1)$/.test(x.hostname), r => r.abort());   // CDN scripts and fonts: not needed (CDN=1 for true-to-life screenshots)
        if (who) await ctx.addInitScript((s) => { try { if (!sessionStorage.getItem('LSH_SESSION_V1')) sessionStorage.setItem('LSH_SESSION_V1', s); } catch (e) {} }, JSON.stringify(who));
        return ctx;
    };
    const open = async (ctx, p) => {
        const page = await ctx.newPage();
        page.on('pageerror', e => errors.push(`${p}: ${e.message}`));
        page.on('dialog', d => d.dismiss());
        await page.goto(base + p, { waitUntil: 'load' });
        await page.waitForTimeout(1200);
        return page;
    };
    const visible = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].some(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; }), sel);

    // 1. The way in: every sign-in page and the main page link to it; it signs in as Staff and lands on the staff view
    let ctx = await ctxAs(null);
    for (const p of ['/trainee-login.html', '/admin-login.html', '/index.html']) {
        const page = await open(ctx, p);
        check(await visible(page, 'a[href="/staff-login.html"]'), `${p} shows the way to the LSH Staff sign-in`);
        await page.close();
    }
    let page = await open(ctx, '/staff-login.html');
    check(/LSH Staff Log In/.test(await page.textContent('h2')) && await visible(page, '.role-badge'), 'the LSH Staff sign-in names itself');
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'staff-login-1366x768.png') });
    await page.fill('#login-username', 'tina'); await page.fill('#login-password', 'whatever-1');
    await page.click('.auth-submit'); await page.waitForTimeout(800);
    check(/isn't marked Staff\. Ask an admin to tick Staff for you\./.test(await page.textContent('#auth-login-msg')), 'a plain trainee is told the account isn\'t marked Staff');
    check(loginBody && loginBody.portalMode === 'Staff', `the Staff sign-in sends portalMode 'Staff' (${loginBody && loginBody.portalMode})`);
    check(!(await page.evaluate(() => sessionStorage.getItem('LSH_SESSION_V1'))), 'a refused staff sign-in stores no session');
    await page.fill('#login-username', 'stella');
    await page.click('.auth-submit');
    await page.waitForURL('**/core.html', { timeout: 6000 }).catch(() => {});
    check(new URL(page.url()).pathname === '/core.html', `a Staff sign-in lands on the staff view (ended on ${new URL(page.url()).pathname})`);
    await ctx.close();

    // 2. Master Control in the staff view
    writes = [];
    ctx = await ctxAs(STAFF);
    page = await open(ctx, '/core.html');
    check(new URL(page.url()).pathname === '/core.html', 'the staff view stays on Master Control');
    check(await visible(page, '.lsh-staff-badge') && /Staff view \(read-only\)/.test(await page.textContent('#classification-bar')), 'the "👁 Staff view (read-only)" badge is in the top bar');
    check(await visible(page, '#nav-admin-grades') && await visible(page, '#admin-nav a[href="/attendance.html"]') && await visible(page, '#admin-nav [data-mc="online-activity"]'), 'the staff menu has Grades & Progress, Attendance and Online & Activity');
    for (const sel of ['#admin-nav [data-mc="people"]', '#admin-nav a[href="/referrals.html"]', '#admin-nav [data-mc="announce"]', '#admin-nav a[href="/api/ai-usage"]'])
        check(!(await visible(page, sel)), `the staff menu hides ${sel}`);
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'staff-view-grades-1366x768.png') });
    await page.click('#admin-nav [data-mc="online-activity"]'); await page.waitForTimeout(900);
    check(await visible(page, '#admin-dash-monitoring') && /Tina Trainee/.test(await page.textContent('#monitoring-online-list')), 'Online & Activity opens Who\'s Online for the staff view');
    check(!(await visible(page, '#admin-dash-monitoring [onclick^="openServerLogs"]')), 'Server Logs is hidden in the staff view');
    const tabs = await page.evaluate(() => [...document.querySelectorAll('.mc-tabs .mc-tab, .pa-subtab, .mc-home')].filter(t => t.getBoundingClientRect().width > 0).map(t => t.textContent.trim()));
    check(tabs.some(t => /Activity Logs/.test(t)) && !tabs.some(t => /Users|Approvals|Broadcast|Access|Overview|Dashboard|Referrals|Atlas/.test(t)), `only the watching tabs show in the staff view: ${tabs.join(' | ')}`);
    await page.click('[data-oa-tab="activity-logs"]'); await page.waitForTimeout(700);
    check(await visible(page, '#admin-dash-activity-logs') && /No activity logs/.test(await page.textContent('#activity-logs-list')), 'Activity Logs opens for the staff view (without the admins\' account list)');
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'staff-view-online-1366x768.png') });
    await page.close();

    // 3. Trainee Monitoring and Attendance, read-only
    page = await open(ctx, '/progress.html');
    check(new URL(page.url()).pathname === '/progress.html' && await visible(page, '.lsh-staff-note'), 'Trainee Monitoring opens with the staff badge');
    check(await visible(page, '.pn-staff-badge') && !(await visible(page, '.sim-nav a[href="/system.html"]')) && !(await visible(page, '.sim-nav a[href="/referrals.html"]')), 'the top bar is the staff bar (no System Management, no Referrals)');
    check(/Tina Trainee|B100126/.test(await page.textContent('#app')), 'Trainee Monitoring shows the trainees');
    check(!(await visible(page, '.pg-arch-btn')) && !(await visible(page, 'button[onclick^="restoreBatch"]')), 'no Archive batch or Restore in the staff view');
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'staff-view-monitoring-1366x768.png') });
    await page.close();
    page = await open(ctx, '/attendance.html');
    check(new URL(page.url()).pathname === '/attendance.html' && await visible(page, '.lsh-staff-note'), 'Attendance opens with the staff badge');
    const boxes = await page.evaluate(() => [...document.querySelectorAll('.at-batch input, .at-batch select')].map(el => el.disabled));
    check(boxes.length > 0 && boxes.every(Boolean), `every attendance box is turned off in the staff view (${boxes.filter(Boolean).length}/${boxes.length})`);
    check(!(await visible(page, 'button[onclick^="At.allPresent"]')), 'no "Mark the rest Present" in the staff view');
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'staff-view-attendance-1366x768.png') });
    await page.close();
    check(writes.length === 0, `nothing in the staff view writes: ${writes.join(', ')}`);
    await ctx.close();

    // 4. An admin's view is unchanged
    ctx = await ctxAs(ADMIN);
    page = await open(ctx, '/core.html');
    check(await visible(page, '#admin-nav [data-mc="people"]') && await visible(page, '#admin-nav [data-mc="announce"]') && !(await visible(page, '.lsh-staff-badge')), 'an admin still has People & Access and Broadcast & Ping, and no staff badge');
    await page.close();
    page = await open(ctx, '/progress.html');
    check(await visible(page, '.pg-arch-btn') && !(await visible(page, '.lsh-staff-note')), 'an admin still has Archive batch on Trainee Monitoring');
    await page.close(); await ctx.close();

    // 5. A new tab (no copy of the session in it) asks /api/me, as core.html does, and stays; it isn't sent to the Admin sign-in
    me = STAFF;
    for (const p of ['/progress.html', '/attendance.html']) {
        ctx = await ctxAs(null); page = await open(ctx, p); await page.waitForTimeout(800);
        check(new URL(page.url()).pathname === p && await visible(page, '.lsh-staff-note'), `${p} opened in a new tab by a staff member stays, as the staff view (ended on ${new URL(page.url()).pathname})`);
        await ctx.close();
    }
    me = null;

    // 6. Signed out after 8 hours without activity, or no longer ticked Staff: back to the Staff sign-in, which says why
    const backTo = async (p, code, why, said) => {
        refuse = code; ctx = await ctxAs(STAFF); page = await open(ctx, p);
        await page.waitForURL('**/staff-login.html**', { timeout: 8000 }).catch(() => {});
        // (settled: a second refused beat already in flight may load the same address once more)
        await page.waitForFunction(() => document.readyState === 'complete' && /\S/.test((document.getElementById('auth-login-msg') || {}).textContent || ''), null, { timeout: 5000 }).catch(() => {});
        await page.waitForTimeout(300);
        const at = new URL(page.url());
        check(at.pathname === '/staff-login.html' && at.searchParams.get('why') === why && at.searchParams.get('next') === p, `a staff view refused ${code} on ${p} goes to the Staff sign-in saying why (ended on ${at.pathname}${at.search})`);
        check(said.test(await page.textContent('#auth-login-msg').catch(() => '')) && await visible(page, '#auth-login-msg'), `the Staff sign-in says why (${why})`);
        check(!(await page.evaluate(() => sessionStorage.getItem('LSH_SESSION_V1'))), 'the old copy of the staff session is dropped');
        await ctx.close(); refuse = 0;
    };
    await backTo('/progress.html', 401, 'idle', /8 hours without activity/);
    await backTo('/attendance.html', 403, 'notstaff', /no longer marked Staff/);
    await backTo('/core.html', 401, 'idle', /8 hours without activity/);   // (core.html: its heartbeat is refused)
    // an admin refused on Trainee Monitoring still goes to the Admin sign-in
    refuse = 401; ctx = await ctxAs(ADMIN); page = await open(ctx, '/progress.html');
    await page.waitForURL('**/admin-login.html**', { timeout: 8000 }).catch(() => {});
    await page.waitForFunction(() => document.readyState === 'complete' && /\S/.test((document.getElementById('auth-login-msg') || {}).textContent || ''), null, { timeout: 5000 }).catch(() => {});
    { const at = new URL(page.url());
      check(at.pathname === '/admin-login.html' && at.searchParams.get('why') === 'idle' && at.searchParams.get('next') === '/progress.html', `an admin signed out after 8 idle hours on Trainee Monitoring goes to the Admin sign-in saying why (ended on ${at.pathname}${at.search})`);
      check(/signed out after 8 hours without activity/.test(await page.textContent('#auth-login-msg').catch(() => '')) && !(await page.evaluate(() => sessionStorage.getItem('LSH_SESSION_V1'))), 'the Admin sign-in says the admin was signed out for being idle, and drops the old copy'); }
    await ctx.close(); refuse = 0;

    check(errors.length === 0, `no page errors: ${errors.join(' | ')}`);
    await browser.close(); server.close();
    if (failures.length) { console.log(`\n${failures.length} failure(s)`); process.exit(1); }
    console.log('Staff view: the LSH Staff sign-in on every sign-in page, a read-only view with its badge, no write control, admins unchanged.');
})().catch(e => { console.error(e); process.exit(1); });
