// ⏳ The trainers' new-registrations button (portal.js ApprovalPopup) in a browser: it shows instead of a popup, opens the list, fades out once
// a trainer has looked, only for that trainer, and comes back for someone new. Usage: node .github/scripts/registration-button.cjs (needs playwright)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = process.cwd(), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
let me, pending, sent = [], failed = 0; const check = (ok, m) => { console.log((ok ? 'PASS ' : 'FAIL ') + m); if (!ok) failed++; };
const reg = (id, fullName) => ({ id, fullName, email: 'new@example.com', userType: 'Trainee', trainingStartDate: null, createdAt: '2026-12-30 08:00:00' });
const srv = http.createServer((q, r) => { let b = ''; q.on('data', (d) => { b += d; }); q.on('end', () => {
    const u = new URL(q.url, 'http://x'), j = (o) => { r.writeHead(200, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return j({ success: true, user: me });
    if (u.pathname === '/api/live') return j({ success: true, site: {}, alert: {}, pings: [], pending: u.searchParams.get('pending') ? pending : undefined });
    if (u.pathname === '/api/update-status') { const d = JSON.parse(b); sent.push(d); pending = pending.filter((x) => x.id !== d.userId); return j({ success: true }); }
    if (u.pathname === '/api/topics') return j({ success: true, topics: [], access: [], programs: [] });
    if (u.pathname.startsWith('/api/')) return j(u.pathname === '/api/users' ? [] : { success: true });
    const f = path.join(ROOT, u.pathname); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }); });
srv.listen(0, async () => {
    const base = 'http://localhost:' + srv.address().port, br = await chromium.launch(), c = await br.newContext({ viewport: { width: 1366, height: 768 } }), p = await c.newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
    const as = async (username, userType = 'Admin') => { me = { username, fullName: username + ' Reyes', userType, batchId: 'B010126' }; await p.goto(base + '/404-blank').catch(() => { }); await p.evaluate((s) => { sessionStorage.setItem('LSH_SESSION_V1', JSON.stringify(s)); }, me); await p.goto(base + '/programs.html'); await p.waitForFunction(() => typeof ApprovalPopup === 'object'); await poll(); };
    const poll = async () => { await p.evaluate(() => pollLive()); await p.waitForTimeout(150); };
    const B = '#lshApprovalButton', L = '#lshApprovalPopup';
    pending = [reg(1, 'Ana Cruz'), reg(2, 'Ben Diaz')];
    await as('mia'); check(await p.isVisible(B) && /2 new registrations/.test(await p.innerText(B)) && !await p.locator(L).count(), 'a trainer sees the button, and nothing opens by itself');
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + 'reg1.png' });
    await p.click(B); check(await p.locator(L + ' .lap-row').count() === 2, 'it opens the list'); if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + 'reg2.png' });
    await p.click(L + ' [data-id="1"] .lap-ok'); await p.waitForTimeout(200); check(sent.length === 1 && sent[0].userId === 1 && sent[0].newStatus === 'Approved' && await p.locator(L + ' .lap-row').count() === 1, 'approve works in the list');
    await p.keyboard.press('Escape'); check(!await p.locator(L).count() && await p.locator(B + '.gone').count() === 1, 'closing the list starts the fade'); await p.waitForTimeout(900); check(!await p.locator(B).count(), 'the button is gone');
    await poll(); await p.reload(); await p.waitForFunction(() => typeof ApprovalPopup === 'object'); await poll(); check(!await p.locator(B).count(), 'it stays gone for that trainer, on other pages too');
    await as('noel'); check(await p.isVisible(B) && /1 new registration$/.test((await p.innerText(B)).trim()), 'another trainer still has theirs');
    await as('mia'); pending.push(reg(3, 'Cara Lim')); await poll(); check(/1 new registration$/.test((await p.innerText(B)).trim()), 'someone new brings it back');
    pending = []; await poll(); await p.waitForTimeout(900); check(!await p.locator(B).count(), 'decided elsewhere: the button goes');
    pending = [reg(4, 'Dan Uy')]; await as('tess', 'Trainee'); check(!await p.locator(B).count(), 'a trainee never sees it');
    await as('noel'); await p.setViewportSize({ width: 390, height: 844 }); await poll(); check(await p.evaluate((b) => { const r = document.querySelector(b).getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }, B), 'on a phone it is inside the screen');
    check(!errs.length, 'no page errors ' + errs.join(' | '));
    await br.close(); srv.close(); process.exit(failed ? 1 : 0);
});
