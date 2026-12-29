// LSH Devbox, the Medical records requests group. Every page of its seven sites draws at three widths without an error, a broken value, small text or
// sideways scrolling, and the real sites are named on the start page only. Then the twenty-five practice tasks of Nexus Patient, Order, Gather, Obtain
// and Sync are done through the screens; a wrong visit, provider, authorization, date, fee or order never counts; and each site saves one score.
// Usage: node .github/scripts/devbox-portals.cjs   (from the repository root; needs `npm i playwright`; SHOTS=folder also takes pictures)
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
    // 1. every page at three widths, side by side
    await Promise.all([1360, 700, 375].map(async w => {
        const p = await open(w);
        const bad = await p.evaluate(async () => {
            const G = window.CMSLab.GROUPS.find(g => g.key === 'medrec'), out = [], NAMES = /MyChart|\bEpic\b|YoCierge|YoSign|Tavrn|Ontellus|RecordSync|Record Retrieval Solutions|ChartSwap|Datavant|Ciox|Smart ?Request|DigitalOwl|PayPal/i, lab = document.getElementById('lab');
            const see = async h => {
                location.hash = h; await new Promise(r => setTimeout(r, 6));
                if (document.documentElement.scrollWidth > innerWidth + 1) out.push(h + ' scrolls sideways');
                if (/undefined|NaN|\[object|Invalid Date/.test(lab.innerText)) out.push(h + ' shows a broken value');
                for (const e of lab.querySelectorAll('.appw *')) if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && e.checkVisibility()) { const t = getComputedStyle(e); if (parseFloat(t.fontSize) < 13 || +t.fontWeight < 600) { out.push(`${h}: small or thin text "${e.textContent.trim().slice(0, 30)}" (${t.fontSize}, ${t.fontWeight})`); break; } }
                const n = h !== 'start' && NAMES.exec(lab.querySelector('.appw').textContent); if (n) out.push(`${h} names a real site: ${n[0]}`);
                if (h !== 'start' && (lab.querySelector('main')?.innerText || '').trim().length < 20) out.push(h + ' is empty');
            };
            await see('start'); if (lab.querySelectorAll('.gcards[data-g=medrec] .gsys').length !== Object.keys(G.sys).length) out.push('the group is missing a card');
            for (const [k, s] of Object.entries(G.sys)) for (const h of s.pages()) await see(`${k}-${h}`);
            return out;
        });
        bad.slice(0, 40).forEach(b => fail(`[${w}] ${b}`)); await p.context().close();
    }));
    // 2. the tasks, each site in a browser of its own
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
    const file = async (t, id, k) => { await t.act('kfpick', `[data-i="${id}"]`); await t.act('kfset', `[data-k="${k}"]`); };
    const tick = async (t, n, ...l) => { for (const v of l) await t.p.check(`#lab main [name="${n}"][value="${v}"]`); };
    const said = async (t, re, what) => { if (!re.test(await t.p.innerText('#lab main'))) fail(what); };
    const patient = async () => {
        const t = await kit('patient'), { p } = t;
        await t.go(''); await t.shot('home'); await p.click('#lab .menu summary'); await t.shot('menu'); await t.go('hub'); await t.act('pthub', '[data-k="org"]'); await t.shot('hub');
        await t.go('records'); await tick(t, 'v', 'v2'); await p.click('#lab button[value=down]'); await t.done('sum', false); await tick(t, 'v', 'v1'); await t.shot('visits'); await p.click('#lab button[value=down]'); await t.done('sum', true);
        const formal = async (w, s) => { await t.go('home'); await t.go('formal'); await tick(t, 'to', 'other'); await t.fill({ n: 'Santoro Injury Law Group', m: 'records@example.com', w, s, e: '2026-12-08' }); await tick(t, 'inc', 0, 1, 2, 3); await p.check('#lab [name=ok]'); if (w === 'Legal') await t.shot('formal'); await t.send('ptformal'); };
        await formal('Legal', '2025-05-12'); await t.done('formal', false); await formal('Insurance', '2026-05-12'); await t.done('formal', false); await formal('Legal', '2026-05-12'); await t.done('formal', true); await said(t, /In progress/, 'patient: the new request is not in the Document Center');
        const get = async pw => { await t.act('ptget', '[data-i="q1"]'); await t.act('ptgo'); await t.fill({ p: pw }); await t.send('ptopen'); }; await t.act('ptpw', '[data-i="q1"]'); await t.shot('documents'); await get('wrong'); await t.done('get', false); await t.act('shut'); await get('Maple-4471'); await t.done('get', true); await t.act('shut');
        const say = async (k, x) => { await t.go('ask'); await tick(t, 'k', k); await t.fill({ t: 'Billing question', s: 'Itemized bill', x }); await t.send('ptask'); }; await say('d', 'Please send the itemized bill for 05/12/2026.'); await t.done('ask', false); await say('c', 'Please send the bill.'); await t.done('ask', false); await say('c', 'Please send the itemized bill for 05/12/2026.'); await t.done('ask', true); await t.shot('messages');
        await t.go('everywhere'); await t.fill({ n: 'Santoro Injury Law Group' }); await t.send('ptcode'); await t.done('code', false); await t.fill({ n: 'Canyon Crest Spine & Rehab' }); await t.send('ptcode'); await t.done('code', true); await t.shot('code'); await t.go('visit-v1'); await t.shot('visit'); await t.go('result-r1'); await t.shot('result'); await t.close();
    };
    const order = async () => {
        const t = await kit('order'), { p } = t, step = () => t.send('odstep');
        const place = async (q, who, max, h, l, s, e, types, shot) => {
            await t.go('home'); await t.go('new'); await p.fill('#od-mq', q); await t.act('odmat'); await t.fill({ max }); if (shot) await t.shot('detail'); await step(); await p.selectOption('#lab [name=who]', who); await settle(p); await p.check(`#lab [name=h][value=${h}]`); await settle(p); if (h === 'u') await file(t, 'od-doc', 'ny'); if (shot) await t.shot('patient'); await step();
            await p.fill('#od-fq', l); await t.act('odfac'); await t.fill({ s, e }); await tick(t, 't', ...types); if (shot) await t.shot('location'); await t.act('odadd'); await step(); await said(t, /Location 1/, 'order: the review page did not open'); if (shot) await t.shot('review'); await step();
        };
        await t.go(''); await t.shot('home'); await place('presc', 'Tanya Prescott', '100', 'e', 'gulf', '2023-09-01', '2023-12-31', [0, 2]); await t.done('place', false); await place('presc', 'Tanya Prescott', '100', 'e', 'gulf', '2023-09-01', '2023-10-31', [0, 2], 1); await t.done('place', true);
        await place('navarro', 'Yesenia Navarro', '100', 'e', 'arlington regional', '2026-05-12', '2026-05-12', [0]); await t.done('ehr', false); await place('navarro', 'Yesenia Navarro', '100', 'e', 'arlington regional', '2026-05-12', '2026-05-12', [5]); await t.done('ehr', true);
        await t.go('todo'); await t.shot('todo'); await t.act('odfee', '[data-i="41018"][data-v=yes]'); await t.done('no', false); await t.act('odfee', '[data-i="41021"][data-v=yes]'); await t.done('fee', true);
        await t.fill({ m: 'yesenia.navaro@example.com' }); await t.send('odmail'); await t.done('sign', false); await t.fill({ m: 'yesenia.navarro@example.com' }); await t.send('odmail'); await t.done('sign', true);
        await p.evaluate(() => { const o = window.CMSLab.state.site.order.o.find(x => x.id === '41018'); o.st = 'fee'; delete o.ans; }); await t.go('home'); await t.go('todo'); await t.act('odfee', '[data-i="41018"][data-v=no]'); await t.done('no', true); await t.go('invoices'); await t.shot('invoices'); await t.close();
    };
    const gather = async () => {
        const t = await kit('gather'), { p } = t; await t.go(''); await t.shot('home'); await t.go('case-c1'); await t.shot('case');
        const ask = async (e, k, s) => { await t.go('case-c1'); await t.go('new-c1-med'); await t.fill({ p: 'Canyon Crest Spine & Rehab', s: '2026-05-20', e }); await tick(t, 't', 0, 1); await file(t, 'ga-doc', k); if (s) await t.shot('request'); await t.send('ganew'); };
        await ask('2026-09-18', 'ny0'); await t.done('new', false); await ask('2026-09-18', 'yo'); await t.done('new', false); await ask('2026-10-18', 'ny'); await t.done('new', false); await ask('2026-09-18', 'ny', 1); await t.done('new', true);
        await t.go('request-5103'); await t.shot('approve'); await t.fill({ o: 'yes', x: 'Approved' }); await t.send('gaans'); await t.done('pay', false); await t.fill({ o: 'yes', x: 'We approve $58' }); await t.send('gaans'); await t.done('pay', false); await t.fill({ o: 'yes', x: 'We approve $85.00' }); await t.send('gaans'); await t.done('pay', true);
        await t.go('request-5104'); await file(t, 'ga-doc', 'yo'); await t.send('gaans'); await t.done('auth', false); await file(t, 'ga-doc', 'ny'); await t.send('gaans'); await t.done('auth', true); await t.shot('timeline');
        const rep = async n => { await t.go('new-c1-acc'); await t.fill({ p: 'Riverside Police Department', n, s: '2026-05-12' }); await t.send('ganew'); }; await rep('26-051727'); await t.done('rep', false); await rep('26-051277'); await t.done('rep', true);
        await t.go('new-c1-chr'); await tick(t, 'src', '5101', '5106', '5107'); await t.shot('chronology'); await t.send('ganew'); await t.done('chron', false); await t.go('new-c1-chr'); const l = await p.locator('#lab [name=src]').evaluateAll(l => l.map(x => x.value)); await tick(t, 'src', ...l.filter(x => x !== '5106')); await t.send('ganew'); await t.done('chron', true); await t.close();
    };
    const obtain = async () => {
        const t = await kit('obtain'), { p } = t, form = async (q, re) => { await p.fill('#ob-lib', q); await p.locator('#lab .ob-lib button', { hasText: re }).first().click(); await settle(p); };
        await t.go(''); await t.shot('home'); await t.go('library'); await form('texas empl', /Employment/); await t.done('form', false); await form('california', /Medical Records/); await t.done('form', false); await t.shot('library'); await form('california', /Employment/); await t.done('form', true);
        const order = async (l, k, s) => { await t.go('home'); await t.go('new'); await t.fill({ c: '0', s: '2026-01-01', e: '2026-07-31' }); await p.fill('#ob-lq', 'crest'); await tick(t, 'l', l); await tick(t, 't', 3); await file(t, 'ob-doc', k); if (s) await t.shot('order'); await t.send('obnew'); };
        await order('crs', 'emp'); await t.done('order', false); await order('cre', 'ny'); await t.done('order', false); await said(t, /does not release this type/, 'obtain: the wrong authorization is not explained'); await t.act('obcx'); await t.fill({ w: 'Duplicate order' }); await t.send('obcx'); await t.done('cancel', false); await order('cre', 'emp', 1); await t.done('order', true);
        const add = async (i, x) => { await t.go('add-' + i); await tick(t, 't', x); await t.send('obadd'); }; await add('88104', 1); await t.done('add', false); await t.shot('orderpage'); await add('88101', 1); await t.done('add', true);
        const cx = async i => { await t.go('order-' + i); await t.act('obcx'); await t.fill({ w: 'Duplicate order' }); await t.send('obcx'); }; await cx('88104'); await t.done('cancel', false); await t.act('obun'); await cx('88120'); await t.done('cancel', true);
        const can = async (z, ...k) => { await t.go('home'); await t.go('canvass'); await t.fill({ c: '0', z, mi: '10' }); await tick(t, 'k', ...k); await t.shot('canvass'); await t.send('obcan'); }; await can('92507', 'Hospitals', 'Urgent care', 'Pharmacies'); await t.done('canvass', false); await can('92506', 'Hospitals'); await t.done('canvass', false); await can('92506', 'Hospitals', 'Urgent care', 'Pharmacies'); await t.done('canvass', true); await t.go('tasks'); await t.shot('tasks'); await t.close();
    };
    const sync = async () => {
        const t = await kit('sync'), { p } = t; await t.go(''); await t.shot('home');
        const two = async (k, e, s) => {
            await t.go('home'); await t.go('new'); await t.fill({ ref: '00100', w: 'Yesenia Navarro', dob: '1988-04-18', f0: 'Arlington Regional Medical Center', s0: '2026-05-12', e0: '2026-05-12' }); await tick(t, 't0', 0); await file(t, 'sy-doc', k); await t.act('syadd');
            if (await p.inputValue('#lab [name=w]') !== 'Yesenia Navarro' || await p.inputValue('#sy-doc') !== k) fail('sync: adding a location lost what was typed');
            await t.fill({ f1: 'Canyon Crest Spine & Rehab', s1: '2026-05-20', e1: e }); await tick(t, 't1', 1); if (s) { await p.evaluate(() => scrollTo(0, 0)); await t.shot('order'); } await t.send('synew');
        };
        await two('yo', '2026-09-18'); await t.done('two', false); await two('ny', '2026-09-08'); await t.done('two', false); await two('ny', '2026-09-18', 1); await t.done('two', true);
        const saved = async dob => { await t.go('saved'); await t.shot('saved'); await t.act('syopen', '[data-i="d1"]'); await t.fill({ dob }); await file(t, 'sy-doc', 'tp'); await t.send('synew'); }; await saved('1997-03-14'); await t.done('saved', false); await saved('1979-03-14'); await t.done('saved', true); await t.go('saved'); await said(t, /No saved orders/, 'sync: the finished order is still saved');
        await t.go('order-1129-01'); await file(t, 'sy-new', 'ny0'); await t.send('syfix'); await t.done('flag', false); await t.shot('flagged'); await file(t, 'sy-new', 'ny'); await t.send('syfix'); await t.done('flag', true);
        await t.go('invoices'); await p.check('#lab [data-i="774-01"][data-wc]'); await settle(p); await p.check('#lab [data-i="781-01"][data-wc]'); await settle(p); await t.shot('invoices'); await t.act('sypay', '[data-k=ach]'); await t.done('pay', false);
        await p.evaluate(() => { for (const x of window.CMSLab.state.site.sync.inv) if (x.id === '774-01') { x.st = 'due'; delete x.pd; } }); await t.go('home'); await t.go('invoices'); await p.check('#lab [data-i="774-01"][data-wc]'); await settle(p); await t.act('sypay', '[data-k=ach]'); await t.done('pay', true);
        await t.go('order-1125-01'); await t.act('sydown'); await t.done('down', false); await t.go('order-1126-01'); await t.act('sydown'); await t.done('down', true); await t.go('status'); await t.shot('status'); await t.close();
    };
    await Promise.all([patient, order, gather, obtain, sync].map(f => f().catch(e => fail(`${f.name}: ${e.message.split('\n').slice(0, 4).join(' ')}`))));
    for (const n of ['Patient', 'Order', 'Gather', 'Obtain', 'Sync']) { const l = rows.filter(r => r.scenario === 'Nexus ' + n); if (l.length !== 1 || l[0].score !== 100 || l[0].simulator !== 'LSH Devbox') fail(`Nexus ${n}: expected one saved score of 100, got ${JSON.stringify(l.map(r => r.score))}`); }
    if (SHOTS) { const p = await open(1440); await p.click('#lab [data-use=medrec] summary'); await p.locator('.gcards[data-g=medrec]').scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await p.screenshot({ path: SHOTS + '/start.png' }); const q = await open(375); for (const h of ['patient', 'patient-hub', 'order', 'order-todo', 'gather', 'gather-case-c1', 'obtain', 'obtain-library', 'sync', 'sync-invoices']) { await q.evaluate(h => { location.hash = h; }, h); await q.waitForTimeout(200); await q.screenshot({ path: `${SHOTS}/phone-${h}.png` }); } }
    await browser.close(); server.close();
    if (failures.length) { console.error('LSH Devbox, medical records requests:\n - ' + failures.join('\n - ')); process.exit(1); }
    console.log('LSH Devbox, medical records requests: every page, task, wrong entry and score passed.');
})();
