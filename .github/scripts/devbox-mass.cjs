// LSH Devbox, Mass tort tools (Nexus Qualify, Track and Fact): every page at three widths with nothing small, broken or sideways; all fifteen practice
// tasks can be done through the screens, a wrong case, date, amount, paper or order never counts, and each system saves one score.
// Usage: node .github/scripts/devbox-mass.cjs   (from the repository root; needs `npm i playwright`; SHOTS=folder also takes pictures)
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
        await page.goto(base + URL_, { waitUntil: 'load', timeout: 30000 }); await page.waitForSelector('#lab .gcards[data-g=mass]', { state: 'attached' });
        return page;
    };
    // 1. every page at three widths, side by side
    await Promise.all([1360, 700, 375].map(async w => {
        const p = await open(w);
        const bad = await p.evaluate(async () => {
            const G = window.CMSLab.GROUPS.find(g => g.key === 'mass'), out = [], NAMES = /Simply ?Convert|Case ?Pacer|MDL ?Centrality|Brown ?Greer/i, lab = document.getElementById('lab');
            const see = async h => {
                location.hash = h; await new Promise(r => setTimeout(r, 6));
                if (document.documentElement.scrollWidth > innerWidth + 1) out.push(h + ' scrolls sideways');
                if (/undefined|NaN|\[object|Invalid Date/.test(lab.innerText)) out.push(h + ' shows a broken value');
                for (const e of lab.querySelectorAll('.appw *')) if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && e.checkVisibility()) { const t = getComputedStyle(e); if (parseFloat(t.fontSize) < 13 || +t.fontWeight < 600) { out.push(`${h}: small or thin text "${e.textContent.trim().slice(0, 30)}" (${t.fontSize}, ${t.fontWeight})`); break; } }
                const n = h !== 'start' && NAMES.exec(lab.querySelector('.appw').textContent); if (n) out.push(`${h} names a real site: ${n[0]}`);
                if (h !== 'start' && (lab.querySelector('main')?.innerText || '').trim().length < 20) out.push(h + ' is empty');
            };
            await see('start'); if (lab.querySelectorAll('.gcards[data-g=mass] .gsys').length !== Object.keys(G.sys).length) out.push('the group is missing a card');
            for (const [k, s] of Object.entries(G.sys)) for (const h of s.pages()) await see(`${k}-${h}`);
            return out;
        });
        bad.slice(0, 40).forEach(b => fail(`[${w}] ${b}`)); await p.context().close();
    }));
    // 2. the tasks, each site in a browser of its own
    const kit = async sys => {
        const p = await open(1360), t = { p }, name = 'Nexus ' + sys[0].toUpperCase() + sys.slice(1);
        t.go = async h => { await p.evaluate(h => { location.hash = h; }, h ? `${sys}-${h}` : sys); await settle(p); };
        t.act = async (w, x = '') => { await p.locator(`#lab [data-w="${w}"][data-a]${x}`).first().click(); await settle(p); };
        t.menu = async (w, x = '') => { await p.locator(`#lab .menu:has([data-w="${w}"]) summary`).first().click(); await t.act(w, x); };
        t.fill = async o => { const at = await p.locator('#lab dialog[open]').count() ? 'dialog' : 'main'; for (const [k, v] of Object.entries(o)) { const e = p.locator(`#lab ${at} [name="${k}"]:not([disabled])`).first(); if (await e.evaluate(x => x.tagName) === 'SELECT') await e.selectOption(v); else await e.fill(v); } };
        t.send = async (w = '') => { await p.locator(w ? `#lab main form[data-w="${w}"] button:not([type=button])` : '#lab dialog[open] form button:not([type=button])').last().click(); await settle(p); };
        t.done = async (k, yes, why = '') => { await settle(p); const l = await p.evaluate(s => window.CMSLab.state.did[s] || [], sys); if (l.includes(k) !== yes) fail(`${sys}: ${k} ${yes ? 'did not count' : 'counted with a wrong entry'} ${why}`); };
        t.shut = async () => { await p.keyboard.press('Escape'); await settle(p); };
        t.shot = async n => { if (SHOTS) { await p.waitForTimeout(200); await p.screenshot({ path: `${SHOTS}/${sys}-${n}.png` }); } };
        t.close = async () => { for (let i = 0; i < 40 && !rows.some(r => r.scenario === name); i++) await p.waitForTimeout(100); await p.context().close(); };
        return t;
    };
    const qualify = async () => {
        const t = await kit('qualify'), { p } = t, status = async (no, s) => { await t.go('case-' + no); await p.selectOption('#lab [data-mc=qstat]', s); await settle(p); };
        await t.go(''); await t.shot('home'); await t.go('intake'); await status('3315', 'Contract Pending - Auto'); await t.done('take', false); await status('3316', 'Signed'); await t.done('take', false); await status('3316', 'Pending Review'); await t.shot('case'); await status('3316', 'Contract Pending - Auto'); await t.done('take', true);
        await status('3314', 'Closed - Unable to Reach'); await t.done('refer', false); await status('3314', 'Closed - Represented Elsewhere'); await t.done('refer', true);
        const run = async l => { await t.go('cases'); for (const n of l) { await p.check(`#lab [data-mc=qsel][value="${n}"]`); await settle(p); } if (l.length > 1) await t.shot('cases'); await t.menu('qrun', '[data-k=hip]'); };
        await run(['3306']); await t.done('hipaa', false, 'one of two'); await p.click('#lab-toast button'); await run(['3306', '3318', '3315']); await t.done('hipaa', false, 'one too many'); await p.click('#lab-toast button'); await run(['3306', '3318']); await t.done('hipaa', true);
        const prof = async o => { await t.go('case-3306-prof'); await t.fill(o); await t.send('qprof'); }; await prof({ first: '1996', last: '2018', freq: 'Every 8 weeks' }); await t.done('prof', false); await prof({ freq: 'Every 6 weeks' }); await t.done('prof', true); await t.shot('profile');
        await t.go('auto-nud'); await t.act('qpub'); await t.done('auto', false); await t.fill({ d: '13' }); await t.send('qstep'); await t.done('auto', false); await t.fill({ d: '3' }); await t.send('qstep'); await t.done('auto', true); await t.shot('automation'); await t.close();
        // the website chat signs up a visitor who meets the criteria and turns the others away
        const c = await kit('qualify'), chat = async (l, open) => { await c.go('chat'); await c.act('qchat0'); for (const v of l) await c.act('qsay', `[data-v="${v}"]`); await c.fill({ v: 'Practice Visitor' }); await c.send('qsay'); if (await c.p.locator('#lab .qph1 a.go').count() !== open) fail('qualify: the website chat judged a visitor wrongly'); };
        await chat(['Yes', 'Once a year', 'Ovarian cancer', '2025', 'No'], 0); await chat(['Yes', 'Every 8 weeks', 'Ovarian cancer', '2014', 'No'], 0); await chat(['Yes', 'Every 8 weeks', 'Ovarian cancer', '2025', 'Yes'], 0); await chat(['Yes', 'Every 8 weeks', 'Ovarian cancer', '2025', 'No'], 1); await c.shot('chat'); await c.p.context().close();
    };
    const track = async () => {
        const t = await kit('track'), { p } = t;
        await t.go(''); await t.shot('dashboard'); await t.go('cases'); await t.shot('cases'); await t.go('case-phair-kids'); await t.shot('parent');
        const log = async (c, ty, x) => { await t.go(`case-${c}-log`); await t.fill({ ty, x }); await t.send('klog'); }, good = 'Bernadette Lyle did her hair at the salon from 2009.';
        for (const a of [['colvin', 'Phone Call', good], ['prescott', 'Email', good], ['prescott', 'Phone Call', 'Called the salon.']]) { await log(...a); await t.done('log', false, a.join()); } await log('prescott', 'Phone Call', good); await t.done('log', true);
        const edit = async (c, o) => { await t.go('case-' + c); await t.act('kedit'); await t.fill(o); await t.send(); }; await edit('teague', { served: '2026-11-16' }); await t.done('served', false); await edit('teague', { served: '2026-12-20' }); await t.done('served', false); await t.shut(); await edit('teague', { served: '2026-11-18' }); await t.done('served', true);
        const phase = async (c, ph, d) => { await t.go('case-' + c); await t.act('kphase'); await t.fill({ p: ph, d }); await t.send(); }; await phase('colvin', 'Negotiation', ''); await t.done('phase', false); await phase('sayles', 'Pre-Negotiation', ''); await t.done('phase', false); await t.shut(); await phase('sayles', 'Pre-Negotiation', '2026-12-04'); await t.done('phase', true);
        const task = async (c, x, due) => { await t.go(`case-${c}-tasks`); await t.act('ktnew', `[data-i="${c}"]`); await t.fill({ x, due }); await t.send(); }; await task('barrios', 'File the complaint', '2027-01-06'); await t.done('task', false); await task('folsom', 'File the complaint', '2027-01-20'); await t.done('task', false); await task('folsom', 'File the complaint', '2027-01-06'); await t.done('task', true);
        const wiz = async (amt, pc, ex) => { await t.go('case-stroud-set'); await t.act('kwiz'); await t.send('kwnext'); await t.fill({ amt }); await t.send('kwnext'); for (const i of ex) await p.check(`#lab [name=ex][value="${i}"]`); await t.send('kwnext'); await p.check('#lab [name=li]'); await t.send('kwnext'); await t.fill({ pc }); await t.act('kcalc'); if (ex.length === 3 && pc === '40') await t.shot('wizard'); await t.send('kwnext'); };
        for (const a of [['85,000', '40', [0, 1, 2, 3]], ['85,000', '33.33', [0, 1, 2]], ['80,000', '40', [0, 1, 2]]]) { await wiz(...a); await t.done('settle', false, a.join()); } await wiz('$85,000.00', '40', [0, 1, 2]); await t.done('settle', true); if (!/46,165/.test(await p.innerText('#lab main'))) fail('track: the settlement table does not show $46,165'); await t.shot('settlements'); await t.close();
    };
    const fact = async () => {
        const t = await kit('fact'), { p } = t, up = async (pid, k) => { await t.go('docs-' + pid); await t.act('fup'); await t.act('fput', `[data-k="${k}"]`); await t.shut(); }, mark = async (pid, i) => { await t.go(`sec-${pid}-${i}`); await t.act('fdone'); }, submit = async pid => { await t.go('sheet-' + pid); await t.act('fsub'); if (await p.locator('#lab dialog[open] [data-w=fsub2]').count()) await t.act('fsub2'); };
        await t.go(''); await t.shot('home'); const start = async dob => { await t.go('new'); await t.fill({ last: 'Ambrose', first: 'Corliss', dob }); await t.send('fnew'); }; await t.go('new'); await t.shot('new'); await start('1986-11-23'); await t.done('new', false); await start('1968-11-23'); await t.done('new', true);
        const wit = async (pid, n) => { await t.go(`sec-${pid}-6`); await t.fill({ n, r: 'Stylist', k: 'Applied the relaxer at Crown & Glory Salon' }); await t.send('fladd'); }; await wit('1051', 'Bernadette Lyle'); await t.done('wit', false); await wit('1057', 'Somebody Else'); await t.done('wit', false); await wit('1057', 'Bernadette Lyle'); await t.done('wit', true);
        await t.go('sheet-1051'); await t.shot('sheet'); await submit('1051'); await t.done('sub', false); await mark('1051', 8); await submit('1051'); await t.done('sub', false); await up('1051', 'barrec'); await mark('1051', 8); await mark('1051', 9); await submit('1051'); await t.done('sub', false, 'no declaration'); await up('1051', 'bardec'); await t.shot('documents'); await mark('1051', 9); await submit('1051'); await t.done('sub', true); if (!await p.evaluate(() => { const r = document.querySelector('#lab .fcf').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })) fail('fact: the confirmation is off the screen'); await t.shot('confirmation');
        await submit('1036'); await t.done('cure', false); await t.go('sheet-1036'); await t.shot('deficiency'); await up('1036', 'armpha'); await submit('1036'); await t.done('cure', true);
        await t.go('docket'); await t.fill({ w: 'deficiency' }); await t.send('fdq'); await t.shot('docket'); await t.act('ftab', '[data-v="All Pleadings"]'); await t.act('ford', '[data-i="221"]'); await t.done('order', false); await t.shut(); await t.act('ford', '[data-i="204"]'); await t.done('order', true); await t.close();
    };
    await Promise.all([qualify, track, fact].map(f => f().catch(e => fail(`${f.name}: ${e.message.split('\n').slice(0, 4).join(' ')} at ${(e.stack.match(/devbox-mass\.cjs:\d+:\d+/g) || []).slice(0, 3).join(' ')}`))));
    for (const n of ['Qualify', 'Track', 'Fact']) { const l = rows.filter(r => r.scenario === 'Nexus ' + n); if (l.length !== 1 || l[0].score !== 100 || l[0].simulator !== 'LSH Devbox') fail(`Nexus ${n}: expected one saved score of 100, got ${JSON.stringify(l.map(r => r.score))}`); }
    await browser.close(); server.close();
    if (failures.length) { console.error('LSH Devbox, Mass tort tools:\n - ' + failures.join('\n - ')); process.exit(1); }
    console.log('LSH Devbox, Mass tort tools: every page, task, wrong entry and score passed.');
})();
