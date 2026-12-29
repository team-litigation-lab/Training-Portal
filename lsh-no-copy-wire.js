/* 🛡 lsh-no-copy-wire.js — tells lsh-no-copy.js who is signed in on a Portal page (load it right after lsh-no-copy.js).
   A signed-in trainee gets the watermark and the copy / print / screenshot guards; an Admin (a trainer, also in "view as
   trainee") and a signed-out visitor get neither.
   Every way the Portal records who is signed in goes through the tab's storage under one key, LSH_SESSION_V1: app.js's
   setSession / clearSession (sign-in, logout), simulators/sim.js's /api/me fallback, portal-nav.js's Log Out and
   programs.html clearing a bad copy. So this follows that key instead of hooking each page's sign-in code. */
(function () {
  if (!window.lshNoCopy || window.__lshNoCopyWired) return;
  window.__lshNoCopyWired = true;
  var KEY = 'LSH_SESSION_V1', last = null;

  function stored() {
    try { return JSON.parse(sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }
  function sync() {
    var s = stored(), type = s && s.userType ? String(s.userType) : '';
    var name = s ? String(s.fullName || s.username || '') : '';
    var sig = type + '|' + name + '|' + !!(s && s.staffView);
    if (sig === last) return;
    last = sig;
    // (👁 the LSH Staff sign-in's read-only view of Master Control, core.html, reads like a trainer's: no watermark there)
    if (type === 'Trainee' && s.staffView && /^\/core(\.html)?$/.test(location.pathname)) window.lshNoCopy.setUser({ role: 'trainer', name: name });
    else if (type === 'Trainee') window.lshNoCopy.setUser({ role: 'trainee', name: name });
    else if (type === 'Admin') window.lshNoCopy.setUser({ role: 'trainer', name: name });
    else window.lshNoCopy.setUser(null);
  }

  try {
    ['setItem', 'removeItem', 'clear'].forEach(function (m) {
      var orig = Storage.prototype[m];
      Storage.prototype[m] = function (k) {
        var out = orig.apply(this, arguments);
        if (m === 'clear' || k === KEY) { try { sync(); } catch (e) { /* never break the page's own write */ } }
        return out;
      };
    });
  } catch (e) { /* storage unavailable: the first sync below still applies */ }
  window.addEventListener('storage', function (e) { if (!e.key || e.key === KEY) sync(); });
  window.addEventListener('pageshow', sync);
  sync();
})();
