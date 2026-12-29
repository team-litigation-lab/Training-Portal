// LSH Devbox, the client path (devbox/path.js): nothing is added until it is started; its twelve steps are done through the screens of four systems, wrong
// entries never count, each system shows what was done in the one before, no prototype's own task is ticked, one score is saved, work survives a reload,
// a wrongly reported Medicare case can be taken back, and Start this path over removes only the path's things.
// Usage: node .github/scripts/devbox-path.cjs   (from the repository root; needs `npm i playwright`; SHOTS=folder also takes pictures)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd(), SHOTS = process.env.SHOTS || '';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
const failures = [], fail = m => failures.push(m), rows = [];
const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x');
    const body = await new Promise(r => { let b = ''; req.on('data', c => { b += c; }); req.on('end', () => r(b)); });
    const send = o => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return send({ success: true, user: { username: 'pathtest', fullName: 'Lei Abut', userType: 'Trainee', batchId: 'B250926' } });
    if (u.pathname === '/api/sim-results') {
        if (req.method !== 'POST') return send({ success: true, results: rows.slice(0, 1) });
        rows.unshift(Object.assign({ id: rows.length + 1 }, JSON.parse(body))); return send({ success: true });
    }
    if (u.pathname.startsWith('/api/')) return send({ success: true });
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
(async () => {
    await new Promise(r => server.listen(0, r));
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 }, deviceScaleFactor: SHOTS ? 2 : 1 });
    if (!SHOTS) await ctx.route(x => x.hostname !== 'localhost', r => r.abort());
    const p = await ctx.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => fail(`page error at ${p.url().split('#')[1] || 'start'}: ${e.message}`));
    const settle = () => p.evaluate(() => new Promise(r => setTimeout(() => requestAnimationFrame(() => setTimeout(r, 20)), 60)));
    const L = '#lab ', st = f => p.evaluate(f), click = async s => { await p.locator(L + s).first().click(); await settle(); };
    const go = async h => { await p.evaluate(h => { location.hash = h; }, h); await settle(); };
    const next = async () => { await click('.pathbar a.go'); };   // (the bar's own link must lead to the right page)
    const fill = async o => { for (const [k, v] of Object.entries(o)) { const e = p.locator(`#lab dialog[open] [name="${k}"], #lab main form [name="${k}"], #lab .rcv form [name="${k}"]`).first(); if (await e.evaluate(x => x.tagName) === 'SELECT') await e.selectOption(v); else await e.fill(v); } };
    const save = () => click('dialog[open] form footer button.go, dialog[open] form button:not([type=button])');
    const steps = async (n, what) => { await settle(); const l = await st(() => (window.CMSLab.state.did.path || []).length); if (l !== n) { fail(`${what}: ${l} steps done, not ${n}`); throw new Error('stopped at ' + what); } };
    const bar = async (re, what) => { const t = await p.innerText('#lab .pathbar'); if (!re.test(t)) fail(`${what}: the bar says ${t}`); };
    const shot = async n => { if (SHOTS) { await p.waitForTimeout(300); await p.screenshot({ path: `${SHOTS}/${n}.png` }); } };
    const wide = async what => { for (const w of [1360, 700, 375]) { await p.setViewportSize({ width: w, height: 900 }); await settle(); if (await st(() => document.documentElement.scrollWidth > innerWidth + 1)) fail(`${what} scrolls sideways at ${w}px`); } await p.setViewportSize({ width: 1360, height: 900 }); await settle(); };
    const load = async () => { await p.goto(`http://localhost:${server.address().port}/devbox/index.html`, { waitUntil: 'load' }); await p.waitForSelector('#lab .pathcard'); };
    try {
        await load(); await shot('start'); await wide('the start page');
        await go('intake-list'); if (await p.locator('#lab .pathbar').count() || /Lindgren/.test(await p.innerText('#lab'))) fail('the path shows before it is started');
        await go('path'); await wide('the path page'); await click('.pathpage [data-a=pathgo]');
        if (!/intake-lead-pl1/.test(p.url())) fail('the path does not open on the lead'); await steps(0, 'start'); await wide('the intake lead with the bar');
        // 1 to 3, intake: the wrong area, a draft and the wrong agreement do not count
        const q = async a => { await click('main [data-a=pxa][data-p=lwq]'); await fill({ area: a }); await save(); };
        await q('family'); await steps(0, 'qualified for family law'); await bar(/different practice area/, 'wrong area'); await q('pi'); await steps(1, 'qualify'); await shot('intake');
        const doc = async (t, s) => { await click('.qa summary'); await click('.qa [data-p=lwdoc]'); await fill({ t }); await p.locator('#px-s').setChecked(s); await save(); };
        await doc('Engagement agreement, flat fee', true); await steps(1, 'the wrong agreement'); await doc('Engagement agreement, contingency fee', false); await steps(1, 'a draft'); await doc('Engagement agreement, contingency fee', true); await steps(2, 'agreement'); await bar(/signed the agreement/, 'signed');
        await click('main [data-p=lwhire]'); await save(); await steps(3, 'hire'); await bar(/CASEpeer/, 'the next system');
        // 4 to 6, injury: the case is there with its papers
        await next(); if (!/injury-m-n\d+-docs/.test(p.url())) fail('the bar did not open the new case: ' + p.url()); await click('main button.doc:has-text("Phone intake")'); if (!/0TR1AA1AA09/.test(await p.innerText('#lab dialog[open]'))) fail('the phone intake does not open on the case'); await click('dialog[open] [data-a=shut]');
        const m = await st(() => window.CMSLab.state.lw.leads.find(l => l.id === 'pl1').mid);
        await go(`injury-m-${m}-inc`); await shot('injury'); await fill({ d: '2026-10-29', type: 'Auto accident' }); await click('form[data-f=ininc] button.go'); await steps(3, 'the wrong date'); await fill({ d: '2026-10-30' }); await click('form[data-f=ininc] button.go'); await steps(4, 'incident');
        await next(); await click('main [data-a=inrec][data-k=hi]'); await fill({ co: 'Medicare', no: '0TR1AA1AA08' }); await save(); await steps(4, 'the wrong Medicare number'); await bar(/member number/, 'wrong number');
        await p.locator('#lab main details:has([data-a=inrec][data-k=hi][data-i="0"]) > summary').last().click(); await click('main [data-a=inrec][data-k=hi][data-i="0"]'); await fill({ no: '0TR1AA1AA09' }); await save(); await steps(5, 'medicare');
        await next(); await click('main [data-a=inrec][data-k=med]'); await fill({ prov: 'Arlington Regional Medical Center', first: '2026-10-30', last: '2026-10-30' }); await save(); await steps(6, 'provider'); await wide('the injury case with the bar');
        // 7, records request: a wrong date of birth is rejected, the unsigned form comes back
        const ask = async (dob, file) => { await go('request-form-arl'); await fill({ fn: 'Beatrix', ln: 'Lindgren', dob, type: 'Medical Records', scope: 'Complete record for the dates below', s: '2026-10-30', e: '2026-10-30' }); await click('form[data-f=rqnext] button:has-text("Next")'); await click('[data-a=rqpick]'); await click(`dialog[open] [data-a=rqset][data-k=${file}]`); await click('[data-a=rqsend]'); };
        await next(); if (!/#request$/.test(p.url())) fail('the bar did not open the records site');
        await ask('1951-07-07', 'lin'); await steps(6, 'the wrong date of birth'); await bar(/sent the request back/, 'rejected'); await ask('1950-07-07', 'linx'); await steps(6, 'the unsigned form'); await ask('1950-07-07', 'lin'); await steps(7, 'request'); await shot('request');
        // 8 and 9: tell the case, then buy and read the records
        await next(); await click('main .pv summary'); await click('main .pv [data-a=inreq][data-s=Requested]'); await steps(8, 'asked'); await bar(/\$42\.00/, 'records ready');
        await next(); await click('[data-a=rqone]'); await click('[data-a=rqpay]'); await steps(8, 'paid, not read'); await next(); await click('[data-a=rqrec]'); if (!/S39\.012A/.test(await p.innerText('#lab dialog[open]'))) fail('the hospital record has no diagnosis'); await shot('record'); await click('dialog[open] [data-a=shut]'); await steps(9, 'records');
        // 10 and 11, Medicare: the old shoulder does not belong; take that case back, report it right, send the signed form
        await p.reload(); await p.waitForSelector('#lab .pathbar'); await steps(9, 'after a reload');
        const day = async (n, d) => { const [mo, dd, y] = d.split('/'); await fill({ [n + '_m']: mo, [n + '_d']: dd, [n + '_y']: y }); }, send = f => click(`form[data-f=${f}] button:not([type=button]):not([type=reset]) >> nth=-1`);
        const report = async codes => { await go('recovery-report'); await p.locator('#lab input[name=w]').first().check(); await settle(); await send('rcrep'); await fill({ mid: '0TR1AA1AA09', l: 'Lindgren' }); await day('dob', '07/07/1950'); await day('doi', '10/30/2026'); await p.locator('#lab input[name=ty][value="Liability Insurance"]').check(); await send('rccre'); for (const c of codes) { await fill({ dx: c }); await click('[data-a=rcdxa]'); } await send('rcdx'); await click('dialog[open] [data-a=rcmake]'); };
        await report(['S39.012A', 'S43.401A']); await steps(9, 'a code that does not belong'); await click('[data-a=pathundo]'); await report(['S39.012A']); await steps(10, 'report'); await shot('recovery');
        const proof = async d => { await next(); await p.locator('#lab input[name=t][value="Beneficiary Proof of Representation"]').check(); await fill({ rep: 'Attorney' }); await day('s', d); await p.locator('#lab input[name=oth][value=No]').check(); await settle();
            await click('[data-a=rcup]'); await click('[data-a=rcpick][data-n="0"]'); await click('dialog[open] [data-a=rcgot]:has-text("Lindgren_POR_signed.pdf")'); await send('rcup'); await p.locator('#lab input[name=ok]').check(); await send('rcauth'); };
        await proof('10/30/2026'); await steps(10, 'the wrong start date'); await bar(/start date/, 'wrong start date'); await proof('12/08/2026'); await steps(11, 'proof'); await wide('the Medicare case with the bar');
        // 12: the case ID goes back to the case
        await next(); const no = await st(() => Object.values(window.CMSLab.state.site.recovery.c).find(c => c.l === 'Lindgren').no);
        const write = async x => { await click('main [data-a=innote]:visible'); await fill({ s: 'Medicare case', x }); await click('dialog[open] button.go'); };
        await write('Reported to Medicare.'); await steps(11, 'a note with no case ID'); await write(`Medicare case ID ${no.replace(/(\d{5})(\d{5})(\d{5})/, '$1 $2 $3')}`); await steps(12, 'note'); await bar(/finished/, 'finished');
        await p.waitForFunction(() => window.CMSLab.state.sent.path === 100).catch(() => fail('the score was not saved')); await go('path'); await shot('path');
        if (rows.length !== 1 || rows[0].scenario !== 'Client path: Beatrix Lindgren' || rows[0].score !== 100 || rows[0].simulator !== 'LSH Devbox') fail('the saved score is wrong: ' + JSON.stringify(rows.map(r => [r.simulator, r.scenario, r.score])));
        const other = await st(() => Object.entries(window.CMSLab.state.did).filter(([k, l]) => k !== 'path' && l.length)); if (other.length) fail('the path ticked a prototype’s own task: ' + JSON.stringify(other));
        // starting over takes out the path's things and nothing else
        const n = await st(() => window.CMSLab.state.m.length); await click('[data-a=pathover]'); await click('dialog[open] [data-a=pathoverYes]'); await steps(0, 'start over');
        const left = await st(() => { const s = window.CMSLab.state; return { m: s.m.length, rest: JSON.stringify([s.m, s.site]).includes('Lindgren'), old: s.site.request.r.length, rec: s.site.recovery.list.length }; }); if (left.m !== n - 1 || left.rest || left.old !== 9 || left.rec !== 7) fail('start over left or took too much: ' + JSON.stringify(left));
        for (const h of ['intake-home', 'intake-auto', 'injury-home', 'injury-tasks', 'claim-home', 'request', 'recovery-cases', 'core-home', 'start']) await go(h);
        await go('intake-list'); await click('[data-a=pathhide]'); if (await p.locator('#lab .pathbar').count()) fail('Hide left the bar');
    } catch (e) { fail(String(e.message).slice(0, 500) + '\n at ' + p.url()); if (SHOTS) await p.screenshot({ path: `${SHOTS}/failed.png` }); }
    await browser.close(); server.close();
    if (failures.length) { console.log(failures.join('\n')); process.exit(1); }
    console.log('LSH Devbox, the client path: twelve steps in four systems, wrong entries refused, one score saved, start over is clean.');
})();
