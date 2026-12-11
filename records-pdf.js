// 📄 A trainee's record as a PDF — "<First Last> - <Batch>.pdf" — made when they are revoked (app.js revokeUser):
// the account (never a password or token), a summary per program, then every module with its score, result and date,
// the lessons, the Portal simulators, the calendar reviews, the attendance and the sign-ins. With Google Drive set up
// the Function files it on the Shared Drive (functions/api/revoke-user.js → _drive.js saveRecordsPdfToDrive); without it
// this browser downloads it. Built with jsPDF (loaded by core.html). window.LSHRecordsPdf = {doc, base64, download, fileName, modules}.
(function () {
    'use strict';
    const SECRET = /password|passwd|^pwd$|(token|secret|salt|hash)$/i;
    // jsPDF's own fonts are Latin-1: the rest is spelled out or dropped
    const txt = (v) => String(v == null ? '' : v).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-')
        .replace(/·|•/g, '-').replace(/…/g, '...').replace(/→/g, '->').replace(/[^\x20-\x7E\xA0-\xFF\n]/g, '').replace(/[ \t]+/g, ' ').trim();
    const num = (v) => typeof v === 'number' && isFinite(v) ? v : (v != null && v !== '' && isFinite(Number(v)) ? Number(v) : null);
    const pct = (v) => num(v) == null ? '' : Math.round(num(v)) + '%';
    const day = (s) => { if (!s) return ''; const d = new Date(s); return isNaN(d) ? String(s).slice(0, 10) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
    const nice = (id) => { const s = String(id || '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
    const avg = (xs) => { const v = xs.map(num).filter(x => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; };
    const fullName = (a) => [a && a.first_name, a && a.last_name].map(x => String(x || '').trim()).filter(Boolean).join(' ');
    const fileName = (a) => `${fullName(a) || (a && a.username) || 'Trainee'} - ${(a && a.batch_id) || 'No batch'}.pdf`.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim();

    // A course key's kind: "ft:labreview:<id>" → labreview, "cm:progress:<id>" → progress, "progress:<id>" → progress
    const kindOf = (key, program) => { const p = String(key || '').split(':'); if (p.length > 2 && (p[0] === program || p[0].length <= 4) && !/^\d{4}-/.test(p[1] || '')) p.shift(); return p[0]; };

    // ---- every module and its score, read from one program's course records
    function modules(course) {
        const by = {}; (course.keys || []).forEach(k => { const kd = kindOf(k.key, course.program); (by[kd] = by[kd] || []).push(k.value); });
        const one = (kd) => (by[kd] || [])[0] || null;
        const groups = [];
        const add = (title, rows, note) => { if (rows.length) groups.push({ title, rows, note: note || '' }); };

        // lessons: the course's progress (else the trainee card's)
        const prog = one('progress'), card = one('trainee');
        const dp = (prog && prog.data && prog.data['day-progress']) || (card && card.dayProgress) || {};
        const lessons = Object.keys(dp).filter(k => dp[k] && typeof dp[k] === 'object').sort((a, b) => Number(a) - Number(b) || a.localeCompare(b))
            .map(k => { const p = dp[k]; return { name: `Lesson ${k}`, score: pct(p.trainerScore != null ? p.trainerScore : p.score), result: [p.done ? 'Finished' : 'Not finished', num(p.readScore) != null ? `reading task ${pct(p.readScore)}` : ''].filter(Boolean).join(' - '), date: day(p.date || p.finishedAt), n: num(p.trainerScore != null ? p.trainerScore : p.score) }; });

        // trainer-graded activities: mock calls, demos (labreview.acts)
        const lab = one('labreview');
        add('Trainer-graded activities (mock calls and demos)', Object.entries((lab && lab.acts) || {}).map(([id, a]) => a && typeof a === 'object' ? {
            name: txt(a.name || a.title || nice(id)), score: pct(a.score), n: num(a.score),
            result: [a.status, a.rubric && num(a.rubric.avg) != null ? `scorecard ${Number(a.rubric.avg).toFixed(2)}/5` : '', a.redo ? 'redo asked' : '', a.comment].filter(Boolean).map(txt).join(' - '),
            date: day(a.date || a.at) } : null).filter(Boolean));

        // Knowledge Checks: the trainer's final score (kcreview), else the graded attempts (process.kc)
        const kcr = (one('kcreview') || {}).lessons || {}, kc = (one('process') || {}).kc || {};
        const kcIds = [...new Set(Object.keys(kcr).concat(Object.keys(kc)))].sort((a, b) => Number(a) - Number(b) || a.localeCompare(b));
        add('Knowledge Checks', kcIds.map(id => { const t = kcr[id], k = kc[id] || {}; const tf = t && num(t.score) != null;
            const s = tf ? num(t.score) : num(k.best) != null ? num(k.best) : num(k.last && k.last.pct);
            return s == null ? null : { name: `Knowledge Check - Lesson ${id}`, score: pct(s), n: s, result: [tf ? "trainer's final score" : `${k.attempts || 1} attempt(s)`, s >= 70 ? 'Passed' : 'Not yet (70% passes)'].join(' - '), date: day((t && t.at) || (k.last && k.last.at)) }; }).filter(Boolean));

        // assessments graded on the Task Tracker review
        const tr = one('trackerreview');
        add('Assessments', Object.entries((tr && tr.assess) || {}).map(([id, a]) => a && (num(a.pct) != null || num(a.score) != null) ? {
            name: txt(a.title || a.name || nice(id)), score: pct(num(a.pct) != null ? a.pct : a.score), n: num(num(a.pct) != null ? a.pct : a.score),
            result: num(a.points) != null && num(a.of) != null ? `${a.points} of ${a.of} points` : '', date: day(a.at || a.gradedAt) } : null).filter(Boolean));
        const trDays = Object.entries((tr && tr.days) || {}).filter(([, d]) => d && num(d.trainerScore != null ? d.trainerScore : d.pct) != null);
        if (trDays.length) add('Daily Task Tracker', [{ name: `Daily Task Tracker - ${trDays.length} day(s) checked`, score: pct(avg(trDays.map(([, d]) => d.trainerScore != null ? d.trainerScore : d.pct))),
            n: avg(trDays.map(([, d]) => d.trainerScore != null ? d.trainerScore : d.pct)), result: `${trDays.filter(([, d]) => d.pass).length} day(s) passed`, date: day(trDays.map(([k]) => k).sort().pop()) }]);

        // intake packet check
        const ic = one('intakecheck');
        if (ic && num(ic.pct) != null) add('Intake packet check', [{ name: txt(`Intake packet${ic.client ? ' - ' + ic.client : ''}`), score: pct(ic.pct), n: num(ic.pct), result: ic.pass ? 'Passed' : 'Not yet', date: day(ic.at) }]);

        // the course's simulators (simresults.best) and graded calls (callsim)
        const sim = one('simresults');
        add('Simulators (best score)', Object.entries((sim && sim.best) || {}).map(([k, b]) => b && num(b.score) != null ? { name: txt(k), score: pct(b.score), n: num(b.score), result: b.attempts ? `best of ${b.attempts} attempt(s)` : '', date: day(b.at) } : null).filter(Boolean));
        const cs = one('callsim'), calls = {};
        ((cs && cs.calls) || []).forEach(c => { if (!c || num(c.score) == null) return; const k = txt([c.line, c.title].filter(Boolean).join(' - ')) || 'Call';
            const x = calls[k] = calls[k] || { n: 0, best: null, last: null, at: '' }; x.n++; x.best = Math.max(x.best == null ? -1 : x.best, num(c.score));
            if (String(c.at || '') >= x.at) { x.at = String(c.at || ''); x.last = num(c.score); } });
        Object.entries((cs && cs.best) || {}).forEach(([k, b]) => { if (b && num(b.score) != null && !calls[k]) calls[nice(k)] = { n: b.calls || 1, best: num(b.score), last: null, at: b.at || '' }; });
        add('Graded calls', Object.entries(calls).map(([k, x]) => ({ name: k, score: pct(x.best), n: x.best, result: `${x.n} call(s)${x.last != null ? ` - latest ${x.last}%` : ''}`, date: day(x.at) })));

        // the weekly ranking reports
        const rk = one('rankshare'), weeks = Object.values((rk && rk.weeks) || {});
        if (weeks.length) add('Weekly ranking', weeks.map(w => ({ name: txt(w.title || `Week ${w.week}`), score: num(w.avg) != null ? `${w.avg}/5` : '', n: null, result: w.rank ? `rank ${w.rank} of ${w.of}` : '', date: '' })));
        else if (rk && (rk.overall || rk.rank)) add('Ranking report', [{ name: txt(`Ranking report${rk.batch ? ' - ' + rk.batch : ''}`), score: txt(rk.overall || ''), n: null, result: txt([rk.result, rk.rank ? `rank ${rk.rank} of ${rk.of}` : ''].filter(Boolean).join(' - ')), date: day(rk.at) }]);

        // the trainer's day-by-day ratings
        const fb = one('feedback');
        add("Trainer's feedback", Object.entries((fb && fb.days) || {}).filter(([, d]) => d && d.rating).sort((a, b) => Number(a[0]) - Number(b[0]))
            .map(([k, d]) => ({ name: `Day ${k}`, score: '', n: null, result: txt(d.rating), date: day(d.at || d.sentAt) })));

        const checkins = (by.checkin || []).filter(v => v && typeof v === 'object').map(v => ({ date: day(v.at), timeIn: txt(v.timeIn), training: txt(v.training) }));
        const scored = groups.reduce((a, g) => a.concat(g.rows.map(r => r.n)), []).filter(x => x != null);
        return { label: course.label || course.program, groups, lessons, checkins, done: lessons.filter(l => /^Finished/.test(l.result)).length,
            lessonAvg: avg(lessons.map(l => l.n)), modulesAvg: avg(scored) };
    }

    // ---- the page
    function doc(records, opt) {
        const J = window.jspdf && window.jspdf.jsPDF; if (!J) throw new Error('The PDF maker (jsPDF) is not loaded.');
        const r = records || {}, a = Object.fromEntries(Object.entries(r.account || {}).filter(([k]) => !SECRET.test(k)));
        const name = (opt && opt.name) || fullName(a) || a.username || 'Trainee', batch = a.batch_id || (opt && opt.batch) || 'No batch';
        const pdf = new J({ orientation: 'landscape', unit: 'pt', format: 'letter' });
        const W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight(), M = 36, NAVY = [30, 35, 64], ORANGE = [219, 132, 55];
        let y = M;
        const foot = () => { pdf.setFont('helvetica', 'normal'); pdf.setFontSize(7); pdf.setTextColor(120); pdf.text(txt(`${name} - ${batch} - page ${pdf.internal.getNumberOfPages()}`), M, H - 18); };
        const room = (h) => { if (y + h > H - M) { foot(); pdf.addPage(); y = M; } };
        const heading = (s, size, color) => { room(size + 14); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(size); pdf.setTextColor(...color); pdf.text(txt(s), M, y + size); y += size + 8; };
        const para = (s, size) => { pdf.setFont('helvetica', 'normal'); pdf.setFontSize(size || 9); pdf.setTextColor(90); pdf.splitTextToSize(txt(s), W - 2 * M).forEach(l => { room(12); pdf.text(l, M, y + 9); y += 12; }); y += 2; };
        const table = (head, rows, widths) => {
            const tot = widths.reduce((x, w) => x + w, 0), ws = widths.map(w => w / tot * (W - 2 * M)), pad = 3, lh = 10;
            const drawRow = (cells, bold) => {
                pdf.setFont('helvetica', bold ? 'bold' : 'normal'); pdf.setFontSize(8);
                const lines = cells.map((c, i) => pdf.splitTextToSize(txt(c), ws[i] - 2 * pad));
                const h = Math.max(1, ...lines.map(l => l.length)) * lh + 2 * pad;
                if (y + h > H - M) { foot(); pdf.addPage(); y = M; if (!bold) drawRow(head, true); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8); }
                let x = M; pdf.setDrawColor(200, 204, 214); if (bold) { pdf.setFillColor(238, 240, 246); pdf.rect(M, y, W - 2 * M, h, 'F'); }
                pdf.setTextColor(bold ? 30 : 20);
                lines.forEach((l, i) => { pdf.rect(x, y, ws[i], h); l.forEach((t, j) => pdf.text(t, x + pad, y + pad + 8 + j * lh)); x += ws[i]; });
                y += h;
            };
            room(40); drawRow(head, true); rows.forEach(rw => drawRow(rw, false)); y += 8;
        };

        heading(`${name} - ${batch}`, 20, NAVY);
        const courses = (r.course || []).map(modules);
        para(`Training record - ${courses.map(c => c.label).join(', ') || 'no course records'} - saved when the account was revoked (${day(r.collectedAt || new Date().toISOString())}).`, 9);
        table(['Account', ''], [['Full name', [a.first_name, a.mi, a.last_name, a.suffix].filter(Boolean).join(' ')], ['Batch', batch], ['Username', a.username || ''], ['Email', a.email || ''],
            ['Training start', a.training_start_date || ''], ['Registered', day(a.created_at)], ['Account status', 'Revoked']], [1.2, 4.8]);

        if (courses.length) {
            heading('Summary', 14, NAVY);
            table(['Program', 'Lessons finished', 'Lesson score average', 'Modules average'], courses.map(c => [c.label, `${c.done} of ${c.lessons.length}`, pct(c.lessonAvg) || '-', pct(c.modulesAvg) || '-']), [3, 1.2, 1.4, 1.4]);
        }
        courses.forEach(c => {
            heading(c.label, 14, NAVY);
            c.groups.forEach(g => { heading(g.title, 11, ORANGE); table(['Module / activity', 'Score', 'Result', 'Date'], g.rows.map(x => [x.name, x.score || '-', x.result, x.date]), [3.4, 0.8, 3.6, 1]); });
            if (c.lessons.length) { heading('Lessons', 11, ORANGE); table(['Lesson', 'Score', 'Result', 'Date'], c.lessons.map(x => [x.name, x.score || '-', x.result, x.date]), [3.4, 0.8, 3.6, 1]); }
            if (!c.groups.length && !c.lessons.length) para('Nothing scored in this program yet.');
        });

        const sims = {}; (r.simulatorResults || []).forEach(s => { const k = txt(`${s.simulator || ''}${s.scenario ? ' - ' + s.scenario : ''}`);
            const x = sims[k] = sims[k] || { n: 0, best: null, last: null, at: '' }; x.n++; if (num(s.score) != null) x.best = Math.max(x.best == null ? -1 : x.best, num(s.score));
            if (String(s.created_at || '') >= x.at) { x.at = String(s.created_at || ''); x.last = num(s.score); } });
        if (Object.keys(sims).length) { heading('Portal simulators', 14, NAVY); table(['Simulator', 'Attempts', 'Best', 'Latest', 'Last attempt'], Object.entries(sims).map(([k, x]) => [k, String(x.n), pct(x.best) || '-', pct(x.last) || '-', day(x.at)]), [5, 0.8, 0.8, 0.8, 1.1]); }
        if ((r.submissions || []).length) { heading('Submitted activities', 14, NAVY); table(['Activity', 'Score', 'Status', 'Submitted'], r.submissions.map(s => [s.activity_title || s.activity_id || '', num(s.score) != null ? String(s.score) : '-', s.status || '', day(s.submitted_at)]), [4.5, 0.8, 1.6, 1.1]); }
        if ((r.gcalReviews || []).length) { heading('Google Calendar Sim reviews', 14, NAVY); table(['Track', 'Submitted', 'Automatic check score', 'Status', 'Finalized'], r.gcalReviews.map(g => [g.track || '', day(g.submitted_at), num(g.check_score) != null ? String(g.check_score) : '-', g.status || '', day(g.finalized_at)]), [1.5, 1.2, 1.4, 1.2, 1.2]); }
        const cks = courses.flatMap(c => c.checkins.map(k => [c.label, k.date, k.timeIn, k.training]));
        if (cks.length) { heading(`Attendance - ${cks.length} day(s) checked in`, 14, NAVY); table(['Program', 'Date', 'Time in', 'Training'], cks, [2.4, 1.1, 0.8, 4]); }
        const logs = r.activityLog || [], ins = logs.filter(l => l && l.action === 'login').map(l => String(l.created_at || '')).sort();
        heading('Portal sign-ins', 14, NAVY);
        para(`${ins.length} sign-in(s)${ins.length ? `, first ${day(ins[0])}, last ${day(ins[ins.length - 1])}` : ''} - ${logs.length} Portal log entries.`);
        foot();
        pdf.setProperties({ title: txt(`${name} - ${batch}`), author: 'LSH Training Portal' });
        return pdf;
    }
    const base64 = (records, opt) => doc(records, opt).output('datauristring').split(',')[1];
    function download(records, opt) {
        const f = fileName(Object.assign({}, records && records.account, opt && opt.batch && !(records.account || {}).batch_id ? { batch_id: opt.batch } : {}));
        doc(records, opt).save(f); return f;
    }
    window.LSHRecordsPdf = { doc, base64, download, fileName, modules };
})();
