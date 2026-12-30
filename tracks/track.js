/* The slide viewer of the tracks/ courses: one slide at a time, scaled to fit. Slides come from the page's slides.js (window.LSH_TRACK)
   and sit in a shadow root with deck.css, so the deck's styles and the Portal's never mix. The answer to a knowledge check stays hidden
   until Next (or a click on the slide). Trainer notes and practice answer keys are fetched for an admin only, from trainers/notes.js,
   which the server refuses to anyone else. Nothing is saved on the server: the last slide seen is kept in this browser. #12 opens slide 12. */
(function () {
    let session = null;
    try { const raw = sessionStorage.getItem('LSH_SESSION_V1') || localStorage.getItem('LSH_SESSION_V1'); session = raw && raw !== 'null' ? JSON.parse(raw) : null; } catch (e) { /* none */ }
    const $ = (id) => document.getElementById(id), nav = $('tr-nav');
    let admin = !!session && session.userType === 'Admin';
    try {
        if (admin) nav.innerHTML = PortalNav.adminHtml('', { back: '/programs.html' });
        else if (session && session.userType === 'Trainee') nav.innerHTML = PortalNav.traineeHtml('', { back: '/programs.html', signedIn: true });
        else nav.innerHTML = '<a class="pn-pill" href="/programs.html">← LSH Academy Index</a>';
        if (admin && PortalNav.traineeView()) admin = false;   // 👁 an admin looking at the Portal as a trainee does
    } catch (e) { /* the page works without the bar */ }

    const { sections, slides } = window.LSH_TRACK, N = slides.length, KEY = 'LSH_TRACK_' + document.body.dataset.track;
    const valid = (v) => { const n = parseInt(v, 10); return n >= 1 && n <= N ? n : 0; };
    let saved = 0; try { saved = valid(localStorage.getItem(KEY)); } catch (e) { /* start at 1 */ }
    let at = valid(location.hash.slice(1)) || saved || 1, notes = null;

    const box = $('tr-slide'), root = box.attachShadow({ mode: 'open' });
    root.innerHTML = `<link rel="stylesheet" href="/tracks/deck.css"><style>
        *, *::before, *::after { box-sizing: border-box; }
        #s { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0; text-align: left; }
        #s > section { position: absolute; inset: 0; width: 1920px; height: 1080px; overflow: hidden; }
        x-shape { display: block; }
        .fragment { visibility: hidden; } .fragment.shown { visibility: visible; }</style><div id="s"></div>`;
    const stage = root.getElementById('s');
    function fit() {
        const w = box.clientWidth, h = box.clientHeight, k = Math.min(w / 1920, h / 1080);
        stage.style.transform = `translate(${(w - 1920 * k) / 2}px, ${(h - 1080 * k) / 2}px) scale(${k})`;
    }
    new ResizeObserver(fit).observe(box);

    $('tr-secs').innerHTML = sections.map(([n, name]) => `<button type="button" data-go="${n}">${name}</button>`).join('');
    const hidden = () => stage.querySelector('.fragment:not(.shown)');
    function buttons() { $('tr-prev').disabled = at === 1; $('tr-next').disabled = at === N && !hidden(); $('tr-next').textContent = hidden() ? 'Show answer' : 'Next →'; }
    function showNotes() {
        if (!notes) return;
        const p = $('tr-notes-text'); p.textContent = '';
        // **bold** in the notes; everything else is plain text
        (notes[slides[at - 1][0]] || 'No notes for this slide.').split(/\*\*(.+?)\*\*/s).forEach((t, i) => {
            const d = document.createElement('textarea'); d.innerHTML = t;   // (&amp; and the like, as text)
            const el = document.createElement(i % 2 ? 'b' : 'span'); el.textContent = d.value; p.append(el);
        });
    }
    function show(n) {
        at = Math.min(N, Math.max(1, n));
        stage.innerHTML = slides[at - 1][2];
        $('tr-count').textContent = `Slide ${at} of ${N}`;
        $('tr-live').textContent = `Slide ${at}: ${slides[at - 1][1]}`;
        const sec = sections.filter(([s]) => s <= at).pop()[0];
        document.querySelectorAll('#tr-secs button').forEach(b => b.setAttribute('aria-current', String(+b.dataset.go === sec)));
        history.replaceState(null, '', '#' + at);
        try { localStorage.setItem(KEY, at); } catch (e) { /* not saved */ }
        buttons(); showNotes();
    }
    function next() { const f = hidden(); if (f) { f.classList.add('shown'); buttons(); } else if (at < N) show(at + 1); }
    $('tr-prev').onclick = () => show(at - 1);
    $('tr-next').onclick = next;
    box.onclick = next;
    $('tr-secs').onclick = (ev) => { const b = ev.target.closest('[data-go]'); if (b) show(+b.dataset.go); };
    $('tr-full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('tr-stage').requestFullscreen();
    document.addEventListener('fullscreenchange', () => { $('tr-full').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });
    document.addEventListener('keydown', (ev) => {
        if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
        if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); next(); }
        else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); show(at - 1); }
    });
    window.addEventListener('hashchange', () => { const n = valid(location.hash.slice(1)); if (n && n !== at) show(n); });
    show(at); fit();

    if (admin) {
        const s = document.createElement('script'); s.src = 'trainers/notes.js';
        s.onload = () => { if (!window.LSH_TRACK_NOTES) return; notes = window.LSH_TRACK_NOTES; $('tr-notes').hidden = false; showNotes(); };
        document.head.append(s);
    }
})();
