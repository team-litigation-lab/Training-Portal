import { json, getCookie, verifySessionToken, requireSession, upsertSessionHeartbeat, HEARTBEAT_GRACE_SECONDS, SESSION_IDLE_SECONDS, idleLimitSeconds, idleMessage, sessionIdle, renewedSessionCookie, MASTER_USERNAME, sessionGoogleOk, googleNeededMessage, buildFullName, sessionPasswordStillCurrent, PASSWORD_CHANGED_MESSAGE } from '../_utils.js';

export async function onRequestGet({ request, env }) {
    // Who's currently online, their real name, and which case they're
    // viewing — that's admin dashboard info, not something every visitor
    // should be able to pull with no login at all.
    // (👁 the Staff view reads it too: Online & Activity → Who's Online)
    const auth = await requireSession(request, env, { adminOnly: true, allowStaffRead: true });
    if (!auth.ok) return auth.response;

    const { results } = await env.DB.prepare(
        `SELECT username, full_name, batch_id, user_type, current_case, last_seen
         FROM heartbeats ORDER BY last_seen DESC`
    ).all();
    return json(results || []);
}

export async function onRequestPost({ request, env }) {
    // NOTE: deliberately NOT using requireSession() here. requireSession()
    // treats a session as dead unless a *recent* heartbeats row already
    // exists (isSessionHeartbeatAlive) — but this endpoint's whole job is
    // to create/refresh that very row. Right after login there is no row
    // yet, so requireSession() would 401 with SESSION_EXPIRED on the very
    // first heartbeat tick and immediately log the user back out.
    //
    // So this endpoint does the lighter checks itself: valid signed
    // session cookie + still-approved account. It intentionally skips the
    // "is there already a live heartbeat" check, since that check doesn't
    // make sense for the endpoint that establishes liveness in the first
    // place.
    const token = getCookie(request, 'lsh_session');
    const session = await verifySessionToken(token, env.SESSION_SECRET);
    if (!session) {
        return json({ success: false, error: 'Not authenticated.', code: 'NOT_AUTHENTICATED' }, 401);
    }
    if (!sessionGoogleOk(env, session)) {
        return json({ success: false, error: googleNeededMessage(env), code: 'GOOGLE_REQUIRED' }, 401);
    }

    // The Master Account has no users row by design (login.js): skip the
    // revocation check for it, as requireSession, me.js and _middleware.js do.
    // (the name shown for them in Online now and Trainee Monitoring is the account's own, as /api/me gives it: never one the page sends)
    let accountName = session.fullName || session.username;
    if (session.username !== MASTER_USERNAME) {
        const liveUser = await env.DB.prepare(`SELECT status, first_name, mi, last_name, suffix FROM users WHERE username = ?`).bind(session.username).first();
        if (!liveUser || liveUser.status !== 'Approved') {
            return json({ success: false, error: 'Your access has been revoked.', code: 'ACCESS_REVOKED' }, 401);
        }
        // 🔑 a session signed in with a password the account no longer has can't keep itself alive (_utils.js passwordStamp)
        if (!(await sessionPasswordStillCurrent(env, session))) {
            return json({ success: false, error: PASSWORD_CHANGED_MESSAGE, code: 'NOT_AUTHENTICATED' }, 401);
        }
        accountName = buildFullName(liveUser) || accountName;
    }

    const db = env.DB;
    // 🔓 8 hours with no activity ends an Admin's session and a 👁 staff-view one (idleLimitSeconds): a tab that comes back after that
    // can't bring it back with a beat. A trainee's carries on however long it was idle. A sign-in younger than that is good with no row yet (the first beat after logging in).
    const row = await db.prepare(`SELECT 1 AS ok FROM heartbeats WHERE username = ? AND datetime(last_seen) >= datetime('now', ?)`)
        .bind(session.username, `-${idleLimitSeconds(session.userType, session.staffView === true)} seconds`).first().catch(() => null);
    const fresh = Number(session.iat) && (Date.now() / 1000 - Number(session.iat)) < SESSION_IDLE_SECONDS;
    if (!row && !fresh) {
        const idle = (await sessionIdle(db, session).catch(() => false)) === 'idle';   // (the 8-hour rule, said so: idle: true)
        return json({ success: false, error: idle ? idleMessage(session) : 'Session expired.', code: 'SESSION_EXPIRED', ...(idle ? { idle: true } : {}) }, 401);
    }
    let body;
    try { body = await request.json(); } catch (e) { return json({ success: false, error: 'Invalid request body.' }, 400); }
    const { currentCase } = body;

    // Identity comes from the verified session, not the request body —
    // otherwise anyone could POST a heartbeat claiming to be any username,
    // overwriting that user's "currently online" row. The name too: a fullName in the body used to be shown as is, so a
    // trainee could appear in Online now and Trainee Monitoring under anyone's name.
    await upsertSessionHeartbeat(db, {
        username: session.username,
        fullName: accountName,
        batchId: session.batchId,
        userType: session.userType,
        currentCase: currentCase || null
    });

    // 🔁 the cookie renewed while the session is in use (renewedSessionCookie): an old 12-hour one no longer runs out mid-work
    const renewed = await renewedSessionCookie(env, session);
    const headers = renewed ? { 'Set-Cookie': renewed } : {};
    return json({ success: true, graceSeconds: HEARTBEAT_GRACE_SECONDS }, 200, headers);
}
