// LSH Devbox, the Legal websites (Nexus Records, Nexus Marks, Nexus Filing and Nexus eFile; the medical records sites have devbox-medrec.cjs and devbox-portals.cjs): every page draws at three widths without an error, a broken value or sideways
// scrolling; the real sites are named on the start page only; a wrong search, case, document or client code never counts; all twenty practice tasks
// can be done through the screens; and each site saves one score.
// Usage: node .github/scripts/devbox-sites.cjs   (from the repository root; needs `npm i playwright`; SHOTS=folder also takes pictures)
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
        await page.goto(base + URL_, { waitUntil: 'load' }); await page.waitForSelector('#lab .gcards[data-g=sites]', { state: 'attached' });
        return page;
    };
    const SEARCH = { kind: 'party', from: 'party', ln: 'P', rc: { d: '12/08/2026', code: '', what: 'All Court Types Party Search', crit: 'Last Name: [P]', pg: 1, cost: .1 } };
    // 1. every page at three widths side by side, the results pages with something on them
    await Promise.all([1360, 700, 375].map(async w => {
        const p = await open(w);
        const bad = await p.evaluate(async q => {
            const G = window.CMSLab.GROUPS.find(g => g.key === 'sites'), st = window.CMSLab.state, out = [], NAMES = /\bPACER\b|MSPRP|Secondary Payer Recovery|CM\/ECF|\bECF\b|\bUSPTO\b|\bPCL\b|TESS|TSDR|Odyssey|Tyler|eFileCA|File & Serve|ChartSwap|Datavant|Ciox|Smart ?Request|DigitalOwl|PayPal/i, lab = document.getElementById('lab');
            const see = async h => {
                location.hash = h; await new Promise(r => setTimeout(r, 6));
                if (document.documentElement.scrollWidth > innerWidth + 1) out.push(h + ' scrolls sideways');
                if (/undefined|NaN|\[object|Invalid Date/.test(lab.innerText)) out.push(h + ' shows a broken value');
                for (const e of lab.querySelectorAll('.appw *')) if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && e.checkVisibility()) { const t = getComputedStyle(e); if (parseFloat(t.fontSize) < 13 || +t.fontWeight < 600) { out.push(`${h}: small or thin text "${e.textContent.trim().slice(0, 30)}" (${t.fontSize}, ${t.fontWeight})`); break; } }
                const c = lab.cloneNode(true); c.querySelectorAll('.like').forEach(e => e.remove()); { const n = NAMES.exec(c.textContent); if (n) out.push(`${h} names a real site: ${c.textContent.slice(Math.max(0, n.index - 20), n.index + 30)}`); }
                if (h !== 'start' && (lab.querySelector('main')?.innerText || '').trim().length < 20) out.push(h + ' is empty');
            };
            await see('start'); if (lab.querySelectorAll('.gcards[data-g=sites] .gsys').length !== Object.keys(G.sys).length) out.push('the Legal websites group is missing a card');
            await see('records'); await see('marks'); st.site.records.q = q; st.site.records.sc = [{ id: 'c1', x: 'Ours' }]; st.site.records.ss = [{ id: 1, n: 'Last Name: [P]', d: '12/08/2026 09:00', q }];
            for (const [k, s] of Object.entries(G.sys)) for (const h of s.pages()) await see(`${k}-${h}`);
            for (const x of [false, true]) for (const v of ['grid', 'list', 'row']) { Object.assign(st.site.marks, { q: 'kestr*', k: 'wm', x, v, op: ['st', 'cl', 'so', 'cf'] }); await see('marks'); await see('marks-results'); }
            return out;
        }, SEARCH);
        bad.slice(0, 12).forEach(b => fail(`[${w}] ${b}`)); await p.context().close();
    }));
    // 2. the twenty tasks, through the screens; each site in a browser of its own
    const kit = async sys => {
        const p = await open(1360), t = { p };
        t.go = async h => { await p.evaluate(h => { location.hash = h; }, `${sys}-${h}`); await settle(p); };
        t.act = (a, x = '') => p.locator(`#lab [data-a="${a}"]${x}`).first().click();
        t.fill = async (f, o) => { for (const [k, v] of Object.entries(o)) { const e = p.locator(`#lab form[data-f="${f}"] [name="${k}"]`).first(); if (await e.evaluate(x => x.tagName) === 'SELECT') await e.selectOption(v); else await e.fill(v); } };
        t.send = async f => { await p.locator(`#lab form[data-f="${f}"] button:not([type=button]):not([type=reset])`).last().click(); await settle(p); };
        t.done = async (k, yes) => { await settle(p); const l = await p.evaluate(s => window.CMSLab.state.did[s] || [], sys); if (l.includes(k) !== yes) fail(`${sys}: ${k} ${yes ? 'did not count' : 'counted with a wrong entry'}`); };
        t.shot = async n => { if (SHOTS) { await p.waitForTimeout(250); await p.screenshot({ path: `${SHOTS}/${sys}-${n}.png` }); } };
        t.count = async (n, what) => { const g = await p.locator('#lab .rh em').innerText(); if (g !== String(n)) fail(`records: ${what} found ${g}, expected ${n}`); };
        t.close = async () => { for (let i = 0; i < 40 && !rows.some(r => r.scenario === (sys === 'efile' ? 'Nexus eFile' : 'Nexus ' + sys[0].toUpperCase() + sys.slice(1))); i++) await p.waitForTimeout(100); await p.context().close(); };
        return t;
    };
    const records = async () => {
        const t = await kit('records'), { p } = t, star = async i => { await t.act('pclstar', `[data-i="${i}"]`); await t.fill('pclstar', { x: 'Checked' }); await t.shot('savecase'); await t.send('pclstar'); };
        await t.go('home'); await t.shot('home'); await t.go('party'); await t.fill('pclfind', { ln: 'Prescott', fn: 'Tanya' }); await t.send('pclfind'); await t.count(2, 'Tanya Prescott'); await star('c1'); await t.done('case', false); await t.act('pclstar', '[data-i="c1"]');
        await t.go('code'); await t.fill('pclcode', { code: '00 110' }); await t.send('pclcode'); await t.done('code', false); await t.fill('pclcode', { code: '00110' }); await t.shot('code'); await t.send('pclcode'); await t.done('code', true);
        await t.go('aparty'); await t.fill('pclfind', { ln: 'Prescott' }); await p.selectOption('#pq-ct', 'Civil'); await settle(p); if (await p.inputValue('#pq-ln') !== 'Prescott') fail('records: choosing a court type cleared the form'); if (!await p.locator('#pq-ns').count()) fail('records: Civil shows no Nature of Suit'); await t.shot('advanced'); await t.act('pclmap'); await t.shot('map'); await t.act('pclreg', '[data-k="7"]'); await t.send('pclfind'); await t.count(2, 'Prescott, civil, Seventh Circuit'); await t.shot('results');
        await t.go('party'); await t.fill('pclfind', { ln: 'Prescott', fn: 'Tanya' }); await t.send('pclfind'); await star('c6'); await t.done('case', false); await star('c1'); await t.done('case', true); await t.act('pclsave'); await t.go('searches'); await t.shot('searches'); await t.act('pclrerun'); await t.shot('rerun'); await t.act('pclrun'); await settle(p); await t.count(2, 'the saved search');
        await t.go('cases'); await p.click('#lab a:text-is("1:2026cv14417")'); await settle(p); await t.shot('court'); await t.go('court-c1-q'); await t.shot('query'); await t.send('ecfq'); await t.shot('menu'); await p.click('#lab .qmenu a:has-text("Docket Report")'); await settle(p);
        await t.send('ecfdkt'); await t.done('dkt', false); await t.go('court-c1-dkt'); await t.fill('ecfdkt', { f1: '2026-12-01' }); await t.shot('docketform'); await t.send('ecfdkt'); await t.done('dkt', true); await t.shot('docket'); if (await p.locator('#lab .dkt tbody tr').count() !== 3) fail('records: the docket should show three entries from 12/01/2026');
        await t.act('ecfdoc', '[data-n="8"]'); await settle(p); await t.act('ecfok'); await t.done('doc', false); await t.go('court-c1-sheet'); await t.act('ecfdoc', '[data-n="9"]'); await settle(p); await t.shot('charge'); await t.done('doc', false); await t.act('ecfok'); await t.done('doc', true); await t.shot('document');
        await t.go('case'); await t.fill('pclfind', { ti: 'Coastline' }); await t.send('pclfind'); await t.count(2, 'Coastline in the title'); await star('c7'); await t.done('old', false); await t.act('pclstar', '[data-i="c7"]'); await t.go('code'); await t.fill('pclcode', { code: '00108' }); await t.send('pclcode'); await t.go('results'); await star('c8'); await t.done('old', false); await star('c7'); await t.done('old', true);
        await t.go('billing'); await t.shot('billing'); const sum = await p.evaluate(() => window.CMSLab.state.site.records.bill.reduce((a, x) => a + x.cost, 0)); if (!(await p.innerText('#lab main')).includes('$' + sum.toFixed(2))) fail('records: the billing total is wrong'); await t.go('courts'); await t.shot('courts'); await p.fill('#find', 'texas'); if (await p.locator('#lab tbody tr:visible').count() !== 2) fail('records: the court filter does not work'); await t.close();
    };
    const marks = async () => {
        const t = await kit('marks'), { p } = t, find = async (k, q) => { await p.locator('#lab .kd>summary').click(); await t.act('tmkind', `[data-k="${k}"]`); await t.fill('tmgo', { q }); await t.send('tmgo'); }, n = async (want, what) => { const g = await p.locator('#lab .trs header b').innerText(); if (g.split(' ')[0] !== String(want)) fail(`marks: ${what} found ${g}, expected ${want}`); };
        await t.go('home'); await t.shot('home'); await find('wm', 'kestrel'); await n(4, 'kestrel'); await t.shot('grid'); await find('wm', 'kestr*'); await n(7, 'kestr*'); await t.act('tmv', '[data-k="list"]'); await t.shot('list'); await t.act('tmv', '[data-k="row"]'); await t.shot('rows');
        await p.locator('#lab [data-wc=tmst][data-k=CA]').uncheck(); await n(4, 'kestr*, live'); await t.done('wide', false); await t.act('tmmode', '[data-k="1"]'); await p.selectOption('#tm-cl', '021'); await n(2, 'kestr*, live, class 021'); await t.done('wide', true); await t.act('tmv', '[data-k="grid"]');
        const exp = async k => { await p.locator('#lab .ex>summary').click(); await t.act('tmexp', `[data-k="${k}"]`); }; await p.locator('#lab [data-wc=tmtag]').first().check(); await exp('tag'); await t.done('tag', false); await p.locator('#lab [data-wc=tmtag]').nth(1).check(); await t.shot('expert'); await exp('tag'); await t.done('tag', true); await exp('hist');
        await t.act('tmreset'); await find('ft', 'CM:kestr* AND IC:021 AND LD:true'); await n(2, 'the field tag search'); await find('sn', '88312904'); await n(1, 'the serial number'); await t.done('num', false); await find('rn', '6,312,874'); await n(1, 'the registration number'); await t.done('num', true);
        await p.click('#lab .trs dl a'); await settle(p); await t.shot('summary'); await p.click('#lab .sb a'); await settle(p); await t.shot('status'); await t.done('maint', false); await p.click('#lab .tabs a:text-is("Maintenance")'); await t.done('maint', true); if (!/03\/09\/2027/.test(await p.innerText('#lab main'))) fail('marks: the maintenance date does not match the case file');
        await t.go('det-99358214-docs'); await t.act('tmdoc', '[data-n="1"]'); await t.done('noa', false); await t.go('det-99358214-docs'); await t.act('tmdoc', '[data-n="0"]'); await t.done('noa', true); if (!/03\/15\/2027/.test(await p.innerText('#lab main'))) fail('marks: the statement of use date does not match the case file'); await t.shot('notice'); await t.close();
    };
    const filing = async () => {
        const t = await kit('filing'), { p } = t, sel = (n, v) => p.selectOption(`#lab main [name="${n}"]`, v), said = async (re, what) => { if (!re.test(await p.innerText('#lab main'))) fail(`filing: ${what} (${(await p.innerText('#lab main')).slice(0, 160).replace(/\n/g, ' ')})`); };
        // every screen of a filing is also looked at on a phone
        const next = async (f = 'cfs') => { await t.send(f); await p.setViewportSize({ width: 375, height: 800 }); const w = await p.evaluate(() => [document.documentElement.scrollWidth > innerWidth + 1, /undefined|NaN|\[object/.test(document.getElementById('lab').innerText), location.hash]); if (w[0]) fail(`filing: ${w[2]} scrolls sideways on a phone`); if (w[1]) fail(`filing: ${w[2]} shows a broken value`); if (SHOTS) await t.shot('phone' + w[2].replace('#', '-')); await p.setViewportSize({ width: 1360, height: 900 }); };
        const file = async (i, n) => { await t.act('cfbr', `[data-i="${i}"]`); await p.click(`#lab-dlg [data-a=cfuse][data-n="${n}"]`); await settle(p); };
        const party = async (q, pick, role) => { await t.fill('cfps', { l: q }); await t.send('cfps'); if (pick) { await p.selectOption('#cf-hit', { label: pick }); await t.act('cfpick'); } else await t.act('cfmake'); if (!pick) await t.fill('cfparty', { l: 'Colvin', f: 'Marguerite', m: 'Ann' }); await sel('ro', role); await t.shot('party'); await next('cfparty'); };
        const open = async ori => {
            await t.go('civil'); await t.shot('civil'); await p.click('#lab .evs a:text-is("Open a Civil Case")'); await settle(p); await next('cfo0'); await next('cfo1'); if (!/open-2/.test(p.url())) fail('filing: a case went on without a cause of action');
            await p.fill('#lab [data-n=cause][data-wc]', 'product'); await p.locator('#lab [data-n=cause][data-wc]').blur(); if (!/Product/.test(await p.inputValue('#cf-cause'))) fail('filing: the cause filter does not work');
            for (const [n, v] of Object.entries({ jur: '4 (Diversity)', nos: '367 (Personal Injury: Health Care/Pharmaceutical Personal Injury Product Liability)', ori, cp: '2 (Citizen of Another State)', cd: '4 (Incorporated or Principal Place of Business in This State)', jd: 'p (Plaintiff)', cty: 'XX US, Outside State' })) await sel(n, v);
            await t.fill('cfo1', { dem: '75' }); await t.shot('casedata'); await next('cfo1'); await party('Colvin', null, 'pla'); await t.fill('cfps', { l: 'Velvet' }); await t.send('cfps'); await t.shot('partysearch'); await party('Velvet Crown', 'Velvet Crown Beauty Brands, Inc.', 'dft'); await party('Crown', 'Crown Lane Distribution, LLC', 'dft');
            await t.act('cfcreate'); await t.act('cfyes'); await settle(p); await said(/has been opened/, 'no case number was given'); await t.shot('opened');
        };
        await t.go('home'); await t.shot('home'); await open('1 (Original Proceeding)'); await t.done('open', false); await said(/Origin should be 8/, 'a wrong origin is not explained'); await t.act('cfvoid'); await settle(p); await open('8 (Multidistrict Litigation - Direct File)'); await t.done('open', true);
        const complaint = async sheet => {
            await sel('ev', 'Civil Case - Complaint'); await t.shot('event'); await next(); await next(); await said(/not an attorney of record/, 'a first filing gives no warning'); await next(); await sel('p', { index: 0 }); await t.shot('filer'); await next(); await t.shot('attorney'); await next(); await p.check('#lab [name=g][value=dft]'); await next();
            await file('m', 'Colvin Complaint, draft 2.docx'); await next(); await said(/not a well-formed PDF/, 'a Word file was taken'); await file('m', 'Colvin Complaint.pdf'); await file('0', sheet); await sel('c0', 'Civil Cover Sheet'); await t.shot('documents'); await next();
            await t.fill('cfs', { c1: 'Out of State', c2: 'Out of State', c3: 'Cook' }); await next(); await next(); await p.check('#lab [name=comp][value=y]'); await t.fill('cfs', { court: 'N.D. Illinois', num: 'MDL No. 3060', judge: 'Castellaw' }); await next(); await p.check('#lab [name=jury][value=y]'); await next(); await next(); await t.shot('feewarning'); await next();
            await next(); await said(/Amount Due/, 'the fee was skipped'); await p.check('#lab [name=pm][value=card]'); await t.shot('payment'); await next(); await p.check('#lab [name=sum][value=y]'); await next(); await t.shot('text'); await next(); await said(/receipt number PRACTICE/, 'the receipt is not in the docket text'); await t.shot('final'); await next(); await said(/Notice of Electronic Filing/, 'no notice came back');
        };
        await t.act('cflead'); await settle(p); await complaint('Colvin Retainer Agreement.pdf'); await t.done('compl', false); await said(/retainer agreement is private/, 'a private paper was not caught'); await t.act('cferr'); await said(/FILED IN ERROR/, 'the entry was not marked');
        // the attorney is on the case now, so a second complaint skips two screens; a fresh case is the clean way
        await t.go('open'); await open('8 (Multidistrict Litigation - Direct File)'); await t.act('cflead'); await settle(p); await complaint('Colvin Civil Cover Sheet.pdf'); await t.shot('notice'); await t.done('compl', true);
        const motion = async (ex, no) => { await t.go('ev-1-mot'); await sel('ev', 'Extension of Time'); await next(); await t.fill('cfs', { no: '26-99999' }); await next(); if (!/ev-2/.test(p.url())) fail('filing: a wrong case number was taken'); await t.fill('cfs', { no }); await t.act('cffind'); await next(); if (/attorney of record/.test(await p.innerText('#lab main'))) await next(); await sel('p', { index: 0 }); await next(); if (/associations do not exist/.test(await p.innerText('#lab main'))) await next(); await file('m', 'Prescott Motion for Extension of Time.pdf'); await file('0', ex); await sel('c0', 'Exhibit(s)'); await t.fill('cfs', { d0: 'A' }); await next(); await t.fill('cfs', { txt: 'to serve fact sheet' }); await next(); await next(); };
        await motion('Prescott Exhibit A, records request log.pdf', '26-14417'); await t.done('motion', false); await said(/Social Security/, 'the unredacted exhibit was not caught'); await t.act('cferr'); await motion('Prescott Exhibit A, redacted.pdf', '1:26-cv-14419'); await t.done('motion', false); await motion('Prescott Exhibit A, redacted.pdf', '1:26-cv-14417'); await t.done('motion', true); await t.shot('motion');
        const n = (await p.url()).split('-').pop(), cos = async () => { await t.go('ev-1-svc'); await sel('ev', 'Certificate of Service'); await next(); await t.fill('cfs', { no: '26-14417' }); await next(); await sel('p', { index: 0 }); await next(); await file('m', 'Prescott Certificate of Service.pdf'); await next(); await p.check(`#lab [name=ln][value="${n}"]`); await t.shot('link'); await next(); await next(); await next(); };
        if (!await p.evaluate(() => window.CMSLab.state.site.filing.seen)) { await cos(); await t.done('cos', false); }
        await t.go('list'); await t.fill('cfml', { no: '26-14417' }); await t.send('cfml'); await said(/Manual Notice List[\s\S]*Crown Lane/, 'the mailing list is wrong'); await t.shot('mailing'); await cos(); await t.done('cos', true);
        await t.go('mail'); await t.act('cfml1'); await settle(p); await t.act('cfes'); await t.fill('cfem', { e: 'casefilings@calderwhitmore.example' }); await p.check('#lab [name=how][value=filing]'); await p.check('#lab [name=fmt][value=HTML]'); await t.shot('email'); await next('cfem'); await t.act('cfret'); await t.done('mail', false); await t.act('cfml2'); await t.done('mail', true);
        await t.go('log'); await t.shot('log'); await t.go('docket-c1'); await t.shot('docket'); await t.go('search'); await t.fill('cfsr', { q: 'service' }); await t.send('cfsr'); await said(/Certificate of Service/, 'the event search does not work'); await t.close();
    };
    const efile = async () => {
        const t = await kit('efile'), { p } = t, said = async (re, what) => { if (!re.test(await p.innerText('#lab main'))) fail(`efile: ${what} (${(await p.innerText('#lab main')).slice(0, 160).replace(/\n/g, ' ')})`); };
        // every step is also looked at on a phone
        const phone = async () => { await p.setViewportSize({ width: 375, height: 800 }); const w = await p.evaluate(() => [document.documentElement.scrollWidth > innerWidth + 1, /undefined|NaN|\[object/.test(document.getElementById('lab').innerText), location.hash]); if (w[0]) fail(`efile: ${w[2]} scrolls sideways on a phone`); if (w[1]) fail(`efile: ${w[2]} shows a broken value`); await p.setViewportSize({ width: 1360, height: 900 }); };
        const next = async () => { await phone(); await t.act('efnext'); await settle(p); }, at = async (n, what) => { if (!new RegExp(`-${n}$`).test(p.url())) fail(`efile: ${what} (at ${p.url().split('#')[1]})`); };
        const pick = async (k, v) => { await p.selectOption('#ef-' + k, v); await settle(p); };
        const use = async (k, n) => { await t.act('efpick', `[data-k="${k}"]`); await t.act('efuse', `[data-n="${n}"]`); await settle(p); };
        const save = async () => { await phone(); await t.send('effil'); }, filing = async (o) => { await t.act('effadd'); await settle(p); if (o.serve) await p.check('#lab [name=ft][value="eFile and Serve"]'); else await p.check('#lab [name=ft][value="eFile Only"]'); await p.selectOption('#ef-code', o.code); await p.check('#lab [name=on][value="0"]'); await use('m', o.f); await p.selectOption('#lab [name=secm]', o.sec || 'Public'); await save(); };
        const fees = async (res, fa) => { await pick('pay', 'card'); await pick('res', res); await pick('fa', fa); await next(); await at(5, 'the fees step went on before the fees were calculated'); await t.act('efcalc'); await settle(p); await next(); };
        const submit = async want => { await phone(); await t.act('efsubmit'); await settle(p); await at(6, 'an envelope went out without the agreements'); await p.check('#lab [name=ok]'); await p.check('#lab [name=ok2]'); await t.act('efsubmit'); await settle(p); const g = await p.innerText('#lab-dlg .ef-chip'); if (g !== want) fail(`efile: expected ${want}, got ${g}: ${(await p.innerText('#lab main')).slice(0, 400).replace(/\n/g, ' ')}`); if (!t.sent) { t.sent = 1; await t.shot('submitted'); } await p.click('#lab-dlg .go'); await settle(p); await phone(); };
        // the accepted petition: the original file does not count, the court's copy does
        await t.go('home'); await t.shot('home'); await t.go('history'); await t.shot('history'); await t.act('effilter'); await p.selectOption('#lab-dlg [name=st]', 'Accepted'); await p.click('#lab-dlg .go'); await settle(p); if (await p.locator('#lab .ef-env').count() !== 4) fail('efile: the status filter does not work'); await t.act('effilter'); await t.act('effx0');
        await t.go('env-17231166'); await p.locator('#lab .ef-fd summary').first().click(); await t.act('efdoc', '[data-f="0"][data-k="o"]'); await t.done('stamp', false); await t.act('shut'); await t.act('efdoc', '[data-f="0"][data-k="c"]'); await t.shot('courtcopy'); await t.done('stamp', true); await t.act('shut');
        // the proof of service: a wrong number finds nothing; the unsigned copy comes back rejected and is corrected from a copy
        await t.go('search'); await t.fill('effind', { loc: 'Los Angeles Superior Court - Pasadena Courthouse', q: '26PDFL99999' }); await t.send('effind'); await said(/No Results Found/, 'a wrong case number found something'); await t.go('search'); await t.fill('effind', { q: '26pdfl02214' }); await t.shot('search'); await t.send('effind'); await phone(); await t.act('efinto'); await settle(p); await t.shot('parties'); await next();
        await next(); await at(3, 'an envelope went on without a filing'); await t.shot('filings'); await filing({ code: 'Proof of Service of Summons', f: 'Castellanos Proof of Service FL-115, unsigned.pdf' }); await next(); await next(); await fees('0', 'Elena Whitmore'); await submit('Rejected'); await t.done('pos', false); await said(/has not signed it/, 'the clerk gives no reason'); await t.shot('rejected');
        await t.act('efcopy'); await settle(p); await next(); await next(); await t.act('effed'); await settle(p); await use('m', 'Castellanos Proof of Service FL-115, signed.pdf'); await t.shot('filing'); await save(); await next(); await next(); await t.act('efcalc'); await settle(p); await t.shot('fees'); await next(); await t.shot('summary'); await submit('Accepted'); await t.done('pos', true); await t.shot('accepted');
        // the other side's lawyer: a misspelled address does not count
        const con = { f: 'Kenji', l: 'Ito', firm: 'Ito & Park LLP' }; await t.go('contacts'); await t.act('efcon', '[data-i="-1"]'); await t.fill('efcon', { ...con, e: 'kito@itoparks.example' }); await t.shot('contact'); await t.send('efcon'); await t.done('contact', false); await t.act('efcon', '[data-i="1"]'); await t.fill('efcon', { e: 'kito@itopark.example' }); await t.send('efcon'); await t.done('contact', true); await phone();
        // the rejected envelope, first with its file corrected but nobody served
        await t.go('env-17251830'); await t.act('efcopy'); await settle(p); const id = p.url().match(/draft-(\d+)/)[1]; await next(); await next(); await t.act('effed', '[data-i="1"]'); await settle(p); await use('m', 'Castellanos Income and Expense Declaration FL-150, redacted.pdf'); await save(); await next(); await next(); await t.act('efcalc'); await settle(p); await next(); await submit('Rejected'); await t.done('refile', false);
        await t.act('efcopy'); await settle(p); await next(); await next(); for (const i of [0, 1]) { await t.act('effed', `[data-i="${i}"]`); await settle(p); await p.check('#lab [name=ft][value="eFile and Serve"]'); await save(); } await next(); await next(); await at(4, 'eFile and Serve went on without a contact'); await p.locator('#lab .ef-sv summary').nth(1).click(); await t.act('efsvfirm', '[data-p="1"]'); await t.act('efsvadd', '[data-i="1"]'); await settle(p); await t.shot('service'); await next(); await t.act('efcalc'); await settle(p); if (!/\$60\.00/.test(await p.innerText('#lab .ef-fee .tot'))) fail('efile: the motion fee is wrong'); await next(); await submit('Accepted'); await t.done('refile', true);
        // the new probate case, first with the confidential form left public
        await t.go('start'); await t.shot('start'); await t.act('efnew'); await settle(p); await next(); await at(1, 'a new case went on without its court'); await pick('loc', 'Los Angeles Superior Court - Stanley Mosk Courthouse'); await pick('cat', 'Probate'); await pick('ty', 'Decedent’s Estate - Letters of Administration'); await t.shot('caseinfo'); await next(); await next(); await at(2, 'a new case went on without its parties');
        await t.act('efparty', '[data-i="0"]'); await t.fill('efp', { f: 'Siobhan', l: 'Brennan', at: 'Eleanor Hollister' }); await t.shot('party'); await t.send('efp'); await t.act('efparty', '[data-i="1"]'); await t.fill('efp', { f: 'Kevin', m: 'James', l: 'Brennan', dod: '2026-10-14' }); await t.send('efp'); await next();
        await filing({ code: 'Petition for Letters of Administration', f: 'Brennan Petition DE-111, signed.pdf' }); await filing({ code: 'Duties and Liabilities of Personal Representative', f: 'Brennan Duties and Liabilities DE-147.pdf' }); await filing({ code: 'Confidential Supplement to Duties and Liabilities', f: 'Brennan Confidential Supplement DE-147S.pdf' }); await next(); await next(); await fees('0', 'Eleanor Hollister'); await submit('Rejected'); await t.done('probate', false); await said(/set to Confidential/, 'the confidential form passed as public');
        await t.act('efcopy'); await settle(p); await next(); await next(); await t.act('effed', '[data-i="2"]'); await settle(p); await p.selectOption('#lab [name=secm]', 'Confidential'); await save(); await next(); await next(); await t.act('efcalc'); await settle(p); await next(); await submit('Accepted'); await t.done('probate', true); await said(/26STPB\d{5}/, 'the new case has no number');
        for (const h of ['drafts', 'history', 'bookmarks', 'reports', 'home']) { await t.go(h); await phone(); } await t.close();
    };
    await Promise.all([records, marks, filing, efile].map(f => f().catch(e => fail(`${f.name}: ${e.message.split('\n').slice(0, 4).join(' ')}`))));
    for (const n of ['Records', 'Marks', 'Filing', 'eFile']) { const l = rows.filter(r => r.scenario === 'Nexus ' + n); if (l.length !== 1 || l[0].score !== 100 || l[0].simulator !== 'LSH Devbox') fail(`Nexus ${n}: expected one saved score of 100, got ${JSON.stringify(l.map(r => r.score))}`); }
    if (SHOTS) { const p = await open(1440); await p.click('#lab [data-use=sites] summary'); await p.locator('.gcards[data-g=sites]').scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await p.screenshot({ path: SHOTS + '/start.png' }); const q = await open(375); for (const h of ['records-home', 'records-aparty', 'records-court-c1-q', 'marks-home', 'marks-sum-99561873', 'filing-civil', 'filing-ev-1-mot', 'efile-home', 'efile-history']) { await q.evaluate(h => { location.hash = h; }, h); await q.waitForTimeout(200); await q.screenshot({ path: `${SHOTS}/phone-${h}.png` }); } }
    await browser.close(); server.close();
    if (failures.length) { console.error('LSH Devbox, legal websites:\n - ' + failures.join('\n - ')); process.exit(1); }
    console.log('LSH Devbox, legal websites: every page, search, task and score passed.');
})();
