// Uptime check for the live LSH training sites (run by .github/workflows/uptime.yml).
// Prints a Markdown report and exits 1 if any check fails. Each check is retried
// once after 20 s so a single blip doesn't open an issue. The checks run side by side,
// so a bad day with every site slow still ends in about a minute.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// 🎓 Every program the Portal opens, read from functions/api/launch.js (SSO_PROGRAMS: the address of each program in
// functions/_programs.js), so a program is watched from the day it is added there. This list once named six programs by
// hand and missed the eleven added later (platform QA 2026-12-17). .github/scripts/program-lists.mjs checks it reads all.
const fromRepo = (file) => fs.readFileSync(new URL('../../' + file, import.meta.url), 'utf8');
export function programSites(launchSrc = fromRepo('functions/api/launch.js'), programsSrc = fromRepo('functions/_programs.js')) {
    const block = (launchSrc.match(/export const SSO_PROGRAMS = \{([\s\S]*?)\n\};/) || [])[1] || '';
    const labels = Object.fromEntries([...programsSrc.matchAll(/\{ topic: '([^']+)', id: '[^']+', label: '([^']+)'/g)].map((m) => [m[1], m[2]]));
    return [...block.matchAll(/^\s*'([^']+)':\s*'(https:\/\/[^']+)'/gm)].map((m) => ({ topic: m[1], label: labels[m[1]] || m[1], url: m[2] }));
}

function checks() {
    const programs = programSites();
    if (!programs.length) throw new Error('No program addresses found in functions/api/launch.js (SSO_PROGRAMS): the uptime check would watch none.');
    return [
        { name: 'LSH Nexus (home)', url: 'https://cm-training-activity.pages.dev/', expect: '<html' },
        { name: 'LSH Nexus (database)', url: 'https://cm-training-activity.pages.dev/api/site-state', json: (b) => b && b.success === true },
        { name: 'LSH Nexus (Docket simulator)', url: 'https://cm-training-activity.pages.dev/simulators/docket.html', expect: '<html' },
        ...programs.map((p) => ({ name: `${p.label} course`, url: p.url, expect: '<html' })),
        { name: 'CMS (home)', url: 'https://lshcasemanagementtraining-trainingcrm.pages.dev/', expect: 'front-desk-drill.js' },
        // the CMS's site state: it answers paused (true/false) once its database is reachable (Lock/Unlock, and its
        // locked field, were removed from the CMS)
        { name: 'CMS (database)', url: 'https://lshcasemanagementtraining-trainingcrm.pages.dev/api/state', json: (b) => b && typeof b.paused === 'boolean' },
        // The two other tools a signed-in person reaches through SSO (functions/api/launch.js SSO_TOOLS).
        { name: 'LSH Atlas', url: 'https://lsh-knowledge-base.legalsupporthelp.workers.dev/', expect: '<html' },
        { name: 'LSH CommX', url: 'https://lshringchannel.legalsupporthelp.workers.dev/', expect: '<html' }
    ];
}

async function run(c) {
    const t0 = Date.now();
    try {
        const res = await fetch(c.url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'LSH-uptime-check' } });
        const text = await res.text();
        const ms = Date.now() - t0;
        if (!res.ok) return { ok: false, ms, detail: `HTTP ${res.status}` };
        if (c.expect && !text.includes(c.expect)) return { ok: false, ms, detail: `page loaded but "${c.expect}" is missing` };
        if (c.json) { let b; try { b = JSON.parse(text); } catch (e) { return { ok: false, ms, detail: 'not JSON' }; } if (!c.json(b)) return { ok: false, ms, detail: `unexpected answer: ${text.slice(0, 120)}` }; }
        return { ok: true, ms, detail: `HTTP ${res.status}` };
    } catch (e) { return { ok: false, ms: Date.now() - t0, detail: e.name === 'TimeoutError' ? 'no answer within 20 s' : e.message }; }
}

// 🚀 Is the live site the latest code? The commit the live course was built from (its /deploy.json, written by its
// build/deploy-info.cjs) is compared with its GitHub main's; a course without one yet is compared by the page's build
// stamp (APP_BUILD in index.html), which only follows the page's own files. A deploy that stopped (a failed
// Cloudflare build, build minutes used up, an expired token) shows here instead of going unnoticed for days. A main
// commit under 45 minutes old is given time to deploy.
const DEPLOYS = [
    { name: 'Standard Foundational Training deploy', live: 'https://foundational-training.legalsupporthelp.workers.dev/', repo: 'team-litigation-lab/Foundational-Training' }
];
const stamp = (html) => (String(html).match(/APP_BUILD = "([^"]+)"/) || [])[1] || null;
async function deployed(d) {
    const t0 = Date.now(), gh = { 'User-Agent': 'LSH-uptime-check', Accept: 'application/vnd.github+json' };
    if (process.env.GH_TOKEN) gh.Authorization = 'Bearer ' + process.env.GH_TOKEN;
    try {
        const api = `https://api.github.com/repos/${d.repo}/commits/main`;
        let res = await fetch(api, { headers: gh, signal: AbortSignal.timeout(20000) });
        if (!res.ok && gh.Authorization) { delete gh.Authorization; res = await fetch(api, { headers: gh, signal: AbortSignal.timeout(20000) }); }   // (a public repository reads without the token)
        const commit = await res.json();
        if (!res.ok || !commit.sha) return { ok: false, ms: Date.now() - t0, detail: `GitHub didn't give main's latest commit (HTTP ${res.status})` };
        const age = (Date.now() - Date.parse(commit.commit.committer.date)) / 60000;
        const info = await fetch(d.live + 'deploy.json?uptime=' + Date.now(), { headers: { 'User-Agent': 'LSH-uptime-check' }, signal: AbortSignal.timeout(20000) })
            .then(async (r) => r.ok ? JSON.parse(await r.text()) : null).catch(() => null);
        if (info && info.commit) {
            const ms = Date.now() - t0, have = String(info.commit).slice(0, 7), want = commit.sha.slice(0, 7);
            if (String(info.commit) === commit.sha) return { ok: true, ms, detail: `live is main (commit ${have})` };
            if (age < 45) return { ok: true, ms, detail: `main is ${Math.round(age)} min old: deploying (live ${have}, main ${want})` };
            return { ok: false, ms, detail: `live is commit ${have} but main is ${want}, ${Math.round(age / 60)} h old: the deploy has stopped (check the Cloudflare build)` };
        }
        const want = stamp(await (await fetch(`https://raw.githubusercontent.com/${d.repo}/${commit.sha}/index.html`, { signal: AbortSignal.timeout(20000) })).text());
        const have = stamp(await (await fetch(d.live + '?uptime=' + Date.now(), { headers: { 'User-Agent': 'LSH-uptime-check' }, signal: AbortSignal.timeout(20000) })).text());
        const ms = Date.now() - t0;
        if (!want || !have) return { ok: false, ms, detail: `no build stamp to compare (live ${have || 'none'}, main ${want || 'none'})` };
        if (have === want) return { ok: true, ms, detail: `live is main (${have})` };
        if (age < 45) return { ok: true, ms, detail: `main is ${Math.round(age)} min old: deploying (live ${have}, main ${want})` };
        return { ok: false, ms, detail: `live is ${have} but main is ${want}, ${Math.round(age / 60)} h old: the deploy has stopped (check the Cloudflare build)` };
    } catch (e) { return { ok: false, ms: Date.now() - t0, detail: e.name === 'TimeoutError' ? 'no answer within 20 s' : e.message }; }
}
async function main() {
    const rows = [];
    let down = 0;
    const CHECKS = checks();
    const results = await Promise.all(CHECKS.map(async (c) => {
        let r = await run(c);
        if (!r.ok) { await new Promise(res => setTimeout(res, 20000)); r = await run(c); }
        return r;
    }));
    CHECKS.forEach((c, i) => {
        const r = results[i];
        if (!r.ok) down++;
        rows.push(`| ${r.ok ? '✅' : '🔴'} | ${c.name} | ${c.url} | ${r.detail} | ${r.ms} ms |`);
    });
    for (const d of DEPLOYS) {
        const r = await deployed(d);
        if (!r.ok) down++;
        rows.push(`| ${r.ok ? '✅' : '🔴'} | ${d.name} | ${d.live} | ${r.detail} | ${r.ms} ms |`);
    }
    console.log(`### Uptime check · ${new Date().toISOString().replace('T', ' ').slice(0, 16)} UTC\n`);
    console.log(down ? `**${down} of ${rows.length} checks failed.**\n` : `All ${rows.length} checks passed.\n`);
    console.log('| | Site | Address | Result | Time |\n|---|---|---|---|---|');
    console.log(rows.join('\n'));
    if (down) console.log(`\nWorkflow run: ${process.env.GITHUB_SERVER_URL || ''}/${process.env.GITHUB_REPOSITORY || ''}/actions/runs/${process.env.GITHUB_RUN_ID || ''}`);
    process.exit(down ? 1 : 0);
}
// run only when started as a script (program-lists.mjs imports programSites from here without checking any site)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
