import { json, logActivity, hashPassword, verifyPassword, needsNewPassword, loginBlocked, loginFailed, MASTER_USERNAME, findUserByUsername, AMBIGUOUS_USERNAME_MESSAGE } from '../_utils.js';
import { resetEmailReady, emailOnFile, sendResetCode, checkResetCode, useResetCode } from '../_reset-code.js';

// POST /api/set-password: choosing a password without an administrator, for an account that is already approved.
// The account stays Approved: nothing here sends it back to Master Control -> Registrations.
//
//   { mode: 'first', username, portalMode, newPassword }
//       An account made without a password (the trainers' accounts hold SET_PASSWORD_MARK) chooses its first one.
//       Only while it has none: once set, this does nothing for that account.
//   { mode: 'forgot-send', username, email }
//       Forgot password, step 1: emails a one-time code to the address on file (_reset-code.js), when the two match an approved
//       account. The answer is the same either way, so it never says which usernames or emails exist.
//   { mode: 'forgot', username, email, code, newPassword }
//       Step 2: that code, and a new password. The username and email alone never change a password.
//       Accounts with no email on file (the trainers') can't use it, and nobody can until the reset email is set up (README):
//       an admin resets those in Master Control.
//
// Wrong answers count against the same throttle as wrong passwords at sign-in (10 in 10 minutes per username and
// connection). A new password ends the account's open sessions. The sign-in page then signs in with it.
const PASSWORD_RE = /^[\s\S]{8,128}$/;   // as at registration (api/register.js)

const RESET_OFF = 'Resetting a password by email is not available. Ask your trainer to set a new password for you (an admin: ask another admin).';
const BAD_CODE = "That code doesn't work. It may be mistyped, used or more than 15 minutes old. Check it, or go back and send a new one.";

export async function onRequestPost({ request, env, waitUntil }) {
    const db = env.DB;
    let body;
    try { body = await request.json(); } catch (e) { return json({ success: false, error: 'Invalid request body.' }, 400); }

    const mode = body.mode;
    const username = String(body.username || '').trim();
    const newPassword = String(body.newPassword || '');
    if (mode !== 'first' && mode !== 'forgot-send' && mode !== 'forgot') return json({ success: false, error: 'Invalid request.' }, 400);
    if (!username) return json({ success: false, error: 'Please enter your username.' }, 400);
    if (mode !== 'forgot-send' && !PASSWORD_RE.test(newPassword)) return json({ success: false, error: 'Password must be at least 8 characters long (up to 128). Any characters are fine.' }, 400);
    if (username.toLowerCase() === MASTER_USERNAME.toLowerCase()) {
        return json({ success: false, error: "The Master Account's password is set in Cloudflare, not here." }, 403);
    }
    if (mode !== 'first' && !resetEmailReady(env)) return json({ success: false, code: 'RESET_OFF', error: RESET_OFF }, 503);
    if (await loginBlocked(db, request, username)) {
        return json({ success: false, error: 'Too many tries. Wait 10 minutes and try again, or ask your trainer.', code: 'TOO_MANY_TRIES' }, 429);
    }

    const found = await findUserByUsername(db, username);
    if (found.ambiguous) return json({ success: false, code: 'AMBIGUOUS_USERNAME', error: AMBIGUOUS_USERNAME_MESSAGE }, 409);
    const user = found.user;

    if (mode === 'first') {
        const want = body.portalMode === 'Admin' ? 'Admin' : 'Trainee';
        if (!user || !needsNewPassword(user.password) || (user.user_type || 'Trainee') !== want || user.status !== 'Approved') {
            await loginFailed(db, request, username);
            return json({ success: false, error: 'This account already has a password. Log in with it, or use Forgot password.' }, 409);
        }
    } else {
        const email = String(body.email || '').trim().toLowerCase();
        if (!email) return json({ success: false, error: 'Please enter the email you registered with.' }, 400);
        const match = !!user && !!emailOnFile(user) && emailOnFile(user) === email && user.status === 'Approved';
        if (mode === 'forgot-send') {
            await loginFailed(db, request, username);   // every request counts, a match or not: the wait says nothing either
            if (match) {
                // sent after the answer, so how long the answer takes doesn't give a match away
                const sending = sendResetCode(env, user).catch((e) => console.error('password reset email failed', e));
                if (waitUntil) waitUntil(sending); else await sending;
            }
            return json({ success: true, sent: true });
        }
        const code = String(body.code || '').replace(/[\s-]/g, '');
        if (!/^\d{8}$/.test(code)) return json({ success: false, error: 'Please enter the 8-digit code from the email.' }, 400);
        if (!match || !(await checkResetCode(env, user, code))) {
            await loginFailed(db, request, username);
            return json({ success: false, code: 'BAD_CODE', error: BAD_CODE }, 401);
        }
        if (await verifyPassword(newPassword, user.password)) {
            return json({ success: false, error: "That's already your password: go back and log in with it." }, 409);
        }
        if (!(await useResetCode(env, user, code))) return json({ success: false, code: 'BAD_CODE', error: BAD_CODE }, 401);
    }

    await db.prepare(`UPDATE users SET password = ? WHERE id = ?`).bind(await hashPassword(newPassword), user.id).run();
    try { await db.prepare(`DELETE FROM heartbeats WHERE username = ?`).bind(user.username).run(); } catch (e) { /* none */ }
    await logActivity(db, user.username, user.batch_id, mode === 'first' ? 'set-first-password' : 'forgot-password-reset', null);
    return json({ success: true, userType: user.user_type });
}
