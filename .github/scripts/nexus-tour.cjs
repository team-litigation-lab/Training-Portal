// 🎬 The Nexus Navigation Tour: its link on the LSH Academy Index (programs.html) and its page (nexus-tour.html).
// Checks: the link is one line of text above the tools, not a card among the programs, and opens the page; the page plays the
// video whatever part is asked for (the test server, like Cloudflare Pages, never answers part of a file); a chapter jumps to its
// place and is marked; the captions are there and end with the video; a video that doesn't load offers Try again; the files are
// small enough for Cloudflare Pages (25 MiB each).
// Usage: node .github/scripts/nexus-tour.cjs   (from the repository root; needs `npm i playwright`)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd();
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp4': 'video/mp4', '.vtt': 'text/vtt' };
const failures = []; const check = (ok, m) => { if (!ok) failures.push(m); };
const TRAINEE = { username: 'ci', fullName: 'Ci Trainee', userType: 'Trainee', batchId: 'B112526' };
const TOPICS = ['STANDARD TRAINING', 'MEDSUM AND DEMAND', 'HEALTH SUBRO'].map((key, i) => ({ key, name: key, sort_order: i }));
let broken = false;
const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    const send = (o) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return send({ success: true, user: TRAINEE });
    if (u.pathname === '/api/topics') return send({ success: true, topics: TOPICS, access: [], programs: TOPICS.map(t => t.key) });
    if (u.pathname.startsWith('/api/')) return send({ success: false, error: 'offline test' });
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory() || (broken && /\.mp4$/.test(f))) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Content-Length': fs.statSync(f).size }); fs.createReadStream(f).pipe(res);
});
(async () => {
    for (const f of fs.readdirSync('tour')) check(fs.statSync('tour/' + f).size < 25 * 1024 * 1024, `tour/${f} is over Cloudflare Pages' 25 MiB`);
    const chapters = JSON.parse(fs.readFileSync('tour/chapters.json', 'utf8'));
    check(chapters.length > 5 && chapters[0].t === 0 && chapters.every((c, i) => c.name && (!i || c.t > chapters[i - 1].t)), 'the chapters should start at 0 and go up');
    await new Promise(r => server.listen(0, r));
    const base = `http://localhost:${server.address().port}`;
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const open = async (width) => {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        page.on('pageerror', e => failures.push(`page error at ${width}px: ${e.message}`)); page.on('dialog', d => d.dismiss());
        await page.addInitScript(s => sessionStorage.setItem('LSH_SESSION_V1', s), JSON.stringify(TRAINEE));
        return page;
    };
    let p = await open(1440);
    await p.goto(base + '/programs.html'); await p.waitForSelector('.topic-card.tk');
    const cards = await p.$$eval('.topic-card', x => x.map(c => c.textContent));
    check(cards.length > 0 && !cards.some(c => /Nexus Navigation Tour/.test(c)), 'the tour should not be a card among the programs');
    const link = p.locator('.idx-tour a[href="/nexus-tour.html"]'); check(/Nexus Navigation Tour/.test(await link.textContent()), 'the tour link should name the tour');
    // in the footer, just left of the 📬 Daily Digest pill and clear of it and of the copyright line (tour-footer.js)
    await p.waitForSelector('.lsh-footer .idx-tour a'); await p.waitForTimeout(1500);
    const at = await p.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(); const t = r('.idx-tour a[href="/nexus-tour.html"]'), v = r('.idx-tour a.idx-survey'), d = r('#dd-float'), f = r('.lsh-footer');
        const c = document.createRange(); c.selectNodeContents(document.querySelector('.lsh-footer').firstChild); const x = c.getBoundingClientRect();
        return { v: [v.left, v.right, v.top, v.bottom], t: [t.left, t.right, t.top, t.bottom], d: [d.left, d.top, d.bottom], f: [f.top, f.bottom], x: x.right, w: innerWidth }; });
    check(/Training Survey/.test(await p.textContent('.lsh-footer a.idx-survey')) && await p.getAttribute('.lsh-footer a.idx-survey', 'href') === '/survey.html', 'the footer should link the Training Survey (survey.html)');
    check(at.t[2] >= at.f[0] - 1 && at.t[3] <= at.f[1] + 1, 'the tour link should sit in the footer ' + JSON.stringify(at));
    if (at.w > 900) {
        check(at.t[1] <= at.d[0] - 4 && at.d[0] - at.t[1] <= 30, 'the tour link should be just left of the Daily Digest pill ' + JSON.stringify(at));
        check(at.v[1] <= at.t[0] && at.v[2] >= at.f[0] - 1 && at.v[3] <= at.f[1] + 1, 'the Training Survey link should sit in the footer, left of the tour link ' + JSON.stringify(at));
        check(at.v[0] >= at.x + 8, 'the footer links should not cover the copyright line ' + JSON.stringify(at));
    }
    await link.click(); await p.waitForURL('**/nexus-tour.html');

    const canPlay = await p.evaluate(() => !!document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028, mp4a.40.2"'));
    await p.waitForSelector('.nt-ch'); check(await p.locator('.nt-ch').count() === chapters.length, 'every chapter should be listed');
    const cues = await p.waitForFunction(() => { const t = document.getElementById('nt-track'); return t.readyState === 2 && t.track.cues.length ? { n: t.track.cues.length, end: t.track.cues[t.track.cues.length - 1].endTime } : null; }).then(h => h.jsonValue());
    check(cues.n > 60 && cues.end > chapters[chapters.length - 1].t, 'the captions should reach the last chapter');
    if (canPlay) {   // (Playwright's own Chromium has no H.264: Chrome and Edge do)
        await p.waitForFunction(() => document.getElementById('nt-load').hidden, null, { timeout: 20000 });
        const last = chapters.length - 2; await p.locator('.nt-ch').nth(last).click();
        await p.waitForFunction(t => { const v = document.getElementById('nt-video'); return !v.seeking && v.currentTime >= t; }, chapters[last].t);
        check(await p.locator('.nt-ch').nth(last).getAttribute('aria-current') === 'true', 'the chapter that is playing should be marked');
        const long = await p.evaluate(() => document.getElementById('nt-video').duration); check(cues.end <= long && cues.end > long - 5, `the captions should end with the video (${cues.end} of ${long})`);
    } else console.log('(this browser has no H.264: playing was not checked)');
    await p.close();

    broken = true; p = await open(390); await p.goto(base + '/nexus-tour.html');
    await p.waitForSelector('#nt-load button'); check(/didn’t load/.test(await p.textContent('#nt-load')), 'a video that does not load should say so');
    check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page scrolls sideways on a phone');
    await browser.close(); server.close();
    if (failures.length) { console.log(failures.map((f, i) => `${i + 1}. ${f}`).join('\n')); process.exit(1); }
    console.log('Nexus Navigation Tour test passed.');
})().catch(e => { console.error(e); process.exit(1); });
