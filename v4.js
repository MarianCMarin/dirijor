// Dirijor v4 (14.12.2026): selectorul de departamente (tabs accesibile, săgeți stânga/dreapta, Home/End).
(function () {
  var lista = document.querySelector('.v4d-tabs'); if (!lista) return;
  var tabs = Array.prototype.slice.call(lista.querySelectorAll('[role=tab]'));
  var linii = document.querySelectorAll('.v4d-linii line');
  var ev = function (n, d) { if (window.masurare) window.masurare(n, d); };
  function alege(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    Array.prototype.forEach.call(linii, function (l) { l.classList.toggle('activ', l.getAttribute('data-k') === t.getAttribute('data-k')); });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { alege(t); ev('departament_ales', {dep: t.getAttribute('data-k')}); });
    t.addEventListener('keydown', function (e) {
      var j = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); alege(tabs[j], true); }
    });
  });
  alege(tabs[0]);
})();
