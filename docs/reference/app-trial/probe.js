/** Measures a page from inside and gives one line to `report`. Runs in the browser, on iOS and on Android. */
(function () {
  if (window.top !== window) return;
  // index.html#tour: every game twice in one go, as a child who keeps switching. Shows whether memory and WebGL come back.
  if (location.hash === '#tour') {
    addEventListener('load', function () {
      var games = [].map.call(document.querySelectorAll('a'), function (a) { return a.href; });
      sessionStorage.setItem('trial.tour', JSON.stringify(games.concat(games)));
      next();
    });
    return;
  }
  function next() {
    var left = JSON.parse(sessionStorage.getItem('trial.tour') || 'null');
    if (!left) return;
    if (!left.length) { sessionStorage.removeItem('trial.tour'); return window.report('tour done'); }
    var to = left.shift();
    sessionStorage.setItem('trial.tour', JSON.stringify(left));
    location.href = to;
  }
  var errors = [];
  addEventListener('error', function (e) { errors.push(String(e.message || (e.target && (e.target.src || e.target.href)))); }, true);
  addEventListener('unhandledrejection', function (e) { errors.push('promise ' + (e.reason && e.reason.message || e.reason)); });
  var firstCanvas = 0;
  var watch = setInterval(function () {
    var loading = document.getElementById('loading');
    var c = document.querySelector('canvas');
    if (!firstCanvas && c && (!loading || /is-(hidden|done)/.test(loading.className) || getComputedStyle(loading).display === 'none')) firstCanvas = Math.round(performance.now());
  }, 50);
  setTimeout(function () {
    clearInterval(watch);
    var frames = 0, start = performance.now(), worst = 0, last = start;
    requestAnimationFrame(function tick(now) {
      frames++; worst = Math.max(worst, now - last); last = now;
      if (now - start < 4000) return requestAnimationFrame(tick);
      var gl = document.createElement('canvas').getContext('webgl2');
      var info = gl && gl.getExtension('WEBGL_debug_renderer_info');
      var keys = Object.keys(localStorage).filter(function (k) { return k.indexOf('pip') === 0; });
      var seen = +(localStorage.getItem('trial.visits') || 0) + 1; localStorage.setItem('trial.visits', seen);
      window.report(JSON.stringify({
        page: location.pathname, firstPictureMs: firstCanvas, fps: Math.round(frames / 4), worstMs: Math.round(worst),
        webgl2: !!gl, gpu: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : null,
        speech: typeof speechSynthesis, voices: window.speechSynthesis ? speechSynthesis.getVoices().length : 0,
        audioContext: typeof AudioContext, audioWorklet: typeof AudioWorkletNode, secure: isSecureContext,
        worker: 'serviceWorker' in navigator, vibrate: typeof navigator.vibrate, visitsOnThisOrigin: seen, keys: keys,
        inner: innerWidth + 'x' + innerHeight, dpr: devicePixelRatio, ua: navigator.userAgent, errors: errors.slice(0, 5)
      }));
      next();
    });
  }, 6000);
})();
