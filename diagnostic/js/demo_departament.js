/* demo_departament.js - demonstrația departamentului recomandat (MISIUNE 7, docs/15).
   Flux: Tu -> Manager AI -> Agenți -> Rezultate -> Aprobare -> Raport.
   DG.demo.date(nivel, sector, scena) si DG.demo.agenti(nivel, sector, scena) sunt pure; DG.demo.deseneaza(el, {nivel, sector, scena, nume, eveniment}).
   Textele demonstrației vin din demo_date.js (generat din date/demo_departamente.json). */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var D = node ? require('./demo_date.js') : root.DG.demo_date;
  var PAUZA = 650;
  var T = {
    eticheta: 'Exemplu: așa ar putea arăta',
    tu: 'Tu', comanda: 'Comanda ta', ruleaza: 'Trimite comanda', din_nou: 'Rulează din nou',
    agenti: 'Agenți specializați', rezultate: 'Rezultate', aprobare: 'Aprobare', aproba: 'Aprob',
    model: 'Ce ajunge la tine', raport: 'Raportul pe care îl vezi', dupa: 'După aprobare',
    ramane: 'Rămâne la tine', construiesti: 'Ce ai de construit', diagrama: 'Cum lucrează departamentul',
    pas_manager: '{manager} primește comanda și o împarte.',
    pas_agent: '{rol}: {activitate}.',
    pas_rezultate: 'Rezultatele sunt gata: {lista}.',
    pas_stop: 'Totul s-a oprit aici. Aștept să apeși „Aprob”.',
    pas_raport: 'Aprobat. {raport}'
  };

  function umple(t, v) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return v[k] === undefined ? m : v[k]; }); }

  // agentii departamentului in cuvintele domeniului (si ale scenei); textul general e rezerva
  function agenti(nivel, sector, scena) {
    var d = D.departamente[String(nivel)];
    if (!d) { return []; }
    var s = d.sectoare[sector] || d.sectoare.altele;
    var v = scena && s.scene && s.scene[scena] ? s.scene[scena] : s;
    var pe = v.agenti || {};
    return d.agenti.map(function (a) {
      var p = pe[a.id] || {};
      return { id: a.id, rol: a.rol, activitate: p.activitate || a.activitate, rezultat: p.rezultat || a.rezultat };
    });
  }

  // scena = prima usa prin care scapa clientul; aceeasi pe ecran, in raport si in email
  var SCENE = ['oferta', 'raspuns', 'revenire', 'recenzie'];
  function scena(S) {
    return SCENE.filter(function (id) { return ((S && S.usi) || []).some(function (u) { return u.id === id && u.stare === 'scapa'; }); })[0] || null;
  }

  function date(nivel, sector, scena) {
    var d = D.departamente[String(nivel)];
    if (!d) { return null; }
    var s = d.sectoare[sector] || d.sectoare.altele;
    var v = scena && s.scene && s.scene[scena] ? s.scene[scena] : s;
    return { manager: d.manager, nume: d.nume, agenti: agenti(nivel, sector, scena), aprobare: d.aprobare, ramane_om: d.ramane_om, raport: d.raport,
      ce_construiesti: d.ce_construiesti, comanda: v.comanda, exemplu: v.exemplu, nota: D.nota };
  }

  function h(tag, atr) {
    var e = root.document.createElement(tag), k;
    for (k in atr || {}) {
      if (atr[k] == null) { continue; }
      if (k === 'text') { e.textContent = atr[k]; } else if (k.slice(0, 2) === 'on') { e.addEventListener(k.slice(2), atr[k]); } else { e.setAttribute(k, atr[k]); }
    }
    for (var i = 2; i < arguments.length; i++) {
      [].concat(arguments[i]).forEach(function (c) { if (c != null && c !== false) { e.appendChild(typeof c === 'string' ? root.document.createTextNode(c) : c); } });
    }
    return e;
  }

  function deseneaza(el, o) {
    var x = date(o.nivel, o.sector, o.scena);
    el.textContent = '';
    if (!x) { return null; }
    var static_ = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var timer = null, pas = 0;
    function ev(n) { if (o.eveniment) { o.eveniment(n, { nivel: o.nivel }); } }
    var live = h('p', { class: 'dm-stare', role: 'status', 'aria-live': 'polite' });
    function nod(cls, cap, continut) { return h('li', { class: 'dm-nod ' + cls }, h('p', { class: 'dm-cap', text: cap }), continut); }

    var ruleaza = h('button', { type: 'button', class: 'btn btn-petrol dm-ruleaza', text: T.ruleaza });
    var nTu = nod('dm-tu', T.tu, [h('p', { class: 'dm-comanda', text: '„' + x.comanda + '”' }), static_ ? null : ruleaza]);
    var nMan = nod('dm-manager', x.manager, null);
    var agenti = x.agenti.map(function (a) { return h('li', { class: 'dm-agent' }, h('b', { text: a.rol }), h('span', { text: a.activitate })); });
    var nAg = nod('dm-agenti', T.agenti, h('ul', null, agenti));
    var nRez = nod('dm-rezultate', T.rezultate, [h('ul', null, x.agenti.map(function (a) { return h('li', { text: a.rezultat }); })), h('p', { class: 'dm-exemplu', text: x.exemplu })]);
    var aproba = h('button', { type: 'button', class: 'btn btn-petrol dm-aproba', text: T.aproba });
    var raport = h('div', { class: 'dm-raport' }, h('b', { text: static_ ? T.dupa + ': ' + T.raport.charAt(0).toLowerCase() + T.raport.slice(1) : T.raport }), h('p', { text: x.raport }));
    var nApr = nod('dm-aprobare', T.aprobare, [h('p', { text: x.aprobare }), static_ ? null : aproba, raport]);
    var noduri = [nTu, nMan].concat([nAg, nRez, nApr]);

    var box = h('div', { class: 'dm' + (static_ ? ' dm-static' : '') },
      h('p', { class: 'dm-eticheta', text: T.eticheta }),
      h('ol', { class: 'dm-flux', 'aria-label': T.diagrama }, noduri),
      live,
      h('div', { class: 'dm-jos' }, h('p', null, h('b', { text: T.construiesti + ': ' }), x.ce_construiesti), h('p', null, h('b', { text: T.ramane + ': ' }), x.ramane_om)),
      h('p', { class: 'dm-nota', text: x.nota }));
    el.appendChild(box);

    // pasii: manager, fiecare agent, rezultate, oprire la aprobare
    var pasi = [{ el: nMan, text: umple(T.pas_manager, { manager: x.manager }) }]
      .concat(x.agenti.map(function (a, i) { return { el: agenti[i], tot: nAg, text: umple(T.pas_agent, { rol: a.rol, activitate: a.activitate }) }; }))
      .concat([{ el: nRez, text: umple(T.pas_rezultate, { lista: x.agenti.map(function (a) { return a.rezultat.toLowerCase(); }).join(', ') }) },
        { el: nApr, text: T.pas_stop, stop: true }]);
    if (static_) { return box; }
    aproba.disabled = true;
    raport.hidden = true;
    function toate() { return noduri.concat(agenti); }
    function urmator() {
      if (!box.isConnected) { return; }
      var p = pasi[pas];
      toate().forEach(function (n) { n.classList.remove('acum'); });
      p.el.classList.add('facut', 'acum');
      if (p.tot) { p.tot.classList.add('facut'); }
      live.textContent = p.text;
      pas++;
      if (p.stop) { aproba.disabled = false; ruleaza.disabled = false; ruleaza.textContent = T.din_nou; aproba.focus({ preventScroll: true }); return; }
      timer = root.setTimeout(urmator, PAUZA);
    }
    ruleaza.addEventListener('click', function () {
      root.clearTimeout(timer);
      pas = 0;
      toate().forEach(function (n) { n.classList.remove('facut', 'acum'); });
      nTu.classList.add('facut');
      aproba.disabled = true;
      raport.hidden = true;
      ruleaza.disabled = true;
      ev('diag_demo_rulat');
      urmator();
    });
    aproba.addEventListener('click', function () {
      aproba.disabled = true;
      raport.hidden = false;
      live.textContent = umple(T.pas_raport, { raport: x.raport });
      ev('diag_demo_aprobat');
    });
    return box;
  }

  var api = { date: date, agenti: agenti, scena: scena, deseneaza: deseneaza, T: T };
  root.DG = root.DG || {};
  root.DG.demo = api;
  if (node) { module.exports = api; }
})(typeof window !== 'undefined' ? window : globalThis);
