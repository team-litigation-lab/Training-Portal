// LSH Devbox, the client paths (devbox/path.js, path-family.js and path-mass.js): nothing is added until a path is started; the steps are done through the screens of
// four systems, wrong entries never count, each system shows what was done in the one before, no prototype's own task is ticked, each path saves its own
// score, work survives a reload, one path never changes the other, and Start this path over removes only that path's things.
// Usage: node .github/scripts/devbox-path.cjs   (from the repository root; needs `npm i playwright`; SHOTS=folder also takes pictures)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd(), SHOTS = process.env.SHOTS || '';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
const failures = [], fail = m => failures.push(m);
// two parts at the same time, each with a server, a browser window and saved scores of its own: injury then family law, and mass tort
const part = async (browser, mass) => {
const rows = [], server = http.createServer(async (req, res) => {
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
    await new Promise(r => server.listen(0, r));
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
    const load = async () => { await p.goto(`http://localhost:${server.address().port}/devbox/index.html`, { waitUntil: 'load' }); await p.waitForSelector('#lab .drops'); };
    try {
        if (!mass) {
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
        // ---------- the family law path ----------
        KEY = 'path2'; await go('efile-home'); await click('[data-a=effolder]'); if (/Fairbanks/.test(await p.innerText('#lab dialog[open]'))) fail('the family papers show before the path is started'); await click('dialog[open] [data-a=shut]');
        await go('intake'); await click('.drill > summary'); await click('.drill a[href="#path2"]'); await wide('the family path page'); await click('.pathpage [data-a=pathgo]'); if (!/intake-lead-pl2/.test(p.url())) fail('the family path does not open on its lead'); await steps(0, 'start family'); await bar(/Noelle Fairbanks: step 1 of 12/, 'the family bar');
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
        } else {
        // ---------- the mass tort path, with the injury path already started, which it must leave alone ----------
        KEY = 'path3'; await load(); await go('path'); await click('.pathpage [data-a=pathgo]'); const inj = await st(() => JSON.stringify([window.CMSLab.state.path, window.CMSLab.state.lw])); for (const h of ['qualify-cases', 'track-contacts', 'fact-new', 'retrieve-cases']) { await go(h); if (/Guidry/.test(await p.innerText('#lab'))) fail('the mass tort client shows before the path is started: ' + h); }
        await go('qualify'); await click('.drill > summary'); await click('.drill a[href="#path3"]'); await wide('the mass tort path page'); await click('.pathpage [data-a=pathgo]'); if (!/qualify-case-3319/.test(p.url())) fail('the mass tort path does not open on the case: ' + p.url()); await steps(0, 'start mass tort'); await bar(/Lavinia Guidry: step 1 of 12/, 'the mass tort bar');
        // 1 to 4, qualify: only the right status, a signed retainer, permission, and answers that match the questionnaire
        const mt = (w, x = '') => click(`[data-a=mt][data-w="${w}"]${x}`), post = w => click(`main form[data-w="${w}"] button:not([type=button])`), status = async s => { await p.locator('#lab [data-mc=qstat]').selectOption(s); await settle(); };
        await status('Closed - Does Not Meet Criteria'); await steps(0, 'the wrong status'); await bar(/does not send her the retainer/, 'the wrong status'); await status('Signed'); await steps(0, 'signed too soon'); await bar(/not signed anything yet/, 'signed too soon'); await shot('mass-qualify'); await status('Contract Pending - Auto'); await steps(1, 'take'); await wide('the mass tort case with the bar');
        await next(); await click('main button.doc:has-text("Retainer agreement, Guidry")'); if (!/Signed by the client:?\s+12\/08\/2026/.test(await p.innerText('#lab dialog[open]'))) fail('the retainer does not open'); await click('dialog[open] [data-a=shut]'); if (await p.locator('#lab button.doc:has-text("Exposure questionnaire, Guidry")').count()) fail('the questionnaire is there too soon');
        await status('Signed'); await steps(2, 'sign'); await click('.menu:has([data-w=qrun1]) summary'); await mt('qrun1', '[data-k=hip]'); await steps(3, 'hipaa');
        const prof = async o => { await fill(o); await post('qprof'); }; await next(); await prof({ first: '1993', last: '2021' }); await steps(3, 'half the profile'); await bar(/Still empty: how often, the proof/, 'half the profile'); await prof({ freq: 'Every 6 weeks', proof: 'Photos and a receipt' }); await steps(3, 'the wrong use'); await bar(/Compare the years/, 'the wrong use'); await prof({ freq: 'Every 8 weeks' }); await steps(4, 'profile'); await bar(/CasePacer/, 'the case system is next');
        // 5, track: the wrong parent is taken back, a wrong SOL date is corrected
        const made = async type => { await next(); if (!/track-new/.test(p.url())) fail('the bar did not open Create Case: ' + p.url()); await fill({ f: 'Lavinia', l: 'Guidry', type, open: '2026-12-08', sol: '2027-03-20' }); await post('knew'); };
        await made('Hernia Mesh (Child)'); await steps(4, 'the wrong parent'); await bar(/hernia mesh parent/, 'the wrong parent'); await click('[data-a=pathmtcase]'); await made('Hair Relaxer (Child)'); await steps(4, 'the wrong SOL date'); await bar(/SOL date is not/, 'the wrong SOL date'); await mt('kedit'); await fill({ sol: '2027-03-19' }); await save(); await steps(5, 'case'); await shot('mass-track');
        await go('track-case-guidry-docs'); if (await p.locator('#lab main button.doc').count() !== 3) fail('the case does not show her three papers'); await go('track-case-phair-kids'); if (!/Guidry, Lavinia/.test(await p.innerText('#lab main'))) fail('the parent case does not list her');
        // 6 and 7, retrieve: the other hospital's form and a wrong birth date come back; the report must be read
        const ask3 = async (dob, k) => { await go('retrieve-new'); await p.locator('#lab input[name=fac][value="01920"]').check(); await fill({ fn: 'Lavinia', ln: 'Guidry', dob, why: 'Attorney: pre-litigation', rt0: 'Pathology Report', s0: '2025-03-01', e0: '2025-03-31' }); await click('#rt-up-auth [data-a=rtpick]'); await click(`dialog[open] [data-a=rtset][data-k=${k}]`); await click('.nf3 footer button.pri'); };
        await next(); if (!/retrieve-new/.test(p.url())) fail('the bar did not open the new request'); await ask3('1972-02-16', 'gui0'); await steps(5, 'the other hospital'); await bar(/names a different facility/, 'the other hospital'); await ask3('1972-02-17', 'gui'); await steps(5, 'the wrong birth date'); await bar(/date of birth/, 'the wrong birth date'); await ask3('1972-02-16', 'gui'); await steps(6, 'request the report'); await bar(/sent her pathology report/, 'the report');
        await p.reload(); await p.waitForSelector('#lab .pathbar'); await next(); await wide('the records case with the bar'); await click('main [data-a=rtview]'); if (!/Date of diagnosis:?\s+03\/20\/2025/.test(await p.innerText('#lab dialog[open]'))) fail('the report has no diagnosis date'); await shot('mass-report'); await click('dialog[open] [data-a=shut]'); await steps(7, 'read the report');
        // 8 to 10: the profile is complete, the phase has the filing date, and day 60 is a Saturday
        await next(); await prof({ path: 'Requested' }); await steps(7, 'still requested'); await prof({ path: 'In file' }); await steps(8, 'in file'); if (!/Complete\./.test(await p.innerText('#lab main'))) fail('the profile is not complete');
        const phase = async (ph, d) => { await mt('kphase'); await fill({ p: ph, d }); await save(); }; await next(); await phase('Litigation', '2026-12-07'); await steps(8, 'the wrong filing date'); await bar(/not 12\/07\/2026/, 'the wrong filing date'); await click('[data-a=pathmtphase]'); await phase('Settlement', ''); await steps(8, 'the wrong phase'); await click('[data-a=pathmtphase]'); await phase('Litigation', '2026-12-08'); await steps(9, 'filed');
        const app = async (d, x) => { await mt('kapp', '[data-i=guidry]'); await fill({ x, d }); await save(); }; await next(); await app('2027-02-06', 'Plaintiff Fact Sheet due'); await steps(9, 'a Saturday'); await bar(/it is a Saturday/, 'a Saturday'); await app('2027-02-05', 'Plaintiff Fact Sheet due'); await steps(10, 'due'); await shot('mass-due');
        // 11 and 12, fact: the site refuses a wrong birth date; the diagnosis date is the one on the report
        const begin = async dob => { await fill({ last: 'Guidry', first: 'Lavinia', dob }); await post('fnew'); }; await next(); await begin('1972-06-12'); await steps(10, 'the wrong birth date on the fact sheet'); await begin('1972-02-16'); await steps(11, 'start the fact sheet');
        const claim = async o => { await next(); await fill(o); await post('fsave'); }; await claim({ prod: 'Velvet Crown No-Lye Relaxer', first: '1993', last: 'August 2021', freq: 'Every 8 weeks', where: 'At home', inj: 'Endometrial cancer' }); await steps(11, 'no diagnosis date'); await bar(/still blank/, 'no diagnosis date'); await claim({ dx: '2025-03-17' }); await steps(11, 'the day of the sample'); await bar(/not the one on the pathology report/, 'the day of the sample'); await claim({ dx: '2025-03-20' }); await steps(12, 'claim'); await bar(/finished/, 'mass tort finished'); await wide('the fact sheet with the bar'); await shot('mass-fact');
        await p.waitForFunction(() => window.CMSLab.state.sent.path3 === 100).catch(() => fail('the mass tort score was not saved')); if (rows[0].scenario !== 'Client path: Lavinia Guidry' || rows[0].score !== 100) fail('the saved mass tort score is wrong: ' + JSON.stringify([rows[0].scenario, rows[0].score])); await go('path3'); await shot('mass-path');
        const own3 = await st(() => Object.entries(window.CMSLab.state.did).filter(([k, l]) => !/^path/.test(k) && l.length)); if (own3.length) fail('the mass tort path ticked a prototype’s own task: ' + JSON.stringify(own3));
        await click('[data-a=pathover]'); await click('dialog[open] [data-a=pathoverYes]'); await steps(0, 'start the mass tort path over');
        const l3 = await st(() => { const s = window.CMSLab.state, m = s.mt; return { left: JSON.stringify([m.track, m.fact, s.site.retrieve]).includes('uidry'), q: m.qualify.c.filter(c => c.id === 'guidry').length, n: [m.qualify.c.length, m.track.c.length, m.fact.p.length, s.site.retrieve.r.length, s.site.retrieve.cases.length].join(), runs: JSON.stringify(m.qualify.au).includes('Guidry'), lw: JSON.stringify([s.path, s.lw]) }; }); if (l3.left || l3.q !== 1 || l3.runs || l3.lw !== inj || l3.n !== '15,13,4,12,3') fail('starting the mass tort path over left or took too much: ' + JSON.stringify(l3));
        for (const h of ['qualify-home', 'qualify-cal', 'qualify-flows', 'qualify-dash', 'track-dash', 'track-cases', 'track-contacts', 'track-report-fact', 'fact-home', 'fact-new', 'retrieve', 'retrieve-new', 'retrieve-cases', 'start']) await go(h);
        // the reset in the Practice panel takes her and her papers out of every system
        await go('qualify'); await st(() => window.CMSLab.state.path3 && document.querySelector('#lab [data-a=reset]').click()); await click('dialog[open] [data-a=resetYes]'); await go('retrieve-new'); await click('#rt-up-auth [data-a=rtpick]'); if (/Guidry/.test(await p.innerText('#lab dialog[open]'))) fail('her papers are still in the folder after Start over'); await click('dialog[open] [data-a=shut]'); await go('track-contacts'); if (/Guidry/.test(await p.innerText('#lab'))) fail('she is still in the contacts after Start over');
        }
    } catch (e) { fail(String(e.message).slice(0, 500) + '\n at ' + p.url()); if (SHOTS) await p.screenshot({ path: `${SHOTS}/failed${mass ? '-mass' : ''}.png` }); }
    await ctx.close(); server.close();
};
(async () => {
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    await Promise.all([part(browser, false), part(browser, true)]); await browser.close();
    if (failures.length) { console.log(failures.join('\n')); process.exit(1); }
    console.log('LSH Devbox, the client paths: injury, family law and mass tort, twelve steps in four systems each, wrong entries refused, a score each, start over is clean.');
})();
