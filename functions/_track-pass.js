import { b64url } from './_utils.js';

// 🎙 A track on its own site (Client Matching Essentials, the clientmatrchingessentials repo) that needs the Portal while it is open: its Mock
// Interview's AI and the score it saves (functions/api/track.js). Its Worker holds none of the Portal's secrets. When it checks a person's
// sign-in ticket (/api/verify-ticket) it is given that person's pass: signed here with PORTAL_SSO_SECRET under its own label, so a
// ticket can't be used as a pass nor a pass as a ticket, for that track alone, for the 8 hours its session lasts. The Worker keeps it
// server-side. What a pass can do is only what the person could already do signed in here; /api/track checks the account again each time.
// The tracks that get one → the name their scores are saved under
export const TRACK_TOOLS = { clienttrack: 'Mock Client Interview', 'STAFF CLIENT INTERVIEW PREP': 'Mock Client Interview' };   // (its staff edition too)
const HOURS = 8;
const enc = new TextEncoder();
const keyOf = (secret, use) => crypto.subtle.importKey('raw', enc.encode('portal-track:' + secret), { name: 'HMAC', hash: 'SHA-256' }, false, [use]);
const bytes = (s) => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

// who: { tool, admin, u: their Portal account id ('' for the Master Account) }
export async function makePass(secret, who, now = Date.now()) {
    const payload = b64url(enc.encode(JSON.stringify({ k: who.tool, r: who.admin ? 'a' : 't', u: String(who.u || ''), exp: now + HOURS * 3600000 })));
    return payload + '.' + b64url(await crypto.subtle.sign('HMAC', await keyOf(secret, 'sign'), enc.encode(payload)));
}
// → { tool, admin, u } or null
export async function readPass(secret, pass, now = Date.now()) {
    const parts = String(pass || '').split('.');
    if (!secret || parts.length !== 2) return null;
    try {
        if (!await crypto.subtle.verify('HMAC', await keyOf(secret, 'verify'), bytes(parts[1]), enc.encode(parts[0]))) return null;
        const p = JSON.parse(new TextDecoder().decode(bytes(parts[0])));
        if (!Object.hasOwn(TRACK_TOOLS, p.k) || !(p.exp > now) || !['a', 't'].includes(p.r)) return null;
        return { tool: p.k, admin: p.r === 'a', u: String(p.u || '') };
    } catch (e) { return null; }
}
