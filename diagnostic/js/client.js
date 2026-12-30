/* client.js - pasul «poveste» (Urmărim un client prin firma ta): scenele, starea usilor si ce se arata la final.
   Textele vin din scene.js (generat din date/scene_client.json). Din scene nu se calculeaza nicio ora sau suma.
   Script clasic: window.DG.client si module.exports. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var D = node ? require('./scene.js') : root.DG.scene;

  var IDS = ['gasire', 'raspuns', 'oferta', 'in_plus', 'recenzie', 'revenire', 'oameni', 'castig'];
  var NUME = { gasire: 'Te caută', raspuns: 'Îți scrie', oferta: 'Primește oferta', in_plus: 'E la tine', recenzie: 'Pleacă', revenire: 'Revine', oameni: 'Lipsește cineva', castig: 'Tragi linia' };
  var STARE = { merge: 'deschisă', scapa: 'întredeschisă', nevazut: 'neluminată' };
  var OPRIT = { timp: 'N-am avut timp', bani: 'N-am avut bani pentru asta', cum: 'Nu știam cum', nestiut: 'Nu mi-am dat seama până acum' };
  var T = {
    serie: 'Urmărim un client prin firma ta', oprit: 'Ce te-a oprit până acum?', usi: 'Ușile clientului', fara: 'fără răspuns',
    titlu: 'Aici îți poate pleca un client', toate: 'Clientul tău trece prin toate ușile.', raspuns: 'Ai răspuns: ',
    reparatie: 'Primul lucru mic de făcut: ', rest: 'Și la aceste uși merită să te uiți'
  };
  var SECTOARE = Object.keys(D);
  var VALORI = {}; // identice in toate sectoarele
  D[SECTOARE[0]].forEach(function (s) { VALORI[s.id] = s.variante.map(function (x) { return x.v; }); });

  function lista(sector, marime) {
    return (D[sector] || D.altele).map(function (s) {
      var x = marime === '1' && s.solo ? Object.assign({}, s, s.solo) : Object.assign({}, s);
      delete x.solo;
      x.nume = marime === '1' && s.id === 'oameni' ? 'Nu poți lucra' : NUME[s.id];
      return x;
    });
  }
  function valid(id, v) { return !!VALORI[id] && VALORI[id].indexOf(v) >= 0; }
  function raspunsuri(a) { return (a && a.poveste) || {}; }
  function complet(a) { var r = raspunsuri(a); return IDS.every(function (id) { return valid(id, r[id]); }); }
  // toate scenele, cu raspunsul omului (stare null = inca fara raspuns)
  function usi(a) {
    var r = raspunsuri(a);
    return lista(a && a.sector, a && a.marime).map(function (s) {
      var v = s.variante.filter(function (x) { return x.v === r[s.id]; })[0];
      return { id: s.id, nume: s.nume, titlu: s.titlu, etaj: s.etaj, usa: (v && v.usa) || s.usa, reparatie: (v && v.reparatie) || s.reparatie, stare: v ? v.stare : null, raspuns: v ? v.eticheta : '' };
    });
  }
  // starea usilor in cuvinte: «2 uși deschise, 1 întredeschisă»
  var MULTE = { merge: 'deschise', scapa: 'întredeschise', nevazut: 'neluminate' };
  function textUsi(l) {
    var out = [];
    ['merge', 'scapa', 'nevazut'].forEach(function (st) {
      var n = l.filter(function (x) { return x.stare === st; }).length;
      if (n) out.push(n + ' ' + (out.length ? '' : (n === 1 ? 'ușă ' : 'uși ')) + (n === 1 ? STARE[st] : MULTE[st]));
    });
    return out.join(', ');
  }
  // intai «scapa», apoi «nevazut»; in fiecare grup, ordinea scenelor
  function pierderi(a) {
    var l = usi(a);
    return ['scapa', 'nevazut'].reduce(function (out, st) { return out.concat(l.filter(function (x) { return x.stare === st; })); }, []);
  }
  function gata(a) { return complet(a) && (!pierderi(a).length || !!OPRIT[a.oprit]); }
  // null = povestea nu a fost parcursa pana la capat (link vechi): nu se arata nimic
  function rezumat(a) {
    if (!complet(a)) return null;
    var p = pierderi(a);
    return { toate: !p.length, principala: p[0] || null, rest: p.slice(1), oprit: p.length && OPRIT[a.oprit] ? a.oprit : null };
  }
  // pentru mesajul cererii: doar numele scurte ale usilor
  function textScurt(c) {
    if (!c) return '';
    if (c.toate) return 'trece prin toate ușile';
    var p = [c.principala].concat(c.rest);
    return ['scapa', 'nevazut'].map(function (st) {
      var l = p.filter(function (x) { return x.stare === st; }).map(function (x) { return x.nume; });
      return l.length ? STARE[st] + ': ' + l.join(', ') : '';
    }).filter(Boolean).join('; ') + (c.oprit ? '; l-a oprit: ' + OPRIT[c.oprit] : '');
  }

  var client = { IDS: IDS, NUME: NUME, STARE: STARE, OPRIT: OPRIT, T: T, VALORI: VALORI, lista: lista, valid: valid, usi: usi, textUsi: textUsi, complet: complet, pierderi: pierderi, gata: gata, rezumat: rezumat, textScurt: textScurt };
  root.DG = root.DG || {};
  root.DG.client = client;
  if (node) module.exports = client;
})(typeof window !== 'undefined' ? window : globalThis);
