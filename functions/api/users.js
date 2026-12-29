import { json, requireSession, buildFullName, ensureStaffColumn } from '../_utils.js';
import { autoSweep } from '../_ft-block.js';
import { autoPurgeRevoked } from '../_purge.js';

export async function onRequestGet({ request, env, waitUntil }) {
    // Requires an authenticated Admin session
    const auth = await requireSession(request, env, { adminOnly: true });
    if (!auth.ok) return auth.response;
    // 🧹 Standard Foundational Training's revoked-trainee sweep, in the background (at most every 15 minutes: topics.js)
    try { await autoSweep(env, env.TRAINING_DB, auth.session, waitUntil); } catch (e) { /* never stops the list */ }
    // 🧹 and whatever older revocations left behind (their activity log, drafts…) is cleared, also in the background
    try { await autoPurgeRevoked(env, waitUntil); } catch (e) { /* never stops the list */ }

    // 🧑‍💼 the Staff marker's column (users.is_staff) is added here the first time, so the list can show it
    await ensureStaffColumn(env.DB);
    try {
        // Fetch all accounts from env.DB, excluding passwords
        const cols = (staff) => `
            SELECT 
                id, first_name, mi, last_name, suffix,
                email, user_type, batch_id, username, status,
                training_start_date, created_at${staff ? ', is_staff' : ''}
            FROM users 
            ORDER BY created_at ASC
        `;
        // (were the column still missing, the list shows without it)
        const { results } = await env.DB.prepare(cols(true)).all().catch(() => env.DB.prepare(cols(false)).all());

        // Format names cleanly for frontend grouping
        const formattedUsers = (results || []).map(u => ({
            ...u,
            fullName: buildFullName(u),
            userType: u.user_type || 'Trainee',
            batchId: u.batch_id || 'UNASSIGNED',
            trainingStartDate: u.training_start_date || null,
            isStaff: Number(u.is_staff) === 1
        }));

        return json(formattedUsers);
    } catch (err) {
        return json({ success: false, error: 'Failed to fetch users: ' + err.message }, 500);
    }
}
