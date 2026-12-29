// 🎓 One list of programs (functions/_programs.js), and every other per-program list follows it (platform QA 2026-12-17):
//   - the uptime check (uptime.mjs) watches every program /api/launch opens (launch.js SSO_PROGRAMS), each by its own address;
//   - Program Progress (program-progress.js) and Attendance (_attendance.js) read every program that keeps records in the
//     course KV, with _programs.js's label and prefix and launch.js's address (Immigration Law keeps its progress in the
//     browser, so there is nothing of it to read: BROWSER_ONLY);
//   - Trainee Progress (progress-records.js) and Attendance (attendance.html) give a tab to every program the server lists
//     (program-progress.js and _attendance.js PROGRAMS), each course named as on its LSH Academy Index card (programs.html
//     PROGRAM_NAMES); the staff editions (staff: true in _programs.js) take no attendance and keep the server's label;
//   - topics_seed.sql (a new database's topics) names every topic as its card does.
// (launch.js SSO_PROGRAMS itself is checked against _programs.js by sso-audience.mjs.)
// Run: node --no-warnings .github/scripts/program-lists.mjs   (from the repository root; nothing is fetched)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const failures = []; const fail = (m) => failures.push(m);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lists-'));
const put = (name, text) => { const p = path.join(tmp, name); fs.writeFileSync(p, text); return pathToFileURL(p).href; };
const utilsUrl = put('_utils.mjs', fs.readFileSync('functions/_utils.js', 'utf8'));
const launch = await import(put('launch.mjs', fs.readFileSync('functions/api/launch.js', 'utf8').replace("'../_utils.js'", `'${utilsUrl}'`)));
const { COURSE_PROGRAMS } = await import(put('_programs.mjs', fs.readFileSync('functions/_programs.js', 'utf8')));
const label = Object.fromEntries(COURSE_PROGRAMS.map((p) => [p.topic, p.label]));

// 1. the uptime check reads every program's address from launch.js
const { programSites } = await import(pathToFileURL(path.resolve('.github/scripts/uptime.mjs')).href);
const sites = programSites();
const want = Object.entries(launch.SSO_PROGRAMS).map(([topic, url]) => `${topic} ${url}`).sort();
const have = sites.map((s) => `${s.topic} ${s.url}`).sort();
if (JSON.stringify(want) !== JSON.stringify(have)) fail(`uptime.mjs watches ${have.length} program address(es), launch.js opens ${want.length}: missing ${want.filter((x) => !have.includes(x)).join(' | ') || 'none'}; extra ${have.filter((x) => !want.includes(x)).join(' | ') || 'none'}`);
for (const s of sites) if (s.label !== label[s.topic]) fail(`uptime.mjs names ${s.topic} "${s.label}", _programs.js "${label[s.topic]}"`);

// 2. the server reads every program that keeps records in the course KV (the staff editions take no attendance)
const BROWSER_ONLY = ['il', 'ilstaff'];   // Immigration Law: a static course, progress in the browser (move it out of here when it gets Worker records)
const serverList = (file) => [...fs.readFileSync(file, 'utf8').matchAll(/^\s*\{ id: '([a-z]+)', label: '([^']+)', prefix: '([^']*)',(?: days: \d+,(?: unit: '[a-z]+',)?(?: dayIds: \[[\d, ]+\],)? url: '([^']+)')?/gm)]
    .map((m) => ({ id: m[1], label: m[2], prefix: m[3], url: m[4] }));
const progress = serverList('functions/api/program-progress.js'), attendance = serverList('functions/_attendance.js');
const progressIds = progress.map((p) => p.id), attendanceIds = attendance.map((p) => p.id);
const isStaff = (id) => !!(COURSE_PROGRAMS.find((p) => p.id === id) || {}).staff;
const kvIds = COURSE_PROGRAMS.map((p) => p.id).filter((id) => !BROWSER_ONLY.includes(id));
for (const [file, list, want] of [['functions/api/program-progress.js', progress, kvIds], ['functions/_attendance.js', attendance, kvIds.filter((id) => !isStaff(id))]]) {
    const ids = list.map((p) => p.id);
    if ([...ids].sort().join() !== [...want].sort().join()) fail(`${file} PROGRAMS (${ids}) should be the programs of _programs.js that keep records in the course KV${list === attendance ? ', without the staff editions' : ''} (${want}): missing ${want.filter((id) => !ids.includes(id)).join(', ') || 'none'}; extra ${ids.filter((id) => !want.includes(id)).join(', ') || 'none'}`);
    for (const p of list) {
        const reg = COURSE_PROGRAMS.find((x) => x.id === p.id); if (!reg) { fail(`${file} lists ${p.id}, which functions/_programs.js does not`); continue; }
        if (p.label !== reg.label || p.prefix !== reg.prefix) fail(`${file} has ${p.id} as "${p.label}" ${p.prefix || "''"}, _programs.js "${reg.label}" ${reg.prefix || "''"}`);
        if (list === progress && p.url !== launch.SSO_PROGRAMS[reg.topic]) fail(`${file} opens ${p.id} at ${p.url}, /api/launch at ${launch.SSO_PROGRAMS[reg.topic]}`);
    }
}

// 3. one tab per program the server keeps records for, on both admin pages (a staff edition's tab keeps the server's label)
const literal = (src, name) => { const m = new RegExp(`const ${name} = ([\\[{][\\s\\S]*?[\\]}]);`).exec(src); return m ? new Function(`return ${m[1]};`)() : null; };
const cardName = literal(fs.readFileSync('programs.html', 'utf8'), 'PROGRAM_NAMES');
if (!cardName) fail('programs.html: PROGRAM_NAMES not found');
for (const [page, serverFile, want] of [['progress-records.js', 'program-progress.js', progressIds], ['attendance.html', '_attendance.js', attendanceIds]]) {
    const src = fs.readFileSync(page, 'utf8'), order = literal(src, 'PROGRAM_ORDER'), names = literal(src, 'TRACK_NAMES');
    if (!order || !names) { fail(`${page}: PROGRAM_ORDER or TRACK_NAMES not found`); continue; }
    if (order.join() !== want.join()) fail(`${page} gives tabs to ${order}, ${serverFile} lists ${want}: missing ${want.filter((id) => !order.includes(id)).join(', ') || 'none'}; extra ${order.filter((id) => !want.includes(id)).join(', ') || 'none'}`);
    for (const id of order) {
        if (isStaff(id)) continue;   // a staff edition's tab shows the server's label (progLabel)
        const topic = (COURSE_PROGRAMS.find((p) => p.id === id) || {}).topic;
        if (cardName && names[id] !== cardName[topic]) fail(`${page} names ${id} "${names[id]}", its card on programs.html "${cardName && cardName[topic]}"`);
    }
}

// 4. a new database's topics carry the cards' names
for (const [, key, name] of fs.readFileSync('topics_seed.sql', 'utf8').matchAll(/\('([^']+)', '([^']+)', \d+\)/g))
    if (cardName && cardName[key] && cardName[key] !== name) fail(`topics_seed.sql names ${key} "${name}", its card "${cardName[key]}"`);

fs.rmSync(tmp, { recursive: true, force: true });
if (failures.length) { console.log(`\n${failures.length} failure(s):`); failures.forEach((f, i) => console.log(`${i + 1}. ${f}`)); process.exit(1); }
console.log(`Every per-program list follows functions/_programs.js: the uptime check watches all ${sites.length} programs /api/launch opens; Program Progress reads the ${progressIds.length} programs that keep records in the course KV (all but ${BROWSER_ONLY}) and Attendance the ${attendanceIds.length} that take attendance, and their pages have a tab for each.`);
