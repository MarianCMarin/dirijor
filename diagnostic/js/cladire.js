/* Cladirea clientului. Script clasic: window.DG.cladire.deseneaza(el, S, opt).
   Contract: docs/07_arhitectura_v3.md, sectiunile 4-6. Totul vine din S (Sumar); ce lipseste se spune ca lipsa.
   opt: {vedere:'azi'|'sisteme', compact:bool, onEtaj(nivel), controale:false, formatOre(ore, {tip,id})->text}
   Orele afisate vin din opt.formatOre, din S.afisat sau din DG.sumar.afiseaza(S); aici nu se rotunjeste nimic. */
(function () {
  'use strict';
  var DG = window.DG = window.DG || {};
  var NS = 'http://www.w3.org/2000/svg';
  var BAZA = ['Calitate și tehnic', 'Research', 'Conținut', 'Design și video', 'Marketing', 'Administrativ',
    'Vânzări și clienți', 'Livrare și producție', 'Tu și coordonarea'];
  var STARE = { gol: 'Încă fără date', neanalizat: 'Nu ne-ai spus despre el', in_afara_analizei: 'Nu ne-ai spus despre el', identificat: 'Identificat, fără ore', masurat: 'Măsurat' };
  var CINE = { eu: 'tu', echipa: 'echipa', amandoi: 'tu și echipa' };
  var IMPL = { tu: 'tu', echipa: 'echipa', impartit: 'tu și echipa', neconfirmat: 'cine: neconfirmat', impartit_necunoscut: 'tu și echipa, împărțire necunoscută' };
  var MESAJ = 'Imaginează-ți că fiecare departament din firma ta are propriul manager și propria echipă. Tu stabilești direcția, iar sistemele execută.';
  var serie = 0;

  /* mobilier liniar, in cutie de 30 x 22, cu baza la y=0. l = linie, r/R = dreptunghi (contur/plin), e/E = elipsa */
  var MOBILA = {
    birou: [['l', '2,-9 28,-9'], ['l', '4,-9 4,0'], ['l', '26,-9 26,0'], ['R', 11, -18, 10, 7], ['l', '16,-11 16,-9']],
    raft: [['l', '3,0 3,-22'], ['l', '27,0 27,-22'], ['l', '3,-2 27,-2'], ['l', '3,-11 27,-11'], ['l', '3,-20 27,-20'], ['r', 6, -8, 7, 6], ['R', 16, -9, 8, 7], ['r', 9, -17, 9, 6]],
    colete: [['r', 3, -10, 12, 10], ['r', 16, -8, 11, 8], ['r', 8, -19, 11, 9], ['l', '9,-10 9,-6'], ['l', '13.5,-19 13.5,-15'], ['l', '21.5,-8 21.5,-5']],
    masa: [['e', 15, -9, 8, 2.2], ['l', '15,-7 15,0'], ['l', '11,0 19,0'], ['l', '1,-14 2,-6 7,-6 7,0'], ['l', '29,-14 28,-6 23,-6 23,0'], ['E', 15, -13, 2, 1.6]],
    dosare: [['r', 4, -22, 22, 22], ['l', '4,-11 26,-11'], ['R', 7, -20, 3, 8], ['r', 11, -20, 3, 8], ['R', 15, -19, 3, 7], ['r', 19, -20, 3, 8], ['l', '12,-6 18,-6']],
    plansa: [['l', '3,-9 24,-20'], ['l', '6,-7 27,-18'], ['l', '3,-9 6,-7'], ['l', '24,-20 27,-18'], ['l', '13,-12 9,0'], ['l', '17,-14 21,0'], ['l', '11,-5 19,-5']],
    camera: [['R', 8, -20, 11, 7], ['l', '19,-18 24,-21 24,-12 19,-15'], ['l', '14,-13 14,-9 8,0'], ['l', '14,-9 20,0'], ['l', '14,-9 14,0']],
    panou: [['r', 3, -22, 24, 15], ['R', 6, -19, 7, 5], ['l', '16,-18 24,-18'], ['l', '16,-15 22,-15'], ['l', '6,-11 24,-11'], ['l', '8,-7 6,0'], ['l', '22,-7 24,0']],
    pagina: [['r', 9, -22, 12, 13], ['l', '11,-18 19,-18'], ['l', '11,-15 19,-15'], ['l', '11,-12 16,-12'], ['l', '2,-8 28,-8'], ['l', '4,-8 4,0'], ['l', '26,-8 26,0']],
    carti: [['r', 4, -22, 22, 22], ['l', '4,-15 26,-15'], ['l', '4,-7 26,-7'], ['l', '8,-22 8,-15'], ['l', '11,-21 11,-15'], ['l', '18,-15 21,-7'], ['l', '9,-7 9,0'], ['l', '13,-6 13,0']],
    lupa: [['e', 13, -16, 6, 6], ['l', '17.5,-11.5 23,-7'], ['l', '2,-6 28,-6'], ['l', '4,-6 4,0'], ['l', '26,-6 26,0']],
    server: [['r', 8, -22, 14, 22], ['l', '8,-16 22,-16'], ['l', '8,-10 22,-10'], ['l', '8,-4 22,-4'], ['E', 11.5, -19, 1.2, 1.2], ['E', 11.5, -13, 1.2, 1.2], ['E', 11.5, -7, 1.2, 1.2]],
    lista: [['r', 6, -22, 18, 17], ['l', '9,-18 11,-16 14,-19'], ['l', '16,-17 21,-17'], ['l', '9,-11 11,-9 14,-12'], ['l', '16,-10 21,-10'], ['l', '15,-5 15,0']],
    cuptor: [['r', 4, -11, 22, 11], ['r', 8, -8, 14, 6], ['r', 9, -16, 8, 5], ['l', '17,-14 21,-14'], ['l', '6,-19 10,-22 20,-22 24,-19 6,-19']],
    schela: [['l', '4,0 4,-22'], ['l', '20,0 20,-22'], ['l', '4,-11 20,-11'], ['l', '4,-21 20,-21'], ['l', '4,-11 20,-21'], ['l', '4,0 20,-11'], ['r', 22, -4, 7, 4], ['r', 23, -8, 6, 4]],
    macara: [['l', '7,0 7,-22 27,-22'], ['l', '2,0 12,0'], ['l', '7,-16 14,-22'], ['l', '23,-22 23,-13'], ['R', 19, -13, 8, 5]],
    pat: [['l', '2,-14 2,0'], ['l', '2,-6 28,-6'], ['l', '28,-10 28,0'], ['r', 3, -10, 8, 4], ['l', '11,-8 26,-8']],
    dulap: [['r', 6, -22, 18, 22], ['l', '15,-22 15,-12'], ['l', '6,-12 24,-12'], ['l', '15,-20 15,-14'], ['l', '12,-17 18,-17'], ['l', '12,-6 18,-6']],
    banda: [['r', 2, -8, 26, 4], ['e', 6, -6, 1.5, 1.5], ['e', 24, -6, 1.5, 1.5], ['l', '6,-4 6,0'], ['l', '24,-4 24,0'], ['r', 5, -15, 7, 7], ['R', 17, -14, 7, 6]],
    tabla: [['R', 4, -22, 22, 13], ['l', '8,-5 14,-5 14,0'], ['l', '8,-9 8,0'], ['l', '19,-5 25,-5 25,0'], ['l', '19,-9 19,0']],
    comanda: [['l', '2,-10 24,-10'], ['l', '4,-10 4,0'], ['l', '22,-10 22,0'], ['R', 8, -20, 11, 8], ['l', '13.5,-12 13.5,-10'], ['l', '29,-18 28,-7 24,-7'], ['l', '28,-7 28,0']]
  };
  var FUNCTII = [['server', 'lista'], ['carti', 'lupa'], ['pagina', 'birou'], ['plansa', 'camera'], ['panou', 'birou'], ['dosare', 'birou'], ['masa', 'birou'], ['raft', 'colete'], ['birou', 'lista']];
  var SEDIU = { horeca: ['cuptor', 'masa'], constructii: ['schela', 'macara'], sanatate: ['pat', 'dulap'], salon: ['dulap', 'pat'], cabinete: ['birou', 'dosare'],
    productie: ['banda', 'colete'], educatie: ['tabla', 'carti'], imobiliare: ['plansa', 'masa'], agentii: ['birou', 'masa'], servicii: ['birou', 'masa'], altele: ['birou', 'masa'] };

  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function s(tag, attrs, parinte) {
    var e = document.createElementNS(NS, tag), k;
    for (k in attrs) { if (attrs[k] != null) { e.setAttribute(k, attrs[k]); } }
    if (parinte) { parinte.appendChild(e); }
    return e;
  }
  function pct(p) { return p.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '); }
  function poli(g, puncte, cls) { return s('polygon', { points: pct(puncte), 'class': cls }, g); }
  function linie(g, puncte, cls) { return s('polyline', { points: pct(puncte), 'class': cls }, g); }
  function dreptunghi(g, x, y, w, hh, cls, rx) { return s('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, hh), rx: rx, 'class': cls }, g); }
  function cerc(g, x, y, r, cls) { return s('circle', { cx: x, cy: y, r: r, 'class': cls }, g); }
  function miscareRedusa() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }

  /* Citirea Sumar-ului, tolerant la campuri lipsa. */
  function etaj(S, n) {
    var lista = (S && S.etaje) || [], i;
    for (i = 0; i < lista.length; i++) { if (lista[i].nivel === n) { return lista[i]; } }
    return { nivel: n, stare: 'gol', activitati: [], blocaje: [] };
  }
  function activitate(S, id) {
    var lista = (S && S.activitati) || [], i;
    for (i = 0; i < lista.length; i++) { if (lista[i].id === id) { return lista[i]; } }
    return { id: id, nume: id, ore: null, cine: null, preia: [], ramane_om: [] };
  }
  function activitatiEtaj(S, e) { return (e.activitati || []).map(function (id) { return activitate(S, id); }); }
  function textBlocaj(S, b) {
    if (b && b.text) { return b.text; }
    var lista = (S && S.blocaje) || [], i;
    for (i = 0; i < lista.length; i++) { if (lista[i].id === b) { return lista[i].text; } }
    return String(b);
  }
  function numeEtaj(S, n) { return etaj(S, n).nume || BAZA[n]; }
  function eticheta(n) { return n === 0 ? 'Parter' : 'Etajul ' + n; }

  function deseneaza(el, Sinitial, opt) {
    opt = opt || {};
    var S = Sinitial, vedere = opt.vedere === 'sisteme' ? 'sisteme' : 'azi', compact = !!opt.compact;
    var id = 'dgc' + (++serie), ales = null, curent = compact ? 8 : null, ceasuri = [], pasSim = -1, latime = 0, tranzitie = false, gata = false;

    var radacina = h('div', 'dgc' + (compact ? ' dgc-compact' : ''));
    var cap = h('div', 'dgc-cap'), scena = h('div', 'dgc-scena'), stanga = h('div', 'dgc-cladire');
    var panou = h('div', 'dgc-panou'); panou.id = id + '-panou'; panou.setAttribute('role', 'region');
    var sim = h('div', 'dgc-sim'); sim.setAttribute('aria-live', 'polite');
    var legenda = h('div', 'dgc-legenda');
    scena.appendChild(stanga); scena.appendChild(panou);
    radacina.appendChild(cap); radacina.appendChild(sim); radacina.appendChild(scena); radacina.appendChild(legenda);
    el.textContent = ''; el.appendChild(radacina);

    var usi = null, usaAcum = null, G0 = null; /* usile clientului, doar la pasul «poveste» */
    var memo = null;
    function afisat() {
      if (!S) { return null; }
      if (S.afisat) { return S.afisat.ore || S.afisat; }
      if (memo && memo.S === S) { return memo.v; }
      var v = null;
      try { v = DG.sumar && DG.sumar.afiseaza ? DG.sumar.afiseaza(S).ore : null; } catch (err) { v = null; }
      memo = { S: S, v: v };
      return v;
    }
    /* tip: 'activitati' | 'etaje'; brut: valoarea din Sumar, doar pentru opt.formatOre */
    function ore(tip, cheie, brut) {
      if (brut == null) { return null; }
      if (opt.formatOre) { return opt.formatOre(brut, { tip: tip, id: cheie }); }
      var a = afisat(), v = a && a[tip] ? a[tip][cheie] : null;
      return v == null ? null : (v === 0 ? 'sub 1' : v.toLocaleString('ro-RO')) + ' h/lună';
    }
    function mijloc(o) { return o == null ? 0 : typeof o === 'number' ? o : o.mid || 0; }
    function areDate() { return !!(S && S.activitati && S.activitati.length); }

    function usiPe(e) { return ((S && S.usi) || []).filter(function (u) { return u.etaj === e.nivel; }); }
    // etaj fara nicio activitate, dar cu scene raspunse
    function doarUsi(e) { return e.stare !== 'masurat' && e.stare !== 'identificat' && usiPe(e).length > 0; }
    function textStare(e) {
      var l = usiPe(e), u = l.length ? DG.client.textUsi(l) : '';
      if (doarUsi(e)) { return u; }
      var t = [STARE[e.stare] || STARE.gol];
      if (e.stare === 'masurat') { t = [ore('etaje', e.nivel, e.ore) || 'Măsurat']; }
      if ((e.stare === 'masurat' || e.stare === 'identificat') && e.implicare) { t.push(IMPL[e.implicare] || IMPL.neconfirmat); }
      if (u) { t.push(u); }
      return t.join(' · ');
    }
    function stareIntreaga(e) {
      if (doarUsi(e)) { return textStare(e); }
      var nume = STARE[e.stare] || STARE.gol, t = textStare(e);
      return t.indexOf(nume) === 0 ? t : nume + ' · ' + t;
    }
    function etichete(e) {
      var t = [];
      if (e.prioritar) { t.push('Prima zonă'); } else if (vedere === 'sisteme' && e.etapa > 1) { t.push('Etapa ' + e.etapa); }
      if (e.blocaje && e.blocaje.length) { t.push(e.blocaje.length === 1 ? '1 blocaj' : e.blocaje.length + ' blocaje'); }
      return t;
    }

    /* ---------- desenul ---------- */
    function incapere(g, fel, x, y, m, cls) {
      var o = s('g', { transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + m.toFixed(2) + ')', 'class': 'dgc-mobila ' + (cls || '') }, g);
      MOBILA[fel].forEach(function (f) {
        if (f[0] === 'l') { s('polyline', { points: f[1] }, o); }
        else if (f[0] === 'r' || f[0] === 'R') { s('rect', { x: f[1], y: f[2], width: f[3], height: f[4], 'class': f[0] === 'R' ? 'plin' : null }, o); }
        else { s('ellipse', { cx: f[1], cy: f[2], rx: f[3], ry: f[4], 'class': f[0] === 'E' ? 'plin' : null }, o); }
      });
    }
    function mobilier(n) {
      var sector = S && S.firma && S.firma.sector;
      return n === 7 && SEDIU[sector] ? SEDIU[sector] : FUNCTII[n];
    }

    function etajSvg(svg, e, n, G) {
      var y0 = G.sus + (8 - n) * G.p, yb = y0 + G.p - G.placa, x0 = G.x, x1 = G.x + G.w, dx = G.dx, dy = G.dy, xr = x0 + G.miez;
      var stare = e.stare || 'gol';
      var g = s('g', { 'class': 'dgc-etaj st-' + stare + (e.prioritar ? ' prioritar' : '') + (ales === n || (compact && curent === n) ? ' ales' : ''), 'data-nivel': n }, svg);
      dreptunghi(g, x0, y0, G.w, yb - y0, 'dgc-spate');
      poli(g, [[xr, y0], [xr + dx, y0], [xr + dx, yb - dy], [xr, yb]], 'dgc-lateral');
      poli(g, [[x0, yb], [xr + dx, yb - dy], [x1, yb - dy], [x1, yb]], 'dgc-podea');

      var act = activitatiEtaj(S, e);
      G0 = G;
      var cuUsi = !!usi && usi.some(function (u) { return u.etaj === n; });
      var liber = x1 - xr - dx, camere = !compact && liber > 230 ? 3 : liber > 54 ? 2 : 1;
      var lc = liber / camere, i, cx, piese = mobilier(n), viu = stare === 'masurat' || stare === 'identificat';
      for (i = 0; i < camere; i++) {
        cx = xr + dx + i * lc;
        if (stare === 'masurat' || (stare === 'identificat' && i === 0)) {
          poli(g, [[cx + lc * 0.5 - 5, y0 + 3], [cx + lc * 0.5 + 5, y0 + 3], [cx + lc * 0.86, yb - dy], [cx + lc * 0.14, yb - dy]], 'dgc-lumina');
        }
        if (stare !== 'in_afara_analizei' && !cuUsi) {
          if (viu) { linie(g, [[cx + lc * 0.36, y0 + 3], [cx + lc * 0.64, y0 + 3]], 'dgc-lampa'); }
          var m = Math.min(G.m, (lc - 3) / 30);
          incapere(g, piese[i % piese.length], cx + lc * 0.5 - 15 * m, yb - dy * 0.25, m);
        }
        if (i > 0) { poli(g, [[cx - dx * 0.6, yb], [cx, yb - dy], [cx, y0 + 4], [cx - dx * 0.6, y0 + 4 + dy]], 'dgc-despartitor'); }
      }

      if (cuUsi) { usiEtaj(g, n, xr, y0, yb); } // peste peretii incaperilor

      if (vedere === 'sisteme' && stare === 'masurat') {
        var nr = 0;
        act.forEach(function (a) { nr += (a.preia || []).length; });
        nr = Math.min(nr, compact ? 3 : 4);
        var yl = y0 + (compact ? 5 : 9), xm = xr + dx + 4, xf = x1 - (compact ? 6 : 10);
        linie(g, [[x0, yl], [xf, yl]], 'dgc-flux');
        dreptunghi(g, xm, yl - (compact ? 2.5 : 4), compact ? 5 : 8, compact ? 5 : 8, 'dgc-manager', 1);
        for (i = 0; i < nr; i++) {
          var xa = xm + (xf - xm) * (i + 1) / (nr + 1);
          linie(g, [[xa, yl], [xa, yl + (compact ? 2 : 5)]], 'dgc-flux');
          cerc(g, xa, yl + (compact ? 3 : 7), compact ? 1.6 : 2.8, 'dgc-agent');
        }
        var r = compact ? 3.5 : 6;
        poli(g, [[xf, yl - r], [xf + r, yl], [xf, yl + r], [xf - r, yl]], 'dgc-aprobare');
      }

      if (e.blocaje && e.blocaje.length) {
        var bx = x1 - (compact ? 6 : 10), by = yb - (compact ? 5 : 11), rr = compact ? 3.5 : 6.5;
        cerc(g, bx, by, rr, 'dgc-blocaj');
        linie(g, [[bx - rr * 0.55, by], [bx + rr * 0.55, by]], 'dgc-blocaj-bara');
      }
      if (n === 0 && !compact) {
        var bif = s('g', { 'class': 'dgc-control' }, g), mx = x1 - 16, my = y0 + 15;
        cerc(bif, mx, my, 10, 'dgc-control-fond');
        linie(bif, [[mx - 5, my], [mx - 1, my + 4], [mx + 5, my - 4]], 'dgc-control-bif');
      }

      poli(g, [[x1, y0], [x1 + dx, y0 - dy], [x1 + dx, yb - dy], [x1, yb]], 'dgc-exterior');
      for (i = 1; i <= 2; i++) {
        var fx = x1 + dx * (i * 0.34 - 0.12), fl = dx * 0.22, sl = dy / dx;
        poli(g, [[fx, y0 + G.p * 0.2 - (fx - x1) * sl], [fx + fl, y0 + G.p * 0.2 - (fx + fl - x1) * sl], [fx + fl, yb - G.p * 0.2 - (fx + fl - x1) * sl], [fx, yb - G.p * 0.2 - (fx - x1) * sl]], 'dgc-geam');
      }
      dreptunghi(g, x0 - 2, yb, G.w + 2, G.placa, 'dgc-placa');
      poli(g, [[x1, yb], [x1 + dx, yb - dy], [x1 + dx, yb - dy + G.placa], [x1, yb + G.placa]], 'dgc-placa-lat');
      dreptunghi(g, x0, y0, G.w, yb - y0, 'dgc-contur');
      if (!compact) {
        var tinta = dreptunghi(g, 0, y0, G.total, G.p, 'dgc-tinta');
        tinta.addEventListener('click', function () { alege(n); });
      }
    }

    function marcaj(g, x, y, fel, r) {
      if (!fel) { return; }
      cerc(g, x, y, r, 'dgc-om om-' + fel);
      if (fel === 'impartit') { s('path', { d: 'M' + x + ' ' + (y - r) + 'a' + r + ' ' + r + ' 0 0 0 0 ' + (2 * r) + 'z', 'class': 'dgc-om-plin' }, g); }
    }

    function yEtaj(G, n) { return G.sus + (8 - n) * G.p + (G.p - G.placa) * 0.56; }
    function drum(g, d, cls, grosime) { return s('path', { d: d, 'class': cls, 'stroke-width': grosime }, g); }
    function cubica(p, t) {
      var u = 1 - t;
      return [0, 1].map(function (i) { return u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]; });
    }
    function curba(p) { return 'M' + p[0] + 'C' + p[1] + ' ' + p[2] + ' ' + p[3]; }
    function arc(x, y1, y2, iesire) { return curba([[x, y1], [x - iesire, y1], [x - iesire, y2], [x, y2]]); }

    /* Legaturile din stanga cladirii. Doar date confirmate: azi, etajele pe care le duce omul; cu sisteme, etajele masurate. */
    function legaturi(svg, G, T) {
      var g = s('g', { 'class': 'dgc-leg' }, svg), x0 = G.x, n, e, y;
      if (!areDate()) {
        for (n = 0; n < 8; n++) { drum(g, arc(x0, yEtaj(G, n), yEtaj(G, n + 1), G.gut * 0.6), 'dgc-posibil', 1.3); }
        drum(g, curba([[x0, yEtaj(G, 8)], [x0 - G.gut * 0.6, yEtaj(G, 8)], [x0 - G.gut * 0.6, T.y], [T.x, T.y]]), 'dgc-posibil', 1.3);
        return;
      }
      if (vedere === 'azi') {
        var max = 0;
        for (n = 0; n < 8; n++) { max = Math.max(max, mijloc(etaj(S, n).ore)); }
        for (n = 0; n <= 7; n++) {
          e = etaj(S, n);
          if ((e.stare !== 'masurat' && e.stare !== 'identificat') || (e.implicare !== 'tu' && e.implicare !== 'impartit')) { continue; }
          y = yEtaj(G, n);
          var gr = (compact ? 1.5 : G.gut < 40 ? 3 : 4.5) + (compact ? 2.5 : G.gut < 40 ? 4 : 8) * (max ? mijloc(e.ore) / max : 0);
          var c = G.gut * (0.55 + 0.75 * (8 - n) / 8), p = [[x0, y], [x0 - c, y], [x0 - c, T.y], [T.x, T.y]];
          drum(g, curba(p), 'dgc-spre-tu' + (e.prioritar ? ' coral' : ''), gr);
          if (e.implicare === 'impartit') { drum(g, curba(p), 'dgc-dunga', gr * 0.26); }
          if (e.blocaje && e.blocaje.length) {
            var q = cubica(p, 0.2), r = gr / 2 + (compact ? 2 : 4);
            cerc(g, q[0], q[1], r, 'dgc-rupt');
            linie(g, [[q[0] - r, q[1] - r * 0.25], [q[0] + r, q[1] - r * 0.85]], 'dgc-rupt-bara');
            linie(g, [[q[0] - r, q[1] + r * 0.85], [q[0] + r, q[1] + r * 0.25]], 'dgc-rupt-bara');
          }
        }
        if (g.childNodes.length) { cerc(g, T.x, T.y, compact ? 2.5 : 6, 'dgc-nod-tu'); }
        return;
      }
      var parte = [];
      for (n = 7; n >= 0; n--) { if (etaj(S, n).stare === 'masurat') { parte.push(n); } }
      parte.forEach(function (nv, i) {
        var y1 = yEtaj(G, nv);
        if (i + 1 < parte.length) { drum(g, arc(x0, y1, yEtaj(G, parte[i + 1]), G.gut * 0.72), 'dgc-intre', compact ? 1.4 : 2.6); }
        if (i + 2 < parte.length) { drum(g, arc(x0, y1, yEtaj(G, parte[i + 2]), G.gut * 1.15), 'dgc-intre subtire', compact ? 0.8 : 1.2); }
        cerc(g, x0, y1, compact ? 2 : 4.5, 'dgc-nod');
      });
      if (parte.length) {
        var ys = yEtaj(G, parte[0]), pa = [[x0, ys], [x0 - G.gut * 0.8, ys], [x0 - G.gut * 0.8, T.y], [T.x, T.y]];
        drum(g, curba(pa), 'dgc-spre-aprobare', compact ? 0.8 : 1.3);
        var m = cubica(pa, 0.6), rd = compact ? 3 : 8;
        poli(g, [[m[0], m[1] - rd], [m[0] + rd, m[1]], [m[0], m[1] + rd], [m[0] - rd, m[1]]], 'dgc-aprobare');
      }
      for (n = 0; n <= 7; n++) {
        if (!etaj(S, n).prioritar) { continue; }
        y = yEtaj(G, n);
        drum(g, curba([[T.x, T.y], [x0 - G.gut * 0.95, T.y], [x0 - G.gut * 0.95, y], [x0, y]]), 'dgc-drum', compact ? 1.8 : 3.5);
      }
    }

    function centru(svg, G) {
      var x0 = G.x, dx = G.dx, dy = G.dy;
      var pw = G.w * (compact ? 0.62 : 0.84), ph = G.turn, px = x0 + G.w * (compact ? 0.19 : 0.08), pb = G.sus - dy * 0.45, pd = dx * 0.6, pdy = dy * 0.6, sus = pb - ph;
      poli(svg, [[x0 - 2, G.sus], [x0 + G.w, G.sus], [x0 + G.w + dx, G.sus - dy], [x0 - 2 + dx, G.sus - dy]], 'dgc-acoperis');
      var g = s('g', { 'class': 'dgc-centru' }, svg);
      poli(g, [[px + pw, sus], [px + pw + pd, sus - pdy], [px + pw + pd, pb - pdy], [px + pw, pb]], 'dgc-turn-lat');
      dreptunghi(g, px, sus, pw, ph, 'dgc-turn');
      var i;
      if (!compact) {
        for (i = 1; i < 5; i++) { linie(g, [[px + pw * i / 5, sus], [px + pw * i / 5, pb]], 'dgc-montant'); }
        var bw = pw * 0.34, bh = ph * 0.38, bx = px + pw * 0.07, by = sus + ph * 0.46;
        dreptunghi(g, bx, by, bw, bh, 'dgc-ecran-mare', 2);
        linie(g, [[bx + 4, by + bh * 0.75], [bx + bw * 0.3, by + bh * 0.45], [bx + bw * 0.55, by + bh * 0.6], [bx + bw - 4, by + bh * 0.2]], 'dgc-grafic');
        incapere(g, 'comanda', px + pw * 0.6, pb - 2, Math.min(pw * 0.34 / 30, ph / 40), 'dgc-mobila-tu');
      }
      poli(g, [[px - 4, sus], [px + pw + 2, sus], [px + pw + pd + 5, sus - pdy - 2], [px - 1 + pd, sus - pdy - 2]], 'dgc-turn-capac');
      dreptunghi(g, px - 4, sus, pw + 6, compact ? 2 : 4, 'dgc-turn-capac');
      var lw = compact ? 24 : G.gut < 40 ? 44 : 64, lh = compact ? 13 : G.gut < 40 ? 24 : 30, cx = px + pw / 2, ly = compact ? sus + (ph - lh) / 2 + 1 : sus + 9;
      dreptunghi(g, cx - lw / 2, ly, lw, lh, 'dgc-firma', compact ? 3 : 6);
      var t = s('text', { x: cx, y: ly + lh * 0.74, 'class': 'dgc-tu' }, g);
      t.textContent = 'Tu';
      if (!compact) {
        linie(g, [[px + pw * 0.86, sus - pdy], [px + pw * 0.86, sus - pdy - 18]], 'dgc-antena');
        cerc(g, px + pw * 0.86, sus - pdy - 20, 3.5, 'dgc-far');
        var ok = s('g', { 'class': 'dgc-ok' }, g), ox = px + pw - 4, oy = sus + 6;
        poli(ok, [[ox, oy - 15], [ox + 15, oy], [ox, oy + 15], [ox - 15, oy]], 'dgc-control-fond');
        linie(ok, [[ox - 6, oy], [ox - 2, oy + 4], [ox + 6, oy - 5]], 'dgc-control-bif');
      }
      return { x: px, y: sus + ph * 0.62 };
    }

    function cladireSvg(G) {
      var H = G.sus + 9 * G.p + G.jos;
      var svg = s('svg', { width: G.total, height: H, viewBox: '0 0 ' + G.total + ' ' + H, 'class': 'dgc-svg', focusable: 'false' });
      svg.setAttribute('aria-hidden', 'true');
      var x0 = G.x, x1 = G.x + G.w, yjos = G.sus + 9 * G.p, n;
      linie(svg, [[0, yjos], [G.total, yjos]], 'dgc-teren');
      poli(svg, [[x0 - 6, yjos], [x1 + 4, yjos], [x1 + 4, yjos + G.jos - 2], [x0 - 6, yjos + G.jos - 2]], 'dgc-fundatie');
      for (n = 0; n <= 8; n++) { etajSvg(svg, etaj(S, n), n, G); }
      var T = centru(svg, G);

      /* liftul, in interiorul cladirii */
      var lx = x0 + 1, lw = G.miez - 2, mij = lx + lw / 2, sus = G.sus + 2;
      dreptunghi(svg, lx, sus, lw, yjos - sus - G.placa, 'dgc-lift');
      linie(svg, [[mij, sus], [mij, yjos - G.placa]], 'dgc-cablu');
      for (n = 0; n <= 8; n++) {
        var e = etaj(S, n);
        dreptunghi(svg, lx, G.sus + (8 - n) * G.p + G.p - G.placa, lw, G.placa, 'dgc-prag');
        if (e.stare === 'masurat' || e.stare === 'identificat') { marcaj(svg, mij, yEtaj(G, n), e.implicare === 'impartit_necunoscut' ? 'neconfirmat' : e.implicare || 'neconfirmat', compact ? 2.5 : G.gut < 40 ? 4 : 5.5); }
      }
      var cab = s('g', { 'class': 'dgc-cabina' }, svg);
      dreptunghi(cab, lx, 0, lw, compact ? 10 : 18, 'dgc-cab', 2);
      cab.style.transform = 'translateY(' + sus + 'px)';
      cab.style.display = 'none';
      legaturi(svg, G, T);
      return svg;
    }

    /* ---------- randare ---------- */
    /* varianta compacta arata etajul care tocmai s-a schimbat (sau prima zona) */
    function etajNou(vechi, nou) {
      var n, prio = null, activ = null, schimbat = null;
      for (n = 0; n <= 8; n++) {
        var e = etaj(nou, n), v = etaj(vechi, n), viu = e.stare === 'masurat' || e.stare === 'identificat';
        if (e.prioritar) { prio = n; }
        if (viu && activ == null) { activ = n; }
        if (vechi && viu && (e.stare !== v.stare || (e.activitati || []).join() !== (v.activitati || []).join() || JSON.stringify(e.ore) !== JSON.stringify(v.ore))) { schimbat = n; }
      }
      return schimbat != null ? schimbat : prio != null ? prio : activ;
    }

    function geometrie(total) {
      var G = compact ? { p: 22, placa: 3, dx: 13, dy: 6, sus: 40, turn: 30, jos: 8, gut: 22, miez: 8, m: 0.5 }
        : total < 230 ? { p: 68, placa: 6, dx: 15, dy: 9, sus: 112, turn: 76, jos: 16, gut: 30, miez: 13, m: 0.95 }
        : { p: 64, placa: 6, dx: 34, dy: 16, sus: 148, turn: 100, jos: 16, gut: 74, miez: 20, m: 1.3 };
      G.total = total; G.x = G.gut; G.w = total - G.gut - G.dx - 2;
      return G;
    }

    function capul() {
      cap.textContent = '';
      if (compact) { return; }
      var titlu = h('div', 'dgc-titlu');
      titlu.appendChild(h('h3', null, vedere === 'sisteme' ? 'Cum ar putea arăta' : areDate() ? 'Firma ta astăzi' : 'Clădirea firmei tale'));
      if (!areDate()) { titlu.appendChild(h('p', 'dgc-mesaj', MESAJ)); }
      else if (vedere === 'sisteme') { titlu.appendChild(h('p', 'dgc-mesaj', 'Variantă posibilă, încă neimplementată. Etajele măsurate lucrează între ele, iar la tine ajung aprobările.')); }
      else { titlu.appendChild(h('p', 'dgc-mesaj', (S.ore && S.ore.antreprenor === 0 ? '' : 'Liniile arată ce trece prin tine. ') + 'Cu cât linia e mai groasă, cu atât sunt mai multe ore pe etaj.')); }
      cap.appendChild(titlu);
      if (opt.controale === false || !areDate()) { return; }
      var bara = h('div', 'dgc-bara'), grup = h('div', 'dgc-comutator');
      grup.setAttribute('role', 'group'); grup.setAttribute('aria-label', 'Vederea clădirii');
      [['azi', 'Astăzi'], ['sisteme', 'Cu sisteme']].forEach(function (v) {
        var b = h('button', null, v[1]); b.type = 'button'; b.setAttribute('aria-pressed', String(vedere === v[0])); b.setAttribute('data-f', 'v-' + v[0]);
        b.addEventListener('click', function () { api.vedere(v[0]); });
        grup.appendChild(b);
      });
      bara.appendChild(grup);
      if (S.simulare && S.simulare.pasi && S.simulare.pasi.length) {
        var bs = h('button', 'dgc-btn', 'Vezi o comandă'); bs.type = 'button'; bs.setAttribute('data-f', 'sim');
        bs.addEventListener('click', function () { api.simuleaza(); });
        bara.appendChild(bs);
      }
      cap.appendChild(bara);
    }

    function lista(total) {
      var col = h('ol', 'dgc-etaje'), n;
      col.setAttribute('aria-label', 'Etajele clădirii, de sus în jos');
      for (n = 8; n >= 0; n--) {
        (function (n) {
          var e = etaj(S, n), li = h('li'), b = h('button', 'dgc-rand st-' + (e.stare || 'gol') + (e.prioritar ? ' prioritar' : ''));
          b.type = 'button'; b.setAttribute('data-nivel', n); b.setAttribute('data-f', 'e' + n);
          b.setAttribute('aria-expanded', String(ales === n)); b.setAttribute('aria-controls', panou.id);
          var nr = h('span', 'dgc-nr', n === 0 ? 'P' : String(n)); nr.setAttribute('aria-hidden', 'true'); b.appendChild(nr);
          var tx = h('span', 'dgc-text'); b.appendChild(tx);
          tx.appendChild(h('span', 'dgc-nume', numeEtaj(S, n)));
          tx.appendChild(h('span', 'dgc-stare', textStare(e)));
          var et = etichete(e);
          if (et.length) {
            var z = h('span', 'dgc-semne');
            et.forEach(function (t) { z.appendChild(h('span', 'dgc-semn' + (t === 'Prima zonă' ? ' coral' : ''), t)); });
            tx.appendChild(z);
          }
          b.setAttribute('aria-label', eticheta(n) + ', ' + numeEtaj(S, n) + ': ' + [stareIntreaga(e)].concat(et).join(', '));
          b.addEventListener('click', function () { alege(n); });
          li.appendChild(b); col.appendChild(li);
        })(n);
      }
      return col;
    }

    function comenziCompacte() {
      var e = etaj(S, curent), z = h('div', 'dgc-mini');
      z.appendChild(h('span', 'dgc-mini-nivel', eticheta(curent)));
      z.appendChild(h('span', 'dgc-nume', numeEtaj(S, curent)));
      z.appendChild(h('span', 'dgc-stare', textStare(e)));
      if (e.prioritar) { z.appendChild(h('span', 'dgc-semn coral', 'Prima zonă')); }
      var r = h('div', 'dgc-mini-butoane');
      [[1, 'Etajul de deasupra', 'M5 14l7-7 7 7'], [-1, 'Etajul de dedesubt', 'M5 10l7 7 7-7']].forEach(function (d) {
        var b = h('button', 'dgc-btn dgc-sageata'); b.type = 'button'; b.setAttribute('aria-label', d[1]); b.setAttribute('data-f', 'd' + d[0]);
        var ic = s('svg', { width: 20, height: 20, viewBox: '0 0 24 24', 'aria-hidden': 'true' }, b); s('path', { d: d[2], 'class': 'dgc-ic' }, ic);
        b.addEventListener('click', function () { curent = Math.max(0, Math.min(8, curent + d[0])); if (ales != null) { ales = curent; } randeaza(); });
        r.appendChild(b);
      });
      var det = h('button', 'dgc-btn dgc-det', ales != null ? 'Închide' : 'Detalii'); det.type = 'button'; det.setAttribute('data-f', 'det');
      det.setAttribute('aria-expanded', String(ales != null)); det.setAttribute('aria-controls', panou.id);
      det.addEventListener('click', function () { alege(curent); });
      r.appendChild(det); z.appendChild(r);
      return z;
    }

    function sectiune(parinte, titlu, elemente, lipsa) {
      var z = h('div', 'dgc-sec'); z.appendChild(h('h5', null, titlu));
      if (elemente.length) { var u = h('ul'); elemente.forEach(function (t) { u.appendChild(h('li', null, t)); }); z.appendChild(u); }
      else { z.appendChild(h('p', 'dgc-lipsa', lipsa)); }
      parinte.appendChild(z);
    }
    function unice(v) { return v.filter(function (x, i) { return x && v.indexOf(x) === i; }); }

    function panoul() {
      panou.textContent = '';
      var lat = !compact && latime >= 900;
      panou.hidden = ales == null && !lat;
      if (ales == null) {
        panou.removeAttribute('aria-label');
        if (lat) { panou.appendChild(h('p', 'dgc-indemn', 'Alege un etaj ca să vezi ce se întâmplă în el.')); }
        return;
      }
      var e = etaj(S, ales), stare = e.stare || 'gol', act = activitatiEtaj(S, e);
      panou.setAttribute('aria-label', 'Detalii: ' + numeEtaj(S, ales));
      var sus = h('div', 'dgc-panou-cap'), t = h('div');
      t.appendChild(h('span', 'dgc-mini-nivel', eticheta(ales)));
      t.appendChild(h('h4', null, numeEtaj(S, ales)));
      t.appendChild(h('span', 'dgc-stare', stareIntreaga(e)));
      var x = h('button', 'dgc-btn', 'Închide'); x.type = 'button'; x.setAttribute('data-f', 'x');
      x.addEventListener('click', function () { var n = ales; ales = null; randeaza(); focus(compact ? 'det' : 'e' + n); });
      sus.appendChild(t); sus.appendChild(x); panou.appendChild(sus);
      if (e.prioritar) { panou.appendChild(h('p', 'dgc-prima', 'Prima zonă recomandată pentru implementare.')); }

      var NESPUS = 'Nu ne-ai spus despre el, așa că nu presupunem nimic. Asta nu înseamnă că firma ta nu are nevoie de el.';
      var gol = { gol: 'Aici apare doar ce confirmi în diagnostic.', neanalizat: NESPUS, in_afara_analizei: NESPUS }[stare];
      var aici = usiPe(e);
      if (doarUsi(e)) { gol = undefined; }
      if (gol) { panou.appendChild(h('p', 'dgc-lipsa', gol)); }
      if (aici.length) { sectiune(panou, DG.client.T.usi, aici.map(function (u) { return u.nume + ': ' + DG.client.STARE[u.stare]; }), ''); }
      if (act.length) {
        var z = h('div', 'dgc-sec'); z.appendChild(h('h5', null, 'Activități'));
        var u = h('ul', 'dgc-act');
        act.forEach(function (a) {
          var li = h('li'); li.appendChild(h('span', 'dgc-act-nume', a.nume || a.id));
          li.appendChild(h('span', 'dgc-stare', (ore('activitati', a.id, a.ore) || 'ore: lipsă') + ' · ' + (a.cine === 'amandoi' && a.pondere_eu === null ? IMPL.impartit_necunoscut : CINE[a.cine] ? 'face: ' + CINE[a.cine] : 'cine: neconfirmat')));
          u.appendChild(li);
        });
        z.appendChild(u); panou.appendChild(z);
      }
      var bl = (e.blocaje || []).map(function (b) { return textBlocaj(S, b); });
      if (bl.length || (!gol && !doarUsi(e))) { sectiune(panou, 'Blocaje', bl, 'Nu ai bifat niciun blocaj aici.'); }
      if (vedere !== 'sisteme' || !act.length) { return; }
      var preia = [], om = [];
      act.forEach(function (a) { preia = preia.concat(a.preia || []); om = om.concat(a.ramane_om || []); });
      sectiune(panou, 'Manager de departament (posibil)', ['Coordonează activitățile de pe etaj și îți raportează.'], '');
      sectiune(panou, 'Ce ar putea prelua agenții', unice(preia), 'Nu avem încă o propunere pentru activitățile de aici.');
      sectiune(panou, 'Ce rămâne la om', unice(om), 'Nu este stabilit încă.');
      var control = e.prioritar && S.prima && S.prima.control ? S.prima.control : [];
      sectiune(panou, 'Aprobarea ta', control, 'Punctul de aprobare se stabilește înainte de implementare.');
    }

    function legendaDesen() {
      legenda.textContent = '';
      if (compact || !areDate()) { return; }
      var v = [['om-tu', 'faci tu'], ['om-impartit', 'tu și echipa'], ['om-echipa', 'echipa'], ['om-neconfirmat', 'neconfirmat']];
      v.forEach(function (x) {
        var i = h('span'), ic = s('svg', { width: 14, height: 14, viewBox: '0 0 14 14', 'aria-hidden': 'true' }, i);
        marcaj(ic, 7, 7, x[0].slice(3), 5); i.appendChild(document.createTextNode(x[1])); legenda.appendChild(i);
      });
      if (vedere === 'sisteme') {
        [['manager', 'manager: coordonează etajul'], ['agent', 'agent: asistent AI care ar putea face o parte'], ['aprobare', 'aprobare: verifici tu']].forEach(function (x) {
          var i = h('span'), ic = s('svg', { width: 14, height: 14, viewBox: '0 0 14 14', 'aria-hidden': 'true' }, i);
          if (x[0] === 'manager') { dreptunghi(ic, 3, 3, 8, 8, 'dgc-manager', 1); }
          else if (x[0] === 'agent') { cerc(ic, 7, 7, 3.5, 'dgc-agent'); }
          else { poli(ic, [[7, 1], [13, 7], [7, 13], [1, 7]], 'dgc-aprobare'); }
          i.appendChild(document.createTextNode(x[1])); legenda.appendChild(i);
        });
      }
    }

    function focus(cheie) { var t = radacina.querySelector('[data-f="' + cheie + '"]'); if (t) { t.focus({ preventScroll: true }); } }

    function randeaza() {
      var activ = document.activeElement, cheie = activ && radacina.contains(activ) ? activ.getAttribute('data-f') : null;
      latime = el.clientWidth || 360;
      radacina.classList.toggle('dgc-lat', !compact && latime >= 900);
      radacina.setAttribute('data-vedere', vedere);
      capul();
      stanga.textContent = '';
      var total = compact ? Math.min(156, Math.round(latime * 0.46)) : latime >= 900 ? Math.min(500, Math.round((latime - 340) * 0.64)) : latime >= 600 ? Math.round(latime * 0.57) : Math.round(latime * (S && S.usi && S.usi.length ? 0.36 : 0.44)); /* cu usi, textul are nevoie de loc */
      var G = geometrie(total);
      stanga.appendChild(cladireSvg(G));
      if (compact) { stanga.appendChild(comenziCompacte()); }
      else {
        var col = lista(total);
        var antet = h('li', 'dgc-antet'); antet.setAttribute('aria-hidden', 'true');
        antet.appendChild(h('strong', null, 'Tu'));
        antet.appendChild(h('span', 'dgc-stare', 'Centrul de comandă: dai direcția și aprobi.'));
        antet.style.height = G.sus + 'px';
        col.insertBefore(antet, col.firstChild);
        col.style.setProperty('--rand', G.p + 'px');
        stanga.appendChild(col);
        /* starea usilor lungeste textul: randurile si etajele din desen cresc impreuna, cat cere cel mai inalt rand */
        if (S && S.usi && S.usi.length) {
          var cere = 0;
          Array.prototype.forEach.call(col.querySelectorAll('.dgc-rand'), function (r) { cere = Math.max(cere, r.querySelector('.dgc-text').offsetHeight + 6); });
          if (cere + 2 > G.p) {
            G.p = cere + 2;
            stanga.replaceChild(cladireSvg(G), stanga.firstChild);
            col.style.setProperty('--rand', G.p + 'px');
          }
        }
      }
      panoul(); legendaDesen();
      if (usi && !compact) { legenda.appendChild(listaUsi()); }
      if (cheie) { focus(cheie); }
      if (pasSim >= 0) { aratapas(); }
      if (tranzitie) { tranzitie = false; radacina.querySelector('.dgc-leg').classList.add('intra'); }
    }

    function alege(n) {
      oprireSim();
      ales = ales === n ? null : n;
      curent = n;
      randeaza();
      if (ales != null) {
        focus(compact ? 'det' : 'e' + n);
        if (!compact && latime < 900) { panou.scrollIntoView({ block: 'nearest', behavior: miscareRedusa() ? 'auto' : 'smooth' }); }
      }
      if (opt.onEtaj) { opt.onEtaj(n); }
    }

    /* ---------- simularea ---------- */
    function curataSim() {
      Array.prototype.forEach.call(radacina.querySelectorAll('.in-sim,.in-sim-punctat,.trecut,.control,.aprobat'), function (e) {
        e.classList.remove('in-sim', 'in-sim-punctat', 'trecut', 'control', 'aprobat');
      });
    }
    function oprireSim() {
      ceasuri.forEach(clearTimeout); ceasuri = []; pasSim = -1; gata = false; sim.textContent = ''; sim.className = 'dgc-sim';
      curataSim();
      var c = radacina.querySelector('.dgc-cabina'); if (c) { c.style.display = 'none'; }
    }
    /* primul si ultimul pas sunt ale omului: comanda si aprobarea se intampla la centrul "Tu" */
    function laTu(i) { return S.simulare.pasi[i].etaj === 8 && (i === 0 || i === S.simulare.pasi.length - 1); }
    function marcheaza(n, clase) {
      Array.prototype.forEach.call(radacina.querySelectorAll('[data-nivel="' + n + '"]'), function (e) { e.classList.add.apply(e.classList, clase); });
    }
    function aratapas() {
      var pasi = S.simulare.pasi, p = pasi[pasSim], G = geometrie(+radacina.querySelector('.dgc-svg').getAttribute('width')), tu = radacina.querySelector('.dgc-centru');
      curataSim();
      pasi.forEach(function (q, i) {
        if (i > pasSim || laTu(i)) { return; }
        /* etajele neanalizate raman doar punctate, fara umplere */
        var cl = [q.analizat === false ? 'in-sim-punctat' : i === pasSim && !gata ? 'in-sim' : 'trecut'];
        if (q.etaj === 0) { cl.push('control'); }
        marcheaza(q.etaj, cl);
      });
      if (laTu(pasSim)) { tu.classList.add(gata ? 'aprobat' : 'in-sim'); }
      var c = radacina.querySelector('.dgc-cabina');
      c.style.display = '';
      c.style.transform = 'translateY(' + (laTu(pasSim) ? G.sus + 2 : yEtaj(G, p.etaj) - 9) + 'px)';
      Array.prototype.forEach.call(sim.querySelectorAll('li'), function (li, i) {
        li.className = i < pasSim || gata ? 'facut' : i === pasSim ? 'acum' : 'urmeaza';
        if (gata && i === pasi.length - 1) { li.className = 'facut final'; }
        if (i === pasSim && !gata) { li.setAttribute('aria-current', 'step'); } else { li.removeAttribute('aria-current'); }
      });
      var r = sim.querySelector('button'); if (r) { r.hidden = !gata; }
    }
    function simuleaza() {
      oprireSim();
      var sm = S && S.simulare;
      sim.className = 'dgc-sim plin';
      if (!sm || !sm.pasi || !sm.pasi.length) { sim.appendChild(h('p', 'dgc-lipsa', 'Nu avem încă o comandă de simulat.')); return; }
      var redus = miscareRedusa();
      if (redus) { sim.classList.add('static'); }
      sim.appendChild(h('span', 'dgc-insigna', 'Simulare'));
      sim.appendChild(h('strong', null, 'Comanda ta: „' + sm.comanda + '”'));
      var ol = h('ol');
      sm.pasi.forEach(function (p, i) {
        var li = h('li'), capat = p.etaj === 8 && (i === 0 || i === sm.pasi.length - 1), nume = capat ? 'Tu' : numeEtaj(S, p.etaj);
        var text = String(p.text), pref = numeEtaj(S, p.etaj) + ': ';
        if (text.indexOf(pref) === 0) { text = text.slice(pref.length); }
        li.appendChild(h('b', null, nume + (p.analizat === false ? ' (nu ne-ai spus despre el)' : '') + '. '));
        li.appendChild(h('span', null, text.charAt(0).toUpperCase() + text.slice(1)));
        ol.appendChild(li);
      });
      sim.appendChild(ol);
      var r = h('button', 'dgc-btn', 'Reia simularea'); r.type = 'button'; r.setAttribute('data-f', 'reia'); r.hidden = true;
      r.addEventListener('click', function () { simuleaza(); });
      sim.appendChild(r);
      function pas(i) { pasSim = i; gata = i === sm.pasi.length - 1; aratapas(); }
      if (redus) { pas(sm.pasi.length - 1); return; }
      pas(0);
      sm.pasi.forEach(function (p, i) { if (i) { ceasuri.push(setTimeout(function () { pas(i); }, i * 1300)); } });
      if (!compact && latime < 900) { sim.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    }

    /* ---------- usile clientului (pasul «poveste») ---------- */
    function usiEtaj(g, n, xr, y0, yb) {
      var aici = usi.filter(function (u) { return u.etaj === n; });
      if (!aici.length) { return false; }
      var loc = (G0.x + G0.w - xr - 4) / Math.max(5, aici.length);
      var w = Math.min(compact ? 11 : 20, loc * 0.78), hh = (yb - y0) * 0.8;
      aici.forEach(function (u, i) {
        var x = xr + 3 + i * loc, y = yb - hh - 1, acum = usi.indexOf(u) === usaAcum;
        var d = s('g', { 'class': 'dgc-usa u-' + (u.stare || 'gol') + (acum ? ' acum' : ''), 'data-scena': u.id }, g);
        dreptunghi(d, x, y, w, hh, 'dgc-toc');
        if (u.stare === 'merge') { poli(d, [[x, y], [x + w * 0.28, y + hh * 0.12], [x + w * 0.28, y + hh * 0.92], [x, y + hh]], 'dgc-canat'); }
        else if (u.stare === 'scapa') { dreptunghi(d, x, y, w * 0.68, hh, 'dgc-canat'); }
        else if (u.stare !== 'nevazut') { dreptunghi(d, x, y, w, hh, 'dgc-canat'); cerc(d, x + w * 0.76, y + hh * 0.55, compact ? 0.8 : 1.4, 'dgc-maner'); }
        if (acum) { silueta(d, x + w * (u.stare === 'merge' ? 0.62 : 0.34), yb - 1, hh * 0.82); }
      });
      return true;
    }
    function silueta(g, cx, baza, inalt) {
      var r = inalt * 0.17, l = inalt * 0.3, o = s('g', { 'class': 'dgc-client' }, g);
      cerc(o, cx, baza - inalt + r, r, 'dgc-client-cap');
      s('path', { d: 'M' + (cx - l) + ' ' + baza + 'v' + (-inalt * 0.38) + 'a' + l + ' ' + l + ' 0 0 1 ' + (2 * l) + ' 0v' + (inalt * 0.38) + 'z', 'class': 'dgc-client-corp' }, o);
    }
    function listaUsi() {
      var z = h('div', 'dgc-usi'), ol = h('ol'), CL = DG.client;
      z.appendChild(h('h5', null, CL.T.usi));
      usi.forEach(function (u, i) {
        var li = h('li', 'u-' + (u.stare || 'gol'), u.nume + ': ' + (u.stare ? CL.STARE[u.stare] : CL.T.fara));
        if (i === usaAcum) { li.setAttribute('aria-current', 'step'); }
        ol.appendChild(li);
      });
      z.appendChild(ol);
      return z;
    }

    var obs = null;
    if (window.ResizeObserver) {
      obs = new ResizeObserver(function () { if (el.clientWidth && Math.abs(el.clientWidth - latime) > 2) { randeaza(); } });
      obs.observe(el);
    }
    var api = {
      actualizeaza: function (nou) {
        oprireSim();
        if (compact && ales == null) { var n = etajNou(S, nou); if (n != null) { curent = n; } }
        S = nou; randeaza();
      },
      vedere: function (v) {
        v = v === 'sisteme' ? 'sisteme' : 'azi';
        oprireSim(); tranzitie = v !== vedere; vedere = v; randeaza();
      },
      simuleaza: simuleaza,
      usi: function (l, k) {
        if (!l && !usi) { return; }
        usi = l; usaAcum = k; randeaza();
      },
      distruge: function () { oprireSim(); if (obs) { obs.disconnect(); } el.textContent = ''; }
    };
    if (compact) { var n0 = etajNou(null, S); if (n0 != null) { curent = n0; } }
    randeaza();
    return api;
  }

  DG.cladire = { deseneaza: deseneaza };
})();
