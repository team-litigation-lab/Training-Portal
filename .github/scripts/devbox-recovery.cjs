// LSH Devbox, Nexus Recovery (the Medicare recovery site): the five practice tasks can be done through the screens, wrong entries never count, every
// request on a case can be sent once and shows on the case afterwards, a number that looks real is cleared, a settlement outside the three days voids the final amount,
// the practice cases can be put back, and one score is saved. Every page at three widths is checked by devbox-sites.cjs.
// Usage: node .github/scripts/devbox-recovery.cjs   (from the repository root; needs `npm i playwright`; SHOTS=folder also takes pictures)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd(), URL_ = '/devbox/index.html', SHOTS = process.env.SHOTS || '';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
const failures = [], fail = m => failures.push(m), rows = [];
const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x');
    const body = await new Promise(r => { let b = ''; req.on('data', c => { b += c; }); req.on('end', () => r(b)); });
    const send = o => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return send({ success: true, user: { username: 'recoverytest', fullName: 'Lei Abut', userType: 'Trainee', batchId: 'B250926' } });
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
        await page.goto(base + URL_, { waitUntil: 'load' }); await page.waitForSelector('#lab .gcards[data-g=sites]', { state: 'attached' });
        return page;
    };
    const kit = async sys => {
        const p = await open(1360), t = { p };
        t.go = async h => { await p.evaluate(h => { location.hash = h; }, `${sys}-${h}`); await settle(p); };
        t.act = (a, x = '') => p.locator(`#lab [data-a="${a}"]${x}`).first().click();
        t.fill = async (f, o) => { for (const [k, v] of Object.entries(o)) { const e = p.locator(`#lab form[data-f="${f}"] [name="${k}"]`).first(); if (await e.evaluate(x => x.tagName) === 'SELECT') await e.selectOption(v); else await e.fill(v); } };
        t.send = async f => { await p.locator(`#lab form[data-f="${f}"] button:not([type=button]):not([type=reset])`).last().click(); await settle(p); };
        t.done = async (k, yes) => { await settle(p); const l = await p.evaluate(s => window.CMSLab.state.did[s] || [], sys); if (l.includes(k) !== yes) fail(`${sys}: ${k} ${yes ? 'did not count' : 'counted with a wrong entry'}`); };
        t.shot = async n => { if (SHOTS) { await p.waitForTimeout(250); await p.screenshot({ path: `${SHOTS}/${sys}-${n}.png` }); } };
        t.text = async (re, what) => { await settle(p); if (!re.test(await p.innerText('#lab'))) fail(`recovery: ${what}`); };
        t.not = async (re, what) => { await settle(p); if (re.test(await p.innerText('#lab main'))) fail(`recovery: ${what}`); };
        t.radio = (n, v) => p.locator(`#lab input[name="${n}"][value="${v}"]`).check();
        t.date = async (f, n, d) => { const [m, dd, y] = d.split('/'); await t.fill(f, { [n + '_m']: m, [n + '_d']: dd, [n + '_y']: y }); };
        t.pick = async (id, k) => { await t.go('c-' + id); await t.radio('a', k); await t.send('rcact'); };
        t.upload = async file => { await t.act('rcup'); await settle(p); await t.act('rcpick', '[data-n="0"]'); await p.locator('dialog[open] [data-a=rcgot]', { hasText: file }).first().click(); await t.send('rcup'); };
        t.st = f => p.evaluate(f);
        return t;
    };
    try {
        const t = await kit('recovery'), { p } = t;
        const look = async (h, n) => { if (SHOTS) { await t.go(h); await t.shot(n); } };
        await look('home', 'home'); await look('welcome', 'welcome'); await look('cases', 'cases'); await look('c-arc', 'case'); await look('c-tre', 'demand'); await look('c-arc-clm', 'claims'); await look('file', 'clientfile'); await look('c-sta', 'request'); await look('c-arc-auth', 'auth'); await look('c-tre-rf', 'redetermination'); await look('report', 'report');
        // 1. add the case: the wrong client, a real-looking number, then two cases to choose from
        const ask = async o => { await t.go('home'); await t.go('request'); await t.fill('rcnew', { no: '', l: 'Stanhope', mid: '0TR1AA1AA08', ...o }); await t.date('rcnew', 'dob', '06/30/1948'); };
        await ask({}); await t.send('rcnew'); await t.text(/Please enter Case ID or Date of Incident/, 'no message when both the case ID and the date are missing');
        await ask({ mid: '1EG4-TE5-MK73' }); await t.date('rcnew', 'doi', '09/22/2026'); await t.send('rcnew'); if (await p.inputValue('#lab [name=mid]')) fail('recovery: a real-looking Medicare number was not cleared');
        await ask({}); await t.date('rcnew', 'doi', '09/22/2026'); await t.send('rcnew'); await t.shot('results'); if (await p.locator('#lab [data-a=rcadd]').count() !== 2) fail('recovery: the date search should find two cases');
        await t.act('rcadd', '[data-i="stn"]'); await t.done('access', false); if (await p.locator('#lab [name=a][value=nos]').isEnabled()) fail('recovery: the insurer’s case lets us report a settlement');
        await ask({ no: '20260 90000 00921' }); await t.send('rcnew'); await t.done('access', true);
        // 2. the authorization: the wrong paper, a name with a space, the wrong date, then right
        const auth = async (type, file, day) => { await t.pick('sta', 'auth'); await t.radio('t', type); await t.fill('rcauth', { rep: 'Attorney' }); await t.date('rcauth', 's', day); await t.radio('oth', 'No'); await settle(p); if (await p.inputValue('#lab [name=s_m]') !== day.slice(0, 2)) fail('recovery: answering a question cleared the form'); await t.upload(file); await p.locator('#lab [name=ok]').check(); if (type.startsWith('Beneficiary Proof') && day === '12/01/2026') await t.shot('authorization'); await t.send('rcauth'); };
        const POR = await t.st(() => window.RCV_DATA.POR), CTR = await t.st(() => window.RCV_DATA.CTR);
        await auth(CTR, 'Stanhope_CTR_signed.pdf', '12/01/2026'); await t.done('por', false); await auth(POR, 'Stanhope_POR_signed.pdf', '12/02/2026'); await t.done('por', false);
        await t.go('c-sta-auth'); await t.act('rcup'); await settle(p); await t.shot('upload'); await t.act('rcpick', '[data-n="0"]'); await t.shot('files'); await p.locator('dialog[open] [data-a=rcgot]', { hasText: 'Stanhope POR signed.pdf' }).click(); await t.send('rcup'); await t.text(/No file was uploaded/, 'a file name with a space was accepted');
        await auth(POR, 'Stanhope_POR_signed.pdf', '12/01/2026'); await t.done('por', true); await t.text(/successfully submitted/, 'no authorization confirmation');
        // 3. the dispute: a related line first, put the cases back, then the three unrelated lines
        const lines = await t.st(() => window.CMSLab.state.site.recovery.c.arc.cl.map(x => ['0502181', '0619441', '0619442'].includes(x.icn.slice(-6) + x.ln)));
        const disp = async (l, note) => { await t.pick('arc', 'clm'); for (const i of l) await p.locator(`#lab [data-wc=rcsel][data-n="${i}"]`).check(); await t.send('rcclm'); await t.fill('rcdisp', { note }); await t.shot('dispute'); await t.send('rcdisp'); };
        const right = lines.flatMap((x, i) => x ? [i] : []), wrong = lines.indexOf(false); if (right.length !== 3) fail('recovery: Arceneaux should have three unrelated lines');
        await disp([wrong, ...right], 'These visits are not about the crash.'); await t.done('disp', false); await t.text(/successfully submitted the claims/, 'no dispute confirmation'); await t.go('c-arc'); if (await p.locator('#lab [name=a][value=nos]').isEnabled()) fail('recovery: a settlement can be reported while a dispute is open');
        await t.go('file'); await t.act('rcreset'); await disp(right, 'Not related.'); await t.done('disp', false); await t.go('file'); await t.act('rcreset'); await disp(right, 'These visits were for other conditions, not the crash injuries.'); await t.done('disp', true);
        // 4. the final process: only once
        await t.pick('ing', 'beg'); await t.shot('warning'); await t.done('final', false); await t.send('rcbeg'); await t.done('final', true); await t.go('c-ing'); await t.shot('final'); if (await p.locator('#lab [name=a][value=beg]').isEnabled()) fail('recovery: the 120 days’ notice can be given twice');
        await t.pick('ing', 'calc'); await t.send('rccalc'); await t.text(/Final Conditional Payment Amount is \$10,805\.19/, 'the final amount is wrong');
        // 5. the settlement: a late date voids the amount; the wrong fee does not count; then right
        const nos = async o => { await t.pick('qui', 'nos'); await t.radio('inj', 'Traumatic Injury'); await t.radio('k', 'fees'); await t.fill('rcnos', { amt: '45,000.00', fee: '15000', ex: '1284.50', ...o.v }); await t.date('rcnos', 'sd', o.d); await p.locator('#lab [name=ok]').check(); if (o.shot) await t.shot('settlement'); await t.send('rcnos'); };
        await nos({ d: '12/02/2026' }); await t.text(/not within three \(3\) business days/, 'a settlement date outside the three days gave no warning'); await t.send('rcvsd'); await t.done('nos', false); if (await t.st(() => window.CMSLab.state.site.recovery.c.qui.fcp.st) !== 'Voided') fail('recovery: a settlement date outside the three days did not void the final amount');
        await t.go('file'); await t.act('rcreset'); await nos({ d: '12/04/2026', v: { fee: '18000' } }); await t.done('nos', false); await t.go('file'); await t.act('rcreset');
        await nos({ d: '12/04/2026', v: { fee: '$15000' } }); await t.text(/without the \$ sign/, 'an amount with a dollar sign was accepted'); await nos({ d: '12/04/2026', shot: 1 }); await t.done('nos', true); await t.go('c-qui'); await t.text(/Demand in Progress/, 'the settled case did not move to Demand in Progress');
        // the other requests, each through its warning page to its confirmation
        await t.pick('tre', 'red'); await t.shot('appealwarning'); await t.go('c-tre-rf'); await p.locator('#lab [data-wc=rcr][data-k=on]:enabled').first().check(); await settle(p); await p.locator('#lab [data-wc=rcr][data-k=r]:enabled').first().check(); await p.selectOption('#rc-why', 'Relatedness'); await t.act('rcapply'); await settle(p); await t.send('rcred'); await t.send('rcrv'); await t.text(/Relatedness/, 'the redetermination is not listed');
        await t.pick('tre', 'wai'); await t.go('c-tre-wv'); await t.fill('rcwai', { note: 'Paying would be a hardship.' }); await t.send('rcwai'); await t.text(/successfully submitted a waiver/, 'the waiver was not sent');
        await t.pick('tre', 'com'); await t.go('c-tre-com'); await t.fill('rccom', { amt: '99999' }); await t.send('rccom'); await t.text(/less than the amount owed/, 'a compromise above the debt was accepted'); await t.fill('rccom', { amt: '100', note: 'A fair share.' }); await t.send('rccom'); await t.text(/successfully submitted a compromise/, 'the compromise was not sent');
        await t.pick('tre', 'doc'); await t.fill('rcdoc', { dt: 'Other Case Documentation' }); await t.upload('Trevino_doctor_letter.pdf'); await t.send('rcdoc'); await t.text(/Trevino_doctor_letter\.pdf/, 'the case document is not listed');
        await t.go('c-tre-mp'); await t.shot('payment'); await t.fill('rcpay', { n: 'Practice Payer', amt: '50' }); await t.send('rcpay'); await t.act('rcpaid'); await settle(p); await t.shot('history'); await t.text(/PRACTICE\d+/, 'the payment is not in the history'); await t.act('rctab', '[data-k="wrc"]'); await t.text(/Pending Review/, 'the requests are not on their tab'); await t.act('rctab', '[data-k="cor"]'); await t.shot('letters'); await t.text(/Waiver Request/, 'the waiver is not in the correspondence');
        await t.pick('hal', 'idl'); await t.shot('demandrequest'); await t.go('c-hal-nup'); await t.radio('k', 'fees'); await t.radio('inj', 'Traumatic Injury'); await t.fill('rcnos', { amt: '12000', fee: '2400', ex: '400' }); await t.date('rcnos', 'sd', '11/02/2026'); await p.locator('#lab [name=ok]').check(); await t.send('rcnos'); await t.text(/\$400\.00/, 'the settlement update was not kept'); await t.send('rcidl'); await t.text(/Demand in Progress/, 'the demand was not started');
        await t.pick('kow', 'deny'); await p.locator('dialog[open] .paper').waitFor(); await t.shot('letter'); await t.act('shut'); for (const k of ['ecpl', 'mail', 'upd']) { await t.pick('kow', k); await settle(p); await p.waitForTimeout(150); if (await p.locator('dialog[open]').count()) { await p.keyboard.press('Escape'); await settle(p); } await t.text(/successfully|up to date/, `${k} gave no confirmation`); }
        // a new case; the listing: search, remove, close
        await t.go('report'); await t.radio('w', 'Beneficiary Representative'); await settle(p); await t.send('rcrep'); await t.fill('rccre', { mid: '0TR1AA1AA09', l: 'Lindgren' }); await t.date('rccre', 'dob', '07/07/1950'); await t.date('rccre', 'doi', '10/30/2026'); await t.radio('ty', 'Liability Insurance'); await t.send('rccre'); await t.fill('rcdx', { dx: 'S39.012A' }); await t.act('rcdxa'); await settle(p); await t.send('rcdx'); await t.act('rcmake'); await settle(p); await t.text(/successfully submitted the case/, 'the new case was not made');
        await t.go('cases'); const n = await p.locator('#lab .ot tbody tr').count(); await t.fill('rcfind', { l: 'Lind%' }); await t.send('rcfind'); if (await p.locator('#lab .ot tbody tr').count() !== 1) fail('recovery: the % search does not work'); await p.locator('#lab .ot input').check(); await p.click('#lab [data-b=close]'); await settle(p); await t.send('rcgo'); await t.text(/Close Cases Confirmation[^]*Lindgren[^]*Closed/, 'the reported case was not closed'); await t.go('cases'); await t.fill('rcfind', { l: 'Wex%' }); await t.send('rcfind'); await p.locator('#lab .ot input').check(); await p.click('#lab [data-b=rm]'); await settle(p); await t.send('rcgo'); await t.go('cases'); await t.fill('rcfind', { l: '' }); await t.send('rcfind'); if (await p.locator('#lab .ot tbody tr').count() !== n - 2) fail('recovery: the closed and removed cases are still on the listing');
        await t.go('activity'); await t.shot('activity'); await t.text(/Closed the case/, 'the activity list is missing a step'); for (let i = 0; i < 40 && !rows.length; i++) await p.waitForTimeout(100); await p.context().close();
    } catch (e) { if (SHOTS) { for (const c of browser.contexts()) for (const q of c.pages()) await q.screenshot({ path: SHOTS + '/failed.png' }).catch(() => {}); } fail(`recovery: ${e.message.split('\n').slice(0, 4).join(' ')} ${(e.stack.match(/devbox-recovery\.cjs:\d+:\d+/g) || []).pop()}`); }
    { const l = rows.filter(r => r.scenario === 'Nexus Recovery'); if (l.length !== 1 || l[0].score !== 100 || l[0].simulator !== 'LSH Devbox') fail(`expected one saved score of 100, got ${JSON.stringify(l.map(r => r.score))}`); }
    if (SHOTS) { const p = await open(1440); await p.click('#lab [data-use=sites] summary'); await p.locator('.gcards[data-g=sites]').scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await p.screenshot({ path: SHOTS + '/start.png' }); const q = await open(375); for (const h of ['home', 'c-tre', 'c-arc-clm', 'c-arc-auth']) { await q.evaluate(h => { location.hash = h; }, 'recovery-' + h); await q.waitForTimeout(200); await q.screenshot({ path: `${SHOTS}/phone-${h}.png` }); } }
    await browser.close(); server.close();
    if (failures.length) { console.error('LSH Devbox, Nexus Recovery:\n - ' + failures.join('\n - ')); process.exit(1); }
    console.log('LSH Devbox, Nexus Recovery: every request, wrong entry, task and score passed.');
})();
