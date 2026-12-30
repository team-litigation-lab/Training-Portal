import { json, getSiteState, buildFullName, MASTER_USERNAME } from '../_utils.js';
import { overRate } from '../_sim-guard.js';
import { runAi } from '../_ai-gateway.js';
import { ensureSimResultsTable } from './call-results.js';
import { readPass, TRACK_TOOLS } from '../_track-pass.js';

// 🎙 What a track on its own site asks of the Portal (Client Matching Essentials' Mock Interview), from its Worker, server to server:
//   POST /api/track   Authorization: Bearer <the person's pass> (functions/_track-pass.js)
//     { action: 'ai', system, messages: [{ role: 'user'|'model', text }], json, maxTokens }  → { success, text }   (the shared AI budget, as /api/sim-ai)
//     { action: 'result', scenario, score, summary, details }  → { success }   (simulator_results, as /api/sim-results)
// Who it is comes from the pass alone, and the account is read again on every call: a revoked one, or a locked site, is refused.
const MAX_MESSAGES = 60, MAX_CHARS = 40000;

async function person(env, pass) {
    if (pass.admin && !pass.u) return { username: MASTER_USERNAME, fullName: 'Master Account' };
    const u = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(pass.u).first();
    if (!u || u.status !== 'Approved' || (u.user_type === 'Admin') !== pass.admin) return null;
    return { username: u.username, fullName: buildFullName(u) || u.username };
}

export async function onRequestPost({ request, env }) {
    const pass = await readPass(String(env.PORTAL_SSO_SECRET || '').trim(), (request.headers.get('Authorization') || '').replace(/^Bearer /, ''));
    if (!pass) return json({ success: false, error: 'Please open the course from the Portal again.' }, 401);
    const who = await person(env, pass).catch(() => null);
    if (!who) return json({ success: false, error: 'Please open the course from the Portal again.' }, 401);
    if ((await getSiteState(env.DB)).locked) return json({ success: false, error: 'The Portal is locked for now. Please try again later.' }, 423);
    let body = null;
    try { body = await request.json(); } catch (e) { /* refused below */ }
    if (!body || typeof body !== 'object') return json({ success: false, error: 'Invalid request body.' }, 400);
    // (by person, not by connection: every call comes from the track's Worker)
    if (await overRate(env, 'track:' + who.username)) return json({ success: false, error: 'Too many requests. Wait a few minutes and try again.' }, 429);

    if (body.action === 'ai') {
        const messages = (Array.isArray(body.messages) ? body.messages.slice(-MAX_MESSAGES) : []).filter((m) => m && typeof m === 'object');
        if (!messages.length) return json({ success: false, error: 'messages is required.' }, 400);
        if (String(body.system || '').length + messages.reduce((a, m) => a + String(m.text || '').length, 0) > MAX_CHARS) return json({ success: false, error: 'Request is too long.' }, 413);
        const r = await runAi(env.TRAINING_DB, env, { module: 'portal', user: who.username, system: String(body.system || ''), messages, json: !!body.json, maxTokens: body.maxTokens, review: false });
        return json(r.body, r.status);
    }
    if (body.action === 'result') {
        const n = Number(body.score);
        if (body.score == null || body.score === '' || typeof body.score === 'boolean' || !Number.isFinite(n)) return json({ success: false, error: 'score is required.' }, 400);
        try {
            await ensureSimResultsTable(env.TRAINING_DB);
            await env.TRAINING_DB.prepare('INSERT INTO simulator_results (username, full_name, simulator, scenario, score, summary, details, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
                .bind(who.username, who.fullName, TRACK_TOOLS[pass.tool], String(body.scenario || '').slice(0, 160), Math.max(0, Math.min(100, Math.round(n))),
                    String(body.summary || '').slice(0, 600), JSON.stringify(body.details || {}).slice(0, 20000), new Date().toISOString()).run();
            return json({ success: true });
        } catch (e) {
            console.error('track: the result was not saved', e);
            return json({ success: false, error: 'The score could not be saved.' }, 500);
        }
    }
    return json({ success: false, error: 'Unknown action.' }, 400);
}
