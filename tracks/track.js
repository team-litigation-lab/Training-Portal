/* The tracks/ courses' page: the dashboard of day cards, and the lesson player (one slide at a time, sized to fill the window). The days and
   slides come from the page's slides.js (window.LSH_TRACK). A slide sits in a shadow root with deck.css + slide.css, so the deck's styles and
   the Portal's never mix. The answer to a knowledge check stays hidden until Show answer (or a click on the slide). Nothing is saved on the
   server: the last slide seen is kept in this browser. #12 opens slide 12; no number is the dashboard. */
(function () {
    const $ = (id) => document.getElementById(id), nav = $('tk-nav');
    try {
        const raw = sessionStorage.getItem('LSH_SESSION_V1') || localStorage.getItem('LSH_SESSION_V1');
        const s = raw && raw !== 'null' ? JSON.parse(raw) : null;
        if (s && s.userType === 'Admin') nav.innerHTML = PortalNav.adminHtml('', { back: '/programs.html' });
        else if (s && s.userType === 'Trainee') nav.innerHTML = PortalNav.traineeHtml('', { back: '/programs.html', signedIn: true });
        else nav.innerHTML = '<a class="pn-pill" href="/programs.html">← LSH Academy Index</a>';
    } catch (e) { /* the page works without the bar */ }

    const { days, slides } = window.LSH_TRACK, N = slides.length, KEY = 'LSH_TRACK_' + document.body.dataset.track;
    const KIND = { lesson: 'Lesson', practice: 'Practice', quiz: 'Knowledge Check', day: 'Today' };
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const valid = (v) => { const n = parseInt(v, 10); return n >= 1 && n <= N ? n : 0; };
    const last = () => { try { return valid(localStorage.getItem(KEY)); } catch (e) { return 0; } };
    days.forEach((d, i) => { d.end = i + 1 < days.length ? days[i + 1].at - 1 : N; d.name = d.n ? 'Day ' + d.n : 'Welcome'; });
    const dayOf = (n) => days.findIndex((d) => n >= d.at && n <= d.end);
    const inDay = (d, kind) => { const out = []; for (let n = d.at; n <= d.end; n++) if (!kind || slides[n - 1][0] === kind) out.push(n); return out; };
    const label = (n) => { const [k, topic, title] = slides[n - 1]; return k === 'quiz' ? topic : title; };
    let at = 0;

    /* ---------- the dashboard ---------- */
    const count = (k) => slides.filter((s) => s[0] === k).length;
    $('tk-stats').innerHTML = [[days.length - 1, 'Training days'], [N, 'Slides'], [count('practice'), 'Practices'], [count('quiz'), 'Knowledge checks']].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('');
    $('tk-days').style.setProperty('--cols', days.length > 4 ? 3 : days.length);
    $('tk-days').innerHTML = days.map((d, i) => {
        const p = inDay(d, 'practice'), q = inDay(d, 'quiz');
        const foot = [p.length ? `<button type="button" data-go="${p[0]}">✍️ Practice · ${p.length}</button>` : '', q.length ? `<button type="button" data-go="${q[0]}">✅ Checks · ${q.length}</button>` : ''].join('');
        return `<article class="tk-day"><div class="hd"><small>${d.name}</small><h2>${esc(d.title)}</h2></div><div class="bd"><i aria-hidden="true">${d.icon}</i><p>${esc(d.theme)}</p></div>
            <div class="ac"><button type="button" data-go="${d.at}" aria-label="Start ${esc(d.name)}">Start</button><button type="button" data-map="${i}">☰ Topics · ${d.end - d.at + 1}</button></div>${foot ? `<div class="ft">${foot}</div>` : ''}</article>`;
    }).join('');
    function home() {
        at = 0;
        if (document.fullscreenElement) document.exitFullscreen();
        $('tk-home').hidden = false; $('tk-player').hidden = true;
        const n = last();
        $('tk-next-t').textContent = n > 1 ? 'Pick up where you left off' : 'New here?';
        $('tk-next-s').textContent = n > 1 ? `${days[dayOf(n)].name} · ${label(n)}` : 'Begin with what this training covers.';
        $('tk-resume').textContent = n > 1 ? 'Continue →' : 'Start →'; $('tk-resume').dataset.go = n || 1;
        history.replaceState(null, '', location.pathname + location.search);
    }

    /* ---------- the player ---------- */
    const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const ICON = { lesson: svg('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>'), practice: svg('<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M13 20h7"/>'),
        quiz: svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.7.3-.9.8-.9 1.7M12 17h.01"/>') };
    const STRIPE = '<div class="stripe" aria-hidden="true"><svg viewBox="0 0 200 1080" preserveAspectRatio="none"><path d="M55 300L192 1080H55z" fill="#1a2238"/><path d="M0 0H50L200 900V1080H190z" fill="#d4772a"/></svg></div>';
    const box = $('tk-slide'), root = box.attachShadow({ mode: 'open' });
    root.innerHTML = '<link rel="stylesheet" href="/tracks/deck.css"><link rel="stylesheet" href="/tracks/slide.css"><div id="s"></div>';
    const stage = root.getElementById('s');

    // a deck slide, dressed in the standard look: the left panel, the title with its icon and gold rule, the stripe
    function dress(n) {
        const [kind, , , html] = slides[n - 1], day = days[dayOf(n)];
        stage.innerHTML = html;
        const sec = stage.firstElementChild;
        if (kind === 'day') { sec.insertAdjacentHTML('beforeend', STRIPE); return; }
        if (sec.id === 'cover') { sec.classList.add('cover'); sec.removeAttribute('style'); sec.firstElementChild.remove(); sec.firstElementChild.style.width = 'auto'; sec.querySelector('img').src = '/lsh-logo-dark.svg'; sec.querySelector('.lead').style.maxWidth = 'none'; sec.insertAdjacentHTML('beforeend', STRIPE); return; }
        if (sec.classList.contains('accent') || sec.classList.contains('dark')) return;
        const eyebrow = sec.querySelector(':scope > .eyebrow'), h = sec.querySelector(':scope > h2'), foot = sec.querySelector(':scope > .foot');
        const note = foot ? foot.querySelector('.brand p').textContent : ''; if (foot) foot.remove();
        const top = document.createElement('div'); top.className = 'top'; top.innerHTML = `<div class="ic">${ICON[kind]}</div><div></div>`;
        if (eyebrow) top.lastChild.append(eyebrow);
        if (h) top.lastChild.append(h); else { const t = document.createElement('h2'); t.textContent = 'Knowledge Check'; top.lastChild.append(t); }
        const main = document.createElement('div'); main.className = 'main'; main.innerHTML = '<div class="fit"></div>'; main.firstChild.append(...sec.children);
        const rule = document.createElement('div'); rule.className = 'rule';
        sec.classList.add('std'); sec.append(top, rule, main);
        if (/fictional/i.test(note)) { const p = document.createElement('p'); p.className = 'src'; p.textContent = note; sec.append(p); }
        // the panel's page: this slide among the day's, so a trainee sees where they are
        const from = Math.max(day.at, Math.min(n - 1, day.end - 3)), near = [];
        for (let i = from; i <= day.end && near.length < 4; i++) near.push(`<p class="${i === n ? 'on' : ''}">${esc(label(i))}</p>`);
        sec.insertAdjacentHTML('beforeend', `<div class="side" aria-hidden="true"><div class="lg"><img src="/lsh-logo-dark.svg" alt=""></div><div class="paper"><span class="ic">${day.icon}</span><h4>${KIND[kind]}</h4>${near.join('')}</div><div class="cap"><p>${esc(day.title)}</p></div></div>${STRIPE}`);
    }
    // 1080 tall, as wide as the stage: the slide fills it edge to edge; then the words grow (or shrink) until they fill the slide
    function fit() {
        const w = box.clientWidth, h = box.clientHeight, sec = stage.firstElementChild; if (!w || !h || !sec) return;
        const W = Math.max(1920, Math.min(3200, 1080 * w / h)), k = Math.min(w / W, h / 1080), panel = W >= 2150 ? Math.min(560, W * .2) : 0;
        stage.style.width = W + 'px'; stage.style.setProperty('--w', W + 'px'); stage.style.setProperty('--p', panel + 'px'); stage.style.setProperty('--r', Math.min(200, W * .075) + 'px');
        sec.classList.toggle('nopanel', !panel);
        stage.style.transform = `translate(${(w - W * k) / 2}px, ${(h - 1080 * k) / 2}px) scale(${k})`;
        const main = sec.querySelector('.main'); if (!main) return;
        const f = main.firstChild, ok = () => f.getBoundingClientRect().height <= main.getBoundingClientRect().height + 1 && f.scrollWidth <= f.clientWidth + 1;
        let z = 1.45; f.style.zoom = z; while (z > .5 && !ok()) { z -= .03; f.style.zoom = z; }
    }
    new ResizeObserver(fit).observe(box);
    root.querySelectorAll('link').forEach((l) => l.addEventListener('load', fit));
    if (document.fonts) { document.fonts.ready.then(fit); document.fonts.addEventListener('loadingdone', fit); }

    const hidden = () => stage.querySelector('.fragment:not(.shown)');
    function buttons() {
        $('tk-next').disabled = at === N && !hidden(); $('tk-next').textContent = hidden() ? 'Show answer' : 'Next →';
        $('tk-up').hidden = at === N; if (at < N) $('tk-up-t').textContent = label(at + 1);
    }
    function show(n) {
        at = Math.min(N, Math.max(1, n));
        $('tk-home').hidden = true; $('tk-player').hidden = false;
        const i = dayOf(at), d = days[i], [kind] = slides[at - 1], len = d.end - d.at + 1, pos = at - d.at + 1;
        dress(at); fit();
        $('tk-chip').textContent = `${d.name} · ${KIND[kind]}`; $('tk-title').textContent = d.title; $('tk-badge').textContent = `Slide ${pos} of ${len}`;
        $('tk-prog').style.width = (pos / len * 100) + '%';
        $('tk-step').textContent = `Step ${at} of ${N}`;
        $('tk-live').textContent = `Slide ${at}: ${slides[at - 1][2]}`;
        $('tk-dots').innerHTML = days.map((x, j) => `<button type="button" data-go="${x.at}" class="${j < i ? 'past' : j === i ? 'on' : ''}" title="${esc(x.name + ' · ' + x.title)}" aria-label="${esc(x.name + ': ' + x.title)}"></button>`).join('');
        history.replaceState(null, '', '#' + at);
        try { localStorage.setItem(KEY, at); } catch (e) { /* not saved */ }
        buttons();
    }
    function next() { const f = hidden(); if (f) { f.classList.add('shown'); buttons(); } else if (at < N) show(at + 1); }

    /* ---------- ☰ Topics and the 🗺 Slide Map ---------- */
    const map = $('tk-map');
    function openMap(i) {
        $('tk-map-t').textContent = `🗺 ${days[i].name} · ${days[i].title}`;
        $('tk-map-d').innerHTML = days.map((d, j) => `<button type="button" data-map="${j}" aria-pressed="${j === i}">${d.name}</button>`).join('');
        $('tk-map-l').innerHTML = inDay(days[i]).map((n) => `<li><button type="button" data-go="${n}" class="${n === at ? 'on' : ''}"><small>${({ practice: '✍️ ', quiz: '✅ ' }[slides[n - 1][0]] || '') + n}</small><span>${esc(label(n))}</span></button></li>`).join('');
        if (!map.open) map.showModal();
    }
    document.addEventListener('click', (ev) => {
        const go = ev.target.closest('[data-go]'), m = ev.target.closest('[data-map]');
        if (go) { if (map.open) map.close(); show(+go.dataset.go); }
        else if (m) openMap(+m.dataset.map);
        else if (ev.target === map || ev.target.closest('#tk-map-x')) map.close();
    });
    $('tk-dash').onclick = home;
    $('tk-prev').onclick = () => at > 1 ? show(at - 1) : home();
    $('tk-next').onclick = next; box.onclick = next;
    $('tk-map-b').onclick = () => openMap(dayOf(at));
    $('tk-full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('tk-player').requestFullscreen();
    document.addEventListener('keydown', (ev) => {
        if (!at || map.open || ev.altKey || ev.ctrlKey || ev.metaKey) return;
        if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); next(); }
        else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); if (at > 1) show(at - 1); }
    });
    window.addEventListener('hashchange', () => { const n = valid(location.hash.slice(1)); if (n && n !== at) show(n); else if (!n && at) home(); });
    const n0 = valid(location.hash.slice(1)); if (n0) show(n0); else home();
})();
