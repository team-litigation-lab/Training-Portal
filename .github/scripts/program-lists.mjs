// 🎓 One list of programs (functions/_programs.js), and every other per-program list follows it (platform QA 2026-12-17):
//   - the uptime check (uptime.mjs) watches every program /api/launch opens (launch.js SSO_PROGRAMS), each by its own address.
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

fs.rmSync(tmp, { recursive: true, force: true });
if (failures.length) { console.log(`\n${failures.length} failure(s):`); failures.forEach((f, i) => console.log(`${i + 1}. ${f}`)); process.exit(1); }
console.log(`Every per-program list follows functions/_programs.js: the uptime check watches all ${sites.length} programs /api/launch opens.`);
