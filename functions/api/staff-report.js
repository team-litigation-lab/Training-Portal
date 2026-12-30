import { readList } from '../_ft-block.js';
import { json, requireSession, buildFullName, STAFF_OPEN_TOPICS, isMaster, sameSecret } from '../_utils.js';
import { COURSE_PROGRAMS } from '../_programs.js';
import { PROGRAMS, makeKv } from './program-progress.js';
import { personKeyOf } from './call-results.js';

// 🎓 The Staff CLE completion report (/staff-report.html, admins only): one row per staff member per staff course.
//   GET                     → { courses: [{ id, label, days, unit, tracked }], generatedAt }
//   GET ?courses=<id>,<id>  → { rows, notes }   (the page asks for a few courses at a time, so each request's KV reads fit its budget)
// Or, for the Monday email (staff-report-email.gs, in one admin's Google account, which can't sign in): Authorization: Bearer
// <STAFF_REPORT_KEY>, a Pages secret that opens this report and nothing else. Until it's set only a signed-in admin gets in.
// It only reads: the staff records each course keeps in the course KV (<x>staff:trainee:<id>, progress:<id>), and who was given
// each course (trainee_topic_access, and the 🧑‍💼 Staff tick for STAFF_OPEN_TOPICS), so someone who never opened a course is
// listed as Not started.
//
// One rule for every course. Completed = every day (or lesson) finished AND every Knowledge Check passed, at the course's pass mark:
//   • EA / PA, Case Management, PD, Medsum, Intellectual Property and Immigration mark a day done only when its Knowledge Check
//     is passed (70), so done is enough;
//   • Website Management, Social Media Management and AI Proficiency do when it is passed (80) and the day's practices are handed in, and
//     Client Matching Essentials when every slide was opened and a Mock Interview passed (3.5 of 5): done is enough for them too;
//   • Foundational does too, but until December 30, 2026 any score finished a lesson: its score is read as well, so a lesson taken
//     with a best score below 70 is gone through with its check open, whether or not the course has reopened it yet;
//   • the other courses mark a day done when its steps are gone through, and keep the Knowledge Check's best score in
//     progress:<id>.practice["<…>-check"] (80 passes). A finished course with one below that, or not taken, is "Check not passed";
//   • Lien Negotiator and Communication Mastery have no Knowledge Checks: finishing every day or lesson completes them.
// A staff course that program-progress.js doesn't read keeps no records here: tracked: false, and its people show as Not tracked.
export const CHECK_PASS = 80, LESSON_PASS = 70;
const DONE_IS_PASSED = new Set(['ftstaff', 'eapastaff', 'cmstaff', 'pdstaff', 'mdstaff', 'ipstaff', 'ilstaff', 'webstaff', 'socialstaff', 'aistaff', 'clientstaff']);

const num = (v) => typeof v === 'number' && Number.isFinite(v);
const avg = (xs) => xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null;
const iso = (v) => { const t = v ? Date.parse(v) : NaN; return Number.isFinite(t) ? new Date(t).toISOString() : null; };
const last = (xs) => xs.filter(Boolean).sort().pop() || null;
const nameKey = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');

export const staffCourses = () => COURSE_PROGRAMS.filter(p => p.staff).map(c => {
    const p = PROGRAMS.find(x => x.id === c.id);
    return { id: c.id, topic: c.topic, prefix: c.prefix, label: c.label.replace(/ \(Staff\)$/, ''), days: p ? p.days : null, dayIds: p && p.dayIds, unit: (p && p.unit) || 'days', tracked: !!p };
});

// One person's standing in one course, from their record (and, for the courses that need it, their progress record).
export function standing(course, rec, prog) {
    const dp = (rec && rec.dayProgress) || {}, practice = (prog && prog.practice) || {};
    const byDay = DONE_IS_PASSED.has(course.id), byScore = course.id === 'ftstaff';
    const scores = [], dates = [], open = []; let done = 0, started = false;
    for (let n = 1; n <= course.days; n++) {
        const d = dp[course.dayIds ? course.dayIds[n - 1] : n] || {};
        const checks = byDay ? [] : Object.keys(d.modules || {}).filter(id => d.modules[id] && /-check$/.test(id));
        if (d.done || d.step || num(d.score) || (d.history || []).length || Object.keys(d.modules || {}).length) started = true;
        const low = byScore && num(d.score) && d.score < LESSON_PASS;
        if (low) open.push(n);
        if (d.done || low) {
            done++;
            // the day the check was first passed where every try is kept, else when the day was finished
            const passed = (d.history || []).filter(h => h && h.passed).map(h => iso(h.date)).filter(Boolean).sort()[0];
            dates.push(passed || iso(d.doneAt) || iso(d.date));
        }
        if (byDay && num(d.score)) scores.push(d.score);
        if (!byDay && !checks.length && num(d.score)) scores.push(d.score);   // (Lien Negotiator: the day's case work)
        for (const id of checks) {
            const x = practice[id];
            if (x && num(x.best)) scores.push(x.best);
            if (!(x && num(x.best) && x.best >= CHECK_PASS)) open.push(n);
            else dates.push(iso(x.at));
        }
    }
    const finished = done >= course.days;
    const status = !started ? 'not-started' : !finished ? 'in-progress' : open.length ? 'check-not-passed' : 'completed';
    return { status, done, total: course.days, unit: course.unit, average: avg(scores), checksOpen: finished ? [...new Set(open)] : [],
        completedAt: status === 'completed' ? last(dates) : null, lastActive: started ? iso(rec.lastActive) : null };
}

// Everyone with a Portal account, and which staff courses each was given.
async function people(env) {
    let users;
    try { users = (await env.DB.prepare(`SELECT username, first_name, mi, last_name, suffix, batch_id, status, user_type, is_staff FROM users`).all()).results || []; }
    catch (e) {   // (before the first account was ticked Staff there is no is_staff column)
        users = (await env.DB.prepare(`SELECT username, first_name, mi, last_name, suffix, batch_id, status, user_type FROM users`).all()).results || [];
    }
    const { results: access } = await env.TRAINING_DB.prepare(`SELECT trainee_username, topic_key, status, decided_at FROM trainee_topic_access WHERE topic_key LIKE 'STAFF %'`).all();
    const rows = new Map((access || []).map(a => [a.trainee_username + '|' + a.topic_key, a]));
    return users.filter(u => u.first_name && u.last_name && !isMaster(u)).map(u => {
        const name = `${u.first_name} ${u.last_name}`;
        return { username: u.username, name: buildFullName(u) || name, batch: u.batch_id || '', admin: u.user_type === 'Admin', active: u.status === 'Approved',
            key: personKeyOf(name, u.batch_id || ''), plain: nameKey(name),
            given: (topic) => { const a = rows.get(u.username + '|' + topic);
                if (a) return /^(Approved|Passed)$/.test(a.status) ? { at: a.decided_at || null } : null;
                return Number(u.is_staff) === 1 && STAFF_OPEN_TOPICS.includes(topic) ? { at: null } : null; } };
    });
}

export async function onRequestGet({ request, env }) {
    const noStore = { 'Cache-Control': 'no-store' }, bearer = /^Bearer\b(.*)$/.exec(request.headers.get('Authorization') || '');
    if (bearer) {
        if (!env.STAFF_REPORT_KEY) return json({ success: false, error: 'The report’s email isn’t set up: add the STAFF_REPORT_KEY secret to this Pages project and redeploy.' }, 404, noStore);
        if (!sameSecret(bearer[1].trim(), env.STAFF_REPORT_KEY)) return json({ success: false, error: 'Wrong report key: STAFF_REPORT_KEY isn’t the one the script made.' }, 401, noStore);
    } else {
        const auth = await requireSession(request, env, { adminOnly: true });
        if (!auth.ok) return auth.response;
    }
    const all = staffCourses(), want = new URL(request.url).searchParams.get('courses');
    if (!want) return json({ success: true, courses: all.map(({ id, label, days, unit, tracked }) => ({ id, label, days, unit, tracked })), generatedAt: new Date().toISOString() }, 200, noStore);
    const ids = [...new Set(want.split(',').filter(Boolean))], scope = all.filter(c => ids.includes(c.id));
    if (!scope.length || scope.length !== ids.length) return json({ success: false, error: 'Unknown course.' }, 400, noStore);
    if (!env.COURSE_KV) return json({ success: false, error: 'Course data isn’t connected (COURSE_KV).' }, 500, noStore);
    try {
        const who = await people(env), byKey = new Map(who.map(p => [p.key, p]));
        const byName = new Map(); who.forEach(p => byName.set(p.plain, byName.has(p.plain) ? null : p));   // null: two accounts share the name
        const kv = makeKv(env.COURSE_KV), rows = [], notes = [];
        for (const c of scope) {
            const seen = new Set();
            if (c.tracked) {
                const root = c.prefix + 'trainee:', blocked = await readList(env.COURSE_KV, c.prefix).catch(() => ({}));
                kv.ops++;
                const keys = (await kv.keys(root, c.label)).filter(k => !blocked[k.slice(root.length)]);
                const recs = (await kv.getAll(keys, c.label)).filter(([, r]) => r && typeof r === 'object' && !r.rejected);
                // the progress record is read only where it decides something: a course whose days are done without passing
                const started = DONE_IS_PASSED.has(c.id) ? [] : recs.filter(([, r]) => Object.keys(r.dayProgress || {}).length).map(([k]) => c.prefix + 'progress:' + k.slice(root.length));
                const prog = new Map(await kv.getAll(started, c.label));
                for (const [k, r] of recs) {
                    const id = k.slice(root.length), plain = nameKey(r.name || [r.firstName, r.lastName].filter(Boolean).join(' '));
                    const p = byKey.get(id) || byName.get(plain) || null;
                    if (p) seen.add(p.username);
                    rows.push({ course: c.id, name: p ? p.name : String(r.name || plain || 'Unnamed'), batch: String((p ? p.batch : r.batch) || ''), username: p ? p.username : null,
                        account: p ? (p.active ? 'active' : 'inactive') : 'none', assignedAt: null, ...standing(c, r, prog.get(c.prefix + 'progress:' + id)) });
                }
            }
            for (const p of who) {
                if (seen.has(p.username) || !p.active || p.admin) continue;
                const g = p.given(c.topic); if (!g) continue;
                rows.push({ course: c.id, name: p.name, batch: p.batch, username: p.username, account: 'active', assignedAt: g.at, status: c.tracked ? 'not-started' : 'not-tracked',
                    done: 0, total: c.days, unit: c.unit, average: null, checksOpen: [], completedAt: null, lastActive: null });
            }
        }
        // a report must never look complete when it isn't
        if (kv.skipped.size) notes.push(`There’s more course data than one request can read, so part of it is missing here: ${[...kv.skipped].join(', ')}.`);
        return json({ success: true, rows, notes }, 200, noStore);
    } catch (err) { return json({ success: false, error: err.message }, 500, noStore); }
}
