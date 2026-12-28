/* rezultat.js - rezultatul preliminar (fara date de contact), invitatia la raportul complet si formularul.
   DG.rezultat.deseneaza(container, ctx): ctx = { a, r, rez, deblocat, nume, laDeblocat(lead), eveniment(nume, date), reia() }.
   Tot ce apare aici e calculat de motor din raspunsuri; textele vin din continut.js. */
(function (root) {
  'use strict';
  var C = root.DG.continut, U = C.ui, K = root.DG.config, F = root.DG.flux, M = root.DG.motor, Hm = root.DG.harta, T = root.DG.trimitere;
  var R = U.rezultat;
  var SL = 4.33;

  function h(tag, atr) {
    var e = document.createElement(tag);
    if (atr) Object.keys(atr).forEach(function (k) {
      var v = atr[k];
      if (v == null || v === false) return;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = C.acorda(v);
      else if (k.indexOf('on') === 0 && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : (k === 'aria-label' || k === 'title' ? C.acorda(v) : v));
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x != null && x !== false) e.appendChild(typeof x === 'string' ? document.createTextNode(C.acorda(x)) : x); });
      else e.appendChild(typeof c === 'string' ? document.createTextNode(C.acorda(c)) : c);
    }
    return e;
  }
  function fmt(n, zec) { zec = zec || 0; return Number(n).toLocaleString('ro-RO', { minimumFractionDigits: zec, maximumFractionDigits: zec }); }
  // de la 51 de oameni cifrele sunt ordine de marime: o cifra semnificativa peste 10 (ORD se seteaza in deseneaza)
  var ORD = false;
  function unaSemn(x) { x = Number(x) || 0; if (x <= 0) return 0; var q = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)); return Math.round(x / q) * q; }
  // O singura rotunjire pentru ore, peste tot (si in app.js): sub 10 o zecimala, 10-19 intreg, 20-200 din 5 in 5, peste 200 din 10 in 10.
  function rotOre(x) {
    x = Number(x) || 0;
    if (ORD && x >= 10) return unaSemn(x);
    if (x < 10) return Math.round(x * 10) / 10;
    if (x < 20) return Math.round(x);
    if (x <= 200) return Math.round(x / 5) * 5;
    return Math.round(x / 10) * 10;
  }
  function rotInt(x) { x = Number(x) || 0; return x < 10 ? Math.round(x) : rotOre(x); }
  function ore1(n) { var x = rotOre(n); return fmt(x, x % 1 === 0 ? 0 : 1); }
  function leiNr(n) { // rotunjire onesta: nu pretindem precizie
    var x = Number(n) || 0;
    if (ORD) return x >= 100 ? unaSemn(x) : Math.round(x / 10) * 10;
    var p = x >= 20000 ? 500 : (x >= 2000 ? 100 : (x >= 500 ? 50 : 10));
    return Math.round(x / p) * p;
  }
  function lei(n) { return fmt(leiNr(n)); }
  function oreInt(n) { return fmt(rotInt(n)); }
  // interval de ore fara cifre rupte: sub o ora, pana la X sau A-B; la zero nu da nimic (apelantul explica in cuvinte)
  // intoarce { t: textul cifrei, u: 'ore' daca are nevoie de unitate, null altfel }
  function intOre(a, b) {
    a = Math.max(0, Number(a) || 0); b = Math.max(0, Number(b) || 0);
    if (b < 0.05) return null;
    if (b < 1) return { t: 'sub o oră', u: null };
    var A = rotInt(a), B = rotInt(b);
    if (B === 1) return { t: A >= 1 ? 'circa o oră' : 'până la o oră', u: null };
    if (A < 1) return { t: 'până la ' + fmt(B), u: 'ore' };
    if (A >= B) return { t: 'circa ' + fmt(B), u: 'ore' };
    return { t: fmt(A) + '-' + fmt(B), u: 'ore' };
  }
  function intOreTxt(a, b) { var r = intOre(a, b); return r ? (r.u ? C.acorda(r.t + ' ' + r.u) : r.t) : null; }
  function intLei(a, b) {
    var A = leiNr(a), B = leiNr(b);
    if (!(B > 0)) return null;
    if (A <= 0) return { t: 'până la ' + fmt(B), n: B };
    if (A >= B) return { t: 'circa ' + fmt(B), n: B };
    return { t: fmt(A) + '-' + fmt(B), n: B };
  }
  function umple(t, v) { return C.umple(t, v); }
  function jos(t) { var w = t.split(' ')[0]; if (/[A-ZĂÂÎȘȚ]/.test(w.slice(1))) return t; return t.charAt(0).toLowerCase() + t.slice(1); }
  function lista(ar) {
    if (ar.length <= 1) return ar.join('');
    return ar.slice(0, -1).join(', ') + ' și ' + ar[ar.length - 1];
  }
  function optEt(cheie, v, a) {
    var V = C.variante || {}, m = cheie === 'opriri' ? V.nume : V.etichete;
    var dom = a && m && m[cheie] && m[cheie][a.sector] && m[cheie][a.sector][v];
    if (dom) return dom;
    var o = F.opt(C.intrebari[cheie], v); return o ? (o.nume || o.eticheta) : v;
  }
  function numeProces(id, a) { return F.procesIn(id, a.sector).nume; }
  function sectorNume(a) { var s = C.sectoare[a.sector]; return s ? s.nume.replace(/\s*\(.*$/, '') : 'firma ta'; }

  /* ---------------------------------------------------------------- valorile pentru locurile {…} din texte */
  function valori(a, r, rez) {
    var v = {};
    var tot = rez.totaluri.consumat.ore_luna;
    v.sector_nume = jos(sectorNume(a));
    v.marime = a.marime ? (a.marime === '1' ? 'doar tu' : optEt('marime', a.marime).toLowerCase()) : '';
    v.nr_procese = (r.procese || []).length;
    v.ore_luna = oreInt(tot.mid); v.ore_tu = oreInt(tot.eu); v.ore_echipa = fmt(Math.max(0, rotInt(tot.mid) - rotInt(tot.eu)));
    var top = (rez.procese || []).filter(function (p) { return p.id !== 'k_coordonare'; }).sort(function (x, y) { return y.ore_sapt.mid - x.ore_sapt.mid; })[0];
    if (top) { v.proces_top = numeProces(top.id, a); v.ore_proces = oreInt(top.ore_sapt.mid * SL); }
    var vc = (rez.procese || []).filter(function (p) { return p.id === 'v_cereri'; })[0];
    var pierd = r.pierdute10;
    if (pierd != null && pierd > 0) v.pierdute = pierd;
    if (rez.cereri_pierdute && rez.cereri_pierdute.aplicabil) v.cereri_pierdute_luna = oreInt(rez.cereri_pierdute.pierdute_luna.mid) === '0' ? null : oreInt(rez.cereri_pierdute.pierdute_luna.mid);
    // expresii scurte despre cereri
    var motive = [];
    if (a.raspuns_cereri === 'maine') motive.push('răspunzi de obicei a doua zi sau mai târziu');
    else if (a.raspuns_cereri === 'nustiu') motive.push('nu știi cât durează până răspunzi la o cerere nouă');
    else if (a.raspuns_cereri === 'zi') motive.push('răspunzi de obicei în aceeași zi');
    if ((a.incidente || []).indexOf('cerere_uitata') >= 0) motive.push(jos(optEt('incidente', 'cerere_uitata', a)));
    if ((a.opriri || []).indexOf('raspunsuri') >= 0) motive.push(jos(optEt('opriri', 'raspunsuri', a)) + ' s-ar opri dacă lipsești');
    if (motive.length) v.cereri_motiv = lista(motive.slice(0, 2));
    var bani = [];
    if ((a.incidente || []).indexOf('factura_neincasata') >= 0) bani.push('o factură a rămas neîncasată mult timp');
    if ((a.opriri || []).indexOf('facturi') >= 0) bani.push('facturile și încasările s-ar opri dacă lipsești o săptămână');
    if (bani.length) v.bani_motiv = lista(bani.slice(0, 2));
    var inc = rez.procese.filter(function (p) { return p.id === 'a_incasari'; })[0];
    if (inc && inc.volum && inc.minute && inc.minute.de_la_om) { v.nr_facturi = oreInt(inc.volum.mid); v.minute = inc.minute.valoare; }
    var locuri = { cap: 'în capul tău sau al unui coleg', hartii: 'pe hârtie, în carnete și dosare', foldere: 'în foldere și fișiere răspândite', program: 'într-un program care le ține la un loc', programe_nelegate: 'în mai multe programe care nu comunică între ele' };
    var il = [].concat(a.info_loc || []).filter(function (x) { return locuri[x]; });
    if (il.length) v.loc_informatii = lista(il.map(function (x) { return locuri[x]; }));
    var greseli = (a.incidente || []).filter(function (x) { return ['oferta_gresita', 'termen_ratat', 'material_gresit', 'comanda_gresita'].indexOf(x) >= 0; });
    if (greseli.length) v.lista_incidente = lista(greseli.map(function (x) { return jos(optEt('incidente', x, a)); }));
    var idei = (a.idei || []).filter(function (x) { return x !== 'nimic'; });
    if (idei.length) v.lista_idei = lista(idei.map(function (x) { return jos(optEt('idei', x)); }));
    var frane = (a.frane || []).filter(function (x) { return x !== 'nimic'; });
    if (frane.length) v.lista_frane = lista(frane.map(function (x) { return jos(optEt('frane', x)); }));
    var ext = (a.extern || []).filter(function (x) { return x !== 'nimic'; });
    if (ext.length) v.lista_extern = lista(ext.map(function (x) { return jos(optEt('extern', x)); }));
    var sumaTxt = { sub500: 'sub 500', '500-1500': '500-1.500', '1500-3000': '1.500-3.000', '3000-6000': '3.000-6.000', peste6000: 'peste 6.000' };
    if (a.extern_suma && sumaTxt[a.extern_suma]) v.suma_extern = sumaTxt[a.extern_suma];
    if (a.directie === 'luni') v.directie_cand = 'acum câteva luni sau mai demult';
    else if (a.directie === 'nu_tin_minte') v.directie_cand = 'într-un moment pe care nu-l mai ții minte';
    if (a.coord && a.coord !== '0') { var co = F.opt(C.intrebari.coord, a.coord); v.ore_coordonare = a.coord === 'peste20' ? '20 sau mai multe' : a.coord; if (co) v._coord = co.ore; }
    if ((a.opriri || []).filter(function (x) { return x !== 'nimic'; }).length) {
      var op = (a.opriri || []).filter(function (x) { return x !== 'nimic'; });
      v.lista_opriri = lista(op.map(function (x) { return jos(optEt('opriri', x, a)); })); v.nr_opriri = op.length;
    }
    return v;
  }
  // Completeaza un text; intoarce null daca ramane vreun loc {…} fara valoare.
  function strict(t, v) {
    var lipsa = false;
    var out = String(t).replace(/\{([a-z0-9_]+)\}/gi, function (m, k) {
      if (v[k] === undefined || v[k] === null || v[k] === '') { lipsa = true; return m; }
      return String(v[k]);
    });
    return lipsa ? null : out;
  }

  /* ---------------------------------------------------------------- piese */
  function sectiune(clasa, titlu, sub) {
    var s = h('section', { class: 'rz-sectiune ' + (clasa || ''), 'aria-labelledby': null });
    if (titlu) {
      var id = 'rz-' + Math.random().toString(36).slice(2, 8);
      s.setAttribute('aria-labelledby', id);
      s.appendChild(h('h2', { class: 'rz-h2', id: id, text: titlu }));
    }
    if (sub) s.appendChild(h('p', { class: 'rz-sub', text: sub }));
    return s;
  }

  function verdict(ctx, v) {
    var a = ctx.a, rez = ctx.rez;
    var tot = rez.totaluri.consumat.ore_luna;
    var K2 = C.conectori;
    var text;
    if (!(tot.mid > 0.5)) text = R.fara_procese_titlu;
    else if (rez.castig_mic) {
      var deja = (rez.procese || []).length && rez.procese.every(function (p) { return p.mod === 'auto'; });
      var Vm = K2.castig_mic.variante;
      var putine = tot.mid < K2.castig_mic.ore_putine_luna_sub;
      // cifre mici doar cand orele consumate chiar sunt putine; altfel titlul spune unde sta munca
      if (deja) text = Vm.deja_automat;
      else if (putine && (F.nemasurate(a).length || F.alta(a))) text = R.mic_titlu_provizoriu;
      else if (putine) text = umple(Vm.sub_prag, v);
      else if (a.marime === '1' || !(tot.echipa > 0.5)) text = umple(Vm.toate_pe_tine, v);
      else if (tot.eu / tot.mid > 0.5) text = umple(Vm.multe_pe_tine, v);
      else text = umple(Vm.multe_pe_echipa, v);
    } else {
      var Rz = K2.rezumat_executiv;
      var sh = tot.mid > 0 ? tot.eu / tot.mid : 1;
      var cine = a.marime === '1' || sh >= 0.75 ? 'eu' : (sh >= 0.5 ? 'peste_jumatate' : (sh <= 0.25 ? 'echipa' : 'impartit'));
      var top = rez.blocaje && rez.blocaje.top3 && rez.blocaje.top3[0];
      var bl = Rz.blocaj.niciun_blocaj;
      if (top) {
        bl = strict(Rz.blocaj[top.id], v) || (Rz.blocaj[top.id + '_simplu'] ? strict(Rz.blocaj[top.id + '_simplu'], v) : null) || Rz.blocaj.niciun_blocaj;
      }
      if (cine === 'peste_jumatate' && top && top.id === 'dependenta_de_tine' && strict(Rz.blocaj.dependenta_de_tine_majoritar, v)) text = strict(Rz.blocaj.dependenta_de_tine_majoritar, v);
      else text = Rz.cine[cine] + ' ' + bl;
    }
    return text;
  }

  function cifraMare(ctx, v) {
    var rez = ctx.rez, a = ctx.a;
    var tot = rez.totaluri.consumat.ore_luna;
    var zile = tot.mid / 8;
    var zileTxt = zile < 1.25 ? R.zile_1 : umple(R.zile, { zile: ore1(Math.round(zile * 2) / 2) });
    var b = h('div', { class: 'rz-cifra' },
      h('p', { class: 'rz-cifra-nr', 'aria-label': oreInt(tot.mid) + ' ' + C.unitate(tot.mid, 'ore') + ' pe lună' }, h('span', { class: 'rz-nr', text: oreInt(tot.mid) }), h('span', { class: 'rz-nr-un', text: ' ' + C.unitate(tot.mid, 'ore') + ' pe lună' })),
      h('p', { class: 'rz-cifra-zile', text: zileTxt }));
    if (a.marime === '1') b.appendChild(h('p', { class: 'rz-cifra-imp', text: R.impartire_solo }));
    else if (tot.echipa > 0.5) {
      b.appendChild(h('div', { class: 'rz-imp-bara', 'aria-hidden': 'true' }, h('span', { class: 'rz-imp-eu', style: 'flex:' + tot.eu.toFixed(2) }), h('span', { class: 'rz-imp-ech', style: 'flex:' + tot.echipa.toFixed(2) })));
      b.appendChild(h('p', { class: 'rz-cifra-imp' }, h('b', { text: oreInt(tot.eu) }), ' ' + R.impartire_tu + '  ·  ', h('b', { text: fmt(Math.max(0, rotInt(tot.mid) - rotInt(tot.eu))) }), ' ' + R.impartire_echipa));
    }
    return b;
  }

  /* ---- prima ta miscare */
  function primaMiscare(ctx) {
    var pm = ctx.rez.prima_miscare, a = ctx.a;
    if (!pm) return null;
    var nume = pm.proces ? numeProces(pm.proces, a) : '';
    var cfg = R['prima_' + pm.tip];
    if (!cfg) return null;
    var titlu, text;
    if (pm.tip === 'fundatie') {
      var info = pm.motiv === 'informatie_imprastiata';
      titlu = info ? cfg.titlu_informatie : cfg.titlu;
      text = info ? cfg.informatie : (cfg[pm.fundatie] || cfg.general);
    }
    else if (pm.tip === 'reorganizare') { titlu = umple(cfg.titlu, { proces_nume: nume }); text = /^incident/.test(pm.motiv) ? umple(cfg.incident, { proces_nume: nume }) : cfg.text; }
    else if (pm.tip === 'delegare') {
      titlu = cfg.titlu;
      var urm = pm.urmeaza && pm.urmeaza.proces ? F.procesIn(pm.urmeaza.proces, a.sector) : null;
      if (urm && cfg.cu_urmeaza) text = umple(cfg.cu_urmeaza, { urmeaza_nume: urm.nume_automatizare || urm.nume, ore: ore1(pm.urmeaza.eliberat_proprietar_sapt || 0) });
      else text = pm.proces ? umple(cfg.cu_proces, { proces_nume: nume }) : cfg.text;
    }
    else if (pm.tip === 'directie') { titlu = cfg.titlu; text = cfg.text; }
    else { titlu = umple(cfg.titlu, { proces_nume: nume }); text = cfg.text; }
    var det = [];
    var spec = !!(ctx.rez.constructie && ctx.rez.constructie.constructor === 'specialist');
    if (pm.ore_estimate) det.push(umple(['fundatie', 'reorganizare', 'delegare', 'directie'].indexOf(pm.tip) < 0 ? (spec ? R.prima_ore_specialist : R.prima_ore_diy) : R.prima_ore, { lo: ore1(pm.ore_estimate.lo), hi: ore1(pm.ore_estimate.hi) }));
    if (pm.eliberat_dupa_sapt && pm.eliberat_dupa_sapt.ore_sapt >= 0.5) det.push(umple(R.prima_elib, { ore: ore1(pm.eliberat_dupa_sapt.ore_sapt) }));
    var deb = (pm.deblocheaza || []).slice(0, 4).map(function (id) { return numeProces(id, a); });
    if (deb.length && pm.tip !== 'fundatie') det.push(umple(R.prima_deblocheaza, { lista: lista(deb) }));
    var top = ctx.rez.blocaje && ctx.rez.blocaje.top3 && ctx.rez.blocaje.top3[0];
    var rest = null;
    if (top && C.blocaje[top.id] && pm.tip !== 'delegare' && pm.tip !== 'directie' && pm.blocaj !== top.id) {
      // blocaj care se rezolva cu un program si e atacat de prima miscare: spunem asta; blocajele de oameni si decizii raman in paralel
      var cuProgram = ['munca_repetata', 'cereri_care_se_racesc', 'bani_blocati'].indexOf(top.id) >= 0;
      var deOameni = ['dependenta_de_tine', 'coordonare_prin_tine', 'fara_directie', 'competente_lipsa', 'idei_amanate', 'informatie_imprastiata', 'greseli_care_scapa'].indexOf(top.id) >= 0;
      var tB = titluB(ctx, top, C.blocaje[top.id]);
      if (cuProgram && pm.tip === 'automatizare') rest = strict(R.prima_blocaj_atacat, { titlu: tB });
      else if (deOameni) rest = strict(R.prima_blocaj_ramas, { titlu: tB });
    }
    // de ce nu incepem cu activitatea cea mai mare
    var mare = (ctx.rez.procese || []).filter(function (p) { return p.id !== 'k_coordonare'; }).sort(function (x, y) { return y.ore_sapt.mid - x.ore_sapt.mid; })[0];
    var deCe = null;
    if (mare && pm.proces && mare.id !== pm.proces) {
      var motiv = pm.tip === 'reorganizare' ? R.prima_motiv_gol : (pm.tip === 'delegare' ? R.prima_motiv_om : (pm.tip === 'automatizare' ? umple(R.prima_motiv_recuperare, { nume: jos(nume) }) : R.prima_motiv_mic));
      deCe = umple(R.prima_nu_cel_mare, { mare: numeProces(mare.id, a), motiv: motiv });
    }
    var numeAut = pm.tip === 'automatizare' && pm.proces ? F.procesIn(pm.proces, a.sector).nume_automatizare : null;
    return h('section', { class: 'rz-prima', 'aria-labelledby': 'rz-prima-t' },
      h('h2', { class: 'rz-prima-et', id: 'rz-prima-t', text: R.prima_titlu }),
      h('p', { class: 'rz-prima-titlu', text: titlu }),
      numeAut ? h('p', { class: 'rz-prima-aut', text: umple(R.prima_automatizarea, { nume: numeAut }) }) : null,
      h('p', { class: 'rz-prima-text', text: text }),
      deCe ? h('p', { class: 'rz-prima-de-ce', text: deCe }) : null,
      det.length ? h('p', { class: 'rz-prima-det', text: det.join(' ') }) : null,
      rest ? h('p', { class: 'rz-prima-rest', text: rest }) : null);
  }

  /* ---- banda lunii */
  function banda(ctx) {
    var rez = ctx.rez, a = ctx.a;
    var ps = (rez.procese || []).map(function (p) {
      return { id: p.id, nume: p.id === 'k_coordonare' ? C.procese.k_coordonare.nume : numeProces(p.id, a), ore: p.ore_sapt.mid * SL,
        pru: p.recomandat ? p.eliberat.prudent.total * SL : 0, inter: p.recomandat ? p.eliberat.intermediar.total * SL : 0,
        fara: p.mod === 'auto' ? 'auto' : (!p.recomandat ? 'nerecomandata' : (p.clasa === 'reorganizeaza' || p.clasa === 'dupa_fundatie' || p.clasa === 'mai_tarziu' ? p.clasa : 'putin')) };
    }).filter(function (p) { return p.ore > 0.05; }).sort(function (x, y) { return y.ore - x.ore; });
    if (!ps.length) return null;
    var s = sectiune('rz-banda', R.banda_valoare_titlu, R.banda_sub);
    var total = rez.totaluri.eliberat;
    var bara = h('div', { class: 'banda', role: 'img', 'aria-label': R.banda_titlu + ': ' + ps.map(function (p) { return p.nume + ' ' + oreInt(p.ore) + ' ore'; }).join(', ') });
    ps.forEach(function (p, i) {
      var frac = p.ore / Math.max(0.01, rez.totaluri.consumat.ore_luna.mid);
      var seg = h('span', { class: 'seg seg-' + (i % 2), style: 'flex:' + Math.max(p.ore, rez.totaluri.consumat.ore_luna.mid * 0.025).toFixed(2), title: p.nume + ': ' + oreInt(p.ore) + ' ore pe lună' });
      if (frac >= (window.innerWidth < 760 ? 0.3 : 0.14)) seg.appendChild(h('span', { class: 'seg-et' }, h('b', { text: p.nume }), h('i', { text: oreInt(p.ore) + ' ' + C.unitate(p.ore, 'ore') })));
      if (p.inter > 0.01) seg.appendChild(h('span', { class: 'seg-int', style: 'width:' + Math.min(100, 100 * p.inter / p.ore).toFixed(1) + '%' }));
      if (p.pru > 0.01) seg.appendChild(h('span', { class: 'seg-pru', style: 'width:' + Math.min(100, 100 * p.pru / p.ore).toFixed(1) + '%' }));
      bara.appendChild(seg);
    });
    s.appendChild(bara);
    s.appendChild(h('ul', { class: 'banda-leg' },
      h('li', null, h('span', { class: 'sw-banda sw-b-cons', 'aria-hidden': 'true' }), R.banda_leg_consumat),
      h('li', null, h('span', { class: 'sw-banda sw-b-pru', 'aria-hidden': 'true' }), R.banda_leg_prudent),
      h('li', null, h('span', { class: 'sw-banda sw-b-int', 'aria-hidden': 'true' }), R.banda_leg_interm)));
    var rez_p = total.prudent.ore_luna.total, rez_i = total.intermediar.ore_luna.total;
    var totP = intOre(rez_p, rez_p), totI = intOre(rez_i, rez_i);
    var tP = !totP ? 'aproape nimic' : (totP.u ? 'circa ' + oreT(Math.round(rez_p)) : totP.t);
    var tI = !totI ? '' : (totI.u ? 'circa ' + oreT(Math.round(rez_i)) : totI.t);
    s.appendChild(h('p', { class: 'banda-total', text: rez_i > 0.5 ? umple(R.banda_total, { p: tP, i: tI }) : R.banda_nimic }));
    s.appendChild(h('details', { class: 'mai-mult banda-det' }, h('summary', { text: R.mai_mult_banda }),
      h('ul', { class: 'banda-lista' }, ps.map(function (p) {
        return h('li', null, h('span', { class: 'bl-nume', text: p.nume }), h('span', { class: 'bl-ore', text: oreInt(p.ore) + ' ore' }),
          p.inter > 0.5 ? h('span', { class: 'bl-elib', text: umple(R.banda_elib, { t: intOreTxt(p.pru, p.inter) }) }) : h('span', { class: 'bl-elib bl-fara', text: R.banda_fara[p.fara] }));
      }))));
    var nem = F.nemasurate(ctx.a);
    if (nem.length) s.appendChild(h('p', { class: 'banda-nemas', text: umple(U.precis.nemasurate_scurt, { lista: lista(nem.map(function (id) { return jos(numeProces(id, ctx.a)); })) }) }));
    s.appendChild(valoare(ctx));
    return s;
  }

  /* ---- valoare (in aceeasi sectiune cu banda lunii) */
  function valoare(ctx) {
    var rez = ctx.rez, a = ctx.a;
    var val = rez.valoare;
    var s = h('div', { class: 'rz-valoare' }, h('h3', { class: 'val-titlu', text: R.valoare_titlu }));
    var coloane = h('div', { class: 'valori' });
    var c1 = h('div', { class: 'val' },
      h('p', { class: 'val-et', text: R.valoare_consumat }),
      h('p', { class: 'val-nr' }, h('span', { text: '≈ ' + lei(val.consumat.luna.total) }), h('small', { class: 'val-un', text: unit(lei(val.consumat.luna.total).replace(/\./g, ''), 'lei') + ' ' + R.valoare_luna })));
    if (a.marime !== '1' && val.consumat.luna.echipa > 1) c1.appendChild(h('p', { class: 'val-det', text: umple(R.valoare_impartire, { eu: lei(val.consumat.luna.eu), echipa: lei(val.consumat.luna.echipa) }) }));
    var co = rez.cost_orar;
    if (co && esteNr(co.eu)) {
      var doi = a.marime !== '1' && esteNr(co.om) && Math.round(co.om) !== Math.round(co.eu) && val.consumat.luna.echipa > 1;
      c1.appendChild(h('p', { class: 'val-det val-reper', text: doi ? umple(R.ora_reper_doi, { eu: oreInt(co.eu), om: oreInt(co.om) }) : umple(R.ora_reper, { lei: oreInt(a.marime !== '1' && val.consumat.luna.echipa > val.consumat.luna.eu ? co.om : co.eu) }) }));
    }
    coloane.appendChild(c1);
    var e = rez.totaluri.eliberat;
    var oreEl = intOre(e.prudent.ore_luna.total, e.intermediar.ore_luna.total);
    var leiEl = intLei(val.eliberat.prudent.luna.total, val.eliberat.intermediar.luna.total);
    if (oreEl) {
      // sub o ora pe luna se spune in cuvinte; la zero cardul lipseste si textul de mai jos explica
      var detEu = intOre(e.prudent.ore_luna.eu, e.intermediar.ore_luna.eu);
      coloane.appendChild(h('div', { class: 'val' },
        h('p', { class: 'val-et', text: R.valoare_timp_eliberat }),
        h('p', { class: 'val-nr' }, h('span', { text: oreEl.t }), h('small', { class: 'val-un', text: (oreEl.u ? unit(e.intermediar.ore_luna.total, 'ore') + ' ' : '') + R.valoare_luna })),
        detEu && detEu.u ? h('p', { class: 'val-det', text: umple(R.valoare_ale_tale, { t: intOreTxt(e.prudent.ore_luna.eu, e.intermediar.ore_luna.eu) }) }) : null));
      if (leiEl) coloane.appendChild(h('div', { class: 'val' },
        h('p', { class: 'val-et', text: R.valoare_eliberat }),
        h('p', { class: 'val-nr' }, h('span', { text: leiEl.t }), h('small', { class: 'val-un', text: unit(leiEl.n, 'lei') + ' ' + R.valoare_luna }))));
    } else if (rez.totaluri.consumat.ore_luna.mid > 0.5) {
      coloane.appendChild(h('div', { class: 'val' }, h('p', { class: 'val-et', text: R.valoare_timp_eliberat }), h('p', { class: 'val-det', text: R.valoare_zero })));
    }
    s.appendChild(coloane);
    s.appendChild(h('p', { class: 'val-nota', text: R.valoare_nota }));
    if (rez.ordin_de_marime) s.appendChild(h('p', { class: 'val-nota val-ordin', text: R.ordin_nota }));
    return s;
  }

  /* ---- harta cu comutator */
  function sectiuneHarta(ctx) {
    var rez = ctx.rez;
    var s = sectiune('rz-harta', R.harta_titlu);
    var st = Hm.dinRezultat(rez);
    var ai = st.filter(function (x) { return x.ai; });
    var wrap = h('div', { class: 'rz-harta-grid' });
    var stanga = h('div', { class: 'rz-harta-svg' });
    var dreapta = h('div', { class: 'rz-harta-text' });
    var intro = h('p', { class: 'rz-harta-intro', 'aria-live': 'polite', text: R.harta_intro_azi });
    var comut = h('div', { class: 'comutator', role: 'radiogroup', 'aria-label': R.harta_comutator });
    var harta = Hm.creeaza(stanga, { id: 'r', stare: st, mod: 'azi', fara_animatie: false });
    function seteaza(mod) {
      harta.actualizeaza(st, mod);
      intro.textContent = mod === 'ai' ? R.harta_intro_cu : R.harta_intro_azi;
      comut.querySelectorAll('label').forEach(function (l) { l.classList.toggle('sel', l.querySelector('input').value === mod); });
      stanga.setAttribute('data-mod', mod);
    }
    [['azi', R.harta_azi], ['ai', R.harta_cu]].forEach(function (p, i) {
      var inp = h('input', { type: 'radio', name: 'harta-mod', value: p[0], id: 'hm-' + p[0], checked: i === 0 ? 'checked' : null, class: 'comut-in' });
      inp.addEventListener('change', function () { seteaza(p[0]); });
      comut.appendChild(h('label', { class: 'comut' + (i === 0 ? ' sel' : ''), for: 'hm-' + p[0] }, inp, p[1]));
    });
    dreapta.appendChild(comut);
    dreapta.appendChild(intro);
    var leg = h('div', { class: 'rz-legenda' });
    Hm.legenda(leg, true);
    dreapta.appendChild(leg);
    dreapta.appendChild(h('p', { class: 'rz-legenda-linii', text: U.harta.legenda_linii }));
    if (ai.length) dreapta.appendChild(h('p', { class: 'rz-harta-ai', text: (rez.castig_mic ? 'Departamente cu câteva ore eliberabile, dar nu destule pentru un program nou: ' : 'Departamente cu automatizări recomandate: ') + lista(ai.map(function (x) { return U.harta.nume[x.id]; })) + '.' }));
    wrap.appendChild(stanga); wrap.appendChild(dreapta);
    s.appendChild(wrap);
    return s;
  }

  /* ---- blocaje: dovada compusa din blocaje.top3[].dovada, aceeasi logica ca in raport.js (dovadaB, titluB, poatiB, inseamnaB) */
  function esteNr(x) { return typeof x === 'number' && isFinite(x); }
  function oreT(x) { // «o oră», «5 ore», «20 de ore», «1,5 ore»
    var t = ore1(x);
    return t === '1' ? 'o oră' : C.acorda(t + ' ore');
  }
  function unit(n, cuv) { // doar cuvantul, dupa un numar afisat separat: «de lei», «ore»
    return C.acorda(oreInt(n) + ' ' + cuv).replace(/^\S+\s+/, '');
  }
  function cap1(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }
  // logica blocajelor (dovada, titlul, ce inseamna, ce poti face) e in raport.js: un singur loc, ca ecranul si raportul sa nu se contrazica
  function mRaport(ctx) {
    if (!ctx.__mRaport || ctx.__mRaport.rez !== ctx.rez) { ctx.__mRaport = root.DG.raport.blocaj.model(ctx.r, ctx.rez, {}); }
    return ctx.__mRaport;
  }
  function dovadaB(ctx, b) { return root.DG.raport.blocaj.dovada(mRaport(ctx), b); }
  function titluB(ctx, b, B) { return root.DG.raport.blocaj.titluB(mRaport(ctx), b, B); }
  function poatiB(ctx, b, B) { return root.DG.raport.blocaj.poatiB(mRaport(ctx), b, B); }
  function inseamnaB(ctx, b, B) { return root.DG.raport.blocaj.inseamnaB(mRaport(ctx), b, B); }

  /* ---- blocaje */
  function blocaje(ctx, v) {
    var rez = ctx.rez;
    var top = (rez.blocaje && rez.blocaje.top3) || [];
    var afisate = [];
    top.forEach(function (b) {
      var B = C.blocaje[b.id];
      var dov = dovadaB(ctx, b);
      if (!dov) return; // niciun blocaj fara dovada din raspunsuri
      afisate.push({ id: b.id, titlu: titluB(ctx, b, B), dov: dov, inseamna: inseamnaB(ctx, b, B), poti: poatiB(ctx, b, B) });
    });
    var s = sectiune('rz-blocaje', afisate.length === 1 ? R.blocaje_titlu_unul : umple(R.blocaje_titlu, { n: afisate.length || '' }).replace(/\s+/g, ' '));
    if (!afisate.length) { s.querySelector('h2').textContent = R.blocaje_titlu_unul; s.appendChild(h('p', { class: 'rz-sub', text: R.blocaje_niciunul })); return s; }
    var ol = h('ol', { class: 'blocaje blocaje-' + afisate.length });
    afisate.forEach(function (x, i) {
      var doua = h('div', { class: 'blocaj-doua' },
        h('div', null, h('h4', { text: R.blocaj_ce_inseamna }), h('p', { text: x.inseamna })),
        h('div', null, h('h4', { text: R.blocaj_ce_poti }), h('p', { text: x.poti })));
      var corp = h('div', { class: 'blocaj-corp' },
        h('h3', { class: 'blocaj-titlu', text: x.titlu }),
        h('p', { class: 'blocaj-dovada', text: x.dov }));
      if (i === 0) corp.appendChild(doua);
      else corp.appendChild(h('details', { class: 'mai-mult' }, h('summary', { text: R.mai_mult_blocaj }), doua));
      ol.appendChild(h('li', { class: 'blocaj', 'data-blocaj': x.id },
        h('span', { class: 'blocaj-nr', 'aria-hidden': 'true', text: String(i + 1) }), corp));
    });
    s.appendChild(ol);
    return s;
  }

  /* ---- departamente */
  function dovadaDep(d, a) {
    var grupuri = {};
    (d.semnale || []).forEach(function (x) {
      var cheie = x.tip === 'incident' ? 'incidente' : (x.tip === 'idee' ? 'idei' : (x.tip === 'extern' ? 'extern' : (x.tip === 'frana' ? 'frane' : (x.tip === 'directie' ? 'directie' : 'scop'))));
      var et = x.tip === 'scop' ? 'nu știi încă' : optEt(cheie, x.cheie);
      (grupuri[x.tip] = grupuri[x.tip] || []).push(jos(et));
    });
    var bucati = [];
    ['idee', 'extern', 'incident', 'directie', 'scop', 'frana'].forEach(function (t) {
      if (grupuri[t]) bucati.push(umple(R.dep_semnal[t], { x: lista(grupuri[t]) }));
    });
    return bucati.length ? strict(R.dep_fara_text, { lista: lista(bucati) }) : '';
  }
  function departamente(ctx) {
    var rez = ctx.rez, a = ctx.a;
    var toate = (rez.departamente || []).filter(function (d) { return d.stare !== 'neanalizat'; });
    var cuOre = toate.filter(function (d) { return d.ore_eliberate_sapt > 0.05; })
      .sort(function (x, y) { return (y.ore_eliberate_sapt - x.ore_eliberate_sapt) || (y.scor - x.scor); }).slice(0, 4);
    var fara = toate.filter(function (d) { return !(d.ore_eliberate_sapt > 0.05) && d.scor >= 25 && (d.semnale || []).length; })
      .sort(function (x, y) { return y.scor - x.scor; }).slice(0, 3);
    if (!cuOre.length && !fara.length) return null;
    var s = sectiune('rz-dep', R.dep_titlu, R.dep_sub);
    function motiv(d) {
      var m = (d.motive || []).filter(function (k) { return R.dep_motive[k]; })[0];
      return m ? R.dep_motive[m] : '';
    }
    if (cuOre.length) {
      var primul = cuOre[0];
      var D0 = C.departamente[primul.id];
      var lead = h('div', { class: 'dep-lead' },
        h('h3', { class: 'dep-nume', text: D0.nume }),
        h('p', { class: 'dep-rol', text: D0.rol }),
        h('p', { class: 'dep-ore', text: umple(R.dep_ore, { ore: oreT(Math.max(1, Math.round(primul.ore_eliberate_sapt * SL))) }) }),
        h('details', { class: 'mai-mult' }, h('summary', { text: R.mai_mult_dep }),
          h('p', { class: 'dep-motiv', text: motiv(primul) }),
          h('ul', { class: 'dep-ia' }, D0.ce_ar_prelua.slice(0, 3).map(function (t) { return h('li', { text: t }); })),
          h('p', { class: 'dep-ramane' }, h('b', { text: R.dep_ramane + ': ' }), D0.ramane_om)));
      var rest = h('ol', { class: 'dep-rest', start: '2' }, cuOre.slice(1).map(function (d) {
        var D = C.departamente[d.id];
        return h('li', null,
          h('div', null, h('h3', { class: 'dep-nume-mic', text: D.nume }), h('p', { class: 'dep-motiv', text: motiv(d) })),
          h('p', { class: 'dep-ore-mic', text: umple(R.dep_ore, { ore: oreT(Math.max(1, Math.round(d.ore_eliberate_sapt * SL))) }) }));
      }));
      s.appendChild(h('div', { class: 'dep-grid' }, lead, rest));
    }
    if (fara.length) {
      s.appendChild(h('details', { class: 'mai-mult dep-fara' },
        h('summary', { text: R.dep_fara_titlu }),
        h('p', { class: 'dep-fara-s', text: R.dep_fara_sub }),
        h('ul', null, fara.map(function (d) {
          return h('li', null, h('b', { text: C.departamente[d.id].nume + ': ' }), dovadaDep(d, a));
        }))));
    }
    return s;
  }

  /* ---- 3 automatizari */
  function alegeAutomatizari(rez) {
    var ps = (rez.procese || []).filter(function (p) { return p.recomandat; });
    var primele = (rez.totaluri.primele && rez.totaluri.primele.procese) || [];
    var ordine = [];
    ps.filter(function (p) { return primele.indexOf(p.id) >= 0; }).sort(function (x, y) { return y.prioritate.scor - x.prioritate.scor; }).forEach(function (p) { ordine.push(p); });
    ps.filter(function (p) { return ordine.indexOf(p) < 0; }).sort(function (x, y) { return y.eliberat.intermediar.total - x.eliberat.intermediar.total; }).forEach(function (p) { ordine.push(p); });
    return ordine.filter(function (p) { return p.eliberat.intermediar.total > 0.02; }).slice(0, 3);
  }
  function detaliiAut(P) {
    return h('div', { class: 'aut-detalii' },
      h('div', { class: 'aut-azi-dupa' },
        h('div', { class: 'aut-col' }, h('h4', { text: R.aut_azi }), h('p', { text: P.azi })),
        h('span', { class: 'aut-sageata', 'aria-hidden': 'true', text: '→' }),
        h('div', { class: 'aut-col aut-col-dupa' }, h('h4', { text: R.aut_dupa }), h('p', { text: P.dupa }))),
      h('div', { class: 'aut-jos' },
        h('div', null, h('h4', { text: R.aut_ramane }), h('ul', null, P.ramane_om.map(function (t) { return h('li', { text: t }); }))),
        h('div', null, h('h4', { text: R.aut_pas }), h('p', { text: P.primul_pas }))));
  }
  function automatizari(ctx) {
    var rez = ctx.rez, a = ctx.a;
    if (rez.castig_mic) return null;
    var lista3 = alegeAutomatizari(rez);
    var s = sectiune('rz-aut', R.aut_titlu, lista3.length ? R.aut_sub : null);
    if (!lista3.length) { s.appendChild(h('p', { class: 'rz-sub', text: R.aut_fara })); return s; }
    var ol = h('ol', { class: 'aut' });
    lista3.forEach(function (p, i) {
      var P = F.procesIn(p.id, a.sector);
      var pru = p.eliberat.prudent.total * SL, int = p.eliberat.intermediar.total * SL;
      ol.appendChild(h('li', { class: 'aut-rand', 'data-proces': p.id },
        h('div', { class: 'aut-cap' },
          h('span', { class: 'aut-nr', 'aria-hidden': 'true', text: String(i + 1) }),
          h('div', null, h('h3', { class: 'aut-nume', text: P.nume_automatizare }),
            h('p', { class: 'aut-clasa', text: R.aut_clase[p.clasa] || '' })),
          h('p', { class: 'aut-ore', text: umple(R.aut_ore, { t: cap1(intOreTxt(pru, int) || R.aut_ore_zero) }) })),
        i === 0 ? detaliiAut(P) : h('details', { class: 'mai-mult' }, h('summary', { text: R.mai_mult_aut }), detaliiAut(P))));
    });
    s.appendChild(ol);
    return s;
  }

  /* ---- idei */
  function idei(ctx) {
    var rez = ctx.rez;
    var li = rez.loc_idei;
    var s = sectiune('rz-idei', R.idei_titlu);
    if (!li || !li.total_idei) { s.appendChild(h('p', { class: 'rz-sub', text: R.idei_fara })); return (ctx.a.idei || []).filter(function (x) { return x !== 'nimic'; }).length ? s : null; }
    var d = li.ore_eu_90_zile;
    var n = li.idei.length;
    s.appendChild(h('p', { class: 'rz-sub', text: umple(d.intermediar < 1 ? R.idei_sub_zero : R.idei_sub, { n: n, idei_cuvant: n === 1 ? 'idee' : 'idei', t: intOreTxt(d.prudent, d.intermediar) }) }));
    var incap = li.idei.filter(function (x) { return x.incape_intermediar; });
    var lstIdei = h('ul', { class: 'idei' }, li.idei.map(function (x) {
      var o = C.oportunitati[x.id];
      var stare = x.incape_prudent ? 'ok' : (x.incape_intermediar ? 'interm' : 'nu');
      return h('li', { class: 'idee idee-' + stare },
        h('h3', { class: 'idee-nume', text: o.nume }),
        h('p', { class: 'idee-eticheta', text: stare === 'ok' ? R.idei_prudent : (stare === 'interm' ? R.idei_interm : R.idei_neincape) }),
        h('p', { class: 'idee-ore', text: umple(R.idei_nevoie, { lo: oreInt(x.ore.lo), hi: oreInt(x.ore.hi) }) }),
        stare !== 'nu' ? h('p', { class: 'idee-pas' }, h('b', { text: R.idei_primul + ': ' }), o.primul_pas) : null);
    }));
    var ideiDet = h('details', { class: 'mai-mult idei-det' }, h('summary', { text: umple(R.mai_mult_idei, { n: n, idei_cuvant: n === 1 ? 'idee' : 'idei' }) }), lstIdei);
    var concl;
    if (incap.length === n) concl = R.idei_ajung_toate;
    else if (incap.length) concl = umple(R.idei_ajung_unele, { k: incap.length, n: n, lista: lista(incap.map(function (x) { return '«' + C.oportunitati[x.id].nume + '»'; })) });
    else {
      var mica = li.idei.slice().sort(function (x, y) { return x.ore.lo - y.ore.lo; })[0];
      var p = 100 * d.intermediar / Math.max(1, mica.ore.lo);
      // ce vine dupa: primele automatizari, daca planul are, altfel prima delegare si pasii scrisi
      var cuAut = ((rez.plan && rez.plan.pasi) || []).some(function (x) { return x.tip === 'automatizare'; });
      var nm = C.oportunitati[mica.id].nume;
      if (d.intermediar < 1) concl = umple(R.idei_zero, { nume: nm, lo: oreInt(mica.ore.lo), hi: oreInt(mica.ore.hi), dupa_ideile: cuAut ? R.idei_dupa_automat_zero : R.idei_dupa_delegare_zero });
      else if (p >= 90) concl = umple(R.idei_aproape, { nume: nm, lo: oreInt(mica.ore.lo), hi: oreInt(mica.ore.hi), dupa: cuAut ? R.idei_dupa_automat : R.idei_dupa_delegare });
      else concl = umple(R.idei_lipsesc, { nume: nm, lo: oreInt(mica.ore.lo), hi: oreInt(mica.ore.hi), lipsesc: oreInt(Math.max(1, mica.ore.lo - d.intermediar)), dupa: cuAut ? R.idei_dupa_automat : R.idei_dupa_delegare });
    }
    s.appendChild(h('p', { class: 'idei-concluzie', text: concl }));
    s.appendChild(ideiDet);
    return s;
  }

  /* ---- «Fa cifrele mai precise»: intrebari optionale dupa rezultat; fiecare raspuns recalculeaza pe loc */
  function precis(ctx) {
    var a = ctx.a, P = U.precis;
    if ((ctx.deblocat && !ctx.detaliat) || !ctx.recalculeaza) return null; // in raportul deschis nu se mai schimba cifrele
    var stare = ctx.precis || { deschis: false };
    var nem = F.nemasurate(a);
    var chei = F.optionale(a);
    var det = h('details', { class: 'precis', id: 'precis' },
      h('summary', null, h('span', { class: 'precis-t', text: P.titlu }), h('span', { class: 'precis-s', text: P.buton })));
    if (stare.deschis) det.open = true;
    det.addEventListener('toggle', function () { stare.deschis = det.open; });
    det.appendChild(h('p', { class: 'precis-sub', text: P.sub }));
    if (nem.length) {
      det.appendChild(h('div', { class: 'precis-nem' },
        h('h3', { class: 'precis-h', text: P.nemasurate }),
        h('p', { class: 'precis-aj', text: P.nemasurate_sub }),
        h('ul', null, nem.map(function (id) {
          return h('li', null, h('span', { text: cap1(numeProces(id, a)) }),
            h('button', { type: 'button', class: 'btn btn-line btn-mic', id: 'masoara-' + id, 'data-masoara': id, onclick: function () { ctx.masoara(id); } }, P.masoara));
        }))));
    }
    chei.forEach(function (k) {
      var d = F.descriere({ tip: 'q', cheie: k }, a);
      var multi = d.tip === 'multiplu';
      var fs = h('fieldset', { class: 'pr-q', 'data-pr': k }, h('legend', { class: 'pr-leg', text: d.titlu }));
      if (d.ajutor) fs.appendChild(h('p', { class: 'pr-aj', text: d.ajutor }));
      var cur = a[k];
      var lista_ = h('div', { class: 'pr-opt-lista' });
      d.optiuni.forEach(function (o, i) {
        var id = 'pr-' + k + '-' + i;
        var bifat = multi ? (Array.isArray(cur) && cur.indexOf(o.v) >= 0) : cur === o.v;
        var inp = h('input', { type: multi ? 'checkbox' : 'radio', name: 'pr-' + k, id: id, value: o.v, class: 'pr-in', checked: bifat ? 'checked' : null });
        inp.addEventListener('change', function () { raspunde(k, o.v, d, id); });
        lista_.appendChild(h('label', { class: 'pr-opt' + (bifat ? ' pr-sel' : ''), for: id }, inp, h('span', { text: o.eticheta })));
      });
      fs.appendChild(lista_);
      det.appendChild(fs);
    });
    if (!chei.length && !nem.length) det.appendChild(h('p', { class: 'precis-aj', text: P.nimic_de_adaugat }));
    function raspunde(k, v, d, id) {
      var chei2 = [k];
      if (d.tip === 'multiplu') {
        var arr = Array.isArray(a[k]) ? a[k].slice() : [];
        var ex = d.exclusiva;
        var i = arr.indexOf(v);
        if (i >= 0) arr.splice(i, 1);
        else { if (ex && v === ex) arr = [ex]; else { arr = arr.filter(function (x) { return x !== ex; }); arr.push(v); } }
        if (arr.length) a[k] = arr; else delete a[k];
      } else a[k] = v;
      if (k === 'extern' && !(a.extern || []).some(function (x) { return x !== 'nimic'; })) { delete a.extern_suma; chei2.push('extern_suma'); }
      ctx.recalculeaza(chei2, id);
    }
    return det;
  }

  /* ---- precizie + cum am calculat */
  function precizie(ctx) {
    var rez = ctx.rez, a = ctx.a;
    var inc = rez.incredere;
    var s = sectiune('rz-precizie', R.precizie_titlu);
    var nivel = inc.nivel;
    s.appendChild(h('p', { class: 'prec-nivel' }, h('span', { class: 'prec-semn prec-' + nivel, 'aria-hidden': 'true' }), h('b', { text: R.precizie_niveluri[nivel] || nivel })));
    s.appendChild(h('p', { class: 'rz-sub', text: R.precizie_text[nivel] || '' }));
    var cresc = (inc.ce_ar_creste_precizia || []).slice(0, 3).map(function (c) {
      var t = R.precizie_cresc[c.cheie];
      if (!t || (ctx.recalculeaza && !ctx.deblocat && ['campuri_lipsa', 'cost_eu', 'cost_om'].indexOf(c.cheie) >= 0)) return null; // acestea sunt intrebarile din «Fă cifrele mai precise»
      var nume = (c.procese || []).map(function (id) { return jos(numeProces(id, a)); });
      return umple(t, { lista: nume.slice(0, 3).join(', ') });
    }).filter(Boolean);
    var pr = precis(ctx);
    if (pr) { s.appendChild(pr); if (cresc.length) pr.appendChild(h('div', { class: 'prec-ridica' }, h('h3', { text: R.precizie_ridica }), h('ul', null, cresc.map(function (t) { return h('li', { text: t }); })))); cresc = []; }
    if (cresc.length) s.appendChild(h('div', { class: 'prec-ridica' }, h('h3', { text: R.precizie_ridica }), h('ul', null, cresc.map(function (t) { return h('li', { text: t }); }))));
    // cum am calculat
    var det = h('details', { class: 'calcul', id: 'calcul' }, h('summary', { text: R.calcul_titlu }));
    det.appendChild(h('p', { text: R.calcul_intro }));
    det.appendChild(h('ul', { class: 'formule' }, h('li', { text: R.calcul_formula }), h('li', { text: R.calcul_valoare }), h('li', { text: R.calcul_liber })));
    var co = rez.cost_orar;
    det.appendChild(h('p', { text: umple(R.calcul_cost_orar, { eu: oreInt(co.eu), om: oreInt(co.om), implicit: co.implicit ? R.calcul_implicit : '' }) }));
    det.appendChild(h('p', { text: umple(R.calcul_pregatire, { scor: oreInt(rez.pregatire.scor), factor: fmt(rez.pregatire.factor, 2) }) }));
    var C2 = R.calcul_col;
    var tabel = h('table', { class: 'tabel-calcul' },
      h('thead', null, h('tr', null, [C2.munca, C2.volum, C2.durata, C2.ore, C2.valoare, C2.prudent, C2.interm].map(function (t) { return h('th', { scope: 'col', text: t }); }))));
    var corp = h('tbody');
    var tOre = 0, tVal = 0, tP = 0, tI = 0;
    (rez.procese || []).forEach(function (p) {
      var Pr = p.id === 'k_coordonare' ? C.procese.k_coordonare : F.procesIn(p.id, a.sector);
      var vol = p.volum.exact || p.volum.lo === p.volum.hi ? fmt(p.volum.mid, p.volum.mid % 1 ? 1 : 0) : fmt(p.volum.lo) + '-' + fmt(p.volum.hi);
      vol += p.id === 'k_coordonare' ? ' ore ' + R.calcul_pe_sapt : ' ' + (p.volum.perioada === 'luna' ? R.calcul_pe_luna : R.calcul_pe_sapt);
      var dur = p.id === 'k_coordonare' ? '-' : umple(p.minute.de_la_om ? R.calcul_min : R.calcul_reper, { n: oreInt(p.minute.valoare) });
      var oreL = p.ore_sapt.mid * SL, pr = p.recomandat ? p.eliberat.prudent.total * SL : 0, it = p.recomandat ? p.eliberat.intermediar.total * SL : 0;
      tOre += oreL; tVal += p.consumat_valoare_luna; tP += pr; tI += it;
      corp.appendChild(h('tr', null,
        h('th', { scope: 'row', 'data-et': C2.munca, text: p.id === 'k_coordonare' ? Pr.nume : Pr.nume }),
        h('td', { 'data-et': C2.volum, text: vol }), h('td', { 'data-et': C2.durata, text: dur }),
        h('td', { 'data-et': C2.ore, text: ore1(oreL) }), h('td', { 'data-et': C2.valoare, text: lei(p.consumat_valoare_luna) + ' lei' }),
        h('td', { 'data-et': C2.prudent, text: ore1(pr) + ' ore' }), h('td', { 'data-et': C2.interm, text: ore1(it) + ' ore' })));
    });
    corp.appendChild(h('tr', { class: 'total' },
      h('th', { scope: 'row', text: R.calcul_total }), h('td', null), h('td', null),
      h('td', { 'data-et': C2.ore, text: ore1(tOre) }), h('td', { 'data-et': C2.valoare, text: lei(tVal) + ' lei' }),
      h('td', { 'data-et': C2.prudent, text: ore1(tP) + ' ore' }), h('td', { 'data-et': C2.interm, text: ore1(tI) + ' ore' })));
    tabel.appendChild(corp);
    det.appendChild(h('div', { class: 'tabel-wrap', role: 'region', 'aria-label': R.calcul_titlu, tabindex: '0' }, tabel));
    det.appendChild(h('h3', { class: 'calcul-note-t', text: R.calcul_notele }));
    det.appendChild(h('ul', { class: 'calcul-note' }, C.conectori.note_metoda.map(function (t) { return h('li', { text: t }); })));
    s.appendChild(det);
    return s;
  }

  /* ---- castig mic */
  function castigMic(ctx, v) {
    var rez = ctx.rez;
    if (!rez.castig_mic) return null;
    var K2 = C.conectori.castig_mic;
    var pasi = K2.pasi_alternativi;
    var pm = rez.prima_miscare;
    var alt = pasi[0];
    var putine = rez.totaluri.consumat.ore_luna.mid < K2.ore_putine_luna_sub;
    var t = umple(putine ? K2.text_putine : K2.text, { ore_luna: v.ore_luna, alt_pas: alt });
    // mesajul legat de firma: activitatea cea mai mare, orele ei, de ce programul nu iese pe plus si ce scade mai repede orele
    var a = ctx.a;
    var tot = rez.totaluri.consumat.ore_luna;
    var mare = (rez.procese || []).filter(function (p) { return p.id !== 'k_coordonare'; }).sort(function (x, y) { return y.ore_sapt.mid - x.ore_sapt.mid; })[0];
    var coord = (rez.procese || []).filter(function (p) { return p.id === 'k_coordonare'; })[0];
    var parteCoord = coord && tot.mid > 0 ? (coord.ore_sapt.mid * SL) / tot.mid : 0;
    var nem = F.nemasurate(a).length + (F.alta(a) ? 1 : 0);
    var parteNem = nem ? nem / Math.max(1, F.bifate(a).length + (F.alta(a) ? 1 : 0)) : 0;
    var provizoriu = parteCoord + parteNem > 0.5;
    var firma = null;
    if (mare) {
      var cineMare = a.det && a.det[mare.id] && a.det[mare.id].cine;
      firma = umple(cineMare === 'echipa' || a.marime === '1' ? R.mic_firma : R.mic_firma_deleg, { nume: numeProces(mare.id, a), ore: oreT(rotInt(mare.ore_sapt.mid * SL)) });
    }
    return h('section', { class: 'rz-sectiune rz-mic', 'aria-labelledby': 'rz-mic-t' },
      h('h2', { class: 'rz-h2', id: 'rz-mic-t', text: provizoriu ? R.mic_titlu_provizoriu : K2.titlu }),
      firma ? h('p', { class: 'rz-sub rz-mic-firma', text: firma }) : null,
      provizoriu ? h('p', { class: 'rz-sub rz-mic-prov', text: R.mic_provizoriu }) : null,
      h('p', { class: 'rz-sub', text: t }),
      h('h3', { class: 'rz-mic-alt', text: R.castig_mic_alt }),
      h('ul', { class: 'mic-pasi' }, pasi.map(function (p) { return h('li', { text: p.charAt(0).toUpperCase() + p.slice(1) + '.' }); })),
      h('p', { class: 'rz-sub', text: R.castig_mic_raport }));
  }

  /* ---- invitatie + previzualizare + formular */
  function invitatie(ctx, v) {
    var rez = ctx.rez, a = ctx.a;
    var mic = rez.castig_mic;
    var s = h('section', { class: 'rz-sectiune rz-invitatie', id: 'invitatie', 'aria-labelledby': 'rz-inv-t' });
    var cap = h('div', { class: 'inv-cap' },
      h('h2', { class: 'rz-h2', id: 'rz-inv-t', text: R.invitatie_titlu }),
      h('p', { class: 'rz-sub', text: R.invitatie_sub }));
    s.appendChild(cap);
    var nAut = rez.implementare && rez.implementare.total ? rez.implementare.total.automatizari : 0;
    var nDep = (rez.departamente || []).length;
    var etape = rez.plan && rez.plan.etape ? rez.plan.etape : {};
    var are = [];
    var blocB = ((rez.blocaje && rez.blocaje.top3) || []).filter(function (b) { return dovadaB(ctx, b); });
    var nBloc = blocB.length;
    var totLuna = rez.totaluri.consumat.ore_luna.mid;
    // doar ce contine cu adevarat raportul acestei firme, cu numele activitatii si cifra ei
    var aut1 = !mic ? alegeAutomatizari(rez)[0] : null;
    if (aut1) are.push(umple(R.primesti_aut, { nume: F.procesIn(aut1.id, a.sector).nume_automatizare, ore: oreT(rotInt(aut1.ore_sapt.mid * SL)) }));
    if (mic && totLuna > 0.5) are.push(umple(R.primesti_mic, { ore: oreT(rotInt(totLuna)) }));
    if (blocB[0]) are.push(umple(R.primesti_blocaj, { titlu: titluB(ctx, blocB[0], C.blocaje[blocB[0].id]) }));
    var depN = (rez.departamente || []).filter(function (d) { return d.stare !== 'neanalizat'; }).sort(function (x, y) { return y.scor - x.scor; }).slice(0, 3).map(function (d) { return C.departamente[d.id].nume; });
    if (depN.length) are.push(umple(R.primesti_dep, { lista: depN.join(', ') }));
    if (!mic && rez.plan && rez.plan.pasi && rez.plan.pasi.length) are.push(R.primesti_plan);
    if (mic) { are.push(R.invitatie_lista.mic_plan); are.push(R.invitatie_lista.mic_masurare); }
    if (rez.cereri_pierdute && rez.cereri_pierdute.aplicabil) are.push(R.invitatie_lista.simulator);
    var grid = h('div', { class: 'inv-grid' });
    var st = h('div', { class: 'inv-stanga' },
      h('h3', { class: 'inv-h3', text: R.primesti_titlu }),
      h('ul', { class: 'inv-lista' }, are.map(function (t) { return h('li', { text: t }); })));
    // previzualizare: cuprinsul cu numele automatizarilor lui
    var aut = alegeAutomatizari(rez).map(function (p) { return F.procesIn(p.id, a.sector).nume_automatizare; });
    var deps = (rez.departamente || []).filter(function (d) { return d.stare !== 'neanalizat'; }).sort(function (x, y) { return y.scor - x.scor; }).slice(0, 4).map(function (d) { return C.departamente[d.id].nume; });
    var cuprins = [
      [R.invitatie_cuprins.rezumat, null],
      [R.invitatie_cuprins.harta, deps.length ? deps.join(', ') : null]
    ];
    if (!mic && aut.length) cuprins.push([R.invitatie_cuprins.automatizari, aut.join(' · ')]);
    if (!mic) cuprins.push([R.invitatie_cuprins.plan, etape['30'] && etape['30'].length ? ((etape['30'].length === 1 ? 'un pas' : etape['30'].length + ' pași') + ' cu repere terminate în primele 30 de zile') : null]);
    if (mic) cuprins.push([R.invitatie_cuprins.plan_mic, null]);
    if (!mic) cuprins.push([R.invitatie_cuprins.costuri, null]);
    cuprins.push([umple(R.invitatie_cuprins.sector, { sector: jos(sectorNume(a)) }), null]);
    var prev = h('div', { class: 'previzualizare', role: 'group', 'aria-label': R.invitatie_previzualizare },
      h('p', { class: 'prev-titlu', text: R.invitatie_previzualizare }),
      h('ol', { class: 'prev-lista' }, cuprins.map(function (c) {
        return h('li', null, h('span', { class: 'prev-t', text: c[0] }), c[1] ? h('span', { class: 'prev-s', text: c[1] }) : null);
      })));
    st.appendChild(h('details', { class: 'mai-mult prev-det' }, h('summary', { text: R.invitatie_cuprins_titlu }), prev));
    grid.appendChild(st);
    grid.appendChild(formular(ctx));
    s.appendChild(grid);
    return s;
  }

  function formular(ctx) {
    var Fm = C.final.formular, U2 = U.formular;
    var form = h('form', { class: 'form', id: 'form-raport', novalidate: 'novalidate', 'aria-labelledby': 'form-titlu' });
    var afisat = null;
    var camp = function (id, eticheta, tip, auto, ajutor, req) {
      var err = h('p', { class: 'camp-eroare', id: 'e-' + id, hidden: true, role: 'alert' });
      var inp = h('input', { type: tip, id: 'f-' + id, name: id, class: 'camp-in', autocomplete: auto, 'aria-describedby': 'e-' + id + (ajutor ? ' d-' + id : ''), required: req ? 'required' : null, 'aria-required': req ? 'true' : null, inputmode: tip === 'tel' ? 'tel' : (tip === 'email' ? 'email' : null), maxlength: id === 'nume' ? '80' : '120' });
      return h('div', { class: 'camp' }, h('label', { for: 'f-' + id, text: eticheta }), inp, ajutor ? h('p', { class: 'camp-ajutor', id: 'd-' + id, text: ajutor }) : null, err);
    };
    var telReq = K.TELEFON_OBLIGATORIU;
    form.appendChild(h('h3', { class: 'form-titlu', id: 'form-titlu', text: Fm.titlu }));
    form.appendChild(camp('nume', U2.nume, 'text', 'name', null, true));
    form.appendChild(camp('email', U2.email, 'email', 'email', null, true));
    form.appendChild(camp('telefon', U2.telefon, 'tel', 'tel', Fm.cine_poate_contacta, telReq));
    // capcana anti-spam: camp ascuns pentru oameni
    form.appendChild(h('div', { class: 'cap', 'aria-hidden': 'true' }, h('label', { for: 'f-web', text: U2.capcana }), h('input', { type: 'text', id: 'f-web', name: 'web', tabindex: '-1', autocomplete: 'off' })));
    var mk = h('input', { type: 'checkbox', id: 'f-marketing', name: 'marketing' });
    form.appendChild(h('div', { class: 'camp-mk' }, mk, h('label', { for: 'f-marketing', text: Fm.marketing.eticheta })));
    var mesaj = h('p', { class: 'form-mesaj', id: 'form-mesaj', role: 'alert', hidden: true });
    form.appendChild(mesaj);
    var buton = h('button', { type: 'submit', class: 'btn btn-coral btn-mare', id: 'btn-deschide' }, Fm.buton);
    form.appendChild(buton);
    var inf = U.formular.informare;
    form.appendChild(h('p', { class: 'form-operator', text: inf.operator + ' ' + Fm.nota_calcul }));
    form.appendChild(h('details', { class: 'informare' }, h('summary', { class: 'informare-buton' }, h('span', { text: U2.informare_buton }), h('span', { class: 'informare-sageata', 'aria-hidden': 'true' })),
      h('p', { class: 'informare-scurt', text: Fm.informare }),
      h('ul', null, ['scop', 'temei', 'durata', 'drepturi'].map(function (k) { return h('li', { text: inf[k] }); })),
      h('p', null, h('a', { href: '../privacy.html', text: U2.privacy_link }))));
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      mesaj.hidden = true;
      var c = { nume: form.nume.value, email: form.email.value, telefon: form.telefon.value, web: form.web.value };
      var v = T.valideaza(c, { afisat_la: afisat });
      ['nume', 'email', 'telefon'].forEach(function (k) {
        var e = form.querySelector('#e-' + k), i = form.querySelector('#f-' + k);
        var rau = !!v.erori[k];
        e.hidden = !rau; e.textContent = rau ? U2.erori[k] : '';
        i.setAttribute('aria-invalid', rau ? 'true' : 'false');
      });
      if (Object.keys(v.erori).length) { var prim = form.querySelector('[aria-invalid=true]'); if (prim) prim.focus(); return; }
      if (!v.ok) { mesaj.textContent = v.motiv === 'repede' ? U2.erori.repede : U2.erori.spam; mesaj.hidden = false; return; }
      buton.disabled = true;
      var lead = {
        tip: 'diagnostic_v2', versiune: C.meta.versiune, nume: v.valori.nume, email: v.valori.email, telefon: v.valori.telefon,
        marketing: { acord: !!mk.checked, text: Fm.marketing.eticheta, la: new Date().toISOString() },
        raport: M.codeaza(ctx.r), castig_mic: !!ctx.rez.castig_mic, sursa: sursa(), discutie: false, sector: ctx.r.sector || '', marime: ctx.r.marime || ''
      };
      T.trimite(lead).then(function () {
        window.DG.lead = lead;
        ctx.laDeblocat(lead);
      }).catch(function (e) {
        buton.disabled = false;
        mesaj.textContent = (e && e.message === 'productie_dezactivata') ? U2.erori.productie : U2.erori.retea;
        mesaj.hidden = false;
      });
    });
    // formularul vazut + timpul minim
    var marcat = false;
    function vazut() {
      if (marcat) return; marcat = true; afisat = Date.now();
      ctx.eveniment('diag_formular_vazut', {});
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (ent) { if (ent[0].isIntersecting) { vazut(); io.disconnect(); } }, { threshold: 0.4 });
      io.observe(form);
    } else vazut();
    afisat = Date.now(); // timpul minim se numara de la aparitia in pagina
    return h('div', { class: 'inv-dreapta' }, form);
  }
  function sursa() { try { return sessionStorage.getItem('mao_sursa') || ''; } catch (e) { return ''; } }

  /* ---- raspunsurile tale, fiecare cu «Schimba» (fara 14 apasari pe Inapoi) */
  function raspunsuri(ctx) {
    var rows = (ctx.rezumat && ctx.rezumat()) || [];
    if (!rows.length || !ctx.schimba) return null;
    var det = h('details', { class: 'mai-mult rasp-det', id: 'raspunsurile-tale' }, h('summary', { text: R.rasp_titlu }),
      h('p', { class: 'rz-sub rasp-sub', text: R.rasp_sub }));
    var ul = h('ul', { class: 'rasp-lista' });
    rows.forEach(function (r) {
      ul.appendChild(h('li', { class: 'rasp-rand' },
        h('span', { class: 'rasp-q', text: r.titlu }),
        h('span', { class: 'rasp-v', text: r.valoare || R.rasp_nerasp }),
        h('button', { type: 'button', class: 'text-buton rasp-sch', 'aria-label': R.rasp_schimba + ': ' + r.titlu, onclick: function () { ctx.schimba(r.id); } }, R.rasp_schimba)));
    });
    det.appendChild(ul);
    return h('section', { class: 'rz-sectiune rz-rasp' }, det);
  }

  /* ---- buton fix «Deschide raportul» pe telefon, cat timp formularul nu se vede */
  function butonFix(container) {
    var form = container.querySelector('#form-raport');
    if (!form) return null;
    var b = h('button', { type: 'button', class: 'btn btn-coral sticky-raport', id: 'sticky-raport', onclick: function () {
      form.scrollIntoView({ behavior: 'auto', block: 'start' });
      var f = form.querySelector('#f-nume'); if (f) f.focus({ preventScroll: true });
    } }, R.sticky);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (ent) { b.hidden = ent[0].isIntersecting; }, { threshold: 0.05 });
      io.observe(form);
    }
    return b;
  }

  /* ---- dupa deblocare */
  function raportComplet(ctx) {
    var s = h('section', { class: 'rz-sectiune rz-raport', id: 'raport-complet', 'aria-labelledby': 'rz-raport-t' });
    var link = location.origin + location.pathname + '#r=' + M.codeaza(ctx.r);
    s.appendChild(h('h2', { class: 'rz-h2', id: 'rz-raport-t', 'data-raport-titlu': '', 'data-titlu': '', text: 'Raportul tău complet' + (ctx.nume ? ', ' + ctx.nume.split(' ')[0] : '') }));
    s.appendChild(h('div', { class: 'link-raport' },
      h('p', { class: 'link-raport-t', text: R.link_titlu }),
      h('p', { class: 'link-raport-n', text: R.link_text }),
      h('div', { class: 'link-raport-r' },
        h('input', { type: 'text', readonly: 'readonly', value: link, id: 'link-raport', 'aria-label': R.link_titlu }),
        h('button', { type: 'button', class: 'btn btn-line', id: 'btn-copiaza', onclick: function (ev) {
          var b = ev.currentTarget; var i = document.getElementById('link-raport');
          i.select();
          try { (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(link) : Promise.reject()).then(function () { b.textContent = R.link_copiat; }, function () { document.execCommand('copy'); b.textContent = R.link_copiat; }); } catch (e) { b.textContent = R.link_copiat; }
        } }, R.link_copiaza))));
    if (K.MOD === 'test') s.appendChild(h('p', { class: 'nota-test', text: R.test_notificare }));
    var corp = h('div', { class: 'raport-corp', id: 'raport-corp' });
    s.appendChild(corp);
    if (root.DG.raport && typeof root.DG.raport.deseneaza === 'function') {
      try { root.DG.raport.deseneaza(corp, ctx.r, ctx.rez, { nume: ctx.nume || '', linkRaport: link, onCerere: function (detaliu) {
        ctx.eveniment('diag_discutie_ceruta', {});
        var lead = window.DG.lead;
        if (!lead) return Promise.reject(new Error('fara_date'));
        lead.discutie = true;
        lead.intervale = (detaliu && detaliu.intervale) || [];
        return T.trimite(lead);
      } }); }
      catch (e) { corp.appendChild(h('p', { class: 'avertizare', text: U.raport_lipsa })); try { console.error(e); } catch (x) { /* fara consola */ } }
    } else corp.appendChild(h('p', { class: 'avertizare', text: U.raport_lipsa }));
    s.appendChild(h('p', { class: 'reia' }, h('button', { type: 'button', class: 'text-buton', id: 'btn-reia', onclick: ctx.reia }, R.reia_titlu)));
    return s;
  }

  /* ---------------------------------------------------------------- pagina */
  function deseneaza(container, ctx) {
    var a = ctx.a, rez = ctx.rez;
    ORD = !!rez.ordin_de_marime;
    var v = valori(a, ctx.r, rez);
    container.textContent = '';
    var fara = !(rez.totaluri.consumat.ore_luna.mid > 0.5);
    // dupa deblocare se vede doar raportul complet: rezultatul preliminar nu se mai repeta deasupra lui
    if (ctx.deblocat && !ctx.detaliat) { container.appendChild(raportComplet(ctx)); return; }
    var insuf = F.dateInsuficiente(a); // aceeasi definitie ca in motor (DG.motor.dateInsuficiente), aplicata pe raspunsurile curente
    // 1. verdict + cifra mare
    var textVerdict = verdict(ctx, v);
    var cap = h('header', { class: 'rz-cap' },
      h('div', { class: 'rz-cap-text' },
        h('h1', { class: 'rz-verdict', 'data-titlu': '', id: 'rz-titlu', text: fara ? R.fara_procese_titlu : textVerdict }),
        fara ? h('p', { class: 'rz-sub', text: R.fara_procese_text }) : (rez.castig_modest ? h('p', { class: 'rz-sub rz-modest', text: umple(C.conectori.castig_mic.modest, { ore_saptamana: ore1(rez.totaluri.eliberat.intermediar.ore_sapt.total) + ' ore' }) }) : null)),
      fara ? null : cifraMare(ctx, v));
    if (insuf) {
      var fc = F.faraCifre(a);
      var toate = fc.toate;
      var faraN = fc.ids.map(function (id) { return jos(numeProces(id, a)); });
      if (fc.alta) faraN.push(jos(fc.alta));
      var cuN = F.cuCifre(a).map(function (id) { return jos(numeProces(id, a)); });
      cap = h('header', { class: 'rz-cap rz-cap-insuf' },
        h('div', { class: 'rz-cap-text' },
          h('h1', { class: 'rz-verdict', 'data-titlu': '', id: 'rz-titlu', text: R.insuf_titlu }),
          h('p', { class: 'rz-sub', text: umple(R.insuf_text, { fara: fc.fara, toate: toate }) }),
          h('p', { class: 'rz-sub', text: umple(R.insuf_fara, { lista: lista(faraN) }) }),
          cuN.length ? h('p', { class: 'rz-sub', text: umple(R.insuf_cu, { lista: lista(cuN) }) }) : null));
    }
    container.appendChild(cap);
    var sub = F.subestimate(a);
    if (sub.length && !insuf) container.appendChild(h('p', { class: 'rz-subestimat', role: 'note', text: umple(R.subestimate, { lista: lista(sub.map(function (id) { return jos(numeProces(id, a)); })) }) }));
    var pm = insuf ? null : primaMiscare(ctx);
    if (pm) container.appendChild(pm);
    var mic = insuf ? null : castigMic(ctx, v);
    if (mic) container.appendChild(mic);
    if (!fara && !insuf) { var b = banda(ctx); if (b) container.appendChild(b); }
    var dp = insuf ? null : departamente(ctx);
    var hr = sectiuneHarta(ctx);
    container.appendChild(blocaje(ctx, v));
    if (dp) container.appendChild(h('div', { class: 'rz-doua' }, hr, dp));
    else container.appendChild(hr);
    var au = insuf ? null : automatizari(ctx); if (au) container.appendChild(au);
    var id = insuf ? null : idei(ctx); if (id) container.appendChild(id);
    container.appendChild(precizie(ctx));
    var rs = raspunsuri(ctx); if (rs) container.appendChild(rs);
    if (ctx.deblocat) { // datele sunt deja salvate: raportul se deschide cu un buton, fara formular
      container.appendChild(h('section', { class: 'rz-sectiune rz-scurt', id: 'raport-gata' },
        h('h2', { class: 'rz-h2', text: U.scurt.gata_titlu }),
        h('p', { class: 'rz-sub', text: U.scurt.gata_text }),
        h('div', { class: 'scurt-butoane' }, h('button', { type: 'button', class: 'btn btn-coral btn-mare', id: 'btn-raport-complet', onclick: ctx.deschideRaport }, U.scurt.raport_deschide))));
      return;
    }
    container.appendChild(invitatie(ctx, v));
    var fix = butonFix(container); if (fix) container.appendChild(fix);
  }

  /* ---------------------------------------------------------------- partea 1: rezultat gratuit, formular, confirmare */
  function scena(s, n, ctx) {
    var T = U.scurt.poveste;
    var el = h('section', { class: 'sc ' + (n % 2 ? 'sc-petrol' : 'sc-deschis'), 'data-scena': s.id, 'aria-labelledby': 'sc-' + s.id });
    function p(clasa, text) { el.appendChild(h('p', { class: clasa, text: text })); }
    el.appendChild(h(n === 0 ? 'h1' : 'h2', { class: 'sc-h', id: 'sc-' + s.id, 'data-titlu': n === 0 ? '' : null, text: s.titlu }));
    if (s.cifra) p('sc-cifra', s.cifra);
    if (s.id === 'cost') {
      var luna = h('p', { class: 'sc-cifra', id: 'cost-luna' }), an = h('p', { class: 'sc-cifra sc-cifra-2', id: 'cost-an' });
      var pune = function (t) {
        var c = F.povesteCost(s.H, t), pre = s.plus ? T.cel_putin : T.circa;
        luna.textContent = umple(T.lei_luna, { cirea: pre, lei: fmt(c.luna) });
        an.textContent = umple(T.lei_an, { cirea: pre, lei: fmt(c.an) });
      };
      var inp = h('input', { type: 'number', id: 'tarif', min: '1', max: '2000', step: '1', inputmode: 'numeric', value: String(s.tarif) });
      inp.addEventListener('input', function () { var t = parseFloat(inp.value); if (isFinite(t) && t > 0 && t <= 2000) { ctx.a.tarif = t; pune(t); } });
      pune(s.tarif);
      el.appendChild(luna); el.appendChild(an);
      el.appendChild(h('p', { class: 'sc-tarif' }, h('label', { for: 'tarif', text: T.tarif_et }), inp, h('span', { text: T.tarif_um })));
    }
    if (s.lista) el.appendChild(h('ul', { class: 'sc-lista' }, s.lista.map(function (t) { return h('li', { text: t }); })));
    if (s.nume) { p('sc-et', s.eticheta); p('sc-aut', s.nume); }
    (s.randuri || []).forEach(function (t) { p('sc-rand', t); });
    if (s.bare) el.appendChild(h('ul', { class: 'sc-bare' }, s.bare.map(function (b) {
      return h('li', null, h('span', { class: 'sc-bara-nume', text: cap1(b.nume) }), h('span', { class: 'sc-bara-ore', text: b.text }),
        h('span', { class: 'sc-bara', 'aria-hidden': 'true' }, h('span', { style: 'width:' + b.latime + '%' })));
    })));
    if (s.verifica) el.appendChild(h('p', { class: 'sc-verifica', role: 'alert' }, s.verifica + ' ',
      h('button', { type: 'button', class: 'text-buton', onclick: ctx.inapoi }, T.corectez)));
    if (s.mare) p('sc-mare', s.mare);
    if (s.nota) p('sc-nota', s.nota);
    return el;
  }
  function scurt(container, ctx) {
    var a = ctx.a;
    container.textContent = '';
    var prima = alegeAutomatizari(ctx.rez)[0];
    var pov = F.poveste(a, { tarif: a.tarif, prima: prima && prima.id !== 'k_coordonare' ? prima.id : null });
    container.appendChild(h('div', { class: 'rz-sectiune rz-scurt poveste', id: 'rezultat-scurt' },
      h('button', { type: 'button', class: 'inapoi', onclick: ctx.inapoi }, '← ' + U.inapoi),
      pov.scene.map(function (s, n) { return scena(s, n, ctx); })));
    container.appendChild(h('section', { class: 'rz-sectiune rz-invitatie', id: 'invitatie' }, formular(ctx)));
  }
  function salvat(container, ctx) {
    var S = U.scurt;
    container.textContent = '';
    container.appendChild(h('section', { class: 'rz-sectiune rz-scurt', id: 'lead-salvat', 'aria-labelledby': 'rz-titlu' },
      h('h1', { class: 'rz-verdict', 'data-titlu': '', id: 'rz-titlu', text: S.salvat_titlu + (ctx.nume ? ', ' + ctx.nume.split(' ')[0] : '') }),
      h('p', { class: 'rz-sub', text: S.salvat_text }),
      h('div', { class: 'scurt-butoane' },
        h('button', { type: 'button', class: 'btn btn-coral btn-mare', id: 'btn-detalii', onclick: ctx.detalii }, S.detalii),
        h('button', { type: 'button', class: 'btn btn-line', id: 'btn-raport-acum', onclick: ctx.raport }, S.raport_acum))));
  }

  root.DG.rezultat = { scurt: scurt, salvat: salvat, rotOre: rotInt, deseneaza: deseneaza, valori: valori, strict: strict, alegeAutomatizari: alegeAutomatizari };
})(window);
