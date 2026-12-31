/*
 * motor.js - motorul de calcul al diagnosticului dirijorai.com.
 * Functii pure, fara DOM. Script clasic: window.DG.motor in browser, module.exports in node.
 * Toate cifrele vin din coeficienti.js. Formulele sunt descrise in docs/04_motor_de_calcul.md.
 *
 * API principal:
 *   calculeaza(r)            -> obiectul complet de rezultat (vezi docs)
 *   verifica(r)              -> {ok, lipsa[], ciudate[]}
 *   curata(r)                -> {r, lipsa[], ciudate[]}
 *   codeaza(r)               -> sir base64url (pentru #r=...)
 *   decodeaza(sir)           -> {ok, r, erori[]}
 *   simulare(cereri_pierdute, din10, val_client) -> simulare (NU prognoza, nu intra in totaluri)
 */
(function (root) {
  'use strict';

  var C = (typeof module !== 'undefined' && module.exports && typeof require === 'function')
    ? require('./coeficienti.js')
    : root.DG.coef;

  var L = C.liste;
  var LIM = C.limite;
  var GEN = C.general;
  var CAP = C.capacitate;
  var PR = C.prioritate;
  var IMP = C.implementare;
  var SAPT_LUNA = GEN.saptamani_pe_luna.valoare;
  var SCENARII = ['prudent', 'intermediar', 'optimist'];

  /* ------------------------------------------------------------------ utilitare */
  function esteNr(x) { return typeof x === 'number' && isFinite(x); }
  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function inLista(lista, v) { return typeof v === 'string' && lista.indexOf(v) >= 0; }
  function dv(a, b) { return b ? a / b : 0; }
  function min2(a, b) { return a < b ? a : b; }
  function max2(a, b) { return a > b ? a : b; }
  function cmpId(a, b) { return a < b ? -1 : (a > b ? 1 : 0); }

  function nrIn(x, min, max, strict) {
    if (!strict && typeof x === 'string' && x.trim() !== '') { x = Number(x); }
    if (!esteNr(x)) { return null; }
    if (x < min || x > max) { return null; }
    return x;
  }

  function rotunjeste(v) {
    if (typeof v === 'number') {
      if (!isFinite(v)) { return 0; }
      var r = Math.round(v * 1000) / 1000;
      return r === 0 ? 0 : r;
    }
    if (Array.isArray(v)) { return v.map(rotunjeste); }
    if (v && typeof v === 'object') {
      var o = {};
      for (var k in v) { if (hasOwn(v, k)) { o[k] = rotunjeste(v[k]); } }
      return o;
    }
    return v;
  }

  function suma(arr, f) {
    var s = 0;
    for (var i = 0; i < arr.length; i++) { s += f(arr[i]); }
    return s;
  }

  /* ------------------------------------------------------------------ curatare / validare */
  var CHEI_R = ['sector', 'marime', 'procese', 'det', 'coord', 'opriri', 'incidente', 'raspuns_cereri', 'pierdute10',
    'val_client', 'directie', 'idei', 'frane', 'extern', 'extern_suma', 'info_loc', 'proceduri', 'ai', 'scop',
    'cost_om', 'cost_eu', 'nemasurate', 'cost_eu_nimeni', 'nemasurate_motiv', 'alta_activitate', 'domenii_extra'];

  function listaMulti(v, lista, max, camp, ciud) {
    var out = [];
    if (v == null) { return out; }
    if (!Array.isArray(v)) { ciud.push({ camp: camp, motiv: 'nu_lista' }); return out; }
    for (var i = 0; i < v.length; i++) {
      var x = v[i];
      if (!inLista(lista, x)) { ciud.push({ camp: camp, motiv: 'valoare_necunoscuta' }); continue; }
      if (out.indexOf(x) >= 0) { ciud.push({ camp: camp, motiv: 'duplicat' }); continue; }
      if (out.length >= max) { ciud.push({ camp: camp, motiv: 'prea_multe' }); break; }
      out.push(x);
    }
    if (out.length > 1 && out.indexOf('nimic') >= 0) {
      ciud.push({ camp: camp, motiv: 'nimic_cu_alte_valori' });
      out = out.filter(function (x) { return x !== 'nimic'; });
    }
    return out;
  }

  function scalar(v, lista, camp, ciud) {
    if (v == null) { return null; }
    if (!inLista(lista, v)) { ciud.push({ camp: camp, motiv: 'valoare_necunoscuta' }); return null; }
    return v;
  }

  // {exact:n} | {lo,hi} -> forma curata sau null
  function curataInterval(v, min, max, camp, ciud, strict) {
    if (v == null) { return null; }
    if (typeof v !== 'object' || Array.isArray(v)) { ciud.push({ camp: camp, motiv: 'nu_obiect' }); return null; }
    var chei = Object.keys(v);
    for (var i = 0; i < chei.length; i++) {
      if (chei[i] !== 'exact' && chei[i] !== 'lo' && chei[i] !== 'hi') { ciud.push({ camp: camp, motiv: 'cheie_necunoscuta' }); return null; }
    }
    if (hasOwn(v, 'exact') && !hasOwn(v, 'lo') && !hasOwn(v, 'hi')) {
      var e = nrIn(v.exact, min, max, strict);
      if (e === null) { ciud.push({ camp: camp, motiv: 'numar_invalid' }); return null; }
      return { exact: e };
    }
    if (hasOwn(v, 'lo') && hasOwn(v, 'hi') && !hasOwn(v, 'exact')) {
      var lo = nrIn(v.lo, min, max, strict);
      var hi = nrIn(v.hi, min, max, strict);
      if (lo === null || hi === null) { ciud.push({ camp: camp, motiv: 'numar_invalid' }); return null; }
      if (lo > hi) { var t = lo; lo = hi; hi = t; ciud.push({ camp: camp, motiv: 'interval_inversat' }); }
      return { lo: lo, hi: hi };
    }
    ciud.push({ camp: camp, motiv: 'forma_invalida' });
    return null;
  }

  function curataDet(d, id, ciud, strict) {
    var out = { volum: null, min: null, cine: null, mod: null };
    if (d == null) { return out; }
    if (typeof d !== 'object' || Array.isArray(d)) { ciud.push({ camp: 'det.' + id, motiv: 'nu_obiect' }); return out; }
    var chei = Object.keys(d);
    for (var i = 0; i < chei.length; i++) {
      if (['volum', 'min', 'cine', 'mod', 'ore', 'pondere_eu'].indexOf(chei[i]) < 0) { ciud.push({ camp: 'det.' + id, motiv: 'cheie_necunoscuta' }); }
    }
    out.volum = curataInterval(d.volum, 0, LIM.volum_max, 'det.' + id + '.volum', ciud, strict);
    var mn = curataInterval(d.min, 0, LIM.minute_max, 'det.' + id + '.min', ciud, strict);
    if (mn && mn.exact == null) { ciud.push({ camp: 'det.' + id + '.min', motiv: 'doar_exact' }); mn = null; }
    if (mn && mn.exact <= 0) { ciud.push({ camp: 'det.' + id + '.min', motiv: 'zero' }); mn = null; }
    out.min = mn;
    out.cine = scalar(d.cine, L.cine, 'det.' + id + '.cine', ciud);
    out.mod = scalar(d.mod, L.mod, 'det.' + id + '.mod', ciud);
    // ore directe pe saptamana (numar sau {lo,mid,hi}); au prioritate fata de volum x durata
    if (d.ore != null) {
      var o3 = typeof d.ore === 'object' ? d.ore : { lo: d.ore, mid: d.ore, hi: d.ore };
      var lo = nrIn(o3.lo, 0, LIM.coord_ore_max, strict), mid = nrIn(o3.mid, 0, LIM.coord_ore_max, strict), hi = nrIn(o3.hi, 0, LIM.coord_ore_max, strict);
      if (lo === null || mid === null || hi === null || !(mid > 0) || lo > mid || mid > hi) { ciud.push({ camp: 'det.' + id + '.ore', motiv: 'numar_invalid' }); }
      else { out.ore = { lo: lo, mid: mid, hi: hi }; }
    }
    // partea proprietarului (0..1); null = necunoscuta
    if (d.pondere_eu !== undefined) {
      var pe = d.pondere_eu === null ? null : nrIn(d.pondere_eu, 0, 1, strict);
      if (pe === null && d.pondere_eu !== null) { ciud.push({ camp: 'det.' + id + '.pondere_eu', motiv: 'numar_invalid' }); }
      out.pondere_eu = pe;
    }
    return out;
  }

  function curata(rIn, strict) {
    var ciud = [];
    var o = (rIn && typeof rIn === 'object' && !Array.isArray(rIn)) ? rIn : null;
    if (!o) {
      if (rIn != null) { ciud.push({ camp: 'r', motiv: 'nu_obiect' }); }
      o = {};
    }
    var ch = Object.keys(o);
    for (var i = 0; i < ch.length; i++) {
      if (CHEI_R.indexOf(ch[i]) < 0) { ciud.push({ camp: ch[i], motiv: 'camp_necunoscut' }); }
    }
    var c = {};
    c.sector = scalar(o.sector, L.sectoare, 'sector', ciud);
    // domeniile 2-3 aleg doar textele; nu intra in calcul, iar valorile necunoscute se ignora
    c.domenii_extra = (Array.isArray(o.domenii_extra) ? o.domenii_extra : []).filter(function (x, i, l) {
      return L.sectoare.indexOf(x) >= 0 && x !== c.sector && l.indexOf(x) === i;
    }).slice(0, 2);
    c.marime = scalar(o.marime, L.marimi, 'marime', ciud);
    c.procese = listaMulti(o.procese, L.procese_selectabile, LIM.procese_max, 'procese', ciud);
    // munci bifate, dar nemasurate: nu intra in ore si totaluri, apar doar ca bifate
    c.nemasurate = listaMulti(o.nemasurate, L.procese_selectabile, 40, 'nemasurate', ciud).filter(function (x) { return c.procese.indexOf(x) < 0; });
    // motivul fiecarei munci nemasurate: «nu_stiu» (a spus ca nu stie volumul) sau «nealeasa» (bifata, dar lasata pe dinafara celor masurate);
    // lipsa motivului inseamna «nu_stiu». «Alta activitate» scrisa liber (fara cifre) conteaza ca o munca fara volum.
    c.nemasurate_motiv = {};
    if (o.nemasurate_motiv != null) {
      if (typeof o.nemasurate_motiv === 'object' && !Array.isArray(o.nemasurate_motiv)) {
        Object.keys(o.nemasurate_motiv).forEach(function (id) {
          var mv = o.nemasurate_motiv[id];
          if (c.nemasurate.indexOf(id) < 0) { ciud.push({ camp: 'nemasurate_motiv.' + id, motiv: 'motiv_fara_munca' }); return; }
          if (mv === 'nu_stiu' || mv === 'nealeasa') { c.nemasurate_motiv[id] = mv; }
          else { ciud.push({ camp: 'nemasurate_motiv.' + id, motiv: 'valoare_necunoscuta' }); }
        });
      } else { ciud.push({ camp: 'nemasurate_motiv', motiv: 'nu_obiect' }); }
    }
    c.alta_activitate = false;
    if (o.alta_activitate != null) {
      if (o.alta_activitate === true || o.alta_activitate === false) { c.alta_activitate = o.alta_activitate; }
      else { ciud.push({ camp: 'alta_activitate', motiv: 'nu_boolean' }); }
    }
    c.det = {};
    var detIn = (o.det && typeof o.det === 'object' && !Array.isArray(o.det)) ? o.det : null;
    if (o.det != null && !detIn) { ciud.push({ camp: 'det', motiv: 'nu_obiect' }); }
    if (detIn) {
      var dk = Object.keys(detIn);
      for (var j = 0; j < dk.length; j++) {
        if (c.procese.indexOf(dk[j]) < 0) { ciud.push({ camp: 'det.' + dk[j], motiv: 'det_fara_proces' }); }
      }
    }
    for (var p = 0; p < c.procese.length; p++) {
      var id = c.procese[p];
      c.det[id] = curataDet(detIn && hasOwn(detIn, id) ? detIn[id] : null, id, ciud, strict);
    }
    c.coord = null;
    if (o.coord != null) {
      if (typeof o.coord === 'object' && !Array.isArray(o.coord) && Object.keys(o.coord).length === 1 && hasOwn(o.coord, 'ore')) {
        var ore = nrIn(o.coord.ore, 0, LIM.coord_ore_max, strict);
        if (ore === null) { ciud.push({ camp: 'coord', motiv: 'numar_invalid' }); } else { c.coord = { ore: ore }; }
      } else { ciud.push({ camp: 'coord', motiv: 'forma_invalida' }); }
    }
    c.opriri = listaMulti(o.opriri, L.opriri, 8, 'opriri', ciud);
    c.incidente = listaMulti(o.incidente, L.incidente, 8, 'incidente', ciud);
    c.raspuns_cereri = scalar(o.raspuns_cereri, L.raspuns_cereri, 'raspuns_cereri', ciud);
    var pd = null;
    if (o.pierdute10 != null) {
      pd = nrIn(o.pierdute10, 0, LIM.pierdute10_max, strict);
      if (pd === null) { ciud.push({ camp: 'pierdute10', motiv: 'numar_invalid' }); }
    }
    c.pierdute10 = pd;
    var vc = null;
    if (o.val_client != null) {
      vc = nrIn(o.val_client, 0, LIM.val_client_max, strict);
      if (vc === null) { ciud.push({ camp: 'val_client', motiv: 'numar_invalid' }); }
    }
    c.val_client = vc;
    c.directie = scalar(o.directie, L.directii, 'directie', ciud);
    c.idei = listaMulti(o.idei, L.idei, 11, 'idei', ciud);
    c.frane = listaMulti(o.frane, L.frane, 6, 'frane', ciud);
    c.extern = listaMulti(o.extern, L.extern, 7, 'extern', ciud);
    c.extern_suma = curataInterval(o.extern_suma, 0, LIM.suma_max, 'extern_suma', ciud, strict);
    c.info_loc = scalar(o.info_loc, L.info_loc, 'info_loc', ciud);
    c.proceduri = scalar(o.proceduri, L.proceduri, 'proceduri', ciud);
    c.ai = scalar(o.ai, L.ai, 'ai', ciud);
    c.scop = scalar(o.scop, L.scop, 'scop', ciud);
    var co = null;
    if (o.cost_om != null) {
      co = nrIn(o.cost_om, LIM.cost_min, LIM.cost_max, strict);
      if (co === null) { ciud.push({ camp: 'cost_om', motiv: 'numar_invalid' }); }
    }
    c.cost_om = co;
    var ce = null;
    if (o.cost_eu != null) {
      ce = nrIn(o.cost_eu, LIM.cost_min, LIM.cost_max, strict);
      if (ce === null) { ciud.push({ camp: 'cost_eu', motiv: 'numar_invalid' }); }
    }
    c.cost_eu = ce;
    // „Nu as angaja pe nimeni pentru asta": orele patronului se evalueaza la costul orei echipei
    var cn = false;
    if (o.cost_eu_nimeni != null) {
      if (o.cost_eu_nimeni === true || o.cost_eu_nimeni === false) { cn = o.cost_eu_nimeni; }
      else { ciud.push({ camp: 'cost_eu_nimeni', motiv: 'nu_boolean' }); }
    }
    c.cost_eu_nimeni = cn && ce === null;

    var lipsa = [];
    if (c.sector === null) { lipsa.push('sector'); }
    if (c.marime === null) { lipsa.push('marime'); }
    if (!c.procese.length) { lipsa.push('procese'); }
    c.procese.forEach(function (pid) {
      var d = c.det[pid];
      if (!d.volum && !d.ore) { lipsa.push('det.' + pid + '.volum'); }
    });
    if (c.marime !== '1' && c.coord === null) { lipsa.push('coord'); }
    ['opriri', 'incidente', 'idei', 'frane', 'extern'].forEach(function (k) { if (!c[k].length) { lipsa.push(k); } });
    ['directie', 'info_loc', 'proceduri', 'ai', 'scop'].forEach(function (k) { if (c[k] === null) { lipsa.push(k); } });
    if (c.procese.indexOf('v_cereri') >= 0 && c.raspuns_cereri === null) { lipsa.push('raspuns_cereri'); }
    if (c.cost_om === null && c.marime !== '1') { lipsa.push('cost_om'); }
    if (c.cost_eu === null && !c.cost_eu_nimeni) { lipsa.push('cost_eu'); }
    return { r: c, lipsa: lipsa, ciudate: ciud };
  }

  function verifica(rIn) {
    var cur = curata(rIn);
    var ciudate = cur.ciudate.slice();
    var c = cur.r;
    if (c.marime === '1' && c.coord !== null) { ciudate.push({ camp: 'coord', motiv: 'ignorat_la_marime_1' }); }
    if (c.marime === '1') {
      c.procese.forEach(function (id) {
        var d = c.det[id];
        if (d.cine && d.cine !== 'eu') { ciudate.push({ camp: 'det.' + id + '.cine', motiv: 'la_marime_1_tot_eu' }); }
      });
    }
    if (c.extern_suma && c.extern.length && c.extern.indexOf('nimic') >= 0) { ciudate.push({ camp: 'extern_suma', motiv: 'suma_cu_extern_nimic' }); }
    if (c.extern_suma && !c.extern.length) { ciudate.push({ camp: 'extern_suma', motiv: 'suma_fara_categorii' }); }
    if (c.pierdute10 !== null && c.procese.indexOf('v_cereri') < 0) { ciudate.push({ camp: 'pierdute10', motiv: 'fara_proces_v_cereri' }); }
    return { ok: cur.lipsa.length === 0 && ciudate.length === 0, lipsa: cur.lipsa, ciudate: ciudate };
  }

  /* ------------------------------------------------------------------ pregatire, cost, instrumente */
  function calcPregatire(c) {
    var pr = C.pregatire;
    var implicite = [];
    function ia(camp) {
      if (c[camp] === null) { implicite.push(camp); return pr.implicit[camp]; }
      return c[camp];
    }
    var il = ia('info_loc'), pc = ia('proceduri'), ai = ia('ai');
    var comp = { info_loc: pr.info_loc[il], proceduri: pr.proceduri[pc], ai: pr.ai[ai] };
    var scor = comp.info_loc * pr.ponderi.info_loc + comp.proceduri * pr.ponderi.proceduri + comp.ai * pr.ponderi.ai;
    // interpolare liniara intre praguri: 35 -> factor jos, 65 -> factor sus, fara salturi
    var factor = scor >= pr.praguri.sus ? pr.factor.sus
      : (scor <= pr.praguri.jos ? pr.factor.jos
        : pr.factor.jos + (scor - pr.praguri.jos) / (pr.praguri.sus - pr.praguri.jos) * (pr.factor.sus - pr.factor.jos));
    // nicio informatie despre pregatire: scorul vine doar din valori implicite, deci nu justifica o fundatie generala
    var dateLipsa = implicite.length === 3;
    return { scor: scor, factor: factor, componente: comp, valori: { info_loc: il, proceduri: pc, ai: ai }, implicite: implicite, date_lipsa: dateLipsa, motiv_fundatie: dateLipsa ? 'date_lipsa' : (scor < pr.praguri.sus ? 'pregatire_scazuta' : null) };
  }

  function calcCostOrar(c, solo) {
    var om = c.cost_om !== null ? c.cost_om / GEN.ore_efective_luna.valoare : GEN.cost_om_implicit.valoare;
    var eu = c.cost_eu !== null ? c.cost_eu / GEN.ore_efective_luna.valoare : (solo ? GEN.cost_eu_solo_implicit.valoare : GEN.cost_eu_implicit.valoare);
    var impOm = c.cost_om === null;
    var nimeni = c.cost_eu === null && !!c.cost_eu_nimeni;
    if (nimeni) { eu = om; }
    var impEu = c.cost_eu === null && !nimeni;
    return { om: om, eu: eu, implicit_om: impOm, implicit_eu: impEu, eu_la_cost_echipa: nimeni, implicit: solo ? (impEu || (nimeni && impOm)) : (impOm || impEu) };
  }

  function pretRon(x) { return x.v * GEN.curs[x.m].valoare; }

  function costInstrument(cheie, locuri, unitati) {
    var I = C.instrumente[cheie];
    var lo = pretRon(I.lo), hi = pretRon(I.hi);
    if (I.utilizare) { return { lo: unitati * lo, hi: unitati * hi }; }
    var s = I.loc ? locuri : 1;
    var g = I.loc ? I.gratuit_locuri : 0;
    return { lo: max2(0, s - g) * lo, hi: s * hi };
  }

  // lista de {cheie, unitati} -> cost lunar pe reuniunea instrumentelor (abonamentele o data, utilizarea insumata)
  function costReuniune(liste, locuri) {
    var chei = {}, loc = {};
    liste.forEach(function (l) {
      l.forEach(function (x) {
        if (!hasOwn(chei, x.cheie)) { chei[x.cheie] = 0; loc[x.cheie] = 0; }
        chei[x.cheie] += x.unitati;
        // locurile de licenta ale unui instrument comun: cel mai mare numar de locuri cerut de un proces care il foloseste
        var lx = x.locuri || locuri;
        if (lx > loc[x.cheie]) { loc[x.cheie] = lx; }
      });
    });
    var detalii = [];
    var lo = 0, hi = 0;
    Object.keys(chei).sort().forEach(function (k) {
      var cost = costInstrument(k, loc[k] || locuri, chei[k]);
      lo += cost.lo; hi += cost.hi;
      detalii.push({ cheie: k, nume: C.instrumente[k].nume, lunar: { lo: cost.lo, hi: cost.hi }, utilizare: !!C.instrumente[k].utilizare, incredere: C.instrumente[k].incredere });
    });
    return { lo: lo, hi: hi, detalii: detalii };
  }

  /* ------------------------------------------------------------------ acoperirea pe volume (definitia unica a «date insuficiente») */
  // Se numara activitatile despre care s-a intrebat: cele cu volum, cele cu «nu stiu» la volum (sau bifate fara detalii, fara motiv) si
  // «alta activitate» scrisa fara cifre. Cele «nealese» (bifate, dar lasate pe dinafara celor masurate) nu intra nici la numarator, nici la numitor.
  // Primeste r curatat (c); o foloseste si interfata (DG.motor.acoperireVolum) ca sa existe o singura definitie.
  function acoperireVolum(c) {
    var fara = [];
    c.procese.forEach(function (id) { if (!(c.det[id] && (c.det[id].volum || c.det[id].ore))) { fara.push(id); } });
    var nealese = [];
    (c.nemasurate || []).forEach(function (id) {
      if (c.procese.indexOf(id) >= 0) { return; }
      if (c.nemasurate_motiv && c.nemasurate_motiv[id] === 'nealeasa') { nealese.push(id); } else { fara.push(id); }
    });
    var alta = !!c.alta_activitate;
    var toate = c.procese.length + (fara.length - c.procese.filter(function (id) { return fara.indexOf(id) >= 0; }).length) + (alta ? 1 : 0);
    var nFara = fara.length + (alta ? 1 : 0);
    return { toate: toate, fara: nFara, ids_fara: fara, nealese: nealese, alta: alta, insuficient: toate > 0 && nFara / toate >= C.date_insuficiente.fara_volum_pondere_min };
  }
  function dateInsuficiente(r) { return acoperireVolum(curata(r).r).insuficient; }

  /* ------------------------------------------------------------------ procese de baza */
  function construiesteProcese(c, solo, ctx) {
    var list = [];
    var neanalizate = [];
    c.procese.forEach(function (id) {
      var P = C.procese[id];
      var d = c.det[id] || { volum: null, min: null, cine: null, mod: null };
      var direct = !!d.ore;
      if (!d.volum && !direct) { neanalizate.push({ id: id, motiv: 'volum_lipsa' }); return; }
      var vol, minDat, minute, ore;
      if (direct) {
        // orele vin de la om: nu se fabrica volum si durata
        vol = { lo: 0, mid: 0, hi: 0, exact: false };
        minDat = false;
        minute = null;
        ore = { lo: d.ore.lo, mid: d.ore.mid, hi: d.ore.hi };
      } else {
        var v = d.volum;
        vol = v.exact != null
          ? { lo: v.exact, mid: v.exact, hi: v.exact, exact: true }
          : { lo: v.lo, mid: (v.lo + v.hi) / 2, hi: v.hi, exact: false };
        minDat = d.min !== null;
        minute = minDat ? d.min.exact : P.reper.valoare;
        var f = P.per === 'luna' ? 1 / (60 * SAPT_LUNA) : 1 / 60;
        ore = { lo: vol.lo * minute * f, mid: vol.mid * minute * f, hi: vol.hi * minute * f };
      }
      // partea proprietarului: fara raspuns ramane necunoscuta (nu se presupune 50/50)
      var cine = d.cine, share = null, cineImplicit = false;
      if (solo) { cine = 'eu'; share = 1; }
      else if (typeof d.pondere_eu === 'number') { share = d.pondere_eu; cine = share === 1 ? 'eu' : (share === 0 ? 'echipa' : 'impartit'); }
      else if (d.pondere_eu === undefined && cine) { share = cine === 'eu' ? 1 : (cine === 'echipa' ? 0 : 0.5); }
      else { cine = null; cineImplicit = true; }
      var modImplicit = !d.mod;
      list.push({
        id: id, P: P, vol: vol, minute: minute, minute_date: minDat, ore: ore, cine: cine, cine_implicit: cineImplicit,
        mod: d.mod || 'manual', mod_implicit: modImplicit, ore_directe: direct,
        // orele necunoscute se evalueaza intern la costul echipei (capatul de jos), dar se raporteaza separat
        necunoscut: share === null, share_eu: share === null ? 0 : share, coordonare: false
      });
    });
    if (!solo && c.coord && c.coord.ore > 0) {
      var o = c.coord.ore;
      list.push({
        id: 'k_coordonare', P: C.procese.k_coordonare, vol: { lo: o, mid: o, hi: o, exact: true }, minute: 0, minute_date: true,
        ore: { lo: o, mid: o, hi: o }, cine: 'eu', cine_implicit: false, mod: 'manual', mod_implicit: false, share_eu: 1, coordonare: true
      });
    }
    // perechi in care al doilea proces e o parte din primul: orele comune se numara o singura data (se scad din primul)
    ctx.suprapuneri_numarate = [];
    C.suprapuneri_scazute.forEach(function (pr) {
      var a = list.filter(function (x) { return x.id === pr[0]; })[0];
      var b = list.filter(function (x) { return x.id === pr[1]; })[0];
      if (!a || !b) { return; }
      var sc = { lo: 0, mid: 0, hi: 0 };
      var init = { lo: a.ore.lo, mid: a.ore.mid, hi: a.ore.hi };
      // se scade aceeasi cifra (mijlocul orelor procesului inclus) din toate cele trei capete, ca lo <= mid <= hi sa ramana adevarat
      var d = min2(b.ore.mid, a.ore.mid);
      ['lo', 'mid', 'hi'].forEach(function (k) { sc[k] = min2(d, a.ore[k]); a.ore[k] -= sc[k]; });
      a.suprapunere = { cu: pr[1], ore_scazute_sapt: sc, ore_declarate_initiale_sapt: init };
      ctx.suprapuneri_numarate.push([pr[0], pr[1]]);
    });
    ctx.neanalizate = neanalizate;
    return list;
  }

  function scaleaza(ps, solo, marime) {
    var capacitate = solo ? CAP.ore_solo.valoare : CAP.marime_max[marime] * CAP.ore_pe_persoana.valoare;
    var tot = suma(ps, function (p) { return p.ore.mid; });
    var eu = suma(ps, function (p) { return p.ore.mid * p.share_eu; });
    var s1 = (tot > capacitate && tot > 0) ? capacitate / tot : 1;
    var eu1 = eu * s1;
    var s2 = (eu1 > CAP.ore_eu_max.valoare && eu1 > 0) ? CAP.ore_eu_max.valoare / eu1 : 1;
    ps.forEach(function (p) {
      var ke = p.share_eu * s1 * s2;
      var kc = (1 - p.share_eu) * s1;
      p.ore_eu = { lo: p.ore.lo * ke, mid: p.ore.mid * ke, hi: p.ore.hi * ke };
      p.ore_ech = { lo: p.ore.lo * kc, mid: p.ore.mid * kc, hi: p.ore.hi * kc };
      p.ore_scalat = { lo: p.ore_eu.lo + p.ore_ech.lo, mid: p.ore_eu.mid + p.ore_ech.mid, hi: p.ore_eu.hi + p.ore_ech.hi };
      p.scala = dv(p.ore_scalat.mid, p.ore.mid) || 1;
    });
    var mari = ps.slice().sort(function (a, b) { return b.ore.mid - a.ore.mid || cmpId(a.id, b.id); }).slice(0, 3).map(function (p) { return p.id; });
    var depCap = tot > capacitate;
    var depEu = eu1 > CAP.ore_eu_max.valoare;
    return {
      capacitate: capacitate, ore_declarate: tot, ore_eu_declarate: eu,
      depasit_capacitate: depCap, depasit_ore_eu: depEu, factor_capacitate: s1, factor_eu: s2,
      ore_dupa_plafon: suma(ps, function (p) { return p.ore_scalat.mid; }),
      avertisment: depCap || depEu,
      procese_mari: (depCap || depEu) ? mari : []
    };
  }

  // saptamani pana cand orele eliberate (nete) acopera orele de constructie (varianta "construiesti tu")
  // eliberatSapt e deja NET (dupa rezerva de verificare si intretinere); instrumentele (lei) se scad convertite in ore la valoarea orei procesului
  function recOre(diy, eliberatSapt, instrumenteOreSapt) {
    var net = eliberatSapt - (instrumenteOreSapt || 0);
    if (!(net > 0)) { return null; }
    var lo = diy.lo / net, hi = diy.hi / net, mid = (lo + hi) / 2;
    if (!(mid <= PR.recuperare_max_sapt)) { return null; }
    return { lo: lo, hi: hi, mid: mid };
  }

  // instrumente (lei pe luna) -> ore pe saptamana, la valoarea orei procesului
  function leiInOre(leiLuna, oraLei) { return oraLei > 0 ? leiLuna / SAPT_LUNA / oraLei : 0; }
  // un instrument comun se plateste o singura data: costul in plus al unui proces fata de procesele deja acceptate (in ordinea scorului)
  function costInPlus(listeAcc, p, locuri) {
    if (!C.instrumente_comune.o_data) { return { lo: p.instr.lo, hi: p.instr.hi }; }
    var a = costReuniune(listeAcc, locuri);
    var b = costReuniune(listeAcc.concat([p.instr_lista]), locuri);
    return { lo: max2(0, b.lo - a.lo), hi: max2(0, b.hi - a.hi) };
  }
  function oraProces(p, cost, fallback) {
    var h = p.ore_eu.mid + p.ore_ech.mid;
    return h > 0 ? (p.ore_eu.mid * cost.eu + p.ore_ech.mid * cost.om) / h : fallback;
  }

  // eliberat BRUT (procent x ore x mod x pregatire) si NET (brut x (1 - rezerva de verificare) - intretinere)
  function scenariiProces(p, factor, cost) {
    var modf = C.mod[p.mod].valoare;
    var pct = p.P.pct.valoare;
    var rezPct = p.P.pct.include_verificare ? 0 : C.verificare_umana.rezerva[p.P.risc];
    var intr = p.intretinere.ore_sapt;
    var out = {}, brut = {};
    SCENARII.forEach(function (s) {
      var key = s === 'prudent' ? 'lo' : 'mid';
      var e = p.ore_eu[key] * pct[s] / 100 * modf * factor;
      var h = p.ore_ech[key] * pct[s] / 100 * modf * factor;
      var lunaVal = (e * cost.eu + h * cost.om) * SAPT_LUNA;
      brut[s] = {
        total: e + h, eu: e, echipa: h,
        valoare_luna: { total: lunaVal, eu: e * cost.eu * SAPT_LUNA, echipa: h * cost.om * SAPT_LUNA },
        valoare_an: { total: lunaVal * 12 }
      };
      var tb = e + h;
      var tn = max2(0, tb * (1 - rezPct) - intr);
      var f = tb > 0 ? tn / tb : 0;
      var en = e * f, hn = h * f;
      var valN = (en * cost.eu + hn * cost.om) * SAPT_LUNA;
      out[s] = {
        total: tn, eu: en, echipa: hn,
        valoare_luna: { total: valN, eu: en * cost.eu * SAPT_LUNA, echipa: hn * cost.om * SAPT_LUNA },
        valoare_an: { total: valN * 12 },
        deduceri: { rezerva_verificare_pct: rezPct, rezerva_verificare_sapt: tb * rezPct, intretinere_sapt: min2(intr, tb * (1 - rezPct)) }
      };
    });
    return { net: out, brut: brut };
  }

  /* ------------------------------------------------------------------ prioritate, clase */
  function urgentaProces(id, c) {
    var U = PR.urgenta;
    var motive = [];
    var s = 0;
    c.incidente.forEach(function (inc) {
      if (U.incident_procese[inc] && U.incident_procese[inc].indexOf(id) >= 0) { motive.push({ tip: 'incident', cheie: inc }); s += U.incident; }
    });
    c.opriri.forEach(function (op) {
      if (U.oprire_procese[op] && U.oprire_procese[op].indexOf(id) >= 0) { motive.push({ tip: 'oprire', cheie: op }); s += U.oprire; }
    });
    if (c.raspuns_cereri && U.raspuns_procese.indexOf(id) >= 0) {
      var w = c.raspuns_cereri === 'maine' ? U.raspuns_maine : (c.raspuns_cereri === 'nustiu' ? U.raspuns_nustiu : (c.raspuns_cereri === 'zi' ? U.raspuns_zi : 0));
      if (w > 0) { motive.push({ tip: 'raspuns_cereri', cheie: c.raspuns_cereri }); s += w; }
    }
    return { valoare: min2(1, s), motive: motive };
  }

  function cresterDep(dep, c) {
    var v = PR.crestere_departament[dep] || 0;
    if (c.scop && PR.crestere_scop[c.scop] && PR.crestere_scop[c.scop][dep]) { v += PR.crestere_scop[c.scop][dep]; }
    c.idei.forEach(function (i) { if (PR.crestere_idei[i] && PR.crestere_idei[i][dep]) { v += PR.crestere_idei[i][dep]; } });
    return min2(1, v);
  }

  /* ------------------------------------------------------------------ calcul principal */
  function calculeaza(rIn) {
    var cur = curata(rIn);
    var c = cur.r;
    var marime = c.marime || '2-5';
    var solo = marime === '1';
    var ctx = {};
    var pregatire = calcPregatire(c);
    var cost = calcCostOrar(c, solo);
    var ps = construiesteProcese(c, solo, ctx);
    var plafon = scaleaza(ps, solo, marime);
    var locuri = C.instrumente.locuri_pe_marime[marime];
    var costIntretinere = solo ? cost.eu : cost.om;
    var tarif = IMP.tarif_specialist;
    // de la 21 de oameni constructia o face un specialist sau un om desemnat (15 h/sapt); efortul creste cu marimea firmei
    var MC = IMP.marime_constructie;
    var mult = MC.multiplicator[marime];
    var specialist = L.marimi.indexOf(marime) >= L.marimi.indexOf(MC.specialist_de_la);
    var oreConstr = specialist ? IMP.ore_specialist_sapt.valoare : IMP.ore_disponibile_sapt.valoare;
    var ordinMarime = L.marimi.indexOf(marime) >= L.marimi.indexOf(MC.ordin_de_marime_de_la);
    var constructie = { constructor: specialist ? 'specialist' : 'patron', ore_sapt: oreConstr, multiplicator: mult, ordin_de_marime: ordinMarime };

    var maxVal = 0, maxOre = 0;

    // --- pe proces: scenarii, implementare, instrumente
    ps.forEach(function (p) {
      p.consumat_valoare_luna = (p.ore_eu.mid * cost.eu + p.ore_ech.mid * cost.om) * SAPT_LUNA;
      var ci = IMP.ore[p.P.complexitate];
      var unitLuna = (p.P.per === 'luna' ? p.vol.mid : p.vol.mid * SAPT_LUNA) * p.scala;
      // la ore directe numarul de elemente e doar estimat, pentru costul instrumentelor cu plata pe mesaj; nu se afiseaza
      var unitInstr = p.ore_directe ? p.ore.mid * 60 / p.P.reper.valoare * SAPT_LUNA * p.scala : unitLuna;
      // intretinerea scade la mod partial si automat si creste cu o ora pe luna la fiecare 1.000 de elemente pe luna
      var ih = IMP.intretinere_ore_luna[p.P.complexitate] * C.intretinere_mod[p.mod] + unitLuna / 1000 * C.intretinere_volum.ore_luna_la_1000;
      // locurile de licenta depind de munca facuta, nu doar de marime
      p.locuri = min2(locuri, max2(1, Math.ceil(p.ore.mid / C.locuri_licenta.ore_pe_loc)));
      p.intretinere = { ore_luna: { lo: ih, mid: ih, hi: ih } };
      p.intretinere.valoare_luna = p.intretinere.ore_luna.mid * costIntretinere;
      p.intretinere.ore_sapt = p.intretinere.ore_luna.mid / SAPT_LUNA;
      var sc = scenariiProces(p, pregatire.factor * C.factor_realizare.marimi[marime], cost);
      p.eliberat = sc.net;
      p.eliberat_brut = sc.brut;
      var oMid = (ci.lo + ci.hi) / 2;
      p.impl = {
        ore: { lo: ci.lo * mult, mid: oMid * mult, hi: ci.hi * mult },
        cost: { lo: ci.lo * mult * tarif.lo, mid: oMid * mult * (tarif.lo + tarif.hi) / 2, hi: ci.hi * mult * tarif.hi },
        ore_diy: { lo: ci.lo * IMP.diy_multiplicator.lo * mult, hi: ci.hi * IMP.diy_multiplicator.hi * mult },
        multiplicator: mult
      };
      p.impl.ore_diy.mid = (p.impl.ore_diy.lo + p.impl.ore_diy.hi) / 2;
      // orele de constructie din plan: ale patronului (ore_diy) sub 21 de oameni, ale specialistului sau ale omului desemnat de la 21
      p.impl.constructor = specialist ? 'specialist' : 'patron';
      p.impl.ore_constructie = specialist ? p.impl.ore : p.impl.ore_diy;
      p.impl.durata_saptamani = { lo: p.impl.ore_constructie.lo / oreConstr, hi: p.impl.ore_constructie.hi / oreConstr };
      p.instr_lista = p.P.instrumente.map(function (k) {
        var mesaje = C.instrumente[k].utilizare ? (p.P.mesaje_pe_unitate || 1) : 0;
        return { cheie: k, unitati: mesaje * unitInstr, locuri: p.locuri };
      });
      p.instr = costReuniune([p.instr_lista], locuri);
      // instrumentele (lei pe luna) convertite in ore la valoarea orei procesului: capatul de sus la prudent, mijlocul la intermediar
      var ora = oraProces(p, cost, costIntretinere);
      p.instr_ore_sapt = { prudent: leiInOre(p.instr.hi, ora), intermediar: leiInOre((p.instr.lo + p.instr.hi) / 2, ora) };
      p.recuperare_ore = {
        prudent: recOre(p.impl.ore_constructie, p.eliberat.prudent.total, p.instr_ore_sapt.prudent),
        intermediar: recOre(p.impl.ore_constructie, p.eliberat.intermediar.total, p.instr_ore_sapt.intermediar)
      };
      // recuperarea fara impartirea instrumentelor (platforma suportata de acest proces singur) intra in scor; clasele si recuperarea afisata o inlocuiesc mai jos
      p.recuperare_ore_independenta = p.recuperare_ore;
      p.instr_in_plus = { lo: p.instr.lo, hi: p.instr.hi };
      // echivalent in valoarea timpului, cu specialist: eliberatul net (dupa verificare si intretinere) minus instrumentele
      var net = p.eliberat.prudent.valoare_luna.total - p.instr.hi;
      p.net_prudent_luna = net;
      p.recuperare_luni = net > 0 ? (function () { var x = Math.ceil(p.impl.cost.mid / net); if (x < 1) { x = 1; } return x > IMP.luni_max_recuperare ? null : x; })() : null;
      maxVal = max2(maxVal, p.eliberat.intermediar.valoare_luna.total);
      maxOre = max2(maxOre, p.eliberat.intermediar.total);
    });

    // --- prioritate (componente) si clasa
    ps.forEach(function (p) {
      var W = PR.ponderi;
      var val = p.eliberat.intermediar.valoare_luna.total;
      var ore = p.eliberat.intermediar.total;
      var impact = 0.6 * dv(val, maxVal) + 0.4 * min2(1, val / PR.ref_valoare_luna);
      var timp = 0.6 * dv(ore, maxOre) + 0.4 * min2(1, ore / PR.ref_ore_sapt);
      var shareEuTot = dv(p.eliberat.intermediar.eu, p.eliberat.intermediar.total);
      var elibEu = 0.5 * shareEuTot + 0.5 * min2(1, p.eliberat.intermediar.eu / PR.ref_ore_eu_sapt);
      var crestere = cresterDep(p.P.departament, c);
      var compl = (3 - p.P.complexitate) / 2;
      var costInv = 1 - min2(1, p.impl.cost.mid / PR.ref_cost_implementare);
      var urg = urgentaProces(p.id, c);
      var recI = p.recuperare_ore.intermediar;
      var recS = recI ? 1 - min2(1, recI.mid / PR.recuperare_max_sapt) : 0;
      var cal = PR.calitate_date[c.info_loc || C.pregatire.implicit.info_loc];
      var riscInv = (3 - p.P.risc) / 2;
      var comp = {
        impact_economic: { punctaj: W.impact_economic * impact, max: W.impact_economic },
        timp: { punctaj: W.timp * timp, max: W.timp },
        elibereaza_proprietar: { punctaj: W.elibereaza_proprietar * elibEu, max: W.elibereaza_proprietar },
        crestere: { punctaj: W.crestere * crestere, max: W.crestere },
        complexitate: { punctaj: W.complexitate * compl, max: W.complexitate },
        cost: { punctaj: W.cost * costInv, max: W.cost },
        recuperare: { punctaj: W.recuperare * recS, max: W.recuperare, saptamani: recI ? recI.mid : null },
        urgenta: { punctaj: W.urgenta * urg.valoare, max: W.urgenta, motive: urg.motive },
        calitate_date: { punctaj: W.calitate_date * cal, max: W.calitate_date },
        risc: { punctaj: W.risc * riscInv, max: W.risc }
      };
      var scor = 0;
      Object.keys(comp).forEach(function (k) { scor += comp[k].punctaj; });
      p.prioritate = { scor: min2(100, scor), componente: comp };
      p.urgenta_motive = urg.motive;
      p.incident_pe_proces = false;
      c.incidente.forEach(function (inc) {
        if (PR.urgenta.incident_procese[inc] && PR.urgenta.incident_procese[inc].indexOf(p.id) >= 0) { p.incident_pe_proces = true; }
      });
    });

    // clase
    var bySel = {};
    ps.forEach(function (p) { bySel[p.id] = p; });
    // recuperarea unui proces pe costul in plus al instrumentelor (fata de procesele deja acceptate)
    function recuperarePeCost(p, marg) {
      var ora = oraProces(p, cost, costIntretinere);
      var io = { prudent: leiInOre(marg.hi, ora), intermediar: leiInOre((marg.lo + marg.hi) / 2, ora) };
      return {
        instr_ore_sapt: io,
        recuperare_ore: {
          prudent: recOre(p.impl.ore_constructie, p.eliberat.prudent.total, io.prudent),
          intermediar: recOre(p.impl.ore_constructie, p.eliberat.intermediar.total, io.intermediar)
        }
      };
    }
    function aplicaCost(p, marg) {
      var rc = recuperarePeCost(p, marg);
      p.instr_in_plus = { lo: marg.lo, hi: marg.hi };
      p.instr_ore_sapt = rc.instr_ore_sapt;
      p.recuperare_ore = rc.recuperare_ore;
      var net = p.eliberat.prudent.valoare_luna.total - marg.hi;
      p.net_prudent_luna = net;
      p.recuperare_luni = net > 0 ? (function () { var x = Math.ceil(p.impl.cost.mid / net); if (x < 1) { x = 1; } return x > IMP.luni_max_recuperare ? null : x; })() : null;
    }
    // procesele se iau in ordinea scorului: prima suporta platforma comuna, urmatoarele doar costul in plus; ce nu trece la prima rotunjire
    // se reia dupa ce s-au acceptat altele (platforma e deja platita), pana nu mai intra nimeni (multimea creste, deci se opreste);
    // scorul nu depinde de clase, deci nu exista cicluri
    function secventa(candidati, test, maxN) {
      var acc = [], liste = [];
      var ramase = candidati.slice();
      var schimbat = true;
      while (schimbat) {
        schimbat = false;
        ramase.slice().forEach(function (p) {
          if (maxN && acc.length >= maxN) { return; }
          var marg = costInPlus(liste, p, locuri);
          var rc = recuperarePeCost(p, marg);
          if (test(p, rc)) {
            acc.push(p);
            // un proces fara recuperare (acceptat doar pentru incident) nu are pas in plan: nu imparte instrumentele cu celelalte
            if (rc.recuperare_ore.intermediar !== null) { liste.push(p.instr_lista); }
            aplicaCost(p, marg);
            ramase.splice(ramase.indexOf(p), 1);
            schimbat = true;
          }
        });
      }
      return { acceptate: acc, liste: liste, ramase: ramase };
    }
    var candidatiRec = [];
    ps.forEach(function (p) {
      // eliberatul NET (dupa verificare si intretinere) sub 0,5 h/sapt: nu merita; apoi recuperarea in doi ani pe costul in plus al instrumentelor
      if (p.eliberat.intermediar.total < PR.prag_nu_merita_ore_sapt && !p.incident_pe_proces) { p.clasa = 'nu_merita'; p.motiv_clasa = 'eliberat_net_sub_jumatate_de_ora'; return; }
      candidatiRec.push(p);
    });
    candidatiRec.sort(function (a, b) { return b.prioritate.scor - a.prioritate.scor || cmpId(a.id, b.id); });
    // O SINGURA alocare a instrumentelor comune, pe setul recomandat: clasele, recuperarea si afisarea o folosesc pe aceeasi.
    // Faza 1: procesele care se recupera, in ordinea scorului (prima suporta platforma, urmatoarele doar costul in plus).
    var secRec = secventa(candidatiRec, function (p, rc) { return rc.recuperare_ore.intermediar !== null; });
    var listaRec = secRec.liste.slice();
    // Faza 2: procesele cu incident documentat, fara recuperare, raman recomandate (pentru siguranta) si intra la urma in reuniune,
    // ca suma costurilor in plus sa fie egala cu reuniunea si ca ele sa nu dea platforma altora gratis
    secRec.ramase.filter(function (p) { return p.incident_pe_proces; }).forEach(function (p) {
      aplicaCost(p, costInPlus(listaRec, p, locuri));
      listaRec.push(p.instr_lista);
    });
    secRec.ramase.filter(function (p) { return !p.incident_pe_proces; }).forEach(function (p) {
      p.clasa = 'nu_merita'; p.motiv_clasa = 'nu_se_recupereaza_in_2_ani';
      aplicaCost(p, costInPlus(listaRec, p, locuri));
    });
    ps.forEach(function (p) {
      if (p.clasa) { return; }
      var neclarA = c.proceduri === 'nu' && (c.info_loc === 'cap' || c.info_loc === 'hartii') && p.P.complexitate >= 2;
      var neclarB = p.incident_pe_proces && c.proceduri === 'nu';
      if (neclarA || neclarB) { p.clasa = 'reorganizeaza'; p.motiv_clasa = neclarA ? 'proceduri_lipsa_informatie_neorganizata' : 'incident_fara_proceduri'; }
    });
    function dependenteActive(p) {
      var out = [];
      if (p.id === 'k_coordonare') { out.push({ tip: 'minim_o_automatizare', motiv: 'coordonarea se reduce dupa prima automatizare pornita' }); }
      p.P.dependente.forEach(function (d) {
        if (d.tip === 'proces') {
          if (bySel[d.id] && bySel[d.id].clasa !== 'nu_merita') { out.push({ tip: 'proces', id: d.id, motiv: d.motiv }); }
        } else if (d.tip === 'oricare') {
          var gasite = d.ids.filter(function (i) { return bySel[i] && bySel[i].clasa !== 'nu_merita'; });
          if (gasite.length) { out.push({ tip: 'oricare', ids: gasite, motiv: d.motiv }); }
          else if (d.obligatoriu) { out.push({ tip: 'fundatie', id: d.obligatoriu, motiv: d.motiv }); }
        } else if (d.tip === 'fundatie') {
          if (c.proceduri !== 'da') { out.push({ tip: 'fundatie', id: d.id, motiv: d.motiv }); }
        }
      });
      return out;
    }
    ps.forEach(function (p) {
      if (p.clasa) { return; }
      p.dependente_active = dependenteActive(p);
      var depTare = p.dependente_active.length > 0;
      var slab = !pregatire.date_lipsa && pregatire.scor < C.pregatire.praguri.jos && p.P.complexitate >= 3;
      var c3 = p.P.complexitate >= PR.complexitate_min_dupa_fundatie;
      if (depTare || slab || c3) { p.clasa = 'dupa_fundatie'; p.motiv_clasa = depTare ? 'dependenta' : (c3 ? 'complexitate_3' : 'pregatire_scazuta'); }
    });
    ps.forEach(function (p) { if (!p.dependente_active) { p.dependente_active = dependenteActive(p); } });
    var libere = ps.filter(function (p) { return !p.clasa; }).sort(function (a, b) { return b.prioritate.scor - a.prioritate.scor || cmpId(a.id, b.id); });
    // primele (clasa incepe): platforma comuna o suporta primul, urmatoarele doar costul in plus fata de primele deja alese
    // «incepe» cere recuperare intermediara sub 39 de saptamani SI recuperare prudenta sub 104; ce trece doar la intermediar primeste «masoara_intai»
    var secInc = { acceptate: [] };
    libere.filter(function (p) { return p.prioritate.scor >= PR.prag_incepe; }).forEach(function (p) {
      var rci = p.recuperare_ore.intermediar, rcp = p.recuperare_ore.prudent;
      if (rci === null || rci.mid > PR.recuperare_max_incepe_sapt) { return; }
      if (rcp === null) { p.masoara_intai = true; return; }
      if (secInc.acceptate.length < PR.max_incepe) { secInc.acceptate.push(p); }
    });
    var nIncepe = secInc.acceptate.length;
    secInc.acceptate.forEach(function (p) { p.clasa = 'incepe'; p.motiv_clasa = 'recuperare_sub_39_sapt'; });
    libere.forEach(function (p) { if (!p.clasa) { p.clasa = 'mai_tarziu'; if (p.masoara_intai) { p.motiv_clasa = 'masoara_intai'; } } });
    if (nIncepe === 0) {
      // niciun proces nu se recupereaza in 39 de saptamani: ramane doar procesul cu incident documentat, pentru siguranta
      var sig = libere.filter(function (p) { return p.incident_pe_proces && p.recuperare_ore.intermediar !== null; })[0];
      if (sig) { sig.clasa = 'incepe'; sig.motiv_clasa = 'pentru_siguranta'; }
    }
    ps.forEach(function (p) { p.recomandat = p.clasa !== 'nu_merita'; });

    // --- totaluri
    var rec = ps.filter(function (p) { return p.recomandat; });
    function tot3(arr, f) { return { lo: suma(arr, function (p) { return f(p).lo; }), mid: suma(arr, function (p) { return f(p).mid; }), hi: suma(arr, function (p) { return f(p).hi; }) }; }
    var consumat = {
      ore_sapt: { lo: suma(ps, function (p) { return p.ore_scalat.lo; }), mid: suma(ps, function (p) { return p.ore_scalat.mid; }), hi: suma(ps, function (p) { return p.ore_scalat.hi; }), eu: suma(ps, function (p) { return p.ore_eu.mid; }), echipa: suma(ps, function (p) { return p.necunoscut ? 0 : p.ore_ech.mid; }),
        necunoscut: suma(ps, function (p) { return p.necunoscut ? p.ore_ech.mid : 0; }) }
    };
    consumat.ore_luna = { mid: consumat.ore_sapt.mid * SAPT_LUNA, eu: consumat.ore_sapt.eu * SAPT_LUNA, echipa: consumat.ore_sapt.echipa * SAPT_LUNA, necunoscut: consumat.ore_sapt.necunoscut * SAPT_LUNA };
    consumat.ore_an = { mid: consumat.ore_luna.mid * 12 };
    var valConsumLuna = { total: 0, eu: 0, echipa: 0 };
    ps.forEach(function (p) {
      valConsumLuna.eu += p.ore_eu.mid * cost.eu * SAPT_LUNA;
      valConsumLuna.echipa += p.ore_ech.mid * cost.om * SAPT_LUNA;
    });
    valConsumLuna.total = valConsumLuna.eu + valConsumLuna.echipa;
    var eliberat = {};
    var valEliberat = {};
    var eliberatBrut = {};
    var valEliberatBrut = {};
    SCENARII.forEach(function (s) {
      var tb = suma(rec, function (p) { return p.eliberat_brut[s].total; });
      var eb = suma(rec, function (p) { return p.eliberat_brut[s].eu; });
      var hb = suma(rec, function (p) { return p.eliberat_brut[s].echipa; });
      eliberatBrut[s] = { ore_sapt: { total: tb, eu: eb, echipa: hb }, ore_luna: { total: tb * SAPT_LUNA, eu: eb * SAPT_LUNA, echipa: hb * SAPT_LUNA }, ore_an: { total: tb * SAPT_LUNA * 12 } };
      var veb = suma(rec, function (p) { return p.eliberat_brut[s].valoare_luna.eu; });
      var vhb = suma(rec, function (p) { return p.eliberat_brut[s].valoare_luna.echipa; });
      valEliberatBrut[s] = { luna: { total: veb + vhb, eu: veb, echipa: vhb }, an: { total: (veb + vhb) * 12, eu: veb * 12, echipa: vhb * 12 } };
      var t = suma(rec, function (p) { return p.eliberat[s].total; });
      var e = suma(rec, function (p) { return p.eliberat[s].eu; });
      var h = suma(rec, function (p) { return p.eliberat[s].echipa; });
      eliberat[s] = { ore_sapt: { total: t, eu: e, echipa: h }, ore_luna: { total: t * SAPT_LUNA, eu: e * SAPT_LUNA, echipa: h * SAPT_LUNA }, ore_an: { total: t * SAPT_LUNA * 12 } };
      var ve = suma(rec, function (p) { return p.eliberat[s].valoare_luna.eu; });
      var vh = suma(rec, function (p) { return p.eliberat[s].valoare_luna.echipa; });
      valEliberat[s] = { luna: { total: ve + vh, eu: ve, echipa: vh }, an: { total: (ve + vh) * 12, eu: ve * 12, echipa: vh * 12 } };
    });
    var valoare = {
      primele: null,
      consumat: { luna: valConsumLuna, an: { total: valConsumLuna.total * 12, eu: valConsumLuna.eu * 12, echipa: valConsumLuna.echipa * 12 } },
      eliberat: valEliberat,
      eliberat_brut: valEliberatBrut,
      nota: 'valoarea timpului este cost de oportunitate, nu economie de salarii; eliberatul net scade rezerva de verificare si intretinerea'
    };

    // (valoare.primele se completeaza mai jos)
    // --- economii efective (separat, nu se aduna)
    var economii = null;
    var cats = c.extern.filter(function (x) { return x !== 'nimic'; });
    if (c.extern_suma && cats.length) {
      var es = c.extern_suma;
      var sm = es.exact != null ? { lo: es.exact, mid: es.exact, hi: es.exact } : { lo: es.lo, mid: (es.lo + es.hi) / 2, hi: es.hi };
      economii = {
        categorii: cats, suma_luna: sm,
        prudent: { luna: sm.mid * C.economii.prudent.valoare, an: sm.mid * C.economii.prudent.valoare * 12 },
        intermediar: { luna: sm.mid * C.economii.intermediar.valoare, an: sm.mid * C.economii.intermediar.valoare * 12 },
        optimist: { luna: sm.mid * C.economii.optimist.valoare, an: sm.mid * C.economii.optimist.valoare * 12 },
        nota: C.economii.nota, se_aduna_cu_valoarea_timpului: false
      };
    }

    // --- implementare (pe automatizarile recomandate)
    var instrRec = costReuniune(rec.map(function (p) { return p.instr_lista; }), locuri);
    var implTot = {
      ore: tot3(rec, function (p) { return p.impl.ore; }),
      cost: tot3(rec, function (p) { return p.impl.cost; }),
      ore_diy: tot3(rec, function (p) { return p.impl.ore_diy; }),
      ore_constructie: tot3(rec, function (p) { return p.impl.ore_constructie; }),
      automatizari: rec.length
    };
    var intrOre = suma(rec, function (p) { return p.intretinere.ore_luna.mid; });
    var intrTot = { ore_luna: { lo: intrOre, hi: intrOre, mid: intrOre } };
    intrTot.valoare_luna = intrTot.ore_luna.mid * costIntretinere;
    function recuperare(arr) {
      var impl = suma(arr, function (p) { return p.impl.cost.mid; });
      var v = suma(arr, function (p) { return p.eliberat.prudent.valoare_luna.total; });
      var instr = costReuniune(arr.map(function (p) { return p.instr_lista; }), locuri).hi;
      var net = v - instr;   // valoarea eliberatului net scade deja rezerva de verificare si intretinerea
      var luni = null;
      if (arr.length && net > 0 && impl > 0) {
        luni = Math.ceil(impl / net);
        if (luni < 1) { luni = 1; }
        if (luni > IMP.luni_max_recuperare) { luni = null; }
      }
      return { cost_implementare: impl, net_lunar_prudent: net, luni: luni, automatizari: arr.length };
    }
    var recuperareTot = recuperare(rec);
    var primeleArr = rec.filter(function (p) { return p.clasa === 'incepe'; });
    var recuperareIncepe = recuperare(primeleArr);
    var primele = subtotal(primeleArr, locuri, costIntretinere);
    recuperareTot.recuperare_ore = subtotal(rec, locuri, costIntretinere).recuperare_ore;
    recuperareIncepe.recuperare_ore = primele.recuperare_ore;
    valoare.primele = primele.valoare;

    // --- cereri pierdute
    var cereriP = { aplicabil: false };
    var pv = bySel.v_cereri;
    if (pv && c.pierdute10 !== null && c.pierdute10 > 0) {
      var cl = pv.P.per === 'luna' ? 1 : SAPT_LUNA;
      var fr = c.pierdute10 / 10;
      cereriP = {
        aplicabil: true, tip: 'estimare_din_raspuns', pierdute10: c.pierdute10,
        cereri_luna: { lo: pv.vol.lo * cl, mid: pv.vol.mid * cl, hi: pv.vol.hi * cl },
        pierdute_luna: { lo: pv.vol.lo * cl * fr, mid: pv.vol.mid * cl * fr, hi: pv.vol.hi * cl * fr },
        pierdute_an: { mid: pv.vol.mid * cl * fr * 12 },
        val_client: c.val_client,
        intra_in_total: false
      };
    }

    // --- plan 30/60/90
    var blocaje = calcBlocaje(c, ps, consumat, solo, cost, valoare, economii);
    // castig mic: net intermediar sub 1,5 h/sapt si nicio automatizare din clasa incepe; intre 1,5 si 4 h/sapt: castig modest (raport normal, ton masurat)
    var CM = C.castig_mic;
    var existaIncepe = ps.some(function (p) { return p.clasa === 'incepe'; });
    // date insuficiente: munca fara volum («nu stiu» sau bifata fara detalii) nu dispare, intra in nemasurate; cand jumatate sau mai mult din munci
    // nu au volum, sau coordonarea si muncile nemasurate trec de jumatate din ore, nu se declara castig mic si nu se afirma ca automatizarea nu e urgenta
    var nemMotive = {};
    cur.r.nemasurate.forEach(function (id) { nemMotive[id] = cur.r.nemasurate_motiv[id] || 'nu_stiu'; });
    ctx.neanalizate.forEach(function (x) { nemMotive[x.id] = 'nu_stiu'; });
    var nemAll = Object.keys(nemMotive).sort();
    // o singura definitie: date insuficiente se socotesc doar pe «nu_stiu» (si pe «alta activitate» fara cifre); cele «nealese» nu intra
    var acv = acoperireVolum(c);
    var nemNs = nemAll.filter(function (id) { return nemMotive[id] === 'nu_stiu'; });
    var nAlta = acv.alta ? 1 : 0;
    var nMunci = acv.toate;
    var nFara = acv.fara;
    var DI7 = C.date_insuficiente;
    var oreCoord = suma(ps.filter(function (p) { return p.coordonare; }), function (p) { return p.ore_scalat.mid; });
    var psMas = ps.filter(function (p) { return !p.coordonare; });
    var oreMas = suma(psMas, function (p) { return p.ore_scalat.mid; });
    var oreMedie = psMas.length ? oreMas / psMas.length : 0;
    var oreNem = nemNs.length * oreMedie;
    var totalAcop = oreMas + oreCoord + oreNem;
    var pondereNec = totalAcop > 0 ? (oreCoord + oreNem) / totalAcop : (nFara ? 1 : 0);
    var dateIns = null;
    if (nMunci > 0 && nFara / nMunci >= DI7.fara_volum_pondere_min) { dateIns = 'jumatate_din_munci_fara_volum'; }
    else if (nMunci > 0 && pondereNec > DI7.coordonare_nemasurate_pondere_peste) { dateIns = 'coordonare_si_nemasurate_peste_jumatate'; }
    var castigMic = !dateIns && eliberat.intermediar.ore_sapt.total < CM.intermediar_sub && !(CM.fara_incepe && existaIncepe) && (CM.prudent_sub == null || eliberat.prudent.ore_sapt.total < CM.prudent_sub);
    var castigModest = !castigMic && !dateIns && eliberat.intermediar.ore_sapt.total < CM.castig_modest_sub;
    // factor de capacitate sub 0,5: orele declarate sunt peste dublul capacitatii firmei, deci cifrele se verifica intai, fara plan de automatizare
    var verificareCifre = plafon.factor_capacitate < C.plan_reguli.factor_capacitate_min;
    var prima = verificareCifre ? null : calcPrimaMiscare(ps, pregatire, blocaje, consumat, castigMic, constructie);
    // castig mic: fara plan de automatizare (raportul propune 2-3 retusuri mici si spune ca automatizarea nu e urgenta)
    var plan = construiestePlan(ps, rec, pregatire, c, prima, constructie, castigMic, blocaje, verificareCifre);

    // --- idei
    var idei = calcIdei(plan, bySel, c, solo);

    // --- durata
    var autSteps = plan.pasi.filter(function (s) { return s.tip === 'automatizare'; });
    var primele3 = autSteps.slice(0, 3);
    var dsp = oreConstr;
    // orele din plan sunt ale patronului (ore_diy) sub 21 de oameni, ale specialistului de la 21; saptamani = ore / ore pe saptamana ale constructorului
    var durata = {
      ore_sapt_disponibile: dsp,
      automatizari: autSteps.map(function (s) { var w = { lo: s.ore.lo / dsp, hi: s.ore.hi / dsp }; return { id: s.proces, saptamani: w, diy_saptamani: { lo: w.lo, hi: w.hi } }; }),
      primele_3: {
        procese: primele3.map(function (s) { return s.proces; }),
        saptamani: { lo: suma(primele3, function (s) { return s.ore.lo; }) / dsp, hi: suma(primele3, function (s) { return s.ore.hi; }) / dsp }
      },
      total: { saptamani: { lo: suma(autSteps, function (s) { return s.ore.lo; }) / dsp, hi: suma(autSteps, function (s) { return s.ore.hi; }) / dsp } }
    };

    var departamente = calcDepartamente(c, ps, rec, bySel, solo, marime);

    // semnal informativ fata de repere masurate
    var oreTotale = CAP.marime_medie[marime] * CAP.ore_saptamana_referinta.valoare;
    // semnale de plauzibilitate: se compara eliberatul BRUT (ce spun procentele) cu repere si cu capacitatea; cifrele nete nu se schimba
    var pctTotal = dv(eliberatBrut.intermediar.ore_sapt.total, oreTotale);
    var pctCap = dv(eliberatBrut.intermediar.ore_sapt.total, plafon.capacitate);

    var incredere = calcIncredere(c, cur, ps, solo, plafon, cost);

    var avertismente = [];
    if (plafon.depasit_capacitate) { avertismente.push({ cheie: 'plafon_capacitate', procese: plafon.procese_mari }); }
    if (plafon.depasit_ore_eu) { avertismente.push({ cheie: 'plafon_ore_eu', procese: plafon.procese_mari }); }
    if (castigMic) { avertismente.push({ cheie: 'castig_mic' }); }
    if (cost.implicit) { avertismente.push({ cheie: 'costuri_implicite' }); }
    if (ctx.neanalizate.length) { avertismente.push({ cheie: 'procese_fara_volum', procese: ctx.neanalizate.map(function (x) { return x.id; }) }); }
    if (pctTotal > CAP.reper_masurat_max.valoare) { avertismente.push({ cheie: 'peste_reper_masurat_din_ore_totale', valoare: pctTotal }); }
    if (pctCap > CAP.eliberat_max_pct_capacitate.valoare) { avertismente.push({ cheie: 'eliberat_peste_20pct_din_capacitate', valoare: pctCap }); }
    C.suprapuneri.forEach(function (pr) {
      if (bySel[pr[0]] && bySel[pr[1]]) { avertismente.push({ cheie: 'posibila_suprapunere', perechea: [pr[0], pr[1]] }); }
    });
    ctx.suprapuneri_numarate.forEach(function (pr) { avertismente.push({ cheie: 'ore_comune_numarate_o_data', perechea: [pr[0], pr[1]] }); });
    if (cost.eu_la_cost_echipa) { avertismente.push({ cheie: 'ore_patron_la_costul_echipei' }); }
    if (pregatire.date_lipsa) { avertismente.push({ cheie: 'pregatire_pe_valori_implicite' }); }
    if (ordinMarime) { avertismente.push({ cheie: 'marime_mare_ordin_de_marime' }); }
    if (specialist) { avertismente.push({ cheie: 'constructie_de_specialist', ore_sapt: oreConstr, multiplicator: mult }); }
    if (bySel.a_recrutare) { avertismente.push({ cheie: 'recrutare_ai_act_risc_ridicat' }); }
    (C.sector_avertismente[c.sector] || []).forEach(function (k) { avertismente.push({ cheie: k, sector: c.sector }); });
    ps.forEach(function (p) { if (p.P.risc >= 3 && p.recomandat) { avertismente.push({ cheie: 'verificare_umana_obligatorie', proces: p.id }); } });

    var out = {
      versiune: C.versiune,
      intrare: { sector: c.sector, marime: marime, marime_implicita: c.marime === null, solo: solo, procese: c.procese.slice() },
      constructie: constructie,
      ordin_de_marime: ordinMarime,
      pregatire: pregatire,
      cost_orar: cost,
      plafon: plafon,
      procese: ps.map(function (p) {
        return {
          id: p.id, departament: p.P.departament, unitate: p.P.unitate, clasa: p.clasa, motiv_clasa: p.motiv_clasa || null, recomandat: p.recomandat, locuri: p.locuri,
          volum: p.ore_directe ? null : { lo: p.vol.lo, mid: p.vol.mid, hi: p.vol.hi, exact: p.vol.exact, perioada: p.P.per },
          minute: { valoare: p.minute, de_la_om: p.minute_date, implicit: !p.minute_date, incredere: p.P.reper.incredere },
          cine: p.cine, cine_implicit: p.cine_implicit, mod: p.mod, mod_implicit: p.mod_implicit,
          ore_declarate_sapt: p.ore, ore_sapt: p.ore_scalat, ore_eu_sapt: p.ore_eu, ore_echipa_sapt: p.necunoscut ? { lo: 0, mid: 0, hi: 0 } : p.ore_ech, ore_necunoscut_sapt: p.necunoscut ? p.ore_ech : { lo: 0, mid: 0, hi: 0 }, ore_directe: p.ore_directe, scalat: p.scala < 0.999999,
          consumat_valoare_luna: p.consumat_valoare_luna,
          pct: { valoare: p.P.pct.valoare, incredere: p.P.pct.incredere, plafonat: !!p.P.pct.plafonat, valoare_initiala: p.P.pct.valoare_initiala || null },
          eliberat: p.eliberat,
          eliberat_brut: p.eliberat_brut,
          suprapunere: p.suprapunere || null,
          include_verificare: !!p.P.pct.include_verificare,
          implementare: p.impl,
          instrumente: p.instr.detalii,
          instrumente_luna: { lo: p.instr.lo, hi: p.instr.hi },
          instrumente_luna_in_plus: { lo: p.instr_in_plus.lo, hi: p.instr_in_plus.hi },
          recuperare_ore_independenta: p.recuperare_ore_independenta,
          intretinere: p.intretinere,
          recuperare_luni: p.recuperare_luni,
          recuperare_ore: p.recuperare_ore,
          prioritate: p.prioritate,
          dependente: p.dependente_active || [],
          complexitate: p.P.complexitate, risc: p.P.risc
        };
      }),
      neanalizate: ctx.neanalizate,
      totaluri: { consumat: consumat, eliberat: eliberat, eliberat_brut: eliberatBrut, eliberat_pct_ore_totale: pctTotal, eliberat_pct_capacitate: pctCap, primele: primele.totaluri },
      valoare: valoare,
      economii_efective: economii,
      implementare: { total: implTot, tarif_specialist: IMP.tarif_specialist, intretinere: intrTot },
      instrumente: { lista: instrRec.detalii, lunar: { lo: instrRec.lo, hi: instrRec.hi }, an: { lo: instrRec.lo * 12, hi: instrRec.hi * 12 }, curs: { EUR: GEN.curs.EUR.valoare, USD: GEN.curs.USD.valoare, USD_ipoteza: true } },
      recuperare: { toate: recuperareTot, incepe: recuperareIncepe },
      durata: durata,
      cereri_pierdute: cereriP,
      loc_idei: idei,
      prioritati: ps.slice().sort(function (a, b) { return b.prioritate.scor - a.prioritate.scor || cmpId(a.id, b.id); }).map(function (p) { return { id: p.id, scor: p.prioritate.scor, clasa: p.clasa }; }),
      blocaje: blocaje,
      departamente: departamente,
      incredere: incredere,
      castig_mic: castigMic,
      castig_modest: castigModest,
      date_insuficiente: !!dateIns,
      date_insuficiente_motiv: dateIns,
      acoperire: { munci_total: nMunci, fara_volum: nFara, nealese: nemAll.length - nemNs.length, alta_activitate: nAlta === 1, ore_masurate_sapt: oreMas, ore_coordonare_sapt: oreCoord, ore_nemasurate_estimate_sapt: oreNem, pondere_necuantificata: pondereNec },
      verificare_cifre: verificareCifre,
      rotunjire: ordinMarime ? 'jos' : 'normal',
      factor_realizare: C.factor_realizare.marimi[marime],
      prima_miscare: prima,
      plan: plan,
      avertismente: avertismente,
      nemasurate: nemAll,
      nemasurate_motive: nemMotive,
      verificare: { lipsa: cur.lipsa, ciudate: cur.ciudate }
    };
    return rotunjeste(out);
  }

  /* ------------------------------------------------------------------ subtotal pe un set de procese (ex. primele) */
  function subtotal(arr, locuri, costIntretinere) {
    var fer = C.idei.saptamani_fereastra;
    function s3(f) { return { lo: suma(arr, function (p) { return f(p).lo; }), mid: suma(arr, function (p) { return f(p).mid; }), hi: suma(arr, function (p) { return f(p).hi; }) }; }
    var elib = {}, val = {};
    SCENARII.forEach(function (s) {
      var t = suma(arr, function (p) { return p.eliberat[s].total; });
      var e = suma(arr, function (p) { return p.eliberat[s].eu; });
      var h = suma(arr, function (p) { return p.eliberat[s].echipa; });
      elib[s] = { ore_sapt: { total: t, eu: e, echipa: h }, ore_luna: { total: t * SAPT_LUNA, eu: e * SAPT_LUNA, echipa: h * SAPT_LUNA }, ore_an: { total: t * SAPT_LUNA * 12 } };
      var ve = suma(arr, function (p) { return p.eliberat[s].valoare_luna.eu; });
      var vh = suma(arr, function (p) { return p.eliberat[s].valoare_luna.echipa; });
      val[s] = { luna: { total: ve + vh, eu: ve, echipa: vh }, an: { total: (ve + vh) * 12, eu: ve * 12, echipa: vh * 12 } };
    });
    var instr = costReuniune(arr.map(function (p) { return p.instr_lista; }), locuri);
    var diy = s3(function (p) { return p.impl.ore_diy; });
    var constr = s3(function (p) { return p.impl.ore_constructie; });
    var intrSapt = suma(arr, function (p) { return p.intretinere.ore_sapt; });
    var brutS = {};
    SCENARII.forEach(function (sc) {
      var t = suma(arr, function (p) { return p.eliberat_brut[sc].total; });
      var e = suma(arr, function (p) { return p.eliberat_brut[sc].eu; });
      var h = suma(arr, function (p) { return p.eliberat_brut[sc].echipa; });
      brutS[sc] = { ore_sapt: { total: t, eu: e, echipa: h }, ore_luna: { total: t * SAPT_LUNA, eu: e * SAPT_LUNA, echipa: h * SAPT_LUNA }, ore_an: { total: t * SAPT_LUNA * 12 } };
    });
    function oraSet(sc) { var h = elib[sc].ore_sapt.total; return h > 0 ? val[sc].luna.total / SAPT_LUNA / h : costIntretinere; }
    var rec = {
      prudent: recOre(constr, elib.prudent.ore_sapt.total, leiInOre(instr.hi, oraSet('prudent'))),
      intermediar: recOre(constr, elib.intermediar.ore_sapt.total, leiInOre((instr.lo + instr.hi) / 2, oraSet('intermediar')))
    };
    var mic = elib.intermediar.ore_sapt.total < C.castig_mic.intermediar_sub && !(C.castig_mic.fara_incepe && arr.some(function (p) { return p.clasa === 'incepe'; })) && (C.castig_mic.prudent_sub == null || elib.prudent.ore_sapt.total < C.castig_mic.prudent_sub);
    return {
      recuperare_ore: rec,
      valoare: { eliberat: val },
      totaluri: {
        procese: arr.map(function (p) { return p.id; }),
        eliberat: elib,
        eliberat_brut: brutS,
        ore_constructie: constr,
        ore_diy: diy,
        ore_specialist: s3(function (p) { return p.impl.ore; }),
        cost_specialist: s3(function (p) { return p.impl.cost; }),
        instrumente: { lista: instr.detalii, lunar: { lo: instr.lo, hi: instr.hi } },
        intretinere: { ore_sapt: intrSapt, ore_luna: intrSapt * SAPT_LUNA, valoare_luna: intrSapt * SAPT_LUNA * costIntretinere },
        recuperare_ore: rec,
        castig_mic: mic
      }
    };
  }

  /* ------------------------------------------------------------------ prima miscare */
  function calcPrimaMiscare(ps, pregatire, blocaje, consumat, castigMic, constructie) {
    var disp = constructie.ore_sapt;
    var fara = !!castigMic;   // castig mic: nicio prima miscare de automatizare
    var PM = C.prima_miscare;
    var recom = ps.filter(function (p) { return p.recomandat; });
    function dupaScorDesc(a, b) { return b.prioritate.scor - a.prioritate.scor || cmpId(a.id, b.id); }
    function dependentii(id) {
      return recom.filter(function (x) {
        return x.id !== id && x.P.dependente.some(function (d) { return (d.tip === 'proces' && d.id === id) || (d.tip === 'oricare' && d.ids.indexOf(id) >= 0); });
      }).map(function (x) { return x.id; });
    }
    function rezultat(tip, proces, motiv, ore, deb, dupa, extra) {
      var o = { tip: tip, proces: proces, motiv: motiv, blocaj: null, fundatie: null, ore_estimate: { lo: ore.lo, hi: ore.hi }, deblocheaza: deb, eliberat_dupa_sapt: dupa };
      if (extra) { for (var k in extra) { if (hasOwn(extra, k)) { o[k] = extra[k]; } } }
      return o;
    }
    // eliberat NET (dupa rezerva de verificare si intretinere); brutul, rezerva si intretinerea sunt alaturate
    function dupaNet(p, sapt) {
      var d = p.eliberat.intermediar.deduceri;
      return { sapt: sapt, ore_sapt: p.eliberat.intermediar.total, ore_sapt_brut: p.eliberat_brut.intermediar.total, intretinere_sapt: d.intretinere_sapt, rezerva_verificare_sapt: d.rezerva_verificare_sapt };
    }
    function automatizare(p, motiv) {
      // ore_estimate = orele de constructie ale planului (patron sub 21 de oameni, specialist de la 21); costul specialistului ramane separat
      return rezultat('automatizare', p.id, motiv, p.impl.ore_constructie, dependentii(p.id), dupaNet(p, p.impl.ore_constructie.mid / disp));
    }
    // a) automatizare din incepe care se recupereaza
    var a = fara ? null : ps.filter(function (p) { return p.clasa === 'incepe' && p.motiv_clasa === 'recuperare_sub_39_sapt'; }).sort(dupaScorDesc)[0];
    // prima miscare trebuie sa ajute omul care duce cel mai mult: daca blocajul 1 tine de patron si patronul duce peste jumatate din ore,
    // prima miscare e delegarea (automatizarea alesa urmeaza imediat daca exista), in afara de cazul in care automatizarea il elibereaza cel putin 0,5 h/sapt
    var DI = PM.delegare_inainte_de_automatizare;
    var top0 = blocaje.top3[0];
    var totOre = consumat.ore_sapt.mid;
    var patronDuce = !!(top0 && DI.blocaje.indexOf(top0.id) >= 0 && totOre > 0 && consumat.ore_sapt.eu / totOre > DI.pondere_ore_proprietar_peste);
    if (!a && patronDuce) {
      var debP = recom.filter(function (p) { return p.cine === 'eu' && !p.coordonare && p.id !== 'k_coordonare'; }).map(function (p) { return p.id; });
      return rezultat('delegare', null, top0.id, PM.ore_delegare, debP, null, { blocaj: top0.id, motiv_delegare: 'blocajul_principal_tine_de_patron' });
    }
    if (a) {
      if (patronDuce && a.eliberat.intermediar.eu < DI.eliberat_proprietar_sub) {
        var debD = recom.filter(function (p) { return p.cine === 'eu' && !p.coordonare && p.id !== 'k_coordonare'; }).map(function (p) { return p.id; });
        return rezultat('delegare', null, top0.id, PM.ore_delegare, debD, null,
          { blocaj: top0.id, urmeaza: { tip: 'automatizare', proces: a.id, motiv: 'incepe_recuperare_sub_39_sapt', eliberat_proprietar_sapt: a.eliberat.intermediar.eu }, motiv_delegare: 'automatizarea_alesa_elibereaza_putin_patronul' });
      }
      return automatizare(a, 'incepe_recuperare_sub_39_sapt');
    }
    // b) reorganizarea procesului cu cel mai mare eliberat intermediar
    // la castig mic reorganizarea se justifica doar prin risc (incident documentat sau risc de la 2 in sus), iar sub 0,5 h net nu se promite nicio eliberare
    var b = recom.filter(function (p) { return p.clasa === 'reorganizeaza' && (!castigMic || p.motiv_clasa === 'incident_fara_proceduri' || p.P.risc >= 2); })
      .sort(function (x, y) { return y.eliberat.intermediar.total - x.eliberat.intermediar.total || cmpId(x.id, y.id); })[0];
    if (b) {
      var ro = IMP.reorganizare_ore;
      var dupaB = castigMic && b.eliberat.intermediar.total < 0.5 ? null : dupaNet(b, ((ro.lo + ro.hi) / 2 + b.impl.ore_constructie.mid) / disp);
      return rezultat('reorganizare', b.id, b.motiv_clasa, ro, [b.id].concat(dependentii(b.id)), dupaB);
    }
    // c) fundatia
    // (nu se alege fundatie generala pe valori implicite: fara raspunsuri despre pregatire, motivul e date_lipsa)
    // fundatia generala e prima miscare doar la pregatire sub 50 si daca deblocheaza macar un proces care se recupereaza
    var debloc = recom.filter(function (p) { return p.recuperare_ore.intermediar !== null; }).map(function (p) { return p.id; });
    if ((recom.length || blocaje.top3.length || ps.length) && pregatire.scor < PM.fundatie_generala_scor_sub && !pregatire.date_lipsa && debloc.length) {
      return rezultat('fundatie', null, 'pregatire_scazuta', IMP.fundatie_ore, debloc, null, { fundatie: 'general' });
    }
    var fp = recom.filter(function (p) { return p.recuperare_ore.intermediar !== null && (p.dependente_active || []).some(function (d) { return d.tip === 'fundatie'; }); }).sort(dupaScorDesc);
    if (fp.length) {
      var fid = fp[0].dependente_active.filter(function (d) { return d.tip === 'fundatie'; })[0].id;
      var cfg = fid === 'baza_raspunsuri' ? IMP.baza_raspunsuri_ore : IMP.surse_date_ore;
      var deb = fp.filter(function (p) { return p.dependente_active.some(function (d) { return d.tip === 'fundatie' && d.id === fid; }); }).map(function (p) { return p.id; });
      return rezultat('fundatie', null, 'dependenta_de_fundatie', cfg, deb, null, { fundatie: fid });
    }
    // automatizare pentru siguranta (incident documentat, fara recuperare rapida)
    var s = fara ? null : ps.filter(function (p) { return p.clasa === 'incepe' && p.motiv_clasa === 'pentru_siguranta' && p.recuperare_ore.intermediar.mid < C.plan_reguli.recuperare_plan_sub_sapt; })[0];
    if (s) { return automatizare(s, 'pentru_siguranta'); }
    // d) delegare / directie dupa blocajul principal
    // (o munca repetata facuta deja de echipa nu se «preda»: se trece la urmatorul blocaj)
    var top = blocaje.top3.filter(function (b) {
      if (b.id !== 'munca_repetata' || !b.dovada || !b.dovada.proces) { return true; }
      var pr = ps.filter(function (p) { return p.id === b.dovada.proces; })[0];
      return !(pr && pr.cine === 'echipa');
    })[0];
    if (top && top.id === 'informatie_imprastiata') {
      // informatia nu se gaseste: prima miscare e completarea si ordonarea ei (nu o directie), cu ore estimate
      return rezultat('fundatie', null, 'informatie_imprastiata', IMP.fundatie_ore, recom.map(function (p) { return p.id; }), null, { fundatie: 'general', blocaj: top.id });
    }
    if (top) {
      var deleg = PM.blocaje_delegare.indexOf(top.id) >= 0;
      var deb2 = [];
      if (top.id === 'munca_repetata' && top.dovada && top.dovada.proces) { deb2 = [top.dovada.proces]; }
      else if (top.id === 'dependenta_de_tine' || top.id === 'coordonare_prin_tine') {
        deb2 = recom.filter(function (p) { return p.cine === 'eu' && !p.coordonare && p.id !== 'k_coordonare'; }).map(function (p) { return p.id; });
      }
      return rezultat(deleg ? 'delegare' : 'directie', top.id === 'munca_repetata' && top.dovada ? top.dovada.proces : null, top.id, deleg ? PM.ore_delegare : PM.ore_directie, deb2, null, { blocaj: top.id });
    }
    // ultima solutie: prima automatizare din plan, fara recuperare sub 39 de saptamani
    // (coordonarea nu poate fi prima automatizare: cere cel putin una pornita inainte)
    var f = fara ? null : recom.filter(function (p) { return p.id !== 'k_coordonare' && p.recuperare_ore.intermediar !== null && p.recuperare_ore.intermediar.mid < C.plan_reguli.recuperare_plan_sub_sapt && p.motiv_clasa !== 'masoara_intai'; }).sort(dupaScorDesc)[0];
    if (f) { return automatizare(f, 'fara_recuperare_sub_39_sapt'); }
    return null;
  }

  /* ------------------------------------------------------------------ plan */
  function construiestePlan(ps, rec, pregatire, c, prima, constructie, castigMic, blocaje, verificareCifre) {
    var byId = {};
    ps.forEach(function (p) { byId[p.id] = p; });
    var disp = constructie.ore_sapt;
    if (castigMic || verificareCifre) {
      return { ore_sapt: disp, constructor: constructie.constructor, castig_mic: !!castigMic, verificare_cifre: !!verificareCifre, fundatie_prima_etapa: false, total_sapt: 0, pasi: [], etape: { '30': [], '60': [], '90': [], peste_90: [] }, etape_repere: { '30': [], '60': [], '90': [], peste_90: [] }, de_reluat: [], de_masurat: rec.filter(function (p) { return p.motiv_clasa === 'masoara_intai'; }).map(function (p) { return { proces: p.id, saptamani_masurare: C.plan_reguli.masoara_sapt, recuperare_intermediar_sapt: p.recuperare_ore.intermediar ? p.recuperare_ore.intermediar.mid : null }; }) };
    }
    // in planul pe saptamani intra doar automatizarile cu recuperare intermediara sub 52 de saptamani (si ce se aduce pentru ele ca dependenta);
    // restul apare ca «de reluat la urmatorul diagnostic»; ce trece doar la intermediar (masoara_intai) are doua saptamani de masurat, apoi decizia
    var PLR = C.plan_reguli;
    function eligibil(p) {
      var r = p.recuperare_ore.intermediar;
      return !!r && r.mid < PLR.recuperare_plan_sub_sapt && p.motiv_clasa !== 'masoara_intai';
    }
    function programeazaTop(p) { if (p && eligibil(p)) { programeaza(p.id); } }
    var RP = IMP.repere_automatizare.lista;
    var pasi = [];
    var chei = {};
    var vizitat = {};
    var cum = 0;         // ore cumulate (mid), ale patronului
    var ultima = 0;      // ultima saptamana afisata (numar intreg)
    var nrRepere = 0;
    function mid3(o) { return { lo: o.lo, mid: (o.lo + o.hi) / 2, hi: o.hi }; }
    function scal(o, f) { return { lo: o.lo * f, mid: o.mid * f, hi: o.hi * f }; }
    function etapaDe(sfarsit) { return sfarsit <= IMP.zile_etapa[30] ? 30 : (sfarsit <= IMP.zile_etapa[60] ? 60 : (sfarsit <= IMP.zile_etapa[90] ? 90 : 'peste_90')); }
    function reper(cheie, id, ore, pct, parte, din) {
      var start = cum / disp;
      cum += ore.mid;
      var sfarsit = cum / disp;
      // saptamani afisate: intregi, consecutive, fara suprapunere (un reper scurt nu imparte saptamana cu cel dinainte)
      var de = ultima + 1;
      var pana = Math.max(de, Math.ceil(sfarsit - 1e-9));
      ultima = pana;
      nrRepere++;
      return { cheie: cheie, id: id, pct: pct, parte: parte, din: din, ore: ore, start_sapt: start, sfarsit_sapt: sfarsit, etapa: etapaDe(sfarsit), sapt_de: de, sapt_pana: pana };
    }
    // un pas = unul sau mai multe repere; reperele stau in etapa in care se termina
    function pas(cheie, tip, proces, ore, clasa, opt) {
      opt = opt || {};
      var lista = opt.repere || [{ id: tip, pct: 1 }];
      var repere = [];
      lista.forEach(function (rp) {
        var o = lista.length === 1 ? ore : scal(ore, rp.pct);
        var rc = lista.length === 1 ? cheie : cheie + ':' + rp.id;
        // prima etapa nu ramane goala: primul reper al planului, daca depaseste prima etapa, se taie la 4 saptamani
        var limita = Math.floor(IMP.zile_etapa[30]) * disp;
        if (nrRepere === 0 && o.mid > IMP.zile_etapa[30] * disp) {
          var f = limita / o.mid;
          repere.push(reper(rc + ':1', rp.id, scal(o, f), rp.pct * f, 1, 2));
          repere.push(reper(rc + ':2', rp.id, scal(o, 1 - f), rp.pct * (1 - f), 2, 2));
        } else {
          repere.push(reper(rc, rp.id, o, rp.pct, 1, 1));
        }
      });
      var prim = repere[0], ult = repere[repere.length - 1];
      chei[cheie] = true;
      pasi.push({
        cheie: cheie, tip: tip, proces: proces, clasa: clasa || null, ore: ore, ore_specialist: opt.ore_specialist || null, cost_specialist: opt.cost_specialist || null,
        start_sapt: prim.start_sapt, sfarsit_sapt: ult.sfarsit_sapt, etapa: ult.etapa, sapt_de: prim.sapt_de, sapt_pana: ult.sapt_pana,
        repere: repere, dupa: opt.dupa || [], adus_pentru: opt.adus_pentru || null
      });
    }
    function fundatieVirtuala(id, cfg, parinte) {
      if (vizitat['f:' + id]) { return; }
      vizitat['f:' + id] = true;
      pas('fundatie:' + id, 'fundatie', null, mid3(cfg), null, { adus_pentru: parinte });
    }
    function programeaza(id, parinte) {
      if (vizitat[id]) { return; }
      var p = byId[id];
      if (!p || p.clasa === 'nu_merita') { return; }
      // niciun pas de automatizare daca recuperarea intermediara nu exista (nu se achita in doi ani)
      if (p.recuperare_ore.intermediar === null) { return; }
      vizitat[id] = true;
      var dupa = [];
      var blocat = false;
      if (vizitat['rg:' + id]) { dupa.push('reorganizeaza:' + id); }
      (p.dependente_active || []).forEach(function (d) {
        if (d.tip === 'proces') {
          programeaza(d.id, id);
          if (chei['automatizeaza:' + d.id]) { dupa.push('automatizeaza:' + d.id); }
          else if (byId[d.id] && byId[d.id].clasa !== 'nu_merita') { blocat = true; }   // sursa nu are pas de automatizare (nu se recupereaza): nici dependentul nu se programeaza
        }
        else if (d.tip === 'oricare') {
          // e destula o singura sursa: daca una e deja in plan, nu se mai aduce alta
          var deja = d.ids.filter(function (i) { return chei['automatizeaza:' + i]; })[0];
          if (!deja) {
            for (var q = 0; q < d.ids.length && !deja; q++) {
              if (byId[d.ids[q]] && byId[d.ids[q]].clasa !== 'nu_merita') { programeaza(d.ids[q], id); if (chei['automatizeaza:' + d.ids[q]]) { deja = d.ids[q]; } }
            }
          }
          if (deja) { dupa.push('automatizeaza:' + deja); } else { blocat = true; }
        }
        else if (d.tip === 'minim_o_automatizare') {
          if (!pasi.some(function (s) { return s.tip === 'automatizare'; })) {
            var alt = ps.filter(function (x) { return x.id !== id && x.clasa !== 'nu_merita' && x.id !== 'k_coordonare'; })
              .sort(function (a, b) { return b.prioritate.scor - a.prioritate.scor || cmpId(a.id, b.id); })[0];
            if (alt) { programeaza(alt.id, id); }
          }
          var prima1 = pasi.filter(function (s) { return s.tip === 'automatizare'; })[0];
          if (prima1) { dupa.push(prima1.cheie); } else { blocat = true; }   // coordonarea nu se automatizeaza singura: nu are dupa ce
        }
        else if (d.tip === 'fundatie') {
          fundatieVirtuala(d.id, d.id === 'baza_raspunsuri' ? IMP.baza_raspunsuri_ore : IMP.surse_date_ore, id);
          if (chei['fundatie:' + d.id]) { dupa.push('fundatie:' + d.id); }
        }
      });
      if (blocat) { return; }
      // orele din plan sunt ale patronului (ore_diy); orele de specialist stau doar ca referinta de cost
      pas('automatizeaza:' + id, 'automatizare', id, p.impl.ore_constructie, p.clasa, { repere: RP, dupa: dupa, adus_pentru: parinte || null, ore_specialist: p.impl.ore, cost_specialist: p.impl.cost });
    }
    function dupaScor(cl) {
      return ps.filter(function (p) { return p.clasa === cl; }).sort(function (a, b) { return b.prioritate.scor - a.prioritate.scor || cmpId(a.id, b.id); });
    }
    var fundatie = pregatire.scor < C.pregatire.praguri.sus && !pregatire.date_lipsa;
    function reorganizeaza(p) {
      if (vizitat['rg:' + p.id]) { return; }
      vizitat['rg:' + p.id] = true;
      pas('reorganizeaza:' + p.id, 'reorganizare', p.id, mid3(IMP.reorganizare_ore), 'reorganizeaza');
    }
    function fundatieGenerala() {
      if (vizitat['f:general']) { return; }
      vizitat['f:general'] = true;
      pas('fundatie:general', 'fundatie', null, mid3(IMP.fundatie_ore));
    }
    // planul incepe cu prima miscare
    if (prima) {
      if (prima.tip === 'automatizare') { programeaza(prima.proces); }
      else if (prima.tip === 'reorganizare') { reorganizeaza(byId[prima.proces]); }
      else if (prima.tip === 'fundatie') {
        if (prima.fundatie === 'general') { fundatieGenerala(); }
        else { fundatieVirtuala(prima.fundatie, prima.fundatie === 'baza_raspunsuri' ? IMP.baza_raspunsuri_ore : IMP.surse_date_ore); }
      } else { pas(prima.tip + ':' + prima.motiv, prima.tip, prima.proces, mid3(prima.ore_estimate)); }
      // delegarea vine prima, automatizarea alesa urmeaza imediat (sau in paralel, in aceeasi etapa)
      if (prima.urmeaza && prima.urmeaza.tip === 'automatizare') { programeaza(prima.urmeaza.proces); }
    }
    if (fundatie) { fundatieGenerala(); }
    var reorg = dupaScor('reorganizeaza');
    reorg.forEach(reorganizeaza);
    dupaScor('incepe').forEach(programeazaTop);
    dupaScor('dupa_fundatie').forEach(programeazaTop);
    reorg.forEach(programeazaTop);
    dupaScor('mai_tarziu').forEach(programeazaTop);
    // nu e castig mic, dar niciun pas nu a intrat in plan (nicio automatizare nu se recupereaza): pasi fara automatizare
    var faraAut = !pasi.some(function (s) { return s.tip === 'automatizare'; });
    if (faraAut) {
      // reorganizarea procesului cu cel mai mare eliberat, procedurile puse in ordine si delegarea dupa blocajul principal
      var reo = rec.filter(function (p) { return p.id !== 'k_coordonare'; }).sort(function (x, y) { return y.eliberat.intermediar.total - x.eliberat.intermediar.total || cmpId(x.id, y.id); })[0];
      if (reo) { reorganizeaza(reo); }
      fundatieGenerala();
      // o munca repetata facuta deja de echipa nu se «preda» (aceeasi regula ca la prima miscare)
      var bd = (blocaje && blocaje.top3 || []).filter(function (b) {
        if (C.prima_miscare.blocaje_delegare.indexOf(b.id) < 0) { return false; }
        if (b.id === 'munca_repetata' && b.dovada && b.dovada.proces && byId[b.dovada.proces] && byId[b.dovada.proces].cine === 'echipa') { return false; }
        return true;
      })[0];
      if (bd && !chei['delegare:' + bd.id]) { pas('delegare:' + bd.id, 'delegare', null, mid3(C.prima_miscare.ore_delegare)); }
    }
    // etapa = unde se termina fiecare reper; un pas apare in etapele in care se termina cel putin un reper al lui
    var etape = { '30': [], '60': [], '90': [], peste_90: [] };
    var etapeRepere = { '30': [], '60': [], '90': [], peste_90: [] };
    pasi.forEach(function (s) {
      s.repere.forEach(function (r) {
        etapeRepere[String(r.etapa)].push(r.cheie);
        if (etape[String(r.etapa)].indexOf(s.cheie) < 0) { etape[String(r.etapa)].push(s.cheie); }
      });
    });
    var deReluat = [], deMasurat = [];
    rec.forEach(function (p) {
      if (chei['automatizeaza:' + p.id] || p.id === 'k_coordonare') { return; }
      if (p.motiv_clasa === 'masoara_intai') { deMasurat.push({ proces: p.id, saptamani_masurare: PLR.masoara_sapt, recuperare_intermediar_sapt: p.recuperare_ore.intermediar ? p.recuperare_ore.intermediar.mid : null }); return; }
      var r = p.recuperare_ore.intermediar;
      deReluat.push({ proces: p.id, motiv: r === null ? 'fara_recuperare' : (r.mid >= PLR.recuperare_plan_sub_sapt ? 'recuperare_peste_52_sapt' : 'dependenta_neindeplinita'), recuperare_intermediar_sapt: r ? r.mid : null });
    });
    return { ore_sapt: disp, constructor: constructie.constructor, castig_mic: false, verificare_cifre: false, fara_automatizare: faraAut, fundatie_prima_etapa: fundatie, total_sapt: cum / disp, pasi: pasi, etape: etape, etape_repere: etapeRepere, de_reluat: deReluat, de_masurat: deMasurat };
  }

  function calcIdei(plan, bySel, c, solo) {
    var chei = c.idei.filter(function (x) { return x !== 'nimic'; });
    var in90 = plan.pasi.filter(function (s) { return s.tip === 'automatizare' && s.etapa !== 'peste_90'; });
    var fer = C.idei.saptamani_fereastra;
    var disp = {};
    ['prudent', 'intermediar'].forEach(function (s) {
      disp[s] = suma(in90, function (st) { return bySel[st.proces].eliberat[s].eu; }) * fer;
    });
    var lista = chei.map(function (i) {
      var o = C.idei[i].valoare;
      return { id: i, ore: { lo: o.lo, mid: (o.lo + o.hi) / 2, hi: o.hi } };
    }).sort(function (a, b) { return a.ore.mid - b.ore.mid || cmpId(a.id, b.id); });
    var acc = { prudent: 0, intermediar: 0 };
    var res = lista.map(function (x) {
      var o = { id: x.id, ore: x.ore };
      ['prudent', 'intermediar'].forEach(function (s) {
        if (acc[s] + x.ore.mid <= disp[s]) { acc[s] += x.ore.mid; o['incape_' + s] = true; } else { o['incape_' + s] = false; }
      });
      return o;
    });
    return {
      ore_eu_90_zile: disp,
      idei: res,
      incap: { prudent: res.filter(function (x) { return x.incape_prudent; }).length, intermediar: res.filter(function (x) { return x.incape_intermediar; }).length },
      total_idei: res.length,
      automatizari_in_90_zile: in90.map(function (s) { return s.proces; })
    };
  }

  /* ------------------------------------------------------------------ departamente */
  function calcDepartamente(c, ps, rec, bySel, solo, marime) {
    var DP = C.departamente;
    var semnale = {};
    L.departamente.forEach(function (d) { semnale[d] = []; });
    function semn(dep, tip, cheie) { if (semnale[dep]) { semnale[dep].push({ tip: tip, cheie: cheie }); } }
    c.idei.forEach(function (i) { (DP.idei[i] || []).forEach(function (d) { semn(d, 'idee', i); }); });
    c.extern.forEach(function (e) { (DP.extern[e] || []).forEach(function (d) { semn(d, 'extern', e); }); });
    c.incidente.forEach(function (inc) {
      var lista = PR.urgenta.incident_procese[inc] || [];
      var deps = {};
      lista.forEach(function (pid) { deps[C.procese[pid].departament] = true; });
      Object.keys(deps).forEach(function (d) { semn(d, 'incident', inc); });
    });
    if (c.directie === 'luni' || c.directie === 'nu_tin_minte') { semn('strategie', 'directie', c.directie); }
    if (c.scop === 'nu_stiu') { semn('strategie', 'scop', 'nu_stiu'); }
    c.frane.forEach(function (f) { if (DP.frane_strategie.indexOf(f) >= 0) { semn('strategie', 'frana', f); } });

    return L.departamente.map(function (d) {
      var mine = ps.filter(function (p) { return p.P.departament === d; });
      var recd = mine.filter(function (p) { return p.recomandat; });
      var eu = suma(mine, function (p) { return p.ore_eu.mid; });
      var ech = suma(mine, function (p) { return p.necunoscut ? 0 : p.ore_ech.mid; });
      var nec = suma(mine, function (p) { return p.necunoscut ? p.ore_ech.mid : 0; });
      var tot = eu + ech + nec;
      var elib = suma(recd, function (p) { return p.eliberat.intermediar.total; });
      var sem = semnale[d];
      var motive = [];
      var scor = 0;
      var stare;
      if (mine.length) {
        var pEl = min2(1, elib / 4);
        var rap = min2(1, dv(elib, tot) / 0.5);
        var pCons = min2(1, tot / 8);
        var pSem = sem.length ? 1 : 0;
        scor = 45 * pEl + 25 * rap + 15 * pCons + 15 * pSem;
        if (pEl >= 0.5) { motive.push('ore_eliberate_mari'); }
        if (rap >= 0.5) { motive.push('pondere_eliberata_buna'); }
        if (pCons >= 0.5) { motive.push('ore_consumate_mari'); }
        if (pSem) { motive.push('semnal_declarat'); }
        var sh = dv(eu, tot);
        stare = solo ? 'tu' : nec > 0 ? 'neconfirmat' : (sh >= DP.stare_prag_tu ? 'tu' : (sh <= DP.stare_prag_echipa ? 'echipa' : 'impartit'));
      } else if (sem.length) {
        scor = min2(60, 25 * sem.length);
        motive.push('gol_declarat');
        // un semnal (incident, idee, directie) nu dovedeste ca nimeni nu face munca: ramane neanalizat
        stare = 'neanalizat';
        if (d === 'strategie' && (c.directie === 'saptamana' || c.directie === 'luna')) { stare = 'tu'; }
      } else if (d === 'strategie' && (c.directie === 'saptamana' || c.directie === 'luna')) {
        stare = 'tu';
        scor = 10;
        motive.push('directie_recenta');
      } else {
        stare = 'neanalizat';
      }
      return {
        id: d,
        ore_consumate_sapt: { total: tot, eu: eu, echipa: ech, necunoscut: nec },
        ore_eliberate_sapt: elib,
        scor: min2(100, scor),
        motive: motive,
        semnale: sem,
        stare: stare,
        procese: mine.map(function (p) { return p.id; })
      };
    });
  }

  /* ------------------------------------------------------------------ blocaje */
  function calcBlocaje(c, ps, consumat, solo, cost, valoare, economii) {
    var out = [];
    function push(id, scor, dovada, atoms) {
      scor = Math.min(100, Math.round(scor));
      if (scor >= C.blocaje.scor_minim && atoms.length) { out.push({ id: id, scor: scor, dovada: dovada, atoms: atoms }); }
    }
    var tot = consumat.ore_sapt.mid;
    var has = function (arr, x) { return arr.indexOf(x) >= 0; };
    var psIds = ps.map(function (p) { return p.id; });

    if (!solo && tot > 0) {
      var share = dv(consumat.ore_sapt.eu, tot);
      var atoms = [], pts = 0, dov = {};
      if (share >= 0.3) { pts += 70 * share; atoms.push('cine:eu'); dov.ore_eu_pct = Math.round(share * 100); }
      if (has(c.opriri, 'decizii')) { pts += 15; atoms.push('opriri:decizii'); dov.opriri = ['decizii']; }
      if (consumat.ore_sapt.eu >= 15) { pts += 15; atoms.push('ore_eu:15+'); dov.ore_eu_sapt = consumat.ore_sapt.eu; }
      push('dependenta_de_tine', pts, dov, atoms);
    }
    // munca repetata: procesul cel mai mare (fara coordonare)
    var repet = ps.filter(function (p) { return !p.coordonare; }).sort(function (a, b) { return b.ore_scalat.mid - a.ore_scalat.mid || cmpId(a.id, b.id); })[0];
    if (repet && repet.ore_scalat.mid >= 2) {
      push('munca_repetata', 100 * repet.ore_scalat.mid / 8, { proces: repet.id, ore_sapt: repet.ore_scalat.mid }, ['procese:' + repet.id]);
    }
    // cereri care se racesc
    (function () {
      var pts = 0, atoms = [], dov = {};
      if (has(c.incidente, 'cerere_uitata')) { pts += 35; atoms.push('incidente:cerere_uitata'); dov.incidente = ['cerere_uitata']; }
      if (c.raspuns_cereri === 'maine') { pts += 30; atoms.push('raspuns_cereri:maine'); dov.raspuns_cereri = 'maine'; }
      else if (c.raspuns_cereri === 'nustiu') { pts += 20; atoms.push('raspuns_cereri:nustiu'); dov.raspuns_cereri = 'nustiu'; }
      else if (c.raspuns_cereri === 'zi') { pts += 10; atoms.push('raspuns_cereri:zi'); dov.raspuns_cereri = 'zi'; }
      if (c.pierdute10 !== null && c.pierdute10 > 0) { pts += c.pierdute10 * 6; atoms.push('pierdute10:' + c.pierdute10); dov.pierdute10 = c.pierdute10; }
      if (has(c.opriri, 'raspunsuri')) { pts += 15; atoms.push('opriri:raspunsuri'); dov.opriri = (dov.opriri || []).concat(['raspunsuri']); }
      if (has(c.opriri, 'oferte')) { pts += 10; atoms.push('opriri:oferte'); dov.opriri = (dov.opriri || []).concat(['oferte']); }
      push('cereri_care_se_racesc', pts, dov, atoms);
    })();
    // bani blocati
    (function () {
      var pts = 0, atoms = [], dov = {};
      if (has(c.incidente, 'factura_neincasata')) { pts += 45; atoms.push('incidente:factura_neincasata'); dov.incidente = ['factura_neincasata']; }
      if (has(c.opriri, 'facturi')) { pts += 25; atoms.push('opriri:facturi'); dov.opriri = ['facturi']; }
      if (has(psIds, 'a_incasari')) { pts += 15; atoms.push('procese:a_incasari'); dov.procese = ['a_incasari']; }
      else if (has(psIds, 'a_facturi_emise')) { pts += 10; atoms.push('procese:a_facturi_emise'); dov.procese = ['a_facturi_emise']; }
      if (atoms.length === 1 && atoms[0].indexOf('procese:') === 0) { pts = 0; }
      push('bani_blocati', pts, dov, atoms);
    })();
    // informatie imprastiata
    (function () {
      var pts = 0, atoms = [], dov = {};
      var m = { cap: 40, hartii: 40, foldere: 25, programe_nelegate: 30 };
      if (c.info_loc && m[c.info_loc]) { pts += m[c.info_loc]; atoms.push('info_loc:' + c.info_loc); dov.info_loc = c.info_loc; }
      if (has(c.incidente, 'informatie_negasita')) { pts += 30; atoms.push('incidente:informatie_negasita'); dov.incidente = ['informatie_negasita']; }
      if (c.proceduri === 'nu') { pts += 15; atoms.push('proceduri:nu'); dov.proceduri = 'nu'; }
      else if (c.proceduri === 'cateva') { pts += 5; atoms.push('proceduri:cateva'); dov.proceduri = 'cateva'; }
      // raspunsurile pozitive conteaza: informatiile intr-un program si pasii scrisi scad scorul, ca o singura intamplare sa nu faca blocaj din ele
      pts = max2(0, pts - (c.info_loc === 'program' ? C.blocaje.pozitiv_info_program : 0) - (c.proceduri === 'da' ? C.blocaje.pozitiv_proceduri_da : 0));
      push('informatie_imprastiata', pts, dov, atoms);
    })();
    // greseli care scapa
    (function () {
      var pts = 0, atoms = [], dov = {};
      var inc = c.incidente.filter(function (x) { return ['oferta_gresita', 'termen_ratat', 'material_gresit', 'comanda_gresita'].indexOf(x) >= 0; });
      inc.forEach(function (x) { pts += 25; atoms.push('incidente:' + x); });
      if (inc.length) { dov.incidente = inc; }
      if (has(c.opriri, 'verificari')) { pts += 20; atoms.push('opriri:verificari'); dov.opriri = ['verificari']; }
      if (has(psIds, 'q_verificare') && atoms.length) { pts += 5; atoms.push('procese:q_verificare'); dov.procese = ['q_verificare']; }
      push('greseli_care_scapa', pts, dov, atoms);
    })();
    // idei amanate
    (function () {
      var idei = c.idei.filter(function (x) { return x !== 'nimic'; });
      if (!idei.length) { return; }
      var pts = Math.min(50, idei.length * 12), atoms = [], dov = { idei: idei };
      idei.forEach(function (i) { atoms.push('idei:' + i); });
      if (has(c.frane, 'timp')) { pts += 20; atoms.push('frane:timp'); dov.frane = ['timp']; }
      if (has(c.frane, 'neterminat')) { pts += 15; atoms.push('frane:neterminat'); dov.frane = (dov.frane || []).concat(['neterminat']); }
      push('idei_amanate', pts, dov, atoms);
    })();
    // competente lipsa
    (function () {
      var pts = 0, atoms = [], dov = {};
      if (has(c.frane, 'cum')) { pts += 35; atoms.push('frane:cum'); dov.frane = ['cum']; }
      if (has(c.frane, 'om')) { pts += 25; atoms.push('frane:om'); dov.frane = (dov.frane || []).concat(['om']); }
      if (has(c.frane, 'valideaza')) { pts += 10; atoms.push('frane:valideaza'); dov.frane = (dov.frane || []).concat(['valideaza']); }
      var ext = c.extern.filter(function (x) { return x !== 'nimic'; });
      if (ext.length && atoms.length) { pts += Math.min(24, ext.length * 8); ext.forEach(function (x) { atoms.push('extern:' + x); }); dov.extern = ext; }
      push('competente_lipsa', pts, dov, atoms);
    })();
    // fara directie
    (function () {
      var pts = 0, atoms = [], dov = {};
      if (c.directie === 'nu_tin_minte') { pts += 70; atoms.push('directie:nu_tin_minte'); dov.directie = 'nu_tin_minte'; }
      else if (c.directie === 'luni') { pts += 45; atoms.push('directie:luni'); dov.directie = 'luni'; }
      if (c.scop === 'nu_stiu') { pts += 25; atoms.push('scop:nu_stiu'); dov.scop = 'nu_stiu'; }
      if (atoms.length && has(c.frane, 'valideaza')) { pts += 10; atoms.push('frane:valideaza'); dov.frane = ['valideaza']; }
      push('fara_directie', pts, dov, atoms);
    })();
    // coordonare prin tine
    (function () {
      if (solo || !c.coord || !(c.coord.ore > 0)) { return; }
      var pts = Math.min(60, c.coord.ore * 5), atoms = ['coord:ore'], dov = { coord_ore_sapt: c.coord.ore };
      if (has(c.opriri, 'decizii')) { pts += 15; atoms.push('opriri:decizii'); dov.opriri = ['decizii']; }
      if (has(c.opriri, 'verificari')) { pts += 10; atoms.push('opriri:verificari'); dov.opriri = (dov.opriri || []).concat(['verificari']); }
      push('coordonare_prin_tine', pts, dov, atoms);
    })();
    // cheltuiala externa
    (function () {
      var ext = c.extern.filter(function (x) { return x !== 'nimic'; });
      if (!ext.length) { return; }
      var pts = Math.min(45, ext.length * 15), atoms = [], dov = { extern: ext };
      ext.forEach(function (x) { atoms.push('extern:' + x); });
      if (economii) {
        var m = economii.suma_luna.mid;
        if (m >= 2000) { pts += 40; } else if (m >= 500) { pts += 20; }
        atoms.push('extern_suma:da'); dov.suma_luna = m;
      }
      push('cheltuiala_externa', pts, dov, atoms);
    })();

    out.sort(function (a, b) { return b.scor - a.scor || cmpId(a.id, b.id); });
    // top 3 fara doua blocaje din aceeasi dovada
    var top = [];
    out.forEach(function (b) {
      if (top.length >= 3) { return; }
      var ok = top.every(function (t) {
        var comun = b.atoms.filter(function (a) { return t.atoms.indexOf(a) >= 0; }).length;
        var m = Math.min(b.atoms.length, t.atoms.length);
        return dv(comun, m) < C.blocaje.suprapunere_max;
      });
      if (ok) { top.push(b); }
    });
    return { toate: out, top3: top };
  }

  /* ------------------------------------------------------------------ incredere */
  function calcIncredere(c, cur, ps, solo, plafon, cost) {
    var W = C.incredere.ponderi;
    // durata si volumul se calculeaza fara coordonare: orele ei se declara direct, nu din volum si durata
    var pr = ps.filter(function (p) { return !p.coordonare; });
    var totH = suma(pr, function (p) { return p.ore.mid; });
    var hDur = suma(pr, function (p) { return p.minute_date || p.ore_directe ? p.ore.mid : 0; });
    var hVol = suma(pr, function (p) { return p.vol.exact || (p.ore_directe && p.ore.lo === p.ore.hi) ? p.ore.mid : 0; });
    var durata = pr.length ? (totH > 0 ? hDur / totH : suma(pr, function (p) { return p.minute_date ? 1 : 0; }) / pr.length) : 0;
    var volum = pr.length ? (totH > 0 ? hVol / totH : suma(pr, function (p) { return p.vol.exact ? 1 : 0; }) / pr.length) : 0;
    var euDat = c.cost_eu !== null || !!c.cost_eu_nimeni;
    var costuri = solo ? (euDat ? 1 : 0) : ((c.cost_om !== null ? 8 : 0) + (euDat ? 7 : 0)) / 15;
    var campuri = 0;
    var lipsaCamp = [];
    C.incredere.campuri_cheie.forEach(function (k) {
      var v = c[k];
      var lipsa = (Array.isArray(v) ? v.length === 0 : v === null);
      if (lipsa) { lipsaCamp.push(k); }
    });
    campuri = 1 - lipsaCamp.length / C.incredere.campuri_cheie.length;
    var scor = W.durata * durata + W.volum * volum + W.costuri * costuri + W.campuri * campuri;
    var plafonat = false;
    if (plafon.avertisment) { scor -= C.incredere.scadere_plafonat; plafonat = true; }
    scor = max2(0, min2(C.incredere.plafon, scor));
    var nivel = scor >= C.incredere.praguri.cifrele_tale ? 'cifrele_tale' : (scor >= C.incredere.praguri.mixt ? 'mixt' : 'orientativ');
    var cresc = [];
    // fara nicio munca cu volum dat de om, cifrele nu vin din raspunsurile lui: nivelul ramane orientativ
    var faraVolum = pr.length === 0;
    if (faraVolum) { scor = min2(scor, C.incredere.praguri.mixt - 1); nivel = 'orientativ'; }
    var minImplicit = ps.filter(function (p) { return !p.minute_date && !p.coordonare && !p.ore_directe; }).map(function (p) { return p.id; });
    if (minImplicit.length) { cresc.push({ cheie: 'durata_proceselor', procese: minImplicit, castig: W.durata * (1 - durata) }); }
    var volInterval = ps.filter(function (p) { return !p.vol.exact && !p.coordonare && !p.ore_directe; }).map(function (p) { return p.id; });
    if (volInterval.length) { cresc.push({ cheie: 'volum_exact', procese: volInterval, castig: W.volum * (1 - volum) }); }
    if (!euDat) { cresc.push({ cheie: 'cost_eu', castig: solo ? W.costuri : 7 }); }
    if (!solo && c.cost_om === null) { cresc.push({ cheie: 'cost_om', castig: 8 }); }
    if (lipsaCamp.length) { cresc.push({ cheie: 'campuri_lipsa', campuri: lipsaCamp, castig: W.campuri * lipsaCamp.length / C.incredere.campuri_cheie.length }); }
    if (cur.lipsa.indexOf('procese') >= 0) { cresc.push({ cheie: 'alege_procese', castig: W.durata + W.volum }); }
    if (plafon.avertisment) { cresc.push({ cheie: 'verifica_orele_declarate', castig: C.incredere.scadere_plafonat }); }
    cresc.sort(function (a, b) { return b.castig - a.castig || cmpId(a.cheie, b.cheie); });
    return {
      scor: scor, nivel: nivel, plafonat_la_ore_declarate_mari: plafonat, fara_munca_cu_volum: faraVolum,
      componente: { durata_de_la_om: durata, volum_exact: volum, costuri_date: costuri, campuri_completate: campuri },
      ce_ar_creste_precizia: cresc
    };
  }

  /* ------------------------------------------------------------------ simulare */
  function simulare(cereriPierdute, din10, valClient) {
    var cp = nrIn(cereriPierdute, 0, LIM.volum_max * 5, true);
    var d = nrIn(din10, 0, 10, true);
    var vc = nrIn(valClient, 0, LIM.val_client_max, true);
    if (cp === null || d === null) {
      return { tip: 'simulare', valida: false, nota: 'simulare_nu_prognoza', intra_in_total: false, cereri_recuperate_luna: 0, valoare_luna: null, valoare_an: null };
    }
    var rec = cp * d / 10;
    return rotunjeste({
      tip: 'simulare', valida: true, nota: 'simulare_nu_prognoza', intra_in_total: false,
      ipoteza: { din10: d }, cereri_recuperate_luna: rec,
      valoare_luna: vc === null ? null : rec * vc, valoare_an: vc === null ? null : rec * vc * 12
    });
  }

  /* ------------------------------------------------------------------ codare / decodare */
  var CODURI = {
    sector: 's', marime: 'm', procese: 'p', det: 'd', coord: 'c', opriri: 'o', incidente: 'i', raspuns_cereri: 'rc',
    pierdute10: 'pd', val_client: 'vc', directie: 'di', idei: 'id', frane: 'fr', extern: 'ex', extern_suma: 'es',
    info_loc: 'il', proceduri: 'pr', ai: 'ai', scop: 'sc', cost_om: 'co', cost_eu: 'ce', nemasurate: 'nm', cost_eu_nimeni: 'cn', nemasurate_motiv: 'nx', alta_activitate: 'aa', domenii_extra: 'd2'
  };
  var INVERS = {};
  Object.keys(CODURI).forEach(function (k) { INVERS[CODURI[k]] = k; });

  function intervalCompact(v) { return v.exact != null ? [v.exact] : [v.lo, v.hi]; }
  function intervalExpand(a) {
    if (!Array.isArray(a)) { return a; }
    if (a.length === 1) { return { exact: a[0] }; }
    if (a.length === 2) { return { lo: a[0], hi: a[1] }; }
    return a; // forma invalida: respinsa de validare
  }

  function b64urlEnc(s) {
    var b = (typeof btoa === 'function') ? btoa(s) : Buffer.from(s, 'binary').toString('base64');
    return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDec(s) {
    var b = s.replace(/-/g, '+').replace(/_/g, '/');
    while (b.length % 4) { b += '='; }
    return (typeof atob === 'function') ? atob(b) : Buffer.from(b, 'base64').toString('binary');
  }

  /* ---------- link v2: raspunsurile din v3 (a), nu intrarea motorului ---------- */
  var ORE_V2 = ['1', '2-5', '5-10', '10-20', '20+', 'nustiu'];
  var CINE_V2 = { eu: 'e', echipa: 'c', amandoi: 'a' };
  var MOD_V2 = ['manual', 'partial', 'auto', 'nustiu'];
  var DORINTE = ['familie', 'dezvoltare', 'clienti', 'presiune', 'vacanta', 'venit_nou'];
  var SCOP_DORINTA = { clienti: 'clienti', serviciu: 'dezvoltare', acasa: 'familie' };
  var OPT_SCALAR = { info_loc: 'info_loc', proceduri: 'proceduri', ai: 'ai', raspuns_cereri: 'raspuns_cereri', directie: 'directii' };
  var OPT_LISTA = { idei: 'idei', frane: 'frane', extern: 'extern' };
  var OPT_NUMAR = { tarif_eu: 100000, tarif_om: 100000, pierdute10: 10, val_client: 10000000 };
  var ACT_MAX = 9;
  var ALGORITM = 4; // versiunea algoritmului de recomandare, purtata in link
  var SIM = (typeof module !== 'undefined' && module.exports && typeof require === 'function') ? require('./simulatoare.js') : root.DG.simulatoare;
  var CL = (typeof module !== 'undefined' && module.exports && typeof require === 'function') ? require('./client.js') : root.DG.client;
  var VREAU = ['promovare', 'calitate', 'furnizori', 'extindere', 'fonduri', 'lansare', 'clienti', 'oameni', 'altceva'];

  function esteRaspunsV3(x) {
    return !!x && typeof x === 'object' && !x.procese && !x.det && !!(x.activitati || x.ore_act || x.cine_act || x.dorinta);
  }
  function idActivitate(id) { return id === 'alta' || id === 'k_coordonare' || L.procese_selectabile.indexOf(id) >= 0; }
  function oreValide(x) { return esteNr(x) && x > 0 && x <= LIM.coord_ore_max; }
  function coordValid(x) { return (esteNr(x) && x >= 0 && x <= LIM.coord_ore_max) || (typeof x === 'string' && /^[a-z0-9_+-]{1,20}$/i.test(x)); }

  // intra doar valorile din liste inchise; textul «alta» si orice camp strain raman in browser
  function codeazaV2(a) {
    var o = { v: 2, al: ALGORITM };
    if (L.sectoare.indexOf(a.sector) >= 0) { o.s = a.sector; }
    if (L.marimi.indexOf(a.marime) >= 0) { o.m = a.marime; }
    var ac = (Array.isArray(a.activitati) ? a.activitati : []).filter(function (x, i, l) { return idActivitate(x) && l.indexOf(x) === i; }).slice(0, ACT_MAX);
    var oa = {}, cn = {}, pd = {}, md = {};
    ac.forEach(function (id) {
      var h = (a.ore_act || {})[id], c = (a.cine_act || {})[id], p = (a.pondere_act || {})[id], m = (a.mod_act || {})[id];
      if (ORE_V2.indexOf(h) >= 0) { oa[id] = h; } else if (h && oreValide(h.x)) { oa[id] = h.x; }
      if (hasOwn(CINE_V2, c)) { cn[id] = CINE_V2[c]; }
      if (p === 'nustiu') { pd[id] = 'n'; } else if ([0.25, 0.5, 0.75].indexOf(Number(p)) >= 0) { pd[id] = Number(p); }
      if (MOD_V2.indexOf(m) >= 0) { md[id] = m; }
    });
    if (ac.length) { o.ac = ac; }
    [['oa', oa], ['cn', cn], ['pd', pd], ['md', md]].forEach(function (x) { if (Object.keys(x[1]).length) { o[x[0]] = x[1]; } });
    [['in', 'incidente'], ['op', 'opriri']].forEach(function (x) {
      var l = (Array.isArray(a[x[1]]) ? a[x[1]] : []).filter(function (v) { return L[x[1]].indexOf(v) >= 0; });
      if (l.length) { o[x[0]] = l; }
    });
    if (DORINTE.indexOf(a.dorinta) >= 0) { o.dz = a.dorinta; }
    if (VREAU.indexOf(a.vreau) >= 0) { o.vr = a.vreau; } // doar alegerea; textul liber nu intra in link
    // povestea clientului: cate un indice de varianta pe scena («-» = fara raspuns), in ordinea scenelor
    var pv = CL.IDS.map(function (id) { var i = CL.VALORI[id].indexOf((a.poveste || {})[id]); return i < 0 ? '-' : String(i); }).join('');
    if (/\d/.test(pv)) { o.pv = pv; }
    var po = Object.keys(CL.OPRIT).indexOf(a.oprit);
    if (po >= 0) { o.po = po; }
    var opt = {};
    Object.keys(OPT_SCALAR).forEach(function (k) { if (L[OPT_SCALAR[k]].indexOf(a[k]) >= 0) { opt[k] = a[k]; } });
    Object.keys(OPT_LISTA).forEach(function (k) { var l = (Array.isArray(a[k]) ? a[k] : []).filter(function (v) { return L[OPT_LISTA[k]].indexOf(v) >= 0; }); if (l.length) { opt[k] = l; } });
    Object.keys(OPT_NUMAR).forEach(function (k) { if (esteNr(a[k]) && a[k] >= 0 && a[k] <= OPT_NUMAR[k]) { opt[k] = a[k]; } });
    if (coordValid(a.coord)) { opt.coord = a.coord; }
    if (Object.keys(opt).length) { o.opt = opt; }
    if (a.link_vechi === true) { o.lv = true; }
    var sm = {};
    Object.keys(SIM.TIPURI).forEach(function (t) { var d = SIM.curata(t, (a.sim || {})[t]); if (Object.keys(d).length) { sm[t] = d; } });
    if (Object.keys(sm).length) { o.sm = sm; }
    var ec = curataEconomii(a.economii);
    if (Object.keys(ec).length) { o.ec = ec; }
    if (typeof a.pentru_client === 'boolean') { o.pc = a.pentru_client; }
    if (Number.isInteger(a.prefera) && a.prefera >= 0 && a.prefera <= 7) { o.pf = a.prefera; }
    if (['recomandari', 'cautare', 'retele', 'reclame', 'nu_stiu'].indexOf(a.sursa_clienti) >= 0) { o.sc = a.sursa_clienti; }
    return b64urlEnc(JSON.stringify(o));
  }

  // platile care pot disparea (economii.js): doar cheile si limitele cunoscute
  function curataEconomii(d) {
    var out = {};
    if (!d || typeof d !== 'object' || Array.isArray(d)) { return out; }
    ['externalizari', 'ore_suplimentare', 'erori', 'alte'].forEach(function (id) {
      var lei = d[id + '_lei'], pct = d[id + '_pct'];
      if (esteNr(lei) && lei >= 0 && lei <= 10000000) { out[id + '_lei'] = lei; }
      if (esteNr(pct) && pct >= 0 && pct <= 100) { out[id + '_pct'] = pct; }
    });
    ['cost_lunar', 'implementare'].forEach(function (k) { if (esteNr(d[k]) && d[k] >= 0 && d[k] <= 10000000) { out[k] = d[k]; } });
    if (typeof d.activitate === 'string' && idActivitate(d.activitate)) { out.activitate = d.activitate; }
    return out;
  }

  function decodeazaV2(o) {
    var erori = [];
    function rau(camp, motiv) { erori.push({ camp: camp, motiv: motiv || 'valoare_necunoscuta' }); }
    function obi(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
    function listaDin(v, lista, camp) {
      if (!Array.isArray(v) || v.some(function (x, i) { return lista.indexOf(x) < 0 || v.indexOf(x) !== i; })) { rau(camp); return []; }
      return v.slice();
    }
    var a = { activitati: [], ore_act: {}, cine_act: {}, pondere_act: {}, mod_act: {}, incidente: [], opriri: [] };
    Object.keys(o).forEach(function (k) { if (['v', 's', 'm', 'ac', 'oa', 'cn', 'pd', 'md', 'in', 'op', 'dz', 'vr', 'pv', 'po', 'opt', 'lv', 'al', 'sm', 'pf', 'ec', 'pc'].indexOf(k) < 0) { rau(k, 'cheie_necunoscuta'); } });
    if (o.s !== undefined) { if (L.sectoare.indexOf(o.s) >= 0) { a.sector = o.s; } else { rau('s'); } }
    if (o.m !== undefined) { if (L.marimi.indexOf(o.m) >= 0) { a.marime = o.m; } else { rau('m'); } }
    if (o.ac !== undefined) {
      if (Array.isArray(o.ac) && o.ac.length <= ACT_MAX && o.ac.every(function (x, i) { return idActivitate(x) && o.ac.indexOf(x) === i; })) { a.activitati = o.ac.slice(); }
      else { rau('ac'); }
    }
    function pe(cheie, camp, conv) {
      if (o[cheie] === undefined) { return; }
      if (!obi(o[cheie])) { rau(cheie, 'nu_obiect'); return; }
      Object.keys(o[cheie]).forEach(function (id) {
        var v = a.activitati.indexOf(id) >= 0 ? conv(o[cheie][id]) : undefined;
        if (v === undefined) { rau(cheie + '.' + id); } else { a[camp][id] = v; }
      });
    }
    pe('oa', 'ore_act', function (v) { return ORE_V2.indexOf(v) >= 0 ? v : (oreValide(v) ? { x: v } : undefined); });
    pe('cn', 'cine_act', function (v) { return v === 'e' ? 'eu' : (v === 'c' ? 'echipa' : (v === 'a' ? 'amandoi' : undefined)); });
    pe('pd', 'pondere_act', function (v) { return v === 'n' ? 'nustiu' : ([0.25, 0.5, 0.75].indexOf(v) >= 0 ? v : undefined); });
    pe('md', 'mod_act', function (v) { return MOD_V2.indexOf(v) >= 0 ? v : undefined; });
    if (o['in'] !== undefined) { a.incidente = listaDin(o['in'], L.incidente, 'in'); }
    if (o.op !== undefined) { a.opriri = listaDin(o.op, L.opriri, 'op'); }
    if (o.dz !== undefined) { if (DORINTE.indexOf(o.dz) >= 0) { a.dorinta = o.dz; } else { rau('dz'); } }
    if (o.vr !== undefined) { if (VREAU.indexOf(o.vr) >= 0) { a.vreau = o.vr; } else { rau('vr'); } }
    if (o.pv !== undefined) {
      if (typeof o.pv === 'string' && o.pv.length === CL.IDS.length && CL.IDS.every(function (id, i) { return o.pv[i] === '-' || (/\d/.test(o.pv[i]) && CL.VALORI[id][+o.pv[i]] !== undefined); })) {
        a.poveste = {};
        CL.IDS.forEach(function (id, i) { if (o.pv[i] !== '-') { a.poveste[id] = CL.VALORI[id][+o.pv[i]]; } });
      } else { rau('pv'); }
    }
    if (o.po !== undefined) { var cheiOprit = Object.keys(CL.OPRIT); if (cheiOprit.indexOf(cheiOprit[o.po]) === o.po) { a.oprit = cheiOprit[o.po]; } else { rau('po'); } }
    if (o.opt !== undefined) {
      if (!obi(o.opt)) { rau('opt', 'nu_obiect'); }
      else {
        Object.keys(o.opt).forEach(function (k) {
          var v = o.opt[k];
          if (hasOwn(OPT_SCALAR, k) && L[OPT_SCALAR[k]].indexOf(v) >= 0) { a[k] = v; }
          else if (hasOwn(OPT_LISTA, k)) { a[k] = listaDin(v, L[OPT_LISTA[k]], 'opt.' + k); }
          else if (hasOwn(OPT_NUMAR, k) && esteNr(v) && v >= 0 && v <= OPT_NUMAR[k]) { a[k] = v; }
          else if (k === 'coord' && coordValid(v)) { a.coord = v; }
          else { rau('opt.' + k); }
        });
      }
    }
    if (o.lv === true) { a.link_vechi = true; }
    if (o.al !== undefined && !(Number.isInteger(o.al) && o.al >= 4 && o.al <= 99)) { rau('al'); }
    if (o.al !== ALGORITM) { a.algoritm_vechi = true; }
    if (o.pf !== undefined) { if (Number.isInteger(o.pf) && o.pf >= 0 && o.pf <= 7) { a.prefera = o.pf; } else { rau('pf'); } }
    if (['recomandari', 'cautare', 'retele', 'reclame', 'nu_stiu'].indexOf(o.sc) >= 0) { a.sursa_clienti = o.sc; }
    if (o.sm !== undefined) {
      if (!obi(o.sm)) { rau('sm', 'nu_obiect'); }
      else {
        Object.keys(o.sm).forEach(function (t) {
          if (!hasOwn(SIM.TIPURI, t) || !obi(o.sm[t])) { rau('sm.' + t); return; }
          var d = SIM.curata(t, o.sm[t]);
          if (Object.keys(d).length !== Object.keys(o.sm[t]).length) { rau('sm.' + t); return; }
          a.sim = a.sim || {};
          a.sim[t] = d;
        });
      }
    }
    if (o.ec !== undefined) {
      var e = curataEconomii(o.ec);
      if (!obi(o.ec) || Object.keys(e).length !== Object.keys(o.ec).length) { rau('ec'); } else { a.economii = e; }
    }
    if (o.pc !== undefined) { if (typeof o.pc === 'boolean') { a.pentru_client = o.pc; } else { rau('pc'); } }
    if (erori.length) { return { ok: false, v: 2, r: null, a: null, erori: erori, avertismente: [] }; }
    return { ok: true, v: 2, r: null, a: a, erori: [], avertismente: (a.link_vechi ? ['link_vechi'] : []).concat(a.algoritm_vechi ? ['recalculat'] : []) };
  }

  // intrarea de motor din linkurile vechi -> raspunsuri v3; ce nu a fost intrebat ramane necunoscut
  function dinV1(r) {
    var a = { activitati: [], ore_act: {}, cine_act: {}, pondere_act: {}, mod_act: {}, incidente: r.incidente.slice(), opriri: r.opriri.slice(), link_vechi: true };
    var av = ['link_vechi'];
    if (r.sector) { a.sector = r.sector; }
    if (r.marime) { a.marime = r.marime; }
    function pune(id, ore) {
      a.activitati.push(id);
      if (oreValide(ore)) { a.ore_act[id] = { x: ore }; }
      else { a.ore_act[id] = 'nustiu'; if (ore !== null && av.indexOf('ore_in_afara_limitei') < 0) { av.push('ore_in_afara_limitei'); } }
    }
    r.procese.forEach(function (id) {
      var d = r.det[id], P = C.procese[id], ore = null;
      if (d.ore) { ore = d.ore.mid; }
      else if (d.volum) {
        var v = d.volum.exact != null ? d.volum.exact : (d.volum.lo + d.volum.hi) / 2;
        ore = v * (d.min ? d.min.exact : P.reper.valoare) / 60 / (P.per === 'luna' ? SAPT_LUNA : 1);
      }
      pune(id, ore);
      if (d.cine === 'eu' || d.cine === 'echipa') { a.cine_act[id] = d.cine; }
      a.mod_act[id] = d.mod || 'nustiu';
    });
    r.nemasurate.forEach(function (id) { if (r.nemasurate_motiv[id] !== 'nealeasa' && a.activitati.length < ACT_MAX - 1) { pune(id, null); } });
    if (r.coord && r.coord.ore > 0 && a.activitati.length < ACT_MAX) { pune('k_coordonare', r.coord.ore); a.cine_act.k_coordonare = 'eu'; }
    if (r.alta_activitate && a.activitati.length < ACT_MAX) { pune('alta', null); }
    if (r.scop && SCOP_DORINTA[r.scop]) { a.dorinta = SCOP_DORINTA[r.scop]; }
    ['info_loc', 'proceduri', 'ai', 'raspuns_cereri', 'directie', 'pierdute10', 'val_client'].forEach(function (k) { if (r[k] !== null) { a[k] = r[k]; } });
    ['idei', 'frane', 'extern'].forEach(function (k) { if (r[k].length) { a[k] = r[k].slice(); } });
    var CS = (typeof module !== 'undefined' && module.exports && typeof require === 'function') ? require('./costuri.js') : root.DG.costuri;
    if (r.cost_om !== null) { a.tarif_om = CS.dinLunar(r.cost_om); }
    if (r.cost_eu !== null) { a.tarif_eu = CS.dinLunar(r.cost_eu); }
    a.algoritm_vechi = true;
    av.push('recalculat');
    return { a: a, avertismente: av };
  }

  function codeaza(rIn) {
    if (esteRaspunsV3(rIn)) { return codeazaV2(rIn); }
    var c = curata(rIn).r;
    var o = { v: 1 };
    ['sector', 'marime', 'raspuns_cereri', 'pierdute10', 'val_client', 'directie', 'info_loc', 'proceduri', 'ai', 'scop', 'cost_om', 'cost_eu'].forEach(function (k) {
      if (c[k] !== null && c[k] !== undefined) { o[CODURI[k]] = c[k]; }
    });
    ['procese', 'opriri', 'incidente', 'idei', 'frane', 'extern', 'nemasurate'].forEach(function (k) {
      if (c[k].length) { o[CODURI[k]] = c[k]; }
    });
    if (c.cost_eu_nimeni) { o.cn = true; }
    if (Object.keys(c.nemasurate_motiv).length) {
      var nx = {};
      Object.keys(c.nemasurate_motiv).forEach(function (id) { nx[id] = c.nemasurate_motiv[id] === 'nealeasa' ? 'a' : 'n'; });
      o.nx = nx;
    }
    if (c.alta_activitate) { o.aa = true; }
    if (c.domenii_extra.length) { o.d2 = c.domenii_extra; }
    if (c.coord) { o.c = c.coord.ore; }
    if (c.extern_suma) { o.es = intervalCompact(c.extern_suma); }
    if (c.procese.length) {
      var d = {};
      c.procese.forEach(function (id) {
        var x = c.det[id];
        var e = {};
        if (x.volum) { e.v = intervalCompact(x.volum); }
        if (x.min) { e.m = x.min.exact; }
        if (x.cine) { e.c = x.cine; }
        if (x.mod) { e.o = x.mod; }
        if (x.ore) { e.h = [x.ore.lo, x.ore.mid, x.ore.hi]; }
        if (x.pondere_eu !== undefined) { e.w = x.pondere_eu; }
        d[id] = e;
      });
      o.d = d;
    }
    return b64urlEnc(JSON.stringify(o));
  }

  function decodeaza(sir) {
    var fail = function (motiv) { return { ok: false, r: null, erori: [{ camp: 'sir', motiv: motiv }] }; };
    if (typeof sir !== 'string') { return fail('nu_sir'); }
    if (sir.length === 0 || sir.length > LIM.sir_url_max) { return fail('lungime_invalida'); }
    if (!/^[A-Za-z0-9_-]+$/.test(sir)) { return fail('caractere_invalide'); }
    var json;
    try { json = b64urlDec(sir); } catch (e) { return fail('base64_invalid'); }
    var o;
    try { o = JSON.parse(json); } catch (e2) { return fail('json_invalid'); }
    if (!o || typeof o !== 'object' || Array.isArray(o)) { return fail('nu_obiect'); }
    if (o.v === 2) { return decodeazaV2(o); }
    if (o.v !== 1) { return fail('versiune_necunoscuta'); }
    var erori = [];
    var r = {};
    var chei = Object.keys(o);
    for (var i = 0; i < chei.length; i++) {
      var k = chei[i];
      if (k === 'v') { continue; }
      if (!hasOwn(INVERS, k)) { erori.push({ camp: k, motiv: 'cheie_necunoscuta' }); continue; }
      r[INVERS[k]] = o[k];
    }
    if (hasOwn(r, 'coord')) { r.coord = { ore: r.coord }; }
    if (hasOwn(r, 'nemasurate_motiv')) {
      var nxIn = r.nemasurate_motiv;
      if (nxIn && typeof nxIn === 'object' && !Array.isArray(nxIn)) {
        var nxOut = {};
        Object.keys(nxIn).forEach(function (id) { nxOut[id] = nxIn[id] === 'a' ? 'nealeasa' : (nxIn[id] === 'n' ? 'nu_stiu' : nxIn[id]); });
        r.nemasurate_motiv = nxOut;
      }
    }
    if (hasOwn(r, 'extern_suma')) { r.extern_suma = intervalExpand(r.extern_suma); }
    if (hasOwn(r, 'det')) {
      var dIn = r.det;
      if (!dIn || typeof dIn !== 'object' || Array.isArray(dIn)) { erori.push({ camp: 'det', motiv: 'nu_obiect' }); delete r.det; }
      else {
        var det = {};
        Object.keys(dIn).forEach(function (id) {
          var e = dIn[id];
          if (!e || typeof e !== 'object' || Array.isArray(e)) { erori.push({ camp: 'det.' + id, motiv: 'nu_obiect' }); return; }
          var x = {};
          Object.keys(e).forEach(function (kk) {
            if (kk === 'v') { x.volum = intervalExpand(e.v); }
            else if (kk === 'm') { x.min = { exact: e.m }; }
            else if (kk === 'c') { x.cine = e.c; }
            else if (kk === 'o') { x.mod = e.o; }
            else if (kk === 'h' && Array.isArray(e.h) && e.h.length === 3) { x.ore = { lo: e.h[0], mid: e.h[1], hi: e.h[2] }; }
            else if (kk === 'w') { x.pondere_eu = e.w; }
            else { erori.push({ camp: 'det.' + id, motiv: 'cheie_necunoscuta' }); }
          });
          if (id === '__proto__') { erori.push({ camp: 'det', motiv: 'cheie_interzisa' }); return; }
          det[id] = x;
        });
        r.det = det;
      }
    }
    if (erori.length) { return { ok: false, r: null, erori: erori }; }
    var cur = curata(r, true);
    if (cur.ciudate.length) { return { ok: false, r: null, erori: cur.ciudate }; }
    var vechi = dinV1(cur.r);
    return { ok: true, v: 1, r: cur.r, a: vechi.a, erori: [], avertismente: vechi.avertismente };
  }

  var motor = {
    calculeaza: calculeaza,
    acoperireVolum: function (r) { return acoperireVolum(curata(r).r); },
    dateInsuficiente: dateInsuficiente,
    verifica: verifica,
    curata: curata,
    codeaza: codeaza,
    decodeaza: decodeaza,
    simulare: simulare,
    rotunjeste: rotunjeste,
    ALGORITM: ALGORITM
  };

  if (typeof module !== 'undefined' && module.exports) { module.exports = motor; }
  root.DG = root.DG || {};
  root.DG.motor = motor;
})(typeof window !== 'undefined' ? window : globalThis);
