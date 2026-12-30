// LSH Devbox, the lookup sites of the Legal websites group (Nexus Superior, Carrier, Provider, Bar and ZIP): the real sites are named on the start page
// only; a wrong search, record or answer never counts; all twenty-five practice tasks can be done through the screens; and each site saves one score.
// devbox-sites.cjs draws every page of them at three widths, with the other legal websites.
// Usage: node .github/scripts/devbox-lookups.cjs   (from the repository root; needs `npm i playwright`; SHOTS=folder also takes pictures)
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
        const page = await ctx.newPage(); page.setDefaultTimeout(5000); page.setDefaultNavigationTimeout(30000);
        page.on('pageerror', e => fail(`page error at ${page.url().split('#')[1] || 'start'}: ${e.message}`));
        await page.goto(base + URL_, { waitUntil: 'load' }); await page.waitForSelector('#lab .gcards[data-g=sites]', { state: 'attached' });
        return page;
    };
    const kit = async sys => {
        const p = await open(1360), t = { p }, name = 'Nexus ' + sys[0].toUpperCase() + sys.slice(1);
        t.go = async h => { await p.evaluate(h => { location.hash = h; }, h ? `${sys}-${h}` : sys); await settle(p); };
        t.act = async (a, x = '') => { await p.locator(`#lab [data-a="${a}"]${x}`).first().click(); await settle(p); };
        t.fill = async (f, o = f) => { const at = await p.locator('#lab dialog[open]').count() ? 'dialog' : 'main'; for (const [k, v] of Object.entries(o)) { const e = p.locator(`#lab ${at} [name="${k}"]`).first(); if (await e.evaluate(x => x.tagName) === 'SELECT') await e.selectOption(v); else await e.fill(v); } };
        t.send = async f => { await p.locator(`#lab form[data-f="${f}"] button:not([type=button])`).last().click(); await settle(p); };
        t.done = async (k, yes) => { await settle(p); const l = await p.evaluate(s => window.CMSLab.state.did[s] || [], sys); if (l.includes(k) !== yes) fail(`${sys}: ${k} ${yes ? 'did not count' : 'counted with a wrong entry'}`); };
        t.shot = async n => { if (SHOTS) { await p.waitForTimeout(200); await p.screenshot({ path: `${SHOTS}/${sys}-${n}.png` }); } };
        t.close = async () => { for (let i = 0; i < 40 && !rows.some(r => r.scenario.toLowerCase() === name.toLowerCase()); i++) await p.waitForTimeout(100); await p.context().close(); };
        return t;
    };    // a wrong answer, then the right one, on the practice sheet under a site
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
    const gone = async (t, x, what) => { await settle(t.p); if (!(await t.p.innerText('#lab main')).includes(x)) fail(`${what}: "${x}" is missing`); };
    const provider = async () => {
        const t = await kit('provider'), { p } = t, find = async o => { await t.go(''); await t.act('pvclear'); await t.fill(o); await t.send('pvgo'); };
        await t.go(''); await t.shot('home'); await find({ n: '9100410276' }); await gone(t, 'No matching records found', 'provider, unknown number'); await t.shot('none'); await find({ s: 'CA' }); if (/results/.test(p.url())) fail('provider: a state alone was searched');
        await find({ o: 'canyon crest', s: 'CA' }); if (await p.locator('#lab .pvr tbody tr').count() !== 2) fail('provider: expected two Canyon Crest records'); await t.shot('results'); await t.act('pvopen', '[data-i="9100488206"]'); await t.done('open', false); await t.act('pvback'); await t.act('pvopen', '[data-i="9100410275"]'); await t.done('open', true); await t.shot('detail'); await sheet(t, 'mail', '5225 Training Drive, Riverside, CA 92507', 'PO Box 5571, Riverside, CA 92517');
        await find({ o: 'arlington' }); await sheet(t, 'who', 'Lucian Hale Pemberly', 'Imogen Claire Fairweather'); await find({ n: '9100537741' }); await gone(t, 'ORANGE GROVE PAIN & SPINE', 'provider, by number'); await sheet(t, 'npi', 'Canyon Crest', 'Orange Grove Pain & Spine');
        await find({ f: 'Paul', l: 'Hendricks', c: 'Beaumont' }); if (await p.locator('#lab .pvr tbody tr').count() !== 1) fail('provider: the city did not narrow the search'); await sheet(t, 'tax', 'T-22816', 'T-90417'); await t.close();
    };
    const bar = async () => {
        const t = await kit('bar'), { p } = t, find = async q => { await t.go('home'); await t.fill({ q }); await t.send('brgo'); };
        await t.go(''); await t.shot('home'); await find('zzz'); await gone(t, 'returned no results', 'bar, unknown name'); await find('brandt'); if (await p.locator('#lab .brr tbody tr').count() !== 2) fail('bar: expected two Brandts'); await t.act('brsort', '[data-k=number]'); await t.act('brsort', '[data-k=number]'); if (!/Michelle/.test(await p.innerText('#lab .brr tbody tr'))) fail('bar: the number column did not sort'); await t.shot('results');
        await t.act('bropen', '[data-i="991877"]'); await t.done('open', false); await t.act('brnew'); await find('990412'); await t.act('bropen', '[data-i="990412"]'); await t.done('open', true); await t.act('brmore'); await t.shot('profile'); await sheet(t, 'num', '992340', '990655');
        await find('Parrish, Owen'); await t.act('bropen'); await sheet(t, 'stat', 'Active', 'Not Eligible to Practice Law in California'); await t.act('brinfo'); await t.act('shut'); await sheet(t, 'why', 'He did not finish his education hours', 'He did not pay his fees'); await find('quillfeather'); await t.act('bropen'); await t.shot('history'); await sheet(t, 'dis', '2023-10-20', '2024-03-14'); await t.close();
    };
    const zip = async () => {
        const t = await kit('zip'), { p } = t, addr = async o => { await t.go('home'); await t.fill({ u: '', z: '', c: '', s: '', ...o }); await t.send('zpaddr'); };
        await t.go(''); await t.shot('home'); await addr({ t: '99 Nowhere St', c: 'Whittier', s: 'CA' }); await gone(t, 'wasn’t found', 'zip, unknown address'); await t.shot('none');
        await addr({ t: '2318 Jacaranda Court', c: 'Whittier', s: 'CA' }); await t.done('plus', false); await addr({ t: '2318 Jacaranda', c: 'Whittier', s: 'CA' }); if (await p.locator('#lab .zprs li').count() !== 2) fail('zip: expected both Jacaranda streets'); await t.done('plus', false); await addr({ t: '2318 Jacaranda Lane', z: '90601' }); await t.done('plus', true); await gone(t, '90601-2247', 'zip, by address');
        await addr({ t: '2740 Fletcher Drive', c: 'Los Angeles', s: 'CA' }); await gone(t, 'needs an apartment or suite number', 'zip, no suite'); await t.done('unit', false); await addr({ t: '2740 Fletcher Drive', u: 'Suite 4', c: 'Los Angeles', s: 'CA' }); await t.done('unit', false); await addr({ t: '2740 Fletcher Drive', u: 'Suite 9', c: 'Los Angeles', s: 'CA' }); await t.done('unit', true);
        await addr({ t: '2740 Fletcher Dr #9', z: '90039' }); await gone(t, '90039-4417', 'zip, suite typed with the street');
        await addr({ t: '2276 Brigden Rd.', c: 'Pasadena', s: 'CA' }); await p.click('#lab .zprs summary'); await t.shot('address'); await sheet(t, 'vac', 'No, not vacant', 'Yes, vacant');
        await t.act('zptab', '[data-k=city]'); await t.fill({ c: 'Nowhere', s: 'CA' }); await t.send('zpcity'); await gone(t, 'wasn’t found', 'zip, unknown city'); await t.fill({ c: 'whittier', s: 'CA' }); await t.send('zpcity'); await t.shot('city'); await sheet(t, 'count', '10', '11');
        await t.act('zptab', '[data-k=cities]'); await t.fill({ z: '90058' }); await t.send('zpzip'); await t.shot('cities'); await sheet(t, 'name', 'Vernon', 'Los Angeles'); await t.act('zpedit'); if (!/cities$/.test(p.url())) fail('zip: edit went to the wrong tab'); await t.close();
    };
    const names = async () => { const p = await open(1360), bad = await p.evaluate(async () => { const G = window.CMSLab.GROUPS.find(g => g.key === 'sites'), out = [], N = /FMCSA|\bSAFER\b|Los Angeles Superior|lacourt|NPPES|State Bar|calbar|\bUSPS\b|Postal Service/i; for (const k of ['superior', 'carrier', 'provider', 'bar', 'zip']) for (const h of G.sys[k].pages()) { location.hash = `${k}-${h}`; await new Promise(r => setTimeout(r, 6)); const c = document.getElementById('lab').cloneNode(true); c.querySelectorAll('.like').forEach(e => e.remove()); const n = N.exec(c.textContent); if (n) out.push(`${k}-${h} names a real site: ${n[0]}`); } return out; }); bad.forEach(fail); await p.context().close(); };
    // on a phone no words are squeezed into a column of letters or pushed off the side
    const phone = async () => { const p = await open(375), bad = await p.evaluate(async () => { const G = window.CMSLab.GROUPS.find(g => g.key === 'sites'), out = []; for (const k of ['superior', 'carrier', 'provider', 'bar', 'zip']) for (const h of G.sys[k].pages()) { location.hash = `${k}-${h}`; await new Promise(r => setTimeout(r, 20)); for (const e of document.querySelectorAll('#lab *')) { const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data.trim()).join(' ').trim(); if (t.length < 5 || !e.checkVisibility() || e.closest('.scroll')) continue; const r = document.createRange(); r.selectNodeContents(e); if (r.getBoundingClientRect().right > innerWidth + 1 || (e.clientWidth && getComputedStyle(e).display !== 'inline' && e.clientWidth < Math.max(...t.split(/\s+/).map(w => w.length)) * 5.5)) { out.push(`${k}-${h} on a phone: "${t.slice(0, 30)}" does not fit`); break; } } } return out; }); bad.slice(0, 10).forEach(fail); await p.context().close(); };
    await Promise.all([superior, carrier, provider, bar, zip, names, phone].map(f => f().catch(e => fail(`${f.name}: ${e.message.split('\n').slice(0, 4).join(' ')}`))));
    for (const n of ['Superior', 'Carrier', 'Provider', 'Bar', 'Zip']) { const l = rows.filter(r => r.scenario.toLowerCase() === 'nexus ' + n.toLowerCase()); if (l.length !== 1 || l[0].score !== 100 || l[0].simulator !== 'LSH Devbox') fail(`Nexus ${n}: expected one saved score of 100, got ${JSON.stringify(l.map(r => r.score))}`); }
    if (SHOTS) { const p = await open(1440); await p.click('#lab [data-use=sites] summary'); await p.locator('.gcards[data-g=sites]').scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await p.screenshot({ path: SHOTS + '/start.png', fullPage: true }); const q = await open(375); for (const h of ['superior-home', 'carrier-home', 'provider-home', 'provider-det-9100410275', 'bar-home', 'bar-p-990287', 'zip-home']) { await q.evaluate(h => { location.hash = h; }, h); await q.waitForTimeout(200); await q.screenshot({ path: `${SHOTS}/phone-${h}.png` }); } }
    await browser.close(); server.close();
    if (failures.length) { console.error('LSH Devbox, lookup sites:\n - ' + failures.join('\n - ')); process.exit(1); }
    console.log('LSH Devbox, lookup sites: every search, task and score passed.');
})();
