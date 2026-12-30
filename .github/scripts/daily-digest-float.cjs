// 📬 The Daily Digest is a floating button on the LSH Academy Index (programs.html, daily-digest-float.js), and its old card's slot
// is 🤖 AI Proficiency Training, which opens its own site.
// Checks: the Beyond-Legal Skills slot shows AI Proficiency Training with one link, to its own site, and nothing to request, and there is no Daily
// Digest card (nor a Flash Cards one, even when the topics table still lists it); a signed-in trainee sees the floating button, bottom
// right and clear of the holiday stocking; a click, and Enter, open today's card in the popup, Escape closes it and gives the button
// its focus back; a mouse drag moves it without opening it, and the spot survives a reload; a drag past the edge stops at the edge;
// it stays inside the window at 1366x768, on a 390x844 phone (a touch drag too) and when the window changes size; a signed-out
// visitor and the Staff CLE Index have no button.
// Usage: node .github/scripts/daily-digest-float.cjs   (from the repository root; needs `npm i playwright`)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd();
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const failures = []; const check = (ok, m) => { if (!ok) failures.push(m); };
const TRAINEE = { username: 'ci', fullName: 'Ci Trainee', userType: 'Trainee', batchId: 'B112526' };
const BUILT = ['STANDARD TRAINING', 'EA  PA TRAINING-OUTSOURCED MANP'];
// the live topics table still lists Flash Cards (topics_seed.sql): its card must not come back
const TOPICS = ['STANDARD TRAINING', 'MEDSUM AND DEMAND', 'EA  PA TRAINING-OUTSOURCED MANP', 'FLASH CARDS'].map((key, i) => ({ key, name: key, sort_order: i }));
let signedIn = true;
const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    const send = (o) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return signedIn ? send({ success: true, user: TRAINEE }) : send({ success: false });
    if (u.pathname === '/api/topics') return send({ success: true, topics: TOPICS, access: [], programs: BUILT });
    if (u.pathname.startsWith('/api/')) return send({ success: false, error: 'offline test' });
    let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
const box = (p) => p.evaluate(() => { const b = document.getElementById('dd-float'); if (!b) return null; const r = b.getBoundingClientRect();
    const v = window.visualViewport || { offsetLeft: 0, offsetTop: 0, width: innerWidth, height: innerHeight };   // what is on screen (a phone page a little wide makes the layout viewport bigger)
    return { x: r.left - v.offsetLeft, y: r.top - v.offsetTop, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2, vw: v.width, vh: v.height }; });
const inside = (b) => !!b && b.x >= 0 && b.y >= 0 && b.x + b.w <= b.vw + 0.5 && b.y + b.h <= b.vh + 0.5;
const popOpen = (p) => p.evaluate(() => { const d = document.getElementById('dd-pop'); return !!(d && d.classList.contains('open')); });

(async () => {
    await new Promise(r => server.listen(Number(process.env.PORT) || 0, r));
    const base = `http://localhost:${server.address().port}`;
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const open = async (ctx, url = '/programs.html') => {
        const page = await ctx.newPage();
        page.on('pageerror', e => failures.push(`page error: ${e.message}`)); page.on('dialog', d => d.dismiss());
        await page.goto(base + url); await page.waitForSelector('.topic-card.tk');
        return page;
    };
    const signIn = (ctx) => ctx.addInitScript(s => { if (!sessionStorage.getItem('LSH_SESSION_V1')) sessionStorage.setItem('LSH_SESSION_V1', s); }, JSON.stringify(TRAINEE));

    // ── a laptop, 1366x768 ──
    let ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } }); await signIn(ctx);
    let p = await open(ctx);
    const beyond = await p.$$eval('.tg-beyond .topic-card', cs => cs.map(c => c.textContent.replace(/\s+/g, ' ').trim()));
    const ai = beyond.findIndex(t => /AI Proficiency Training/.test(t));
    check(ai === 3, 'AI Proficiency Training should be in the Daily Digest card\'s old slot (4th in Beyond-Legal Skills): ' + beyond.join(' | '));
    check(ai >= 0 && !/Coming Soon/i.test(beyond[ai]), 'the AI Proficiency Training card should not say Coming Soon');
    const aiCard = p.locator('.tg-beyond .topic-card', { hasText: 'AI Proficiency Training' });
    check(await aiCard.locator('button').count() === 0 && await aiCard.locator('a[href="/api/launch?tool=aitrack"]').count() === 1, 'AI Proficiency Training should open its own site, with nothing to request');
    check(await aiCard.locator('.tk-big img[src$="robot.svg"]').count() === 1, 'AI Proficiency Training should carry the robot emblem from img/tracks');
    check(await p.locator('#idx-topics .dd-open').count() === 0 && !(await p.textContent('#idx-topics')).includes('Daily Digest'), 'there should be no Daily Digest card on the Index');
    check(!(await p.textContent('#idx-topics')).includes('Flash Cards'), 'the Flash Cards card should not come back from the topics table');

    await p.waitForTimeout(1500);   // holiday.js's stocking, and the button's settled default spot
    let b = await box(p);
    check(!!b, 'a signed-in trainee should see the floating Daily Digest button');
    if (b) {
        check(inside(b), 'the button should be inside the window at 1366x768');
        check(b.x + b.w > b.vw * 0.75 && b.y + b.h > b.vh * 0.8, `the button should start at the bottom right (${Math.round(b.x)}, ${Math.round(b.y)})`);
        const fs16 = await p.$eval('#dd-float .ddf-t', e => { const s = getComputedStyle(e); return parseFloat(s.fontSize) >= 16 && Number(s.fontWeight) >= 700; });
        check(fs16, 'the button\'s words should be bold and at least 16px');
        check(/Daily Digest/.test(await p.getAttribute('#dd-float', 'aria-label') || '') && await p.evaluate(() => document.getElementById('dd-float').tagName) === 'BUTTON', 'the button should be a <button> with an aria-label');
        const sock = await p.evaluate(() => { const s = document.querySelector('.xmas-sock.r'); if (!s || !s.offsetWidth || getComputedStyle(s).display === 'none') return null; const r = s.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
        if (sock) check(b.x + b.w <= sock.x || b.y + b.h <= sock.y, 'the button should not sit under the holiday stocking');

        await p.click('#dd-float');
        check(await popOpen(p), 'a click on the button should open the Daily Digest popup');
        check(((await p.textContent('#dd-pop .dd-q').catch(() => '')) || '').trim().length > 3, 'the popup should show today\'s card');
        await p.keyboard.press('Escape');
        check(!(await popOpen(p)), 'Escape should close the popup');
        check(await p.evaluate(() => document.activeElement && document.activeElement.id === 'dd-float'), 'closing the popup should give the button its focus back');
        await p.keyboard.press('Enter');
        check(await popOpen(p), 'Enter on the button should open the popup');
        await p.click('#dd-pop .dd-x'); check(!(await popOpen(p)), 'the popup\'s close button should close it');
        await p.focus('#dd-float'); await p.keyboard.press(' ');
        check(await popOpen(p), 'Space on the button should open the popup');
        await p.keyboard.press('Escape');

        // a drag moves it and doesn't open it
        b = await box(p);
        await p.mouse.move(b.cx, b.cy); await p.mouse.down();
        await p.mouse.move(b.cx - 100, b.cy - 80, { steps: 5 }); await p.mouse.move(b.cx - 420, b.cy - 300, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(300);   // (its lift while dragged eases back)
        const moved = await box(p);
        check(!(await popOpen(p)), 'a drag should not open the popup');
        check(Math.abs(moved.x - (b.x - 420)) < 3 && Math.abs(moved.y - (b.y - 300)) < 3, `a drag should move the button with the pointer (${Math.round(b.x)},${Math.round(b.y)} to ${Math.round(moved.x)},${Math.round(moved.y)})`);
        check(!!(await p.evaluate(() => localStorage.getItem('lsh-dd-pos'))), 'the new spot should be remembered (localStorage lsh-dd-pos)');
        // a small wobble (under 5px) is still a press
        await p.mouse.move(moved.cx, moved.cy); await p.mouse.down(); await p.mouse.move(moved.cx + 3, moved.cy + 2, { steps: 2 }); await p.mouse.up();
        check(await popOpen(p), 'a press that wobbles under 5px should still open the popup');
        await p.keyboard.press('Escape');
        const after = await box(p);
        check(Math.abs(after.x - moved.x) < 1 && Math.abs(after.y - moved.y) < 1, 'a press should not move the button');

        await p.reload(); await p.waitForSelector('#dd-float'); await p.waitForTimeout(1500);
        const back = await box(p);
        check(Math.abs(back.x - moved.x) < 3 && Math.abs(back.y - moved.y) < 3, `the spot should survive a reload (${Math.round(moved.x)},${Math.round(moved.y)} then ${Math.round(back.x)},${Math.round(back.y)})`);

        // past the edge: it stops at the edge
        await p.mouse.move(back.cx, back.cy); await p.mouse.down(); await p.mouse.move(back.cx + 3000, back.cy + 3000, { steps: 10 }); await p.mouse.up();
        let edge = await box(p);
        check(inside(edge) && edge.x + edge.w > edge.vw - 20 && edge.y + edge.h > edge.vh - 20, 'a drag past the bottom right should stop at the window\'s edge');
        await p.mouse.move(edge.cx, edge.cy); await p.mouse.down(); await p.mouse.move(-500, -500, { steps: 10 }); await p.mouse.up();
        edge = await box(p);
        check(inside(edge) && edge.x < 20 && edge.y < 20, 'a drag past the top left should stop at the window\'s edge');

        // the window gets smaller: it stays in it
        await p.setViewportSize({ width: 1366, height: 768 });
        await p.mouse.move(edge.cx, edge.cy); await p.mouse.down(); await p.mouse.move(1340, 740, { steps: 10 }); await p.mouse.up();
        await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300);
        check(inside(await box(p)), 'the button should stay inside the window when the window gets smaller');
        await p.setViewportSize({ width: 1366, height: 600 }); await p.waitForTimeout(300);
        check(inside(await box(p)), 'the button should stay inside the window when the window gets shorter');
    }
    await ctx.close();

    // ── a phone, 390x844, by touch ──
    ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); await signIn(ctx);
    p = await open(ctx); await p.waitForTimeout(1500);
    b = await box(p);
    check(inside(b), 'the button should be inside the window on a 390x844 phone');
    if (b) {
        await p.tap('#dd-float'); check(await popOpen(p), 'a tap should open the popup on a phone');
        await p.click('#dd-pop .dd-x');
        const cdp = await ctx.newCDPSession(p);
        const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
        await touch('touchStart', b.cx, b.cy);
        for (let i = 1; i <= 8; i++) await touch('touchMove', b.cx - i * 25, b.cy - i * 50);
        await touch('touchEnd');
        await p.waitForTimeout(300);
        const t = await box(p);
        check(!(await popOpen(p)), 'a touch drag should not open the popup');
        check(t.y < b.y - 200 && inside(t), `a touch drag should move the button and keep it in the window (${Math.round(b.y)} to ${Math.round(t.y)})`);
    }
    await ctx.close();

    // ── signed out, and the Staff CLE Index: no button ──
    signedIn = false; ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    p = await open(ctx); await p.waitForTimeout(1200);
    check(await p.locator('#dd-float').count() === 0, 'a signed-out visitor should not see the Daily Digest button');
    await ctx.close(); signedIn = true;
    ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } }); await signIn(ctx);
    p = await ctx.newPage(); p.on('pageerror', e => failures.push(`page error: ${e.message}`));
    await p.goto(base + '/programs.html?index=staff'); await p.waitForTimeout(1500);
    check(await p.locator('#dd-float').count() === 0, 'the Staff CLE Index should not show the Daily Digest button');
    await ctx.close();

    await browser.close(); server.close();
    if (failures.length) { console.log(failures.map((f, i) => `${i + 1}. ${f}`).join('\n')); process.exit(1); }
    console.log('Daily Digest floating button test passed.');
})().catch(e => { console.error(e); process.exit(1); });
