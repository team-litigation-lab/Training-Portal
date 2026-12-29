/* 👁 staff-view.js — the LSH Staff sign-in's read-only partial admin view (core.html, progress.html, attendance.html).
   A session signed in at /staff-login.html carries staffView: true (functions/api/login.js puts it in the signed token; the tab's
   LSH_SESSION_V1 copy says so too). The server is the boundary: only the reads the watching panels use let it in (requireSession
   allowStaffRead: program-progress, attendance, heartbeat and activity-logs GETs, and these three pages), and every write is
   still admin-only. This file only makes the pages match: a "👁 Staff view (read-only)" badge, and every control that would
   change something hidden or turned off, so a staff member never presses a button the server will refuse.
     core.html       📊 Grades & Progress (the Grades Report), 🕘 Attendance, 🛰 Online & Activity (Who's Online, Activity Logs).
                     Hidden: 👥 People & Access, 🤝 Referrals, 📢 Broadcast & Ping, 🤖 AI Usage, the Overview / Directory, Users,
                     Log-in Approvals, Access Control, Server Logs, LSH Atlas.
     progress.html   every tab and batch to read; 📦 Archive batch, ↩ Restore and ☁ Save to Drive gone.
     attendance.html every day and history to read (and the CSV downloads); every box and status turned off, "Mark the rest
                     Present" and the sheet-sync setup gone. */
(function () {
    function session() {
        try { return JSON.parse(sessionStorage.getItem('LSH_SESSION_V1') || localStorage.getItem('LSH_SESSION_V1') || 'null'); } catch (e) { return null; }
    }
    const s = session();
    if (!s || !s.staffView || s.userType === 'Admin') return;
    window.LSH_STAFF_VIEW = true;
    const BADGE = '👁 Staff view (read-only)';
    const page = location.pathname.replace(/\/$/, '').replace(/\.html$/, '');

    const css = `
        .lsh-staff-badge { display: inline-flex; align-items: center; gap: 6px; padding: 5px 14px; border-radius: 999px; background: #DB8437; color: #1E2340; border: 2px solid #DB8437; font: 800 12.5px/1.2 'IBM Plex Sans', Arial, sans-serif; white-space: nowrap; }
        .lsh-staff-note { margin: 0 0 14px; padding: 10px 14px; border-radius: 12px; background: #fdf3ea; border: 1.5px solid #f0c9a4; color: #1E2340; font: 600 13.5px/1.5 'IBM Plex Sans', Arial, sans-serif; }
        /* core.html: the admin menu keeps its watching entries only */
        body.staff-view #admin-nav .admin-nav-group:nth-of-type(1), body.staff-view #admin-nav [data-mc="people"], body.staff-view #admin-nav a[href="/referrals.html"],
        body.staff-view #admin-nav [data-mc="announce"], body.staff-view #admin-nav a[href="/api/ai-usage"] { display: none !important; }
        body.staff-view .mc-tabs .mc-tab { display: none !important; }
        body.staff-view .mc-tabs .mc-tab[href="/progress.html"], body.staff-view .mc-tabs .mc-tab[href="/attendance.html"],
        body.staff-view .mc-tabs .mc-tab[onclick*="'monitoring'"], body.staff-view .mc-tabs .mc-tab[onclick*="'activity-logs'"] { display: inline-flex !important; }
        body.staff-view #admin-dash-overview, body.staff-view #admin-dash-registrations, body.staff-view #admin-dash-users, body.staff-view #admin-dash-announce,
        body.staff-view #admin-dash-program-access, body.staff-view #admin-dash-access, body.staff-view #admin-dash-server-logs,
        body.staff-view .mc-home, body.staff-view .grades-toolbar, body.staff-view [data-staff-hide] { display: none !important; }
        /* progress.html: no archiving, restoring or saving to Drive */
        body.staff-view .pg-arch-btn, body.staff-view button[onclick^="restoreBatch"], body.staff-view button[onclick^="saveToDrive"] { display: none !important; }
        /* attendance.html: read the day, change nothing */
        body.staff-view button[onclick^="At.allPresent"], body.staff-view .at-now, body.staff-view .at-sheet details { display: none !important; }
        body.staff-view .at-batch input:disabled, body.staff-view .at-batch select:disabled { opacity: 1; cursor: default; }`;

    function refuse() {
        const msg = 'The staff view is read-only: ask a trainer to make this change.';
        if (typeof window.showToast === 'function') window.showToast(msg, 'info'); else alert(msg);
    }
    // The page's own write functions, turned into the same polite refusal (the server refuses them anyway).
    function guardWrites() {
        ['archiveBatch', 'restoreBatch', 'saveToDrive', 'batchAction', 'openCreateUser', 'openServerLogs', 'usersRevokedSweep'].forEach((name) => {
            if (typeof window[name] === 'function' && !window[name].__staffRefused) { const f = function () { refuse(); }; f.__staffRefused = true; window[name] = f; }
        });
        // (Activity Logs asks for the account list to turn a typed name into usernames: an admin's list, not the staff view's)
        if (typeof window.loadUsersData === 'function' && !window.loadUsersData.__staff) { const f = async function () {}; f.__staff = true; window.loadUsersData = f; }
        if (window.At && !window.At.__staff) {
            ['field', 'status', 'head', 'allPresent', 'now', 'copyScript', 'save'].forEach((k) => { if (typeof window.At[k] === 'function') window.At[k] = refuse; });
            window.At.__staff = true;
        }
    }
    function lockAttendance(root) {
        (root || document).querySelectorAll('.at-batch input, .at-batch select').forEach((el) => {
            if (el.disabled) return;
            el.disabled = true; el.title = 'Read-only in the staff view';
        });
    }
    function badges() {
        // core.html: in the top bar and on Master Control's header; the role under the name says it too
        const bar = document.querySelector('#classification-bar .top-bar-right');
        if (bar && !bar.querySelector('.lsh-staff-badge')) {
            const b = document.createElement('span'); b.className = 'lsh-staff-badge'; b.textContent = BADGE;
            const user = bar.querySelector('.top-user'); bar.insertBefore(b, user || null);
        }
        const say = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };   // (only when it differs: the observer below sees every change)
        say(document.getElementById('top-user-role'), 'Staff · read-only');
        say(document.getElementById('admin-dash-session'), BADGE);
        say(document.querySelector('#sidebar-admin .text-red-500'), 'Staff view · read-only');
        // the Server Logs tile on Who's Online (an admin's record) and its heading
        const tile = document.querySelector('#admin-dash-monitoring [onclick^="openServerLogs"]');
        if (tile && !tile.hasAttribute('data-staff-hide')) {
            tile.setAttribute('data-staff-hide', '');
            let el = tile.previousElementSibling;
            for (let i = 0; el && i < 2; i++, el = el.previousElementSibling) el.setAttribute('data-staff-hide', '');
        }
        // progress.html / attendance.html: a note over the page's own content
        const hero = document.querySelector('.sim-hero');
        if (hero && !document.querySelector('.lsh-staff-note')) {
            const n = document.createElement('div'); n.className = 'lsh-staff-note';
            n.innerHTML = '<span class="lsh-staff-badge">' + BADGE + '</span> You can look at everything here; changes stay with the trainers.';
            hero.parentNode.insertBefore(n, hero.nextSibling);
        }
    }
    function apply() {
        if (!document.body) return;
        document.body.classList.add('staff-view');
        if (!document.getElementById('lsh-staff-css')) { const st = document.createElement('style'); st.id = 'lsh-staff-css'; st.textContent = css; document.head.appendChild(st); }
        badges(); guardWrites();
        if (page === '/attendance') lockAttendance();
    }
    apply();
    document.addEventListener('DOMContentLoaded', () => {
        apply();
        // core.html opens on the Grades Report (app.js applySessionUI); attendance redraws its tables on every change of day
        const target = document.getElementById('app') || document.body;
        new MutationObserver(() => { guardWrites(); if (page === '/attendance') lockAttendance(target); badges(); }).observe(target, { childList: true, subtree: true });
    });
})();
