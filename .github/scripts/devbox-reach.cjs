// LSH Devbox, Business tools (Nexus Reach): every page draws at three widths without an error, a broken value, thin text or sideways scrolling;
// every button does something and every panel saves; the real system is named on its start card only; a wrong entry never counts; the five
// intake tasks can be done through the screens; one score is saved.
// Usage: node .github/scripts/devbox-reach.cjs   (from the repository root; needs `npm i playwright`; SHOTS=folder also takes pictures)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd(), SHOTS = process.env.SHOTS || '', failures = [], fail = m => failures.push(m), rows = [];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x'), body = await new Promise(r => { let b = ''; req.on('data', c => { b += c; }); req.on('end', () => r(b)); });
    const send = o => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return send({ success: true, user: { username: 'reachtest', fullName: 'Lei Abut', userType: 'Trainee', batchId: 'B250926' } });
    if (u.pathname === '/api/sim-results' && req.method === 'POST') rows.unshift(Object.assign({ id: rows.length + 1 }, JSON.parse(body)));
    if (u.pathname.startsWith('/api/')) return send({ success: true, results: rows.slice(0, 1) });
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
(async () => {
    await new Promise(r => server.listen(0, r));
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const open = async width => {
        const ctx = await browser.newContext({ viewport: { width, height: 850 } }); if (!SHOTS) await ctx.route(x => x.hostname !== 'localhost', r => r.abort());
        const p = await ctx.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => fail(`page error at ${p.url().split('#')[1] || 'start'}: ${e.message}`));
        await p.goto(`http://localhost:${server.address().port}/devbox/index.html`, { waitUntil: 'load' }); await p.waitForSelector('#lab .gcards[data-g=business]', { state: 'attached' }); return p;
    };
    const PAGES = ['home', 'contacts', 'companies', 'deals', 'tickets', 'lists', 'lists-intro', 'lists-analyze', 'lists-explore', 'lists-open', 'lists-big', 'desk', 'desk-tt1', 'desk-summary', 'desk-analyze', 'desk-coaching', 'inbox', 'inbox-v1', 'inbox-v2', 'inbox-v6', 'tasks', 'forms', 'forms-analyze', 'flows', 'flows-workflows', 'flows-analyze', 'flows-health', 'dash', 'dash-manage', 'reports', 'reports-acts', 'set', 'find', 'apps', 'ask', 'c-l1', 'c-l1-act', 'c-l2-int', 'c-l2-about', 'c-l4-rev', 'm-castellanos', 'm-castellanos-about', 'm-prescott', 'b-halv', 'b-coast-about', 'd-d1', 'd-d5-about', 'd-w0', 't-t1', 't-t2-about', 'c-gone'].map(h => 'reach-' + h);
    // 1. every page, at three widths side by side
    await Promise.all([1360, 700, 375].map(async w => {
        const p = await open(w), bad = await p.evaluate(async pages => {
            const out = [], lab = document.getElementById('lab');
            for (const h of ['start', ...pages]) {
                location.hash = h; await new Promise(r => setTimeout(r, 6));
                if (document.documentElement.scrollWidth > innerWidth + 1) out.push(h + ' scrolls sideways');
                if (/undefined|NaN|\[object|not acted out/.test(lab.innerText)) out.push(h + ' shows a broken value');
                for (const e of lab.querySelectorAll('.appw *')) if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && e.checkVisibility()) { const t = getComputedStyle(e); if (parseFloat(t.fontSize) < 12.5 || +t.fontWeight < 600) { out.push(`${h}: small or thin text "${e.textContent.trim().slice(0, 30)}" (${t.fontSize}, ${t.fontWeight})`); break; } }
                for (const q of ['.rbs>*', '.rt a', '.vt button', '.ut a', '.st1 button', '.bt button', '.rl>*']) { const r = [...lab.querySelectorAll(q)].filter(e => e.checkVisibility()); r.forEach((e, i) => { const x = e.getBoundingClientRect(), y = r[i + 1]?.getBoundingClientRect(); if (y && Math.abs(x.top - y.top) < 2 && y.left < x.right - 1) out.push(`${h}: "${e.innerText.trim()}" is overlapped`); }); }
                const c = lab.cloneNode(true); c.querySelectorAll('.like').forEach(e => e.remove()); const n = /hub ?spot|\bbreeze\b|sprocket/i.exec(c.innerHTML); if (n) out.push(`${h} names the real system: ${n[0]}`);
            }
            return out;
        }, PAGES);
        bad.slice(0, 10).forEach(b => fail(`[${w}] ${b}`)); await p.context().close();
    }));
    // 2. every button, and every panel filled in and saved
    { const p = await open(1360), bad = await p.evaluate(async pages => {
        const out = new Set(), seen = new Set(), L = window.CMSLab, all = (s, e = document) => [...e.querySelectorAll(s)], wait = () => new Promise(r => setTimeout(r, 4)), dlg = document.getElementById('lab-dlg'), toast = document.getElementById('lab-toast');
        HTMLAnchorElement.prototype.click = new Proxy(HTMLAnchorElement.prototype.click, { apply: (f, t, a) => t.download ? 0 : Reflect.apply(f, t, a) });
        for (const h of pages) {
            location.hash = h; await wait();
            for (const x of all('#lab .appw [data-a]').map(e => ({ ...e.dataset }))) {
                const id = [h.split('-')[1], x.a, x.p, x.k, x.t, x.n, x.s, x.v && 1].join('|'); if (seen.has(id)) continue; seen.add(id);
                if (location.hash !== '#' + h) { location.hash = h; await wait(); }
                const e = all('#lab .appw [data-a]').find(e => Object.keys(x).every(k => e.dataset[k] === x[k])); if (!e || e.getAttribute('aria-pressed') === 'true') continue;
                const name = `${h}, ${(e.textContent.trim() || e.title).slice(0, 40)}`, look = () => JSON.stringify(L.state) + location.hash + document.getElementById('lab-app').innerHTML, before = look(); toast.innerHTML = '';
                e.click(); await wait();
                for (let n = 0; n < 2 && dlg.open && dlg.querySelector('form'); n++) {
                    for (const i of all('input,textarea,select', dlg)) if (i.type === 'checkbox') i.checked = true; else if (!i.value) { if (i.tagName === 'SELECT') i.selectedIndex = Math.min(1, i.options.length - 1); else i.value = { date: '2026-12-20', number: '10', email: 'a' + Math.random() + '@example.com' }[i.type] || 'Practice entry'; }
                    const was = dlg.innerHTML; dlg.querySelector('footer .go').click(); await wait(); await wait(); if (!n && dlg.open && dlg.innerHTML === was) { out.add(name + ': the panel would not save, ' + toast.innerText); break; }
                }
                if (/undefined|\bNaN\b|\[object/.test(document.getElementById('lab-app').innerText + toast.innerText + dlg.innerText)) out.add(name + ' shows a broken value');
                if (!dlg.open && !toast.innerText && look() === before) out.add(name + ' does nothing'); if (dlg.open) dlg.close();
            }
        }
        for (const a of all('#lab .rl a')) { location.hash = a.hash; await wait(); if (!document.querySelector('#lab main').innerText.trim()) out.add(a.hash + ' is empty'); }
        return [...out];
    }, PAGES); bad.slice(0, 12).forEach(fail); await p.context().close(); }
    // 3. the five tasks, through the screens; wrong entries count for nothing
    const p = await open(1360), lab = s => p.locator('#lab ' + s).first();
    const go = async h => { await p.evaluate(h => { location.hash = h; }, 'reach-' + h); await p.waitForTimeout(40); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); };
    const fill = async (o, ok = '.go') => { for (const [k, v] of Object.entries(o)) { const e = p.locator('#px-' + k); if (await e.evaluate(x => x.tagName) === 'SELECT') await e.selectOption(v); else await e.fill(v); } await p.click(`#lab-dlg footer ${ok}`); await p.waitForTimeout(40); };
    const is = async (n, why) => { const g = await p.evaluate(() => (window.CMSLab.state.did.reach || []).length); if (g !== n) fail(`${g} tasks done, expected ${n}: ${why}`); };
    const shot = n => SHOTS ? p.waitForTimeout(200).then(() => p.screenshot({ path: `${SHOTS}/reach-${n}.png` })) : null;
    await go('inbox-v2'); await lab('.ir [data-k=con]').click(); await fill({ em: 'nora.quil@example.com', fn: 'Nora', ln: 'Quill', ph: '5550100188' }); await is(0, 'an email with a letter missing');
    await p.evaluate(() => { const s = window.CMSLab.state.hs; s.con.shift(); s.conv.find(c => c.id === 'v2').c = ''; }); await go('contacts'); await lab('.org summary').click(); await lab('.org [data-k=con]').click(); await fill({ em: 'nora.quill@example.com', fn: 'Nora', ln: 'Quill', ph: '(555) 010-0188', area: 'estate' }); await is(1, 'the contact as the caller gave it');
    if (await p.evaluate(() => !window.CMSLab.state.hs.conv.find(c => c.id === 'v2').c)) fail('the voicemail did not find its new contact');
    await lab('.org summary').click(); await lab('.org [data-k=con]').click(); await fill({ em: 'nora.quill@example.com', fn: 'N', ln: 'Q' }); if (!/exists already/.test(await p.innerText('#lab-toast'))) fail('a second contact with the same email was made'); await p.click('#lab-dlg [data-a=shut]');
    await go('deals'); await lab('[data-st=conf] .add').click(); await fill({ n: 'Quill, estate' }); await is(1, 'a deal with no contact, in another stage');
    await lab('[data-st=inq] .add').click(); const nora = await p.evaluate(() => window.CMSLab.state.hs.con[0].id); await fill({ n: 'Quill, estate', con: nora }, '.more'); await is(2, 'the deal'); if (!await p.locator('#lab-dlg[open]').count()) fail('Create and add another did not open a new panel'); await p.click('#lab-dlg [data-a=shut]');
    await p.setViewportSize({ width: 2000, height: 1200 }); await lab('.kc[data-id=d2] p').dragTo(lab('.bd section[data-st=lost] header')); await p.setViewportSize({ width: 1360, height: 850 }); await p.waitForTimeout(60); await fill({ why: 'Cost concerns' }); await is(2, 'the wrong reason'); await go('d-d2'); await lab('[data-n=st]').selectOption('inq'); await p.waitForTimeout(40); await lab('[data-n=st]').selectOption('lost'); await p.waitForTimeout(40);
    if (await p.evaluate(() => window.CMSLab.state.hs.deal.find(d => d.id === 'd2').st) !== 'inq') fail('a deal was lost before a reason was given'); await fill({ why: 'Conflict of interest' }); await is(3, 'the conflict'); await shot('deal');
    await go('c-l1'); await lab('.rpl summary').click(); await lab('.rb[data-t=Task]').click(); await fill({ t: 'Call Lena', ty: 'Call', pri: 'Medium', due: '2026-12-09' }); await is(3, 'the wrong priority'); await lab('.rpl summary').click(); await lab('.rb[data-t=Task]').click(); await fill({ t: 'Call Lena before the hearing', ty: 'Call', pri: 'High', due: '2026-12-09' }); await is(4, 'the call task'); await lab('.rb[data-t=Call]').click(); await fill({ s: 'Left voicemail', x: 'Asked her to call back' }); if (!/Attempted to contact/.test(await lab('.kp [data-n=ls]').evaluate(e => e.value))) fail('a call did not move the lead status'); await shot('contact');
    await go('inbox-v1'); await lab('.ir [data-k=tic]').click(); await fill({ n: 'Send a copy of the petition' }); await is(5, 'the ticket'); await lab('#hs-x').fill('Atty. Whitmore will send it today.'); await lab('.th form .go').click(); await go('m-castellanos'); if (!/Atty\. Whitmore will send it today/.test(await p.innerText('#lab .mid'))) fail('the reply is not on the contact’s record');
    await go('contacts'); await p.fill('#lab .gs input', 'halvorsen'); await p.press('#lab .gs input', 'Enter'); await p.waitForTimeout(50); if (!/Halvorsen Craft Brewing/.test(await p.innerText('#lab main'))) fail('search did not find Halvorsen');
    // a static segment keeps its people, a workflow makes its task, a dashboard gains a report, and a help desk note stays inside
    await go('lists'); await lab('[data-p=hsseg]').click(); await fill({ n: 'Leads today', ty: 'Static' }); const seg = await p.evaluate(() => window.CMSLab.state.hs.seg[0]); if (!seg || !seg.ids.length) fail('the static segment is empty'); await go('lists-' + seg.id); if (await lab('main tbody').locator('tr').count() !== seg.ids.length) fail('the segment page does not list its people');
    await go('flows'); await p.fill('#hs-ai', 'When a ticket is created, answer it'); await p.press('#hs-ai', 'Enter'); await fill({}); const before = await p.evaluate(() => window.CMSLab.state.hs.task.length); await go('desk'); await lab('.iv .cmp').click(); await fill({ n: 'Office hours?' }); if (await p.evaluate(() => window.CMSLab.state.hs.task.length) !== before + 1) fail('the new workflow made no task');
    await go('desk-tt1'); await lab('.th form nav [data-k=Note]').click(); await p.fill('#hs-dx', '@Marcus please check'); await lab('.th form .go').click(); if (!/internal note/i.test(await p.innerText('#lab .ms'))) fail('the internal note does not show on the ticket'); await shot('desk');
    await go('dash'); const cards = await lab('.hm').locator('.cd2').count(); await lab('.dhd .org summary').click(); await lab('[data-p=hsda]').click(); await fill({}); if (await lab('.hm').locator('.cd2').count() !== cards + 1) fail('Add report added no report');
    // the Sales dashboard: its filter changes the numbers, clearing brings them back, and Manage dashboards renames one
    const won = () => p.innerText('#lab .nums div:last-child a'), first = await won(); await lab('[data-a=hsfl]').click(); await lab('.dff [data-n=d]').selectOption('all'); await p.waitForTimeout(40); if (+await won() <= +first) fail('the dashboard filter did not change Deals closed won');
    await lab('[data-a=hsfc]').click(); if (await won() !== first) fail('Clear filters did not bring the numbers back'); await go('dash-manage'); await lab('main [data-p=hsdr][data-k=a2]').click(); await fill({ n: 'Pipeline check' }); if (!/Pipeline check/.test(await p.innerText('#lab main'))) fail('Manage dashboards did not rename');
    await go('contacts'); const people = await p.evaluate(() => window.CMSLab.state.hs.con.length); await lab('[data-c=hssel]').check(); await lab('.bulk [data-t=del]').click(); await p.click('#lab-toast button'); if (await p.evaluate(() => window.CMSLab.state.hs.con.length) !== people) fail('Undo did not bring the deleted contact back');
    for (let i = 0; i < 40 && !rows.length; i++) await p.waitForTimeout(100);
    if (rows.length !== 1 || rows[0].score !== 100 || rows[0].simulator !== 'LSH Devbox' || rows[0].scenario !== 'Nexus Reach') fail('expected one saved score of 100, got ' + JSON.stringify(rows.map(r => [r.scenario, r.score])));
    if (SHOTS) { const q = await open(390); for (const h of ['start', 'home', 'deals', 'inbox-v1', 'c-l2', 'contacts']) { await q.evaluate(h => { location.hash = h; }, h === 'start' ? h : 'reach-' + h); await q.waitForTimeout(200); await q.screenshot({ path: `${SHOTS}/phone-${h}.png` }); } }
    await browser.close(); server.close();
    if (failures.length) { console.error('LSH Devbox, Business tools:\n - ' + failures.join('\n - ')); process.exit(1); }
    console.log('LSH Devbox, Business tools: every page, button, task and the score passed.');
})().catch(e => { console.error(failures.join('\n')); console.error(e); process.exit(1); });
