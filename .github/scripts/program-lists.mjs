// 🎓 One list of programs (functions/_programs.js), and every other per-program list follows it (platform QA 2026-12-17):
//   - the uptime check (uptime.mjs) watches every program /api/launch opens (launch.js SSO_PROGRAMS), each by its own address;
//   - Trainee Progress (progress-records.js) and Attendance (attendance.html) give a tab to every program the server lists
//     (program-progress.js and _attendance.js PROGRAMS), each named as on its LSH Academy Index card (programs.html PROGRAM_NAMES).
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

// 2. one tab per program the server keeps records for, on both admin pages
const serverIds = (file) => [...fs.readFileSync(file, 'utf8').matchAll(/^\s*\{ id: '([a-z]+)', label: '/gm)].map((m) => m[1]);
const progressIds = serverIds('functions/api/program-progress.js'), attendanceIds = serverIds('functions/_attendance.js');
if (progressIds.join() !== attendanceIds.join()) fail(`program-progress.js PROGRAMS (${progressIds}) and _attendance.js PROGRAMS (${attendanceIds}) list different programs`);
const unknown = progressIds.filter((id) => !COURSE_PROGRAMS.some((p) => p.id === id));
if (unknown.length) fail(`program-progress.js lists ${unknown} that functions/_programs.js does not`);
const literal = (src, name) => { const m = new RegExp(`const ${name} = ([\\[{][\\s\\S]*?[\\]}]);`).exec(src); return m ? new Function(`return ${m[1]};`)() : null; };
const cardName = literal(fs.readFileSync('programs.html', 'utf8'), 'PROGRAM_NAMES');
if (!cardName) fail('programs.html: PROGRAM_NAMES not found');
for (const page of ['progress-records.js', 'attendance.html']) {
    const src = fs.readFileSync(page, 'utf8'), order = literal(src, 'PROGRAM_ORDER'), names = literal(src, 'TRACK_NAMES');
    if (!order || !names) { fail(`${page}: PROGRAM_ORDER or TRACK_NAMES not found`); continue; }
    if (order.join() !== progressIds.join()) fail(`${page} gives tabs to ${order}, the server keeps records for ${progressIds}: missing ${progressIds.filter((id) => !order.includes(id)).join(', ') || 'none'}; extra ${order.filter((id) => !progressIds.includes(id)).join(', ') || 'none'}`);
    for (const id of order) {
        const topic = (COURSE_PROGRAMS.find((p) => p.id === id) || {}).topic;
        if (cardName && names[id] !== cardName[topic]) fail(`${page} names ${id} "${names[id]}", its card on programs.html "${cardName && cardName[topic]}"`);
    }
}

fs.rmSync(tmp, { recursive: true, force: true });
if (failures.length) { console.log(`\n${failures.length} failure(s):`); failures.forEach((f, i) => console.log(`${i + 1}. ${f}`)); process.exit(1); }
console.log(`Every per-program list follows functions/_programs.js: the uptime check watches all ${sites.length} programs /api/launch opens; Trainee Progress and Attendance have a tab for each of the ${progressIds.length} programs the server keeps records for.`);
