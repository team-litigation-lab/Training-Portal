// LSH Devbox, Phone systems (phone-*.js): every page draws at three widths without an error, a broken value, thin text or sideways scrolling; every
// button does something, before and during a call, and every panel saves; the real system is named on its start card only; a wrong answer or a wrong
// entry never counts; the five tasks of each phone can be done through its screens; one score is saved per phone.
// Usage: node .github/scripts/devbox-phone.cjs [phone ...]   (from the repository root; needs `npm i playwright`; SHOTS=folder also takes pictures)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd(), SHOTS = process.env.SHOTS || '', failures = [], fail = m => failures.push(m), rows = [];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x'), body = await new Promise(r => { let b = ''; req.on('data', c => { b += c; }); req.on('end', () => r(b)); });
    const send = o => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return send({ success: true, user: { username: 'phonetest', fullName: 'Lei Abut', userType: 'Trainee', batchId: 'B250926' } });
    if (u.pathname === '/api/sim-results' && req.method === 'POST') rows.unshift(Object.assign({ id: rows.length + 1 }, JSON.parse(body)));
    if (u.pathname.startsWith('/api/')) return send({ success: true, results: rows.slice(0, 1) });
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
const COMMON = ['calls', 'vm', 'text', 'contacts', 'dial', 'set'], PAGES = {
    ring: [...COMMON, 'rec', 'hud', 'park', 'chat-mbell', 'calls-gone', 'vm-gone', 'text-gone', 'contacts-gone'],
    call: ['calls', 'vm', 'text', 'lines', 'contacts', 'set', 'team', 'chat-mayaalvarez', 'calls-gone'],
    octo: [...COMMON, 'team', 'chat-elenawhitmore', 'contacts-gone'],
    line: ['in-main', 'in-intake', 'in-bill', 'in-main-gone', 'calls', 'vm', 'act', 'contacts', 'team', 'chat-mbell', 'dial', 'set', 'flow-main', 'flow-intake'],
    hop: ['inbox', ...COMMON, 'ext', 'chat-mbell'],
    voice: ['all', 'calls', 'vm', 'text', 'contacts', 'dial', 'team', 'chat-priyaraman', 'tasks', 'sched', 'calls-gone'],
    tone: ['calls', 'dial', 'vm', 'text', 'contacts', 'team', 'chat-mbell', 'set'],
    office: [...COMMON, 'team', 'chat-mbell', 'park', 'vr', 'vr-shut', 'vr-hol', 'grp', 'fax'],
    dial: ['desk', ...COMMON, 'chat-mbell'],
    route: ['plan-main', 'plan-new', 'queue', 'hours', 'calls', 'dial', 'vm', 'text', 'contacts', 'team', 'chat-mbell'],
}, NAMES = { 'Nexus Ring': 'ring', 'Nexus Call': 'call', 'Nexus Octo': 'octo', 'Nexus Line': 'line', 'Nexus Hop': 'hop', 'Nexus Voice': 'voice', 'Nexus Tone': 'tone', 'Nexus Office': 'office', 'Nexus Dial': 'dial', 'Nexus Route': 'route' },
    REAL = /ringcentral|openphone|\bquo\b|dialpad|nextiva|8x8|\bzoom\b|vonage|\bgoto\b|ooma|grasshopper/i;
const STEPS = {
    async ring({ take, talk, xfer, go, w, fill, is, tip, says, shot, note, p, lab, st }) {
        await take('rosa'); await shot('call'); await talk('rosa'); await xfer('blind', 'Rebecca Langford'); await is(0, 'a transfer without asking first counted');
        await st(() => { const x = window.CMSLab.state.wk.ring; x.done = []; x.q = ['rosa', 'daniel', 'reyes', 'robo', 'tanya']; });
        await take('rosa'); await talk('rosa'); await xfer('warm', 'Rebecca Langford'); await says(/Put them through/, 'the colleague did not answer'); await shot('ask'); await w('voDone').click(); await is(1, 'warm transfer');
        await take('daniel'); await talk('daniel'); await w('voHold').click(); await w('voPark').click(); await tip(/off hold/, 'a held call was parked'); await w('voHold').click(); await w('voPark').click(); await go('park'); await shot('park'); await w('voPage').click(); await fill({ n: 'Maya Alvarez' }); await w('voGet').click(); await w('voEnd').click(); await is(2, 'park');
        await take('reyes'); await talk('reyes'); await w('voMsg').click(); await fill({ to: 'Gabriel Santoro', ph: '951-555-0100', x: 'Wants two more weeks to answer discovery, by Thursday.' }); await w('voEnd').click(); await is(2, 'a wrong callback number counted');
        await go('calls'); await lab('a[href^="#ring-calls-"]').click(); await w('voMsg').last().click(); await fill({ to: 'Gabriel Santoro', ph: '951-555-0162', x: 'Thomas Reyes wants two more weeks to answer discovery, by Thursday.' }); await is(3, 'message');
        await go('vm'); await lab('.vrw >> text=Siobhan').click(); await w('voPlay').click(); await shot('vm'); await lab('.vac [data-w=voDial]').click(); await talk('siobhan'); await note('Letters needed by December 18.'); await is(3, 'counted before the call ended'); await w('voEnd').click(); await is(4, 'call back');
        await go('set'); await w('voFwd').click(); await fill({ sec: '30', to: 'M. Bell' }); await is(4, 'wrong seconds'); await w('voFwd').click(); await fill({ sec: '10', to: 'M. Bell' }); await is(5, 'forwarding');
    },
    async call({ take, talk, xfer, go, w, fill, is, shot, note, lab, p }) {
        await go('lines'); await shot('lines'); await w('vcLine').click(); await talk('paul'); await w('voMsg').click(); await fill({ to: 'Gabriel Santoro', ph: '888-555-0144', x: 'Wants a statement. Claim CL-20418.' }); await is(0, 'counted before the call ended'); await w('voEnd').click(); await is(1, 'the line');
        await go('calls'); await w('voFil', '[data-v=miss]').click(); await lab('.vrw >> text=Yesenia').click(); await lab('.vac [data-w=voDial]').click(); await talk('yesenia'); await note('Therapy moved to Thursday.'); await shot('notes'); await w('voEnd').click(); await is(2, 'missed call');
        await take('tanya'); await talk('tanya'); await xfer('blind', 'Renata Calder'); await is(3, 'direct transfer');
        await take('robo'); await w('voEnd').click(); await go('calls'); await w('voFil', '[data-v=all]').click(); await lab('.vrw >> text=Unknown').click(); await w('voBlk').click(); await is(4, 'block');
        await go('text'); await lab('.vrw >> text=555-0119').click(); await p.fill('#v-tx', 'You have a great case, we will call you!'); await lab('.vco .go').click(); await is(4, 'a promise counted'); await p.fill('#v-tx', 'Thank you for writing. An attorney will call you today.'); await lab('.vco .go').click(); await shot('sms'); await is(5, 'text');
    },
    async octo({ take, talk, xfer, go, w, fill, is, tip, shot, lab, p }) {
        await take('ana'); await talk('ana'); await go('chat-elenawhitmore'); await p.fill('#v-ch', 'Ana needs an answer before Friday about the weekend.'); await lab('.vco .go').click(); await shot('chat'); await lab('.vhd [data-w=voXf]').click(); await is(1, 'chat and transfer');
        await take('ruth'); await talk('ruth'); await xfer('vm', 'Eleanor Hollister'); await is(2, 'to voicemail');
        await take('nadia'); await w('voRec').click(); await p.click('#lab-dlg footer .go'); if (!await p.evaluate(() => document.getElementById('lab-dlg').open)) fail('octo: recording started without consent'); await fill({ ok: true }); await talk('nadia'); await shot('rec'); await w('voEnd').click(); await is(3, 'recording');
        await go('calls'); await lab('.vrw >> text=Reyes').click(); await w('voCt').click(); await fill({ n: 'Thomas Reyes', co: 'Opposing counsel' }); await is(3, 'no firm'); await go('contacts'); await lab('.vrw >> text=Reyes').click(); await lab('.vac [data-w=voCt]').click(); await fill({ co: 'Kessler & Vine LLP' }); await is(4, 'contact');
        await lab('.vme summary').click(); await w('voMe', '[data-v=Away]').click(); await go('set'); await w('voFwd').click(); await fill({ to: 'C. Ruiz' }); await is(5, 'away');
    },
    async line({ go, w, fill, is, shot, lab, p }) {
        await go('in-main'); await lab('.vrw >> text=Yesenia').click(); await lab('.vsn summary').click(); await w('voSnip', '[data-v="0"]').click(); await lab('.vco .go').click(); await is(0, 'not done yet'); await shot('chat'); await w('vlDone').click(); await is(1, 'reply');
        await go('in-main'); await lab('.vrw >> text=Rosa').click(); await w('vlCm').click(); await fill({ to: 'Rebecca Langford', x: 'Can the buyers bring furniture in before closing?' }); await shot('comment'); await is(2, 'comment');
        await go('in-intake'); await lab('.vrw >> text=555-0119').click(); await lab('.vsi [data-w=voCt]').click(); await fill({ n: 'Nadia Flores', area: 'Personal injury', conf: 'Clear' }); await is(2, 'a wrong conflict status counted'); await lab('.vsi [data-w=voCt]').click(); await fill({ conf: 'Sent to attorney' }); await is(3, 'contact');
        await go('in-main'); await lab('.vrw >> text=Ruth').click(); await w('voSched').click(); await fill({ x: 'Please call our office about your appointment.', d: '2026-12-10', t: '9:00 AM' }); await is(3, 'the wrong day counted'); await w('voSched').click(); await fill({ x: 'Please call our office about your appointment.', d: '2026-12-09', t: '9:00 AM' }); await is(4, 'schedule');
        await go('flow-intake'); await w('vwHrs').click(); await fill({}); await lab('.vad summary').click(); await w('vwAdd', '[data-p=open][data-v=menu]').click(); await fill({ x: 'Thank you for calling.', d1: '1', l1: 'New clients', d2: '1', l2: 'Current clients' }, true); await fill({ d2: '2' }); await shot('flow'); await is(5, 'flow');
    },
    async hop({ go, w, fill, is, shot, lab, p }) {
        await go('ext'); await w('vhX').click(); await fill({ no: '2', n: 'New clients' }, true); await fill({ no: '1', a: 'C. Ruiz', z: 'M. Bell' }); await is(1, 'extension');
        await lab('.vex article:has-text("Billing") [data-w=vhX]').click(); await fill({ a: 'M. Bell' }); await shot('ext'); await is(2, 'billing');
        await go('set'); await w('vhIr').click(); await fill({ on: true, x: 'We will call you back today.' }); await is(2, 'no disclaimer'); await w('vhIr').click(); await fill({ x: 'Sorry we missed you. We will call you back today. This text is not legal advice.' }); await is(3, 'instant response');
        await w('voHrs').click(); await fill({ a: '9:00 AM', z: '5:30 PM' }); await is(4, 'hours');
        await go('calls'); await lab('.vrw >> text=Nadia').click(); await w('voPlay').click(); await shot('listen'); await lab('textarea').fill('Other driver: Wesley Grant. Accident on December 2.'); await lab('textarea').press('Tab'); await is(5, 'recording');
    },
    async voice({ take, talk, go, w, fill, is, shot, note, lab, p }) {
        await go('dial'); await p.fill('#v-dial', '2135550100'); await lab('.vgo').click(); await w('voSub', '[data-v=keys]').click(); await w('voKey', '[data-v="1"]').click(); await w('voKey', '[data-v="2"]').click(); await shot('keys'); await talk('clerk'); await note('Conference January 14 at 8:30 AM, Dept. 34'); await w('voEnd').click(); await is(1, 'clerk');
        await take('grace'); await talk('grace', 1); await w('voSub', '[data-v=add]').click(); await w('voAdd').click(); await w('voMerge').click(); await talk('grace'); await note('Mother has birth and marriage certificates. Send copies.'); await shot('conference'); await w('voEnd').click(); await is(2, 'conference');
        await go('calls'); await lab('.vcd a >> text=Daniel').click(); await w('voFile').click(); await fill({ m: 'okafor' }); await is(3, 'notes on the matter');
        await go('vm'); await lab('.vcd a >> text=Jonah').click(); await w('voVt').click(); await fill({ t: 'Answer Jonah about the online shop', who: 'Priya Raman', due: '2026-12-11' }); await is(4, 'task');
        await go('sched'); await w('voHol').click(); await fill({ n: 'Christmas', a: '2026-12-24', z: '2026-12-23', x: 'Our office is closed. We reopen on Monday, December 28.' }, true); await fill({ z: '2026-12-25' }); await shot('sched'); await is(5, 'closed days');
    },
    async tone({ take, talk, xfer, go, w, fill, is, shot, lab, p }) {
        await take('carla'); await talk('carla'); await w('voMsg').click(); await fill({ to: 'Elena Whitmore', ph: '626-555-0190', x: 'Someone asked for a client’s address. I gave nothing.' }); await w('voEnd').click(); await is(1, 'private');
        await take('daniel'); await talk('daniel'); await xfer('warm', 'Maya Alvarez'); await w('voDone').click(); await is(2, 'attended');
        await go('set'); await w('vtMode', '[data-v=one]').click(); await lab('.vfo li:has-text("My desk") [data-w=vtFol]').click(); await lab('.vfo li:has-text("My desk") [data-w=vtFol]').click(); await lab('.vfo li:has-text("My cell") [data-w=vtFol]').click(); await is(2, 'phones are off');
        for (const n of ['My cell', 'M. Bell']) await lab(`.vfo li:has-text("${n}") [data-w=vtOn]`).click(); await shot('follow'); await is(3, 'follow me');
        await w('vtScr', '[data-v=all]').click(); await is(3, 'every caller'); await w('vtScr', '[data-v=new]').click(); await is(4, 'screening');
        await go('vm'); await lab('.vrw >> text=Rosa').click(); await w('voVf').click(); await fill({ to: 'Rebecca Langford', x: 'Buyers ask about furniture before closing.' }); await is(5, 'forward');
    },
    async office({ take, talk, go, w, fill, is, shot, note, p }) {
        await go('grp'); await w('vfGrp').click(); await fill({ n: 'Intake' }, true); await fill({ s0: true, s1: true }); await is(1, 'group');
        await go('vr'); await w('vfKey', ':not([data-k])').click(); await fill({ d: '0', l: 'New clients' }, true); const g = await p.evaluate(() => window.CMSLab.state.wk.office.grp.at(-1).id); await fill({ d: '1', to: 'g:' + g }); await is(1, 'one key'); await w('vfKey', ':not([data-k])').click(); await fill({ d: '2', l: 'Current clients', to: 'p:M. Bell' }); await shot('keys'); await is(2, 'keys');
        await go('vr-shut'); await w('vfGr').click(); await fill({ x: 'We are closed.' }); await is(2, 'a short greeting'); await w('vfGr').click(); await fill({ x: 'Our office is closed. We open at 9:00 AM. Please leave your name and number.' }); await is(3, 'after hours');
        await take('owen'); await talk('owen'); await note('Criminal case. Referred him to the State Bar.'); await w('voEnd').click(); await is(4, 'referral');
        await go('fax'); await w('vfFax').click(); await fill({ to: '951-555', n: 'Inland Records Department', cv: 'Confidential. If you got this in error, call us.' }, true); await fill({ to: '951-555-0188' }); await shot('fax'); await is(5, 'fax');
    },
    async dial({ take, talk, xfer, go, w, fill, is, tip, shot, lab, p }) {
        await go('calls'); await lab('.vrw >> text=Clerk').click(); await w('vdShr').click(); await fill({ to: 'Victoria Ashford' }); await is(0, 'the wrong date was shared'); await w('vdSum').click(); await fill({ s: 'The clerk confirmed the conference on January 14 at 8:30 AM.' }); await w('vdShr').click(); await fill({ to: 'Victoria Ashford' }); await shot('recap'); await is(1, 'recap');
        const wrap = async (i, x) => { await go('desk'); if (i === 0) { await lab('.vwu .go').click(); await tip(/Choose how/, 'a wrap-up with no outcome was saved'); await shot('wrap'); } await lab('#wd-' + i).check(); await p.fill('#wd-x', x); await lab('.vwu .go').click(); };
        await go('desk'); await w('vdOn').click(); await take('nadia'); await talk('nadia'); await shot('live'); await w('voEnd').click(); await wrap(0, 'Other driver: Wesley Grant.'); await is(2, 'intake');
        await take('owen'); await talk('owen'); await w('voEnd').click(); await wrap(2, 'Gave him the State Bar service.'); await is(3, 'referral');
        await take('ana'); await talk('ana'); await xfer('warm', 'Elena Whitmore'); await w('voDone').click(); await is(3, 'no wrap-up'); await wrap(1, 'Needs an answer before Friday.'); await is(4, 'client');
        await lab('.vdu summary').click(); await w('vdOff', '[data-v=Lunch]').click(); await shot('off'); await is(5, 'lunch');
    },
    async route({ go, w, fill, is, says, shot, lab, p }) {
        await go('plan-main'); await w('vwHrs').click(); await fill({ a: '8:30 AM', z: '5:30 PM' }); await is(1, 'hours');
        await lab('.vad summary').click(); await w('vwAdd', '[data-p=open][data-v=menu]').click(); await fill({ x: 'Press 1 if you are a new client, or 2 if you are a current client.', l1: 'New clients', t1: 'C. Ruiz', l2: 'Current clients', t2: 'M. Bell' }); await is(1, 'the menu comes second'); await w('vwUp').click(); await is(2, 'menu');
        await w('vwEd', '[data-p=shut]').click(); await fill({ x: 'Our office is closed. Please leave your name and number.' }); await is(3, 'after hours');
        await w('vwTest').click(); await fill({ day: 'Saturday', time: '10:00 AM' }); await says(/office is closed[\s\S]*voicemail/i, 'the test call did not reach voicemail'); await shot('test'); await is(4, 'test');
        await go('queue'); await w('vqEd').click(); await fill({ max: '3', wrap: '60', s0: true }); await shot('queue'); await is(5, 'queue');
    },
};
const ASKED = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PAGES);
(async () => {
    await new Promise(r => server.listen(0, r));
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const open = async (width, height = 850) => {
        const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: SHOTS ? 2 : 1 }); if (!SHOTS) await ctx.route(x => x.hostname !== 'localhost', r => r.abort());
        const p = await ctx.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => fail(`page error at ${p.url().split('#')[1] || 'start'}: ${e.message}`));
        await p.goto(`http://localhost:${server.address().port}/devbox/index.html`, { waitUntil: 'load', timeout: 30000 }); await p.waitForSelector('#lab .gcards[data-g=phone]', { state: 'attached' });
        // the pages of a tool, with one open row, card or item of each board
        await p.evaluate(P => { window.pagesOf = async k => { const out = [], add = h => out.includes(h) || out.push(h); for (const x of P[k]) { add(k + '-' + x); location.hash = k + '-' + x; await new Promise(r => setTimeout(r, 6)); const a = [...document.querySelectorAll(`#lab main a[href^="#${k}-${x}-"]`)].map(e => e.hash.slice(1)); if (a[0]) { add(a[0]); add(a[a.length >> 1]); } } return out; }; }, PAGES); return p;
    };
    // three tools at a time, so that a small computer keeps up
    for (let b = 0; b < ASKED.length; b += 3) { const TOOLS = ASKED.slice(b, b + 3);
    // 1. every page at three widths
    const draw = Promise.all([1360, 700, 375].map(async w => {
        const p = await open(w); for (const k of TOOLS) {
            const bad = await p.evaluate(async ([k, real]) => {
                const out = [], lab = document.getElementById('lab'), wait = () => new Promise(r => setTimeout(r, 6)), re = new RegExp(real, 'i');
                const look = h => {
                    if (document.documentElement.scrollWidth > innerWidth + 1) out.push(h + ' scrolls sideways');
                    if (/undefined|NaN|\[object|not acted out/.test(lab.innerText)) out.push(h + ' shows a broken value');
                    for (const e of lab.querySelectorAll('.appw *')) if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && e.checkVisibility()) { const t = getComputedStyle(e); if (parseFloat(t.fontSize) < 12.5 || +t.fontWeight < 700) { out.push(`${h}: small or thin text "${e.textContent.trim().slice(0, 30)}" (${t.fontSize}, ${t.fontWeight})`); break; } }
                    for (const q of ['.vtp>*', '.vrl>*', '.vtt nav>*', '.vsg>*', '.vztb>*', '.vtb>*', '.vhd>*', '.vhh>*', '.vct>*', '.vch>*', '.vrw>*', '.vob>*', '.vcd>*']) { const r = [...lab.querySelectorAll(q)].filter(e => e.checkVisibility()); r.forEach((e, i) => { const x = e.getBoundingClientRect(), y = r[i + 1]?.getBoundingClientRect(); if (y && Math.abs(x.top - y.top) < 2 && y.left < x.right - 1) out.push(`${h}: "${e.innerText.trim()}" is overlapped`); }); }
                    const c = lab.querySelector('.appw').cloneNode(true); c.querySelectorAll('.like').forEach(e => e.remove()); const n = re.exec(c.innerHTML); if (n) out.push(`${h} names the real system (${n[0]})`);
                };
                for (const h of await window.pagesOf(k)) { location.hash = 'start'; await wait(); location.hash = h; await wait(); look(h); }
                // the call window: ringing, live, with each panel of its own, and unanswered
                const L = window.CMSLab, snap = JSON.stringify(L.state.wk[k]), step = async (n, q) => { const e = lab.querySelector('.wk ' + q); if (!e) return; e.click(); await wait(); look(n); if (document.getElementById('lab-dlg').open) document.getElementById('lab-dlg').close(); };
                location.hash = 'start'; await wait(); location.hash = k; await wait(); await step('on duty', '[data-w=vdOn]'); await step('ringing', '[data-w=voNext]'); await step('answered', '[data-w=voAns]');
                for (const v of ['keys', 'xfer', 'add', 'note']) await step('call, ' + v, `[data-w=voSub][data-v=${v}]`);
                await step('call, transfer', '[data-w=voSub][data-v=xfer]'); await step('call, asking', '[data-w=voXf][data-v=warm]'); await step('call, back', '[data-w=voStay]'); await step('ended', '[data-w=voEnd]'); await step('wrap-up', '#wd-1'); L.state.wk[k] = JSON.parse(snap);
                return out;
            }, [k, REAL.source]); bad.slice(0, 10).forEach(b => fail(`[${w}] ${b}`));
        } await p.context().close();
    }));
    // 2. every button, and every panel filled in and saved
    const press = Promise.all(TOOLS.map(async k => { const p = await open(1360), bad = await p.evaluate(async k => {
        const out = new Set(), seen = new Set(), L = window.CMSLab, all = (s, e = document) => [...e.querySelectorAll(s)], wait = () => new Promise(r => setTimeout(r, 4)), dlg = document.getElementById('lab-dlg'), toast = document.getElementById('lab-toast');
        HTMLAnchorElement.prototype.click = new Proxy(HTMLAnchorElement.prototype.click, { apply: (f, t, a) => t.download ? 0 : Reflect.apply(f, t, a) }); window.print = () => { toast.innerHTML = 'printed'; };
        const pages = await window.pagesOf(k); location.hash = k; await wait(); const quiet = JSON.stringify(L.state.wk); const ON = k === 'dial' ? { duty: 1 } : {}, C1 = window.CMS_CALLS.ruth;
        // (once as it opens, then on the first page with a call ringing, live, asking a colleague, adding someone, and at a voicemail)
        const call = o => ({ ...JSON.parse(quiet), [k]: { ...JSON.parse(quiet)[k], ...ON, call: { k: 'ruth', n: C1.n, ph: C1.ph, m: C1.m, dir: 'in', st: 'live', t0: Date.now(), step: 1, said: [[0, C1.s[0]]], keys: '', note: '', ...o } } });
        const WAYS = [[pages, JSON.parse(quiet)], ...[{ st: 'ring' }, {}, { sub: 'keys' }, { sub: 'xfer' }, { sub: 'note' }, { sub: 'add' }, { sub: 'ask', ask: 'M. Bell', askok: 1, hold: true }, { sub: 'add2', add: 'M. Bell', hold: true }, { st: 'vm', k: '' }].map(o => [[k === 'dial' ? 'dial-desk' : k + '-calls'], call(o)])];
        for (const [pages, state] of WAYS) { if (state[k].call) seen.clear(); const start = JSON.stringify(state), back = async h => { L.state.wk = JSON.parse(start); history.replaceState(null, '', '#' + h); dispatchEvent(new HashChangeEvent('hashchange')); await wait(); };
        for (const h of pages) {
            await back(h); const got = {};
            for (const x of all('#lab .appw .wk [data-a]').map(e => ({ ...e.dataset }))) {
                const { w, v, k: kk, a } = x, id = [h.split('-')[1], h.split('-').length, a, w, v && v.length < 9 ? v : '', kk].join('|'); if (seen.has(id) || (got[w || a] = (got[w || a] || 0) + 1) > 5) continue; seen.add(id);
                await back(h); const e = all('#lab .appw .wk [data-a]').find(e => Object.keys(x).every(k => e.dataset[k] === x[k])); if (!e || e.disabled || e.getAttribute('aria-pressed') === 'true') continue;
                const name = `${h}, ${w || a}, ${(e.textContent.trim() || e.title || e.getAttribute('aria-label') || '').slice(0, 40)}`, look = () => JSON.stringify(L.state) + location.hash + document.getElementById('lab-app').innerHTML, before = look(), at = document.activeElement; toast.innerHTML = '';
                e.click(); await wait();
                for (let n = 0; n < 3 && dlg.open && dlg.querySelector('form'); n++) {
                    for (const i of all('input,textarea,select', dlg)) if (i.type === 'checkbox') i.checked = true; else if (i.type === 'radio') continue; else if (!i.value) { if (i.tagName === 'SELECT') i.selectedIndex = Math.min(1, i.options.length - 1); else i.value = /such as (45m|2h)/.test(i.closest('label')?.innerText) ? '45m' : { date: '2026-12-20', number: '10', time: '10:00', email: 'a@example.com', tel: '(951) 555-0100' }[i.type] || 'Practice entry'; }
                    const was = dlg.innerHTML, go = dlg.querySelector('footer .go'); if (!go) break; go.click(); await wait(); await wait(); if (dlg.open && dlg.innerHTML === was) { out.add(name + ': the panel would not save, ' + toast.innerText); break; }
                }
                if (/undefined|\bNaN\b|\[object/.test(document.getElementById('lab-app').innerText + toast.innerText + dlg.innerText)) out.add(name + ' shows a broken value');
                if (!dlg.open && !toast.innerText && look() === before && document.activeElement === at) out.add(name + ' does nothing'); if (dlg.open) dlg.close();
            }
            if (state[k].call) continue; await back(h); for (const a of all(`#lab .appw .wk a[href^="#${k}"]`).map(e => e.hash)) { if (seen.has(a)) continue; seen.add(a); location.hash = a; await wait(); if (!document.querySelector('#lab .wk').innerText.trim()) out.add(a + ' is empty'); }
        } }
        return [...out];
    }, k); bad.slice(0, 14).forEach(fail); await p.context().close(); }));
    // 3. the five tasks of each tool, through its screens; wrong entries count for nothing
    const practice = Promise.all(TOOLS.map(async k => {
        const p = await open(1366, 820), lab = s => p.locator('#lab .wk ' + s).first(), name = await p.evaluate(k => window.CMSLab.SYS?.[k]?.name || '', k);
        const wait = () => p.waitForTimeout(50), go = async h => { await p.evaluate(h => location.hash === '#' + h || new Promise(r => { addEventListener('hashchange', () => setTimeout(r, 20), { once: true }); location.hash = h; }), k + '-' + h); }, w = (q, x = '') => lab(`[data-w="${q}"]${x}`);
        // fill(values, true) expects the panel to refuse them and stay open
        const fill = async (o, no) => { for (const [f, v] of Object.entries(o)) { const e = p.locator('#px-' + f), t = await e.evaluate(x => x.type); if (t === 'select-one') await e.selectOption(v); else if (t === 'checkbox') await e.setChecked(v); else await e.fill(v); } await p.click('#lab-dlg footer .go'); await wait(); const up = await p.evaluate(() => document.getElementById('lab-dlg').open); if (up !== !!no) fail(`${k}: a panel ${no ? 'took a wrong entry' : 'did not save'}: ${JSON.stringify(o)}`); };
        const st = (f, a) => p.evaluate(f, a), is = async (n, why) => { const g = await st(k => (window.CMSLab.state.did[k] || []).length, k); if (g !== n) fail(`${k}: ${g} tasks done, expected ${n}: ${why}`); };
        const says = async (re, why) => { const t = await p.innerText('#lab .wk'); if (!re.test(t)) fail(`${k}: ${why}`); }, tip = async (re, why) => { const t = await p.innerText('#lab-toast'); if (!re.test(t)) fail(`${k}: ${why}, it said "${t}"`); };
        const shot = async n => { if (!SHOTS) return; await st(() => { document.getElementById('lab-toast').hidden = true; }); await p.mouse.move(5, 5); await p.waitForTimeout(500); await p.screenshot({ path: `${SHOTS}/${k}-${n}.png` }); };
        const CALL = c => p.evaluate(c => window.CMS_CALLS[c], c), note = async t => { if (!await p.locator('#v-note').count()) await w('voSub', '[data-v=note]').click(); await p.fill('#v-note', t); await p.locator('#v-note').press('Tab'); await wait(); };
        // the wanted caller rings, sooner or later: the others are sent to voicemail
        const take = async c => { const n = (await CALL(c)).ph; if (k === 'dial') await go('desk'); for (let i = 0; i < 9; i++) { await w('voNext').click(); await wait(); if (await p.evaluate(([k, c]) => window.CMSLab.state.wk[k].call.k === c, [k, c])) { await w('voAns').click(); return wait(); } await w('voDec').click(); if (k === 'dial' && await p.locator('.vwu').count()) { await p.click('#wd-3'); await lab('.vwu .go').click(); } } fail(`${k}: ${c} (${n}) never rang`); };
        // every wrong answer is tried first, and must not move the call on; then the right one
        const talk = async (c, turns = 99) => { const s = (await CALL(c)).s; for (let i = 0; i < turns; i++) { const at = await p.evaluate(k => window.CMSLab.state.wk[k].call.step, k), l = s[at]; if (!Array.isArray(l)) return; for (const [j, r] of l.entries()) if (r[0] !== '+') { await w('voSay', `[data-i="${j}"]`).click(); if (await p.evaluate(k => window.CMSLab.state.wk[k].call.step, k) !== at) return fail(`${k}: a wrong answer moved the call on: ${r}`); } await w('voSay', `[data-i="${l.findIndex(r => r[0] === '+')}"]`).click(); await wait(); } };
        const xfer = async (how, n) => { await w('voSub', '[data-v=xfer]').click(); await w('voXf', `[data-v=${how}][data-n="${n}"]`).click(); await wait(); };
        await p.evaluate(k => new Promise(r => { addEventListener('hashchange', () => setTimeout(r, 20), { once: true }); location.hash = k; }), k); try { await STEPS[k]({ p, lab, w, go, fill, st, is, says, tip, shot, wait, take, talk, xfer, note }); } catch (e) { fail(`${k}: the practice stopped: ${String(e.stack).split('\n').filter(l => /Error|waiting for|STEPS|Object\./.test(l)).slice(0, 5).join(' ')}`); }
        for (let i = 0; i < 40 && !rows.some(r => r.k === k && r.score); i++) { rows.forEach(r => { r.k = r.k || NAMES[r.scenario]; }); await p.waitForTimeout(100); }
        const mine = rows.filter(r => r.k === k); if (mine.length !== 1 || mine[0].score !== 100 || mine[0].simulator !== 'LSH Devbox') fail(`${k}: expected one saved score of 100, got ${JSON.stringify(mine.map(r => [r.scenario, r.score]))}`);
        await p.context().close();
    }));
    await Promise.all([draw, press, practice]); }
    await browser.close(); server.close();
    if (failures.length) { console.error('LSH Devbox, phone systems:\n - ' + failures.join('\n - ')); process.exit(1); }
    console.log(`LSH Devbox, phone systems (${ASKED.join(', ')}): every page, button, task and score passed.`);
})().catch(e => { console.error(failures.join('\n')); console.error(e); process.exit(1); });
