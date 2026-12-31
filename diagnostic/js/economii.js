/* economii.js - economia efectiva (plati care pot disparea) si timpul net pe componente (docs/17_calcule_v5.md).
 * Module pure, fara DOM si fara rotunjiri (rotunjirea e in sumar.afiseaza).
 * Salariul fix nu e intrare: timpul eliberat nu e economie. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';

  var PLATI = ['externalizari', 'ore_suplimentare', 'erori', 'alte'];
  var MAX_LEI = 10000000;

  function nr(x, max) { return typeof x === 'number' && isFinite(x) && x >= 0 && x <= max ? x : null; }

  // date: { <plata>_lei, <plata>_pct, cost_lunar, implementare }; null daca omul n-a completat nimic
  function calculeaza(date) {
    var d = date && typeof date === 'object' ? date : {};
    var randuri = [], incomplete = [], brut = null;
    PLATI.forEach(function (id) {
      var lei = nr(d[id + '_lei'], MAX_LEI), pct = nr(d[id + '_pct'], 100);
      if (lei === null && pct === null) { return; }
      if (lei === null || pct === null) { incomplete.push(id); return; }
      var v = lei * pct / 100;
      randuri.push({ id: id, lei: lei, pct: pct, economie: v });
      brut = (brut || 0) + v;
    });
    var cost = nr(d.cost_lunar, MAX_LEI), impl = nr(d.implementare, MAX_LEI);
    if (!randuri.length && !incomplete.length && cost === null && impl === null) { return null; }
    var neta = brut === null || cost === null ? null : brut - cost;
    var luni = null, motiv = null;
    if (impl === null) { motiv = 'fara_cost_implementare'; }
    else if (neta === null) { motiv = 'fara_economie_neta'; }
    else if (impl === 0) { luni = 0; }
    else if (neta <= 0) { motiv = 'nu_se_recupereaza'; }
    else { luni = impl / neta; }
    return { randuri: randuri, incomplete: incomplete, brut: brut, cost_lunar: cost, neta: neta, implementare: impl, luni_recuperare: luni, motiv: motiv };
  }

  // acts: activitati din sumar (ore pe saptamana si detaliu din calcNet); sl = saptamani pe luna.
  // total = neautomatizabil + verificare + corectare + aprobare + intretinere + net
  function componente(acts, sl) {
    var cu = (acts || []).filter(function (x) { return x.detaliu; });
    if (!cu.length) { return null; }
    var s = function (f) { return cu.reduce(function (t, x) { return t + f(x); }, 0) * sl; };
    var total = s(function (x) { return x.ore.mid; }), brut = s(function (x) { return x.detaliu.brut.mid; });
    // corectarea si aprobarea nu au sursa separata: stau in rezerva de verificare, nu inventam o impartire
    var inclus = { ore: null, inclus_in: 'verificare', clasa: 'estimare_interna' };
    return {
      total: total,
      net: s(function (x) { return x.detaliu.net.mid; }),
      componente: {
        neautomatizabil: { ore: total - brut, clasa: 'estimare_interna', nota: 'ce nu preia sistemul, inclusiv efectul automatizării de azi și al datelor' },
        verificare: { ore: s(function (x) { return x.detaliu.verificare.mid; }), clasa: 'estimare_interna' },
        corectare: inclus,
        aprobare: { ore: null, inclus_in: 'verificare', clasa: 'estimare_interna' },
        intretinere: { ore: s(function (x) { return x.detaliu.intretinere.mid; }), clasa: 'estimare_interna' }
      }
    };
  }

  var economii = { PLATI: PLATI, calculeaza: calculeaza, componente: componente };
  root.DG = root.DG || {};
  root.DG.economii = economii;
  if (node) { module.exports = economii; }
})(typeof window !== 'undefined' ? window : globalThis);
