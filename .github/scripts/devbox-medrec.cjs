// LSH Devbox, the medical records request sites (Nexus Request and Nexus Retrieve): all ten practice tasks can be done through the screens, a wrong
// provider, authorization, date, invoice or request never counts, and each site saves one score. Their pages are drawn at three widths by
// devbox-portals.cjs, with the other records sites.
// Usage: node .github/scripts/devbox-medrec.cjs   (from the repository root; needs `npm i playwright`; SHOTS=folder also takes pictures)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd(), URL_ = '/devbox/index.html', SHOTS = process.env.SHOTS || '';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
const failures = [], fail = m => failures.push(m), rows = [];
const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x');
    const body = await new Promise(r => { let b = ''; req.on('data', c => { b += c; }); req.on('end', () => r(b)); });
    const send = o => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return send({ success: true, user: { username: 'sitetest', fullName: 'Lei Abut', userType: 'Trainee', batchId: 'B250926' } });
    if (u.pathname === '/api/sim-results') {
        if (req.method !== 'POST') return send({ success: true, results: rows.slice(0, 1) });
        rows.unshift(Object.assign({ id: rows.length + 1 }, JSON.parse(body))); return send({ success: true });
    }
    if (u.pathname.startsWith('/api/')) return send({ success: true });
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { if (/devbox/.test(u.pathname)) fail('missing file ' + u.pathname); res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
// waits inside the page, behind any address change or redraw already queued there, so a busy computer cannot get ahead of it
const settle = p => p.evaluate(() => new Promise(r => setTimeout(() => requestAnimationFrame(() => setTimeout(r, 20)), 40)));
(async () => {
    await new Promise(r => server.listen(0, r));
    const base = `http://localhost:${server.address().port}`;
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const open = async width => {
        const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: SHOTS ? 2 : 1 });
        if (!SHOTS) await ctx.route(x => x.hostname !== 'localhost', r => r.abort());
        const page = await ctx.newPage(); page.setDefaultTimeout(5000);
        page.on('pageerror', e => fail(`page error at ${page.url().split('#')[1] || 'start'}: ${e.message}`));
        await page.goto(base + URL_, { waitUntil: 'load' }); await page.waitForSelector('#lab .gcards[data-g=medrec]', { state: 'attached' });
        return page;
    };
    const kit = async sys => {
        const p = await open(1360), t = { p }, name = 'Nexus ' + sys[0].toUpperCase() + sys.slice(1);
        t.go = async h => { await p.evaluate(h => { location.hash = h; }, h ? `${sys}-${h}` : sys); await settle(p); };
        t.act = async (a, x = '') => { await p.locator(`#lab [data-a="${a}"]${x}`).first().click(); await settle(p); };
        t.fill = async o => { const at = await p.locator('#lab dialog[open]').count() ? 'dialog' : 'main'; for (const [k, v] of Object.entries(o)) { const e = p.locator(`#lab ${at} [name="${k}"]`).first(); if (await e.evaluate(x => x.tagName) === 'SELECT') await e.selectOption(v); else await e.fill(v); } };
        t.send = async f => { await p.locator(`#lab form[data-f="${f}"] button:not([type=button])`).last().click(); await settle(p); };
        t.done = async (k, yes) => { await settle(p); const l = await p.evaluate(s => window.CMSLab.state.did[s] || [], sys); if (l.includes(k) !== yes) fail(`${sys}: ${k} ${yes ? 'did not count' : 'counted with a wrong entry'}`); };
        t.shot = async n => { if (SHOTS) { await p.waitForTimeout(200); await p.screenshot({ path: `${SHOTS}/${sys}-${n}.png` }); } };
        t.close = async () => { for (let i = 0; i < 40 && !rows.some(r => r.scenario === name); i++) await p.waitForTimeout(100); await p.context().close(); };
        return t;
    };
    const request = async () => {
        const t = await kit('request'), { p } = t, attach = async k => { await t.act('rqpick'); await t.act('rqset', `[data-k="${k}"]`); };
        await t.go(''); await t.shot('home'); await t.fill({ n: 'magnolia' }); await t.send('rqfind'); if (await p.locator('#lab .rqt tbody tr').count() !== 2) fail('request: magnolia should find two providers'); await t.shot('results');
        const order = async (prov, dob, file) => { await t.go('form-' + prov); await t.fill({ fn: 'Yesenia', ln: 'Navarro', dob, type: 'EMS Billing and Patient Care Reports', scope: 'Complete record for the dates below', s: '2026-05-12', e: '2026-05-12' }); if (file === 'now' && prov === 'mag') await t.shot('form'); await t.send('rqnext'); await attach(file); if (file === 'now' && prov === 'mag') await t.shot('upload'); await t.act('rqsend'); };
        for (const [a, b, c] of [['magtx', '1988-04-18', 'now'], ['mag', '1988-04-19', 'now'], ['mag', '1988-04-18', 'old'], ['mag', '1988-04-18', 'yol'], ['mag', '1988-04-18', 'blank'], ['mag', '1988-04-18', 'let']]) { await order(a, b, c); await t.done('send', false); }
        await t.shot('returned'); await order('mag', '1988-04-18', 'now'); await t.done('send', true);
        await t.go('resubmit-20416641'); await attach('old'); await t.act('rqresend'); await t.done('fix', false); await t.go('resubmit-20416641'); await attach('now'); await t.act('rqresend'); await t.done('fix', true);
        await t.go('requests-pending'); await t.shot('folders'); await p.check('#lab .pick[value="20417706"]'); await p.check('#lab .pick[value="20418233"]'); await t.act('rqadd'); await t.shot('cart'); await t.act('rqpay'); await t.done('pay', false);
        for (const i of ['20417706', '20418233']) { await t.go('view-' + i); await t.act('rqunpay'); } await t.go('view-20417706'); await t.shot('view'); await t.act('rqone'); await t.act('rqpay'); await t.done('pay', true); await t.shot('receipt');
        await t.go('view-20412850'); await t.act('rqdown'); await t.done('down', false); await t.go('view-20417706'); await t.act('rqdown'); await t.done('down', true);
        await t.go('view-20415090'); await t.act('rqinvoice'); if (!/01\/10\/2024/.test(await p.innerText('#lab dialog'))) fail('request: the wrong dates are not on the invoice'); await t.shot('invoice'); await t.act('shut');
        const report = async w => { await t.act('rqissue'); await t.fill({ w, x: 'The invoice covers 2024, before the accident.' }); await t.send('rqissue'); }; await report('Records are missing'); await t.done('issue', false); await report('Wrong dates of service'); await t.done('issue', true); await t.close();
    };
    const retrieve = async () => {
        const t = await kit('retrieve'), { p } = t;
        await t.go(''); await t.shot('list'); await t.act('rtopen', '[data-i="4306"]'); await t.shot('details'); await t.act('rtopen', '[data-i="4306"]');
        const order = async o => { await t.go('new'); await p.fill('#fs-n', 'cancer'); if (await p.locator('#rt-facs input').count() !== 3) fail('retrieve: cancer should find three facilities'); await p.check(`#rt-facs input[value="${o.f || '01842'}"]`); if (o.shot) await t.shot('step1'); await t.fill({ fn: 'Tanya', ln: 'Prescott', dob: '1979-03-14' });
            await t.act('rtpick', '[data-k=auth]'); await t.act('rtset', `[data-k="${o.k || 'onc'}"]`); await t.fill({ why: 'Attorney: litigation', rt0: 'Radiation Therapy Records', s0: o.s || '2023-11-01', e0: '2024-02-28' }); if (o.shot) await t.shot('step3'); if (!o.fresh) { await p.check('#lab [name=as][value=old]'); await t.fill({ case: '1182' }); } if (o.shot) { await p.evaluate(() => scrollTo(0, 1e6)); await t.shot('step4'); } await t.send('rtsend'); await p.waitForFunction(() => location.hash === '#retrieve'); };
        for (const o of [{ f: '01843' }, { f: '01920' }, { k: 'feb' }, { k: 'lor' }, { k: 'gcw' }, { s: '2023-01-01' }, { fresh: 1 }]) { await order(o); await t.done('place', false); } await order({ shot: 1 }); await t.done('place', true);
        const choose = async v => { await t.act('rtdo', '[data-i="4311"]'); await t.shot('choose'); await p.check(`#lab dialog input[value="${v}"]`); await t.send('rtdo'); }; await choose('sftp'); await t.done('deliver', false); await t.act('rtupg', '[data-i="4311"]'); await t.act('rtupy'); await t.done('deliver', true);
        await t.act('rtlet', '[data-i="4310"]'); await t.fill({ k: 'feb' }); await t.send('rtlet'); await t.done('letter', false); await t.shot('letter'); await t.fill({ k: 'gcw' }); await t.send('rtlet'); await t.done('letter', true);
        const more = async (i, a) => { await p.locator(`#lab .kb:has([data-i="${i}"]) summary`).click(); await t.act(a, `[data-i="${i}"]`); }; await more('4306', 'rtcx'); await t.act('rtcxy'); await t.done('dup', false); await more('4306', 'rtuncx'); await more('4309', 'rtcx'); await t.act('rtcxy'); await t.done('dup', true);
        const pick = async l => { for (const i of l) { await p.check(`#lab .rtsel[value="${i}"]`); await settle(p); } }; await pick(['4305', '4303']); await t.act('rtbinv'); await t.done('inv', false); await t.act('rtnone'); await pick(['4305', '4302']); await t.shot('bulk'); await t.act('rtbinv'); await t.done('inv', true); await t.go('case-1182'); await t.shot('case'); await t.close();
    };
    await Promise.all([request, retrieve].map(f => f().catch(e => fail(`${f.name}: ${e.message.split('\n').slice(0, 4).join(' ')}`))));
    for (const n of ['Request', 'Retrieve']) { const l = rows.filter(r => r.scenario === 'Nexus ' + n); if (l.length !== 1 || l[0].score !== 100 || l[0].simulator !== 'LSH Devbox') fail(`Nexus ${n}: expected one saved score of 100, got ${JSON.stringify(l.map(r => r.score))}`); }
    if (SHOTS) { const p = await open(1440); await p.click('#lab [data-use=medrec] summary'); await p.locator('.gcards[data-g=medrec]').scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await p.screenshot({ path: SHOTS + '/start.png' }); const q = await open(375); for (const h of ['request', 'request-form-mag', 'retrieve', 'retrieve-new']) { await q.evaluate(h => { location.hash = h; }, h); await q.waitForTimeout(200); await q.screenshot({ path: `${SHOTS}/phone-${h}.png` }); } }
    await browser.close(); server.close();
    if (failures.length) { console.error('LSH Devbox, medical records request sites:\n - ' + failures.join('\n - ')); process.exit(1); }
    console.log('LSH Devbox, medical records request sites: every task, wrong entry and score passed.');
})();
