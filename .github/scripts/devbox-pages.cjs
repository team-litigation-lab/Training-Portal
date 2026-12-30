// LSH Devbox, part of devbox.cjs: the menu items and small buttons shared by the case management prototypes (devbox/nexus-pages.js,
// nexus-looks.js). First every one of them is pressed and its dialog filled in and saved; then the flows that matter, end to end.
// Nexus Claim, Books, Injury, Petition, Plan, Advance, Classic and Board have checks of their own and are left out here.
// p is a signed-in Devbox page of its own, fail records a problem, shot(name) takes a screenshot when they are wanted.
module.exports = async (p, fail, shot) => {
    const dead = await p.evaluate(async () => {
        const L = window.CMSLab, out = new Set(), seen = new Set(), pages = [], dlg = document.getElementById('lab-dlg'), toast = document.getElementById('lab-toast');
        const wait = () => new Promise(r => setTimeout(r, 4)), all = (s, e = document) => [...e.querySelectorAll(s)];
        for (const [k, s] of Object.entries(L.SYSTEMS)) {
            if (['claim', 'books', 'injury', 'petition', 'plan', 'advance', 'classic', 'board'].includes(k)) continue;
            const m = L.state.m[0], tabs = typeof s.tabs === 'function' ? s.tabs(m) : s.tabs;
            pages.push(...s.nav.filter(n => n[0] !== '-' && n[0] !== '*').map(n => `${k}-${n[0]}`), ...tabs.map(t => `${k}-m-${m.id}-${t[0]}`));
        }
        const wrong = () => {
            const t = document.getElementById('lab-app').innerText + toast.innerText + dlg.innerText;
            return /not acted out/i.test(t) ? 'only describes itself' : /undefined|\bNaN\b|\[object/.test(t) ? 'shows undefined' : '';
        };
        const same = (e, x) => ['a', 'k', 'p', 't'].every(n => (e.dataset[n] || '') === (x[n] || ''));
        for (const h of pages) {
            location.hash = h; await wait(); if (wrong()) out.add(`${h} ${wrong()}`);
            for (const x of all('#lab .appw [data-a=na],#lab .appw [data-a=pxa],#lab .appw [data-a=pxt]').map(e => ({ ...e.dataset }))) {
                const id = [h.split('-')[0], x.a, x.k, x.p, x.t].join('|'); if (seen.has(id)) continue; seen.add(id);
                if (location.hash !== '#' + h) { location.hash = h; await wait(); }
                const e = all('#lab .appw [data-a]').find(e => same(e, x)); if (!e) continue;
                const name = `${h}, ${e.textContent.trim() || e.title}`, before = JSON.stringify(L.state) + location.hash; toast.innerHTML = '';
                e.click(); await wait(); if (wrong()) out.add(`${name} ${wrong()}`);
                for (let n = 0; n < 2 && dlg.open && dlg.querySelector('form') && !dlg.querySelector('[type=file]'); n++) {
                    for (const i of all('input,textarea,select', dlg)) {
                        if (i.type === 'checkbox') i.checked = true;
                        else if (!i.value) i.value = { date: '2026-12-20', number: '10', email: 'a@example.com' }[i.type] || 'Practice entry';
                    }
                    const was = dlg.innerHTML, kept = JSON.stringify(L.state), title = dlg.querySelector('h2').textContent;
                    dlg.querySelector('footer button.go').click(); await wait(); await wait(); if (wrong()) out.add(`${name}, its dialog ${wrong()}`);
                    if (!n && dlg.open && dlg.innerHTML === was && JSON.stringify(L.state) === kept) { out.add(`${name}: "${title}" would not save, ${toast.innerText}`); break; }
                }
                if (x.a !== 'pxt' && x.k !== 'print' && !dlg.open && !toast.innerText && JSON.stringify(L.state) + location.hash === before) out.add(`${name} does nothing`);
                if (dlg.open) dlg.close();
            }
        }
        return [...out];
    });
    dead.slice(0, 12).forEach(fail);

    await p.evaluate(() => { localStorage.clear(); location.hash = 'start'; }); await p.reload(); await p.waitForSelector('#lab .drops');
    const go = async h => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(50); };
    const press = async s => { await p.click('#lab ' + s); await p.waitForTimeout(40); };
    const ok = () => press('dialog footer button.go');
    const text = s => p.innerText('#lab ' + s);
    // an expense goes on the next bill, a payment can't be more than the bill, and a paid bill is no longer owed
    await go('dash-m-castellanos-o.expenses'); await press('[data-p=exp]'); await p.fill('#px-x', 'Filing fee'); await p.fill('#px-amt', '40'); await ok();
    await go('dash-m-castellanos-bills'); await press('[data-a=bill]'); await press('[data-a=sendBill]');
    await go('dash-m-castellanos-o.pay'); await press('main [data-k=pay].go');
    const due = await p.inputValue('#px-amt'); if (due !== '100.00') fail('the bill did not include the expense: ' + due);
    await p.fill('#px-amt', '500'); await ok(); if (!await p.locator('#lab-dlg[open]').count()) fail('a payment larger than the bill was accepted');
    await p.fill('#px-amt', '100'); await ok();
    const bill = await p.evaluate(() => window.CMSLab.state.m[0].bills.at(-1)); if (bill.st !== 'Paid' || bill.paid !== 100) fail('the payment did not close the bill');
    if (!/\$100\.00/.test(await text('main table'))) fail('the payment is not on the Payments page');
    await go('dash-m-castellanos'); if (!/outstanding\s*\$0\.00/i.test(await text('.tiles'))) fail('the paid bill still shows as outstanding: ' + await text('.tiles'));
    // a lead goes from review to a matter
    await go('core-o.gleads'); await press('[data-p=accept]'); await go('core-o.gpipe'); await p.selectOption('#lab [data-c=lead][data-i=l1]', 'hired:0');
    await press('[data-t=Hired]'); await press('[data-p=convert]'); await ok(); await p.waitForTimeout(60);
    if (!/Marsh/.test(await text('.mh h1'))) fail('the hired lead did not open as a matter');
    // the screens drawn from the second search: a new segment holds its people, a refund and a retried step leave their mark
    await go('dash-bills'); if (!/New/.test(await text('main'))) fail('the Billing page has no New menu');
    await go('capture-o.insight'); const tabsN = await p.locator('#lab main [aria-pressed], #lab main [aria-current]').count(); if (!tabsN) fail('Firm Insights has no tabs');
    // the assistant answers from the mock files
    await go('core'); await p.fill('#ask', 'What does Coastal Drug show for Prescott?'); await p.press('#ask', 'Enter'); await p.waitForTimeout(80);
    if (!/Coastal Drug/.test(await text('.conv'))) fail('the assistant did not find Coastal Drug in the mock file: ' + await text('.conv'));
    // a case with open work can't be closed, and a hidden column stays hidden
    await go('connect-m-castellanos'); await press('[data-k=close]'); if (!/not ready to close/.test(await text('dialog'))) fail('a case with open tasks could be closed'); await ok();
    await go('dash-list'); await press('[data-k=columns]'); await p.uncheck('#px-c3'); await ok();
    if (await p.locator('#lab th:has-text("Billable")').isVisible()) fail('the hidden column still shows');
    // Nexus Stream: a note becomes a task; Nexus Core: the status menu
    await go('stream-m-prescott'); await press('[data-a=stask] >> nth=0'); await p.selectOption('#px-who', 'Marcus'); await ok();
    if (!await p.evaluate(() => window.CMSLab.state.m.find(m => m.id === 'prescott').tasks.some(t => t.who === 'Marcus'))) fail('Assign as Task made no task');
    await shot('stream-new');
    await go('core-m-castellanos'); await p.selectOption('#lab [data-c=mstat]', 'Pending'); if (!await p.evaluate(() => window.CMSLab.state.m[0].pend)) fail('the matter status did not change'); await shot('core-new');
    // Nexus Connect: a lead's own form, the time finder, a posted update, and a menu that collapses; pages opened show under Shortcuts
    await go('connect-o.leads'); await press('main [data-k=leads]'); await p.fill('#px-n', 'Nina Vale'); await ok(); if (!/Nina Vale/.test(await text('.board'))) fail('the new lead is not on the status board');
    await press('[data-t=Active]'); await press('tr:has-text("Nina Vale") [data-c=not]'); await press('[data-t="Did Not Hire"]'); if (!/Nina Vale/.test(await text('main table'))) fail('the lead did not move to Did Not Hire');
    await go('connect-home');
    if (!/Leads/.test(await p.$$eval('#lab .rail > a', l => l.map(e => e.innerText).join('|')))) fail('Shortcuts does not list the last page');
    await go('connect-o.stf'); const n0 = await p.locator('#lab [data-p=stf]').count(); await press('[data-p=stf] >> nth=0'); await ok(); if (await p.locator('#lab [data-p=stf]').count() !== n0 - 1) fail('the time finder kept an activity that now has a time entry');
    await go('connect-m-castellanos'); await press('[data-p=upd]'); await p.fill('#px-x', 'Waiting on service'); await ok(); if (!/Waiting on service/.test(await text('.split'))) fail('the status update does not show');
    await press('[data-a=cnslim]'); if (await p.locator('#lab .rail').evaluate(e => e.offsetWidth) > 70) fail('the Nexus Connect menu did not collapse'); await press('[data-a=cnslim]');
    await p.selectOption('#lab .scope select', 'Documents'); await p.fill('#jump', 'Petition'); await p.press('#jump', 'Enter'); await p.waitForTimeout(200); if (!/#connect-docs/.test(p.url())) fail('searching in Documents opened ' + p.url());
    // Nexus Dash: filters, actions on ticked matters, and the ten practice files that can't be deleted
    await go('dash-list'); await p.selectOption('#lab [data-c=pf][data-k=ct]', 'Company'); const rows = () => p.locator('#lab [data-pfm]').count(); const few = await rows(); await press('[data-p=pfclr]'); if (!(few > 0 && few < await rows())) fail('the contact filter did not narrow the list');
    const all = await rows(); await p.check('#lab [data-pfm=okafor]'); await p.evaluate(() => document.querySelector('#lab .tools [data-p=pfact][data-k=arch]').click()); await p.waitForTimeout(40); if (await rows() !== all - 1) fail('Archive left the matter on the list');
    await p.click('#lab-toast [data-a=undo]'); if (await rows() !== all) fail('Undo did not bring the archived matter back');
    await go('dash-m-okafor'); await press('[data-p=pfact][data-k=del]'); if (!/can’t be deleted/.test(await text('dialog'))) fail('a practice file could be deleted'); await ok();
    await press('.mega summary'); await press('.mega div [data-k=qflat]'); await p.fill('#px-x', 'Flat fee'); await p.fill('#px-amt', '500'); await ok(); if (!/billable\s*\$575\.00/i.test(await text('.tiles'))) fail('the flat fee is not billable: ' + await text('.tiles')); await shot('dash-new');
    // Nexus Capture: folders, the digest, a caption that opens, and Next steps; Flow: related matters both ways; Desk: a folder
    await go('capture-list'); await press('.tree [data-v=immigration]'); if (await p.locator('#lab .grd tbody tr').count() !== 3) fail('the Immigration folder does not hold three matters');
    await go('capture-m-abernathy'); await press('.tb [data-k=caption]'); for (const [k, v] of [['ct', 'Probate Court'], ['no', '1'], ['c', 'None'], ['t', 'Petition']]) await p.fill('#px-' + k, v); await ok(); await press('[data-n="Petition - draft.docx"]'); if (!/Probate Court/.test(await text('dialog'))) fail('the caption does not open'); await ok();
    const left = await p.locator('#lab .sbw aside [data-a=check]').count(); await press('.sbw aside [data-a=check] >> nth=0'); if (await p.locator('#lab .sbw aside [data-a=check]').count() !== left - 1) fail('Next steps kept a finished task');
    await go('flow-m-ferreira'); await press('.lk2 summary'); await press('[data-p=relm]'); await p.selectOption('#px-o', 'okafor'); await ok(); await go('flow-m-okafor'); if (!/1 Related Matter/.test(await text('.ash'))) fail('a related matter shows on one side only');
    await go('desk-m-delgado'); await press('.fdr >> nth=0'); if (await p.locator('#lab .corr tbody tr').count() !== 4) fail('the Title folder does not show its three papers'); await shot('desk-new');
    // Nexus Claim's Intake Wizard: nothing opens without a name, a known name is caught, the draft survives leaving, and each way to finish does its own thing
    { const w = (k, v) => p.fill(`#sa-wiz [data-w="${k}"]`, v), s = (k, v) => p.selectOption(`#sa-wiz [data-w="${k}"]`, v), count = () => p.evaluate(() => window.CMSLab.state.m.length), hash = async h => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(80); }, last = () => p.evaluate(() => { const m = window.CMSLab.state.m.at(-1); return { name: m.name, closed: m.x.closed, ret: m.x.ret, med: m.x.med.map(x => x.prov), ins: m.x.ins.map(x => x.co + x.party), inj: m.x.inj.map(x => x.inj), inc: m.x.inc, docs: m.docs.map(d => d[0]), ref: m.x.ref }; });
      await hash('claim-wizard'); const before = await count(); await p.click('#sa-wiz [data-a=wzgen]'); if (await count() !== before) fail('the Intake Wizard made a case with no name');
      await s('area', 'pi'); await s('ty', 'Dog Bite'); await w('pl.0.last', 'Prescott'); await w('pl.0.first', 'Tanya'); await p.press('#sa-wiz [data-w="pl.0.first"]', 'Tab'); await p.waitForSelector('#lab-dlg[open]'); if (!/00110/.test(await p.innerText('#lab-dlg'))) fail('the Conflicts box does not show the known client’s case'); await p.click('#lab-dlg [data-a=wzpick]'); if (!/existing contact/i.test(await p.innerText('#wz-pl0'))) fail('picking the known contact did not use it');
      await p.click('#wz-med [data-a=wzadd]'); await p.click('#wz-med [data-a=wzsave]'); if (!/Provider/.test(await p.innerText('#lab-toast'))) fail('a provider with no name was saved'); await w('ed.r.prov', 'Pine Clinic'); await p.click('#wz-med [data-a=wzsave]');
      await p.click('.wzt [data-k=df]'); await w('df.0.last', 'Quillon'); await w('df.0.first', 'Zed'); await p.click('#wz-ins [data-a=wzadd]'); await s('ed.r.pt', 'Defendant'); await s('ed.r.who', 'Quillon, Zed'); await w('ed.r.co', 'Bluegate'); await s('ed.r.type', 'Liability Primary'); await p.click('#wz-ins [data-a=wzsave]');
      await s('inc.state', 'CA'); await w('inc.d', '2026-05-02'); await p.click('#wz-inj .rol label:has-text("Hand Pain") input'); await s('src.ad', 'Radio');
      await hash('claim-incint'); if (!/Prescott/.test(await p.innerText('#lab .gr'))) fail('Incomplete Intakes lost the draft'); await p.click('[data-a=wzopen]'); await p.waitForSelector('#sa-wiz'); await shot('claim-wizard');
      await p.click('[data-a=wzfin][data-k=retain]'); await s('ret.t', 'Retainer agreement, contingency fee'); await p.click('[data-a=wzgen]'); await p.waitForTimeout(150); let m = await last();
      if (m.name !== 'Prescott v. Quillon' || !m.ret || m.med[0] !== 'Pine Clinic' || m.ins[0] !== 'BluegateQuillon, Zed' || m.inj[0] !== 'Hand Pain' || m.inc.state !== 'CA' || m.ref !== 'Radio' || !/Retainer/.test(m.docs[0])) fail('the retained case lost something: ' + JSON.stringify(m));
      await p.click('#lab a[href*="-docs"] >> nth=0').catch(() => {}); await hash('claim-wizard'); if (await p.inputValue('#sa-wiz [data-w="pl.0.last"]')) fail('the wizard did not start clean after a case was made');
      await s('area', 'family'); if (await p.locator('#wz-med').count()) fail('a divorce intake shows Medical Providers'); await s('ty', 'Divorce'); await w('pl.0.last', 'Umber'); await w('pl.0.first', 'Isolde'); await p.click('[data-a=wzfin][data-k=reject]'); const n = await count(); await p.click('[data-a=wzgen]'); if (await count() !== n) fail('a case was rejected with no reason');
      await s('rej.why', 'Outside our practice areas'); await p.click('[data-a=wzgen]'); await p.waitForTimeout(150); m = await last(); if (!/^Rejected/.test(m.closed)) fail('a rejected case is not closed');
      // Nexus Desk: the filter, Advanced Search, the matter type folders and the timesheet
      await hash('desk-list'); const total = await p.locator('.dkl tbody tr').count(); await p.click('.fil summary'); await p.click('[data-a=dkfil][data-k="Archived Matters"]'); if (await p.locator('.dkl tbody tr').count() >= total) fail('Archived Matters shows the current ones'); await p.click('.fil summary'); await p.click('[data-a=dkfil][data-k="Current Matters"]');
      await p.click('[data-a=dkadv]'); await p.selectOption('#lab-dlg [name=area]', 'estate'); await p.click('#lab-dlg button.go'); if (await p.locator('.dkl tbody tr').count() !== 3) fail('Advanced Search did not find the three estate matters'); await p.click('[data-a=dkclear]'); await shot('desk-list');
      await p.click('[data-a=dknew]'); await p.fill('#dk-c', 'Odell Farrow'); await p.click('#lab-dlg button.go'); if (await p.evaluate(() => !document.querySelector('#lab-dlg').open)) fail('a matter opened with no matter type'); await p.fill('#dk-q', 'probate'); await p.click('[data-a=dkpickt][data-v=Probate]'); if (await p.inputValue('#dk-c') !== 'Odell Farrow') fail('choosing a matter type lost the client’s name'); await shot('desk-type'); await p.click('#lab-dlg button.go'); await p.waitForTimeout(120); if (!/Probate/.test(await p.innerText('.desk aside'))) fail('the new matter does not show its type');
      await hash('desk-time'); const rows = () => p.locator('.tsh tbody tr').count(), r = await rows(); await p.click('.tool.plus'); await p.fill('#lab-dlg [name=x]', 'Call with client'); await p.selectOption('#lab-dlg [name=code]', 'cal'); await p.fill('#lab-dlg [name=h]', '0.4'); await p.click('#lab-dlg button.go'); await p.waitForTimeout(80); if (await rows() !== r + 1 || !/00:24:00/.test(await p.innerText('.tsh .cur'))) fail('the new time entry is not on the timesheet'); await shot('desk-time');
      await p.click('.tb [data-a=dktdel]'); if (await rows() !== r) fail('Delete left the time entry'); await p.click('#lab-toast [data-a=undo]'); if (await rows() !== r + 1) fail('Undo did not bring the time entry back');
      for (const wd of [1360, 700, 375]) { await p.setViewportSize({ width: wd, height: 900 }); for (const h of ['claim-wizard', 'desk-list', 'desk-time']) { await hash(h); const x = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (x > 0) fail(`${h} scrolls sideways at ${wd}`); } } await p.setViewportSize({ width: 1360, height: 900 }); }
};
