// The Training Survey page (survey.html): TrainerPulse's survey framed in a Portal page. TrainerPulse is played by a stand-in here,
// so nothing is asked of the live site and no survey is ever sent.
// Checks: the trainee's batch is in the address and their name is not; the frame takes the height the survey asks for and the page
// scrolls to what it asks to show; a message from anywhere else is ignored; a survey that doesn't load offers its link; the trainee bar
// (LSH Academy Index and this page) and System Management lead to it; the admin bar, and only that one, has the TrainerPulse button;
// no sideways scrolling on a phone.
// Usage: node .github/scripts/training-survey.cjs   (from the repository root; needs `npm i playwright`)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd(), SURVEY = 'https://trainerpulse.legalsupporthelp.workers.dev/survey';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const failures = []; const check = (ok, m) => { if (!ok) failures.push(m); };
const TRAINEE = { username: 'ci', fullName: 'Ci Trainee', userType: 'Trainee', batchId: 'B112526' }, ADMIN = { username: 'boss', fullName: 'Trainer Bo', userType: 'Admin', batchId: null };
let cookie = null;   // who /api/me says is signed in
const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    const send = (o, code) => { res.writeHead(code || 200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return cookie ? send({ success: true, user: cookie }) : send({ success: false }, 401);
    if (u.pathname === '/api/topics') return send({ success: true, topics: [], access: [], programs: [] });
    if (u.pathname.startsWith('/api/')) return send({ success: false, error: 'offline test' });
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
(async () => {
    await new Promise(r => server.listen(0, r));
    const base = `http://localhost:${server.address().port}`;
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    // who: the person in the tab's own copy, if any. loads: false = TrainerPulse never answers.
    const open = async (file, { who = null, width = 1200, loads = true, clock = false } = {}) => {
        const page = await browser.newPage({ viewport: { width, height: 800 } });
        page.on('pageerror', e => failures.push(`${file}: page error: ${e.message}`)); page.on('dialog', x => x.dismiss());
        await page.route('https://trainerpulse.legalsupporthelp.workers.dev/**', r => loads
            ? r.fulfill({ contentType: 'text/html', body: '<body style="margin:0;height:1800px"><script>parent.postMessage({ trainingSurvey: { height: 1800 } }, "*")</script>' })
            : r.fulfill({ contentType: 'text/html', body: '<body>something else</body>' }));
        if (who) await page.addInitScript(s => { if (window === window.top) sessionStorage.setItem('LSH_SESSION_V1', s); }, JSON.stringify(who));
        if (clock) await page.clock.install();
        await page.goto(base + file, { waitUntil: 'load' });
        return page;
    };
    const src = (p) => p.locator('.ts-frame').getAttribute('src');
    const height = (p) => p.evaluate(() => document.querySelector('.ts-frame').offsetHeight);
    const say = (p, what) => p.frames().find(f => f.url().startsWith(SURVEY)).evaluate(w => parent.postMessage({ trainingSurvey: w }, '*'), what);
    const at = (p) => p.evaluate(() => ({ y: Math.round(scrollY), top: Math.round(document.querySelector('.ts-frame').getBoundingClientRect().top) }));

    // a trainee: the batch, never the name; the height; the bar
    let p = await open('/survey.html', { who: TRAINEE });
    await p.waitForFunction(() => document.querySelector('.ts-frame') && document.querySelector('.ts-frame').offsetHeight === 1800);
    check(await src(p) === SURVEY + '#batch=B112526', 'the survey should open with the batch and nothing else: ' + await src(p));
    check(await p.locator('#ts-note').count() === 0, 'the loading note should go once the survey is there');
    check(await p.locator('#ts-nav a[aria-current="page"]').innerText() === 'Training Survey', 'the trainee bar should mark Training Survey as the page they are on');
    // what the survey asks to show
    await say(p, { show: 900 }); await p.waitForFunction(() => scrollY > 500); await p.waitForTimeout(700);
    let a = await at(p); check(a.top + 900 > 60 && a.top + 900 < 700, `a question 900px down the survey should be in sight (it is at ${a.top + 900})`);
    await say(p, { height: 700, show: 0 }); await p.waitForFunction(() => document.querySelector('.ts-frame').offsetHeight === 700); await p.waitForTimeout(200);
    a = await at(p); check(a.y === 0 && a.top < 200, `the next step should start from the top (the page is at ${a.y}, the survey at ${a.top})`);
    // a message that isn't the survey's
    await p.evaluate(() => window.postMessage({ trainingSurvey: { height: 5000 } }, '*')); await p.waitForTimeout(200);
    check(await height(p) === 700, 'a message from anywhere but the survey must not change the page');
    await p.close();

    // the long form of a batch; a new tab asks who is signed in; an admin has no batch and gets the admin bar
    p = await open('/survey.html', { who: { ...TRAINEE, batchId: 'B25112026-LSHTRAINEE-004' } });
    await p.waitForSelector('.ts-frame', { state: 'attached' }); check(await src(p) === SURVEY + '#batch=B251126', 'the long form of a batch should be shortened: ' + await src(p)); await p.close();
    cookie = TRAINEE; p = await open('/survey.html');
    await p.waitForSelector('.ts-frame', { state: 'attached' }); check(await src(p) === SURVEY + '#batch=B112526', 'a new tab should ask /api/me for the batch: ' + await src(p)); await p.close();
    cookie = null; p = await open('/survey.html', { who: ADMIN });
    await p.waitForSelector('.ts-frame', { state: 'attached' }); check(await src(p) === SURVEY, 'an admin has no batch: ' + await src(p));
    check(/System Management/.test(await p.locator('#ts-nav').innerText()), 'an admin should get the admin bar'); await p.close();

    // TrainerPulse's button: in the admin bar on every page that has one, in a new tab; never in the trainee bar or signed out
    const pulse = '.pn-pill[href^="https://trainerpulse."]';
    await Promise.all(['programs', 'blueprint', 'system', 'progress', 'attendance', 'referrals', 'survey', 'flashcards'].map(async name => {
        const file = `/${name}.html`;
        let q = await open(file, { who: ADMIN }); await q.waitForSelector(pulse, { timeout: 8000 }).catch(() => {});
        const b = await q.$$eval(pulse, l => l.map(e => [e.textContent, e.href, e.target, e.rel, e.offsetWidth > 0].join(' ')));
        check(b.length === 1 && b[0] === 'TrainerPulse https://trainerpulse.legalsupporthelp.workers.dev/ _blank noopener noreferrer true', `${file}: the admin bar should have one TrainerPulse button, in a new tab: ${JSON.stringify(b)}`); await q.close();
        q = await open(file, { who: TRAINEE }); await q.waitForTimeout(1000); check(await q.locator(pulse).count() === 0, `${file}: a trainee must not get the TrainerPulse button`); await q.close();
    }));
    p = await open('/programs.html'); await p.waitForTimeout(800); check(await p.locator(pulse).count() === 0, 'a signed-out visitor must not get the TrainerPulse button'); await p.close();

    // TrainerPulse doesn't answer: its link instead
    p = await open('/survey.html', { who: TRAINEE, loads: false, clock: true });
    await p.waitForSelector('.ts-frame', { state: 'attached' });
    check(/Loading/.test(await p.locator('#ts-note').innerText()), 'the page should say that the survey is loading');
    await p.clock.fastForward(12500);
    check(await p.locator('#ts-note a').getAttribute('href') === SURVEY + '#batch=B112526', 'a survey that does not load should offer its link'); await p.close();

    // the ways in
    p = await open('/programs.html', { who: TRAINEE }); await p.waitForSelector('#idx-user a[href="/survey.html"]', { timeout: 5000 }).catch(() => failures.push('LSH Academy Index should have Training Survey in the trainee bar')); await p.close();
    p = await open('/programs.html'); await p.waitForTimeout(800); check(await p.locator('#idx-user a[href="/survey.html"]').count() === 0, 'a signed-out visitor has no Training Survey in the bar'); await p.close();
    p = await open('/system.html', { who: ADMIN }); check(await p.locator('.cr-row[href="/survey.html"]').isVisible(), 'System Management should lead to the Training Survey'); await p.close();

    // a phone
    for (const file of ['/survey.html', '/programs.html']) {
        p = await open(file, { who: TRAINEE, width: 390 }); await p.waitForTimeout(800);
        check(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${file} scrolls sideways on a phone`); await p.close();
    }
    await browser.close(); server.close();
    if (failures.length) { console.log(`${failures.length} failure(s):`); failures.forEach((f, i) => console.log(`${i + 1}. ${f}`)); process.exit(1); }
    console.log('Training Survey test passed (the batch and no name, height and scrolling, other senders ignored, the link when it does not load, the ways in, TrainerPulse in the admin bar only, phone width).');
})().catch(e => { console.error(e); process.exit(1); });
