// LSH Devbox (devbox): every page of the eighteen replicas draws without an error or sideways scrolling (and Nexus Intake fits a
// 1366×768 window without the page scrolling); every mock
// document listed has text; a practice task counts only on the matter it names and with what it asks for; each finished replica saves one
// score to the signed-in account, and a score that didn't save is never called saved; two trainees on one computer keep separate work.
// PART=pages or PART=practice runs one half, so the two can run side by side; without it both run.
// Usage: node .github/scripts/devbox.cjs   (from the repository root; needs `npm i playwright`)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd(), URL_ = '/devbox/index.html', SHOTS = process.env.SHOTS || '';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
const PART = process.env.PART || ''; const failures = []; const fail = m => failures.push(m);
let user = 'labut', rows = [], refuse = false;
const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x');
    const body = await new Promise(r => { let b = ''; req.on('data', c => { b += c; }); req.on('end', () => r(b)); });
    const send = (o, code) => { res.writeHead(code || 200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return send({ success: true, user: { username: user, fullName: 'Lei Abut', userType: 'Trainee', batchId: 'B250926' } });
    if (u.pathname === '/api/sim-results') {
        if (req.method !== 'POST') return send({ success: true, results: rows.slice(0, 1) });
        if (refuse) return send({ success: false, error: 'down' }, 500);
        rows.unshift(Object.assign({ id: rows.length + 1 }, JSON.parse(body))); return send({ success: true });
    }
    if (u.pathname.startsWith('/api/')) return send({ success: true });
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
(async () => {
    await new Promise(r => server.listen(+process.env.PORT || 0, r));
    const base = `http://localhost:${server.address().port}`;
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const open = async (width, ctx) => {
        ctx = ctx || await browser.newContext({ viewport: { width, height: 850 } });
        if (!SHOTS) await ctx.route(x => x.hostname !== 'localhost', r => r.abort());
        const page = await ctx.newPage(); page.setDefaultTimeout(5000);
        page.on('pageerror', e => fail(`page error at ${page.url().split('#')[1] || 'start'}: ${e.message}`));
        await page.goto(base + URL_, { waitUntil: 'load' }); await page.waitForSelector('#lab .drops');
        return page;
    };
    // 1. every view, tab and matter, at three widths side by side
    if (PART !== 'practice') await Promise.all([1360, 700, 375].map(async w => {
        const p = await open(w);
        const bad = await p.evaluate(async () => {
            const L = window.CMSLab, out = [], hs = ['start', ...Object.keys(window.CMS_FILES).map(k => 'file-' + k)];
            for (const [k, s] of Object.entries(L.SYSTEMS)) { hs.push(...s.nav.map(n => `${k}-${n[0]}`)); for (const m of [...L.state.m, .../^(injury|claim)$/.test(k) ? L.state.pi : []]) for (const t of typeof s.tabs === 'function' ? s.tabs(m) : s.tabs) hs.push(`${k}-m-${m.id}-${t[0]}`); }
            for (const h of hs) { location.hash = h; await new Promise(r => setTimeout(r, 6)); if (document.documentElement.scrollWidth > innerWidth + 1) out.push(h + ' scrolls sideways'); for (const q of ['.rail a', '.rail .grp', '.secs a', '.tabs a', '.tiles div', '.tb .tool']) { const r = [...document.querySelectorAll('#lab .appw ' + q)].filter(e => e.checkVisibility()); r.forEach((e, i) => { const x = e.getBoundingClientRect(), y = r[i + 1] && r[i + 1].getBoundingClientRect(); if (e.scrollWidth > e.clientWidth + 2 && !e.closest('[data-sys=connect] .rail') || y && Math.abs(x.top - y.top) < 2 && y.left < x.right - 1) out.push(`${h}: ${q} "${e.innerText.trim()}" is squeezed or overlapped`); }); } if (/undefined|NaN|\[object/.test(document.getElementById('lab').innerText)) out.push(h + ' shows a broken value'); }
            return out;
        });
        bad.slice(0, 10).forEach(b => fail(`[${w}] ${b}`)); await p.context().close();
    }));
    if (PART === 'pages') { await browser.close(); server.close(); if (failures.length) { console.log(failures.join('\n')); process.exit(1); } return console.log('LSH Devbox, pages: every page draws at three widths.'); }
    // 2. every prototype reaches the bottom of a tall window and uses its full width ("fix the bottom", "full width", Sandy, December 2026)
    { const f = await open(1912); await f.setViewportSize({ width: 1912, height: 1300 });
        const bad = await f.evaluate(async () => { const out = [], L = window.CMSLab; for (const k of [...Object.keys(L.SYSTEMS), ...L.GROUPS.flatMap(g => Object.keys(g.sys)), 'start']) { location.hash = k; await new Promise(r => setTimeout(r, 40)); const e = document.querySelector('.lsh-footer').getBoundingClientRect(), a = document.querySelector('#lab .appw, #lab .start'), r = a.getBoundingClientRect(); if (e.bottom < innerHeight - 1) out.push(k + ' stops ' + Math.round(innerHeight - e.bottom) + ' px above the bottom'); if (r.width < 1880 || Math.abs(r.bottom - e.top) > 2) out.push(k + ' does not fill the window'); } return out; });
        bad.forEach(fail); await f.context().close(); }
    // 3. the practice
    const p = await open(1360);
    const shot = n => SHOTS ? p.screenshot({ path: `${SHOTS}/${n}.png` }) : null;
    await shot('start');
    if (await p.locator('.start .files, .start table, .start footer, .start .pathcard, .start .prog, .start .sim-hero p').count()) fail('the start page should hold only its title and the group buttons');
    // every button is the same size (Sandy, December 2026)
    { const m = await p.evaluate(() => { const r = document.querySelector('#lab .drops').getBoundingClientRect(), x = new Set([...document.querySelectorAll('#lab .drops > .drp')].map(e => Math.round(e.getBoundingClientRect().left))); return { l: r.left, r: document.documentElement.clientWidth - r.right, cols: x.size, want: +getComputedStyle(document.querySelector('#lab .drops')).getPropertyValue('--k') }; }); if (Math.abs(m.l - m.r) > 1 || m.cols !== m.want) fail('the start page is not even left and right, or a row is out of line: ' + JSON.stringify(m)); }
    { const z = await p.evaluate(() => new Set([...document.querySelectorAll('#lab .drops > .drp')].map(e => { const r = e.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); })).size); if (z !== 1) fail('the group buttons are not all the same size'); }
    // everything on the start page is a dropdown button (Sandy, December 2026): each with its count, all closed at first, every prototype once
    const groups = () => p.evaluate(() => [...document.querySelectorAll('#lab details.use')].map(d => ({ k: d.dataset.use, open: d.open, said: parseInt(d.querySelector('.many').textContent, 10), n: d.querySelectorAll('.sys, .gsys').length, seen: [...d.querySelectorAll('.sys, .gsys')].filter(e => e.checkVisibility()).length })));
    { const g = await groups(), all = await p.evaluate(() => [...document.querySelectorAll('#lab details.use .row1[data-k]')].map(e => e.dataset.k)), known = await p.evaluate(() => [...Object.keys(window.CMSLab.SYSTEMS), ...window.CMSLab.GROUPS.flatMap(g => Object.keys(g.sys))]);
        if (g.some(x => x.open || x.seen || x.said !== x.n)) fail('the start page dropdowns are wrong: ' + JSON.stringify(g));
        if (all.length !== new Set(all).size || all.slice().sort().join() !== known.sort().join()) fail('the dropdowns do not hold every prototype once: ' + all); }
    // the whole page fits one screen with no scrolling, on a small laptop, a phone and a big screen, also in a wider lettering (a network that blocks the web fonts);
    // every dropdown opens alone, its list inside the window and clear of its own button, with all of it in view on a laptop
    for (const [w, h, font] of [[1366, 625], [1280, 600], [1366, 768], [1903, 950], [1024, 768], [375, 667], [1366, 650, 'DejaVu Sans'], [1280, 600, 'DejaVu Sans'], [1366, 768, 'DejaVu Sans'], [768, 1024, 'DejaVu Sans'], [1024, 768, 'DejaVu Sans'], [1190, 650, 'DejaVu Sans'], [390, 844, 'DejaVu Sans'], [375, 667, 'Liberation Sans'], [375, 667, 'DejaVu Sans'], [1366, 625, 'Liberation Serif']]) {
        await p.setViewportSize({ width: w, height: h }); await p.evaluate(f => { let e = document.getElementById('t-wide') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 't-wide' })); e.textContent = f ? `#topbar *, .lsh-footer, #lab .start, #lab .start * { font-family: '${f}', Verdana !important; }` : ''; }, font || ''); await p.waitForTimeout(60);
        const l = await p.evaluate(() => ({ theme: !!document.querySelector('link[href*="theme.css"]'), logo: !!document.querySelector('.sim-hero > .lsh-hero-logo'), high: document.documentElement.scrollHeight - innerHeight, wide: document.documentElement.scrollWidth - innerWidth, cut: [...document.querySelectorAll('#lab .drp > summary')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map(e => e.innerText) }));
        // each card sits under a divider, with its own drawing and the real names of its group ("add segregators and graphics", Sandy, December 2026)
        (await p.evaluate(() => { const out = [], kids = [...document.querySelector('#lab .drops').children]; if (!kids[0].matches('.seg') || kids.filter(e => e.matches('.seg')).length < 3) out.push('no dividers'); kids.forEach((e, i) => { if (e.matches('.seg') && !kids[i + 1]?.matches('.drp')) out.push('an empty section: ' + e.textContent); }); for (const d of document.querySelectorAll('#lab .drp')) { const a = d.querySelector('.dico svg')?.getBoundingClientRect(), n = d.querySelector('.peek'), first = d.querySelector('.row1 .like').firstChild.textContent.trim().split(' ')[0]; if (!a?.width) out.push(d.dataset.use + ': no drawing'); if (!n || !n.textContent.startsWith(first)) out.push(d.dataset.use + ': no names'); } return out; })).forEach(x => fail(`start page at ${w}x${h}, ${x}`));
        if (!l.theme || !l.logo || l.high > 0 || l.wide > 0 || l.cut.length) fail(`the start page at ${w}x${h} does not fit one screen: ${JSON.stringify(l)}`);
        for (let i = 0, n = await p.locator('#lab .drp').count(); i < n; i++) { await p.locator('#lab .drp > summary').nth(i).focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(30);
            // (the list is placed right after it opens: give a busy computer up to a second)
            await p.waitForFunction(() => { const d = document.querySelector('#lab .drp[open]'); if (!d) return false; const l = d.lastElementChild.getBoundingClientRect(), b = d.firstElementChild.getBoundingClientRect(); return l.bottom <= b.top || l.top >= b.bottom; }, null, { timeout: 1000 }).catch(() => {});
            const o = await p.evaluate(() => { const d = [...document.querySelectorAll('#lab .drp[open]')], l = d[0]?.lastElementChild, r = l?.getBoundingClientRect(), b = d[0]?.firstElementChild.getBoundingClientRect(); return { n: d.length, name: d[0]?.innerText.slice(0, 30), in: !!r && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, clear: !!r && (r.bottom <= b.top || r.top >= b.bottom), more: l?.scrollHeight > l?.clientHeight + 1, cut: [...(l?.querySelectorAll('.row1') || [])].filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map(e => e.innerText) }; });
            if (o.n !== 1 || !o.in || !o.clear || o.cut.length || (w > 1100 && !font && o.more)) fail(`a dropdown at ${w}x${h} is wrong: ${JSON.stringify(o)}`); }
        await p.keyboard.press('Escape'); if (await p.locator('#lab .drp[open]').count()) fail('Escape does not close a dropdown'); }
    await p.evaluate(() => document.getElementById('t-wide').remove()); await p.setViewportSize({ width: 1360, height: 850 });
    await p.click('#lab [data-use=general] summary'); await shot('start-open'); await p.click('#lab .sim-hero'); if (await p.locator('#lab .drp[open]').count()) fail('a click elsewhere does not close a dropdown');
    await p.click('#lab [data-use=general] summary'); await p.click('#lab .row1[data-k=flow]'); await p.waitForSelector('[data-sys=flow]'); await p.evaluate(() => { location.hash = 'start'; }); await p.waitForSelector('#lab .drops');
    // strong contrast (Sandy, December 2026): every row's text and the buttons, 5 to 1 or better; and calm ("too colored"): white rows, with the system's color only on a thin edge
    { const weak = await p.evaluate(() => { const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), lum = c => { cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const [r, g, b] = [...cv.getImageData(0, 0, 1, 1).data].map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); }, css = (e, q) => getComputedStyle(e, q), out = [], see = (n, a, b) => { const r = ratio(a, b); if (!(r >= 5)) out.push(`${n} ${r.toFixed(1)}`); };
        for (const c of document.querySelectorAll('#lab .sys, #lab .gsys')) { c.closest('details').open = true; const k = c.dataset.k, band = css(c, '::before'); if (band.opacity !== '1' || parseFloat(band.width) !== 4 || css(c).backgroundColor !== 'rgb(255, 255, 255)') out.push(k + ' is not a white card with a thin edge'); if (c.querySelector('.nx').getBoundingClientRect().bottom > c.querySelector('h3').getBoundingClientRect().top + 1) out.push(k + ' does not have its Nexus label above the original name'); for (const e of c.querySelectorAll('h3, h3 small')) see(k + ' name', css(e).color, '#fff'); for (const e of c.querySelectorAll('.nx, .prog')) see(k + ' ' + e.className, css(e).color, '#fff'); } document.querySelector('#lab .drp[open]').open = false;
        for (const e of document.querySelectorAll('#lab .ghead h2')) { const b = css(e.closest('.ghead')).backgroundColor; see('group button', css(e).color, b); if (b !== 'rgb(255, 255, 255)' || !css(e.closest('.ghead')).backgroundImage.includes('201, 168, 90')) out.push('a group button is not a white card in the LSH frame'); } for (const e of document.querySelectorAll('#lab .many')) see(e.className, css(e).color, 'rgb(255, 255, 255)'); if (document.querySelectorAll('#lab .drops .dico svg').length !== document.querySelectorAll('#lab .drops .drp').length) out.push('a group has no line icon of its own (GI in lab.js)'); return out; });
        if (weak.length) fail('weak contrast on the start page: ' + weak.slice(0, 8).join(', ')); }
    await p.setViewportSize({ width: 1360, height: 850 });
    const miss = await p.evaluate(() => { const o = []; for (const m of window.CMS_DATA.SEED) { const f = window.CMS_FILES[m.id] || {}; for (const d of m.docs) if (!f[d[0]]) o.push(`${m.id}: ${d[0]} has no text`); for (const n in f) if (!m.docs.some(d => d[0] === n)) o.push(`${m.id}: ${n} is not listed`); } return o; });
    miss.forEach(fail);
    const brand = await p.innerText('.sim-top .sim-title'); if (!/lsh devbox/i.test(brand)) fail(`the top bar says ${brand}, not LSH Devbox`);
    const colours = await p.evaluate(async () => { const o = {}; for (const k of Object.keys(window.CMSLab.SYSTEMS)) { location.hash = k; await new Promise(r => setTimeout(r, 40)); o[getComputedStyle(document.getElementById('lab-sys')).getPropertyValue('--ac').trim()] = k; } location.hash = 'start'; return Object.keys(o).length; });
    const named = await p.evaluate(async () => { const o = [], bad = /clio|actionstep|leap|filevine|mycase|smokeball|practice ?panther|lawconnect|infotrack|autotime|smart ?advocate|quick ?books|intuit|case ?peer|\b8am\b|lawpay|cloud ?lex|docket ?wise|litify|docrio|law ?matics|\bneos|\bneedles|lawcus|assembly/i, L = window.CMSLab, look = h => { const e = document.getElementById('lab'), bar = e.querySelector('.strip .orig'); if (h !== 'start' && (!bar || bar.innerText !== 'Original: ' + (L.SYSTEMS[h.split('-')[0]] || {}).like)) o.push(h + ': the yellow bar does not name the original system'); e.querySelectorAll('.strip .like, #sysPick').forEach(x => { x.style.display = 'none'; }); const t = [...e.querySelectorAll('.like')].reduce((s, x) => s.replace(x.innerText, ''), e.innerText) + [...e.querySelectorAll('[title],[aria-label],[placeholder]')].map(x => x.title + x.ariaLabel + x.placeholder).join(' ') + document.title + location.hash; if (bad.test(t)) o.push(h + ': ' + t.match(bad)[0]); };
        for (const h of ['start', ...Object.entries(L.SYSTEMS).flatMap(([k, s]) => { const m = L.state.m[0].id; return [...s.nav.map(n => `${k}-${n[0]}`), ...(typeof s.tabs === 'function' ? s.tabs(L.state.m[0]) : s.tabs).map(t => `${k}-m-${m}-${t[0]}`)]; })]) { location.hash = h; await new Promise(r => setTimeout(r, 6)); look(h); }
        for (const s of Object.values(L.SYSTEMS)) if (!/^Nexus /.test(s.n) || !s.about) o.push(s.n + ' needs a Nexus name and a description'); location.hash = 'start'; return o; });
    // (each start card names the system it is modelled on, in its own line, and the yellow bar inside a prototype does too; a vendor name anywhere else fails)
    const like = await p.evaluate(() => [...document.querySelectorAll('#lab .sys')].map(e => (e.querySelector('.like') || {}).innerText).join('|'));
    if (like !== ['Filevine', 'SmartAdvocate', 'CASEpeer', 'CloudLex', 'Litify', 'Neos', 'Needles', 'Clio (New Combined Menu)', 'Clio Manage', 'Actionstep', 'LEAP', 'MyCase', 'Smokeball', 'PracticePanther', 'Lawcus', 'Docketwise', 'Lawmatics', 'QuickBooks Online'].join('|')) fail('the cards name the wrong systems: ' + like);
    const big = await p.evaluate(() => [...document.querySelectorAll('#lab .sys, #lab .gsys')].filter(e => { const f = x => parseFloat(getComputedStyle(x).fontSize), l = e.querySelector('.like'); return !l || !/^Nexus /.test(e.querySelector('.nx b').textContent) || [...e.querySelectorAll('span, p, b')].some(x => f(x) >= f(l)); }).map(e => e.dataset.k).join(', '));
    if (big) fail('the real name is not the biggest text on these cards: ' + big);
    // (Sandy, December 2026: big, bold text on every screen)
    const small = await p.evaluate(async () => { const o = []; for (const [k, s] of Object.entries(window.CMSLab.SYSTEMS)) for (const h of [...s.nav.map(n => `${k}-${n[0]}`), `${k}-m-${window.CMSLab.state.m[0].id}`]) { location.hash = h; await new Promise(r => setTimeout(r, 6)); for (const e of document.querySelectorAll('#lab-sys *')) { const c = getComputedStyle(e); if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && e.checkVisibility() && (parseFloat(c.fontSize) < 12.5 || +c.fontWeight < 600)) o.push(`${h}: ${e.textContent.trim().slice(0, 30)} is ${c.fontSize}, weight ${c.fontWeight}`); } } location.hash = 'start'; return o; });
    small.slice(0, 8).forEach(x => fail('text is too small or too thin, ' + x));
    named.slice(0, 5).forEach(n => fail('a vendor name shows, ' + n));
    if (colours !== 18) fail(`the eighteen replicas share colours (${colours} different), so they no longer look like different systems`);
    const receipt = await p.evaluate(() => 's' + Object.values(window.CMSLab.state.m.find(m => m.id === 'ferreira').f).findIndex(g => g.some(r => r[0] === 'Receipt number')));
    const go = async h => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(60); };
    const act = (a, x = '') => p.click(`#lab [data-a=${a}]${x}`);
    const form = async (f, o) => { for (const k in o) await p.fill(`#lab form[data-f=${f}] [name=${k}]`, o[k]); await p.click(`#lab form[data-f=${f}] button:not([type=button])`); await p.waitForTimeout(40); };
    const field = async (label, v) => { await p.getByLabel(label, { exact: true }).fill(v); await p.keyboard.press('Tab'); await p.waitForTimeout(30); };
    const tasks = k => p.evaluate(k => (window.CMSLab.state.did[k] || []).length, k);
    const expect = async (k, n, why) => { const g = await tasks(k); if (g !== n) fail(`${k}: ${g} tasks done, expected ${n} (${why})`); };
    // the wrong matter, or the wrong value, counts for nothing
    await go('core-m-okafor-notes'); await form('note', { s: 'x', x: '<img src=x onerror="window.bad=1">' }); await expect('core', 0, 'a note on another matter');
    await go('flow-m-ferreira-' + receipt); await field('Receipt number', 'IOE0000000000'); await expect('flow', 0, 'the wrong receipt number');
    if (await p.evaluate(() => window.bad)) fail('typed markup ran');
    await go('core-m-castellanos'); await act('timer', ' >> nth=0'); await act('timer', ' >> nth=0'); await form('timer', { x: 't' });
    await go('core-m-castellanos-notes'); await form('note', { s: 'a', x: 'b' });
    // Nexus Core's combined menu: the published order, sections that open and close, and a menu that collapses
    await go('core'); const menu = () => p.$$eval('#lab .rail a, #lab .rail .grp', l => l.map(e => e.innerText.trim()).join('|'));
    if (await menu() !== 'Today|Calendar|Inbox|Automations|Matters|Contacts|Documents|Grow|Work|Manage|All tasks|Activities|Invoices|Payments|Accounts|Accounting|Reports') fail('the Nexus Core menu is out of order: ' + await menu());
    await act('fold', '[data-k=Grow]'); if (!/Grow\|Leads\|Pipeline\|Agenda\|Opportunities\|Forms\|Agreements\|Marketing\|Reports\|Reputation\|Work\|Manage/.test(await menu())) fail('Grow did not open: ' + await menu());
    await act('fold', '[data-k=Grow]'); if (/Leads/.test(await menu())) fail('Grow did not close');
    await act('slim'); if (await p.locator('#lab .rail').evaluate(e => e.offsetWidth) > 60) fail('the Nexus Core menu did not collapse'); await act('slim');
    await go('core-o.docket'); if (!/Work\|Editor\|Docket/.test(await menu())) fail('the section holding the open page is closed');
    await go('core'); if (!/, Lei/.test(await p.innerText('#lab .hey'))) fail('Today does not greet the trainee');
    await go('core-board'); await p.selectOption('#st-embertide', '1'); await go('core-m-halvorsen-bills'); await act('bill');
    // a score that can't be saved is not called saved
    refuse = true; await go('core-m-okafor'); await act('sync'); await p.waitForTimeout(500);
    if (!/could not be saved/.test(await p.innerText('#lab-toast'))) fail('a refused score was not reported to the trainee');
    refuse = false; await p.click('#lab .drill summary'); await shot('practice'); await act('send'); await p.waitForTimeout(500);
    if (!/saved to your account/i.test(await p.innerText('#lab-toast'))) fail('Send my score did not confirm the score');
    await go('flow-m-ferreira'); await p.click('.ribbon li:nth-child(4) button'); await p.click('form[data-f=step] button.go');
    await go('flow-m-ferreira-contacts'); await form('party', { r: 'Interpreter', n: 'Lia Sousa' });
    await go('flow-m-ferreira-docs'); await act('open', '[data-n="Practice receipt notice.pdf"]'); await shot('document'); await act('shut');
    await go('flow-m-ferreira-' + receipt); await field('Receipt number', 'IOE0999777310');
    await go('flow-m-ferreira-notes'); await form('note', { s: 'a', x: 'b' }); await go('flow-m-ferreira-time'); await form('time', { x: 'a', h: '0.4' });
    await go('desk-m-delgado'); await shot('desk'); await field('Payoff statement', '$187,412.66'); await form('party', { r: 'Buyers’ agent', n: 'Zed Q' }); await form('note', { s: 'Chandelier', x: 'b' });
    await go('desk-m-delgado-forms'); await act('form', '[data-n="Grant Deed"]'); await act('saveForm'); await go('desk-m-delgado-time'); await form('time', { x: 'a', h: '0.3' });
    await go('stream-m-prescott'); await form('feed', { x: 'Called salon #records' }); await form('feed', { x: '@Marcus request radiation records' }); await p.selectOption('#st-prescott', '4'); await p.waitForTimeout(40); await shot('stream');
    await go('stream-m-prescott-cal'); await act('chain'); await p.fill('#ch-d', '2026-11-09'); await p.click('form[data-f=chain] button.go');
    await go('stream-m-prescott-s1'); await field('Pharmacy history', 'Coastal Drug, 2016 to 2022');
    await go('connect-m-castellanos-docs'); await p.click('tr:has-text("Petition FL-100") [data-a=share]'); await go('connect-m-castellanos-msgs'); await form('msg', { x: 'Atty. Whitmore will send it' });
    await act('portal'); await act('shut'); await p.selectOption('#st-castellanos', '3'); await go('connect-m-castellanos-bills'); await form('time', { x: 'a', h: '0.2' }); await act('bill');
    await go('capture-m-abernathy-forms'); await act('form', '[data-n="Pour-Over Will"] >> nth=0'); await act('saveForm'); await go('capture-m-abernathy-notes'); await form('note', { s: 'a', x: 'b' });
    await go('capture-m-abernathy-tasks'); await p.check('.tasks input >> nth=0'); await go('capture-m-abernathy'); await p.selectOption('#st-abernathy', '3'); await go('capture-activity'); await act('autoAll');
    await p.evaluate(() => { const s = window.CMSLab.state; const m = s.m.find(m => m.id === 'halvorsen'); m.time.forEach(t => { t.b = false; }); });
    await go('dash-m-halvorsen'); await form('tag', { t: 'Answer due' }); await go('dash-m-halvorsen-tasks'); await act('flow'); await p.selectOption('#wf', '2'); await p.click('form[data-f=flow] button.go');
    await act('billTask', ' >> nth=0'); await p.click('form[data-f=billtask] button.go'); await go('dash-m-halvorsen-notes'); await form('note', { s: 'a', x: 'b' }); await go('dash-m-halvorsen-bills'); await act('bill');
    // the working pages and buttons the case management prototypes share, in a page of its own
    { const q = await open(1360); await require('./devbox-pages.cjs')(q, fail, n => SHOTS ? q.screenshot({ path: SHOTS + '/' + n + '.png' }) : null); await q.context().close(); }
    const dlg = async o => { for (const [k, v] of Object.entries(o)) { const e = p.locator(`#lab-dlg [name=${k}]`); if (await e.evaluate(x => x.tagName) === 'SELECT') await e.selectOption(v); else await e.fill(v); } await p.click('#lab-dlg footer button.go'); await p.waitForTimeout(40); };
    const toastText = () => p.innerText('#lab-toast');
    // Nexus Claim: the grids and pop-ups, and both demo walk-throughs from the task to the fax
    await require('./devbox-claim.cjs')({ p, go, act, dlg, expect, fail, shot });
    // Nexus Books: the ledger always balances, trust money is guarded, and the five tasks
    await go('books-bank'); await p.selectOption('#lab [data-id=f1][data-k=cat]', 'court'); await act('bkpost', '[data-id=f1]'); await expect('books', 0, 'a charge posted to no client');
    await act('bktb', '[data-k=Posted]'); await act('bkundo'); await act('bktb', '[data-k=Pending]'); await p.selectOption('#lab [data-id=f1][data-k=m]', 'halvorsen'); await act('bkpost', '[data-id=f1]'); await act('bkpost', '[data-id=f2]'); await act('bkex', '[data-id=f4]');
    await go('books-inv'); await p.click('#lab .bh [data-a=bknew][data-k=invoice]'); await p.selectOption('#bk-m', 'castellanos'); await act('bkut', ' >> nth=0'); if (await p.innerText('#bk-tot') !== '$60.00') fail('the invoice total is ' + await p.innerText('#bk-tot')); await shot('books-invoice'); await p.click('#lab-dlg footer button.go >> nth=-1'); await p.waitForTimeout(60);
    await go('books-trustl'); const check = async o => { await act('bknew', '[data-k=check][data-tr]'); await dlg(o); };
    await check({ who: 'Practice Firm', m: 'okafor', amt: '60' }); if (!/Never spend one client/.test(await toastText())) fail('one client’s trust money paid for another'); await act('shut', ' >> nth=0');
    await check({ who: 'Practice Firm', m: 'castellanos', amt: '60' });
    await go('books-inv'); await p.click('#lab .rowm summary >> nth=0'); await p.click('#lab .rowm[open] [data-k=payment]'); await p.click('#lab-dlg footer button.go'); await p.waitForTimeout(40);
    await go('books-recon'); await p.fill('#rc-b', '5925'); await p.fill('#rc-d', '2026-11-30'); await p.click('form[data-f=bkrs] button.go'); await act('bkfin'); if (!/must be \$0\.00/.test(await toastText())) fail('an unbalanced reconciliation finished');
    for (const i of [0, 1]) await p.check(`#lab [data-c=bkr] >> nth=${i}`); await act('bkfin');
    const led = await p.evaluate(() => { const b = window.CMSLab.state.bk, s = a => b.tx.flatMap(t => t.p).filter(p => !a || p[0] === a).reduce((x, p) => x + Math.round(p[1] * 100), 0); return { all: s(), trust: s('trust'), owed: s('ctl'), ar: s('ar') }; });
    if (led.all || led.trust !== 183000 || led.trust + led.owed || led.ar !== 560250) fail('the ledger does not balance: ' + JSON.stringify(led));
    await go('books-reports-bs'); await shot('books'); const bs = (await p.innerText('#lab .rep')).match(/Total for Assets\s+(\S+)[\s\S]*Liabilities and Equity\s+(\S+)/); if (!bs || bs[1] !== bs[2]) fail('the balance sheet does not balance: ' + (bs || []).slice(1));
    const px = async o => { for (const [k, v] of Object.entries(o)) { const e = p.locator('#px-' + k); if (await e.evaluate(x => x.tagName) === 'SELECT') await e.selectOption(v); else await e.fill(v); } await p.click('#lab-dlg footer button.go'); await p.waitForTimeout(40); };
    const pick = async (menu, n) => { await p.click(`#lab ${menu} summary`); await p.click(`#lab ${menu} button:text-is("${n}")`); await p.waitForTimeout(30); };
    // Nexus Injury: its first five tasks (a wrong amount counts for nothing), then the settlement sums and the client trust, to the cent
    const inj = t => p.innerText('#lab ' + (t || 'main')), nv = 'injury-m-navarro-';
    await go(nv + 'med'); await p.click('#lab .fb [data-a=inrec]'); await dlg({ prov: 'Orange Grove Pain & Spine', bill: '3785' }); await expect('injury', 0, 'the wrong bill');
    await p.click('#lab .pv:has-text("Orange Grove") > header .dd summary'); await p.click('#lab .pv:has-text("Orange Grove") > header .dd [data-a=inrec]'); await dlg({ bill: '3875' }); await expect('injury', 1, 'the corrected bill');
    if (!/\$19,295\.00/.test(await inj('.tl'))) fail('the original bills do not match the demand letter'); await shot('injury-med');
    await go(nv + 'costs'); await p.click('#lab .hd [data-a=inrec]'); await dlg({ payee: 'Arlington Regional Medical Center', amt: '68.50' });
    await go(nv + 'hi'); await p.click('#lab .it .dd summary'); await p.click('#lab .it .dd [data-a=inrec]'); await dlg({ fin: '1260' }); await expect('injury', 2, 'the lien before its reduction');
    await p.click('#lab .it .dd summary'); await p.click('#lab .it .dd [data-a=inrec]'); await dlg({ fin: '840' });
    await go(nv + 'sett'); await act('inoff'); await dlg({ amt: '32500', d: '2026-12-07' }); await shot('injury-settlement');
    if (!/\$11,615\.17/.test(await inj('.tl'))) fail('the net to client is wrong: ' + (await inj('.tl')).replace(/\s+/g, ' '));
    await act('instat'); await dlg({ i: '5' }); await expect('injury', 5, 'the Navarro tasks');
    await act('inst', '[data-k=trust]'); await act('indep'); if (!/Accept an offer first/.test(await toastText())) fail('a check was deposited before any offer was accepted');
    await act('inst', '[data-k=neg]'); await p.click('#lab .of .dd summary'); await act('inacc'); await p.click('#lab-dlg footer button.go'); if (!await p.evaluate(() => document.getElementById('lab-dlg').open)) fail('an offer was accepted without the client’s approval');
    await dlg({ cd: '2026-12-08', at: 'Gabriel Santoro' }); await act('inst', '[data-k=trust]'); await act('indep'); await dlg({}); await act('inpush');
    const trust = await inj(); if (!/TRUST BALANCE\s+\$0\.00/i.test(trust) || !/\$11,615\.17/.test(trust)) fail('the staged payments do not empty the trust: ' + trust.slice(0, 400)); await act('inst', '[data-k=work]'); await shot('injury-worksheet');
    for (const k of ['week', 'day', 'agenda', 'month']) { await go('injury-cal'); await act('incal', `[data-k=${k}]`); } await shot('injury-cal'); await go('injury-settm'); await act('insm', '[data-k=chk]'); if (!/Navarro/.test(await inj())) fail('Settlement does not list the check that came in');
    // the parts that follow the vendor's pictures: Home lists the providers, tasks are ticked in bulk, files move between folders, each list filters by column
    await go('injury-m-navarro'); if (await p.locator('#lab .hm .pv').count() < 5) fail('the case Home page does not list the treating providers');
    await go('injury-tasks'); const openN = () => p.evaluate(() => [...window.CMSLab.state.m, ...window.CMSLab.state.pi].flatMap(m => m.tasks).filter(t => !t.done).length), n1 = await openN(); await p.click('#lab [data-tsel] >> nth=0'); await p.click('#lab [data-tsel] >> nth=1'); await act('intbulk'); if (await openN() !== n1 - 2) fail('ticking two tasks did not complete two'); await p.click('#lab-toast button'); if (await openN() !== n1) fail('completing tasks in bulk cannot be undone');
    await act('infun'); await p.fill('#lab [data-ff="2"]', 'navarro'); if (!await p.evaluate(() => { const l = [...document.querySelectorAll('#lab .it tbody tr')].filter(r => !r.hidden); return l.length && l.every(r => /Navarro/.test(r.innerText)); })) fail('the column filter does not filter');
    await p.selectOption('#tf-io', 'Outgoing'); await p.click('#lab .flt button'); if (await p.evaluate(() => [...document.querySelectorAll('#lab .it tbody tr')].some(r => /Lei Abut/.test(r.innerText)))) fail('Outgoing lists the trainee’s own tasks'); await p.selectOption('#tf-io', ''); await p.click('#lab .flt button');
    await go(nv + 'docs'); await p.click('#lab [data-tsel] >> nth=0'); await act('inmv'); await dlg({ f: 'Costs' }); if (await p.evaluate(() => window.CMSLab.state.m.find(m => m.id === 'navarro').docs[0][1]) !== 'Costs') fail('a file did not move to its new folder');
    await go('injury-cal'); await p.click('#ety-all'); if (await p.locator('#lab .ic1 a').count()) fail('select all does not clear the calendar'); await p.click('#ety-all');
    // every other button on every page of it does something
    await go('injury-m-castellanos'); const idle = await p.evaluate(async () => { const o = [], w = () => new Promise(r => setTimeout(r, 5)), d = document.getElementById('lab-dlg'), t = document.getElementById('lab-toast'), L = window.CMSLab, y = L.SYSTEMS.injury, seen = new Set();
        const keep = JSON.stringify(L.state.did);
        for (const h of [...y.nav.map(n => 'injury-' + n[0]), ...['navarro', 'castellanos'].flatMap(m => y.tabs().map(n => `injury-m-${m}-${n[0]}`))]) { location.hash = h; await w();
            for (const x of [...document.querySelectorAll('#lab .appw [data-a]')].map(e => ({ ...e.dataset }))) { const id = x.a + '|' + (x.k || x.p || '') + '|' + (x.s || ''); if (seen.has(id) || /^(print|open|inday|injump)$/.test(x.a)) continue; seen.add(id); if (location.hash !== '#' + h) { location.hash = h; await w(); }
                const e = [...document.querySelectorAll('#lab .appw [data-a]')].find(e => Object.keys(x).every(k => e.dataset[k] === x[k])); if (!e) continue; const was = document.getElementById('lab-app').innerHTML + JSON.stringify(L.state); t.innerHTML = ''; const on = e.getAttribute('aria-pressed') === 'true'; e.click(); await w();
                if (d.open && d.querySelector('form')) { for (const i of d.querySelectorAll('input,textarea')) if (i.type === 'checkbox') i.checked = true; else if (!i.value) i.value = { date: '2026-12-20', number: '10', email: 'a@example.com' }[i.type] || 'Practice entry'; d.querySelector('footer .go').click(); await w(); if (d.open) o.push(h + ' ' + id + ' would not save'); }
                else if (!d.open && !on && !t.innerText && document.getElementById('lab-app').innerHTML + JSON.stringify(L.state) === was && x.k !== 'now') o.push(h + ' ' + id + ' does nothing');
                if (d.open) d.close(); if (/undefined|\bNaN\b|\[object/.test(document.getElementById('lab-app').innerText + t.innerText)) o.push(h + ' ' + id + ' shows undefined'); } }
        return o; });
    idle.slice(0, 10).forEach(fail);
    // its other half, from the replica combined into it: a wrong provider, a wrong bill and a note directed to nobody count for nothing
    const pr = 'injury-m-prescott-', pmenu = async (n, t) => { await p.click(`#lab .pv:has-text("${n}") > header .dd summary`); await p.click(`#lab .pv:has-text("${n}") > header .dd button:text-is("${t}")`); await p.waitForTimeout(30); };
    await go(pr + 'med'); await act('inwh', '[data-k=Current]'); await pmenu('Golden Triangle', 'Records received'); await expect('injury', 5, 'the wrong provider'); await pmenu('Gulf Coast', 'Records received'); await expect('injury', 6, 'the records received');
    await pmenu('Golden Triangle', 'Update billing'); await dlg({ bill: '48912' }); await expect('injury', 6, 'the wrong hospital bill'); await pmenu('Golden Triangle', 'Update billing'); await dlg({ bill: '48912.40', adj: '912.40', ip: '8000' });
    if (!/still owed\s*\$40,000\.00/i.test(await p.innerText('#lab .pv:has-text("Golden Triangle")'))) fail('the amount still owed is wrong');
    await go(pr + 'emp'); await p.click('#lab .hd [data-a=inrec]'); await dlg({ who: 'Neches Valley ISD', from: '2023-10-20', to: '2023-12-29' });
    await go(pr + 'notes'); await p.click('#lab .hd [data-a=innote]'); await dlg({ s: 'Pharmacy', x: 'Pharmacy shows a kit bought June 25, 2022' }); await expect('injury', 8, 'a note directed to nobody');
    await p.click('#lab .hd [data-a=innote]'); await dlg({ to: 'Renata Calder', s: 'Pharmacy', x: 'Pharmacy shows a kit bought June 25, 2022' }); await p.click('#lab .cst .dd summary'); await p.click('#lab .cst [data-a=inalert]'); await dlg({ alert: 'Client still has the relaxer box and must keep it' }); await expect('injury', 10, 'all ten tasks');
    if (!/relaxer box/.test(await p.innerText('#lab .ch .red'))) fail('the Critical Case Note does not show on the case');
    await p.evaluate(() => { Object.assign(window.CMSLab.state.m.find(m => m.id === 'prescott').ij, { cost: [], fee: '33 1/3%' }); }); await go(pr + 'sett'); await act('inst', '[data-k=work]'); await act('inexpt'); await dlg({ exp: '90000' }); if (!/Net to client\s*\$20,000\.00/i.test(await inj()) || !/forecast only/.test(await inj())) fail('the forecast of the net to client is wrong: ' + (await inj()).replace(/\s+/g, ' '));
    await go('injury-costs'); await act('pxa', '[data-p=inbulk]'); await px({ n: 'Copy service', amt: '12.50' }); if (!/Tick at least one case/.test(await toastText())) fail('bulk costs were added to no case'); await p.check('#px-k_navarro'); await p.click('#lab-dlg footer button.go'); if (!/Copy service/.test(await inj())) fail('the bulk cost is not on the board');
    await go('injury-feereq'); await act('pxa', '[data-p=infeeok]'); await px({ at: 'Gabriel Santoro' }); await go('injury-m-okonjo-sett'); await act('inst', '[data-k=work]'); if (!/Attorney fee, 40%/.test(await inj())) fail('an approved fee change does not reach the worksheet'); await act('inst', '[data-k=neg]');
    await go('injury-m-nakada-sett'); await act('inst', '[data-k=trust]'); if (!/TRUST BALANCE\s+\$0\.00/i.test(await inj())) fail('the closed case’s trust account is not empty'); await act('inst', '[data-k=neg]');
    // addresses of the replica combined into it still open the right page
    for (const [a, b] of [['settle', 'injury'], ['settle-m-navarro-hins', 'injury-m-navarro-hi'], ['settle-m-navarro-settle', 'injury-m-navarro-sett'], ['settle-mlit', 'injury-litm'], ['settle-ctrust', 'injury-ctrust']]) { await go(a); await p.waitForTimeout(60); const h = await p.evaluate(() => location.hash.slice(1)); if (h !== b) fail(`#${a} opened #${h}, not #${b}`); }
    // the made-up injury cases belong to the injury-only systems
    await go('core-m-okonjo'); if (/Okonjo/.test(await p.innerText('#lab main'))) fail('an injury-only case shows in Nexus Core');
    await go('flow-list'); if (!/primary participant/i.test(await p.innerText('#lab main thead'))) fail('the Nexus Flow matter list lost its columns'); await go('flow-time'); if (!/billable hrs/i.test(await p.innerText('#lab main thead'))) fail('the Nexus Flow timesheet lost its columns');
    // Nexus Manage: the phone log, the trust request, and a bill from new to pending approval
    await go('manage-m-brennan-msgs'); await act('pxa', '[data-p=mgphone] >> nth=-1'); await px({ f: 'Denise Farrell', to: 'Eleanor Hollister', s: 'Asks who gets what', x: 'Took a message' });
    await go('manage-m-halvorsen'); await shot('manage'); await act('pxa', '[data-p=mgcfl]'); if (!/Checked 12\/08\/2026/.test(await p.innerText('#lab main'))) fail('the conflict check left no result on the matter');
    await act('pxa', '[data-p=mgtrq] >> nth=-1'); await px({ amt: '1500' }); await expect('manage', 1, 'the wrong deposit'); await act('pxa', '[data-p=mgtrq] >> nth=-1'); await px({ amt: '15000' });
    await go('manage-m-halvorsen-time'); await act('pxa', '[data-p=mgtime] >> nth=-1'); await px({ h: '0.3', x: 'Prepared the trust request' }); if (await p.evaluate(() => window.CMSLab.state.m.find(m => m.id === 'halvorsen').time.at(-1).r) !== 165) fail('the time entry did not take the matter’s rate');
    await go('manage-bills'); await act('mgbt', '[data-k=new]'); await act('bill', '[data-m=halvorsen]'); await act('mgbt', '[data-k=Draft]'); await p.click('#lab tr:has-text("Halvorsen") [data-a=sendBill] >> nth=-1'); await act('mgbt', '[data-k="Pending approval"]'); if (!/Halvorsen/.test(await p.innerText('#lab main'))) fail('the bill is not pending approval');
    // Nexus Docket: the status line, the sixty-day date, and an intake with a conflict that can't be accepted
    await go('docket'); await shot('docket'); await go('docket-m-prescott'); await act('pxa', '[data-p=nxst]'); await px({ st: 'Litigation' }); if (!/Litigation/.test(await p.innerText('#lab .flg .now'))) fail('the status timeline did not move'); await shot('docket-matter');
    await go('docket-m-prescott-ev'); await act('pxa', '[data-p=nxev]'); await px({ t: 'Plaintiff fact sheet due', d: '2027-01-09' }); await expect('docket', 1, 'a date one day off'); await act('pxa', '[data-p=nxev]'); await px({ t: 'Plaintiff fact sheet due', d: '2027-01-08' });
    await go('docket-m-prescott-det'); await act('nxds', '[data-k=med]'); await act('pxa', '[data-p=nxadd] >> nth=0'); await px({ n: 'Golden Triangle Regional Hospital', d: '2023-10-24' });
    await go('docket-msgr-prescott'); await form('nxmsg', { x: 'Please keep the box. It is evidence.' });
    await go('docket-intake'); await p.click('#lab tr:has-text("Owen Pratt") [data-p=nxmig]'); if (!/possible conflict/.test(await p.innerText('#lab-dlg'))) fail('an intake against a client of the firm could be accepted'); await act('shut'); await p.click('#lab tr:has-text("Corinne Vega") [data-p=nxmig]'); await p.click('#lab-dlg footer button.go'); await p.waitForTimeout(60); if (!/Vega v\. Parrish/.test(await p.innerText('#lab .mx h1'))) fail('the migrated intake did not open as a matter');
    // Nexus Petition: a receipt number is checked, the packet needs every form in the plan, and one answer reaches every form
    const pa = (k, x = '') => p.click(`#lab [data-p=${k}]${x}`), refused = async why => { if (!await p.evaluate(() => document.getElementById('lab-dlg').open)) fail(why); };
    await go('petition-m-okafor-track'); await pa('dqrec', '.add'); await px({ no: 'IOE09991234', x: 'I-130 receipt' }); await refused('a receipt number that is too short was saved'); await px({ no: 'IOE0999123457' }); await expect('petition', 0, 'a receipt one digit off');
    await pa('dqrec', ':has-text("Edit")'); await px({ no: 'IOE-09-991-23456' }); await expect('petition', 1, 'the corrected receipt'); await pa('dqprio'); await px({ who: 'Samuel Okafor', d: '2026-09-14', cat: 'F4' }); await expect('petition', 1, 'a category the attorney has not set'); await pa('dqprio'); await px({ cat: 'To be confirmed by the attorney' }); await shot('petition-tracking');
    await go('petition-m-ferreira'); await shot('petition'); await go('petition-m-ferreira-sf'); await pa('dqnew', '.go'); for (const f of ['I-130', 'I-485']) await p.selectOption('#lab [data-dq=form]', f); await pa('dqnext'); await expect('petition', 2, 'a packet without the affidavit of support');
    await pa('dqstep', '[data-k="1"]'); await p.selectOption('#lab [data-dq=form]', 'I-864'); await shot('petition-assemble'); await pa('dqnext'); await form('dqinv', { to: 'daniel.whitfield@example.com' }); await pa('dqsec', '[data-k="Family and Marriage"]'); await form('dqans', { mdate: '2026-04-11', mplace: 'Franklin County, Ohio' });
    if (await p.evaluate(() => window.CMSLab.state.m.find(m => m.id === 'ferreira').dq.sf.length) !== 1) fail('editing a packet made a second one');
    await pa('dqstep', '[data-k="4"]'); if (!/04\/11\/2026/.test(await p.innerText('#lab .sheet')) || !/Whitfield/.test(await p.innerText('#lab .sheet'))) fail('the review sheet does not show the answers'); await pa('dqpg', '[data-k="99"]'); if (!/Form I-864/.test(await p.innerText('#lab .sheet')) || !/still blank/.test(await p.innerText('#lab .wrn'))) fail('the third form does not open with its blanks counted'); await shot('petition-review');
    // Nexus Plan: the activity column, a records workflow, a billing rule that refuses a word, and a stage marked complete, then undone and done again
    await go('plan-m-embertide-plan'); const at = () => p.evaluate(() => { const m = window.CMSLab.state.m.find(m => m.id === 'embertide'); return m.stage + '/' + m.tasks.length; }), was = await at(); await pa('lfadv'); if (await at() === was) fail('Mark Stage Complete did nothing'); await p.click('#lab-toast button'); if (await at() !== was) fail('Undo did not put the stage and its tasks back');
    await go('plan-m-prescott'); await p.selectOption('#lab .rcl select', 'Tanya Prescott'); await form('lfact', { x: 'Please keep the relaxer box. It is evidence.' }); await pa('lfreq', ' >> nth=0'); await px({ ty: 'Medical records', p: 'Southeast Texas Cancer Center' }); await expect('plan', 1, 'the wrong records'); await pa('lfreq', ' >> nth=0'); await px({ ty: 'Radiation records', p: 'Southeast Texas Cancer Center' });
    await go('plan-m-navarro-roles'); await pa('lfrole'); await px({ p: 'Arlington Regional Medical Center', r: 'Medical Provider' }); await pa('lftime'); await px({ x: 'Research on the Bluegate offer letter', h: '0.3' }); await refused('the billing rule let a refused word through'); await px({ x: 'Review the Bluegate offer letter' }); await expect('plan', 4, 'everything but the stage');
    await go('plan-m-navarro-plan'); await shot('plan'); await pa('lfvs', '[title=Demanded]'); await pa('lfcur'); await pa('lfadv'); await go('plan-dash'); await shot('plan-dash');
    // Nexus Intake: a lead with a conflict is never qualified or hired, the consultation is the one the form asks for, and a lead is hired only once the agreement is signed
    await go('intake-lead-lw2'); await shot('intake'); await act('pxa', '[data-p=lwq]'); await px({ area: 'family', q: 'Qualified' });
    if (!/Possible conflict/.test(await toastText())) fail('a lead with a conflict could be qualified'); await act('shut', ' >> nth=0'); await expect('intake', 0, 'a lead with a conflict');
    await go('intake-lead-lw1'); await act('pxa', '[data-p=lwq]'); await px({ area: 'business', q: 'Qualified' }); await expect('intake', 0, 'the wrong practice area');
    await act('pxa', '[data-p=lwq]'); await px({ area: 'family', q: 'Qualified' });
    await act('pxa', '[data-p=lwappt][data-i]'); await px({ ty: 'Initial consultation', d: '2026-12-10', t: '10:00', who: 'Elena Whitmore' }); await expect('intake', 1, 'a consultation at the wrong time');
    await act('pxa', '[data-p=lwappt][data-i]'); await px({ ty: 'Initial consultation', d: '2026-12-10', t: '16:00', who: 'Elena Whitmore' });
    await p.click('#lab .qa summary'); await act('pxa', '[data-p=lwenr][data-i]'); await px({ a: 'w3' }); await expect('intake', 2, 'the wrong automation'); await p.click('#lab .qa summary'); await act('pxa', '[data-p=lwenr][data-i]'); await px({ a: 'w2' });
    if (!/Family law intake questionnaire\s*Sent/.test(await p.innerText('#lab main'))) fail('the automation did not send the intake questionnaire');
    await go('intake-lead-lw1-notes'); await form('lwlog', { s: 'Hearing', x: 'Hearing on 12/22/2026' }); await expect('intake', 3, 'the wrong hearing date'); await form('lwlog', { s: 'Hearing', x: 'Hearing notice: Dept. 5, 12/21/2026, 8:30 a.m.' }); await shot('intake-lead');
    await go('intake-lead-lw4'); await act('pxa', '[data-p=lwhire]'); if (!/not signed/.test(await p.innerText('#lab-dlg'))) fail('a lead with an unsigned agreement could be hired'); await act('shut', ' >> nth=0');
    await go('intake-lead-lw2'); await act('pxa', '[data-p=lwhire]'); if (!/possible conflict/.test(await p.innerText('#lab-dlg'))) fail('a lead with a conflict could be hired'); await act('shut', ' >> nth=0'); await expect('intake', 4, 'a hire that was refused');
    await go('intake-lead-lw3'); await act('pxa', '[data-p=lwhire]'); await px({ area: 'estate' }); await p.waitForTimeout(60);
    if (!/^#intake-m-n/.test(await p.evaluate(() => location.hash)) || !/Kim Family Trust/.test(await p.innerText('#lab .lh h1'))) fail('the hired lead did not open as a matter'); await go('intake-list'); await shot('intake-pipeline');
    await p.waitForTimeout(700);
    for (const k of await p.evaluate(() => Object.keys(window.CMSLab.SYSTEMS).filter(k => !['advance', 'classic', 'board'].includes(k)))) await expect(k, k === 'injury' ? 10 : 5, 'every task done as asked');
    const got = rows.map(r => `${r.scenario} ${r.score}`).sort();
    if (got.length !== 15 || !rows.every(r => r.simulator === 'LSH Devbox' && r.score === 100 && r.who && r.who.name === 'Lei Abut')) fail(`expected fifteen scores of 100 for the signed-in trainee, got ${JSON.stringify(got)}`);
    await go('file-delgado'); await shot('casefile');
    // Nexus Intake fits a 1366×768 laptop window: the page never scrolls, only the replica's own panes do
    { const q = await open(1366); await q.setViewportSize({ width: 1366, height: 768 }); await q.waitForTimeout(100);
        const tall = await q.evaluate(async () => { const L = window.CMSLab, o = [], hs = ['intake-lead-lw1', 'intake-lead-lw3', 'intake-auto-w2'];
            for (const k of ['intake']) { const s = L.SYSTEMS[k]; hs.push(...s.nav.map(n => `${k}-${n[0]}`)); for (const id of ['castellanos', 'prescott']) hs.push(...s.tabs.map(t => `${k}-m-${id}-${t[0]}`)); }
            for (const h of hs) { location.hash = h; await new Promise(r => setTimeout(r, 30)); const d = document.documentElement.scrollHeight - innerHeight; if (d > 1) o.push(`${h} scrolls the window by ${d}px`); } return o; });
        tall.slice(0, 8).forEach(t => fail('at 1366×768, ' + t)); await q.context().close(); }
    // 3. the next trainee on the same computer starts clean; the first one's work is still theirs
    user = 'msantos'; await p.evaluate(() => sessionStorage.clear()); await p.goto(base + URL_); await p.waitForSelector('#lab .drops');
    if (await p.evaluate(() => Object.keys(window.CMSLab.state.did).length)) fail('a second trainee inherited the first one’s practice');
    // practice saved under a prototype's first key still counts
    await p.evaluate(() => { const k = Object.keys(localStorage).find(k => /^lsh-cms-lab-1:labut/.test(k)), x = JSON.parse(localStorage[k]); x.did.clio = x.did.core; delete x.did.core; x.m = x.m.filter(m => m.id !== 'navarro'); x.m.find(m => m.id === 'okafor').desc = 'my own words'; localStorage[k] = JSON.stringify(x); });
    user = 'labut'; await p.evaluate(() => sessionStorage.clear()); await p.goto(base + URL_); await p.waitForSelector('#lab .drops');
    if (!await p.evaluate(() => { const m = window.CMSLab.state.m; return m.some(x => x.id === 'navarro') && m.length >= 11 && m.find(x => x.id === 'okafor').desc === 'my own words'; })) fail('work saved before a case file was added did not get the new file, or lost its own changes');
    await expect('core', 5, 'the first trainee comes back');
    if (!await p.evaluate(() => { const m = window.CMSLab.state.m; return m.some(x => x.id === 'navarro') && m.find(x => x.id === 'okafor').desc === 'my own words'; })) fail('work saved before a case file was added did not get the new file, or lost its own changes');
    if (SHOTS) { await p.setViewportSize({ width: 390, height: 844 }); await go('connect-m-castellanos-docs'); await shot('phone'); await p.setViewportSize({ width: 1366, height: 768 }); await p.goto(base + '/programs.html'); await p.waitForTimeout(1200); await shot('index'); }
    await browser.close(); server.close();
    if (failures.length) { console.log(`${failures.length} failure(s):`); failures.forEach((f, i) => console.log(`${i + 1}. ${f}`)); process.exit(1); }
    console.log('LSH Devbox test passed: every page draws, every document opens, 80 practice tasks count only as asked, fifteen scores saved to the account, and two trainees on one computer stay apart.');
})().catch(e => { console.log(failures.join('\n')); console.error(e); process.exit(1); });
