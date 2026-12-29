// LSH Devbox, Nexus Advance, Nexus Classic and Nexus Board: every page and every view of it draws at three widths without an error, a broken value,
// thin text or sideways scrolling; every button does something and every panel saves; a wrong entry never counts; the fifteen practice tasks can be
// done through the screens; practice in one never fills in another; three scores are saved.
// Usage: node .github/scripts/devbox-cases.cjs   (from the repository root; needs `npm i playwright`; SHOTS=folder also takes pictures)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd(), SHOTS = process.env.SHOTS || '', failures = [], fail = m => failures.push(m), rows = [];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x'), body = await new Promise(r => { let b = ''; req.on('data', c => { b += c; }); req.on('end', () => r(b)); });
    const send = o => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return send({ success: true, user: { username: 'casestest', fullName: 'Lei Abut', userType: 'Trainee', batchId: 'B250926' } });
    if (u.pathname === '/api/sim-results' && req.method === 'POST') rows.unshift(Object.assign({ id: rows.length + 1 }, JSON.parse(body)));
    if (u.pathname.startsWith('/api/')) return send({ success: true, results: rows.slice(0, 1) });
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
(async () => {
    await new Promise(r => server.listen(0, r));
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const open = async (width, height = 850) => {
        const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: SHOTS ? 2 : 1 }); if (!SHOTS) await ctx.route(x => x.hostname !== 'localhost', r => r.abort());
        const p = await ctx.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => fail(`page error at ${p.url().split('#')[1] || 'start'}: ${e.message}`));
        await p.goto(`http://localhost:${server.address().port}/devbox/index.html`, { waitUntil: 'load' }); await p.waitForSelector('#lab .cards', { state: 'attached' }); return p;
    };
    // 1. every page, and every view behind a tab, folder, filter or ribbon on it, at three widths
    const draw = Promise.all([1360, 700, 375].map(async w => {
        const p = await open(w), bad = await p.evaluate(async () => {
            const L = window.CMSLab, lab = document.getElementById('lab'), out = [], wait = () => new Promise(r => setTimeout(r, 4)), all = s => [...lab.querySelectorAll(s)], done = new Set();
            const look = h => {
                if (document.documentElement.scrollWidth > innerWidth + 1) out.push(h + ' scrolls sideways');
                if (/undefined|\bNaN\b|\[object/.test(lab.innerText)) out.push(h + ' shows a broken value');
                for (const e of all('.appw *')) if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && e.checkVisibility()) { const t = getComputedStyle(e); if (parseFloat(t.fontSize) < 12.5 || +t.fontWeight < 600) { out.push(`${h}: small or thin text "${e.textContent.trim().slice(0, 30)}"`); break; } }
            };
            for (const k of ['advance', 'classic', 'board']) { const s = L.SYSTEMS[k], hs = [...s.nav.map(n => `${k}-${n[0]}`), ...['navarro', 'embertide'].flatMap(m => s.tabs.map(t => `${k}-m-${m}-${t[0]}`))];
                for (const h of hs) { location.hash = h; await wait(); look(h);
                    for (const x of all('.appw [aria-pressed=false][data-a=pxa], .appw [aria-expanded=false][data-a=pxa]').map(e => ({ ...e.dataset }))) { const id = k + JSON.stringify(x); if (done.has(id) || /lnst|lfav|cdcv/.test(x.p) && x.d) continue; done.add(id); const e = all('.appw [data-a=pxa]').find(e => Object.keys(x).every(i => e.dataset[i] === x[i])); if (!e) continue; e.click(); await wait(); look(h + ', ' + (x.p + ' ' + (x.k || x.v || ''))); if (location.hash !== '#' + h) { location.hash = h; await wait(); } } } }
            return [...new Set(out)];
        });
        bad.slice(0, 12).forEach(b => fail(`[${w}] ${b}`)); await p.context().close();
    }));
    // 2. every button, and every panel filled in and saved
    const press = Promise.all(['advance', 'classic', 'board'].map(async k => { const p = await open(1360), bad = await p.evaluate(async k => {
        const L = window.CMSLab, s = L.SYSTEMS[k], out = new Set(), seen = new Set(), all = (q, e = document) => [...e.querySelectorAll(q)], wait = () => new Promise(r => setTimeout(r, 4)), dlg = document.getElementById('lab-dlg'), toast = document.getElementById('lab-toast');
        HTMLAnchorElement.prototype.click = new Proxy(HTMLAnchorElement.prototype.click, { apply: (f, t, a) => t.download ? 0 : Reflect.apply(f, t, a) }); window.print = () => { toast.innerHTML = 'printed'; };
        const keep = JSON.stringify(L.state), put = o => { const st = L.state, n = JSON.parse(o); for (const i of Object.keys(st)) delete st[i]; Object.assign(st, n); };
        for (const h of [...s.nav.map(n => `${k}-${n[0]}`), ...['navarro', 'halvorsen'].flatMap(m => s.tabs.map(t => `${k}-m-${m}-${t[0]}`))]) {
            put(keep); location.hash = 'start'; await wait(); location.hash = h; await wait();
            for (const x of all('#lab .appw [data-a]').map(e => ({ ...e.dataset }))) {
                const id = [x.a, x.p, x.k, x.v, x.s, x.g, x.n].join('|'); if (seen.has(id) || /cdwin|open/.test(x.a + x.p) && x.p !== 'cdopen') continue; seen.add(id);
                put(keep); location.hash = 'start'; await wait(); location.hash = h; await wait();
                const e = all('#lab .appw [data-a]').find(e => Object.keys(x).every(i => e.dataset[i] === x[i])); if (!e || e.disabled || e.getAttribute('aria-pressed') === 'true') continue;
                const name = `${h}, ${(e.textContent.trim() || e.title).slice(0, 40)} (${x.p || x.a})`, state = () => JSON.stringify(L.state) + location.hash + document.getElementById('lab-app').innerHTML, before = state(); toast.innerHTML = '';
                e.click(); await wait(); if (x.a === 'gsort' || x.p === 'cdcv' || x.p === 'ccalc') continue; // the calculator stays open with its answer
                for (let n = 0; n < 3 && dlg.open && dlg.querySelector('form'); n++) {
                    for (const i of all('input,textarea,select', dlg)) if (i.type === 'checkbox') { if (/ok/.test(i.name)) i.checked = true; } else if (i.tagName === 'SELECT') { if (/^(Choose a reason)?$/.test(i.value)) i.selectedIndex = Math.min(1, i.options.length - 1); } else if (!i.value) i.value = i.name === 'du' ? '1h 10m' : { date: '2026-12-20', number: '10', time: '10:30', email: 'a@example.com' }[i.type] || 'Practice entry';
                    toast.innerHTML = ''; const was = dlg.innerHTML; dlg.querySelector('footer .go').click(); await wait(); if (dlg.open && dlg.innerHTML === was) { out.add(name + ' would not save: ' + toast.innerText); break; }
                }
                if (!dlg.open && !toast.innerText && state() === before) out.add(name + ' does nothing'); if (dlg.open) { if (/undefined|\bNaN\b|\[object/.test(dlg.innerText)) out.add(name + ' shows a broken value in its window'); dlg.close(); }
                if (/undefined|\bNaN\b|\[object/.test(document.getElementById('lab-app').innerText + toast.innerText)) out.add(name + ' leaves a broken value');
            }
        }
        return [...out];
    }, k); bad.slice(0, 15).forEach(fail); await p.context().close(); }));
    // 3. the fifteen tasks, each with the wrong entry first
    const practice = (async () => {
        const p = await open(1440, 900), go = async h => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(40); }, shot = n => SHOTS ? p.waitForTimeout(500).then(() => p.screenshot({ path: `${SHOTS}/${n}.png` })) : null;
        const pa = async (k, x = '') => { await p.click(`#lab [data-p=${k}]${x}`); await p.waitForTimeout(30); }, n = async (k, want, why) => { const l = await p.evaluate(k => window.CMSLab.state.did[k] || [], k); if (l.length !== want) fail(`${k}: ${l.join()} done, expected ${want} (${why})`); };
        const put = async (sel, o) => { for (const [k, v] of Object.entries(o)) { const e = p.locator(`${sel} [name=${k}]`), t = await e.evaluate(x => x.tagName + x.type); if (/^SELECT/.test(t)) await e.selectOption(v); else if (/checkbox/.test(t)) await e.setChecked(v); else await e.fill(v); } await p.click(`${sel} button.go`); await p.waitForTimeout(40); };
        const rec = o => put('#lab main form.cdf', o), dlg = async o => { for (const [k, v] of Object.entries(o)) { const e = p.locator('#px-' + k), t = await e.evaluate(x => x.tagName + x.type); if (/^SELECT/.test(t)) await e.selectOption(v); else if (/checkbox/.test(t)) await e.setChecked(v); else await e.fill(v); } await p.click('#lab-dlg footer button.go'); await p.waitForTimeout(40); };
        const add = ' >> text=/Add$/';
        // Nexus Advance
        await go('advance-home'); await shot('advance-home'); await go('advance-m-navarro'); await shot('advance-case');
        await go('advance-m-navarro-neg'); await pa('cdopen', add); await rec({ d: '2026-12-07', k: 'Offer', amt: '35200' }); await n('advance', 0, 'the wrong offer'); await pa('cdopen', '[data-i="1"]'); await rec({ amt: '32500' }); await n('advance', 1, 'the offer'); await shot('advance-negotiation');
        await go('advance-m-navarro-val'); await pa('cdopen', add); await rec({ c: 'LOSTWAGE', amt: '3875', prov: 'Orange Grove Pain & Spine', from: '2026-07-15', to: '2026-10-28' }); await n('advance', 1, 'the wrong value code'); await pa('cdopen', '[data-i="7"]'); await rec({ c: 'MEDICAL' }); await n('advance', 2, 'the Orange Grove bill');
        await pa('cdopen', add); await rec({ c: 'SUBRO', amt: '840', prov: 'Valley Crest Health Plan' }); await n('advance', 2, 'a lien without what the plan paid'); await pa('cdopen', '[data-i="8"]'); await rec({ amt: '1260', red: '1300' }); if (!/more than the total/.test(await p.innerText('#lab-toast'))) fail('a reduction above the total was taken'); await rec({ red: '420' }); await n('advance', 3, 'the lien');
        await pa('cdopen', '[data-i="8"]'); if (!/\$840\.00/.test(await p.innerText('#lab .tots'))) fail('the amount due on the lien is wrong'); await shot('advance-value'); await pa('cdshut'); await pa('cdsub'); const sub = await p.innerText('#lab-dlg'); if (!/MEDICAL\s+Medical Bills\s+\$19,295\.00/.test(sub) || !/SUBRO\s+Subrogation\s+\$1,260\.00\s+\$420\.00\s+\$0\.00\s+\$840\.00/.test(sub)) fail('the value subtotals are wrong: ' + sub.replace(/\s+/g, ' ')); await p.click('#lab-dlg footer .go');
        await go('advance-m-navarro-pol'); await pa('cdopen', add); await rec({ no: '26-051277', ag: 'Riverside Police Department', d: '2026-05-12', cit: 'Yesenia Navarro' }); await n('advance', 3, 'the wrong driver cited'); await pa('cdopen', '[data-i="0"]'); await rec({ cit: 'Curtis Pruitt' }); await n('advance', 4, 'the police report');
        await go('advance-m-navarro-chk'); await shot('advance-checklist'); await go('advance-m-prescott-chk'); await p.click('#lab .cdh [data-p=cdtask]'); await dlg({ code: 'TDO', t: 'Request the radiation records', due: '2026-12-11' }); await n('advance', 4, 'the wrong checklist code'); await p.click('#lab [data-p=nside]:has-text("radiation")'); await p.click('#lab .spane [data-p=cdtask]'); await dlg({ code: 'A30' }); await n('advance', 5, 'the checklist item');
        // Nexus Classic: nothing done in Nexus Advance may show here
        await go('classic-m-navarro-val'); if (/Orange Grove/.test(await p.innerText('#lab main'))) fail('practice in Nexus Advance filled in Nexus Classic'); await go('classic-home'); await shot('classic-home'); await go('classic-m-navarro'); await shot('classic-party');
        await go('classic-m-navarro-ins'); await pa('cadd'); await rec({ insd: 'Yesenia Navarro', co: 'Harbor Point Insurance', ty: 'Liability', per: '5000' }); await n('classic', 0, 'the wrong insurance type'); await rec({ ty: 'Medical Payments' }); await n('classic', 1, 'her own coverage');
        await go('classic-m-navarro-val'); await pa('cadd'); await rec({ c: 'CASEEXP', amt: '65.80', prov: 'Arlington Regional Medical Center', from: '2026-12-03', ref: 'AR-20931' }); await n('classic', 1, 'the wrong amount'); await rec({ amt: '68.50' }); await n('classic', 2, 'the records invoice'); await pa('cdshut'); await shot('classic-value');
        await go('classic-m-navarro-cs'); await rec({ lim: '2028-05-12', mmi: '2026-09-18', dem: '2026-11-13' }); await n('classic', 2, 'the wrong end of treatment'); await rec({ mmi: '2026-10-28' }); await n('classic', 3, 'the three dates'); await shot('classic-case');
        await go('classic-intake'); await pa('cdrej', '[data-i="1"]'); await dlg({ why: 'Conflict of interest' }); await n('classic', 3, 'the wrong caller'); await pa('cdmake', '[data-i="2"]'); if (!/Conflict check/.test(await p.innerText('#lab-toast'))) fail('a case was opened for the other side'); await pa('cdrej', '[data-i="2"]'); await dlg({ why: 'Conflict of interest' }); await n('classic', 4, 'the conflict');
        await go('classic-m-prescott-rec'); await pa('cadd'); await rec({ prov: 'Southeast Texas Cancer Center', k: 'Radiation records', fr: '2023-11-01', to: '2024-02-08', req: '2026-12-08' }); await n('classic', 4, 'the wrong dates'); await rec({ to: '2024-02-28' }); await n('classic', 5, 'the record request');
        // Nexus Board: a card is dragged, and the stage brings its own tasks
        await go('board-home'); await shot('board-home'); await go('board-list'); await p.click('#lab [data-p=lmt][data-k=business]'); await shot('board-kanban'); await p.dragAndDrop('#lab [data-drag=embertide]', '#lab [data-drop="1"]'); await p.waitForTimeout(60); await n('board', 1, 'the card moved to Open'); if (!/tasks added/.test(await p.innerText('#lab-toast'))) fail('the stage did not add its tasks');
        await go('board-m-halvorsen'); await shot('board-matter'); const comp = async o => { for (const [k, v] of Object.entries(o)) await p.fill(`#lab .cmp [name=${k}]`, v); await p.click('#lab .cmp form button'); await p.waitForTimeout(40); }; await comp({ x: 'Recall of 1,200 cases in October 2026' }); await n('board', 1, 'the recall as a plain note'); await p.click('#lab .cmp [data-k=Fact]'); await comp({ s: 'Recall', x: '1,200 cases in October 2026, from the intake notes' }); await n('board', 2, 'the fact');
        await pa('ltrust'); await dlg({ amt: '1500' }); await n('board', 2, 'the wrong deposit'); await pa('ltrust'); await dlg({ amt: '15000', sk: true }); await n('board', 2, 'a request that skipped the attorney'); await pa('ltrust'); await dlg({ amt: '15000' }); await n('board', 3, 'the trust request');
        await p.click('#lab .rt [data-p=ltime]'); await dlg({ du: 'soon', x: 'Call with Ingrid' }); if (!/Write the duration/.test(await p.innerText('#lab-toast'))) fail('a duration in words was taken'); await dlg({ du: '24m', r: '475' }); await n('board', 3, 'the attorney’s rate'); await p.click('#lab .rt [data-p=ltime]'); await dlg({ du: '0:24', r: '165', x: 'Call with Ingrid about the purchase order' }); await n('board', 4, 'the time entry');
        await go('board-leads'); await p.check('#lab [data-ls="4"]'); await p.click('#lab .gtb [data-p=lnot]'); await dlg({ why: 'Price' }); await n('board', 4, 'the wrong lead'); await p.check('#lab [data-ls="5"]'); await p.click('#lab .gtb [data-p=lnot]'); await dlg({ why: 'Out of our service area' }); await n('board', 5, 'the lead');
        await go('board-bills'); await shot('board-billing'); await pa('linv', ' >> nth=0'); await p.check('#lab [data-lp=halvorsen]'); await pa('linv2'); await p.click('#lab form[data-f=linvf] button'); await p.waitForTimeout(40); const top = await p.evaluate(() => { const s = window.CMSLab.state, m = s.m.find(m => m.id === 'halvorsen'); return { amt: s.lb.inv[0].amt, left: m.time.filter(t => !t.b).length }; }); if (top.amt !== 99 + 427.5 + 190 + 66 + 25.5 || top.left) fail('the invoice does not add up: ' + JSON.stringify(top));
        await p.waitForTimeout(900); const got = rows.map(r => r.scenario + ' ' + r.score).sort().join(); if (got !== 'Nexus Advance 100,Nexus Board 100,Nexus Classic 100') fail('the scores saved were ' + got);
        await p.context().close();
    })();
    await Promise.all(Object.entries({ draw, press, practice }).map(([n, x]) => x.catch(e => fail(`${n} stopped: ${e.message.split('\n').slice(0, 4).join(' ')}`))));
    await browser.close(); server.close();
    if (failures.length) { console.log(`${failures.length} failure(s):`); failures.forEach((f, i) => console.log(`${i + 1}. ${f}`)); process.exit(1); }
    console.log('Nexus Advance, Classic and Board passed: every page and view at three widths, every button, fifteen tasks with wrong entries refused, three scores saved.');
})().catch(e => { console.error(e); process.exit(1); });
