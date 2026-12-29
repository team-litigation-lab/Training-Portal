// LSH Devbox, the medical side (Nexus Med, Chart and Care): every page draws at three widths without an error, a broken value or sideways
// scrolling; the real systems are named on the start page only; every mock document has text; a wrong entry never counts; all fifteen
// practice tasks can be done through the screens; each prototype saves one score; and the roles in Nexus Care open only their own pages.
// Usage: node .github/scripts/devbox-medical.cjs   (from the repository root; needs `npm i playwright`; SHOTS=folder also takes pictures)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd(), URL_ = '/devbox/index.html', SHOTS = process.env.SHOTS || '';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
const failures = [], fail = m => failures.push(m), rows = [];
const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x');
    const body = await new Promise(r => { let b = ''; req.on('data', c => { b += c; }); req.on('end', () => r(b)); });
    const send = o => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return send({ success: true, user: { username: 'medtest', fullName: 'Lei Abut', userType: 'Trainee', batchId: 'B250926' } });
    if (u.pathname === '/api/sim-results') {
        if (req.method !== 'POST') return send({ success: true, results: rows.slice(0, 1) });
        rows.unshift(Object.assign({ id: rows.length + 1 }, JSON.parse(body))); return send({ success: true });
    }
    if (u.pathname.startsWith('/api/')) return send({ success: true });
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { if (/devbox/.test(u.pathname)) fail('missing file ' + u.pathname); res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
(async () => {
    await new Promise(r => server.listen(0, r));
    const base = `http://localhost:${server.address().port}`;
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const open = async width => {
        const ctx = await browser.newContext({ viewport: { width, height: 850 }, deviceScaleFactor: SHOTS ? 2 : 1 });
        if (!SHOTS) await ctx.route(x => x.hostname !== 'localhost', r => r.abort());
        const page = await ctx.newPage(); page.setDefaultTimeout(5000);
        page.on('pageerror', e => fail(`page error at ${page.url().split('#')[1] || 'start'}: ${e.message}`));
        await page.goto(base + URL_, { waitUntil: 'load' }); await page.waitForSelector('#lab .gcards[data-g=medical]', { state: 'attached' });
        return page;
    };
    // 1. every page of the three, as every role, at three widths side by side
    await Promise.all([1360, 700, 375].map(async w => {
        const p = await open(w);
        const bad = await p.evaluate(async () => {
            const G = window.CMSLab.GROUPS.find(g => g.key === 'medical'), L = { MED: G.sys, KIT: G.kit, state: window.CMSLab.state }, out = [], NAMES = /AdvancedMD|eClinicalWorks|OpenEMR|\bTebra|Kareo|healow|\beCW\b/i, lab = document.getElementById('lab');
            const see = async h => {
                location.hash = h; await new Promise(r => setTimeout(r, 6));
                if (document.documentElement.scrollWidth > innerWidth + 1) out.push(h + ' scrolls sideways');
                if (/undefined|NaN|\[object/.test(lab.innerText)) out.push(h + ' shows a broken value');
                for (const e of lab.querySelectorAll('.appw *')) if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && e.checkVisibility()) { const t = getComputedStyle(e); if (parseFloat(t.fontSize) < 13 || +t.fontWeight < 600) { out.push(`${h}: small or thin text "${e.textContent.trim().slice(0, 30)}" (${t.fontSize}, ${t.fontWeight})`); break; } }
                const c = lab.cloneNode(true); c.querySelectorAll('.like').forEach(e => e.remove()); { const n = NAMES.exec(c.textContent); if (n) out.push(`${h} names a real system: ${c.textContent.slice(Math.max(0, n.index - 20), n.index + 30)}`); };
                if (h !== 'start' && !h.startsWith('pfile') && (lab.querySelector('main')?.innerText || '').trim().length < 20) out.push(h + ' is empty');
            };
            await see('start'); for (const q of L.KIT.C().pt) if (q.docs.length) await see('pfile-' + q.id);
            for (const [k, s] of Object.entries(L.MED)) for (const h of s.pages()) await see(`${k}-${h}`);
            for (const r of ['receptionist', 'accountant', 'clinician', 'admin']) { L.state.md.care.role = r; for (const h of L.MED.care.pages()) await see('care-' + h); }
            for (const e of ['.gcards[data-g=medical] .gsys', '.ghead']) if (!(location.hash = 'start', await new Promise(r => setTimeout(r, 20)), lab.querySelector(e))) out.push('start page has no ' + e);
            lab.querySelectorAll('details.use').forEach(d => { d.open = true; }); const g = lab.querySelector('.cards').getBoundingClientRect(), m = lab.querySelector('.gcards[data-g=medical]').getBoundingClientRect(); if (m.top < g.bottom) out.push('the Medical group is not below the legal one');
            if (lab.querySelectorAll('.gcards[data-g=medical] .gsys').length !== 3) out.push('the Medical group should have three cards');
            for (const q of L.KIT.C().pt) for (const d of q.docs) if (L.KIT.paper(q, d[0]).includes('added this file by name only')) out.push(`${q.id}: ${d[0]} has no text`);
            return out;
        });
        bad.slice(0, 12).forEach(b => fail(`[${w}] ${b}`)); await p.context().close();
    }));
    // 2. the fifteen tasks, through the screens; each prototype in a browser of its own
    const kit = async sys => {
        const p = await open(1360), t = { p };
        t.go = async h => { await p.evaluate(h => { location.hash = h; }, `${sys}-${h}`); await p.waitForTimeout(40); };
        t.act = (a, x = '') => p.locator(`#lab [data-a="${a}"]${x}`).first().click();
        t.fill = async (f, o) => { for (const [k, v] of Object.entries(o)) { const e = p.locator(`#lab form[data-f="${f}"] [name="${k}"]`).first(); if (await e.evaluate(x => x.tagName) === 'SELECT') await e.selectOption(v); else await e.fill(v); } };
        t.send = f => p.locator(`#lab form[data-f="${f}"] .go`).last().click();
        t.save = () => p.locator('#lab form button:text-is("Save")').first().click();
        t.done = async (k, yes) => { await p.waitForTimeout(30); const l = await p.evaluate(s => window.CMSLab.state.did[s] || [], sys); if (l.includes(k) !== yes) fail(`${sys}: ${k} ${yes ? 'did not count' : 'counted with a wrong entry'}`); };
        t.shot = async n => { if (SHOTS) { await p.waitForTimeout(250); await p.screenshot({ path: `${SHOTS}/${sys}-${n}.png` }); } };
        t.close = async () => { for (let i = 0; i < 40 && !rows.some(r => r.scenario === 'Nexus ' + sys[0].toUpperCase() + sys.slice(1)); i++) await p.waitForTimeout(100); await p.context().close(); };
        return t;
    };
    const med = async () => {
        const t = await kit('med'), { p } = t;
        await t.go('sched'); await t.shot('scheduler'); await t.act('amnew');
        await t.fill('amappt', { pt: 'fontaine', ty: 'ORTHO FOLLOW UP', prov: 'lindqvist', d: '2026-12-10', t: '11:00', dur: '30' }); await t.shot('booking'); await t.send('amappt'); await t.done('appt', false);
        await t.go('sched'); await t.act('amnew'); await t.fill('amappt', { pt: 'fontaine', ty: 'ORTHO FOLLOW UP', prov: 'lindqvist', d: '2026-12-10', t: '10:30', dur: '30' }); await t.send('amappt'); await t.done('appt', true);
        await t.go('pt-tolliver-ins'); await t.fill('amins', { claim: 'LMA-26-558402' }); await t.save(); await t.done('ins', false); await t.fill('amins', { claim: 'LMA-26-558204' }); await t.save(); await t.done('ins', true); await t.go('pt-tolliver-demo'); await t.shot('patient'); await t.go('pt-tolliver-ins'); await t.shot('insurance'); await t.go('pt-tolliver-trans'); await t.shot('transactions'); for (const [k, x] of [['daily', 'Charge'], ['aging', 'Lone Meridian Auto'], ['csa', 'Problem'], ['apptrep', 'Time']]) { await t.go(k); await p.locator('#lab form[data-f="amrun"] button.vb:text-is("Run Report")').click(); if (!(await p.locator('#lab .rpt').textContent()).includes(x)) fail(`med: report ${k} came out empty`); await t.shot('report-' + k); } await t.go('carriers'); await t.shot('carriers');
        await t.go('chg-ibarra'); const add = async o => { await t.fill('amchg', o); await t.act('amadd2'); }, go = () => p.locator('#lab form[data-f="amchg"] button.vb:text-is("Process")').click();
        await add({ dx1: 'S39.012D', c: '99213' }); await add({ c: '97110', u: '1' }); await t.act('amled', '[data-i="1"]'); await add({ u: '2' }); await t.shot('charges'); await go(); await t.done('charge', true);
        await t.go('claims-submit'); await t.go('claims-inspect'); await t.shot('claims'); await t.act('amedit', '[data-n="118207"]'); await t.fill('amedit', { dx0: 'M54.50' }); await t.send('amedit'); await t.done('claim', false); await t.go('claims-submit'); await t.act('amsubmit'); await t.done('claim', true);
        await t.go('pay-fontaine'); const ok = () => p.locator('#lab form[data-f="ampay"] button.vb:text-is("OK")').click(); await t.fill('ampay', { from: 'ins', chk: '4471902', no: '118203', amt: '158.72', p0: '102.72', p1: '50' }); await ok(); await t.done('pay', false); await t.fill('ampay', { p1: '56', w0: '56.60', w1: '30' }); await t.shot('payment'); await ok(); await t.done('pay', true);
        await t.go('dash'); await t.shot('dashboard'); await t.go('chart-tolliver'); await t.shot('chart'); await t.close();
    };
    const chart = async () => {
        const t = await kit('chart'), { p } = t;
        await t.go('visits'); await p.selectOption('#lab [data-mc="ecst"][data-i="a3"]', 'In Office'); await t.done('arrive', false); await p.selectOption('#lab [data-mc="ecrm"][data-i="a3"]', '4'); await t.done('arrive', true); await t.shot('visits');
        await t.go('sched'); await t.shot('schedule'); await t.go('lookup'); await t.shot('lookup'); await t.go('hub-prescott'); await t.shot('hub'); await t.act('ectel'); await t.fill('ectel', { by: 'Calder Whitmore', why: 'Records request', to: 'Billing', x: 'Wants her chart' }); await t.send('ectel'); await t.done('tel', false);
        await t.act('ectel'); await t.fill('ectel', { by: 'Calder Whitmore', why: 'Records request', to: 'Medical Records', x: 'Wants her chart' }); await t.send('ectel'); await t.done('tel', true);
        await t.go('pn-v7'); await t.act('ecopen', '[data-k="hpi"]'); await t.fill('ecpn', { x: 'Neck pain is 5/10, down from 8/10.' }); await t.send('ecpn'); await t.done('note', false); await t.act('ecopen', '[data-k="code"]'); await t.fill('ecpn', { x: '99214' }); await t.send('ecpn'); await t.done('note', true); await t.shot('note');
        await t.go('claims'); await t.shot('claims'); await t.go('claims-118206'); await t.fill('ecclm', { st: 'ready' }); await t.send('ecclm'); await t.done('claim', false); await t.act('ecct', '[data-k="add"]'); await t.fill('ecclm', { acd: '2026-11-19', st: 'ready' }); await t.shot('claim'); await t.send('ecclm'); await t.done('claim', true);
        await t.go('pays'); await t.act('ecpay', '[data-k="ins"]'); await t.fill('ecpay', { from: 'Gulfline Work Injury Fund', amt: '262.10', chk: '880145' }); await t.send('ecpay'); await p.waitForTimeout(60); await t.act('ecadd'); const to = k => p.locator(`#lab-dlg form[data-f="ecpost"] [value="${k}"]`).check().catch(() => p.locator(`form[data-f="ecpost"] [value="${k}"]`).check()); await t.fill('ecpost', { no: '118205', pd0: '158.10', ad0: '51.90', pd1: '104', ad1: '26' }); await to('PT'); await t.shot('posting'); await t.send('ecpost'); await t.done('pay', false); await to('done'); await t.send('ecpost'); await t.done('pay', true); await t.shot('payment'); await t.go('pays'); await t.shot('payments'); await t.close();
    };
    const care = async () => {
        const t = await kit('care'), { p } = t, role = async k => { await p.locator('#lab .usr>summary').click(); await t.act('oerole', `[data-k="${k}"]`); await p.waitForTimeout(40); };
        await t.go('cal'); await t.shot('calendar'); await t.go('find'); await t.shot('finder'); await t.go('pt-pratt'); await t.shot('dashboard');
        const v = { wt: '189', ht: '70', bps: '138', bpd: '84', p: '67', t: '98.4', ox: '97' };
        await t.go('enc-v9-vitals'); await t.fill('oevit', v); await t.send('oevit'); await t.done('vitals', false); await t.go('enc-v9-vitals'); await t.fill('oevit', { ...v, p: '76' }); await t.shot('vitals'); await t.send('oevit'); await t.done('vitals', true); await t.shot('encounter');
        await t.go('enc-v9-fee'); await p.selectOption('#lab select[aria-label="Established Patient"]', '99213'); await p.fill('#oe-dx', 'M54.50'); await p.locator('#lab form[data-f="oedx"] button').click(); await t.shot('feesheet'); await t.act('oefee'); await t.done('fee', true);
        await t.go('pt-prescott'); await t.act('oedis'); await t.fill('oedis', { to: 'Calder Whitmore Mass Tort Group', x: 'Complete chart with bills, 01/01/2024 to 12/07/2026' }); await t.send('oedis'); await t.done('disclose', false); await t.act('oedis'); await t.fill('oedis', { to: 'Calder Whitmore Mass Tort Group', x: 'Office visit notes only, 01/01/2024 to 12/07/2026' }); await t.send('oedis'); await t.done('disclose', true);
        await t.go('bm'); if (!/Not Authorized/.test(await p.innerText('#lab main'))) fail('care: the physician can open Billing Manager');
        await role('receptionist'); await t.go('enc-v9'); if (!/Not Authorized/.test(await p.innerText('#lab main'))) fail('care: the front office can open a visit note');
        await t.go('cal'); await t.act('oenew'); await t.fill('oeappt', { cat: 'Established Patient', pt: 'pratt', prov: 'okonkwo', d: '2026-12-11', t: '14:00' }); await t.shot('booking'); await t.send('oeappt'); await t.done('book', true);
        await role('accountant'); await t.go('bm'); await p.check('#lab .oec[data-n="118210"]'); await t.act('oex12'); await t.done('bill', false); await p.selectOption('#lab [data-b="118210"]', 'brazos'); await p.selectOption('#lab [data-x="118210"]', 'cl'); await t.shot('billing'); await t.act('oex12'); await t.done('bill', true); await t.close();
    };
    await Promise.all([med, chart, care].map(f => f().catch(e => fail(`${f.name}: ${e.message.split('\n').slice(0, 4).join(' ')}`))));
    for (const n of ['Med', 'Chart', 'Care']) { const l = rows.filter(r => r.scenario === 'Nexus ' + n); if (l.length !== 1 || l[0].score !== 100 || l[0].simulator !== 'LSH Devbox') fail(`Nexus ${n}: expected one saved score of 100, got ${JSON.stringify(l.map(r => r.score))}`); }
    if (SHOTS) { const p = await open(1440); await p.locator('.ghead').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await p.screenshot({ path: SHOTS + '/start.png', fullPage: true }); const q = await open(375); for (const h of ['med-sched', 'chart-hub-tolliver', 'care-pt-pratt']) { await q.evaluate(h => { location.hash = h; }, h); await q.waitForTimeout(200); await q.screenshot({ path: `${SHOTS}/phone-${h}.png` }); } }
    await browser.close(); server.close();
    if (failures.length) { console.error('LSH Devbox, medical side:\n - ' + failures.join('\n - ')); process.exit(1); }
    console.log('LSH Devbox, medical side: every page, document, task, role and score passed.');
})().catch(e => { console.error(e); process.exit(1); });
