/* 🎙 Client Matching Essentials: the dashboard of topic cards and the lesson player (one slide at a time, sized to fill the window), as the
   Settlement and Liens Specialist Track. The parts and the slides' words come from slides-data.js (window.LSH_CLIENT_MATCHING); a slide is
   drawn here, in a shadow root with slide.css, so the slides' styles and the page's never mix. Nothing is saved on the server: the last
   slide seen is kept in this browser. #12 opens slide 12; no number is the dashboard. */
(function () {
    const $ = (id) => document.getElementById(id);
    // Who is signed in: the same admin / trainee bar as the other Portal pages
    try {
        const raw = sessionStorage.getItem('LSH_SESSION_V1') || localStorage.getItem('LSH_SESSION_V1');
        const s = raw && raw !== 'null' ? JSON.parse(raw) : null, nav = $('cm-nav');
        if (s && s.userType === 'Admin') nav.innerHTML = PortalNav.adminHtml('', { back: '/programs.html' });
        else if (s && s.userType === 'Trainee') nav.innerHTML = PortalNav.traineeHtml('', { back: '/programs.html', signedIn: true });
        else nav.innerHTML = '<a class="pn-pill" href="/programs.html">← LSH Academy Index</a>';
    } catch (e) { /* the page works without the bar */ }

    const { parts, topics, slides } = window.LSH_CLIENT_MATCHING, N = slides.length, KEY = 'LSH_CM_SLIDE';
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const valid = (v) => { const n = parseInt(v, 10); return n >= 1 && n <= N ? n : 0; };
    const last = () => { try { return valid(localStorage.getItem(KEY)); } catch (e) { return 0; } };
    parts.forEach((d, i) => { d.end = i + 1 < parts.length ? parts[i + 1].at - 1 : N; d.name = 'Part ' + (i + 1); });
    const partOf = (n) => parts.findIndex((d) => n >= d.at && n <= d.end);
    // slides in a row often share a title: the list tells them apart by the points they hold
    const label = (n) => { const [title, , o = {}] = slides[n - 1]; const c = slides[n - 1][1].length - 1; return o.from ? `${title} · ${c > 1 ? `points ${o.from} to ${o.from + c - 1}` : `point ${o.from}`}` : o.topic ? `What’s inside: ${title}` : title; };
    let at = 0;

    /* ---------- the dashboard ---------- */
    $('tk-stats').innerHTML = [[parts.length, 'Lessons'], [N, 'Slides'], [window.LSH_CM_QUESTIONS.roles.length, 'Roles covered'], [3, 'Mock interviews']].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('');
    const page = (href, tag, title, icon, text, go) => `<article class="tk-day"><div class="hd"><small>${tag}</small><h2>${title}</h2></div><div class="bd"><i aria-hidden="true">${icon}</i><p>${text}</p></div><div class="ac one"><a href="${href}">${go}</a></div></article>`;
    $('tk-days').innerHTML = parts.map((d, i) => `<article class="tk-day"><div class="hd"><small>${d.name}</small><h2>${esc(d.title)}</h2></div><div class="bd"><i aria-hidden="true">${d.icon}</i><p>${esc(d.theme)}</p></div>
            <div class="ac"><button type="button" data-go="${d.at}" aria-label="Start ${esc(d.name)}">Start</button><button type="button" data-map="${i}">☰ Topics · ${d.end - d.at + 1}</button></div></article>`).join('')
        + page('/client-matching/questions.html', 'Practice', 'Interview Questions', '💬', 'Common client questions by legal role, with sample answers', 'Open')
        + page('/client-matching/mock.html', 'Practice', 'Mock Interview', '🎥', 'A live practice call with one client or a panel, then a score', 'Start');
    function home() {
        at = 0;
        if (document.fullscreenElement) document.exitFullscreen();
        $('tk-home').hidden = false; $('tk-player').hidden = true;
        const n = last();
        $('tk-next-t').textContent = n > 1 ? 'Pick up where you left off' : 'New here?';
        $('tk-next-s').textContent = n > 1 ? `${parts[partOf(n)].name} · ${label(n)}` : 'Part 1 begins with what an invitation to interview means.';
        $('tk-resume').textContent = n > 1 ? 'Continue →' : 'Start →'; $('tk-resume').dataset.go = n || 1;
        history.replaceState(null, '', location.pathname + location.search);
    }

    /* ---------- a slide ---------- */
    const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const DOC = svg('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>'), CHECK = svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>');
    const STRIPE = '<div class="stripe" aria-hidden="true"><svg viewBox="0 0 200 1080" preserveAspectRatio="none"><path d="M60 0H200V1080H180z" fill="#1a2238"/><path d="M46 0H60L180 1080H166z" fill="#d4772a"/></svg></div>';
    const box = $('tk-slide'), root = box.attachShadow({ mode: 'open' });
    root.innerHTML = '<link rel="stylesheet" href="/client-matching/slide.css"><div id="s"></div>';
    const stage = root.getElementById('s');
    function draw(n) {
        const [title, paras, o = {}] = slides[n - 1], part = parts[partOf(n)];
        if (n === 1 || n === N) { stage.innerHTML = `<section class="cover"><img src="/lsh-logo-dark.svg" alt="Legal Support Help"><h1>${esc(title)}</h1>${paras.map((p) => `<p>${esc(p)}</p>`).join('')}</section>`; return; }
        const point = (t, i) => `<li><span class="n">${o.from ? o.from + i : CHECK}</span><span>${esc(t)}</span></li>`;
        const body = o.topic ? `<p class="lead">${esc(paras[0])}</p><ul class="topics">${topics.map((t) => `<li class="${t === title ? 'on' : ''}">${esc(t)}</li>`).join('')}</ul>`
            : o.from ? `<p class="lead">${esc(paras[0])}</p><ol class="pts">${paras.slice(1).map(point).join('')}</ol>`
            : `<ul class="pts">${paras.map(point).join('')}</ul>`;
        // the panel's page: the track's parts, this one lit, so a trainee sees where they are
        stage.innerHTML = `<section class="std"><div class="top"><div class="ic">${DOC}</div><div><p class="eyebrow">${esc(o.topic ? 'What’s inside' : part.title === title ? 'Preparing for a Client' : part.title)}</p><h2>${esc(title)}</h2></div></div><div class="rule"></div><div class="main"><div class="fit">${body}</div></div>
            <div class="side" aria-hidden="true"><div class="lg"><img src="/lsh-logo-dark.svg" alt=""></div><div class="paper"><span class="ic">${part.icon}</span><h4>Preparing for a Client</h4>${parts.map((d) => `<p class="${d === part ? 'on' : ''}">${esc(d.title)}</p>`).join('')}</div><div class="cap"><p>${esc(part.title)}</p></div></div>${STRIPE}</section>`;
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
        let z = 1.5; f.style.zoom = z; while (z > .5 && !ok()) { z -= .03; f.style.zoom = z; }
    }
    new ResizeObserver(fit).observe(box);
    root.querySelectorAll('link').forEach((l) => l.addEventListener('load', fit));
    if (document.fonts) { document.fonts.ready.then(fit); document.fonts.addEventListener('loadingdone', fit); }

    /* ---------- the player ---------- */
    function show(n) {
        at = Math.min(N, Math.max(1, n));
        $('tk-home').hidden = true; $('tk-player').hidden = false;
        const i = partOf(at), d = parts[i], len = d.end - d.at + 1, pos = at - d.at + 1;
        draw(at); fit();
        $('tk-chip').textContent = d.name; $('tk-title').textContent = d.title; $('tk-badge').textContent = `Slide ${pos} of ${len}`;
        $('tk-prog').style.width = (pos / len * 100) + '%';
        $('tk-step').textContent = `Step ${at} of ${N}`;
        $('tk-live').textContent = `Slide ${at} of ${N}: ${slides[at - 1][0]}`;
        $('tk-dots').innerHTML = parts.map((x, j) => `<button type="button" data-go="${x.at}" class="${j < i ? 'past' : j === i ? 'on' : ''}" title="${esc(x.name + ' · ' + x.title)}" aria-label="${esc(x.name + ': ' + x.title)}"></button>`).join('');
        history.replaceState(null, '', '#' + at);
        try { localStorage.setItem(KEY, at); } catch (e) { /* not saved */ }
        $('tk-next').textContent = at === N ? 'Finish' : 'Next →';
        $('tk-up').hidden = at === N; if (at < N) $('tk-up-t').textContent = label(at + 1);
    }
    const next = () => at < N ? show(at + 1) : home();

    /* ---------- ☰ Topics and the 🗺 Slide Map ---------- */
    const map = $('tk-map');
    function openMap(i) {
        const d = parts[i];
        $('tk-map-t').textContent = `🗺 ${d.name} · ${d.title}`;
        $('tk-map-d').innerHTML = parts.map((x, j) => `<button type="button" data-map="${j}" aria-pressed="${j === i}">${x.name}</button>`).join('');
        $('tk-map-l').innerHTML = slides.map((s, k) => k + 1).filter((n) => n >= d.at && n <= d.end).map((n) => `<li><button type="button" data-go="${n}" class="${n === at ? 'on' : ''}"><small>${n}</small><span>${esc(label(n))}</span></button></li>`).join('');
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
    $('tk-next').onclick = next; box.onclick = () => { if (at < N) next(); };
    $('tk-map-b').onclick = () => openMap(partOf(at));
    $('tk-full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('tk-player').requestFullscreen();
    document.addEventListener('keydown', (ev) => {
        if (!at || map.open || ev.altKey || ev.ctrlKey || ev.metaKey) return;
        if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); if (at < N) next(); }
        else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); if (at > 1) show(at - 1); }
    });
    window.addEventListener('hashchange', () => { const n = valid(location.hash.slice(1)); if (n && n !== at) show(n); else if (!n && at) home(); });
    const n0 = valid(location.hash.slice(1)); if (n0) show(n0); else home();
})();
