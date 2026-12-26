/* flux.js - fluxul intrebarilor diagnosticului, fara DOM (se foloseste si in node, pentru modelul de durata si teste).
   Raspunsurile brute ale omului sunt in obiectul `a` (valorile `v` din continut). `catreR(a)` le converteste in
   tipurile pe care le citeste motorul. Script clasic: window.DG.flux si module.exports. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var C = node ? require('./continut.js') : root.DG.continut;
  var K = node ? require('./config.js') : root.DG.config;
  var CO = node ? require('./coeficienti.js') : (root.DG && root.DG.coef);
  var Q = C.intrebari;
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
  function procesDisponibile(sector) {
    var sec = C.sectoare[sector];
    var ok = function (id) { return id !== 'k_coordonare' && stieMotorul('procese_selectabile', id); };
    var dinSector = sec ? sec.procese.filter(ok) : [];
    var alte = C.meta.ordine_procese.filter(function (id) {
      if (!ok(id) || dinSector.indexOf(id) >= 0) return false;
      return !/^b_/.test(id) || sector === 'agentii'; // activitatile de cabinet doar la cabinete (si agentii, ca «altele»)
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

  function catreR(a) {
    a = a || {};
    var r = {};
    var solo = a.marime === '1';
    r.sector = a.sector || null;
    r.marime = a.marime || null;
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

  /* ---- ecranele, in ordine, pentru raspunsurile de pana acum */
  function areCereri(a) {
    return masurate(a).some(function (x) { return x === 'v_cereri' || x === 'c_mesaje' || x === 'v_oferte'; });
  }
  function ecrane(a, ctx) {
    a = a || {}; ctx = ctx || {};
    var out = [{ id: 'start', tip: 'start' }];
    function q(cheie) { out.push({ id: cheie, tip: 'q', cheie: cheie }); }
    function combo(id, cheii) { out.push({ id: id, tip: 'combo', cheii: cheii }); }
    var solo = a.marime === '1';
    var toate = bifate(a);
    var ids = masurate(a);
    var cuProcese = toate.length > 0;
    q('sector'); q('marime'); q('procese');
    if (toate.length > MAX_MASURATE) out.push({ id: 'top', tip: 'top' });
    ids.forEach(function (id) { out.push({ id: 'p:' + id, tip: 'proces', proces: id }); });
    if (cuProcese && ids.length) out.push({ id: 'interludiu', tip: 'interludiu' });
    if (!solo) q('coord');
    q('opriri'); q('incidente');
    if (areCereri(a)) combo('cereri', ['raspuns_cereri', 'pierdute10']);
    combo('idei', ['idei', 'frane']);
    combo('info', ['info_loc', 'proceduri']);
    q('scop');
    if (ctx.verificare) out.push({ id: 'verificare', tip: 'verificare' });
    out.push({ id: 'rezultat', tip: 'rezultat' });
    return out;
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
  var INTREBARE = { q: 1, proces: 1, top: 1, combo: 1, principala: 1, greseli: 1, ore: 1 };

  /* ---- partea 1: cinci intrebari, apoi rezultatul scurt si formularul; partea 2 (optionala): restul intrebarilor */
  var ORE_SCURT = { '1': 1.5, '2-5': 3.5, '5-10': 7.5, '10-20': 15, '20+': 25 }; // mijlocul intervalului, ore pe saptamana
  function ecraneScurt() {
    return [{ id: 'start', tip: 'start' }, { id: 'sector', tip: 'q', cheie: 'sector' }, { id: 'marime', tip: 'q', cheie: 'marime' },
      { id: 'principala', tip: 'principala', cheie: 'principala' }, { id: 'greseli', tip: 'greseli', cheie: 'incidente' },
      { id: 'ore', tip: 'ore', cheie: 'ore_sapt' }, { id: 'scurt', tip: 'scurt' }, { id: 'salvat', tip: 'salvat' }, { id: 'rezultat', tip: 'rezultat' }];
  }
  function ecraneDetalii(a, ctx) {
    var sarite = { start: 1, sector: 1, marime: 1, incidente: 1 };
    return [{ id: 'start', tip: 'start' }, { id: 'salvat', tip: 'salvat' }].concat(ecrane(a, ctx).filter(function (e) { return !sarite[e.id]; }));
  }
  // Raspunsurile scurte devin raspunsurile pe care le citeste motorul (activitatea aleasa, cu timpul ei la durata de reper).
  function aplicaScurt(a) {
    var id = a.principala;
    if (!id) return a;
    if (id === 'alta') { a.procese = ['niciunul']; a.alta = 'o altă activitate'; delete a.det; return a; }
    delete a.alta;
    a.procese = [id];
    var p = procesIn(id, a.sector);
    var ore = ORE_SCURT[a.ore_sapt];
    a.det = {};
    if (ore) {
      var n = Math.max(1, Math.round(ore * 60 / p.reper_min * (p.perioada === 'luna' ? SAPT_LUNA : 1)));
      a.det[id] = { vol: { k: 'x', n: n }, dur: { k: 'x', n: p.reper_min } };
    }
    return a;
  }
  function numaraIntrebari(lista) {
    return lista.filter(function (e) { return INTREBARE[e.tip]; }).length;
  }
  function pozitie(lista, id) {
    var n = 0;
    for (var i = 0; i < lista.length; i++) {
      if (INTREBARE[lista[i].tip]) n++;
      if (lista[i].id === id) return { n: n, total: numaraIntrebari(lista), index: i };
    }
    return { n: 0, total: numaraIntrebari(lista), index: -1 };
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
    a = a || {};
    var U = C.ui;
    if (e.tip === 'q') {
      var q = Q[e.cheie];
      var o = [];
      if (e.cheie === 'procese') {
        var disp = procesDisponibile(a.sector);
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
    if (e.tip === 'principala') {
      var op = procesDisponibile(a.sector).din_sector.map(function (id) { return { v: id, eticheta: procesIn(id, a.sector).nume }; });
      op.push({ v: 'alta', eticheta: U.scurt.alta });
      return { tip: 'unic', cheie: 'principala', titlu: U.scurt.q_activitate, ajutor: '', de_ce: U.scurt.de_ce_activitate, optiuni: op };
    }
    if (e.tip === 'greseli') {
      var g = descriere({ tip: 'q', cheie: 'incidente' }, a);
      return { tip: 'multiplu', cheie: 'incidente', titlu: U.scurt.q_greseli, ajutor: U.scurt.aj_greseli, de_ce: g.de_ce, optiuni: g.optiuni, exclusiva: 'nimic' };
    }
    if (e.tip === 'ore') {
      return { tip: 'unic', cheie: 'ore_sapt', titlu: U.scurt.q_ore, ajutor: U.scurt.aj_ore, de_ce: U.scurt.de_ce_ore,
        optiuni: Object.keys(ORE_SCURT).sort(function (x, y) { return ORE_SCURT[x] - ORE_SCURT[y]; }).map(function (k) { return { v: k, eticheta: U.scurt.ore[k] }; }) };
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
  function sigur() { try { var t = '__dg'; root.localStorage.setItem(t, '1'); root.localStorage.removeItem(t); return true; } catch (e) { return false; } }
  function salveaza(a) {
    if (!root.localStorage || !sigur()) return false;
    try { root.localStorage.setItem(K.STORAGE_KEY, JSON.stringify({ v: 1, la: Date.now(), a: a })); return true; } catch (e) { return false; }
  }
  function incarca() {
    if (!root.localStorage || !sigur()) return null;
    try {
      var s = JSON.parse(root.localStorage.getItem(K.STORAGE_KEY) || 'null');
      if (!s || s.v !== 1 || !s.a || typeof s.a !== 'object') return null;
      if (Date.now() - s.la > K.VALABILITATE_ZILE * 86400000) { root.localStorage.removeItem(K.STORAGE_KEY); return null; }
      return s.a;
    } catch (e) { return null; }
  }
  function sterge() { try { root.localStorage.removeItem(K.STORAGE_KEY); } catch (e) { /* localStorage blocat */ } }

  /* ---- raspunsuri complete pe baza unui obiect r al motorului (pentru teste si modelul de durata) */
  function dinR(r) {
    var a = { sector: r.sector, marime: r.marime, procese: (r.procese || []).slice(), det: {} };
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
    ecraneScurt: ecraneScurt, ecraneDetalii: ecraneDetalii, aplicaScurt: aplicaScurt, ORE_SCURT: ORE_SCURT,
    procesDisponibile: procesDisponibile, procesIn: procesIn, catreR: catreR, oreProces: oreProces,
    ecrane: ecrane, numaraIntrebari: numaraIntrebari, pozitie: pozitie, descriere: descriere, cuvintePeEcran: cuvinteEcran,
    TOTAL_ESTIMAT: 15, cuCifre: cuCifre, faraCifre: faraCifre, nealese: nealese, motivNemasurata: motivNemasurata, alta: alta, dateInsuficiente: dateInsuficiente, subestimate: subestimate, sectoareDisponibile: sectoareDisponibile, faraVolum: faraVolum,
    INTREBARE: INTREBARE, masurate: masurate, nemasurate: nemasurate, bifate: bifate, optionale: optionale, conditieBloc: conditieBloc, MAX_MASURATE: MAX_MASURATE,
    decizii: decizii, salveaza: salveaza, incarca: incarca, sterge: sterge, dinR: dinR, infoSlab: infoSlab, opt: opt,
    SAPT_LUNA: SAPT_LUNA, areCereri: areCereri
  };
  root.DG = root.DG || {};
  root.DG.flux = flux;
  if (node) module.exports = flux;
})(typeof window !== 'undefined' ? window : globalThis);
