// Forgot password's one-time code (api/set-password.js): emailed to the address on file, so knowing a username and an email
// address is not enough to take an account over.
//   - 8 digits, good for 15 minutes, used once, 5 tries counted on the account itself (from any connection); a new code replaces the last.
//   - At most one email a minute and 5 an hour per account. Only a keyed hash of the code is stored.
//   - Sent through Postmark, with the settings the practice email uses (api/email-practice.js): POSTMARK_SERVER_TOKEN (secret) and
//     EMAIL_FROM. Without both, Forgot password is off: an admin sets a new password in Master Control instead.
const LIFE_MS = 15 * 60 * 1000, GAP_MS = 60 * 1000, WINDOW_MS = 60 * 60 * 1000, MAX_SENDS = 5, MAX_TRIES = 5;

export const resetEmailReady = (env) => !!(env.POSTMARK_SERVER_TOKEN && env.EMAIL_FROM && env.SESSION_SECRET);

async function ensureTable(db) {
    await db.prepare(`CREATE TABLE IF NOT EXISTS password_reset_codes (user_id INTEGER PRIMARY KEY, code_hash TEXT NOT NULL, email TEXT NOT NULL,
        expires_at INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0, sent_at INTEGER NOT NULL, window_at INTEGER NOT NULL, sends INTEGER NOT NULL DEFAULT 1)`).run();
}

async function hashCode(env, userId, code) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(`password-reset:${userId}:${code}`));
    return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function newCode() {
    const n = new Uint32Array(1), top = Math.floor(2 ** 32 / 1e8) * 1e8;
    do { crypto.getRandomValues(n); } while (n[0] >= top);   // every code equally likely
    return String(n[0] % 1e8).padStart(8, '0');
}

export const emailOnFile = (user) => String((user && user.email) || '').trim().toLowerCase();

// Makes a code and emails it. False when one was sent in the last minute, or 5 were in the last hour (the last code still works).
export async function sendResetCode(env, user) {
    const db = env.DB, now = Date.now(), code = newCode(), email = emailOnFile(user);
    await ensureTable(db);
    const saved = await db.prepare(`INSERT INTO password_reset_codes (user_id, code_hash, email, expires_at, tries, sent_at, window_at, sends) VALUES (?1, ?2, ?3, ?4, 0, ?5, ?5, 1)
        ON CONFLICT(user_id) DO UPDATE SET code_hash = ?2, email = ?3, expires_at = ?4, tries = 0, sent_at = ?5,
            sends = CASE WHEN window_at <= ?6 THEN 1 ELSE sends + 1 END, window_at = CASE WHEN window_at <= ?6 THEN ?5 ELSE window_at END
        WHERE sent_at <= ?7 AND (window_at <= ?6 OR sends < ?8)`)
        .bind(user.id, await hashCode(env, user.id, code), email, now + LIFE_MS, now, now - WINDOW_MS, now - GAP_MS, MAX_SENDS).run();
    if (!saved.meta.changes) return false;
    const r = await fetch('https://api.postmarkapp.com/email', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-Postmark-Server-Token': env.POSTMARK_SERVER_TOKEN },
        body: JSON.stringify({
            From: env.EMAIL_FROM, To: email, Subject: 'Your LSH Training Portal reset code',
            TextBody: `Your code to reset your LSH Training Portal password is ${code}\n\nIt works once, for 15 minutes. Never give it to anyone: no trainer or admin will ask for it.\n\nIf you didn't ask to reset your password, ignore this email. Your password has not changed.`,
            MessageStream: 'outbound', Tag: 'password-reset'
        })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || data.ErrorCode) throw new Error(`Postmark ${r.status}, error ${data.ErrorCode || 'unknown'}`);
    return true;
}

// Is this the account's current code? Every call uses up one of its 5 tries, counted before the code is compared, so guesses
// sent at the same moment can't share one.
export async function checkResetCode(env, user, code) {
    const db = env.DB;
    await ensureTable(db);
    const hash = await hashCode(env, user.id, code);
    const took = await db.prepare(`UPDATE password_reset_codes SET tries = tries + 1 WHERE user_id = ? AND tries < ? AND expires_at > ? AND email = ?`)
        .bind(user.id, MAX_TRIES, Date.now(), emailOnFile(user)).run();
    if (!took.meta.changes) return false;
    return !!(await db.prepare(`SELECT 1 AS ok FROM password_reset_codes WHERE user_id = ? AND code_hash = ?`).bind(user.id, hash).first());
}

// Uses the code up. False when another request already has.
export async function useResetCode(env, user, code) {
    const r = await env.DB.prepare(`DELETE FROM password_reset_codes WHERE user_id = ? AND code_hash = ?`).bind(user.id, await hashCode(env, user.id, code)).run();
    return r.meta.changes === 1;
}
