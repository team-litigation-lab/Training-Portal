// 🛡 No copying for trainees (lsh-no-copy.js + lsh-no-copy-wire.js on every page a trainee works in): a signed-in trainee sees a
// watermark with their name over the page, and copy, cut and right-click on the course material are refused, while an answer
// box still takes typing and pasting. An Admin (a trainer, also in "view as trainee") and a signed-out visitor keep the page as it was.
// Checks: the trainee's session restored from /api/me on Email Replies (a page opened in a new tab) and one already in the tab
// (Simulators); the watermark names the trainee; copy / right-click / dragging lesson text refused (a course's draggable="true" drag still works), typing / paste / copy in the reply box
// allowed; a trainee's print is blank, except through lshNoCopy.printOwn() (their own record), after which it is blank again;
// Log Out takes the watermark away; an Admin's page has no watermark and can copy; the Training Survey, answered
// without a name, never shows a trainee theirs.
// Usage: node .github/scripts/no-copy.cjs   (from the repository root; needs `npm i playwright`)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd();
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const TRAINEE = { username: 'tina', fullName: 'Tina Trainee', batchId: 'B010126', userType: 'Trainee' };
const ADMIN = { username: 'ann', fullName: 'Ann Trainer', userType: 'Admin' };
let me = TRAINEE;
const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    const send = (o, code) => { res.writeHead(code || 200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return me ? send({ success: true, user: me }) : send({ success: false }, 401);
    if (u.pathname.startsWith('/api/')) return send({ success: false, error: 'offline test' });
    let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
const failures = [];
const check = (ok, m) => { console.log((ok ? 'PASS ' : 'FAIL ') + m); if (!ok) failures.push(m); };

// In the page: the watermark's text (from its SVG), and whether a copy / contextmenu event on an element was refused.
const mark = () => {
    const el = document.getElementById('lsh-no-copy-mark');
    if (!el || el.parentNode !== document.body) return null;
    const m = decodeURIComponent(getComputedStyle(el).backgroundImage).match(/<text[^>]*>([^<]*)<\/text>/);
    return { text: m ? m[1] : '', clickThrough: getComputedStyle(el).pointerEvents === 'none' };
};
const refused = ([sel, type]) => {
    const el = document.querySelector(sel); if (!el) return null;
    const e = type === 'contextmenu' ? new MouseEvent(type, { bubbles: true, cancelable: true }) : new ClipboardEvent(type, { bubbles: true, cancelable: true });
    el.dispatchEvent(e); return e.defaultPrevented;
};

(async () => {
    await new Promise(r => server.listen(Number(process.env.PORT) || 0, r));   // (PORT: a fixed port when several runs share a machine)
    const base = `http://localhost:${server.address().port}`;
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const newPage = async () => {
        const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 } });
        await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
        await ctx.route(x => !/^(localhost|127\.0\.0\.1)$/.test(x.hostname), r => r.abort());   // CDN scripts and fonts: not needed
        const page = await ctx.newPage();
        page.on('dialog', d => d.dismiss());
        page.on('pageerror', e => failures.push('page error: ' + e.message));
        return page;
    };

    // 1. A trainee opens Email Replies in a new tab: no copy of the session in the tab, so the page asks /api/me (simulators/sim.js).
    me = TRAINEE;
    let page = await newPage();
    await page.goto(base + '/simulators/email-replies.html?program=CM', { waitUntil: 'load' });
    await page.waitForFunction(() => !!document.getElementById('lsh-no-copy-mark'), null, { timeout: 5000 }).catch(() => {});
    let m = await page.evaluate(mark);
    check(!!m, 'a trainee restored from /api/me gets the watermark');
    check(!!m && m.text.includes('Tina Trainee'), `the watermark names the trainee: ${JSON.stringify(m && m.text)}`);
    check(!!m && m.clickThrough, 'the watermark lets clicks through');
    await page.waitForSelector('.inbox .row', { timeout: 5000 }).catch(() => {});
    await page.click('.inbox .row');
    await page.waitForSelector('.mail .body', { timeout: 5000 }).catch(() => {});
    check(await page.evaluate(refused, ['.mail .body', 'copy']) === true, 'copying the email (the lesson text) is refused');
    check(await page.evaluate(refused, ['.mail .body', 'cut']) === true, 'cutting the lesson text is refused');
    check(await page.evaluate(refused, ['.mail .body', 'contextmenu']) === true, 'right-click on the lesson text is refused');
    check(await page.evaluate(() => getComputedStyle(document.querySelector('.mail .body')).userSelect) === 'none', 'the lesson text cannot be selected');
    check(await page.evaluate(() => { const e = new DragEvent('dragstart', { bubbles: true, cancelable: true }); document.querySelector('.mail .body').dispatchEvent(e); return e.defaultPrevented; }), 'dragging the lesson text out is refused');
    check(await page.evaluate(() => { const d = document.createElement('div'); d.draggable = true; d.innerHTML = '<span>card</span>'; document.querySelector('.mail').appendChild(d);
        const e = new DragEvent('dragstart', { bubbles: true, cancelable: true }); d.firstChild.dispatchEvent(e); d.remove(); return !e.defaultPrevented; }), 'a course\'s own drag-and-drop (draggable="true", as in Email and Demand Packets) still drags');
    // The answer box: typing, pasting and copying inside it still work.
    await page.fill('#draft', '');
    await page.click('#draft');
    await page.keyboard.type('Thanks, I will call the adjuster today.');
    await page.evaluate(() => navigator.clipboard.writeText(' Pasted line.'));
    await page.keyboard.press('ControlOrMeta+V');
    const draft = await page.inputValue('#draft');
    check(draft.includes('Thanks, I will call the adjuster today.'), 'the reply box takes typing');
    check(draft.includes('Pasted line.'), `the reply box takes a paste: ${JSON.stringify(draft)}`);
    check(await page.evaluate(refused, ['#draft', 'copy']) === false, 'copying inside the reply box is allowed');
    check(await page.evaluate(refused, ['#draft', 'contextmenu']) === false, 'right-click inside the reply box is allowed');
    check(await page.evaluate(() => getComputedStyle(document.getElementById('draft')).userSelect) !== 'none', 'text in the reply box can be selected');
    await page.context().close();

    // 2. A trainee whose session is already in the tab (Simulators), and Log Out.
    page = await newPage();
    await page.goto(base + '/lsh-no-copy.js');
    await page.evaluate((s) => sessionStorage.setItem('LSH_SESSION_V1', JSON.stringify(s)), TRAINEE);
    await page.goto(base + '/simulators.html', { waitUntil: 'load' });
    m = await page.evaluate(mark);
    check(!!m && m.text.includes('Tina Trainee'), 'a trainee signed in in the tab gets the watermark on Simulators');
    check(await page.evaluate(refused, ['h1, h2', 'copy']) === true, 'copying a heading on Simulators is refused');
    // 🖨 lshNoCopy.printOwn() (a trainee's own record): this one print goes through, watermark and all, and the blanking comes back after
    const shown = () => { const el = [...document.body.children].find(x => x.id !== 'lsh-no-copy-mark' && !/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(x.tagName)); return !!el && getComputedStyle(el).display !== 'none'; };
    await page.emulateMedia({ media: 'print' });
    check(await page.evaluate(shown) === false, 'a trainee\'s print of the page (Ctrl+P) is blank');
    const own = await page.evaluate((shownSrc) => {
        const shownNow = new Function('return (' + shownSrc + ')()');
        const orig = window.print; let during = null;
        window.print = () => { during = { cls: document.documentElement.classList.contains('lsh-print-own'), shown: shownNow(), mark: !!document.getElementById('lsh-no-copy-mark') }; };
        window.lshNoCopy.printOwn();
        const kept = document.documentElement.classList.contains('lsh-print-own');
        window.dispatchEvent(new Event('afterprint'));
        window.print = orig;
        return { during, kept, after: document.documentElement.classList.contains('lsh-print-own'), blankAgain: !shownNow() };
    }, shown.toString());
    check(!!own.during && own.during.cls && own.during.shown && own.during.mark, `lshNoCopy.printOwn() prints the page with the watermark for a trainee: ${JSON.stringify(own.during)}`);
    check(own.kept && !own.after && own.blankAgain, `after printOwn's print (afterprint) the print blanking is back: ${JSON.stringify(own)}`);
    await page.emulateMedia({ media: 'screen' });
    await page.evaluate(() => { sessionStorage.removeItem('LSH_SESSION_V1'); localStorage.removeItem('LSH_SESSION_V1'); });   // what Log Out does
    check(!(await page.evaluate(mark)), 'Log Out takes the watermark away');
    check(await page.evaluate(refused, ['h1, h2', 'copy']) === false, 'after Log Out copying is allowed again');
    await page.context().close();

    // 3. An Admin (a trainer), also in "view as trainee": no watermark, copy and right-click as normal.
    me = ADMIN;
    for (const viewAs of [false, true]) {
        page = await newPage();
        await page.goto(base + '/lsh-no-copy.js');
        await page.evaluate(([s, v]) => { sessionStorage.setItem('LSH_SESSION_V1', JSON.stringify(s)); if (v) sessionStorage.setItem('LSH_VIEW_AS', 'trainee'); }, [ADMIN, viewAs]);
        await page.goto(base + '/simulators/email-replies.html?program=CM', { waitUntil: 'load' });
        await page.waitForSelector('.inbox .row', { timeout: 5000 }).catch(() => {});
        await page.click('.inbox .row');
        await page.waitForSelector('.mail .body', { timeout: 5000 }).catch(() => {});
        const label = viewAs ? 'an Admin viewing as a trainee' : 'an Admin';
        check(!(await page.evaluate(mark)), `${label} has no watermark`);
        check(await page.evaluate(refused, ['.mail .body', 'copy']) === false, `${label} can copy the lesson text`);
        check(await page.evaluate(refused, ['.mail .body', 'contextmenu']) === false, `${label} can right-click`);
        await page.context().close();
    }

    // 4. Signed out: the page is as it was.
    me = null;
    page = await newPage();
    await page.goto(base + '/blueprint.html', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    check(!(await page.evaluate(mark)), 'a signed-out visitor has no watermark');
    await page.context().close();

    // 5. The Training Survey: a trainee answers it without a name, so theirs is not written across it (and it shows no course material).
    me = TRAINEE;
    page = await newPage();
    await page.goto(base + '/lsh-no-copy.js');
    await page.evaluate((s) => sessionStorage.setItem('LSH_SESSION_V1', JSON.stringify(s)), TRAINEE);
    await page.goto(base + '/survey.html', { waitUntil: 'load' });
    await page.waitForSelector('#ts-nav a', { timeout: 5000 }).catch(() => {});
    check(await page.locator('#ts-nav', { hasText: 'Training Survey' }).count() === 1, 'the Training Survey opens for a signed-in trainee');
    check(!(await page.evaluate(mark)), 'the Training Survey has no watermark with the trainee\'s name');
    await page.context().close();

    await browser.close(); server.close();
    if (failures.length) { console.log(`\n${failures.length} failure(s).`); process.exit(1); }
    console.log('No copying for trainees: all checks passed.');
})().catch(e => { console.error(e); process.exit(1); });
