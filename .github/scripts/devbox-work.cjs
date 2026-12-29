// LSH Devbox, Work management and team tools (work-*.js): every page draws at three widths without an error, a broken value, thin text or
// sideways scrolling; every button does something and every panel saves; the real system is named on its start card only; a wrong entry
// never counts; the five tasks of each tool can be done through its screens; one score is saved per tool.
// Usage: node .github/scripts/devbox-work.cjs [tool ...]   (from the repository root; needs `npm i playwright`; SHOTS=folder also takes pictures)
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.cwd(), SHOTS = process.env.SHOTS || '', failures = [], fail = m => failures.push(m), rows = [];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x'), body = await new Promise(r => { let b = ''; req.on('data', c => { b += c; }); req.on('end', () => r(b)); });
    const send = o => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return send({ success: true, user: { username: 'worktest', fullName: 'Lei Abut', userType: 'Trainee', batchId: 'B250926' } });
    if (u.pathname === '/api/sim-results' && req.method === 'POST') rows.unshift(Object.assign({ id: rows.length + 1 }, JSON.parse(body)));
    if (u.pathname.startsWith('/api/')) return send({ success: true, results: rows.slice(0, 1) });
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
const PAGES = {
    cards: ['b-tasks', 'b-cases', 'b-intake', 'b-tasks-in1', 'home', 'find', 'auto-tasks', 'b-gone'],
    grid: ['home', 'mine', 'space', 'find', 'feed', 'b-tasks', 'b-cases', 'b-records', 'auto-tasks', 'b-gone'],
    pages: ['home', 'p-home', 'p-naming', 'p-calls', 'p-meet', 'p-todo', 'p-quick', 'p-tasks', 'p-matters', 'full-mbrennan', 'p-matters-mbrennan', 'p-gone'],
    projects: ['home', 'my', 'inbox', 'rep', 'find', 'p-work', 'p-sign', 'p-office', 'p-gone'],
    spaces: ['home', 'inbox', 'mine', 'l-all', 'l-tasks', 'l-inq', 'l-office', 'doc', 'doc-d1', 'dash', 'time', 'find', 'l-gone'],
    channels: ['c-general', 'c-cases', 'c-dates', 'c-intake', 'c-delgado', 'c-random', 'c-d_mbell', 'c-d_cruiz', 'c-d_priyaraman', 'dms', 'act', 'later', 'files', 'find', 'ppl', 'all', 'c-gone'],
}, REAL = /trello|atlassian|monday\.com|notion|asana|clickup|slack/i;
const STEPS = {
    async cards({ p, lab, w, go, fill, st, is, says, tip, shot, idOf, wait }) {
        await go('b-tasks'); await shot('board');
        await lab('.cadd[data-l=todo]').click(); await p.fill('#c-new', 'Book an interpreter for the medical exam by Friday'); await lab('.cnew .go').click(); await wait(); await tip(/Dec 11/, 'the due date was not read from the title'); await is(0, 'a card with no label');
        let i = await idOf('', 'Book an interpreter'); await go('b-tasks-' + i); await lab('.cad>[data-w=clab]').click(); const n = await st(() => [...document.querySelectorAll('#lab-dlg label')].findIndex(l => /Immigration/.test(l.textContent))); await fill({ ['x' + n]: true }); await is(1, 'the interpreter card');
        i = await idOf('', 'notary and two witnesses'); await go('b-tasks-' + i); await lab('.cad>[data-w=cck]').click(); await fill({ n: 'Confirm' });
        for (const t of ['Notary', 'First witness', 'Second witness']) { await p.fill('.cia input', t); await p.press('.cia input', 'Enter'); await wait(); } await is(1, 'nothing ticked'); await lab('.cit input').check(); await wait(); await is(2, 'the checklist'); await says(/33%/, 'the checklist bar is wrong'); await shot('card');
        i = await idOf('', 'Harborline payoff'); await go('b-tasks-' + i); await p.fill('#c-c', 'Second message left, no call back yet.'); await lab('.ccm form .go').click(); await wait(); await w('cmove').click(); await fill({ to: 'tasks/wait' }); await is(2, 'a comment that mentions nobody');
        await lab('.ccm .cmn summary').click(); await w('cment', '[data-n="Rebecca Langford"]').click(); await p.locator('#c-c').pressSequentially('the bank has not called back about the payoff.'); await lab('.ccm form .go').click(); await wait(); await is(3, 'the mention');
        await go('b-tasks'); await p.locator('#lab [data-drag="card:in1"]').dragTo(p.locator('#lab [data-drop="card:tasks/week"] header')); await wait(); if (await st(() => window.CMSLab.state.wk.cards.c.find(c => c.id === 'in1').l) !== 'week') fail('cards: the Inbox card could not be dragged'); await is(3, 'no member yet'); await go('b-tasks-in1'); await lab('.cad>[data-w=cmem]').click(); await fill({ x1: true }); await is(4, 'the Inbox card');
        await go('auto-tasks'); await w('crnew').click(); await fill({ ev: 'move', l: 'done', ac: 'to:done' }).catch(() => 0); await tip(/already in/, 'a rule that moves a card to its own list was allowed'); await fill({ ac: 'complete' }); await is(4, 'a rule that has not run'); await shot('rule');
        i = await idOf('', 'proof of service'); await go('b-tasks-' + i); await w('cmove').click(); await fill({ to: 'tasks/done' }); await is(5, 'the rule'); if (!await st(i => window.CMSLab.state.wk.cards.c.find(c => c.id === i).done, i)) fail('cards: the rule did not mark the card complete');
        await go('b-tasks'); await lab('.cfl summary').click(); await p.selectOption('#cf-lab', 'immigration'); await wait(); await says(/\d of \d/, 'the filter does not show how many cards match'); await w('cfx').click();
        for (const v of ['table', 'cal', 'time', 'dash']) { await lab('.cbr .lft summary').click(); await w('cview', `[data-v=${v}]`).click(); await wait(); await shot('view-' + v); } await lab('.cbr .lft summary').click(); await w('cview', '[data-v=board]').click();
        await w('cpan', '[data-k=planner]').click(); await wait(); await shot('planner'); await go('b-cases'); await shot('pipeline');
    },
    async grid({ p, lab, w, go, fill, st, is, says, tip, shot, idOf, wait }) {
        await go('b-tasks'); await shot('board');
        let i = await idOf('records', 'Arlington'); await go(`b-records-${i}-files`); await says(/Arlington.*68\.50|invoice/i, 'the invoice is not in the Files tab');
        const cost = `#lab .gpl input[data-w], #lab .gpl [id^="gc-${i}-cost"]`; await p.locator(cost).last().fill('sixty'); await p.locator(cost).last().press('Enter'); await wait(); await tip(/Enter a number/, 'a word was taken as a cost');
        const pick = async v => { await lab('.gpl .gst summary').click(); await lab(`.gpl [data-w=gset][data-v="${v}"]`).click(); await wait(); };
        await p.locator(cost).last().fill('86.50'); await p.locator(cost).last().press('Tab'); await pick('Invoice to Pay'); await is(0, 'the wrong amount'); await p.locator(cost).last().fill('$68.50'); await p.locator(cost).last().press('Tab'); await wait(); await is(1, 'the invoice'); await go('b-records'); await says(/\$68\.50/, 'the sum under the group is wrong'); await shot('records');
        i = await idOf('tasks', 'Bluegate offer'); await go(`b-tasks-${i}`); await lab('.guf .menu summary').click(); await w('gment', '[data-n="Gabriel Santoro"]').click(); await p.locator('#g-u').pressSequentially('the offer is logged.'); await lab('.guf .go').click(); await wait(); await is(1, 'no date in the update');
        await lab('.guf .menu summary').click(); await w('gment', '[data-n="Gabriel Santoro"]').click(); await p.locator('#g-u').pressSequentially('the offer is logged. The demand expires December 14.'); await lab('.guf .go').click(); await wait(); await is(2, 'the update'); await shot('item');
        await go('b-tasks'); await p.fill('#ga-next', 'Proofread the Halvorsen answer'); await p.press('#ga-next', 'Enter'); await wait(); await is(2, 'no owner or date'); i = await idOf('tasks', 'Proofread'); const row = p.locator(`#lab tr[data-drag="gitem:${i}"]`); await row.locator('.gpe summary').click(); await row.locator('[data-n="M. Bell"]').check(); await wait(); await row.locator('input[type=date]').fill('2026-12-21'); await row.locator('input[type=date]').press('Tab'); await wait(); await is(3, 'the new task');
        await go('auto-tasks'); await w('gau').click(); await fill({ c: 'st|Done', ac: 'g:done' }); await is(3, 'an automation that has not run'); await shot('automation'); await go('b-tasks'); i = await idOf('tasks', 'proof of service'); const r2 = p.locator(`#lab tr[data-drag="gitem:${i}"]`); await r2.locator('.gst summary').first().click(); await shot('status'); await r2.locator('[data-v="Done"]').click(); await wait(); await is(4, 'the automation'); if (await st(i => window.CMSLab.state.wk.grid.bd.find(b => b.id === 'tasks').it.find(x => x.id === i).g, i) !== 'done') fail('grid: the finished task did not move');
        await lab('.gfm summary').click(); await lab('.gfm [data-v="High"]').check(); await wait(); await shot('filter'); await is(4, 'a filter that is not saved'); await lab('.gfm [data-w=gsav]').click(); await fill({ n: 'High Priority' }); await is(5, 'the saved view'); await shot('view');
        for (const v of ['v2', 'v3']) { await w('gview', `[data-v=${v}]`).click(); await wait(); await shot(v); } await go('b-cases'); await shot('cases'); await go('home'); await shot('home'); await go('mine'); await shot('mine');
    },
    async pages({ p, lab, w, go, fill, st, is, says, tip, shot, idOf, wait }) {
        await go('home'); await shot('home'); await go('p-home'); await shot('firm');
        await go('p-meet'); await shot('meeting'); const block = t => p.locator('#lab .nb', { hasText: t }).last();
        // one by typing [] in front, one from the block menu, one from the slash menu
        await block('Log the Bluegate').locator('.ntx').click(); await p.keyboard.press('Home'); await p.keyboard.type('[] '); await wait(); if (!await block('Log the Bluegate').locator('input[type=checkbox]').count()) fail('pages: [] did not make a to-do');
        await block('certified death certificate for').hover(); await block('certified death certificate for').locator('.nhm>summary').click(); await block('certified death certificate for').locator('.sub>summary').first().click(); await shot('turn'); await block('certified death certificate for').locator('[data-w=nturn][data-v=todo]').click(); await wait(); await is(0, 'two of three to-dos');
        await block('bond waivers').locator('.ntx').click(); await p.keyboard.press('End'); await p.keyboard.type(' /to'); await wait(); await shot('slash'); await p.keyboard.press('Enter'); await wait(); await p.keyboard.type('practice'); await block('bond waivers').hover(); await block('bond waivers').locator('.nhm>summary').click(); await block('bond waivers').locator('.sub>summary').first().click(); await block('bond waivers').locator('[data-w=nturn][data-v=todo]').click(); await wait(); await is(1, 'the three to-dos'); if (await p.locator('#lab .k-todo').count() < 4) fail('pages: the slash menu did not add a to-do');
        let i = await idOf('tasks', 'certified copy of the death certificate'); await go('p-tasks-' + i); await lab('.npk [aria-label^="Status"]').click(); await lab('.npk [data-v="In progress"]').click(); await wait(); await is(1, 'nobody added'); await lab('.npk [aria-label^="Assignee"]').click(); await lab('.npk [data-n="M. Bell"]').check(); await wait(); await is(2, 'the properties'); await shot('peek');
        await go('p-tasks'); await w('nvadd').click(); await fill({ ty: 'board', n: 'By Status', g: 'st' }); await is(2, 'grouped by the wrong property'); await w('nvadd').click(); await fill({ ty: 'board', n: 'By Priority', g: 'pri' }); await is(3, 'the board view'); await shot('board');
        await go('p-naming'); await block('Demand letter.pdf').locator('.ntx').click(); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.type('Delgado payoff.pdf'); await is(3, 'a name that breaks the rule'); await p.keyboard.press('Shift+Home'); await p.keyboard.type('2026-12-08 - Delgado - Harborline payoff statement.pdf'); await p.keyboard.press('Enter'); await wait(); await is(4, 'the file name'); await shot('naming');
        await go('p-matters-mbrennan'); await p.fill('#n-c-mbrennan', 'Please do not call her back until the attorney decides.'); await lab('.npk .ncs form button:text("Send")').click(); await wait(); await is(4, 'a comment that mentions nobody'); await lab('.npk .ncs form summary').click(); await w('nment', '[data-n="Eleanor Hollister"]').click(); await p.locator('#n-c-mbrennan').pressSequentially('who should call Denise Farrell back? Nothing was shared.'); await p.keyboard.press('Enter'); await wait(); await is(5, 'the comment'); await shot('matter');
        await go('p-matters'); await shot('matters'); await w('nview', '[data-v=v2]').click(); await shot('gallery');
        await go('p-quick'); await lab('.ntx').click(); await p.keyboard.press('Home'); await p.keyboard.press('Shift+End'); await wait(); await p.keyboard.press('End'); await p.keyboard.type(' @reb'); await wait(); await p.keyboard.press('Enter'); await says(/@Rebecca Langford/, 'the @ menu did not add a person');
    },
    async projects({ p, lab, w, go, fill, st, is, says, tip, shot, idOf, wait }) {
        await go('home'); await shot('home'); await go('p-work'); await shot('list');
        let i = await idOf('', 'Draft the answer shell'); const recs = await idOf('', 'purchase order and recall records'); await go('p-work-' + i); await lab('[data-w=pdep]:visible').click(); await fill({ k: 'ing', x: recs }); await is(0, 'the dependency the wrong way round'); await lab('.ppn .pde [data-x]').click().catch(() => 0); await go('p-work-' + recs); await w('pdepx').click(); await wait();
        await go('p-work-' + i); await lab('[data-w=pdep]:visible').click(); await fill({ k: 'by', x: recs }); await is(1, 'the dependency'); await says(/Blocked by/, 'the task does not say it is blocked'); await shot('blocked');
        i = await idOf('', 'trust replenishment notice'); await go('p-work-' + i); await lab('.ppn header .menu summary').click(); await w('ptype').click(); await wait(); await is(1, 'an approval with nobody chosen'); await lab('.ppb .wone summary').click(); await lab('.ppb [data-w=pwho][data-n="Elena Whitmore"]').click(); await wait(); await is(2, 'the approval'); await shot('approval');
        i = await idOf('', 'bond waivers'); await go('p-work-' + i); for (const n of ['Patrick Brennan', 'Liam Brennan', 'Nora Brennan']) { await is(2, 'a missing heir'); await p.fill('#p-sb', n); await p.press('#p-sb', 'Enter'); await wait(); } await is(3, 'the subtasks'); await shot('subtasks');
        await go('p-sign'); await shot('signing'); await w('pstat').click(); await fill({ k: 'risk', t: 'Friday’s signing', x: 'Everything is fine.' }); await is(3, 'a status with no reason'); await w('pstat').click(); await fill({ k: 'risk', t: 'Friday’s signing', x: 'One witness is out sick. M. Bell is looking for another.' }); await is(4, 'the status update'); await w('pview', '[data-v=over]').click(); await wait(); await shot('overview');
        await go('my'); i = await idOf('', 'electronic I-94'); await p.locator(`#lab select[data-i="${i}"]`).selectOption('today'); await is(4, 'one of two tasks'); i = await idOf('', 'DE-111 petition'); await p.locator(`#lab select[data-i="${i}"]`).selectOption('today'); await wait(); await is(5, 'My Tasks'); i = await p.locator('#lab tr[data-drag^="pmy:"]').evaluateAll(l => l.map(e => e.dataset.drag.slice(4)).find((x, i, a) => window.CMSLab.state.wk.projects.t.find(t => t.id === a[i + 1])?.my === 'today')); await p.locator(`#lab tr[data-drag="pmy:${i}"]`).dragTo(p.locator('#lab [data-drop="pmy:today"] tr[data-drag]').first()); await wait(); if (await st(i => window.CMSLab.state.wk.projects.t.find(t => t.id === i).my, i) !== 'today') fail('projects: a task could not be dragged to another section'); await lab('[data-drop="pmy:today"]').scrollIntoViewIfNeeded(); await shot('mine');
        await go('p-work'); for (const v of ['board', 'time', 'cal', 'dash']) { await w('pview', `[data-v=${v}]`).click(); await wait(); await shot(v); } await w('pview', '[data-v=board]').click(); await lab('details:has([data-w=prule]) summary').click(); await w('prule').click(); await fill({ s: 'done', a: 'done' }); i = await idOf('', 'proof of service'); await p.locator(`#lab [data-drag="ptask:${i}"]`).dragTo(p.locator('#lab section[data-drop="ptask:done"] header')); await wait(); if (!await st(i => window.CMSLab.state.wk.projects.t.find(t => t.id === i).d, i)) fail('projects: the rule did not run');
    },
    async spaces({ p, lab, w, go, fill, st, is, says, tip, shot, idOf, wait }) {
        await go('home'); await shot('home'); await go('l-tasks'); await shot('list');
        let i = await idOf('', 'electronic I-94'); await go('l-tasks-' + i); await w('stime').click(); await fill({ m: 'a while', x: 'Downloaded Ana’s I-94' }); await tip(/45m/, 'a time in words was taken'); await fill({ m: '45m' }); await is(0, 'time that is not billable'); await w('stime').click(); await fill({ m: '0:45', x: 'Downloaded and saved Ana’s I-94', b: true }); await is(1, 'the time entry'); await shot('time');
        i = await idOf('', 'one of the full package'); await go('l-tasks-' + i); await lab('.smn dl [aria-label^=Status], .smn dl [title^=Status]').click(); await lab('.smn [data-w=sst][data-v=rev]').click(); await wait(); await is(1, 'nobody added'); await lab('.smn [title^=Assignees]').click(); await lab('.smn [data-n="Eleanor Hollister"]').check(); await wait(); await is(2, 'the review'); await shot('task');
        i = await idOf('', 'title exceptions'); await go('l-tasks-' + i); await lab('.smn [title^=Priority]').click(); await lab('.smn [data-w=spri][data-v=Urgent]').click(); await wait(); await is(2, 'the old due date'); await p.locator('.smn input[data-wc=sdue]').fill('2026-12-08'); await p.locator('.smn input[data-wc=sdue]').press('Tab'); await wait(); await is(3, 'the urgent task');
        await go('l-office'); await w('sview', '[data-v=chat]').click(); await wait(); await shot('chat'); await w('scht').click(); await fill({ n: 'Order a toner cartridge for the second floor printer', w: 'C. Ruiz', u: '2026-12-10' }); await is(4, 'the task from the chat');
        await go('l-tasks'); await w('screate', '.sbk').click(); await fill({ n: 'Check for court notices', r: 'day' }); await tip(/due date/, 'a repeating task with no date was taken'); await fill({ u: '2026-12-09' }); await is(5, 'the repeating task'); i = await idOf('', 'Check for court notices');
        await go('l-tasks-' + i); await lab('.smn dl [title^=Status]').click(); await lab('.smn [data-w=sst][data-v=done]').click(); await wait(); if (!await st(() => window.CMSLab.state.wk.spaces.t.some(t => /court notices/.test(t.n) && t.s === 'open' && t.due === '2026-12-10'))) fail('spaces: the task did not come back the next working day');
        await go('l-tasks'); for (const v of ['board', 'cal', 'gantt']) { await w('sview', `[data-v=${v}]`).click(); await wait(); await shot(v); } await go('dash'); await shot('dash'); await go('time'); await says(/45m/, 'the timesheet does not show the entry'); await shot('sheet');
    },
    async channels({ p, lab, w, go, fill, st, is, says, tip, shot, idOf, wait }) {
        const act = async (id, q) => { await p.locator(`#msg-${id}`).first().hover(); await p.locator(`#msg-${id} ${q}`).first().click(); await wait(); };
        await go('c-dates'); let i = await idOf('', 'custody plan'); await p.fill('#h-x', 'The call is December 16.'); await p.press('#h-x', 'Enter'); await wait(); await is(0, 'an answer in the channel'); await act(i, '[aria-label="Reply in thread"]'); await p.fill('#h-r', 'It is on December 16, 2026.'); await lab('.hth .hgo').click(); await wait(); await is(1, 'the thread'); await shot('thread');
        await go('c-general'); await shot('general'); await go('c-d_cruiz'); await p.fill('#h-x', 'Hi! Please delete your message with the client’s address from the general channel. Client details go in the case channels.'); await p.press('#h-x', 'Enter'); await wait(); await is(2, 'the direct message'); await shot('dm');
        await go('c-cases'); i = await idOf('', '^Brennan'); await act(i, '[data-w=hlater]'); await is(2, 'saved with no reminder'); await act(i, '.hac summary'); await lab(`#msg-${i} [data-w=hrem]`).click(); await fill({ w: '2026-12-09|9:00 AM' }); await is(3, 'the reminder'); await go('later'); await shot('later');
        await go('all'); await lab('.hma [data-w=hnew]').click(); await fill({ n: 'Halvorsen: Answer!', v: '1', t: 'Answer due December 23' }); await tip(/only letters/, 'a name with a colon was taken'); await fill({ n: 'Halvorsen Answer' }); await is(3, 'nobody invited'); await lab('.hhd .hmb').click(); const at = await st(() => [...document.querySelectorAll('#lab-dlg label')].map(l => l.textContent.trim())); await fill({ ['x' + (at.findIndex(t => /Victoria Ashford/.test(t)))]: true, ['x' + (at.findIndex(t => /M\. Bell/.test(t)))]: true }); await is(4, 'the private channel');
        await go('c-delgado'); await p.fill('#h-x', 'Here is the payoff statement.'); await w('hfile').click(); const f = await st(() => [...document.querySelectorAll('#px-f option')].find(o => /payoff/i.test(o.textContent) && /^delgado/.test(o.value)).value); await fill({ f }); await p.waitForTimeout(80); if (await p.inputValue('#h-x') !== 'Here is the payoff statement.') fail('channels: adding a file lost the message'); await p.press('#h-x', 'Enter'); await wait(); await is(4, 'nobody mentioned');
        await w('hfile').click(); await fill({ f }); await p.waitForTimeout(80); await lab('.hco [title="Mention someone"]').click(); await lab('.hco [data-n="Rebecca Langford"]').click(); await p.locator('#h-x').pressSequentially('here is the payoff statement from Harborline.'); await p.press('#h-x', 'Enter'); await wait(); await is(5, 'the file'); await shot('file');
        await p.fill('#h-q', 'signing in:case-updates'); await p.press('#h-q', 'Enter'); await wait(); if (await st(() => [...document.querySelectorAll('#lab .hma .hpg article, #lab .hma .hpg a')].some(e => !/#case-updates/.test(e.innerText)))) fail('channels: the search did not keep to its channel'); await go('ppl'); await shot('people');
    },
};
const ASKED = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PAGES);
(async () => {
    await new Promise(r => server.listen(0, r));
    const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const open = async (width, height = 850) => {
        const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: SHOTS ? 2 : 1 }); if (!SHOTS) await ctx.route(x => x.hostname !== 'localhost', r => r.abort());
        const p = await ctx.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => fail(`page error at ${p.url().split('#')[1] || 'start'}: ${e.message}`));
        await p.goto(`http://localhost:${server.address().port}/devbox/index.html`, { waitUntil: 'load' }); await p.waitForSelector('#lab .gcards[data-g=work]', { state: 'attached' });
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
                    for (const e of lab.querySelectorAll('.appw *')) if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && e.checkVisibility()) { const t = getComputedStyle(e); if (parseFloat(t.fontSize) < 12.5 || +t.fontWeight < 600) { out.push(`${h}: small or thin text "${e.textContent.trim().slice(0, 30)}" (${t.fontSize}, ${t.fontWeight})`); break; } }
                    for (const q of ['.ctop>*', '.cbr>*', '.cnav>*', '.gtop>*', '.gvt>*', '.gtb>*', '.ntb>*', '.nvb>*', '.nst>*', '.ptop>*', '.phd>*', '.ptl1>*', '.ppn>header>*', '.stp>*', '.stb1>*', '.svt>*', '.hhd>*', '.hco .rw>*']) { const r = [...lab.querySelectorAll(q)].filter(e => e.checkVisibility()); r.forEach((e, i) => { const x = e.getBoundingClientRect(), y = r[i + 1]?.getBoundingClientRect(); if (y && Math.abs(x.top - y.top) < 2 && y.left < x.right - 1) out.push(`${h}: "${e.innerText.trim()}" is overlapped`); }); }
                    const c = lab.querySelector('.appw').cloneNode(true); c.querySelectorAll('.like').forEach(e => e.remove()); const n = re.exec(c.innerHTML); if (n) out.push(`${h} names the real system (${n[0]})`);
                };
                for (const h of await window.pagesOf(k)) { location.hash = 'start'; await wait(); location.hash = h; await wait(); look(h); }
                // every saved view and side panel of the tool
                for (const [h, q] of [['cards-b-tasks', '[data-w=cview]'], ['cards-b-tasks', '.cnav button'], ['grid-b-tasks', '.gvt button[aria-pressed]'], ['pages-p-tasks', '.nvb nav button[aria-pressed]'], ['pages-p-matters', '.nvb nav button[aria-pressed]'], ['projects-p-work', '.pvt button'], ['projects-p-sign', '.pvt button'], ['spaces-l-tasks', '.svt button'], ['spaces-l-all', '.svt button'], ['channels-act', '.hvt button']]) if (h.startsWith(k)) for (let i = 0; i < 8; i++) { location.hash = h; await wait(); const e = lab.querySelectorAll('.wk ' + q)[i]; if (!e) break; const n = e.innerText.trim() || e.textContent.trim(); e.click(); await wait(); look(h + ', ' + n); if (document.getElementById('lab-dlg').open) document.getElementById('lab-dlg').close(); }
                return out;
            }, [k, REAL.source]); bad.slice(0, 10).forEach(b => fail(`[${w}] ${b}`));
        } await p.context().close();
    }));
    // 2. every button, and every panel filled in and saved
    const press = Promise.all(TOOLS.map(async k => { const p = await open(1360), bad = await p.evaluate(async k => {
        const out = new Set(), seen = new Set(), L = window.CMSLab, all = (s, e = document) => [...e.querySelectorAll(s)], wait = () => new Promise(r => setTimeout(r, 4)), dlg = document.getElementById('lab-dlg'), toast = document.getElementById('lab-toast');
        HTMLAnchorElement.prototype.click = new Proxy(HTMLAnchorElement.prototype.click, { apply: (f, t, a) => t.download ? 0 : Reflect.apply(f, t, a) }); window.print = () => { toast.innerHTML = 'printed'; };
        const pages = await window.pagesOf(k), start = JSON.stringify(L.state.wk), back = async h => { L.state.wk = JSON.parse(start); history.replaceState(null, '', '#' + h); dispatchEvent(new HashChangeEvent('hashchange')); await wait(); };
        for (const h of pages) {
            await back(h); const got = {};
            for (const x of all('#lab .appw .wk [data-a]').map(e => ({ ...e.dataset }))) {
                const { w, v, k: kk, a } = x, id = [h.split('-').slice(1, /spaces/.test(k) ? 2 : 3).join('-').replace(/-r.*|-m.*/, ''), h.split('-').length, a, w, v, kk].join('|'); if (seen.has(id) || (got[w || a] = (got[w || a] || 0) + 1) > 14) continue; seen.add(id);
                await back(h); const e = all('#lab .appw .wk [data-a]').find(e => Object.keys(x).every(k => e.dataset[k] === x[k])); if (!e || e.disabled || e.getAttribute('aria-pressed') === 'true') continue;
                const name = `${h}, ${w || a}, ${(e.textContent.trim() || e.title || e.getAttribute('aria-label') || '').slice(0, 40)}`, look = () => JSON.stringify(L.state) + location.hash + document.getElementById('lab-app').innerHTML, before = look(), at = document.activeElement; toast.innerHTML = '';
                e.click(); await wait();
                for (let n = 0; n < 3 && dlg.open && dlg.querySelector('form'); n++) {
                    for (const i of all('input,textarea,select', dlg)) if (i.type === 'checkbox') i.checked = true; else if (!i.value) { if (i.tagName === 'SELECT') i.selectedIndex = Math.min(1, i.options.length - 1); else i.value = /such as (45m|2h)/.test(i.closest('label')?.innerText) ? '45m' : { date: '2026-12-20', number: '10', time: '10:00', email: 'a@example.com' }[i.type] || 'Practice entry'; }
                    const was = dlg.innerHTML, go = dlg.querySelector('footer .go'); if (!go) break; go.click(); await wait(); await wait(); if (dlg.open && dlg.innerHTML === was) { out.add(name + ': the panel would not save, ' + toast.innerText); break; }
                }
                if (/undefined|\bNaN\b|\[object/.test(document.getElementById('lab-app').innerText + toast.innerText + dlg.innerText)) out.add(name + ' shows a broken value');
                if (!dlg.open && !toast.innerText && look() === before && document.activeElement === at) out.add(name + ' does nothing'); if (dlg.open) dlg.close();
            }
            await back(h); for (const a of all(`#lab .appw .wk a[href^="#${k}"]`).map(e => e.hash)) { if (seen.has(a)) continue; seen.add(a); location.hash = a; await wait(); if (!document.querySelector('#lab .wk').innerText.trim()) out.add(a + ' is empty'); }
        }
        return [...out];
    }, k); bad.slice(0, 14).forEach(fail); await p.context().close(); }));
    // 3. the five tasks of each tool, through its screens; wrong entries count for nothing
    const practice = Promise.all(TOOLS.map(async k => {
        const p = await open(1366, 820), lab = s => p.locator('#lab .wk ' + s).first(), name = await p.evaluate(k => window.CMSLab.SYS?.[k]?.name || '', k);
        const wait = () => p.waitForTimeout(50), go = async h => { await p.evaluate(h => { location.hash = h; }, k + '-' + h); await wait(); }, w = (q, x = '') => lab(`[data-w="${q}"]${x}`);
        const fill = async o => { for (const [f, v] of Object.entries(o)) { const e = p.locator('#px-' + f), t = await e.evaluate(x => x.type); if (t === 'select-one') await e.selectOption(v); else if (t === 'checkbox') await e.setChecked(v); else await e.fill(v); } await p.click('#lab-dlg footer .go'); await wait(); };
        const st = (f, a) => p.evaluate(f, a), is = async (n, why) => { const g = await st(k => (window.CMSLab.state.did[k] || []).length, k); if (g !== n) fail(`${k}: ${g} tasks done, expected ${n}: ${why}`); };
        const says = async (re, why) => { const t = await p.innerText('#lab .wk'); if (!re.test(t)) fail(`${k}: ${why}`); }, tip = async (re, why) => { const t = await p.innerText('#lab-toast'); if (!re.test(t)) fail(`${k}: ${why}, it said "${t}"`); };
        const shot = async n => { if (!SHOTS) return; await st(() => { document.getElementById('lab-toast').hidden = true; }); await p.mouse.move(5, 5); await p.waitForTimeout(500); await p.screenshot({ path: `${SHOTS}/${k}-${n}.png` }); };
        const idOf = (key, re) => st(([k, key, re]) => { const x = window.CMSLab.state.wk[k], r = new RegExp(re, 'i'); return k === 'cards' ? x.c.find(c => r.test(c.t)).id : ['projects', 'spaces'].includes(k) ? x.t.find(t => r.test(t.n)).id : k === 'channels' ? x.m.find(m => r.test(m.x)).id : k === 'grid' ? x.bd.find(b => b.id === key).it.find(i => r.test(i.n)).id : x.pg.find(q => q.par === key && r.test(q.n)).id; }, [k, key, re]);
        await STEPS[k]({ p, lab, w, go, fill, st, is, says, tip, shot, idOf, wait });
        for (let i = 0; i < 40 && !rows.some(r => r.k === k && r.score); i++) { rows.forEach(r => { r.k = r.k || { 'Nexus Cards': 'cards', 'Nexus Grid': 'grid', 'Nexus Pages': 'pages', 'Nexus Projects': 'projects', 'Nexus Spaces': 'spaces', 'Nexus Channels': 'channels' }[r.scenario]; }); await p.waitForTimeout(100); }
        const mine = rows.filter(r => r.k === k); if (mine.length !== 1 || mine[0].score !== 100 || mine[0].simulator !== 'LSH Devbox') fail(`${k}: expected one saved score of 100, got ${JSON.stringify(mine.map(r => [r.scenario, r.score]))}`);
        await p.context().close();
    }));
    await Promise.all([draw, press, practice]); }
    await browser.close(); server.close();
    if (failures.length) { console.error('LSH Devbox, work tools:\n - ' + failures.join('\n - ')); process.exit(1); }
    console.log(`LSH Devbox, work tools (${ASKED.join(', ')}): every page, button, task and score passed.`);
})().catch(e => { console.error(failures.join('\n')); console.error(e); process.exit(1); });
