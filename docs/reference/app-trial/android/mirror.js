(function () {
  if (window.top !== window) return;
  window.report = function (t) { pipBridge.report(t); };
  var put = Storage.prototype.setItem, kept = JSON.parse(pipBridge.kept());
  for (var k in kept) if (localStorage.getItem(k) === null) { put.call(localStorage, k, kept[k]); window.report('restored ' + k); }
  Storage.prototype.setItem = function (k, v) { put.call(this, k, v); if (this === localStorage) pipBridge.keep(k, String(v)); };
})();
