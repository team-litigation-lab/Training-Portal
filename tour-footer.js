// 🎬 The Nexus Navigation Tour link and 📝 the Training Survey (programs.html .idx-tour) sit in the footer, just left of the 📬 Daily Digest pill
// (daily-digest-float.js), instead of above the tools (the owner, December 2026: "put this in the footer beside daily digest").
// Until the footer is there (portal-nav.js adds it) the link stays where the page has it, so it is never lost.
(function () {
    var GAP = 10, root = document.documentElement;
    root.classList.add('tour-foot');   // the link waits hidden for the footer, so the cards below the tools don't jump when it leaves
    function place(link) {
        var dd = document.getElementById('dd-float'), foot = link.parentNode;
        var right = 12;
        if (dd && dd.offsetWidth) {
            var d = dd.getBoundingClientRect(), f = foot.getBoundingClientRect();
            // beside the pill while it sits on the footer's band; if the trainee dragged it away, the link keeps the corner
            if (d.bottom > f.top - 4 && d.top < f.bottom + 4) right = Math.max(12, f.right - d.left + GAP);
        }
        link.style.right = right + 'px';
    }
    function start() {
        var link = document.querySelector('.idx-tour'), foot = document.querySelector('.lsh-footer');
        if (!link) { root.classList.remove('tour-foot'); return; }
        if (!foot) { if ((start.n = (start.n || 0) + 1) < 50) setTimeout(start, 100); else root.classList.remove('tour-foot'); return; }
        link.classList.add('in-foot'); foot.appendChild(link);
        var go = function () { place(link); };
        go(); setTimeout(go, 300); setTimeout(go, 1200);   // after the Daily Digest pill has found its spot
        window.addEventListener('resize', go);
        document.addEventListener('pointerup', function () { setTimeout(go, 50); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
