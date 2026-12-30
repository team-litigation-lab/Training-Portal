// Step 1 of 2: photographs every screen in scenes.js (work/shots/*.png) and notes where each beat points (work/beats.json).
//   node capture.js [shot …]        needs Playwright; name shots to take only those again
// The Portal's own pages are served from this repository, with a made-up trainee (Jamie Cruz) and made-up answers from its API:
// nothing live is asked and no real trainee is shown. Three screens belong to other sites, run locally (README.md says how):
//   FT=http://127.0.0.1:8801  ATLAS=http://127.0.0.1:8802  COMMX=http://127.0.0.1:8803
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(__dirname, 'work/shots');
const FT = process.env.FT || 'http://127.0.0.1:8801', ATLAS = process.env.ATLAS || 'http://127.0.0.1:8802', COMMX = process.env.COMMX || 'http://127.0.0.1:8803';
const beats = require('./scenes');
fs.mkdirSync(OUT, { recursive: true });

/* ---------- the made-up trainee and the Portal's answers ---------- */
const ME = { username: 'jcruz', fullName: 'Jamie Cruz', userType: 'Trainee', batchId: 'B120726' };
const day = (n) => new Date(Date.now() - n * 864e5).toISOString();
const topics = [...fs.readFileSync(ROOT + '/topics_seed.sql', 'utf8').matchAll(/\('([^']+)', '([^']+)', (\d+)\)/g)].map(m => ({ key: m[1], name: m[2], sort_order: +m[3] }));
const programs = [...fs.readFileSync(ROOT + '/functions/_programs.js', 'utf8').matchAll(/topic: '([^']+)'/g)].map(m => m[1]).filter(k => !/^STAFF/.test(k));
const access = [['STANDARD TRAINING', 'Approved'], ['CM TRAINING', 'Pending'], ['FREE UPSKILL PROGRAMS', 'Approved'], ['MEDSUM AND DEMAND', 'Approved']]
    .map(([topic_key, status]) => ({ topic_key, status, trainee_username: ME.username }));
const results = [['Docket System', 'Federal: opposition deadline', 88, 1], ['Records Requests', 'John Doe v. Apex', 94, 2], ['Email Workspace', 'Case Management inbox', 86, 3], ['Court E-Filing', 'State: new case', 91, 5]]
    .map(([simulator, scenario, score, n], i) => ({ id: i + 1, simulator, scenario, score, created_at: day(n), name: ME.fullName, batch: ME.batchId }));
const review = { username: ME.username, name: ME.fullName, batch: ME.batchId, aiStatus: 'done' };
const reviews = [
    { ...review, id: 8, track: 'standard', submittedAt: day(1), checkScore: 78, status: 'submitted' },
    { ...review, id: 7, track: 'cm', submittedAt: day(3), checkScore: 84, status: 'final', finalizedAt: day(2), finalizedBy: 'your trainer',
        ai: { summary: 'Most appointments are booked correctly, with the right attorney and the right length.', correct: ['Booked the deposition prep on Monday morning', 'Left travel time before the hearing'], improve: ['Add the Google Meet link to the adjuster call'], missed: ['No reminder on the new client consult'] },
        trainer: { notes: 'Good start. Watch the buffers between calls.', points: ['Check travel time'], score: 86 }, calendar: { automatedCheck: { results: [] } } }];
const api = (u) => ({
    '/api/me': { success: true, user: ME }, '/api/topics': { success: true, topics, access, programs },
    '/api/live': { success: true, siteState: { locked: false, paused: false }, alert: null, pings: [], pending: null },
    '/api/heartbeat': { success: true }, '/api/sim-results': { success: true, admin: false, results },
    '/api/calsim': { success: true, me: { username: ME.username, name: ME.fullName, batch: ME.batchId, admin: false }, data: null },
    '/api/gcal-schedule': { success: true, rows: null },
    '/api/gcal-reviews': u.searchParams.get('draft') == null ? { success: true, reviews }
        : { success: true, track: u.searchParams.get('draft'), data: u.searchParams.get('draft') === 'ea' ? { v: 1, events: [{ id: 'a' }, { id: 'b' }], savedAt: Date.now() } : null, updatedAt: day(0) }
}[u.pathname] || { success: false, error: 'offline' });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x'); req.resume();
    if (u.pathname.startsWith('/api/')) { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(api(u))); }
    let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
let P = '', n = 0;
const ticket = () => { const p = Buffer.from(JSON.stringify({ first: 'Jamie', last: 'Cruz', b: ME.batchId, batch: ME.batchId, exp: Date.now() + 24e4 - n++ })).toString('base64url');
    return p + '.' + crypto.createHmac('sha256', 'portal-sso:portal-test-secret').update(p).digest('base64url'); };

/* ---------- the two drawn cards ---------- */
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(ROOT + '/lsh-logo-dark.svg').toString('base64');
const card = (body) => `<!doctype html><style>*{box-sizing:border-box;margin:0}body{width:1600px;height:900px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'IBM Plex Sans',Arial,sans-serif;color:#fff;background:linear-gradient(135deg,#0b1230,#1E2340 55%,#2D3762)}
    h1{font-size:84px;font-weight:800;letter-spacing:.01em}h1 b{color:#f5c451}p{font-size:32px;color:#d7dcf0;margin-top:18px}img{width:300px;margin-bottom:44px}
    h2{font-size:52px;margin-bottom:38px}ol{list-style:none;padding:0;width:1180px}li{display:flex;gap:28px;align-items:center;font-size:32px;line-height:1.35;padding:24px 30px;border-radius:18px;margin-bottom:20px;background:#fff;color:#1E2340;font-weight:600}
    li i{flex:0 0 58px;height:58px;border-radius:50%;background:#DB8437;color:#0b1230;font-style:normal;font-weight:800;display:flex;align-items:center;justify-content:center}</style>
    <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600;800&display=swap" rel="stylesheet">${body}`;
const TITLE = card(`<img src="${logo}"><h1>LSH <b>Nexus</b> Navigation Tour</h1><p>Your orientation to every feature of the platform</p>`);
const STEPS = card(`<h2>Your first steps</h2><ol><li id="s1"><i>1</i>Bookmark LSH Nexus</li><li id="s2"><i>2</i>Open the Legal VA Foundational Track, or request your program</li><li id="s3"><i>3</i>Look around LSH Atlas, and try one simulator</li><li id="s4"><i>?</i>Need help? Send your trainer your name, Batch ID and a screenshot</li></ol>`);

/* ---------- each screen: how to get to it ---------- */
const go = (url, then) => async (p) => { await p.goto(url().replace(/^\//, P + '/'), { waitUntil: 'load' }); await p.waitForTimeout(2300); if (then) { await then(p); await p.waitForTimeout(900); } };
const tag = (p, id, find) => p.evaluate(([id, f]) => { const e = new Function('return ' + f)(); if (e) e.id = id; else console.log('nothing to tag as ' + id); }, [id, find]);
const ft = (then) => async (p) => {
    await p.goto(FT + '/'); await require(process.env.FT_SIGNIN)(p, 'Jamie', 'Cruz', ME.batchId);
    await p.evaluate(async () => { const post = (u, b) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.json());
        const key = 'trainee:' + state.traineeId, v = JSON.parse((await post('/api/storage/get', { key })).value); v.approved = true; await post('/api/storage/set', { key, value: JSON.stringify(v) }); });
    await p.reload(); await p.waitForTimeout(3000); if (then) { await then(p); await p.waitForTimeout(1500); }
};
const atlas = (hash, then) => go(() => ATLAS + '/?ticket=' + ticket(), async (p) => { await p.evaluate(h => { location.hash = h; }, hash); await p.waitForTimeout(1200); if (then) await then(p); });
const sims = (f, then) => go(() => '/simulators/' + f, then);
const BACK = "[...document.querySelectorAll('button,a')].find(b=>/LSH Academy Index/.test(b.innerText)&&b.offsetWidth)";
const SHOTS = {
    title: (p) => p.setContent(TITLE, { waitUntil: 'load' }), steps: (p) => p.setContent(STEPS, { waitUntil: 'load' }),
    index: go(() => '/index.html?stay=1'), reg: go(() => '/registration.html'), login: go(() => '/trainee-login.html'),
    prog: go(() => '/programs.html'),
    cms: go(() => '/programs.html', (p) => p.hover('#cms-banner')), digest: go(() => '/programs.html', (p) => p.click('#dd-float')),
    blue: go(() => '/blueprint.html', (p) => p.click('text=Open the blueprint')),
    evals: sims('my-evaluations.html'), report: sims('my-evaluations.html', (p) => p.click('[data-a="open"]')), survey: go(() => '/survey.html'),
    hub: go(() => '/simulators.html'), hub2: go(() => '/simulators.html', (p) => p.evaluate(() => scrollTo(0, 1e5))),
    gcal: sims('gcal.html?track=cm'), docket: sims('docket.html', (p) => p.evaluate(() => scrollTo(0, 260))), records: sims('records.html'), draft: sims('drafting.html'),
    email: sims('email.html', async (p) => { await p.click('text=Open this inbox'); await p.waitForTimeout(500); await p.evaluate(() => scrollTo(0, 420)); }),
    packet: sims('demand-packet.html'), medsum: sims('medsum-lab/'), immig: sims('immigration-tools/'), efile: sims('efiling.html'),
    devbox: go(() => '/devbox/'), aip: go(() => '/ai-proficiency/'), web: go(() => '/tracks/website/'), soc: go(() => '/tracks/social/'), mock: go(() => '/client-matching/mock.html'),
    devpath: go(() => '/devbox/#path'), devclaim: go(() => '/devbox/#claim', (p) => tag(p, 'dv-practice', "document.querySelector('#lab .drill>summary')")),
    ft: ft(async (p) => {
        
        // the lesson cards' own block, and the progress panel: the smallest box holding both of a pair of labels
        const box = (a, b) => `(()=>{const has=[...document.querySelectorAll('div,section')].filter(e=>e.offsetWidth&&e.innerText.includes(${JSON.stringify(a)})&&e.innerText.includes(${JSON.stringify(b)}));return has[has.length-1]})()`;
        await tag(p, 'ft-lessons', box('Virtual Assistant Essentials', 'Medical Records Specialist'));
        await tag(p, 'ft-status', "(()=>{const has=[...document.querySelectorAll('div,section')].filter(e=>e.offsetWidth&&/program complete/i.test(e.innerText)&&/certificate/i.test(e.innerText));return has[has.length-1]})()"); }),
    ftsheet: ft((p) => p.evaluate(() => goto('mysheet'))), ftnotes: ft((p) => p.evaluate(() => goto('notes'))),
    fttools: ft(async (p) => { await p.evaluate(() => goto('knowtools')); await p.waitForTimeout(3500); await tag(p, 'ft-back', BACK);
        await tag(p, 'ft-toolpic', "[...document.querySelectorAll('img')].filter(i=>i.offsetWidth>400).sort((a,b)=>b.offsetWidth-a.offsetWidth)[0]"); }),
    kb: atlas('#/'), kbgloss: atlas('#/glossary'),
    kbsearch: atlas('#/', async (p) => { await p.fill('.hero input', 'medical records request'); await p.keyboard.press('Enter'); await p.waitForTimeout(1200); }),
    ring: go(() => COMMX + '/?ticket=' + ticket(), (p) => p.evaluate(() => { const k = document.querySelector('#device a[href="#/logs/scenarios"]'); if (k) k.classList.add('dk-practice'); })),
    ringlogs: go(() => COMMX + '/?ticket=' + ticket(), async (p) => { await p.evaluate(() => { location.hash = '#/logs/scenarios'; }); await p.waitForTimeout(1500);
        await tag(p, 'rc-tabs', "[...document.querySelectorAll('div,nav')].filter(e=>e.offsetWidth&&/Call Logs/.test(e.innerText)&&/Automated Messaging/.test(e.innerText)&&e.innerText.length<140).pop()"); })
};

(async () => {
    await new Promise(r => server.listen(0, '127.0.0.1', r)); P = 'http://127.0.0.1:' + server.address().port;
    let cur = ''; beats.forEach(b => { cur = b.shot || cur; b.shot = cur; });
    const file = path.join(__dirname, 'work/beats.json'), was = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : [];
    const only = process.argv.slice(2), todo = [...new Set(beats.map(b => b.shot))].filter(s => !only.length || only.includes(s));
    const same = (a, b) => a.shot === b.shot && String(a.on) === String(b.on);
    beats.forEach(b => { const old = was.find(w => same(w, b)); if (!todo.includes(b.shot) && old) b.box = old.box; });
    const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] }); let bad = 0, i = 0;
    await Promise.all([1, 2, 3, 4].map(async () => { while (i < todo.length) {
        const shot = todo[i++], ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2, permissions: ['microphone'], reducedMotion: shot === 'fttools' ? null : 'reduce' });
        // no seasonal decoration (the video outlasts it) and no name watermark over the picture
        await ctx.route(/\/(holiday|lsh-no-copy(-wire)?)\.js/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
        const p = await ctx.newPage(); p.setDefaultTimeout(9000); p.on('dialog', d => d.dismiss());
        if (['index', 'reg', 'login'].includes(shot)) await p.route('**/api/me', r => r.fulfill({ status: 401, contentType: 'application/json', body: '{"success":false}' }));
        else if (!['title', 'steps', 'kb', 'kbsearch', 'kbgloss', 'ring', 'ringlogs'].includes(shot) && !/^ft/.test(shot)) await p.addInitScript(s => { if (window === window.top) sessionStorage.setItem('LSH_SESSION_V1', s); }, JSON.stringify(ME));
        try {
            await SHOTS[shot](p); await p.waitForTimeout(400);
            await p.screenshot({ path: path.join(OUT, shot + '.png') });
            for (const b of beats.filter(x => x.shot === shot && x.on)) {
                const r = []; for (const s of [].concat(b.on)) { const q = await p.locator(s).first().boundingBox({ timeout: 2500 }).catch(() => null); if (q) r.push(q); else { bad++; console.log(`${shot}: nothing at ${s}`); } }
                if (r.length) { const x = Math.min(...r.map(q => q.x)), y = Math.min(...r.map(q => q.y)); b.box = [x, y, Math.max(...r.map(q => q.x + q.width)) - x, Math.max(...r.map(q => q.y + q.height)) - y].map(Math.round); }
            }
        } catch (e) { bad++; console.log(shot + ': ' + e.message.split('\n')[0]); }
        await ctx.close();
    } }));
    await browser.close(); server.close();
    fs.writeFileSync(file, JSON.stringify(beats, null, 1));
    console.log(`${todo.length} screens, ${beats.length} beats, ${bad} problem(s)`); process.exit(bad ? 1 : 0);
})();
