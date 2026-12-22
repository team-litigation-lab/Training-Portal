import { json, nextBatchId, logActivity, requireSession } from '../_utils.js';
// Handles the two reversible registration-review outcomes: Approved and
// Rejected. Permanent revocation of an already-approved user is a
// different, irreversible operation (deletes the account entirely) and is
// handled by its own endpoint — see revoke-user.js — which also enforces
// who is allowed to revoke whom (any Admin may revoke a Trainee or another
// Admin, never their own account; the Master Account can never be revoked).
export async function onRequestPost({ request, env }) {
    const auth = await requireSession(request, env, { adminOnly: true });
    if (!auth.ok) return auth.response;
    const { session } = auth;
    const db = env.DB;
    let body;
    try { body = await request.json(); } catch (e) { return json({ success: false, error: 'Invalid request body.' }, 400); }
    const { userId, newStatus } = body;
    if (!userId || !['Approved', 'Rejected'].includes(newStatus)) {
        return json({ success: false, error: 'Invalid status update request.' }, 400);
    }
    const user = await db.prepare(`SELECT * FROM users WHERE id = ?`).bind(userId).first();
    if (!user) return json({ success: false, error: 'User not found.' }, 404);
    // Only a registration still waiting is decided here. Without this, a stale screen or a replayed request flipped one already
    // decided: a declined registration approved, or an approved (or suspended) account 'Rejected', which signs it out of everything.
    // Suspend / Restore is update-access.js; Revoke is revoke-user.js.
    const notPending = (status) => json({ success: false, code: 'NOT_PENDING', status,
        error: `This registration was already ${status === 'Approved' ? 'approved' : status === 'Rejected' ? 'declined' : 'decided (' + status + ')'}. Reload the list to see it as it is now.` }, 409);
    if (user.status !== 'Pending') return notPending(user.status);
    // Any trainer (adminOnly above) or the Master Account may approve or reject any pending registration,
    // a trainee's or another Admin / Trainer's.
    // A Batch ID is a batch of trainees going through the course together, which is
    // what it is for: attendance, progress, the batch's archive. A trainer belongs to
    // no batch and is given none — approving an Admin / Trainer leaves it empty.
    let batchId = user.batch_id;
    if (newStatus === 'Approved' && !batchId && user.user_type !== 'Admin') {
        batchId = await nextBatchId(db, user.user_type, user.training_start_date);
    }
    // (still Pending as it is written: two trainers deciding the same registration at once can't both win)
    await db.prepare(
        `UPDATE users SET status = ?, batch_id = ? WHERE id = ? AND status = 'Pending'`
    ).bind(newStatus, batchId, userId).run();
    const now = await db.prepare(`SELECT status FROM users WHERE id = ?`).bind(userId).first();
    if (!now || now.status !== newStatus) return notPending(now ? now.status : 'removed');
    await logActivity(db, session.username, session.batchId, 'update-status', { userId, newStatus, batchId });
    return json({ success: true, batchId: newStatus === 'Approved' ? batchId : undefined });
}
