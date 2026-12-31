/* simulator_ui.js - «Cum ar putea arăta afacerea ta cu un sistem AI?» (MISIUNE.md, secțiunea 9).
   Patru zone: ce ai declarat, capacitatea teoretică, scenariul tău, rezultatul financiar.
   Câmpurile scriu în a.sim; cifrele vin doar din Sumar (S.simulari, DG.simulatoare.detaliu). Nimic financiar precompletat.
   DG.simulator_ui.deseneaza(el, {a, S, eveniment, onSchimbare() -> S}) -> {actualizeaza(S, anunt)}.
   Câmpurile se fac o singură dată; la schimbări se rescriu doar rezultatele, deci focusul rămâne pe loc. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  function dg(nume, fisier) { return node ? require(fisier) : root.DG[nume]; }
  var TR = dg('texte_rezultat', './texte_rezultat.js');
  var SIM = dg('simulatoare', './simulatoare.js'), SU = dg('sumar', './sumar.js'), CO = dg('coef', './coeficienti.js');
  var F = dg('flux', './flux.js'), C = dg('continut', './continut.js'), RAF = dg('rafinare', './rafinare.js');

  var T = {
    titlu: 'Cum ar putea arăta afacerea ta cu un sistem AI?',
    intro: 'Scrie doar ce știi; ce lași gol rămâne necunoscut.',
    calculam: 'Calculăm pentru: {nume}.',
    z1: 'Ce ai declarat', z2: 'Capacitatea teoretică', z3: 'Scenariul tău', z4: 'Rezultatul financiar',
    ore_declarate: '{n} pe lună declarate la această activitate.', fara_ore: 'La această activitate nu ai declarat ore.',
    azi: 'Cum lucrezi azi',
    minute_acum: 'Minute pe {u}, azi', volum_zi: '{U} pe zi', zile_luna: 'Zile lucrate pe lună', ore_zi: 'Ore de lucru pe zi',
    proiecte_active: '{P} pe lună, azi', scenarii: 'Cât preia sistemul (estimarea noastră)',
    prudent: 'Prudent', moderat: 'Moderat', optimist: 'Optimist', estimare: 'estimarea noastră',
    minute_dupa: 'Minute pe {u}, cu verificarea ta', ales: 'Durată aleasă de tine.', din_scenariu: 'Din scenariul {s}, estimarea noastră.',
    fara_scenariu: 'Scrie durata de azi sau direct durata dorită.',
    contractabile: '{P} în plus pe care le poți contracta', blocaj: 'Altceva limitează volumul (vânzare, aprobări, materiale)?',
    da: 'Da', nu: 'Nu', nustiu: 'Nu știu',
    valoare_proiect: 'Valoarea medie pe {p} (lei)', marja_pct: 'Marja (%), opțional', cost: 'Costul lunar al sistemului (lei), dacă îl știi',
    lipsa: 'Ca să calculăm, mai lipsesc: {l}.',
    lipsa_nume: { minute_acum: 'durata de azi', volum_zi: 'volumul pe zi', zile_luna: 'zilele lucrate', ore_zi: 'orele pe zi', minute_dupa: 'durata cu sistemul' },
    plus: '{P} în plus, cât permite cererea spusă de tine', plus_nec: 'Nu știm câte {p2} în plus poți vinde.',
    gol_bani: 'Scrie valoarea și cererea ca să apară cifre în lei.',
    economie: 'Din plățile spuse de tine pot dispărea {s} lei pe lună{c}.', dupa_cost: ', după costul sistemului', inainte_cost: ', înainte de costul sistemului',
    nu_se_aduna: 'Banii, orele și capacitatea sunt feluri diferite de a folosi același timp. Nu se adună.',
    cum: 'Cum am calculat', mai_ai: 'Mai ai și: {nume}', eroare: 'Scrie un număr între 0 și {max}.',
    nota: 'Scenariu, nu promisiune.',
    detalii: 'Mai multe detalii', in_bani: 'Și în bani', presupunem: 'Socotim cu {z} zile pe lună și {o} ore pe zi. Le poți schimba la „Mai multe detalii”.',
    ore_elib: 'Ore care se pot elibera, în total', din_care: 'Din care „{nume}”, simulat aici: {n} pe lună.',
    oameni: 'Câți oameni fac asta?', oameni_nustiu: 'Nu știu', oameni_dedus: 'Nu știm câți: socotim {n}, cât cere volumul spus.',
    ca_sus: 'Aceeași sumă ca sus.', venit_ca_sus: 'Venitul în plus din scenariu e cel arătat sus.', economie_nota: 'Apare doar dacă plata chiar se oprește.',
    venit_din: 'Venit din {nume}', venit_sc: 'Venit în scenariu, pe lună', venit_plus: 'Separat, venit în plus în scenariu: {v} pe lună.',
    toate: 'Dacă toate ar reuși', gol_fin: 'Lipsește valoarea sau cererea.',
    indemn: {
      productie: 'Scrie cât durează azi și câte faci pe zi, ca să vezi orele care se pot elibera.',
      rezervari: 'Scrie câte programări ratezi, cât crezi că recuperezi și cât valorează una.',
      rezervari_horeca: 'Scrie câte rezervări ratezi, cât crezi că recuperezi și cât valorează una.',
      oferte: 'Scrie câte cereri primești, câte rămân fără revenire, cât valorează una și câte cumpără.',
      retentie: 'Scrie câți clienți vechi ai, câți crezi că revin și cât valorează unul.'
    },
    avertismente: {
      volum_peste_program: 'Volumul de azi nu încape în orele pe zi. Verifică cifrele.',
      fara_castig_de_timp: 'Cu durata aleasă nu se câștigă timp.',
      alt_blocaj: 'Ai spus că altceva limitează volumul, deci capacitatea în plus poate rămâne nefolosită.',
      blocaj_necunoscut: 'Nu știm dacă altceva limitează volumul.',
      cerere_necunoscuta: 'Nu știm cererea, deci nu socotim vânzări în plus.'
    }
  };
  // [mai multe, unul]: ce se numără pe lună, pe cuvintele domeniului
  var PE_LUNA = { comert_online: ['Comenzi', 'comandă'], comert_fizic: ['Comenzi', 'comandă'], horeca: ['Clienți', 'client'], salon: ['Clienți', 'client'], sanatate: ['Pacienți', 'pacient'],
    constructii: ['Proiecte', 'proiect'], productie: ['Comenzi', 'comandă'], cabinete: ['Clienți', 'client'], educatie: ['Cursanți', 'cursant'], imobiliare: ['Tranzacții', 'tranzacție'] };
  var IMPLICIT_PE_LUNA = ['Proiecte sau clienți', 'proiect'];

  function umple(t, v) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return v[k] === undefined ? m : v[k]; }); }
  function mare(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // activitatea pe care o simulăm: cea deja aleasă, cea din demonstrație sau cea cu cele mai multe ore
  function activitate(S, a) {
    var declarate = S.activitati.map(function (x) { return x.id; }).filter(function (id) { return CO.procese[id]; });
    var d = a.sim && a.sim.productie && a.sim.productie.activitate;
    if (declarate.indexOf(d) >= 0) { return d; }
    var r = S.recomandare.demo && S.recomandare.demo.activitate;
    if (declarate.indexOf(r) >= 0) { return r; }
    var l = S.activitati.filter(function (x) { return declarate.indexOf(x.id) >= 0 && x.ore; }).sort(function (i, j) { return j.ore.mid - i.ore.mid; })[0];
    return l ? l.id : (declarate[0] || null);
  }

  // scenariile comerciale care au legătură cu firma, plus cele deja completate
  function tipuriComerciale(S, a) {
    var utile = RAF.simulatoare(S, a);
    return ['oferte', 'rezervari', 'retentie'].filter(function (t) { return utile.indexOf(t) >= 0 || !!(a.sim && a.sim[t]); });
  }

  // ce simulator e primul: cel din Sumar; fără câmpul din Sumar, o alegere prudentă. null = zona nu apare
  function tipPrincipal(S, a) {
    var t = S.simulator_principal;
    if (t === undefined) {
      var com = tipuriComerciale(S, a), sec = S.firma.sector;
      var programari = sec === 'horeca' || sec === 'salon' || sec === 'sanatate' || S.activitati.some(function (x) { return x.id === 'c_programari'; });
      t = programari && com.indexOf('rezervari') >= 0 ? 'rezervari' : (activitate(S, a) ? 'productie' : (com[0] || null));
    }
    if (t === 'productie') { return activitate(S, a) ? t : null; }
    return t && SIM.TIPURI[t] ? t : null;
  }
  // toate simulatoarele din pagină, cel principal primul
  function tipuri(S, a) {
    var t = tipPrincipal(S, a);
    if (!t) { return []; }
    return [t].concat(tipuriComerciale(S, a), activitate(S, a) ? ['productie'] : []).filter(function (x, i, l) { return l.indexOf(x) === i; });
  }

  // tot ce se citește (fără câmpuri), din Sumar
  function model(S, a) {
    var act = activitate(S, a), f = SU.afiseaza(S), p = S.simulari.productie;
    var x = S.activitati.filter(function (y) { return y.id === act; })[0];
    var u = SIM.unitate(S.firma.sector, act), pl = PE_LUNA[S.firma.sector] || IMPLICIT_PE_LUNA;
    var det = p && p.complet ? SIM.detaliu(p) : null;
    var rand = function (re) { return det ? det.randuri.filter(function (r) { return re.test(r[0]); }) : []; };
    var bani = rand(/^(Venit|Profit)/);
    var lipsa = p && !p.complet ? p.lipsa : (p ? [] : ['minute_acum', 'volum_zi', 'zile_luna', 'ore_zi']);
    var lipsaText = lipsa.length ? umple(T.lipsa, { l: lipsa.map(function (k) { return T.lipsa_nume[k]; }).join(', ') }) : null;
    var plus = null;
    if (det) {
      var n = p.capacitate.proiecte_suplimentare;
      plus = n === null ? [umple(T.plus_nec, { p2: pl[0].toLowerCase() })] : [umple(T.plus, { P: pl[0] }) + ': ' + n];
    }
    var E = f.economie;
    var eco = E && E.brut !== null ? umple(T.economie, { s: (E.neta !== null ? E.neta : E.brut).toLocaleString('ro-RO'), c: E.neta !== null ? T.dupa_cost : T.inainte_cost }) : null;
    return {
      activitate: act, nume: x ? x.nume : null, u: u, pl: pl, p: p,
      declarat: f.ore && act && f.ore.activitati[act] !== undefined ? umple(T.ore_declarate, { n: f.ore.activitati[act].toLocaleString('ro-RO') + (f.ore.activitati[act] === 1 ? ' oră' : ' ore') }) : T.fara_ore,
      teoretic: det ? rand(/(Capacitate teoretică|posibile teoretic)/) : [], teoretic_gol: det ? null : lipsaText,
      scenariu: det ? rand(/^Ore recuperabile/) : [], plus: plus,
      sursa: p && p.sursa_minute === 'aleasa_de_tine' ? T.ales : (p && p.sursa_minute ? umple(T.din_scenariu, { s: T[p.sursa_minute].toLowerCase() }) : T.fara_scenariu),
      avertismente: det ? p.avertismente.map(function (k) { return T.avertismente[k]; }) : [],
      bani: bani, bani_gol: bani.length || eco ? null : T.gol_bani, economie: eco, formula: det ? det.formula : null
    };
  }

  // semnalele unei simulări, ca text; aceleași propoziții ca sus
  function semnale(s) {
    var X = TR.semnale, out = [];
    if (!s || !s.complet) { return out; }
    if (s.sub_optimist) { out.push(umple(X.sub_optimist, { m: Math.round(s.sub_optimist.minute_optimist).toLocaleString('ro-RO'), h: oreText(s.sub_optimist.ore_total) })); }
    if (s.incape_azi) { out.push(X.incape_azi); }
    if (s.neverosimil) { out.push(X.neverosimil); }
    if (s.verifica_executia) { out.push(X.verifica_executia); }
    return out;
  }

  function adauga(e, c) {
    if (Array.isArray(c)) { c.forEach(function (x) { adauga(e, x); }); }
    else if (c != null && c !== false) { e.appendChild(typeof c === 'string' ? root.document.createTextNode(c) : c); }
  }
  function h(tag, atr) {
    var e = root.document.createElement(tag), k;
    for (k in atr || {}) {
      if (atr[k] == null || atr[k] === false) { continue; }
      if (k === 'text') { e.textContent = atr[k]; } else if (k.slice(0, 2) === 'on') { e.addEventListener(k.slice(2), atr[k]); } else { e.setAttribute(k, atr[k]); }
    }
    for (var i = 2; i < arguments.length; i++) {
      adauga(e, arguments[i]);
    }
    return e;
  }

  var ZILE = 21, ORE_ZI = 8;
  var ESENTIALE = { rezervari: ['ratate', 'recuperate_pct', 'valoare'], oferte: ['cereri', 'fara_pct', 'valoare', 'conversie_pct'], retentie: ['clienti', 'revin_pct', 'valoare'] };
  var GLISOR = { ratate: [0, 200, 1], recuperate_pct: [0, 100, 5], fara_pct: [0, 100, 5], conversie_pct: [0, 100, 5], revin_pct: [0, 100, 5], cereri: [0, 500, 5], clienti: [0, 500, 5] };
  var MAXIM = { oferte: 'conversie_pct', rezervari: 'recuperate_pct', retentie: 'revin_pct' };
  function oreText(n) { var v = Math.round(n), r = v % 100; return v === 1 ? 'o oră' : v.toLocaleString('ro-RO') + (v >= 20 && (r === 0 || r >= 20) ? ' de ore' : ' ore'); }

  function deseneaza(el, o) {
    var a = o.a, S = o.S;
    el.textContent = '';
    var lista = tipuri(S, a), principal = lista[0];
    if (!principal) { return { actualizeaza: function () {} }; }
    var m = model(S, a), act = m.activitate, masurat = false;
    var campuri = [], timer = null, U = m.u, P = m.pl;

    function date(tip) { return (a.sim && a.sim[tip]) || {}; }
    function scrie(tip, k, v) {
      a.sim = a.sim || {};
      var d = {}, vechi = date(tip);
      Object.keys(vechi).forEach(function (x) { d[x] = vechi[x]; });
      if (v === null) { delete d[k]; } else { d[k] = v; }
      if (tip === 'productie' && act) {
        var goale = Object.keys(d).every(function (x) {
          return x === 'activitate' || x === 'mod' || (x === 'zile_luna' && d[x] === ZILE) || (x === 'ore_zi' && d[x] === ORE_ZI);
        });
        if (goale) { d = {}; } else {
          d.activitate = act;
          if (d.zile_luna === undefined) { d.zile_luna = ZILE; }
          if (d.ore_zi === undefined) { d.ore_zi = ORE_ZI; }
          var mod = a.mod_act && a.mod_act[act];
          if (mod) { d.mod = mod; }
        }
      }
      if (Object.keys(d).length) { a.sim[tip] = d; } else { delete a.sim[tip]; }
      if (!Object.keys(a.sim).length) { delete a.sim; }
      if (F.salveaza) { F.salveaza(a); }
      if (!masurat && o.eveniment) { masurat = true; o.eveniment('diag_simulator', { tip: tip }); }
    }
    function recalculeaza(imediat) {
      root.clearTimeout(timer);
      var fa = function () { o.onSchimbare(); };
      if (imediat) { fa(); } else { timer = root.setTimeout(fa, 120); }
    }

    // un câmp numeric; cu `glisor` = [min, max, pas] are și glisor
    function camp(tip, k, eticheta, glisor) {
      var id = 'sim-' + tip + '-' + k, max = SIM.TIPURI[tip].campuri[k], v = date(tip)[k];
      var er = h('p', { class: 'rzv-eroare', id: id + '-er', role: 'alert' });
      er.hidden = true;
      var inp = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', id: id, 'data-camp': tip + '.' + k, 'aria-describedby': id + '-er', value: v === undefined ? null : String(v).replace('.', ',') });
      var range = null;
      if (glisor) {
        range = h('input', { type: 'range', min: glisor[0], max: glisor[1], step: glisor[2], 'aria-label': eticheta, 'data-glisor': tip + '.' + k });
        range.value = v === undefined ? glisor[0] : v;
        range.addEventListener('input', function () { inp.value = range.value; pune(Number(range.value)); });
      }
      function pune(n) {
        er.hidden = true;
        inp.removeAttribute('aria-invalid');
        scrie(tip, k, n);
        recalculeaza(false);
      }
      inp.addEventListener('input', function () {
        var t = inp.value.trim().replace(/\s/g, '').replace(',', '.');
        if (t === '') { pune(null); return; }
        var n = Number(t);
        if (!(isFinite(n) && n >= 0 && n <= max)) {
          er.textContent = umple(T.eroare, { max: max.toLocaleString('ro-RO') });
          er.hidden = false;
          inp.setAttribute('aria-invalid', 'true');
          return;
        }
        if (range) { range.value = n; }
        pune(n);
      });
      campuri.push({ tip: tip, k: k, inp: inp, range: range });
      return h('div', { class: 'sim-camp' }, h('label', { for: id, text: eticheta }), h('div', { class: 'sim-rand' }, range, inp), er);
    }
    function pliat(cls, titlu, deschis, copii) {
      var d = h('details', { class: cls }, h('summary', { text: titlu }), copii);
      if (deschis) { d.open = true; }
      return d;
    }

    var oameniNu = null, oameniNota = null;
    function campOameni() {
      var c = camp('productie', 'oameni', T.oameni), inp = campuri[campuri.length - 1].inp;
      oameniNu = h('input', { type: 'checkbox', id: 'sim-productie-oameni-nustiu' });
      oameniNu.checked = date('productie').oameni === undefined;
      oameniNu.addEventListener('change', function () {
        if (!oameniNu.checked) { inp.focus(); return; }
        inp.value = '';
        inp.dispatchEvent(new root.Event('input'));
        oameniNu.checked = true;
      });
      inp.addEventListener('input', function () { oameniNu.checked = inp.value.trim() === ''; });
      oameniNota = h('p', { class: 'rzv-mic' });
      c.appendChild(h('label', { class: 'sim-nustiu', for: 'sim-productie-oameni-nustiu' }, oameniNu, T.oameni_nustiu));
      c.appendChild(oameniNota);
      return c;
    }

    var butoane = [], grup = null, nota_dupa = null, presupus = null;
    // câmpurile unui tip: esențialele la vedere, restul pliat
    // etichetele campurilor in cuvintele domeniului
    function etCampuri() {
      var G = C.ui.raf.campuri, R = G.rezervari;
      if (S.firma.sector !== 'horeca') { return G; }
      var r = { ratate: 'Câte rezervări ratezi într-o lună?', recuperate_pct: R.recuperate_pct, valoare: R.valoare };
      return { rezervari: r, oferte: G.oferte, retentie: G.retentie };
    }
    function campuriTip(tip) {
      if (tip !== 'productie') {
        var G = etCampuri(), esen = ESENTIALE[tip] || Object.keys(SIM.TIPURI[tip].campuri);
        var unu = function (k) { return camp(tip, k, k === 'marja_pct' ? T.marja_pct : (k === 'cost' ? T.cost : G[tip][k]), GLISOR[k]); };
        var rest = Object.keys(SIM.TIPURI[tip].campuri).filter(function (k) { return esen.indexOf(k) < 0; });
        var d = date(tip);
        return [esen.map(unu), rest.length ? pliat('sim-detalii', T.detalii, rest.some(function (k) { return d[k] !== undefined; }), rest.map(unu)) : null];
      }
      var dp = date('productie');
      grup = h('div', { class: 'sim-scenarii', role: 'group', 'aria-label': T.scenarii }, ['prudent', 'moderat', 'optimist'].map(function (s) {
        var b = h('button', { type: 'button', 'data-scenariu': s, 'aria-pressed': 'false', onclick: function () {
          scrie('productie', 'minute_dupa', null);
          scrie('productie', 'scenariu', s);
          campuri.filter(function (x) { return x.k === 'minute_dupa'; })[0].inp.value = '';
          recalculeaza(true);
        } }, T[s]);
        butoane.push(b);
        return b;
      }));
      nota_dupa = h('p', { class: 'rzv-mic sim-sursa' });
      presupus = h('p', { class: 'rzv-mic sim-presupus' });
      var sel = h('select', { id: 'sim-productie-blocaj' }, [['', '-'], ['da', T.da], ['nu', T.nu], ['nustiu', T.nustiu]].map(function (v) { return h('option', { value: v[0], text: v[1] }); }));
      sel.value = dp.blocaj || '';
      sel.addEventListener('change', function () { scrie('productie', 'blocaj', sel.value || null); recalculeaza(true); });
      return [
        camp('productie', 'minute_acum', umple(T.minute_acum, { u: U[0] }), [1, 240, 1]),
        camp('productie', 'volum_zi', umple(T.volum_zi, { U: mare(U[1]) }), [0, 60, 1]),
        campOameni(),
        h('div', { class: 'sim-preia' }, h('p', { class: 'sim-sub', text: T.scenarii }), grup, nota_dupa), presupus,
        pliat('sim-baniin', T.in_bani, ['proiecte_active', 'contractabile', 'valoare_proiect'].some(function (k) { return dp[k] !== undefined; }), [
          camp('productie', 'proiecte_active', umple(T.proiecte_active, { P: P[0] }), [0, 100, 1]),
          camp('productie', 'contractabile', umple(T.contractabile, { P: P[0] }), [0, 50, 1]),
          camp('productie', 'valoare_proiect', umple(T.valoare_proiect, { p: P[1] }))]),
        pliat('sim-detalii', T.detalii, ['minute_dupa', 'blocaj', 'marja_pct', 'cost'].some(function (k) { return dp[k] !== undefined; }), [
          camp('productie', 'minute_dupa', umple(T.minute_dupa, { u: U[0] }), [1, 240, 1]),
          camp('productie', 'zile_luna', T.zile_luna, [1, 31, 1]),
          camp('productie', 'ore_zi', T.ore_zi, [1, 16, 1]),
          h('div', { class: 'sim-camp' }, h('label', { for: 'sim-productie-blocaj', text: T.blocaj }), sel),
          camp('productie', 'marja_pct', T.marja_pct),
          camp('productie', 'cost', T.cost)])
      ];
    }

    var intrari = h('div', { class: 'sim-intrari' }, campuriTip(principal));
    var secundare = lista.slice(1).map(function (tip) {
      var out = h('div', { class: 'sim-iesire sim-com' });
      var cere = S.recomandare.intrebare && S.recomandare.intrebare.id === 'sim_' + tip;
      var d = pliat('sim-mai', umple(T.mai_ai, { nume: SIM.numeTip(tip, S.firma.sector).toLowerCase() }), cere || Object.keys(date(tip)).length > 0, [campuriTip(tip), out]);
      d.setAttribute('data-tip', tip);
      intrari.appendChild(d);
      return { tip: tip, out: out };
    });
    var formula = h('p', { class: 'rzv-mic' });
    intrari.appendChild(h('details', { class: 'sim-cum' }, h('summary', { text: T.cum }), formula, h('p', { class: 'rzv-mic', text: T.nu_se_aduna })));

    var varf = h('div', { class: 'sim-principal' });
    var zone = [['declarat', T.z1], ['teoretic', T.z2], ['scenariu', T.z3], ['bani', T.z4]].map(function (z, i) {
      var out = h('div', { class: 'sim-iesire sim-' + z[0] });
      return { out: out, el: h('div', { class: 'sim-zona sim-z' + (i + 1), 'data-zona': i + 1 }, h('h3', { text: z[1] }), out) };
    });
    var cutii = h('div', { class: 'sim-zone' }, zone.map(function (z) { return z.el; }));
    var anunt = h('p', { class: 'sim-anunt', role: 'status', 'aria-live': 'polite' });
    anunt.hidden = true;
    var corp = h('div', { class: 'sim-corp' }, varf, intrari, cutii);

    el.appendChild(h('section', { class: 'rzv-s rzv-sim', id: 'rzv-sim5', 'aria-labelledby': 'rzv-sim5-t', 'data-principal': principal },
      h('h2', { id: 'rzv-sim5-t', text: T.titlu }),
      h('p', { class: 'rzv-mic', text: T.intro + (principal === 'productie' && m.nume ? ' ' + umple(T.calculam, { nume: m.nume }) : '') }),
      anunt, corp));

    function randuri(cutie, l, extra) {
      cutie.textContent = '';
      if (l.length) { cutie.appendChild(h('dl', null, l.map(function (r) { return h('div', null, h('dt', { text: r[0] }), h('dd', { text: r[1] })); }))); }
      (extra || []).forEach(function (t) { if (t) { cutie.appendChild(h('p', { class: 'rzv-mic', text: t })); } });
    }
    function comercial(tip) { return (S.simulari.scenarii || []).filter(function (y) { return y.tip === tip && y.complet; })[0] || null; }

    // suma de sus (indicatorul «Bani»), ca să nu apară mare a doua oară
    function sumaDeSus(S) {
      var b = (S.dimensiuni || []).filter(function (d) { return d.id === 'bani'; })[0];
      return b && b.indicator ? b.indicator.valoare : null;
    }

    // cifra principală și cele patru noțiuni
    function sus(x) {
      var cifra = null, eticheta = null, sub = null, din = null, repetat = false, semn = [], z = [[[]], [[]], [[]], [[]]];
      var sumaSus = sumaDeSus(S);
      if (principal === 'productie') {
        if (x.p && x.p.complet) {
          var venit = x.bani.filter(function (r) { return /suplimentar în scenariu/.test(r[0]) && /^Venit/.test(r[0]); })[0];
          var E = S.ore_eliberate, act_ore = x.p.ore.recuperabile_luna;
          cifra = oreText(E ? E.luna : act_ore) + ' pe lună'; eticheta = T.ore_elib;
          if (!E || E.luna !== Math.round(act_ore)) { din = umple(T.din_care, { nume: x.nume, n: oreText(act_ore) }); }
          var v = venit ? venit[1].replace(/ pe lună$/, '') : null;
          sub = v ? (v === sumaSus ? T.venit_ca_sus : umple(T.venit_plus, { v: v })) : null;
          semn = semnale(x.p);
          z = [[[], [x.declarat]], [x.teoretic, []], [x.scenariu, (x.plus || []).concat(x.avertismente)], [x.bani, [x.economie, x.economie ? T.economie_nota : null, x.bani_gol, x.bani.length ? T.nota : null]]];
        }
      } else {
        var s = comercial(principal);
        if (s) {
          var d = SIM.detaliu(s), G = etCampuri()[principal], intr = s.intrari, sus_ = {};
          Object.keys(intr).forEach(function (k) { sus_[k] = intr[k]; });
          sus_[MAXIM[principal]] = 100;
          var t = SIM.detaliu(SIM.calculeaza(principal, sus_, null, S.firma.sector));
          if (s.venit !== null) { cifra = d.randuri[2][1].replace(/ pe lună$/, ''); eticheta = T.venit_sc; }
          else { cifra = d.randuri[1][1]; eticheta = d.randuri[1][0]; }
          repetat = s.venit !== null && cifra === sumaSus;
          semn = semnale(s);
          // fara lei la capacitatea teoretica: «daca toate ar reusi» nu e o suma de aratat
          z = [[ESENTIALE[principal].filter(function (k) { return k !== MAXIM[principal]; }).map(function (k) { return [G[k], Number(intr[k]).toLocaleString('ro-RO')]; }), []],
            [t.randuri.slice(1).filter(function (r) { return r[0] !== 'Venitul scenariului'; }).map(function (r) { return [r[0], r[1]]; }), [T.toate + '.']],
            [[d.randuri[1]], []],
            [d.randuri.slice(2).concat(s.profit !== null ? [['Profit în scenariu', s.profit.toLocaleString('ro-RO') + ' lei pe lună']] : []), [s.venit === null ? T.gol_fin : T.nota]]];
        }
      }
      varf.textContent = '';
      varf.classList.toggle('sim-gol', !cifra);
      cutii.hidden = !cifra;
      if (!cifra) { varf.appendChild(h('p', { class: 'sim-indemn', text: (principal === 'rezervari' && S.firma.sector === 'horeca' ? T.indemn.rezervari_horeca : T.indemn[principal]) || T.gol_bani })); return; }
      varf.appendChild(h('p', { class: 'sim-et', text: eticheta }));
      varf.appendChild(h('p', { class: 'sim-cifra' + (repetat ? ' sim-repetat' : ''), text: cifra }));
      if (repetat) { varf.appendChild(h('p', { class: 'sim-et', text: T.ca_sus })); }
      if (din) { varf.appendChild(h('p', { class: 'sim-et sim-act', text: din })); }
      semn.forEach(function (t) { varf.appendChild(h('p', { class: 'sim-semnal', text: t })); });
      if (sub) { varf.appendChild(h('p', { class: 'sim-et', text: sub })); }
      varf.appendChild(h('p', { class: 'sim-et', text: T.nota }));
      zone.forEach(function (c, i) { randuri(c.out, z[i][0] || [], z[i][1]); });
    }

    function actualizeaza(nou, text) {
      S = nou;
      var x = model(S, a);
      sus(x);
      var p = x.p, sc = p && p.sursa_minute, dp = date('productie');
      if (oameniNota) {
        var dedus = p && p.complet && p.oameni_sursa === 'dedus_din_volum';
        oameniNota.textContent = dedus ? umple(T.oameni_dedus, { n: p.oameni }) : '';
      }
      if (grup) {
        grup.parentNode.hidden = !(p && p.scenarii);
        butoane.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-scenariu') === sc)); });
        nota_dupa.textContent = x.sursa;
        presupus.textContent = umple(T.presupunem, { z: dp.zile_luna === undefined ? ZILE : dp.zile_luna, o: dp.ore_zi === undefined ? ORE_ZI : dp.ore_zi });
      }
      campuri.forEach(function (c) {
        if (c.tip !== 'productie') { return; }
        if (c.k === 'zile_luna' || c.k === 'ore_zi') {
          c.inp.setAttribute('placeholder', String(c.k === 'zile_luna' ? ZILE : ORE_ZI));
          if (dp[c.k] !== undefined && root.document.activeElement !== c.inp) { c.inp.value = String(dp[c.k]).replace('.', ','); c.range.value = dp[c.k]; }
        }
        if (c.k !== 'minute_dupa') { return; }
        var v = p && p.minute_dupa !== null && p.minute_dupa !== undefined ? Math.round(p.minute_dupa) : null;
        c.inp.setAttribute('placeholder', v === null || (p && p.sursa_minute === 'aleasa_de_tine') ? '' : v + ' (' + T.estimare + ')');
        if (v !== null && c.range && root.document.activeElement !== c.range) { c.range.value = v; }
      });
      secundare.forEach(function (c) {
        var s = c.tip === 'productie' ? p : comercial(c.tip);
        var d = s && s.complet ? SIM.detaliu(s) : null;
        var numeSc = SIM.TIPURI[c.tip] ? SIM.numeTip(c.tip, S.firma.sector).toLowerCase() : '';
        var rs = d ? d.randuri.map(function (r) { return r[0] === 'Venitul scenariului' ? [umple(T.venit_din, { nume: numeSc }), r[1]] : r; }) : [];
        randuri(c.out, rs, d ? [d.formula, d.nota].concat(semnale(s)) : []);
      });
      var princ = principal === 'productie' ? x.formula : (comercial(principal) ? SIM.detaliu(comercial(principal)).formula : null);
      formula.textContent = princ || '';
      if (text) { anunt.textContent = text; anunt.hidden = false; }
    }

    actualizeaza(S, null);
    return { actualizeaza: actualizeaza };
  }

  var api = { deseneaza: deseneaza, model: model, activitate: activitate, tipuriComerciale: tipuriComerciale, tipPrincipal: tipPrincipal, tipuri: tipuri, T: T };
  root.DG = root.DG || {};
  root.DG.simulator_ui = api;
  if (node) { module.exports = api; }
})(typeof window !== 'undefined' ? window : globalThis);
