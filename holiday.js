// 🎄 A Christmas look for the Portal, temporary: falling snow and a string of twinkling lights along the top of every
// Portal page. It takes itself off on 5 January 2027 (midnight, Manila time) with no deploy needed: after then this file
// does nothing, and it can be deleted with its line in portal-nav.js. Nothing here takes a click or moves the page:
// both layers sit over it with pointer-events off. No snow for anyone whose computer asks for less motion; none inside a
// simulator opened in a frame, and none when printing.
(function () {
    const UNTIL = Date.parse('2027-01-04T16:00:00Z');   // 5 Jan 2027, 00:00 in Manila (UTC+8)
    if (!(Date.now() < UNTIL)) return;
    try { if (window.self !== window.top) return; } catch (e) { return; }
    function start() {
        if (document.getElementById('xmas-lights')) return;
        const st = document.createElement('style');
        st.textContent = `
        #xmas-lights { position: fixed; top: 0; left: 0; right: 0; height: 22px; z-index: 9990; pointer-events: none; overflow: hidden; }
        #xmas-lights::before { content: ""; position: absolute; left: -2%; right: -2%; top: -10px; height: 18px; border-bottom: 2px solid #1f3b2b; border-radius: 0 0 50% 50% / 0 0 100% 100%; }
        #xmas-lights i { position: absolute; top: 5px; width: 7px; height: 11px; border-radius: 50% 50% 50% 50% / 40% 40% 60% 60%; background: var(--c);
            box-shadow: 0 0 6px 2px var(--c); animation: xmasTwinkle 1.6s ease-in-out infinite; animation-delay: var(--d); }
        #xmas-lights i::before { content: ""; position: absolute; top: -3px; left: 1px; width: 5px; height: 4px; border-radius: 1px; background: #2f3b33; }
        @keyframes xmasTwinkle { 0%, 100% { opacity: 1; } 50% { opacity: .35; box-shadow: 0 0 2px 0 var(--c); } }
        #xmas-snow { position: fixed; inset: 0; z-index: 9989; pointer-events: none; overflow: hidden; }
        #xmas-snow b { position: absolute; top: -12px; left: var(--x); width: var(--s); height: var(--s); border-radius: 50%; background: #fff; opacity: var(--o);
            box-shadow: 0 0 4px rgba(255,255,255,.8); animation: xmasFall var(--t) linear infinite; animation-delay: var(--d); }
        @keyframes xmasFall { 0% { transform: translate3d(0, -12px, 0); } 50% { transform: translate3d(var(--w), 50vh, 0); } 100% { transform: translate3d(0, 102vh, 0); } }
        @media (prefers-reduced-motion: reduce) { #xmas-snow { display: none; } #xmas-lights i { animation: none; } }
        @media print { #xmas-snow, #xmas-lights { display: none !important; } }`;
        document.head.appendChild(st);
        const COLORS = ['#ef4444', '#f5c451', '#22c55e', '#3b82f6', '#f97316'];
        const lights = document.createElement('div'); lights.id = 'xmas-lights'; lights.setAttribute('aria-hidden', 'true');
        const n = Math.ceil(window.innerWidth / 46);
        for (let i = 0; i < n; i++) {
            const b = document.createElement('i');
            const x = (i + .5) / n;
            b.style.cssText = `left:${x * 100}%;top:${4 + Math.sin(x * Math.PI) * 5}px;--c:${COLORS[i % COLORS.length]};--d:${(i % 4) * .4}s`;
            lights.appendChild(b);
        }
        const snow = document.createElement('div'); snow.id = 'xmas-snow'; snow.setAttribute('aria-hidden', 'true');
        const flakes = window.innerWidth < 700 ? 22 : 45;
        for (let i = 0; i < flakes; i++) {
            const f = document.createElement('b');
            const r = (k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
            f.style.cssText = `--x:${(r(1) * 100).toFixed(1)}%;--s:${(2 + r(2) * 4).toFixed(1)}px;--o:${(.45 + r(3) * .5).toFixed(2)};--t:${(9 + r(4) * 11).toFixed(1)}s;--d:-${(r(5) * 20).toFixed(1)}s;--w:${((r(6) - .5) * 60).toFixed(0)}px`;
            snow.appendChild(f);
        }
        document.body.appendChild(snow); document.body.appendChild(lights);
    }
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
