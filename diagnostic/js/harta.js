/* harta.js - „Harta firmei tale”: o orchestra vazuta de sus, desenata cu SVG propriu, fara biblioteci.
   11 locuri (departamentele) asezate in cerc in jurul pupitrului „Tu” din mijloc; etichetele stau in afara cercului. Fiecare loc spune cine canta azi:
   tu (coral), echipa (petrol), impartit (jumatate-jumatate), nimeni (contur punctat), neanalizat (gri deschis).
   Liniile de la „Tu” la locurile pe care le tii arata orele (grosime). In modul „ai”, locurile cu automatizari
   recomandate trec la petrol deschis cu marcaj, iar liniile groase devin linii subtiri de aprobare.
   API: DG.harta.creeaza(container, optiuni) -> { actualizeaza(stare, mod), descriere(), element }
        DG.harta.mini(container) -> { actualizeaza(stare) }  (banda ingusta pentru telefon)
        DG.harta.legenda(container, cuMarcaj) */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var NS = 'http://www.w3.org/2000/svg';
  // cerc usor turtit in jurul pupitrului «Tu»; etichetele ies in afara: pe stanga se termina langa loc, pe dreapta incep dupa el
  var W = 540, H = 540, CX = 270, CY = 270, R_SEAT = 24, RX = 122, RY = 196, R_TU = 33;
  var ORDINE = ['strategie', 'research', 'vanzari', 'marketing', 'design', 'video', 'clienti', 'produse', 'admin', 'calitate', 'coordonare'];
  // [id, rand (nefolosit, pastrat pentru compatibilitate), unghi in grade (0 = dreapta, -90 = sus), x, y]
  var LOCURI = ORDINE.map(function (id, k) {
    var ung = -90 + k * 360 / ORDINE.length;
    var t = ung * Math.PI / 180;
    return [id, 0, ung, CX + RX * Math.cos(t), CY + RY * Math.sin(t)];
  });

  function el(nume, atr, parinte) {
    var e = document.createElementNS(NS, nume);
    if (atr) Object.keys(atr).forEach(function (k) { e.setAttribute(k, atr[k]); });
    if (parinte) parinte.appendChild(e);
    return e;
  }
  function poz(l) { return { x: l[3], y: l[4] }; }
  // eticheta: centrata sus/jos pentru locurile din varf, pe laturi pentru restul
  function placeaza(l, p) {
    var c = Math.cos(l[2] * Math.PI / 180), sn = Math.sin(l[2] * Math.PI / 180);
    if (c > 0.25) return { x: p.x + R_SEAT + 8, y: p.y + 6, ancora: 'start' };
    if (c < -0.25) return { x: p.x - R_SEAT - 8, y: p.y + 6, ancora: 'end' };
    return { x: p.x, y: sn < 0 ? p.y - R_SEAT - 10 : p.y + R_SEAT + 22, ancora: 'middle' };
  }
  function numeDep(id) {
    var U = root.DG && root.DG.continut && root.DG.continut.ui;
    return (U && U.harta.nume[id]) || id;
  }
  function textStare(s) {
    var U = root.DG.continut.ui.harta.stari;
    return U[s] || s;
  }

  function creeaza(container, opt) {
    opt = opt || {};
    var U = root.DG.continut.ui;
    var svg = el('svg', { viewBox: '0 12 ' + W + ' ' + (H - 24), class: 'harta-svg', role: 'img', 'aria-labelledby': 'harta-t-' + (opt.id || '0') + ' harta-d-' + (opt.id || '0'), focusable: 'false' });
    var t = el('title', { id: 'harta-t-' + (opt.id || '0') }, svg); t.textContent = U.harta_titlu;
    var d = el('desc', { id: 'harta-d-' + (opt.id || '0') }, svg); d.textContent = U.harta_alt_intro;
    // arcuri de fundal (randurile orchestrei)
    var fundal = el('g', { class: 'harta-arce', 'aria-hidden': 'true' }, svg);
    el('ellipse', { cx: CX, cy: CY, rx: RX, ry: RY, class: 'harta-arc' }, fundal);
    el('ellipse', { cx: CX, cy: CY, rx: (RX * 0.5).toFixed(1), ry: (RY * 0.5).toFixed(1), class: 'harta-arc' }, fundal);
    var linii = el('g', { class: 'harta-linii', 'aria-hidden': 'true' }, svg);
    var locuri = el('g', { class: 'harta-locuri' }, svg);
    var elemente = {};
    LOCURI.forEach(function (l, i) {
      var p = poz(l);
      var g = el('g', { class: 'loc loc-neanalizat', 'data-dep': l[0], style: '--i:' + i }, locuri);
      var linie = el('line', { x1: CX, y1: CY, x2: p.x.toFixed(1), y2: p.y.toFixed(1), class: 'linie' }, linii);
      var c = el('circle', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: R_SEAT, class: 'loc-cerc' }, g);
      // jumatatea dreapta (petrol) pentru „impartit”
      el('path', { d: 'M' + p.x.toFixed(1) + ',' + (p.y - R_SEAT).toFixed(1) + ' A' + R_SEAT + ',' + R_SEAT + ' 0 0 1 ' + p.x.toFixed(1) + ',' + (p.y + R_SEAT).toFixed(1) + ' Z', class: 'loc-jum' }, g);
      el('circle', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: 13, class: 'loc-badge' }, g);
      var ore = el('text', { x: p.x.toFixed(1), y: (p.y + 4.5).toFixed(1), class: 'loc-ore', 'text-anchor': 'middle' }, g);
      // marcaj „departament AI”: bifa
      el('path', { d: 'M' + (p.x - 8).toFixed(1) + ',' + (p.y + 0.5).toFixed(1) + ' l5.5,5.5 l10.5,-12', class: 'loc-bifa' }, g);
      var pl = placeaza(l, p);
      var eti = el('text', { x: pl.x.toFixed(1), y: pl.y.toFixed(1), class: 'loc-eticheta', 'text-anchor': pl.ancora }, g);
      eti.textContent = numeDep(l[0]);
      elemente[l[0]] = { g: g, linie: linie, ore: ore, x: p.x, y: p.y };
    });
    // pupitrul „Tu”
    var pup = el('g', { class: 'pupitru' }, svg);
    el('circle', { cx: CX, cy: CY, r: R_TU + 9, class: 'pupitru-halo' }, pup);
    el('circle', { cx: CX, cy: CY, r: R_TU, class: 'pupitru-cerc' }, pup);
    var tt = el('text', { x: CX, y: CY + 8, class: 'pupitru-text', 'text-anchor': 'middle' }, pup);
    tt.textContent = U.harta.podium;
    container.appendChild(svg);

    var ultima = { stare: null, mod: 'azi' };
    function actualizeaza(stare, mod) {
      mod = mod === 'ai' ? 'ai' : 'azi';
      ultima = { stare: stare, mod: mod };
      var porniri = {};
      (stare || []).forEach(function (s) { porniri[s.id] = s; });
      var maxEu = 0;
      (stare || []).forEach(function (s) { if (s.ore_eu_luna > maxEu) maxEu = s.ore_eu_luna; });
      var randuri = [];
      LOCURI.forEach(function (l) {
        var s = porniri[l[0]] || { id: l[0], stare: 'neanalizat', ore_luna: 0, ore_eu_luna: 0, ai: false };
        var e = elemente[l[0]];
        var ai = mod === 'ai' && s.ai;
        var cls = 'loc loc-' + s.stare + (ai ? ' loc-ai' : '') + (opt.fara_animatie ? '' : '');
        e.g.setAttribute('class', cls + (e.g.classList.contains('loc-intrat') ? ' loc-intrat' : ''));
        e.ore.textContent = s.ore_luna >= 0.5 && s.stare !== 'neanalizat' && s.stare !== 'nimeni' ? String(Math.round(s.ore_luna)) : '';
        // linia: doar pentru locurile pe care le tine omul (tu sau impartit), sau in modul ai pentru cele preluabile
        var tine = s.stare === 'tu' || s.stare === 'impartit';
        var arata = (mod === 'azi' && tine && s.ore_eu_luna > 0) || (mod === 'ai' && s.ai && (tine || s.stare === 'echipa'));
        var w;
        if (mod === 'ai') w = 1.6; else w = 1.8 + 6.2 * Math.min(1, s.ore_eu_luna / Math.max(1, maxEu, 40));
        e.linie.setAttribute('class', 'linie' + (arata ? ' linie-' + mod : ''));
        e.linie.style.strokeWidth = arata ? w.toFixed(2) : '0';
        var nume = numeDep(l[0]);
        var txt = nume + ': ' + textStare(s.stare) + (ai ? ', ' + textStare('ai') : '') + (s.ore_luna >= 0.5 ? ', ' + root.DG.continut.umple(U.harta.ore, { ore: Math.round(s.ore_luna) }) : '');
        randuri.push(txt);
      });
      svg.setAttribute('data-mod', mod);
      var desc = svg.querySelector('desc');
      desc.textContent = U.harta_alt_intro + ' ' + randuri.join('. ') + '.';
      container.setAttribute('data-harta-descriere', randuri.join('. '));
    }
    // aparitia in trepte, o singura data
    if (!opt.fara_animatie) {
      LOCURI.forEach(function (l, i) {
        var g = elemente[l[0]].g;
        g.style.animationDelay = (60 * i) + 'ms';
        g.classList.add('loc-intrat');
      });
    }
    actualizeaza(opt.stare || [], opt.mod || 'azi');
    return {
      element: svg, actualizeaza: actualizeaza,
      descriere: function () { return container.getAttribute('data-harta-descriere') || ''; },
      ultima: function () { return ultima; }
    };
  }

  // Harta mica (telefon, in banda lipita): aceleasi 11 locuri in cerc in jurul unui punct «Tu», colorate dupa stare.
  function mini(container) {
    var svg = el('svg', { viewBox: '0 0 64 64', class: 'harta-mini', 'aria-hidden': 'true', focusable: 'false' });
    var puncte = {};
    ORDINE.forEach(function (id, i) {
      var t = (-90 + i * 360 / ORDINE.length) * Math.PI / 180;
      puncte[id] = el('circle', { cx: (32 + 23 * Math.cos(t)).toFixed(1), cy: (32 + 24 * Math.sin(t)).toFixed(1), r: 4.6, class: 'mini-punct mini-neanalizat' }, svg);
    });
    el('circle', { cx: 32, cy: 32, r: 7, class: 'mini-tu' }, svg);
    container.appendChild(svg);
    return {
      actualizeaza: function (stare) {
        var m = {};
        (stare || []).forEach(function (s) { m[s.id] = s; });
        ORDINE.forEach(function (id) { puncte[id].setAttribute('class', 'mini-punct mini-' + (m[id] ? m[id].stare : 'neanalizat')); });
      }
    };
  }

  function legenda(container, cuMarcaj) {
    var L = root.DG.continut.ui.harta.legenda;
    var ul = document.createElement('ul');
    ul.className = 'legenda';
    var chei = ['tu', 'echipa', 'impartit', 'nimeni', 'neanalizat'].concat(cuMarcaj ? ['ai'] : []);
    chei.forEach(function (k) {
      var li = document.createElement('li');
      var sw = document.createElement('span');
      sw.className = 'sw sw-' + k;
      sw.setAttribute('aria-hidden', 'true');
      li.appendChild(sw);
      li.appendChild(document.createTextNode(L[k]));
      ul.appendChild(li);
    });
    container.appendChild(ul);
    return ul;
  }

  // Stare pentru harta, dintr-un rezultat al motorului. `recomandate`: procesele cu automatizare recomandata.
  function dinRezultat(rez) {
    var rec = {};
    (rez.procese || []).forEach(function (p) { if (p.recomandat && p.eliberat && p.eliberat.intermediar.total > 0.05) rec[p.departament] = true; });
    return (rez.departamente || []).map(function (d) {
      return {
        id: d.id, stare: d.stare,
        ore_luna: (d.ore_consumate_sapt ? d.ore_consumate_sapt.total : 0) * 4.33,
        ore_eu_luna: (d.ore_consumate_sapt ? d.ore_consumate_sapt.eu : 0) * 4.33,
        ai: !!rec[d.id]
      };
    });
  }

  // Exemplu inventat, doar pentru ecranul de start: arata ce devine harta cand raspunzi.
  function exemplu() {
    function loc(id, stare, ore, eu, ai) { return { id: id, stare: stare, ore_luna: ore, ore_eu_luna: eu, ai: !!ai }; }
    return [loc('strategie', 'tu', 12, 12), loc('coordonare', 'tu', 30, 30), loc('vanzari', 'impartit', 20, 8, true), loc('clienti', 'echipa', 18, 0, true),
      loc('admin', 'impartit', 26, 12, true), loc('marketing', 'echipa', 14, 0), loc('calitate', 'nimeni', 0, 0), loc('research', 'neanalizat', 0, 0),
      loc('design', 'neanalizat', 0, 0), loc('video', 'neanalizat', 0, 0), loc('produse', 'neanalizat', 0, 0)];
  }

  var harta = { exemplu: exemplu, creeaza: creeaza, mini: mini, legenda: legenda, dinRezultat: dinRezultat, LOCURI: LOCURI, ORDINE: ORDINE };
  root.DG = root.DG || {};
  root.DG.harta = harta;
  if (node) module.exports = harta;
})(typeof window !== 'undefined' ? window : globalThis);
