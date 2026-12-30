import { json, getCookie, verifySessionToken, getSiteState, upsertSessionHeartbeat, buildFullName, sessionGoogleOk, googleNeededMessage, sessionPasswordCurrent, PASSWORD_CHANGED_MESSAGE, sessionIdle, idleMessage } from '../_utils.js';

// Who is signed in on this browser? GET /api/me → { success: true, user: { username, fullName, userType, batchId } } or 401.
// A page opened in a new tab (coming back from a program, or a bookmark) has the signed cookie but no copy of the person in the
// tab's own storage: it asks here, remembers the answer, and the heartbeat starts again, so nobody is sent to the sign-in page
// while they are signed in. The cookie is the credential; this only reads it (and restarts the heartbeat, like the sign-in does).
export async function onRequestGet({ request, env }) {
    const session = await verifySessionToken(getCookie(request, 'lsh_session'), env.SESSION_SECRET);
    if (!session) return json({ success: false, code: 'NOT_AUTHENTICATED' }, 401, { 'Cache-Control': 'no-store' });
    if (!sessionGoogleOk(env, session)) return json({ success: false, code: 'GOOGLE_REQUIRED', error: googleNeededMessage(env) }, 401, { 'Cache-Control': 'no-store' });
    if ((await getSiteState(env.DB)).locked) return json({ success: false, code: 'SITE_LOCKED' }, 423, { 'Cache-Control': 'no-store' });
    let fullName = session.fullName || session.username;
    // 👁 a Staff sign-in's session (login.js staffView), while the account is still ticked Staff: the page shows the staff view
    let staffView = false;
    if (session.username !== 'LSHADMIN123') {
        const u = await env.DB.prepare(`SELECT * FROM users WHERE username = ?`).bind(session.username).first();
        if (!u || u.status !== 'Approved') return json({ success: false, code: 'ACCESS_REVOKED' }, 401, { 'Cache-Control': 'no-store' });
        // 🔑 (signed in with a password the account no longer has: _utils.js passwordStamp)
        if (!(await sessionPasswordCurrent(env, session, u))) return json({ success: false, code: 'NOT_AUTHENTICATED', error: PASSWORD_CHANGED_MESSAGE }, 401, { 'Cache-Control': 'no-store' });
        fullName = buildFullName(u) || fullName;
        staffView = session.staffView === true && session.userType === 'Trainee' && Number(u.is_staff) === 1;
    }
    // an Admin's or a 👁 staff-view session the 8-hour rule ended: answering would restart its heartbeat from the cookie alone
    const ended = await sessionIdle(env.DB, session);
    if (ended) return json({ success: false, code: 'SESSION_EXPIRED', error: ended === 'idle' ? idleMessage(session) : 'Session expired.', ...(ended === 'idle' ? { idle: true } : {}) }, 401, { 'Cache-Control': 'no-store' });
    await upsertSessionHeartbeat(env.DB, { username: session.username, fullName, batchId: session.batchId, userType: session.userType });
    return json({ success: true, user: { username: session.username, fullName, userType: session.userType, batchId: session.batchId || null, ...(staffView ? { staffView: true } : {}) } }, 200, { 'Cache-Control': 'no-store' });
}
