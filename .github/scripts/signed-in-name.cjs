// "Signed in as: <name>" at the foot of Master Control's sidebar (app.js applySessionUI) was written into the page as HTML with
// the account's name in it as is. A name is what the person typed when they registered (registration.html), so a name with
// markup in it (<img src=x onerror=…>) ran as script in their own page. It is now escaped like every other name app.js shows.
// Checks: an admin whose name holds markup sees it as text in the footer, nothing in it runs, and the footer's Log Out still works.
// Usage: node .github/scripts/signed-in-name.cjs   (from the repository root; needs `npm i playwright`)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd();
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const NAME = 'Ann <img src=x onerror="window.__ran=1"> Trainer';
const ME = { username: 'ann', fullName: NAME, userType: 'Admin' };
const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    const send = (o, code) => { res.writeHead(code || 200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return send({ success: true, user: ME });
    if (u.pathname.startsWith('/api/')) return send({ success: false, error: 'offline test' });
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
    const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 } });
    await ctx.route(x => !/^(localhost|127\.0\.0\.1)$/.test(x.hostname), r => r.abort());   // CDN scripts and fonts: not needed
    const page = await ctx.newPage();
    page.on('dialog', d => d.dismiss());
    await page.goto(base + '/app.js');
    await page.evaluate((s) => sessionStorage.setItem('LSH_SESSION_V1', JSON.stringify(s)), ME);
    await page.goto(base + '/core.html', { waitUntil: 'load' });
    await page.waitForTimeout(1200);
    const foot = await page.evaluate(() => {
        const el = document.getElementById('session-footer-admin');
        return el ? { text: el.innerText, imgs: el.querySelectorAll('img').length, logout: !!el.querySelector('button[onclick="logoutSession()"]') } : null;
    });
    check(!!foot, 'Master Control has its signed-in footer');
    if (foot) {
        check(foot.text.includes(NAME), `the footer shows the name as typed, as text: ${JSON.stringify(foot.text.split('\n')[0])}`);
        check(foot.imgs === 0, 'no element is made from the name');
        check(foot.logout, 'the footer still has its Log Out button');
    }
    check(await page.evaluate(() => window.__ran === undefined), 'nothing in the name runs');
    await browser.close(); server.close();
    if (failures.length) { console.log(`\n${failures.length} failure(s).`); process.exit(1); }
    console.log('Signed-in name: all checks passed.');
})().catch(e => { console.error(e); process.exit(1); });
