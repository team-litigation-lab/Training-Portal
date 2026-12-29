// LSH Devbox, the Legal websites (Nexus Records, Marks, Superior and Carrier): every page draws at three widths without an error, a broken value or sideways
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
        await page.goto(base + URL_, { waitUntil: 'load' }); await page.waitForSelector('#lab .gcards[data-g=sites]');
        return page;
    };
    const SEARCH = { kind: 'party', from: 'party', ln: 'P', rc: { d: '12/08/2026', code: '', what: 'All Court Types Party Search', crit: 'Last Name: [P]', pg: 1, cost: .1 } };
    // 1. every page at three widths side by side, the results pages with something on them
    await Promise.all([1360, 700, 375].map(async w => {
        const p = await open(w);
        const bad = await p.evaluate(async q => {
            const G = window.CMSLab.GROUPS.find(g => g.key === 'sites'), st = window.CMSLab.state, out = [], NAMES = /\bPACER\b|CM\/ECF|\bUSPTO\b|\bPCL\b|TESS|TSDR|FMCSA|\bSAFER\b|Los Angeles Superior|lacourt/i, lab = document.getElementById('lab');
            const see = async h => {
                location.hash = h; await new Promise(r => setTimeout(r, 6));
                if (document.documentElement.scrollWidth > innerWidth + 1) out.push(h + ' scrolls sideways');
                if (/undefined|NaN|\[object|Invalid Date/.test(lab.innerText)) out.push(h + ' shows a broken value');
                for (const e of lab.querySelectorAll('.appw *')) if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && e.checkVisibility()) { const t = getComputedStyle(e); if (parseFloat(t.fontSize) < 13 || +t.fontWeight < 600) { out.push(`${h}: small or thin text "${e.textContent.trim().slice(0, 30)}" (${t.fontSize}, ${t.fontWeight})`); break; } }
                const c = lab.cloneNode(true); c.querySelectorAll('.like').forEach(e => e.remove()); { const n = NAMES.exec(c.textContent); if (n) out.push(`${h} names a real site: ${c.textContent.slice(Math.max(0, n.index - 20), n.index + 30)}`); }
                if (h !== 'start' && (lab.querySelector('main')?.innerText || '').trim().length < 20) out.push(h + ' is empty');
            };
            await see('start'); if (lab.querySelectorAll('.gcards[data-g=sites] .gsys').length !== 4) out.push('the Legal websites group should have four cards');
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
        t.close = async () => { for (let i = 0; i < 40 && !rows.some(r => r.scenario === 'Nexus ' + sys[0].toUpperCase() + sys.slice(1)); i++) await p.waitForTimeout(100); await p.context().close(); };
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
    // a wrong answer, then the right one, on the practice sheet under a site
    const sheet = async (t, k, wrong, right) => { const f = t.p.locator(`#lab .psh form:has([name=t][value="${k}"])`), put = async v => { const e = f.locator('[name=v]'); if (await e.evaluate(x => x.tagName) === 'SELECT') await e.selectOption(v); else await e.fill(v); await f.locator('button').click(); }; await put(wrong); await t.done(k, false); await put(right); await t.done(k, true); };
    const superior = async () => {
        const t = await kit('superior'), { p } = t, find = async (n, c = '') => { await t.go('home'); await t.fill('scgo', { n, c }); await t.send('scgo'); }, has = async (x, what) => { for (let i = 0; i < 40; i++) { if ((await p.innerText('#lab main')).includes(x)) return; await p.waitForTimeout(50); } fail('superior: ' + what); };
        await t.go('home'); await t.shot('home'); await find('26STCV4019'); await has('No match found for case number 26STCV4019.', 'a wrong number should find nothing'); await t.shot('nomatch'); await find('26STCV40192', 'Pasadena Courthouse'); await has('No match found', 'a wrong courthouse should find nothing'); await find('26stcv40129'); await t.done('num', false);
        await t.act('scnew'); await find('26STCV40192', 'Stanley Mosk Courthouse'); await t.done('num', true); await t.shot('case'); await t.act('scto', '[data-k="fut"]'); await has('03/16/2027 at 8:30 AM in Department 47', 'the next hearing is missing'); await sheet(t, 'hear', '2027-06-08', '2027-03-16');
        await find('26PDFL02217'); await sheet(t, 'pos', 'Summons', 'Proof of service of summons'); await find('18STLC03318'); await sheet(t, 'jud', 'Victor Antonio Delgado', 'Victor Manuel Delgado'); await find('23STCV11870'); await sheet(t, 'old', '2024-07-30', '2024-08-19'); await t.shot('sheet'); await t.close();
    };
    const carrier = async () => {
        const t = await kit('carrier'), { p } = t, find = async (k, q) => { await t.go('home'); await p.locator(`#lab .cqb [value="${k}"]`).check(); await p.locator('#lab .cqb [name=q]').fill(q); await t.send('cargo'); }, has = async (x, what) => { for (let i = 0; i < 40; i++) { if ((await p.innerText('#lab main')).includes(x)) return; await p.waitForTimeout(50); } fail('carrier: ' + what); };
        await t.go('home'); await t.shot('home'); await find('USDOT', '21'); await has('No records matching USDOT Number = 21', 'an unknown number should find nothing'); await find('NAME', 'zzz'); await has('Sorry, no records matching', 'an unknown name should find nothing'); await find('NAME', 'red mesa freight'); if (await p.locator('#lab .ckm tbody tr').count() !== 3) fail('carrier: expected three Red Mesa names'); await t.shot('matches');
        await t.act('carpick', '[data-i="9902046"]'); await t.done('pick', false); await t.go('hits'); await t.act('carpick', '[data-i="9903182"]'); await t.done('pick', true); await settle(p); await t.shot('snapshot'); await t.act('carto', '[data-k="us"]'); await t.shot('inspections'); await sheet(t, 'inj', '5', '2'); await sheet(t, 'oos', '6.8%', '29%'); await t.act('carh', '[data-t="Entity Type"]'); await t.act('shut');
        await find('MC_MX', 'MC-9903318'); await has('BROKER', 'the broker did not open'); await sheet(t, 'brk', 'Carrier', 'Broker'); await find('USDOT', '9906655'); await sheet(t, 'mail', '4300 Soto Commerce Way', 'PO Box 58114, Vernon, CA 90058'); await t.close();
    };
    await Promise.all([records, marks, superior, carrier].map(f => f().catch(e => fail(`${f.name}: ${e.message.split('\n').slice(0, 4).join(' ')}`))));
    for (const n of ['Records', 'Marks', 'Superior', 'Carrier']) { const l = rows.filter(r => r.scenario === 'Nexus ' + n); if (l.length !== 1 || l[0].score !== 100 || l[0].simulator !== 'LSH Devbox') fail(`Nexus ${n}: expected one saved score of 100, got ${JSON.stringify(l.map(r => r.score))}`); }
    if (SHOTS) { const p = await open(1440); await p.locator('.gcards[data-g=sites]').scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await p.screenshot({ path: SHOTS + '/start.png' }); const q = await open(375); for (const h of ['records-home', 'records-aparty', 'records-court-c1-q', 'marks-home', 'marks-sum-99561873']) { await q.evaluate(h => { location.hash = h; }, h); await q.waitForTimeout(200); await q.screenshot({ path: `${SHOTS}/phone-${h}.png` }); } }
    await browser.close(); server.close();
    if (failures.length) { console.error('LSH Devbox, legal websites:\n - ' + failures.join('\n - ')); process.exit(1); }
    console.log('LSH Devbox, legal websites: every page, search, task and score passed.');
})();
