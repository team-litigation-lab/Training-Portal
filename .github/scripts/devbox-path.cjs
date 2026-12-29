// LSH Devbox, the client paths (devbox/path.js and path-family.js): nothing is added until a path is started; the steps are done through the screens of
// four systems, wrong entries never count, each system shows what was done in the one before, no prototype's own task is ticked, each path saves its own
// score, work survives a reload, one path never changes the other, and Start this path over removes only that path's things.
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
    let KEY = 'path';
    const steps = async (n, what) => { await settle(); const l = await p.evaluate(k => (window.CMSLab.state.did[k] || []).length, KEY); if (l !== n) { fail(`${what}: ${l} steps done, not ${n}`); throw new Error('stopped at ' + what); } };
    const bar = async (re, what) => { const t = await p.innerText('#lab .pathbar'); if (!re.test(t)) fail(`${what}: the bar says ${t}`); };
    const shot = async n => { if (SHOTS) { await p.waitForTimeout(300); await p.screenshot({ path: `${SHOTS}/${n}.png` }); } };
    const wide = async what => { for (const w of [1360, 700, 375]) { await p.setViewportSize({ width: w, height: 900 }); await settle(); if (await st(() => document.documentElement.scrollWidth > innerWidth + 1)) fail(`${what} scrolls sideways at ${w}px`); } await p.setViewportSize({ width: 1360, height: 900 }); await settle(); };
    const load = async () => { await p.goto(`http://localhost:${server.address().port}/devbox/index.html`, { waitUntil: 'load' }); await p.waitForSelector('#lab .pathcard'); };
    try {
        await load(); await shot('start'); await wide('the start page'); if (await p.locator('#lab .pathcard').count() !== 1) fail('the client paths are not one button on the start page');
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
        // ---------- the family law path ----------
        KEY = 'path2'; await go('efile-home'); await click('[data-a=effolder]'); if (/Fairbanks/.test(await p.innerText('#lab dialog[open]'))) fail('the family papers show before the path is started'); await click('dialog[open] [data-a=shut]');
        await go('start'); await click('.pathcard summary'); await click('.pathcard a[href="#path2"]'); await wide('the family path page'); await click('.pathpage [data-a=pathgo]'); if (!/intake-lead-pl2/.test(p.url())) fail('the family path does not open on its lead'); await steps(0, 'start family'); await bar(/Noelle Fairbanks: step 1 of 12/, 'the family bar');
        // 1 to 4, intake
        await q('pi'); await steps(0, 'qualified for injury'); await q('family'); await steps(1, 'qualify family'); const quick = async k => { await click('.qa summary'); await click(`.qa [data-p=${k}]`); };
        await quick('lwenr'); await fill({ a: 'w3' }); await save(); await steps(1, 'the estate packet'); await bar(/different form/, 'the wrong packet'); await quick('lwenr'); await fill({ a: 'w2' }); await save(); await steps(2, 'packet');
        await click('main [data-a=lwform]'); if (!/Pasadena Courthouse/.test(await p.innerText('#lab dialog[open]'))) fail('the questionnaire does not open on the lead'); await click('dialog[open] [data-a=shut]');
        await doc('Engagement agreement, flat fee', true); await steps(2, 'the flat fee agreement'); await doc('Engagement agreement, hourly', true); await steps(3, 'hourly agreement');
        await click('main [data-p=lwhire]'); await fill({ name: 'Marriage of Fairbanks' }); await save(); await steps(4, 'hire family'); await bar(/MyCase/, 'MyCase is next');
        // 5, connect: the case facts. The bar follows a saved box without a redraw
        await next(); if (!/connect-m-n\d+-docs/.test(p.url())) fail('the bar did not open the new family case: ' + p.url()); const fm = await st(() => window.CMSLab.state.lw.leads.find(l => l.id === 'pl2').mid);
        await click('main button.doc:has-text("Family law questionnaire")'); if (!/Elsie, age 6/.test(await p.innerText('#lab dialog[open]'))) fail('the questionnaire does not open on the case'); await click('dialog[open] [data-a=shut]');
        await go('connect-m-' + fm); const box = async (l, v) => { const e = p.locator(`#lab main .fields label:has-text("${l}") input`); await e.fill(v); await e.dispatchEvent('change'); await settle(); };
        await box('Children', 'Elsie, age 6'); await box('Court', 'Los Angeles Superior Court'); await steps(4, 'half the facts'); await bar(/Still empty: Protective order/, 'an empty box'); await box('Protective order', 'None'); await steps(4, 'no courthouse'); await bar(/Compare Children/, 'the wrong court'); await box('Court', 'Los Angeles Superior Court, Pasadena Courthouse'); await steps(5, 'details'); await bar(/QuickBooks Online/, 'the books are next'); await shot('family-mycase');
        // 6, books: operating is the wrong account
        const dep = async o => { await fill({ m: fm, ...o }); await click('dialog[open] footer button.go'); };
        await go('books-trustl'); await click('main [data-a=bknew][data-k=deposit]'); await dep({ a: 'op', cat: 'fees', amt: '5000' }); await steps(5, 'the operating account'); await bar(/operating account/, 'operating');
        await go('books-m-' + fm); await click('main .rowm summary'); await click('main [data-a=bkdel]'); await next(); await click('main [data-a=bknew][data-k=deposit]'); await dep({ amt: '5000' }); await steps(6, 'deposit'); await shot('family-books');
        // 7 and 8, e-filing: case, parties, three filings, fees; the unsigned petition comes back
        await next(); if (!/efile-start/.test(p.url())) fail('the bar did not open Start Filing: ' + p.url()); await wide('the e-filing site with the bar'); await click('[data-a=effolder]'); if (!/Fairbanks Filing Instructions/.test(await p.innerText('#lab dialog[open]'))) fail('the filing instructions are not in the folder'); await click('dialog[open] [data-a=shut]'); await click('[data-a=efnew]');
        const pick = async (k, v) => { await p.locator('#lab #ef-' + k).selectOption(v); await settle(); }, party = async (i, o) => { await click(`[data-a=efparty][data-i="${i}"]`); await fill(o); await save(); };
        await pick('loc', 'Los Angeles Superior Court - Pasadena Courthouse'); await pick('cat', 'Family'); await pick('ty', 'Dissolution without Minor Children'); await click('[data-a=efnext]');
        await party(0, { f: 'Noelle', l: 'Fairbanks', at: 'Elena Whitmore' }); await party(1, { f: 'Everett', l: 'Fairbanks' }); await steps(6, 'the wrong case type'); await bar(/Compare the courthouse/, 'the wrong case type');
        await click('.ef-steps a'); await pick('ty', 'Dissolution with Minor Children'); await click('[data-a=efnext]'); await steps(7, 'start a case'); await click('[data-a=efnext]');
        const add = async (code, file, i) => { await click(i == null ? '[data-a=effadd]' : `[data-a=effed][data-i="${i}"]`); await p.locator('#lab input[name=ft][value="eFile Only"]').check(); await pick('code', code); await p.locator('#lab input[name=on][value="0"]').check(); await click('[data-a=efpick][data-k=m]'); await click(`dialog[open] [data-a=efuse][data-n="${file}"]`); await pick('secm', 'Public').catch(async () => { await p.locator('#lab [name=secm]').selectOption('Public'); }); await click('form[data-f=effil] .ef-end button.ef-go'); };
        await add('Petition for Dissolution', 'Fairbanks Petition FL-100, not signed.pdf'); await add('Summons', 'Fairbanks Summons FL-110.pdf'); await add('Declaration Under UCCJEA', 'Fairbanks UCCJEA Declaration FL-105.pdf');
        const finish = async () => { while (!/-5$/.test(p.url()) && !/-6$/.test(p.url())) { await click('[data-a=efnext]'); } if (/-5$/.test(p.url())) { await pick('pay', 'card'); await pick('res', '0'); await pick('fa', 'Elena Whitmore'); await click('[data-a=efcalc]'); await click('[data-a=efnext]'); } for (const k of ['ok', 'ok2']) await p.locator(`#lab input[name=${k}]`).check(); await click('[data-a=efsubmit]'); await settle(); await click('dialog[open] [data-a=shut]'); };
        await finish(); await steps(7, 'the unsigned petition'); await bar(/sent the envelope back/, 'rejected envelope'); if (!/Nobody has signed it/.test(await p.innerText('#lab main'))) fail('the clerk does not say why');
        await click('main .ef-rej [data-a=efcopy]'); while (!/-3$/.test(p.url())) await click('[data-a=efnext]'); await add('Petition for Dissolution', 'Fairbanks Petition FL-100, signed.pdf', 0); await finish(); await steps(8, 'filed'); await p.reload(); await p.waitForSelector('#lab .pathbar'); await steps(8, 'after a reload, family');
        // 9, the stamp
        await next(); await click('main .ef-fd [data-a=efdoc][data-k=o]'); await steps(8, 'the original, not the court copy'); await click('dialog[open] [data-a=shut]'); await click('main .ef-fd [data-a=efdoc][data-k=c]'); if (!/26PDFL02291/.test(await p.innerText('#lab dialog[open]'))) fail('the court copy has no case number'); await shot('family-stamp'); await click('dialog[open] [data-a=shut]'); await steps(9, 'stamp');
        // 10 to 12, connect: share the right paper only, tell the client, stage and deadline
        await next(); const sh = n => click(`main tr:has-text("${n}") [data-a=share]`); await sh('Petition FL-100, court copy'); await steps(10, 'share').catch(e => { throw e; }); await next();
        const say = async x => { await fill({ x }).catch(async () => { await p.locator('#lab main form[data-f=msg] textarea').fill(x); }); await click('main form[data-f=msg] button.go'); };
        await say('Your case is filed.'); await steps(10, 'no case number'); await bar(/right case number/, 'no case number'); await say('Your case is filed. The court case number is 26PDFL02291.'); await steps(11, 'tell');
        await next(); const due = async d => { await p.locator('#lab main form[data-f=date] [name=t]').fill('Response due'); await p.locator('#lab main form[data-f=date] [name=d]').fill(d); await click('main form[data-f=date] button'); };
        await due('2027-01-08'); await steps(11, 'the wrong day'); await bar(/Count 30 days/, 'the wrong day'); await due('2027-01-07'); await steps(11, 'no stage'); await bar(/date is right/, 'no stage'); await p.locator('#lab main select[data-c=stage]').first().selectOption('2'); await steps(12, 'served'); await bar(/finished/, 'family finished'); await shot('family-done');
        await p.waitForFunction(() => window.CMSLab.state.sent.path2 === 100).catch(() => fail('the family score was not saved')); if (rows[0].scenario !== 'Client path: Noelle Fairbanks' || rows[0].score !== 100) fail('the saved family score is wrong: ' + JSON.stringify([rows[0].scenario, rows[0].score])); await go('path2'); await shot('family-path');
        const own = await st(() => Object.entries(window.CMSLab.state.did).filter(([k, l]) => !/^path/.test(k) && l.length)); if (own.length) fail('the family path ticked a prototype’s own task: ' + JSON.stringify(own));
        const one = await st(() => JSON.stringify([window.CMSLab.state.path, window.CMSLab.state.did.path, window.CMSLab.state.lw.leads.find(l => l.id === 'pl1')])); await click('[data-a=pathover]'); await click('dialog[open] [data-a=pathoverYes]'); await steps(0, 'start the family path over');
        const rest = await st(() => { const s = window.CMSLab.state; return { left: JSON.stringify([s.m, s.site.efile, s.bk]).includes('Fairbanks'), one: JSON.stringify([s.path, s.did.path, s.lw.leads.find(l => l.id === 'pl1')]), old: s.site.efile.env.some(e => e.id === 17251830) && s.site.efile.cases.some(c => c.no === '26PDFL02214') }; }); if (rest.left || rest.one !== one || !rest.old) fail('starting the family path over left or took too much: ' + JSON.stringify(rest).slice(0, 300));
        for (const h of ['connect-home', 'connect-list', 'books-home', 'books-inv', 'books-reports-trust', 'efile-home', 'efile-history', 'efile-drafts', 'intake-home', 'start']) await go(h);
    } catch (e) { fail(String(e.message).slice(0, 500) + '\n at ' + p.url()); if (SHOTS) await p.screenshot({ path: `${SHOTS}/failed.png` }); }
    await browser.close(); server.close();
    if (failures.length) { console.log(failures.join('\n')); process.exit(1); }
    console.log('LSH Devbox, the client paths: injury and family law, twelve steps in four systems each, wrong entries refused, a score each, start over is clean.');
})();
