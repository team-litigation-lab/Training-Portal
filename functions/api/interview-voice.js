import { json, requireSession } from '../_utils.js';
import { guardPublicSim } from '../_sim-guard.js';

// 🎙 The Mock Interview's voices (client-matching/mock.js): one interviewer's line in, natural speech (MP3) out.
// Deepgram Aura 2 on Workers AI, through this Pages project's AI binding (`AI`): $0.03 per 1,000 characters past Cloudflare's free
// daily allowance, so what everyone together may use in a day is capped (VOICE_DAILY_CHARS, default 3500: about the free
// allowance, or one to two interviews). Without the binding, past the cap or on any error the page uses the browser's own voice.
//   POST { who: 'daniel'|'karen'|'victor'|'marisol', text }  →  audio/mpeg, or { success: false, error }
const SPEAKERS = { daniel: 'orpheus', karen: 'athena', victor: 'saturn', marisol: 'minerva' };
const MAX_TEXT = 900;

export async function onRequestPost({ request, env }) {
    const auth = await requireSession(request, env);
    if (!auth.ok) return auth.response;
    const blocked = await guardPublicSim(request, env);   // (this site's own pages only, and a limit per connection)
    if (blocked) return blocked;
    if (!env.AI) return json({ success: false, error: 'No voice service is set up.' }, 501);
    let body;
    try { body = await request.json(); } catch (e) { return json({ success: false, error: 'Invalid request body.' }, 400); }
    const speaker = Object.hasOwn(SPEAKERS, String(body && body.who)) ? SPEAKERS[body.who] : '';
    const text = String((body && body.text) || '').replace(/\s+/g, ' ').trim();
    if (!speaker || !text || text.length > MAX_TEXT) return json({ success: false, error: 'who and a short text are required.' }, 400);

    const cap = Number(env.VOICE_DAILY_CHARS) > 0 ? Number(env.VOICE_DAILY_CHARS) : 3500, day = new Date().toISOString().slice(0, 10);
    try {
        const db = env.TRAINING_DB;
        await db.prepare('CREATE TABLE IF NOT EXISTS interview_voice_day (day TEXT PRIMARY KEY, chars INTEGER NOT NULL DEFAULT 0)').run();
        // counted before the speech is made, in one statement, so requests at the same moment can't pass the cap together
        const row = await db.prepare(`INSERT INTO interview_voice_day (day, chars) SELECT ?1, ?2 WHERE ?2 <= ?3
            ON CONFLICT(day) DO UPDATE SET chars = chars + ?2 WHERE chars + ?2 <= ?3 RETURNING chars`).bind(day, text.length, cap).first();
        if (!row) return json({ success: false, error: 'Today’s voice allowance is used up.' }, 429);
    } catch (e) {
        console.error('interview-voice: the counter failed', e);   // (uncounted speech could cost without limit)
        return json({ success: false, error: 'The voice service is unavailable.' }, 503);
    }
    try {
        const r = await env.AI.run('@cf/deepgram/aura-2-en', { text, speaker, encoding: 'mp3' }, { returnRawResponse: true });
        if (!r.ok) throw new Error('voice error ' + r.status);
        return new Response(r.body, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, no-store' } });
    } catch (e) {
        console.error('interview-voice:', e && e.message || e);
        return json({ success: false, error: 'The voice service is unavailable.' }, 502);
    }
}
