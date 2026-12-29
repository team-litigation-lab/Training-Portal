// LSH Devbox, Client support (Nexus Ticket): every page draws at three widths without an error, a broken value, thin text or sideways scrolling;
// every button does something and every panel saves; the real system is named on its start card only; a wrong entry never counts; the five
// help desk tasks can be done through the screens; one score is saved.
// Usage: node .github/scripts/devbox-ticket.cjs   (from the repository root; needs `npm i playwright`; SHOTS=folder also takes pictures)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd(), SHOTS = process.env.SHOTS || '', failures = [], fail = m => failures.push(m), rows = [];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x'), body = await new Promise(r => { let b = ''; req.on('data', c => { b += c; }); req.on('end', () => r(b)); });
    const send = o => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return send({ success: true, user: { username: 'tickettest', fullName: 'Lei Abut', userType: 'Trainee', batchId: 'B250926' } });
    if (u.pathname === '/api/sim-results' && req.method === 'POST') rows.unshift(Object.assign({ id: rows.length + 1 }, JSON.parse(body)));
    if (u.pathname.startsWith('/api/')) return send({ success: true, results: rows.slice(0, 1) });
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
const PAGES = ['home', 'home-pinned', 'home-free', 'home-cc', 'home-fol', 'home-done', 'views', 'views-free', 'views-solved', 'views-urgent', 't-1041', 't-1042', 't-1046', 't-1036', 't-1031', 't-1038', 'new', 'cust', 'u-castellanos', 'u-castellanos-rel', 'u-marco', 'u-halvorsen', 'orgs', 'o-halv', 'o-halv-users', 'find', 'rep', 'rep-eff', 'rep-uns', 'rep-sat', 'kb', 'kb-a1', ...['team', 'groups', 'macros', 'aviews', 'home', 'statuses', 'triggers', 'autos', 'slas', 'tags'].map(x => 'admin-' + x), 't-gone'].map(h => 'ticket-' + h);
(async () => {
    await new Promise(r => server.listen(0, r));
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const open = async (width, height = 850) => {
        const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: SHOTS ? 2 : 1 }); if (!SHOTS) await ctx.route(x => x.hostname !== 'localhost', r => r.abort());
        const p = await ctx.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => fail(`page error at ${p.url().split('#')[1] || 'start'}: ${e.message}`));
        await p.goto(`http://localhost:${server.address().port}/devbox/index.html`, { waitUntil: 'load' }); await p.waitForSelector('#lab .gcards[data-g=support]', { state: 'attached' }); return p;
    };
    // 1. every page at three widths, with the split view off and on and each side panel open
    const draw = Promise.all([1360, 700, 375].map(async w => {
        const p = await open(w), bad = await p.evaluate(async pages => {
            const out = [], lab = document.getElementById('lab'), wait = () => new Promise(r => setTimeout(r, 6));
            const look = h => {
                if (document.documentElement.scrollWidth > innerWidth + 1) out.push(h + ' scrolls sideways');
                if (/undefined|NaN|\[object|not acted out/.test(lab.innerText)) out.push(h + ' shows a broken value');
                for (const e of lab.querySelectorAll('.appw *')) if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && e.checkVisibility()) { const t = getComputedStyle(e); if (parseFloat(t.fontSize) < 12.5 || +t.fontWeight < 600) { out.push(`${h}: small or thin text "${e.textContent.trim().slice(0, 30)}" (${t.fontSize}, ${t.fontWeight})`); break; } }
                for (const q of ['.ztop>*', '.zcr>*', '.zft>*', '.zrl a', '.ztb a', '.zls header>*', '.zh>*']) { const r = [...lab.querySelectorAll(q)].filter(e => e.checkVisibility()); r.forEach((e, i) => { const x = e.getBoundingClientRect(), y = r[i + 1]?.getBoundingClientRect(); if (y && Math.abs(x.top - y.top) < 2 && y.left < x.right - 1) out.push(`${h}: "${e.innerText.trim()}" is overlapped`); }); }
                const c = lab.cloneNode(true); c.querySelectorAll('.like').forEach(e => e.remove()); const n = /zen ?desk/i.exec(c.innerHTML); if (n) out.push(`${h} names the real system`);
            };
            for (const h of ['start', ...pages]) { location.hash = h; await wait(); look(h); }
            for (const v of ['kb', 'side', 'app', '']) { window.CMSLab.state.zd.ctx = v; location.hash = 'ticket-home'; await wait(); location.hash = 'ticket-t-1041'; await wait(); look('ticket, panel ' + v); }
            window.CMSLab.state.zd.split = 1; for (const v of ['', 'user']) { window.CMSLab.state.zd.ctx = v; for (const h of ['ticket-home', 'ticket-home-free-1041', 'ticket-home-done']) { location.hash = 'start'; await wait(); location.hash = h; await wait(); look(h + ', split ' + v); } }
            return out;
        }, PAGES);
        bad.slice(0, 10).forEach(b => fail(`[${w}] ${b}`)); await p.context().close();
    }));
    // 2. every button, and every panel filled in and saved
    const press = (async () => { const p = await open(1360), bad = await p.evaluate(async pages => {
        const out = new Set(), seen = new Set(), L = window.CMSLab, all = (s, e = document) => [...e.querySelectorAll(s)], wait = () => new Promise(r => setTimeout(r, 4)), dlg = document.getElementById('lab-dlg'), toast = document.getElementById('lab-toast');
        HTMLAnchorElement.prototype.click = new Proxy(HTMLAnchorElement.prototype.click, { apply: (f, t, a) => t.download ? 0 : Reflect.apply(f, t, a) }); window.print = () => { toast.innerHTML = 'printed'; };
        location.hash = pages[0]; await wait(); const start = JSON.stringify(L.state.zd);
        for (const h of pages) {
            L.state.zd = JSON.parse(start); location.hash = 'start'; await wait(); location.hash = h; await wait();
            for (const x of all('#lab .appw [data-a]').map(e => ({ ...e.dataset }))) {
                const id = [h.split('-')[1], x.a, x.z, x.k, x.v, x.st, x.c].join('|'); if (seen.has(id)) continue; seen.add(id);
                L.state.zd = JSON.parse(start); location.hash = 'start'; await wait(); location.hash = h; await wait();
                const e = all('#lab .appw [data-a]').find(e => Object.keys(x).every(k => e.dataset[k] === x[k])); if (!e || e.getAttribute('aria-pressed') === 'true') continue;
                const name = `${h}, ${(e.textContent.trim() || e.title).slice(0, 40)}`, look = () => JSON.stringify(L.state) + location.hash + document.getElementById('lab-app').innerHTML, before = look(); toast.innerHTML = '';
                e.click(); await wait();
                for (let n = 0; n < 3 && dlg.open && dlg.querySelector('form'); n++) {
                    for (const i of all('input,textarea,select', dlg)) if (i.type === 'checkbox') i.checked = true; else if (!i.value) { if (i.tagName === 'SELECT') i.selectedIndex = Math.min(1, i.options.length - 1); else i.value = { date: '2026-12-20', number: '10', email: 'a' + Math.random() + '@example.com' }[i.type] || 'Practice entry'; }
                    const was = dlg.innerHTML; dlg.querySelector('footer .go').click(); await wait(); await wait(); if (dlg.open && dlg.innerHTML === was) { out.add(name + ': the panel would not save, ' + toast.innerText); break; }
                }
                if (/undefined|\bNaN\b|\[object/.test(document.getElementById('lab-app').innerText + toast.innerText + dlg.innerText)) out.add(name + ' shows a broken value');
                if (!dlg.open && !toast.innerText && look() === before) out.add(name + ' does nothing'); if (dlg.open) dlg.close();
            }
            for (const a of all('#lab .appw a[href^="#ticket"]')) { const k = a.hash; if (seen.has(k)) continue; seen.add(k); location.hash = k; await wait(); if (!document.querySelector('#lab main').innerText.trim()) out.add(k + ' is empty'); }
        }
        return [...out];
    }, PAGES); bad.slice(0, 12).forEach(fail); await p.context().close(); })();
    // 3. the five tasks, through the screens; wrong entries count for nothing
    const practice = (async () => {
        const p = await open(1360), lab = s => p.locator('#lab ' + s).first();
        const go = async h => { await p.evaluate(h => { location.hash = h; }, 'ticket-' + h); await p.waitForTimeout(40); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); };
        const fill = async o => { for (const [k, v] of Object.entries(o)) { const e = p.locator('#px-' + k); if (await e.evaluate(x => x.tagName) === 'SELECT') await e.selectOption(v); else await e.fill(v); } await p.click('#lab-dlg footer .go'); await p.waitForTimeout(40); };
        const st = f => p.evaluate(f, null), is = async (n, why) => { const g = await st(() => (window.CMSLab.state.did.ticket || []).length); if (g !== n) fail(`${g} tasks done, expected ${n}: ${why}`); };
        const submit = async s => { await lab('.zsm summary').click(); await lab(`.zsm [data-st="${s}"]`).click(); await p.waitForTimeout(40); };
        const redo = async () => { await lab('[title="Ticket options"]').click(); await lab('[data-z=redo]').click(); await p.waitForTimeout(40); };
        const shot = n => SHOTS ? p.waitForTimeout(400).then(() => p.screenshot({ path: `${SHOTS}/ticket-${n}.png` })) : null;
        await go('home'); await shot('home');
        await go('t-1041'); await p.fill('#z-x', 'Hi Ana, here is your petition.'); await submit('Solved'); if (!/Assignee is required/.test(await p.innerText('#lab-toast'))) fail('a ticket was solved with nobody assigned');
        await lab('[data-z=take]').click(); if (await p.inputValue('#z-x') !== 'Hi Ana, here is your petition.') fail('choosing the assignee lost the reply'); await submit('Solved'); await is(0, 'no file attached'); await redo();
        await lab('[data-z=take]').click(); await p.fill('#z-x', 'Hi Ana, here is your petition.'); await lab('[data-z=attach]').click(); await fill({ n: 'Petition FL-100, filed.pdf' }); await shot('reply'); await submit('Solved'); await is(1, 'the petition sent to Ana');
        if (!/Petition FL-100/.test(await p.innerText('#lab .zlog'))) fail('the attachment is not in the conversation');
        if (!await st(() => window.CMSLab.state.zd.t.find(t => t.id === '1037').st === 'Open')) fail('a pending ticket did not open again when its client replied');
        await go('t-1042'); await p.fill('#z-x', 'I cannot share that.'); await p.selectOption('#z-pri', 'Urgent'); await p.selectOption('#z-as', 'Attorneys/Elena Whitmore'); await submit('Open'); await is(1, 'a public reply to the opposing party'); await redo();
        await p.selectOption('#z-pri', 'Urgent'); await p.selectOption('#z-as', 'Attorneys/Elena Whitmore'); await lab('.zmo summary').click(); await lab('.zmo .note').click(); await p.fill('#z-x', 'He wants the client’s address. There was a protective order. No reply sent.'); await shot('note'); await submit('Open'); await is(2, 'the internal note'); if (!await lab('.zm.int').count()) fail('the internal note does not look internal');
        await go('t-1048'); await lab('[title="Ticket options"]').click(); await lab('[data-z=merge]').click(); await p.selectOption('#px-to', '1041').catch(() => 0); await p.selectOption('#px-to', '1044'); if (!await p.locator('#z-warn').isVisible()) fail('no warning for a different requester'); await p.selectOption('#px-to', '1043'); if (await p.locator('#z-warn').isVisible()) fail('the warning stayed for the same requester'); await shot('merge'); await fill({}); await p.locator('#px-a').waitFor(); await fill({}); await p.waitForURL(/ticket-t-1043/).catch(() => 0); await is(3, 'the merge');
        if (!/ticket-t-1043/.test(p.url()) || !await st(() => window.CMSLab.state.zd.t.find(t => t.id === '1048').st === 'Closed')) fail('the merged ticket did not close');
        await go('t-1044'); await submit('On-hold'); await is(3, 'on hold with no side conversation'); await lab('.zcr [data-z=side]').click(); await fill({ to: 'Dana Whitley', s: 'Rosa Delgado signing time', x: 'What time does Rosa sign, and what should she bring?' }); await shot('side'); await submit('On-hold'); await is(4, 'the side conversation');
        await go('t-1045'); await lab('.zma summary').click(); await shot('macros'); await lab('.zma [data-m=m1]').click(); if (!/^Hi Siobhan,/.test(await p.inputValue('#z-x'))) fail('the macro did not fill in the client’s name'); await lab('.zsub').click(); await p.waitForTimeout(40); await is(5, 'the macro');
        for (let i = 0; i < 40 && !rows.length; i++) await p.waitForTimeout(100);
        if (rows.length !== 1 || rows[0].score !== 100 || rows[0].simulator !== 'LSH Devbox' || rows[0].scenario !== 'Nexus Ticket') fail('expected one saved score of 100, got ' + JSON.stringify(rows.map(r => [r.scenario, r.score])));
        // a new ticket sets off its trigger, a closed one makes a follow-up, search finds a client, and Undo brings a deleted ticket back
        await go('home'); await lab('.zadd1 summary').click(); await lab('.zadd1 [data-z=newfor]').click(); await p.waitForTimeout(40); await p.selectOption('#z-rq', 'prescott'); await p.fill('#z-s', 'Hospital invoice'); await p.fill('#z-x', 'She has a question about an invoice.'); await submit('Open');
        if (!await st(() => { const t = window.CMSLab.state.zd.t[0]; return t.s === 'Hospital invoice' && t.gr === 'Billing'; })) fail('the invoice trigger did not send the new ticket to Billing');
        await go('t-1031'); await lab('[data-z=fup]').click(); await p.waitForTimeout(40); if (await p.inputValue('#z-s') !== 'Re: Studio lease: who signs?') fail('the follow-up has no subject');
        await go('find'); await p.fill('#z-q', 'delgado'); await p.press('#z-q', 'Enter'); await p.waitForTimeout(40); if (!/Rosa Delgado/.test(await p.innerText('#lab main'))) fail('search did not find Rosa');
        const n = await st(() => window.CMSLab.state.zd.t.length); await go('t-1050'); await lab('[title="Ticket options"]').click(); await lab('[data-v=spam]').click(); await p.click('#lab-toast button'); if (await st(() => window.CMSLab.state.zd.t.length) !== n) fail('Undo did not bring the ticket back');
        if (SHOTS) {
            for (const h of ['views-all', 'rep', 'admin-macros', 'cust', 'u-castellanos']) { await go(h); await shot(h); }
            await st(() => { const z = window.CMSLab.state.zd; z.split = 1; z.ctx = ''; }); await go('home-tickets-1037'); await shot('split');
            await st(() => { location.hash = 'start'; }); await p.waitForTimeout(200); await lab('[data-use=support] summary').click(); await lab('[data-use=support]').scrollIntoViewIfNeeded(); await shot('start');
            const q = await open(390); for (const h of ['home', 't-1041', 'views']) { await q.evaluate(h => { location.hash = 'ticket-' + h; }, h); await q.waitForTimeout(300); await q.screenshot({ path: `${SHOTS}/phone-${h}.png` }); }
        }
    })();
    await Promise.all([draw, press, practice]);
    await browser.close(); server.close();
    if (failures.length) { console.error('LSH Devbox, Client support:\n - ' + failures.join('\n - ')); process.exit(1); }
    console.log('LSH Devbox, Client support: every page, button, task and the score passed.');
})().catch(e => { console.error(failures.join('\n')); console.error(e); process.exit(1); });
