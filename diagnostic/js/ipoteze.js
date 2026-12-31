/* ipoteze.js - registrul ipotezelor si scenariile de durata «dupa» (docs/17_calcule_v5.md).
 * Module pure, fara DOM. Script clasic: window.DG.ipoteze si module.exports. Se incarca dupa coeficienti.js. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var C = node ? require('./coeficienti.js') : root.DG.coef;

  var CS = node ? require('./costuri.js') : root.DG.costuri;

  var CLASE = { validat_implementare: 'validat prin implementare reală', sursa_publica: 'sursă publică', estimare_interna: 'estimare internă' };
  // id ipoteza -> id din date/dovezi_proiecte.json (clasificare MĂSURATĂ). Gol: nicio dovada nu masoara inca un procent de aici.
  var VALIDATE = {};
  var LIPSA_MOD = (node ? require('./simulatoare.js') : root.DG.simulatoare).LIPSA_MOD;
  var SCENARII = [['prudent', 'prudent', 'lo'], ['moderat', 'intermediar', 'mid'], ['optimist', 'optimist', 'hi']];

  function clasa(id, incredere) {
    if (Object.prototype.hasOwnProperty.call(VALIDATE, id)) { return 'validat_implementare'; }
    return incredere === 'A' || incredere === 'B' || incredere === 'C' ? 'sursa_publica' : 'estimare_interna';
  }
  function intrare(id, ce, valoare, incredere, sursa) {
    var k = clasa(id, incredere);
    return { id: id, ce: ce, valoare: valoare, clasa: k, eticheta: CLASE[k], incredere: incredere, sursa: sursa || null, dovada: VALIDATE[id] || null };
  }

  function registru() {
    var out = Object.keys(C.procese).map(function (id) {
      var p = C.procese[id].pct;
      return intrare('pct.' + id, 'Cât din timp poate prelua sistemul (%), ' + id, p.valoare, p.incredere, p.sursa);
    });
    var v = C.verificare_umana, i = C.implementare.intretinere_ore_luna;
    out.push(intrare('verificare_umana', 'Partea din orele preluate care rămâne la verificare, pe risc', v.rezerva, v.incredere, v.sursa));
    out.push(intrare('intretinere', 'Ore de întreținere pe lună, pe complexitate', { 1: i[1], 2: i[2], 3: i[3] }, i.incredere, i.sursa));
    Object.keys(CS.ROLURI).forEach(function (r) {
      out.push(intrare('tarif.' + r, 'Cost lunar al firmei, jos / mijloc / sus (lei), ' + r + '; ora = cost / ' + CS.ORE_LUNA + ', editabil', CS.ROLURI[r], 'B', CS.SURSA_REPER));
    });
    out.push(intrare('lipsa_mod', 'Grad actual de automatizare necunoscut', LIPSA_MOD, 'ipoteza', 'ipoteză de lucru'));
    return out;
  }

  // trei durate «dupa» pentru o activitate; null cand datele nu ajung (fara activitate cunoscuta sau fara durata actuala)
  function scenarii(activitate, minute_acum, mod) {
    if (!Object.prototype.hasOwnProperty.call(C.procese, activitate) || !(typeof minute_acum === 'number' && minute_acum > 0 && isFinite(minute_acum))) { return null; }
    var P = C.procese[activitate], rez = P.pct.include_verificare ? 0 : C.verificare_umana.rezerva[P.risc];
    var stiut = mod === 'manual' || mod === 'partial' || mod === 'auto';
    var k = clasa('pct.' + activitate, P.pct.incredere), out = {};
    SCENARII.forEach(function (s) {
      var pct = P.pct.valoare[s[1]], f = stiut ? C.mod[mod].valoare : LIPSA_MOD[s[2]];
      out[s[0]] = {
        minute_dupa: minute_acum * (1 - pct / 100 * f * (1 - rez)),
        clasa: k,
        ipoteze: [
          'Sistemul preia ' + pct + '% din timp (' + CLASE[k] + ').',
          stiut ? 'Gradul actual de automatizare păstrează ' + Math.round(f * 100) + '% din acest câștig.' : 'Nu știm cât e automatizat azi: păstrăm ' + Math.round(f * 100) + '% din câștig (estimare internă).',
          rez ? 'Verificarea de către om ia înapoi ' + Math.round(rez * 100) + '% din câștig (estimare internă).' : 'Procentul include deja verificarea de către om.'
        ]
      };
    });
    return out;
  }

  var ipoteze = { CLASE: CLASE, VALIDATE: VALIDATE, LIPSA_MOD: LIPSA_MOD, registru: registru, scenarii: scenarii };
  root.DG = root.DG || {};
  root.DG.ipoteze = ipoteze;
  if (node) { module.exports = ipoteze; }
})(typeof window !== 'undefined' ? window : globalThis);
