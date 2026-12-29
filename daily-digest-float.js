// 📬 Daily Digest, the floating button on the LSH Academy Index (programs.html). The owner, Dec 2026: "make Daily Digest a
// movable floating button" (its card's slot went to 🤖 AI Proficiency Training). A signed-in trainee or admin sees a round
// 📬 Daily Digest pill over the page, bottom right by default (left of the Christmas stocking when holiday.js hangs one).
// A plain click, Enter or Space opens today's card in the same popup as before (programs.html openDailyDigest()); a drag
// (more than 5px, mouse, pen or touch) moves it instead and does not open it. It never leaves the window, also when the
// window is resized, and this browser remembers where it was put (localStorage "lsh-dd-pos": where it sits in the room
// the window leaves it, 0 to 1 across and down, so it keeps its corner on any screen size).
(function () {
    'use strict';
    var KEY = 'lsh-dd-pos', ID = 'dd-float', MARGIN = 6, SLOP = 5;
    if (new URLSearchParams(location.search).get('index') === 'staff') return;   // the Staff CLE Index has no Daily Digest

    var css = '#' + ID + '{position:fixed;z-index:8990;left:0;top:0;display:inline-flex;align-items:center;gap:7px;margin:0;padding:7px 16px 7px 12px;'
        + 'border:2px solid #DB8437;border-radius:999px;background:linear-gradient(135deg,#161a33 0%,#1E2340 55%,#2c3360 100%);color:#fff;'
        + 'font-family:inherit;font-size:16px;font-weight:900;line-height:1.25;letter-spacing:.02em;white-space:nowrap;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;'
        + 'box-shadow:0 10px 24px -10px rgba(8,18,38,.75),0 0 0 3px rgba(219,132,55,.18);transition:box-shadow .15s ease,transform .15s ease;}'
        + '#' + ID + ' .ddf-ic{font-size:18px;line-height:1;}'
        + '#' + ID + ' .ddf-t{color:#fff;font-weight:900;font-size:16px;}'
        + '#' + ID + ':hover{box-shadow:0 12px 28px -10px rgba(8,18,38,.85),0 0 0 4px rgba(219,132,55,.35);}'
        + '#' + ID + ':focus-visible{outline:3px solid #DB8437;outline-offset:3px;}'
        + '#' + ID + '.dragging{cursor:grabbing;transform:scale(1.04);transition:none;box-shadow:0 18px 34px -12px rgba(8,18,38,.9),0 0 0 4px rgba(219,132,55,.45);}'
        + '@media print{#' + ID + '{display:none !important;}}';

    function signedIn() {
        try { var s = typeof getSession === 'function' ? getSession() : null; return !!(s && (s.userType === 'Admin' || s.userType === 'Trainee')); }
        catch (e) { return false; }
    }
    function saved() {
        try { var p = JSON.parse(localStorage.getItem(KEY) || 'null');
            return p && isFinite(p.fx) && isFinite(p.fy) ? { fx: Math.min(1, Math.max(0, +p.fx)), fy: Math.min(1, Math.max(0, +p.fy)) } : null; }
        catch (e) { return null; }
    }
    // The part of the page on screen. A phone page a little wider than the phone makes the browser's fixed-position box (the layout
    // viewport) bigger than the screen, so the screen's own box (visualViewport) is what the button is kept inside.
    function view() {
        var v = window.visualViewport;
        return v ? { x: v.offsetLeft, y: v.offsetTop, w: v.width, h: v.height } : { x: 0, y: 0, w: innerWidth, h: innerHeight };
    }
    function room(btn) { var v = view(); return { x: v.x, y: v.y, w: Math.max(0, v.w - btn.offsetWidth - 2 * MARGIN), h: Math.max(0, v.h - btn.offsetHeight - 2 * MARGIN) }; }
    function put(btn, x, y) {   // x, y: the button's top-left corner (from the screen's top left), kept inside the screen
        var r = room(btn);
        x = Math.min(MARGIN + r.w, Math.max(MARGIN, x)); y = Math.min(MARGIN + r.h, Math.max(MARGIN, y));
        x += r.x; y += r.y;
        btn.style.left = Math.round(x) + 'px'; btn.style.top = Math.round(y) + 'px';
        return { x: x, y: y };
    }
    function defaultSpot(btn) {   // bottom right, clear of the stocking holiday.js hangs in the corner
        var v = view(), right = 12, sock = document.querySelector('.xmas-sock.r');
        if (sock && sock.offsetWidth && getComputedStyle(sock).display !== 'none') right = Math.max(right, v.x + v.w - sock.getBoundingClientRect().left + 8);
        return { x: v.w - btn.offsetWidth - right, y: v.h - btn.offsetHeight - MARGIN };
    }
    function place(btn) {
        var p = saved(), r = room(btn);
        if (p) put(btn, MARGIN + p.fx * r.w, MARGIN + p.fy * r.h);
        else { var d = defaultSpot(btn); put(btn, d.x, d.y); }
    }
    function remember(btn) {
        var r = room(btn), x = parseFloat(btn.style.left) - r.x - MARGIN, y = parseFloat(btn.style.top) - r.y - MARGIN;
        try { localStorage.setItem(KEY, JSON.stringify({ fx: r.w ? +(x / r.w).toFixed(4) : 0, fy: r.h ? +(y / r.h).toFixed(4) : 0 })); } catch (e) { /* private mode: it just won't be remembered */ }
    }

    function mount() {
        if (document.getElementById(ID)) return;
        var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
        var btn = document.createElement('button');
        btn.type = 'button'; btn.id = ID;
        btn.setAttribute('aria-haspopup', 'dialog');
        btn.setAttribute('aria-label', "Daily Digest: open today's card. Drag to move this button.");
        btn.title = "Today's flash card: one a day, a few minutes of the legal industry. Drag to move.";
        btn.innerHTML = '<span class="ddf-ic" aria-hidden="true">📬</span><span class="ddf-t">Daily Digest</span>';
        document.body.appendChild(btn);
        place(btn);

        var start = null, moved = false, justDragged = false;
        btn.addEventListener('pointerdown', function (e) {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            var v = view();
            start = { id: e.pointerId, px: e.clientX, py: e.clientY, x: parseFloat(btn.style.left) - v.x, y: parseFloat(btn.style.top) - v.y };
            moved = false;
            try { btn.setPointerCapture(e.pointerId); } catch (err) { /* keep going */ }
        });
        btn.addEventListener('pointermove', function (e) {
            if (!start || e.pointerId !== start.id) return;
            var dx = e.clientX - start.px, dy = e.clientY - start.py;
            if (!moved && Math.abs(dx) <= SLOP && Math.abs(dy) <= SLOP) return;
            if (!moved) { moved = true; btn.classList.add('dragging'); }
            e.preventDefault();
            put(btn, start.x + dx, start.y + dy);
        });
        function end(e) {
            if (!start || e.pointerId !== start.id) return;
            start = null; btn.classList.remove('dragging');
            try { btn.releasePointerCapture(e.pointerId); } catch (err) { /* already released */ }
            if (moved) { remember(btn); justDragged = true; setTimeout(function () { justDragged = false; }, 0); }   // (the click that ends a mouse drag comes before this timer)
            moved = false;
        }
        btn.addEventListener('pointerup', end);
        btn.addEventListener('pointercancel', end);
        btn.addEventListener('click', function (e) {
            if (justDragged && e.detail !== 0) { e.preventDefault(); e.stopPropagation(); return; }   // the end of a drag, not a press (Enter and Space always open)
            if (typeof window.openDailyDigest === 'function') window.openDailyDigest();
        });
        var t = null;
        var again = function () { if (start) return; clearTimeout(t); t = setTimeout(function () { place(btn); }, 60); };
        addEventListener('resize', again);
        if (window.visualViewport) { visualViewport.addEventListener('resize', again); visualViewport.addEventListener('scroll', again); }   // a phone's pinch zoom, its address bar
        // holiday.js hangs its stockings a moment after load: settle the default spot once they're up
        setTimeout(function () { if (!saved()) place(btn); }, 1200);
    }

    function whenSignedIn(tries) {
        if (signedIn()) return mount();
        if (tries > 0) setTimeout(function () { whenSignedIn(tries - 1); }, 400);   // a new tab learns who is signed in from /api/me first
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { whenSignedIn(40); });
    else whenSignedIn(40);
})();
