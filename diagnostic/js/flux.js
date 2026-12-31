/* flux.js - fluxul diagnosticului, fara DOM (contract: docs/13_proiect_v4.md, sectiunile 1, 8).
   Nivelul 1, 10 ecrane: sector, marime, vreau, raspuns, oferta, revenire (scene), activitati, ore, act, opriri.
   Restul (celelalte scene, greseli, pregatire, tarife, dorinta) se intreaba dupa rezultat, in rafinare.js.
   Raspunsurile sunt in obiectul `a`.
   API v3: PASI, ecrane, aplica, valid, primulPas, salveaza, incarca, migreaza.
   VECHI (catreR, dinR, aplicaScurt, poveste, optionale, descriere pe «q/proces/combo»): folosite inca de
   rezultat.js, raport.js si testele lor; se sterg cand acestea trec pe `Sumar`. Script clasic: window.DG.flux si module.exports. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var C = node ? require('./continut.js') : root.DG.continut;
  var K = node ? require('./config.js') : root.DG.config;
  var CO = node ? require('./coeficienti.js') : (root.DG && root.DG.coef);
  var Q = C.intrebari;
  var CL = node ? require('./client.js') : root.DG.client;
  var SAPT_LUNA = 4.33;

  function are(arr, x) { return Array.isArray(arr) && arr.indexOf(x) >= 0; }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function opt(q, v) {
    var o = (q.optiuni || []).filter(function (x) { return x.v === v; })[0];
    if (!o && q.nu_e_cazul && q.nu_e_cazul.v === v) o = q.nu_e_cazul;
    if (!o && q.nu_stiu && q.nu_stiu.v === v) o = q.nu_stiu;
    return o || null;
  }
  function nr(x) { return typeof x === 'number' && isFinite(x); }

  /* ---- ce munci se pot alege */
  // Ce stie motorul: sectoare si activitati. Ce nu e inca in motor nu se ofera (ca sa nu se piarda raspunsul la calcul).
  function stieMotorul(lista, id) { var l = CO && CO.liste && CO.liste[lista]; return !l || l.indexOf(id) >= 0; }
  function sectoareDisponibile() { return Q.sector.optiuni.filter(function (o) { return stieMotorul('sectoare', o.v); }); }
  function domenii(a) { var l = arr(a && a.sectoare); return l.length ? l : (a && a.sector ? [a.sector] : []); }
  // Domeniul din care vine activitatea (pentru nume si reper): primul ales care o are in lista.
  function sectorPt(a, id) {
    return domenii(a).filter(function (s) { return C.sectoare[s] && C.sectoare[s].procese.indexOf(id) >= 0; })[0] || a.sector;
  }
  function procesDisponibile(sector) {
    var lista = Array.isArray(sector) ? sector : [sector];
    var ok = function (id) { return id !== 'k_coordonare' && stieMotorul('procese_selectabile', id); };
    var dinSector = [];
    lista.forEach(function (s) {
      var sec = C.sectoare[s];
      (sec ? sec.procese : []).forEach(function (id) { if (ok(id) && dinSector.indexOf(id) < 0) dinSector.push(id); });
    });
    var alte = C.meta.ordine_procese.filter(function (id) {
      if (!ok(id) || dinSector.indexOf(id) >= 0) return false;
      return !/^b_/.test(id) || lista.indexOf('agentii') >= 0; // activitatile de cabinet doar la cabinete (si agentii, ca «altele»)
    });
    return { din_sector: dinSector, alte: alte };
  }
  function procesIn(id, sector) { return C.proces_in_sector(id, sector || null); }

  /* ---- conversii catre tipurile motorului */
  function volumR(d, p) {
    var v = d && d.vol;
    if (!v) return null;
    if (v.k === 'i') { var o = p.volume[v.i]; if (o && nr(v.n) && v.n > o.lo) return { exact: v.n }; return o ? { lo: o.lo, hi: o.hi } : null; }
    if (v.k === 'x') return nr(v.n) && v.n >= 0 ? { exact: v.n } : null;
    if (v.k === '0') return { exact: 0 };
    return null; // 'ns' sau lipsa
  }
  function minR(d, p) {
    var v = d && d.dur;
    if (!v) return null;
    if (v.k === 'i') { var o = p.durate[v.i]; return o ? { exact: o.exact } : null; }
    if (v.k === 'x') return nr(v.n) && v.n > 0 ? { exact: v.n } : null;
    return null;
  }
  // info_loc este multiplu in continut, dar motorul primeste o singura valoare: cea mai slaba dintre cele bifate.
  // Ordinea (de la cea mai slaba) urmeaza valorile din pregatire: cap 0, hartii 25, foldere 55, programe_nelegate 65, program 85.
  var INFO_ORDINE = ['cap', 'hartii', 'foldere', 'programe_nelegate', 'program'];
  function infoSlab(lista) {
    var l = arr(lista);
    for (var i = 0; i < INFO_ORDINE.length; i++) if (l.indexOf(INFO_ORDINE[i]) >= 0) return INFO_ORDINE[i];
    return null;
  }
  function valoareOpt(cheie, v) {
    var o = opt(Q[cheie], v);
    return o && nr(o.valoare) ? o.valoare : null;
  }

  // Muncile bifate: toate. Cele masurate (cu detalii si ore): toate daca sunt cel mult MAX_MASURATE, altfel cele alese in pasul «top».
  var MAX_MASURATE = 4;
  function bifate(a) { return arr(a.procese).filter(function (x) { return x !== 'niciunul'; }); }
  function masurate(a) {
    var ids = bifate(a);
    if (ids.length <= MAX_MASURATE) return ids;
    return arr(a.top).filter(function (x) { return ids.indexOf(x) >= 0; }); // pasul «top» limiteaza la MAX_MASURATE; dupa rezultat se pot adauga si altele
  }
  // Cu cifre: au ecranul lor si un volum cunoscut. «Nu stiu» la volum o muta printre nemasurate.
  function faraVolum(a, id) { var d = a.det && a.det[id]; return !!(d && d.vol && d.vol.k === 'ns'); }
  function cuCifre(a) { return masurate(a).filter(function (id) { return !faraVolum(a, id); }); }
  function nealese(a) {
    var m = masurate(a), ids = bifate(a);
    if (ids.length > MAX_MASURATE && !arr(a.top).length) return [];
    return ids.filter(function (x) { return m.indexOf(x) < 0; });
  }
  // Tot ce e bifat, dar nu intra in ore: nealeasa la «top» sau «nu stiu» la volum.
  function nemasurate(a) {
    var out = nealese(a);
    masurate(a).forEach(function (id) { if (faraVolum(a, id) && out.indexOf(id) < 0) out.push(id); });
    return out;
  }
  function motivNemasurata(a, id) { return faraVolum(a, id) ? 'nu_stiu' : 'nealeasa'; }
  function alta(a) { var t = String((a && a.alta) || '').replace(/\s+/g, ' ').trim(); return t ? t.slice(0, 60) : ''; }
  // Cat din ce a bifat omul nu are cifre (inclusiv «alta activitate»): de la jumatate in sus nu judecam inca.
  // Numaram doar ce a fost intrebat (cele masurate si «alta activitate»): cele nealese la «top» sunt cele mai mici, alese de om.
  function faraCifre(a) {
    var fara = masurate(a).filter(function (id) { return faraVolum(a, id); });
    var ids = fara.slice();
    var toate = masurate(a).length + (alta(a) ? 1 : 0);
    var n = fara.length + (alta(a) ? 1 : 0);
    return { toate: toate, fara: n, ids: ids, alta: alta(a) };
  }
  // O singura definitie, in motor (DG.motor.dateInsuficiente): aici doar se trimit raspunsurile convertite.
  function dateInsuficiente(a) {
    var MO = node ? require('./motor.js') : root.DG.motor;
    return MO.dateInsuficiente(catreR(a));
  }
  // Activitati la care s-a ales ultimul interval fara cifra: cifra poate fi subestimata.
  function subestimate(a) {
    return cuCifre(a).filter(function (id) {
      var v = a.det && a.det[id] && a.det[id].vol, p = procesIn(id, a.sector);
      return !!v && v.k === 'i' && Number(v.i) === p.volume.length - 1 && !(nr(v.n) && v.n > 0);
    });
  }

  function alegeDomenii(a) { C.domenii_alese = domenii(a); }
  function catreR(a) {
    a = a || {};
    alegeDomenii(a);
    var r = {};
    var solo = a.marime === '1';
    r.sector = a.sector || null;
    r.marime = a.marime || null;
    var extra = domenii(a).filter(function (s) { return s !== r.sector; }).slice(0, 2);
    if (extra.length) r.domenii_extra = extra;
    var ids = cuCifre(a);
    r.procese = ids.slice();
    r.det = {};
    ids.forEach(function (id) {
      var d = (a.det && a.det[id]) || {};
      var p = procesIn(id, a.sector);
      r.det[id] = { volum: volumR(d, p), min: minR(d, p), cine: solo ? null : (d.cine || null), mod: d.mod || null };
    });
    var co = a.coord != null ? opt(Q.coord, a.coord) : null;
    r.coord = (!solo && co && nr(co.ore)) ? { ore: co.ore } : null;
    r.opriri = arr(a.opriri).slice();
    r.incidente = arr(a.incidente).slice();
    r.raspuns_cereri = (a.raspuns_cereri && a.raspuns_cereri !== 'nu_e_cazul') ? a.raspuns_cereri : null;
    var pd = a.pierdute10 != null ? opt(Q.pierdute10, a.pierdute10) : null;
    r.pierdute10 = pd && nr(pd.valoare) ? pd.valoare : null;
    r.val_client = a.val_client != null ? valoareOpt('val_client', a.val_client) : null;
    r.directie = a.directie || null;
    r.idei = arr(a.idei).slice();
    var fr = arr(a.frane).filter(function (x) { return x !== 'nimic'; });
    r.frane = fr;
    r.extern = arr(a.extern).slice();
    var es = a.extern_suma != null ? valoareOpt('extern_suma', a.extern_suma) : null;
    r.extern_suma = es !== null ? { exact: es } : null;
    r.info_loc = Array.isArray(a.info_loc) ? infoSlab(a.info_loc) : (a.info_loc || null);
    r.proceduri = a.proceduri || null;
    r.ai = a.ai || null;
    r.scop = a.scop || null;
    r.cost_om = a.cost_om != null ? valoareOpt('cost_om', a.cost_om) : null;
    r.cost_eu = (a.cost_eu != null && a.cost_eu !== 'nu_e_cazul') ? valoareOpt('cost_eu', a.cost_eu) : null;
    if (a.cost_eu === 'nu_e_cazul') r.cost_eu_nimeni = true; // «Nu as angaja pe nimeni»: orele patronului la costul orei echipei
    var nem = nemasurate(a);
    if (nem.length) { // bifate, dar nemasurate: nu intra in ore si totaluri; motivul ramane in link
      r.nemasurate = nem;
      r.nemasurate_motiv = {};
      nem.forEach(function (id) { r.nemasurate_motiv[id] = motivNemasurata(a, id); });
    }
    if (alta(a)) r.alta_activitate = true; // activitate scrisa liber, fara cifre: conteaza ca munca fara volum
    return r;
  }

  /* ---- ore pe munca, pentru linia vie */
  function oreProces(a, id) {
    var p = procesIn(id, a.sector);
    var d = (a.det && a.det[id]) || {};
    var vr = volumR(d, p);
    if (!vr) return null;
    var mn = minR(d, p);
    var minute = mn ? mn.exact : p.reper_min;
    var vol = vr.exact != null ? vr.exact : (vr.lo + vr.hi) / 2;
    var luna = p.perioada === 'luna';
    var oreSapt = luna ? vol * minute / 60 / SAPT_LUNA : vol * minute / 60;
    return { ore_sapt: oreSapt, ore_luna: oreSapt * SAPT_LUNA, perioada: p.perioada, minute: minute, reper: !mn,
      ore_perioada: luna ? vol * minute / 60 : oreSapt };
  }

  function areCereri(a) {
    return masurate(a).some(function (x) { return x === 'v_cereri' || x === 'c_mesaje' || x === 'v_oferte'; });
  }

  /* ---- v3: pasi, raspunsuri, ramificatii */
  var SCENE = ['raspuns', 'oferta', 'revenire']; // scenele intrebate inainte de rezultat
  var PASI = ['sector', 'marime', 'vreau'].concat(SCENE, ['activitati', 'ore', 'act', 'opriri']);
  // ecrane din afara fluxului: se deschid doar ca editare a unui raspuns, din rezultat
  var PASI_EDITARE = ['greseli', 'dorinta'];
  var IN_ORICE_DOMENIU = ['f_clipuri', 'r_concurenta'];
  var MARIMI = ['1', '2-5', '6-10', '11-20', '21-50', '51-250', '250+'];
  var ORE_V = ['1', '2-5', '5-10', '10-20', '20+', 'nustiu'];
  var ORE_MAX = 80;
  var CINE_V = ['eu', 'echipa', 'amandoi'];
  var PONDERE_V = [0.25, 0.5, 0.75, 'nustiu'];
  var MOD_V = ['manual', 'partial', 'auto', 'nustiu'];
  var DORINTE = ['familie', 'dezvoltare', 'clienti', 'presiune', 'vacanta', 'venit_nou'];
  var VREAU = ['promovare', 'calitate', 'furnizori', 'extindere', 'fonduri', 'lansare', 'clienti', 'oameni', 'altceva'];
  var VREAU_MAX = 120; // textul liber de la «altceva»: ramane in browser si in mesajul cererii
  var PE_ACTIVITATE = ['ore_act', 'cine_act', 'pondere_act', 'mod_act'];

  function sectorValid(s) { return !!(s && C.sectoare[s]); }
  // Activitatile domeniului, plus cele care se pot alege oriunde.
  function activitatiSector(sector) {
    var din = sectorValid(sector) ? C.sectoare[sector].procese.filter(function (id) { return stieMotorul('procese_selectabile', id) || id === 'k_coordonare'; }) : [];
    return { din_sector: din, alte: IN_ORICE_DOMENIU.filter(function (id) { return din.indexOf(id) < 0; }) };
  }
  function activitateValida(id, sector) {
    if (id === 'alta') return true;
    if (!sectorValid(sector)) return false;
    var l = activitatiSector(sector);
    return l.din_sector.indexOf(id) >= 0 || l.alte.indexOf(id) >= 0;
  }
  // Raspunsurile legate de o activitate care nu mai e aleasa se scot; celelalte raman.
  function curataActivitati(a) {
    var alese = arr(a.activitati);
    PE_ACTIVITATE.forEach(function (c) {
      if (!a[c]) return;
      Object.keys(a[c]).forEach(function (id) { if (alese.indexOf(id) < 0) delete a[c][id]; });
      if (!Object.keys(a[c]).length) delete a[c];
    });
    if (alese.indexOf('alta') < 0) delete a.alta;
    if (!alese.length) delete a.activitati;
    return a;
  }
  // Bifare/debifare intr-o lista: «nimic» e exclusiv, `max` limiteaza numarul.
  function comuta(lista, v, bifat, max) {
    var l = arr(lista).filter(function (x) { return x !== v; });
    if (!bifat) return l;
    if (v === 'nimic') return [v];
    l = l.filter(function (x) { return x !== 'nimic'; });
    if (max && l.length >= max) return l;
    return l.concat([v]);
  }
  function aplica(a, cheie, v) {
    if (cheie === 'sector') {
      if (a.sector && a.sector !== v) { delete a.poveste; delete a.oprit; } // alt domeniu, alte scene
      a.sector = v; delete a.sectoare;
      if (a.activitati) { a.activitati = a.activitati.filter(function (id) { return activitateValida(id, v); }); curataActivitati(a); }
    } else if (cheie === 'activitati') {
      var limita = Math.max(MAX_ACTIVITATI, Math.min(MAX_VECHI, arr(a.activitati).length)); // cine avea 4 nu pierde una
      a.activitati = arr(v).filter(function (id, i, l) { return l.indexOf(id) === i && activitateValida(id, a.sector); }).slice(0, limita);
      curataActivitati(a);
    } else if (PE_ACTIVITATE.indexOf(cheie) >= 0) { // v = {id, v}
      a[cheie] = a[cheie] || {};
      if (v.v === undefined || v.v === null) delete a[cheie][v.id]; else a[cheie][v.id] = v.v;
      if (cheie === 'cine_act' && v.v !== 'amandoi' && a.pondere_act) delete a.pondere_act[v.id];
      PE_ACTIVITATE.forEach(function (c) { if (a[c] && !Object.keys(a[c]).length) delete a[c]; });
    } else if (cheie === 'incidente' || cheie === 'opriri') {
      var l = arr(v);
      if (l.length > 1) l = l.filter(function (x) { return x !== 'nimic'; });
      if (l.length) a[cheie] = l.slice(); else delete a[cheie];
    } else if (cheie === 'marime') {
      if (a.marime && (a.marime === '1') !== (v === '1') && a.poveste) delete a.poveste.oameni; // alta scena la solo
      if (v) a.marime = v; else delete a.marime;
    } else if (cheie === 'scena') { // v = {id, v}
      if (CL.valid(v.id, v.v)) { a.poveste = a.poveste || {}; a.poveste[v.id] = v.v; }
      if (CL.complet(a) && !CL.pierderi(a).length) delete a.oprit;
    } else if (cheie === 'oprit') {
      if (CL.OPRIT[v]) a.oprit = v; else delete a.oprit;
    } else if (cheie === 'alta') {
      var t = alta({ alta: v });
      if (t) a.alta = t; else delete a.alta;
    } else if (cheie === 'vreau') {
      if (VREAU.indexOf(v) >= 0) a.vreau = v; else delete a.vreau;
      if (a.vreau !== 'altceva') delete a.vreau_alt;
    } else if (cheie === 'vreau_alt') {
      var lib = String(v == null ? '' : v).slice(0, VREAU_MAX);
      if (lib.trim()) a.vreau_alt = lib; else delete a.vreau_alt;
    } else if (v === undefined || v === null || v === '') delete a[cheie];
    else a[cheie] = v;
    return a;
  }
  function oreValide(v) {
    if (typeof v === 'string') return ORE_V.indexOf(v) >= 0;
    return !!v && nr(v.x) && v.x > 0 && v.x <= ORE_MAX;
  }
  function actGata(a, id) {
    if (!a.mod_act || MOD_V.indexOf(a.mod_act[id]) < 0) return false;
    if (a.marime === '1') return true; // solo: nu se intreaba «cine»
    var c = a.cine_act && a.cine_act[id];
    if (CINE_V.indexOf(c) < 0) return false;
    return c !== 'amandoi' || PONDERE_V.indexOf(a.pondere_act && a.pondere_act[id]) >= 0;
  }
  function valid(pas, a) {
    a = a || {};
    var act = arr(a.activitati);
    if (pas === 'sector') return sectorValid(a.sector);
    if (pas === 'marime') return MARIMI.indexOf(a.marime) >= 0;
    if (SCENE.indexOf(pas) >= 0) return CL.valid(pas, a.poveste && a.poveste[pas]);
    if (pas === 'poveste') return CL.gata(a);
    if (pas === 'activitati') return act.length > 0 && act.every(function (id) { return activitateValida(id, a.sector); });
    if (pas === 'ore') return act.length > 0 && act.every(function (id) { return !!a.ore_act && oreValide(a.ore_act[id]); });
    if (pas === 'act') return act.length > 0 && act.every(function (id) { return actGata(a, id); });
    if (pas === 'greseli') return arr(a.incidente).length > 0;
    if (pas === 'opriri') return arr(a.opriri).length > 0;
    if (pas === 'vreau') return VREAU.indexOf(a.vreau) >= 0;
    if (pas === 'dorinta') return DORINTE.indexOf(a.dorinta) >= 0;
    return true;
  }
  // Dupa primul rezultat se cere doar ce a fost raspuns cu alta activitate in minte; ce nu a fost intrebat deloc nu se cere.
  function faraIntrebare(p, a) {
    if (!a._gata) return false;
    if (p === 'vreau') return !a.vreau;
    if (SCENE.indexOf(p) >= 0) return !(a.poveste && a.poveste[p]);
    if (p === 'ore') return !a.ore_act;
    if (p === 'act') return !a.mod_act && !a.cine_act;
    if (p === 'opriri') return !arr(a.opriri).length;
    return false;
  }
  function primulPas(a) { return PASI.filter(function (p) { return !valid(p, a) && !faraIntrebare(p, a); })[0] || 'rezultat'; }
  // Reluarea progresului salvat: cine avea deja rezultat ajunge la rezultat.
  function pasReluare(a) { return a._gata && sectorValid(a.sector) && a.marime && arr(a.activitati).length ? 'rezultat' : primulPas(a); }
  // Prima activitate de la pasul «act» care mai are intrebari (0 daca toate sunt gata).
  function primaActivitate(a) {
    var act = arr(a && a.activitati);
    for (var i = 0; i < act.length; i++) if (!actGata(a, act[i])) return i;
    return 0;
  }
  var TIP_PAS = { sector: 'unic', marime: 'unic', vreau: 'unic', raspuns: 'scena', oferta: 'scena', revenire: 'scena', activitati: 'activitati', ore: 'ore', act: 'act', opriri: 'multiplu' };
  var CHEIE_PAS = { sector: 'sector', marime: 'marime', vreau: 'vreau', raspuns: 'poveste', oferta: 'poveste', revenire: 'poveste', activitati: 'activitati', ore: 'ore_act', act: 'mod_act', opriri: 'opriri' };
  function ecrane(a) {
    return [{ id: 'start', tip: 'start' }].concat(PASI.map(function (p) {
      var e = { id: p, tip: TIP_PAS[p], cheie: CHEIE_PAS[p] };
      if (p === 'act') { e.activitati = arr(a && a.activitati).slice(); e.cu_cine = !(a && a.marime === '1'); }
      return e;
    }), [{ id: 'rezultat', tip: 'rezultat' }]);
  }

  // Intrebarile optionale de dupa rezultat («Fa cifrele mai precise»), in ordine, cu conditiile lor.
  function optionale(a) {
    a = a || {};
    var out = [];
    var solo = a.marime === '1';
    var ids = cuCifre(a);
    var cuEu = false, cuEchipa = false;
    ids.forEach(function (id) {
      var c = a.det && a.det[id] && a.det[id].cine;
      if (solo) { cuEu = true; return; }
      if (!c) { cuEu = true; cuEchipa = true; return; }
      if (c === 'eu' || c === 'impartit') cuEu = true;
      if (c === 'echipa' || c === 'impartit') cuEchipa = true;
    });
    if (ids.length && cuEu) out.push('cost_eu');
    if (ids.length && !solo && cuEchipa) out.push('cost_om');
    if (areCereri(a) && a.raspuns_cereri && a.raspuns_cereri !== 'nu_e_cazul') {
      var pv = a.pierdute10 != null ? opt(Q.pierdute10, a.pierdute10) : null;
      if (pv && nr(pv.valoare) && pv.valoare > 0) out.push('val_client');
    }
    out.push('extern');
    if (arr(a.extern).some(function (x) { return x !== 'nimic'; })) out.push('extern_suma');
    out.push('directie', 'ai');
    return out;
  }
  // Numarul de intrebari afisat: ecranele cu intrebare (nu start, interludiu, verificare, rezultat).
  var INTREBARE = { domenii: 1, activitati: 1, opriri: 1, q: 1, proces: 1, top: 1, combo: 1, principala: 1, greseli: 1, ore: 1 };

  /* ---- VECHI: forma scurta v2, folosita de povestea din rezultat.js */
  var ORE_SCURT = { '1': 1.5, '2-5': 3.5, '5-10': 7.5, '10-20': 15, '20+': 20 }; // mijlocul intervalului, ore pe saptamana; «peste 20» = cel putin 20
  var MAX_ACTIVITATI = 3, MAX_VECHI = 4; // se aleg cel mult 3; progresul vechi poate avea 4
  function formaScurta(a) {
    if (!a) return a;
    if (a.principala && !a.activitati) {
      a.activitati = [a.principala];
      if (a.ore_sapt) { a.ore_act = {}; a.ore_act[a.principala] = a.ore_sapt; }
    }
    delete a.principala; delete a.ore_sapt;
    return a;
  }
  // Un singur domeniu: activitatile care nu sunt in lista lui (si orele lor) se scot; fara niciuna, se aleg din nou.
  function alegeDomeniu(a, v) {
    a.sector = v;
    delete a.sectoare;
    if (!a.activitati) return a;
    var lista = procesDisponibile(v).din_sector;
    a.activitati = a.activitati.filter(function (x) { return x === 'alta' || lista.indexOf(x) >= 0; });
    if (a.ore_act) Object.keys(a.ore_act).forEach(function (k) { if (a.activitati.indexOf(k) < 0) delete a.ore_act[k]; });
    if (!a.activitati.length) { delete a.activitati; delete a.ore_act; delete a.procese; delete a.det; delete a.alta; }
    return a;
  }
  // Raspunsurile scurte devin raspunsurile pe care le citeste motorul (activitatile alese, cu timpul lor la durata de reper).
  function aplicaScurt(a) {
    alegeDomenii(a);
    formaScurta(a);
    var alese = arr(a.activitati);
    if (!alese.length) { if (a.activitati) { delete a.procese; delete a.det; delete a.alta; } return a; }
    var ids = alese.filter(function (x) { return x !== 'alta'; });
    if (ids.length < alese.length) a.alta = 'o altă activitate'; else delete a.alta;
    a.procese = ids.length ? ids : ['niciunul'];
    a.det = {};
    ids.forEach(function (id) {
      var ore = ORE_SCURT[a.ore_act && a.ore_act[id]];
      if (!ore) return;
      var p = procesIn(id, sectorPt(a, id));
      var n = Math.max(1, Math.round(ore * 60 / p.reper_min * (p.perioada === 'luna' ? SAPT_LUNA : 1)));
      a.det[id] = { vol: { k: 'x', n: n }, dur: { k: 'x', n: p.reper_min } };
    });
    return a;
  }

  /* ---- povestea de dupa cele 6 intrebari: doar ce a bifat omul; restul e intrebare */
  var ORE_ZI = 8, PRAG_PUTIN = 10, ORE_OM_LUNA = 160;
  function numar(n) { return Number(n).toLocaleString('ro-RO', { maximumFractionDigits: 1 }); }
  function insiruire(l) {
    if (l.length < 2) return l.join('');
    // daca un element are deja «și» in el, ultimul se leaga cu «, plus », ca sa nu se amestece
    var leg = l.some(function (x) { return x.indexOf(' și ') >= 0; }) ? ', plus ' : ' și ';
    return l.slice(0, -1).join(', ') + leg + l[l.length - 1];
  }
  function mic(t) { var w = String(t).split(' ')[0]; return /[A-ZĂÂÎȘȚ]/.test(w.slice(1)) ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  function povesteCost(H, tarif) {
    var luna = Math.round(H * tarif / 10) * 10;
    return { luna: luna, an: luna * 12 };
  }
  // Daca pasii spun deja ca omul aproba, fraza nu mai repeta «iar tu aprobi».
  function formaPreia(S, P) {
    var t = P.face_ai[0] + ' ' + P.face_ai[1];
    return !/aprob/i.test(t) ? S.preia : (/aprobat/i.test(t) ? S.preia_final : S.preia_dupa);
  }
  // opt_: { tarif, acum (Date), prima (id-ul primei automatizari din motor) }
  function poveste(a, opt_) {
    var o = opt_ || {}, S = C.ui.scurt, T = S.poveste, u = C.umple;
    alegeDomenii(a);
    var incDom = ((C.variante || {}).poveste_incidente || {})[domenii(a)[0]] || {};
    var solo = a.marime === '1';
    var act = arr(a.activitati).map(function (id) {
      var k = a.ore_act && a.ore_act[id];
      var nume = id === 'alta' ? T.alta : mic(procesIn(id, sectorPt(a, id)).nume);
      return { id: id, nume: nume, ore: (ORE_SCURT[k] || 0) * SAPT_LUNA, plus: k === '20+' };
    });
    // totalul este suma orelor afisate pe bare, ca omul sa poata verifica adunarea
    var H = act.reduce(function (s, x) { return s + Math.round(x.ore); }, 0);
    var plus = act.some(function (x) { return x.plus; });
    var putin = H < PRAG_PUTIN;
    var max = Math.max.apply(null, act.map(function (x) { return x.ore; }).concat([1]));
    var oameni = (CO && CO.capacitate.marime_max[a.marime]) || 1;
    var CS = (typeof module !== 'undefined' && module.exports && typeof require === 'function') ? require('./costuri.js') : root.DG.costuri;
    var tarif = nr(o.tarif) && o.tarif > 0 ? o.tarif : (CS ? CS.medii(a)[solo ? 'eu' : 'om'] : 0);
    var scene = [];
    var dom = insiruire(domenii(a).map(function (s) { return T.domenii[s] || s; }));
    scene.push({ id: 'oglinda', titlu: u(solo ? T.oglinda_solo : T.oglinda_echipa, { domenii: dom, echipa: T.echipa[a.marime] || '' }),
      randuri: [solo ? T.hartie_solo : T.hartie, u(T.realitate, { activitati: insiruire(act.map(function (x) { return x.nume; })) })] });
    var zile = H / ORE_ZI;
    zile = zile >= 3 ? Math.round(zile) : Math.round(zile * 2) / 2;
    scene.push({ id: 'luna', titlu: T.luna_titlu, cifra: u(T.ore_luna, { cirea: plus ? T.cel_putin : T.circa, h: numar(H) }),
      randuri: [u(T.zile, { z: numar(zile) })].concat(putin ? [T.putin] : []),
      bare: act.map(function (x) { return { nume: x.nume, text: u(x.plus ? T.bara_plus : T.bara, { h: numar(Math.round(x.ore)) }), latime: Math.max(4, Math.round(100 * x.ore / max)) }; }),
      verifica: H > ORE_OM_LUNA * oameni ? T.verifica : null });
    scene.push({ id: 'cost', titlu: solo ? T.cost_titlu_solo : T.cost_titlu_echipa, tarif: tarif, cost: povesteCost(H, tarif), H: H, plus: plus,
      randuri: [solo ? T.cost_nota_solo : T.cost_nota_echipa] });
    var inc = arr(a.incidente).filter(function (x) { return T.incidente[x]; }).slice(0, 3);
    if (inc.length) scene.push({ id: 'incidente', titlu: T.incidente_titlu, lista: inc.map(function (x) { return incDom[x] || T.incidente[x]; }) });
    var opr = arr(a.opriri).filter(function (x) { return x !== 'nimic'; });
    if (opr.length) {
      var etich = descriere({ tip: 'opriri' }, a).optiuni;
      var fraze = opr.map(function (v) { return mic((etich.filter(function (x) { return x.v === v; })[0] || opt(Q.opriri, v)).eticheta); });
      scene.push({ id: 'opriri', titlu: u(T.opriri_titlu, { lista: insiruire(fraze) }), randuri: [T.opriri_intrebare] });
    } else if (arr(a.opriri).length) scene.push({ id: 'opriri', titlu: T.opriri_nimic, randuri: [T.opriri_nimic_intrebare] });
    if (!putin) {
      var d = o.acum || new Date();
      var luna = T.luni[d.getMonth()] + ' ' + (d.getFullYear() + 1);
      scene.push({ id: 'an', titlu: u(plus ? T.an_cel_putin : T.an, { luna: luna, h: numar(H * 12) }), mare: T.an_intrebare });
    }
    var id = o.prima || (act.filter(function (x) { return x.id !== 'alta'; }).sort(function (x, y) { return y.ore - x.ore; })[0] || {}).id;
    var P = id ? procesIn(id, sectorPt(a, id)) : null;
    scene.push({ id: 'prima', titlu: T.prima_titlu, eticheta: S.prima, nume: P ? P.nume_automatizare : S.prima_alta,
      randuri: [P ? u(formaPreia(S, P), { unu: P.face_ai[0], doi: P.face_ai[1] }) : S.preia_alta] });
    scene.push({ id: 'trecere', titlu: T.trecere_titlu, randuri: [T.trecere_text], nota: T.estimare });
    if (domenii(a)[0] === 'sanatate') scene = C.pacientiTot(scene);
    return { H: H, plus: plus, putin: putin, tarif: tarif, scene: scene };
  }
  /* ---- descrierea unui ecran (text vizibil), folosita la afisare si la modelul de durata */
  function primaPropozitie(t) {
    var m = String(t || '').match(/^.*?[.!?](?=\s|$)/);
    return m ? m[0] : String(t || '');
  }
  // Descrierile de sub titlu raman doar daca sunt scurte (cel mult 7 cuvinte, un rand pe telefon).
  // Altfel trec in «De ce intrebam», ca sa nu se citeasca la fiecare ecran.
  var AJUTOR_MAX = 7;
  function scurteaza(ajutor, deCe) {
    var aj = String(ajutor || '');
    if (!aj || aj.trim().split(/\s+/).length <= AJUTOR_MAX) return { ajutor: aj, de_ce: deCe };
    return { ajutor: '', de_ce: aj + (deCe ? ' ' + deCe : '') };
  }
  function faraDetaliu(o) { return { v: o.v, eticheta: o.eticheta }; }
  function primele(t, n) { return String(t || '').split(/,\s*/).slice(0, n).join(', '); }
  function descriere(e, a) {
    if (a && (a.sector || a.sectoare)) alegeDomenii(a);
    a = a || {};
    var U = C.ui;
    if (e.tip === 'q') {
      var q = Q[e.cheie];
      var o = [];
      if (e.cheie === 'procese') {
        var disp = procesDisponibile(domenii(a));
        disp.din_sector.forEach(function (id) {
          var p = procesIn(id, a.sector);
          o.push({ v: id, eticheta: p.nume });
        });
        var alte = disp.alte.map(function (id) { var p = procesIn(id, a.sector); return { v: id, eticheta: p.nume, alta: true }; });
        var sp = scurteaza(q.ajutor, q.de_ce);
        return { tip: 'multiplu', cheie: e.cheie, titlu: q.titlu, ajutor: sp.ajutor, de_ce: sp.de_ce, optiuni: o, alte: alte,
          nimic: { v: 'niciunul', eticheta: q.nu_e_cazul.eticheta } };
      }
      var V = C.variante || {};
      var ascunse = (V.ascunde && V.ascunde[e.cheie] && V.ascunde[e.cheie][a.sector]) || [];
      var etSec = (V.etichete && V.etichete[e.cheie] && V.etichete[e.cheie][a.sector]) || {};
      var surse = e.cheie === 'sector' ? sectoareDisponibile() : (q.optiuni || []);
      surse.forEach(function (x) {
        if (ascunse.indexOf(x.v) >= 0) return;
        if (e.cheie === 'sector') o.push({ v: x.v, eticheta: x.eticheta, detaliu: primele(x.detaliu, 2) });
        else if (etSec[x.v]) o.push(Object.assign({}, x, { eticheta: etSec[x.v] }));
        else o.push(x);
      });
      var titluSec = (V.titluri && V.titluri[e.cheie] && V.titluri[e.cheie][a.sector]) || null;
      if (q.nu_e_cazul) o.push(q.nu_e_cazul);
      var exclusiva = null;
      if (q.tip === 'multiplu') exclusiva = o.filter(function (x) { return x.v === 'nimic'; })[0] ? 'nimic' : null;
      var sq = scurteaza(q.ajutor, q.de_ce);
      return { tip: q.tip, cheie: e.cheie, titlu: titluSec || q.titlu, ajutor: sq.ajutor, de_ce: sq.de_ce, optiuni: o, exclusiva: exclusiva };
    }
    if (e.tip === 'proces') {
      var P = procesIn(e.proces, a.sector);
      var solo = a.marime === '1';
      var D = Q.det;
      var blocuri = [
        { id: 'vol', eticheta: P.intrebare_volum, optiuni: P.volume.map(function (v, i) { return { v: String(i), eticheta: v.eticheta }; }) },
        { id: 'dur', eticheta: C.umple(D.durata.titlu, { unitate_sg: P.unitate_sg }), optiuni: P.durate.map(function (d, i) { return { v: String(i), eticheta: d.eticheta }; }) }
      ];
      if (!solo) blocuri.push({ id: 'cine', eticheta: D.cine.titlu, optiuni: D.cine.optiuni.map(faraDetaliu) });
      blocuri.push({ id: 'mod', eticheta: D.mod.titlu, optiuni: D.mod.optiuni.map(faraDetaliu) });
      var sp2 = scurteaza(P.ajutor, D.volum.de_ce);
      return { tip: 'proces', proces: e.proces, titlu: P.nume, ajutor: sp2.ajutor, de_ce: sp2.de_ce, p: P, blocuri: blocuri };
    }
    if (e.tip === 'top') {
      var U2 = C.ui;
      return { tip: 'top', titlu: U2.top.titlu, ajutor: U2.top.ajutor, de_ce: U2.top.de_ce, max: MAX_MASURATE,
        optiuni: bifate(a).map(function (id) { return { v: id, eticheta: procesIn(id, a.sector).nume }; }) };
    }
    if (e.tip === 'combo') {
      var bl = e.cheii.map(function (ch) { return descriere({ tip: 'q', cheie: ch }, a); });
      return { tip: 'combo', titlu: bl[0].titlu, ajutor: bl[0].ajutor, de_ce: bl[0].de_ce, blocuri: bl, cheii: e.cheii };
    }
    if (e.tip === 'domenii') {
      var ds = descriere({ tip: 'q', cheie: 'sector' }, {});
      return { tip: 'unic', cheie: 'sector', titlu: U.scurt.q_domenii, ajutor: U.scurt.aj_domenii, de_ce: ds.de_ce, optiuni: ds.optiuni };
    }
    if (e.tip === 'activitati') {
      var op = procesDisponibile(domenii(a)).din_sector.map(function (id) { return { v: id, eticheta: procesIn(id, sectorPt(a, id)).nume }; });
      op.push({ v: 'alta', eticheta: U.scurt.alta });
      return { tip: 'multiplu', cheie: 'activitati', titlu: U.scurt.q_activitati, ajutor: U.scurt.aj_activitati, de_ce: U.scurt.de_ce_activitate, optiuni: op, exclusiva: null, max: MAX_ACTIVITATI };
    }
    if (e.tip === 'opriri') {
      var od = descriere({ tip: 'q', cheie: 'opriri' }, a);
      return { tip: 'multiplu', cheie: 'opriri', titlu: od.titlu, ajutor: od.ajutor, de_ce: od.de_ce, optiuni: od.optiuni, exclusiva: 'nimic' };
    }
    if (e.tip === 'greseli') {
      var g = descriere({ tip: 'q', cheie: 'incidente' }, a);
      return { tip: 'multiplu', cheie: 'incidente', titlu: U.scurt.q_greseli, ajutor: U.scurt.aj_greseli, de_ce: g.de_ce, optiuni: g.optiuni, exclusiva: 'nimic' };
    }
    if (e.tip === 'ore') {
      var intervale = Object.keys(ORE_SCURT).sort(function (x, y) { return ORE_SCURT[x] - ORE_SCURT[y]; }).map(function (k) { return { v: k, eticheta: U.scurt.ore[k] }; });
      return { tip: 'ore', cheie: 'ore_act', titlu: U.scurt.q_ore, ajutor: U.scurt.aj_ore, de_ce: U.scurt.de_ce_ore, optiuni: [],
        blocuri: arr(a.activitati).map(function (id) { return { id: id, eticheta: id === 'alta' ? U.scurt.alta : procesIn(id, sectorPt(a, id)).nume, optiuni: intervale }; }) };
    }
    if (e.tip === 'interludiu') return { tip: 'interludiu', titlu: U.interludiu.titlu, ajutor: '', optiuni: [] };
    return { tip: e.tip, titlu: '', ajutor: '', optiuni: [] };
  }
  function cuvinte(t) { var s = String(t || '').trim(); return s ? s.split(/\s+/).length : 0; }
  // Cuvintele vizibile pe ecran (fara textul desfasurabil «De ce intrebam»).
  function cuvinteEcran(e, a) {
    var d = descriere(e, a);
    var n = cuvinte(d.titlu) + cuvinte(d.ajutor);
    (d.optiuni || []).forEach(function (o) { n += cuvinte(o.eticheta) + cuvinte(o.detaliu); });
    if (d.tip === 'ore') d.blocuri.forEach(function (b) { n += cuvinte(b.eticheta); b.optiuni.forEach(function (o) { n += cuvinte(o.eticheta); }); });
    if (d.tip === 'proces') {
      n = cuvinte(d.titlu) + cuvinte(d.ajutor);
      d.blocuri.forEach(function (b) { n += cuvinte(b.eticheta); b.optiuni.forEach(function (o) { n += cuvinte(o.eticheta) + cuvinte(o.detaliu); }); });
      n += 12; // butoanele «Scriu cifra exactă», «Nu știu», linia vie
    }
    if (d.tip === 'combo') {
      n = 0;
      d.blocuri.forEach(function (b, k) {
        if (k > 0 && !conditieBloc(e, k, a)) return;
        n += cuvinte(b.titlu) + cuvinte(b.ajutor);
        (b.optiuni || []).forEach(function (o) { n += cuvinte(o.eticheta) + cuvinte(o.detaliu); });
      });
    }
    if (d.tip === 'interludiu') n += 30;
    if (d.tip === 'verificare') n += 45;
    if (d.tip === 'start') n += 60;
    return n;
  }
  // Al doilea bloc dintr-un ecran combinat apare doar cand primul cere asta.
  function conditieBloc(e, k, a) {
    if (k === 0) return true;
    if (e.id === 'cereri') return !!a.raspuns_cereri && a.raspuns_cereri !== 'nu_e_cazul';
    if (e.id === 'idei') return arr(a.idei).some(function (x) { return x !== 'nimic'; });
    return true;
  }
  function decizii(e, a) {
    if (e.tip === 'combo') {
      var n = 0;
      e.cheii.forEach(function (ch, k) { if (conditieBloc(e, k, a)) { var v = a[ch]; n += Array.isArray(v) ? Math.max(1, v.length) : 1; } });
      return n;
    }
    if (e.tip === 'top') return Math.max(1, Math.min(MAX_MASURATE, arr(a.top).length));
    if (e.tip === 'q') {
      var v = a[e.cheie];
      if (Array.isArray(v)) return Math.max(1, v.length);
      return 1;
    }
    if (e.tip === 'proces') return a.marime === '1' ? 3 : 4;
    return e.tip === 'start' || e.tip === 'interludiu' || e.tip === 'verificare' ? 1 : 0;
  }

  /* ---- progres salvat: doar raspunsuri, fara date de contact */
  // Progresul v2 ({v:1}) trece in forma v3. Se pastreaza doar ce a raspuns omul: «det» calculat de forma scurta se ignora.
  function migreaza(vechi) {
    var o = vechi && vechi.v === 1 && vechi.a ? vechi.a : vechi;
    var n = {};
    if (!o || typeof o !== 'object') return n;
    var sector = arr(o.sectoare)[0] || o.sector;
    if (sectorValid(sector)) n.sector = sector;
    if (MARIMI.indexOf(o.marime) >= 0) n.marime = o.marime;
    var textAlta = alta(o) === 'o altă activitate' ? '' : alta(o); // textul pus automat de v2 nu e raspunsul omului
    var act = arr(o.activitati);
    if (!act.length && o.principala) act = [o.principala];
    if (!act.length) act = bifate(o).concat(textAlta ? ['alta'] : []);
    act = act.filter(function (id, i, l) { return l.indexOf(id) === i && activitateValida(id, n.sector); }).slice(0, MAX_VECHI);
    if (act.length) n.activitati = act;
    var ore = o.ore_act || {};
    if (!o.ore_act && o.principala && o.ore_sapt) { ore = {}; ore[o.principala] = o.ore_sapt; }
    arr(n.activitati).forEach(function (id) {
      if (oreValide(ore[id])) aplica(n, 'ore_act', { id: id, v: ore[id] });
      var d = o._p2 && o.det && o.det[id]; // «cine» si «mod» sunt ale omului doar din partea 2
      if (d && (d.cine === 'eu' || d.cine === 'echipa')) aplica(n, 'cine_act', { id: id, v: d.cine });
      if (d && (d.mod === 'manual' || d.mod === 'partial' || d.mod === 'auto')) aplica(n, 'mod_act', { id: id, v: d.mod });
    });
    if (textAlta && arr(n.activitati).indexOf('alta') >= 0) n.alta = textAlta;
    aplica(n, 'incidente', o.incidente);
    aplica(n, 'opriri', o.opriri);
    if (o.poveste) CL.IDS.forEach(function (id) { if (CL.valid(id, o.poveste[id])) aplica(n, 'scena', { id: id, v: o.poveste[id] }); });
    if (o.oprit) aplica(n, 'oprit', o.oprit);
    if (o.vreau) aplica(n, 'vreau', o.vreau);
    if (o.vreau_alt && n.vreau === 'altceva') aplica(n, 'vreau_alt', o.vreau_alt);
    if (DORINTE.indexOf(o.dorinta) >= 0) n.dorinta = o.dorinta;
    if (o._gata || o._salvat || o._p2) n._gata = true; // avea deja un rezultat (si in forma scurta v2)
    return n;
  }
  function sigur() { try { var t = '__dg'; root.localStorage.setItem(t, '1'); root.localStorage.removeItem(t); return true; } catch (e) { return false; } }
  function salveaza(a) {
    if (!sigur()) return false; // sigur() prinde si accesul blocat la window.localStorage
    try { root.localStorage.setItem(K.STORAGE_KEY, JSON.stringify({ v: 2, la: Date.now(), a: a })); return true; } catch (e) { return false; }
  }
  function incarca() {
    if (!sigur()) return null;
    try {
      var s = JSON.parse(root.localStorage.getItem(K.STORAGE_KEY) || 'null');
      if (!s || (s.v !== 1 && s.v !== 2) || !s.a || typeof s.a !== 'object') return null;
      if (Date.now() - s.la > K.VALABILITATE_ZILE * 86400000) { root.localStorage.removeItem(K.STORAGE_KEY); return null; }
      return s.v === 2 ? s.a : migreaza(s.a);
    } catch (e) { return null; }
  }
  function sterge() { try { root.localStorage.removeItem(K.STORAGE_KEY); } catch (e) { /* localStorage blocat */ } }

  /* ---- raspunsuri complete pe baza unui obiect r al motorului (pentru teste si modelul de durata) */
  function dinR(r) {
    var a = { sector: r.sector, marime: r.marime, procese: (r.procese || []).slice(), det: {} };
    if (r.domenii_extra && r.domenii_extra.length) a.sectoare = [r.sector].concat(r.domenii_extra);
    alegeDomenii(a);
    (r.procese || []).forEach(function (id) {
      var d = r.det && r.det[id] || {};
      var p = procesIn(id, r.sector);
      var x = {};
      if (d.volum) {
        var vm = d.volum.exact != null ? d.volum.exact : (d.volum.lo + d.volum.hi) / 2;
        var best = 0, bd = 1e18;
        p.volume.forEach(function (v, i) { var dd = Math.abs((v.lo + v.hi) / 2 - vm); if (dd < bd) { bd = dd; best = i; } });
        if (vm > p.volume[p.volume.length - 1].hi * 1.15) x.vol = { k: 'x', n: vm }; // peste ultimul interval: cifra exacta
        else x.vol = { k: 'i', i: best };
      } else x.vol = { k: 'ns' };
      if (d.min && d.min.exact) {
        var bi = 0, bm = 1e18;
        p.durate.forEach(function (u, i) { var dd = Math.abs(u.exact - d.min.exact); if (dd < bm) { bm = dd; bi = i; } });
        x.dur = { k: 'i', i: bi };
      } else x.dur = { k: 'ns' };
      x.cine = d.cine || 'impartit'; x.mod = d.mod || 'manual';
      a.det[id] = x;
    });
    var nemR = (r.nemasurate || []).filter(function (id) { return a.procese.indexOf(id) < 0; });
    if (nemR.length) {
      // «nu_stiu» = intrebata, fara volum; «nealeasa» = bifata, dar lasata pe dinafara celor masurate (motivul vine din link)
      var motiv = r.nemasurate_motiv || {};
      var nealeseR = nemR.filter(function (id) { return motiv[id] === 'nealeasa'; });
      a.top = a.procese.concat(nemR.filter(function (id) { return nealeseR.indexOf(id) < 0; })); a.procese = a.procese.concat(nemR);
      nemR.forEach(function (id) { a.det[id] = { vol: { k: 'ns' }, dur: { k: 'ns' }, cine: 'impartit', mod: 'manual' }; });
      if (a.procese.length <= MAX_MASURATE) a.top = [];
    }
    else if (a.procese.length > MAX_MASURATE) {
      var cuOre = a.procese.map(function (id) { var o = oreProces(a, id); return { id: id, ore: o ? o.ore_sapt : 0 }; }).sort(function (x, y) { return y.ore - x.ore; });
      a.top = cuOre.slice(0, MAX_MASURATE).map(function (x) { return x.id; });
    }
    function inter(cheie, val, gol) { // cea mai apropiata optiune cu `valoare`
      var o = Q[cheie].optiuni.filter(function (z) { return nr(z.valoare); });
      if (val == null) return gol;
      var b = o[0], bd = 1e18;
      o.forEach(function (z) { var dd = Math.abs(z.valoare - val); if (dd < bd) { bd = dd; b = z; } });
      return b.v;
    }
    if (r.marime !== '1') {
      var oc = Q.coord.optiuni, bo = oc[0], bdd = 1e18, ore = r.coord ? r.coord.ore : 0;
      oc.forEach(function (z) { var dd = Math.abs(z.ore - ore); if (dd < bdd) { bdd = dd; bo = z; } });
      a.coord = bo.v;
    }
    if (r.alta_activitate) a.alta = 'o altă activitate'; // textul liber nu merge in link; ramane doar faptul ca exista
    a.opriri = (r.opriri || []).slice(); a.incidente = (r.incidente || []).slice();
    if (r.procese && r.procese.some(function (x) { return x === 'v_cereri' || x === 'c_mesaje' || x === 'v_oferte'; })) {
      a.raspuns_cereri = r.raspuns_cereri || 'nu_e_cazul';
      if (a.raspuns_cereri !== 'nu_e_cazul') {
        a.pierdute10 = r.pierdute10 == null ? 'nustiu' : (r.pierdute10 >= 5 ? '5+' : String(r.pierdute10));
        if (r.pierdute10 > 0) a.val_client = inter('val_client', r.val_client, 'nustiu');
      }
    }
    if (r.directie) a.directie = r.directie; a.idei = (r.idei || []).length ? r.idei.slice() : ['nimic'];
    if (a.idei.some(function (x) { return x !== 'nimic'; })) a.frane = (r.frane || []).length ? r.frane.slice() : ['nimic'];
    if ((r.extern || []).length) a.extern = r.extern.slice(); // lipsa = nu am intrebat (nu «nimic»)
    if ((a.extern || []).some(function (x) { return x !== 'nimic'; })) a.extern_suma = inter('extern_suma', r.extern_suma ? (r.extern_suma.exact != null ? r.extern_suma.exact : (r.extern_suma.lo + r.extern_suma.hi) / 2) : null, 'nustiu');
    a.info_loc = r.info_loc || 'foldere';
    a.proceduri = r.proceduri || 'cateva'; if (r.ai) a.ai = r.ai; a.scop = r.scop || 'nu_stiu';
    if (r.cost_eu != null) a.cost_eu = inter('cost_eu', r.cost_eu, 'nustiu');
    else if (r.cost_eu_nimeni) a.cost_eu = 'nu_e_cazul';
    if (r.cost_om != null) a.cost_om = inter('cost_om', r.cost_om, 'nustiu');
    return a;
  }

  var flux = {
    PASI: PASI, SCENE: SCENE, PASI_EDITARE: PASI_EDITARE, pasReluare: pasReluare, ecrane: ecrane, aplica: aplica, comuta: comuta, valid: valid, primulPas: primulPas, primaActivitate: primaActivitate, actGata: actGata,
    oreValide: oreValide, activitatiSector: activitatiSector, MAX_ACTIVITATI: MAX_ACTIVITATI, ORE_MAX: ORE_MAX, DORINTE: DORINTE, VREAU: VREAU, VREAU_MAX: VREAU_MAX, migreaza: migreaza, aplicaScurt: aplicaScurt, alegeDomeniu: alegeDomeniu, poveste: poveste, povesteCost: povesteCost, insiruire: insiruire, domenii: domenii, sectorPt: sectorPt, ORE_SCURT: ORE_SCURT,
    procesDisponibile: procesDisponibile, procesIn: procesIn, catreR: catreR, oreProces: oreProces,
    descriere: descriere, cuvintePeEcran: cuvinteEcran,
    TOTAL_ESTIMAT: 15, cuCifre: cuCifre, faraCifre: faraCifre, nealese: nealese, motivNemasurata: motivNemasurata, alta: alta, dateInsuficiente: dateInsuficiente, subestimate: subestimate, sectoareDisponibile: sectoareDisponibile, faraVolum: faraVolum,
    INTREBARE: INTREBARE, masurate: masurate, nemasurate: nemasurate, bifate: bifate, optionale: optionale, conditieBloc: conditieBloc, MAX_MASURATE: MAX_MASURATE,
    decizii: decizii, salveaza: salveaza, incarca: incarca, sterge: sterge, dinR: dinR, infoSlab: infoSlab, opt: opt,
    SAPT_LUNA: SAPT_LUNA, areCereri: areCereri
  };
  root.DG = root.DG || {};
  root.DG.flux = flux;
  if (node) module.exports = flux;
})(typeof window !== 'undefined' ? window : globalThis);
