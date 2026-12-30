/* simulatoare.js - scenarii comerciale si de capacitate (docs/13, sectiunea 5).
 * Functii pure, fara DOM. Nimic precompletat: un camp gol inseamna scenariu incomplet.
 * Script clasic: window.DG.simulatoare si module.exports. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';

  var MAX_NR = 100000, MAX_LEI = 10000000;
  // camp -> maxim; min e mereu 0
  var TIPURI = {
    oferte: { nume: 'Cereri fără revenire', obligatorii: ['cereri', 'fara_pct', 'valoare', 'conversie_pct'], campuri: { cereri: MAX_NR, fara_pct: 100, valoare: MAX_LEI, conversie_pct: 100, marja_pct: 100, cost: MAX_LEI } },
    retentie: { nume: 'Clienți care pot reveni', obligatorii: ['clienti', 'revin_pct', 'valoare'], campuri: { clienti: MAX_NR, revin_pct: 100, valoare: MAX_LEI, marja_pct: 100, cost: MAX_LEI } },
    rezervari: { nume: 'Programări și rezervări ratate', obligatorii: ['ratate', 'recuperate_pct', 'valoare'], campuri: { ratate: MAX_NR, recuperate_pct: 100, valoare: MAX_LEI, marja_pct: 100, cost: MAX_LEI } },
    capacitate: { nume: 'Volum în plus cu orele eliberate', obligatorii: ['ore_unitate'], campuri: { ore_unitate: 1000, valoare: MAX_LEI, marja_pct: 100, cost: MAX_LEI } }
  };
  // pragurile cu care un scenariu intra la «impact comercial» (ipoteze de lucru, lei pe luna)
  var PRAGURI = { venit: { mare: 3000, mediu: 1000 }, profit: { mare: 1000, mediu: 300 } };

  function esteNr(x) { return typeof x === 'number' && isFinite(x); }
  function curata(tip, date) {
    var T = TIPURI[tip], out = {};
    if (!T || !date || typeof date !== 'object') { return out; }
    Object.keys(T.campuri).forEach(function (k) {
      var v = date[k];
      if (esteNr(v) && v >= 0 && v <= T.campuri[k]) { out[k] = v; }
    });
    return out;
  }

  // ore_eliberate: ore pe luna, folosit doar de «capacitate»
  function calculeaza(tip, date, ore_eliberate) {
    var T = TIPURI[tip];
    if (!T) { return null; }
    var d = curata(tip, date);
    var lipsa = T.obligatorii.filter(function (k) { return d[k] === undefined; });
    var out = { tip: tip, nume: T.nume, eticheta: 'scenariu', complet: false, lipsa: lipsa, intrari: d, nevalorificate: null, conversii: null, venit: null, profit: null };
    if (tip === 'capacitate' && !(esteNr(ore_eliberate) && ore_eliberate > 0)) { lipsa.push('ore_eliberate'); }
    if (tip === 'capacitate' && d.ore_unitate === 0) { lipsa.push('ore_unitate'); }
    if (lipsa.length) { return out; }
    out.complet = true;
    if (tip === 'oferte') { out.nevalorificate = d.cereri * d.fara_pct / 100; out.conversii = out.nevalorificate * d.conversie_pct / 100; }
    else if (tip === 'retentie') { out.nevalorificate = d.clienti; out.conversii = d.clienti * d.revin_pct / 100; }
    else if (tip === 'rezervari') { out.nevalorificate = d.ratate; out.conversii = d.ratate * d.recuperate_pct / 100; }
    else { out.conversii = Math.floor(ore_eliberate / d.ore_unitate + 1e-9); out.ore_eliberate = ore_eliberate; }
    if (d.valoare !== undefined) { out.venit = out.conversii * d.valoare; }
    // profitul apare doar cu marja si cost suplimentar completate
    if (out.venit !== null && d.marja_pct !== undefined && d.cost !== undefined) { out.profit = out.venit * d.marja_pct / 100 - d.cost; }
    return out;
  }

  function nr(n) { return String(Math.round(n * 10) / 10).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function de(n) { return n === Math.round(n) && n >= 20 && (n % 100 === 0 || n % 100 >= 20) ? ' de ' : ' '; }
  function lei(n) { var v = Math.round(n); return v === 1 ? '1 leu' : nr(v) + de(v) + 'lei'; }
  // cele trei cifre ale unui scenariu complet si formula lor pe un rand; acelasi text pe ecran, in raport si in email
  function detaliu(x) {
    if (!x || !x.complet) { return null; }
    var d = x.intrari, E = { oferte: ['Cereri fără revenire', 'Vânzări ipotetice în plus'], retentie: ['Clienți vechi de contactat', 'Reveniri ipotetice în plus'],
      rezervari: ['Programări ratate', 'Programări recuperate, ipotetic'], capacitate: ['Ore eliberate pe lună', 'Lucrări ipotetice în plus'] }[x.tip];
    var randuri = [[E[0], nr(x.tip === 'capacitate' ? x.ore_eliberate : x.nevalorificate)], [E[1], nr(x.conversii)]];
    if (x.venit !== null) { randuri.push(['Venitul scenariului', lei(x.venit) + ' pe lună']); }
    var st = x.tip === 'oferte' ? nr(d.cereri) + ' cereri × ' + nr(d.fara_pct) + '% fără revenire × ' + nr(d.conversie_pct) + '% cumpără'
      : (x.tip === 'retentie' ? nr(d.clienti) + ' clienți × ' + nr(d.revin_pct) + '% revin'
        : (x.tip === 'rezervari' ? nr(d.ratate) + ' ratate × ' + nr(d.recuperate_pct) + '% recuperate' : nr(x.ore_eliberate) + ' ore ÷ ' + nr(d.ore_unitate) + ' ore pe lucrare'));
    var formula = x.venit !== null ? st + (x.tip === 'capacitate' ? ' = ' + nr(x.conversii) + ', × ' : ' × ') + lei(d.valoare) + ' = ' + lei(x.venit) + ' pe lună'
      : st + ' = ' + nr(x.conversii) + ' pe lună';
    return { nume: x.nume, randuri: randuri, formula: formula, nota: 'Scenariu, nu promisiune.' };
  }

  // nivelul de impact comercial al unui scenariu complet; null daca nu are cifra in lei
  function nivel(s) {
    if (!s || !s.complet || s.venit === null) { return null; }
    var p = s.profit !== null ? PRAGURI.profit : PRAGURI.venit;
    var v = s.profit !== null ? s.profit : s.venit;
    return v >= p.mare ? 'mare' : (v >= p.mediu ? 'mediu' : 'mic');
  }

  // toate scenariile pentru care omul a completat ceva
  function toate(a, ore_eliberate) {
    var sim = a && a.sim && typeof a.sim === 'object' ? a.sim : {};
    return Object.keys(TIPURI).filter(function (t) { return Object.keys(curata(t, sim[t])).length; })
      .map(function (t) { return calculeaza(t, sim[t], ore_eliberate); });
  }

  var simulatoare = { TIPURI: TIPURI, PRAGURI: PRAGURI, curata: curata, calculeaza: calculeaza, detaliu: detaliu, nivel: nivel, toate: toate };
  root.DG = root.DG || {};
  root.DG.simulatoare = simulatoare;
  if (node) { module.exports = simulatoare; }
})(typeof window !== 'undefined' ? window : globalThis);
