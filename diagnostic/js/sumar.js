/* sumar.js - singurul loc in care se calculeaza cifrele afisate de diagnosticul v3.
 * Contract: docs/07_arhitectura_v3.md (sectiunile 3, 4, 9, 14).
 * Script clasic: window.DG.sumar in browser, module.exports in node. Fara DOM.
 * Nicio rotunjire in construieste(); rotunjirea se face doar in afiseaza(). */
(function (root) {
  'use strict';

  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var C = node ? require('./coeficienti.js') : root.DG.coef;
  var K = node ? require('./continut.js') : root.DG.continut;
  var M = node ? require('./motor.js') : root.DG.motor;
  var CL = node ? require('./client.js') : root.DG.client;
  var SIM = node ? require('./simulatoare.js') : root.DG.simulatoare;
  var OP = node ? require('./oportunitati.js') : root.DG.oportunitati;
  var PL = node ? require('./plan.js') : root.DG.plan;
  var CS = node ? require('./costuri.js') : root.DG.costuri;
  function desc() { return node ? require('./descoperiri.js') : root.DG.descoperiri; } // poate lipsi din pagina
  function dim() { return node ? require('./dimensiuni.js') : root.DG.dimensiuni; } // poate lipsi din pagina

  var SL = C.general.saptamani_pe_luna.valoare;
  var ORE = { '1': [0, 1, 2], '2-5': [2, 3.5, 5], '5-10': [5, 7.5, 10], '10-20': [10, 15, 20], '20+': [20, 20, 20] };
  var PRET_MAX = 100000;
  var ORE_SOLO_MAX = 60;
  var PRAG_CASTIG_MIC = 0.5; // h/saptamana
  var LIPSA_MOD = SIM.LIPSA_MOD;
  function eco() { return node ? require('./economii.js') : root.DG.economii; } // poate lipsi din pagina
  var IN_ORICE_DOMENIU = ['f_clipuri', 'r_concurenta'];
  var ETAJ7_COMENZI = ['comert_online', 'comert_fizic', 'horeca', 'productie'];
  var SUPRAPUNERI = [['v_cereri', 'c_mesaje'], ['a_facturi_emise', 'a_comenzi'], ['q_verificare', 'k_coordonare']];
  var DORINTE = ['familie', 'dezvoltare', 'clienti', 'presiune', 'vacanta', 'venit_nou'];
  var NEC = 'necunoscut';

  var ETAJ_ACT = {
    8: ['k_coordonare'],
    7: ['a_teren', 'a_stocuri'],
    6: ['v_cereri', 'v_oferte', 'v_reveniri', 'v_prospectare', 'c_mesaje', 'c_programari', 'c_stadiu', 'c_recenzii', 'c_onboarding', 'b_documente_clienti'],
    5: ['a_facturi_emise', 'a_incasari', 'a_documente', 'a_comenzi', 'a_rapoarte', 'a_contracte', 'a_recrutare', 'b_inregistrari', 'b_declaratii', 'b_salarii'],
    4: ['m_postari', 'm_anunturi', 'm_reclame'],
    3: ['d_materiale', 'f_clipuri'],
    2: ['m_articole', 'p_materiale'],
    1: ['r_concurenta'],
    0: ['q_verificare']
  };
  var NUME_ETAJ = ['Calitate și tehnic', 'Research', 'Conținut', 'Design și video', 'Marketing', 'Administrativ', 'Vânzări și clienți', 'Livrare și producție', 'Tu și coordonarea'];
  // [etaj 7, etaj 6]
  var NUME_SECTOR = {
    comert_online: ['Stoc și livrare', 'Clienți și comenzi în curs'],
    comert_fizic: ['Stoc și aprovizionare', 'Clienți și comenzi în curs'],
    horeca: ['Bucătărie și servire', 'Rezervări și clienți'],
    salon: ['Cabinet și materiale', 'Programări și clienți'],
    constructii: ['Șantier și materiale', 'Oferte și clienți'],
    productie: ['Producție și stoc', 'Oferte și clienți'],
    sanatate: ['Cabinet și materiale', 'Pacienți și programări'],
    cabinete: ['Lucrări pentru clienți', 'Clienți și documente'],
    educatie: ['Cursuri și materiale', 'Cursanți și înscrieri'],
    imobiliare: ['Vizionări și teren', 'Proprietari și cumpărători'],
    agentii: ['Livrarea serviciului', 'Vânzări și clienți'],
    servicii: ['Livrarea serviciului', 'Vânzări și clienți'],
    altele: ['Livrarea serviciului', 'Vânzări și clienți']
  };
  var COMANDA = {
    comert_online: { text: 'Pregătește lansarea produsului nou', etaje: [7, 6, 4, 3] },
    horeca: { text: 'Pregătește weekendul cu rezervări multe', etaje: [6, 7] },
    constructii: { text: 'Pregătește oferta pentru lucrarea nouă', etaje: [6, 7, 5] },
    agentii: { text: 'Pregătește propunerea pentru clientul nou', etaje: [1, 6, 2] },
    rest: { text: 'Pregătește răspunsurile și actele de săptămâna asta', etaje: [6, 5] }
  };
  var BLOCAJ_ETAJ = {
    oferte: 6, raspunsuri: 6, facturi: 5, promovare: 4, decizii: 8, verificari: 0, productie: 7,
    cerere_uitata: 6, oferta_gresita: 6, termen_ratat: 8, factura_neincasata: 5, material_gresit: 3, informatie_negasita: 8
  };

  // etajele 0-3, pe cuvintele domeniului: [0, 1, 2, 3]
  var NUME_JOS = {
    comert_online: ['Verificarea comenzilor', 'Piață și prețuri', 'Descrieri și texte', 'Poze și video de produs'],
    comert_fizic: ['Verificări în magazin', 'Piață și prețuri', 'Texte de raft și pagină', 'Afișe, poze și video'],
    horeca: ['Verificări în sală și bucătărie', 'Piață și prețuri', 'Meniu și texte', 'Poze, afișe și video'],
    salon: ['Verificarea programărilor', 'Piață și prețuri', 'Servicii și texte', 'Poze și video'],
    constructii: ['Verificări pe lucrare', 'Piață și prețuri', 'Descrieri și texte', 'Poze și prezentări'],
    productie: ['Calitatea produselor', 'Piață și prețuri', 'Fișe de produs și texte', 'Poze și prezentări'],
    sanatate: ['Verificări în cabinet', 'Noutăți și prețuri', 'Indicații și texte', 'Imagini și video'],
    cabinete: ['Verificări și termene', 'Noutăți din domeniu', 'Modele și texte', 'Materiale pentru clienți'],
    educatie: ['Verificarea cursurilor', 'Cerere și prețuri', 'Texte de curs', 'Afișe și video'],
    imobiliare: ['Verificarea anunțurilor', 'Piață și prețuri', 'Anunțuri și texte', 'Poze și video de proprietăți'],
    agentii: ['Verificarea livrărilor', 'Piață și clienți', 'Texte și propuneri', 'Design și video'],
    servicii: ['Verificarea lucrărilor', 'Piață și prețuri', 'Texte și modele', 'Poze și materiale'],
    altele: ['Verificări', 'Piață și prețuri', 'Texte', 'Poze și materiale']
  };

  function are(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function esteNr(x) { return typeof x === 'number' && isFinite(x); }
  function lista(x) { return Array.isArray(x) ? x : []; }
  function obiect(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function ca(x) { return x == null ? [] : (Array.isArray(x) ? x.slice() : [x]); }
  function suma(arr, f) { var s = 0; for (var i = 0; i < arr.length; i++) { s += f(arr[i]); } return s; }
  function unice(arr) { return arr.filter(function (x, i) { return typeof x === 'string' && arr.indexOf(x) === i; }); }

  function etajActivitate(id, sector) {
    if (id === 'a_comenzi' && ETAJ7_COMENZI.indexOf(sector) >= 0) { return 7; }
    for (var n = 0; n <= 8; n++) { if (ETAJ_ACT[n].indexOf(id) >= 0) { return n; } }
    return null;
  }

  /* ---------- intrari ---------- */
  function citesteOre(v) {
    if (typeof v === 'string' && are(ORE, v)) { return { ore: { lo: ORE[v][0], mid: ORE[v][1], hi: ORE[v][2] }, sursa: 'interval', minim: v === '20+' }; }
    if (v && typeof v === 'object' && esteNr(v.x) && v.x > 0 && v.x <= 80) { return { ore: { lo: v.x, mid: v.x, hi: v.x }, sursa: 'exact', minim: false }; }
    return { ore: null, sursa: null, minim: false, invalid: v != null && v !== 'nustiu' };
  }

  function citesteCine(a, id, solo) {
    if (solo) { return { cine: 'eu', pondere: 1, prov: 'regula_solo' }; }
    var c = obiect(a.cine_act)[id];
    if (c === 'eu') { return { cine: 'eu', pondere: 1, prov: 'om' }; }
    if (c === 'echipa') { return { cine: 'echipa', pondere: 0, prov: 'om' }; }
    if (c === 'amandoi') {
      var p = obiect(a.pondere_act)[id];
      var n = (p === 'nustiu' || p == null) ? null : Number(p);
      if (n !== 0.25 && n !== 0.5 && n !== 0.75) { n = null; }
      return { cine: 'amandoi', pondere: n, prov: p == null ? 'lipsa' : 'om' };
    }
    return { cine: null, pondere: null, prov: 'lipsa' };
  }

  function alegeActivitati(a, sector) {
    // linkul vechi poate avea peste 4 activitati, din mai multe domenii: nu se taie, ca totalul sa ramana acelasi
    var vechi = a.link_vechi === true;
    var sec = sector && !vechi ? K.sectoare[sector] : null;
    return unice(lista(a.activitati)).filter(function (id) {
      if (id === 'alta') { return true; }
      if (!are(C.procese, id)) { return false; }
      return !sec || sec.procese.indexOf(id) >= 0 || IN_ORICE_DOMENIU.indexOf(id) >= 0;
    }).slice(0, vechi ? 9 : 4);
  }

  function numeActivitate(id, sector) {
    if (id === 'alta') { return 'Altă activitate'; }
    var p = K.proces_in_sector(id, sector) || K.procese[id];
    return p ? p.nume : id;
  }

  function factorPregatire(a, sector, marime) {
    if (a.info_loc && a.proceduri && a.ai) {
      var pr = M.calculeaza({ sector: sector, marime: marime, info_loc: a.info_loc, proceduri: a.proceduri, ai: a.ai }).pregatire;
      if (!pr.implicite.length) { return { lo: pr.factor, mid: pr.factor, hi: pr.factor, scor: pr.scor, raspuns: true }; }
    }
    return { lo: 0.7, mid: 0.85, hi: 1, scor: null, raspuns: false };
  }

  /* ---------- recuperabil pe activitate (ore pe saptamana) ---------- */
  function calcNet(x, preg) {
    var P = C.procese[x.id];
    var rez = P.pct.include_verificare ? 0 : C.verificare_umana.rezerva[P.risc];
    var modIntr = x.mod === NEC || x.mod === 'nustiu' ? 1 : C.intretinere_mod[x.mod];
    var intr = C.implementare.intretinere_ore_luna[P.complexitate] * modIntr / SL;
    var out = { brut: {}, verificare: {}, intretinere: {}, net: {} };
    ['lo', 'mid', 'hi'].forEach(function (k) {
      var pct = P.pct.valoare[k === 'lo' ? 'prudent' : 'intermediar'];
      var mod = x.mod === 'nustiu' ? LIPSA_MOD[k] : C.mod[x.mod].valoare;
      var brut = x.ore[k] * pct / 100 * mod * preg[k];
      var ver = brut * rez;
      var i = Math.min(intr, Math.max(0, brut - ver));
      out.brut[k] = brut;
      out.verificare[k] = ver;
      out.intretinere[k] = i;
      out.net[k] = Math.max(0, brut - ver - i);
    });
    return out;
  }

  /* ---------- prima automatizare ---------- */
  function rulareMotor(a, sector, marime, acts) {
    var cand = acts.filter(function (x) { return x.id !== 'alta' && x.id !== 'k_coordonare' && x.ore && x.ore.mid > 0; });
    if (!cand.length) { return { cand: [], procese: {} }; }
    cand = cand.slice(0, C.limite.procese_max);
    var det = {};
    cand.forEach(function (x) {
      var d = { ore: { lo: x.ore.lo, mid: x.ore.mid, hi: x.ore.hi }, pondere_eu: x.pondere };
      if (x.mod !== 'nustiu') { d.mod = x.mod; }
      det[x.id] = d;
    });
    var r = { sector: sector, marime: marime, procese: cand.map(function (x) { return x.id; }), det: det, opriri: lista(a.opriri), incidente: lista(a.incidente) };
    ['info_loc', 'proceduri', 'ai'].forEach(function (k) { if (a[k]) { r[k] = a[k]; } });
    var z = M.calculeaza(r);
    var procese = {};
    z.procese.forEach(function (p) { procese[p.id] = p; });
    return { cand: cand, procese: procese };
  }

  function catLuna(v) {
    return v + (v === 1 ? ' oră' : (v % 100 >= 20 || (v >= 20 && v % 100 === 0) ? ' de ore' : ' ore')) + ' pe lună';
  }

  function alegePrima(a, sector, marime, acts, recup, dep, preg, blocaje) {
    var gol = { tip: 'masurare', id: null, motive: [], net: null, control: [], pasi: [], scoruri: {}, impl: null, ordine: [], etape: [] };
    if (!acts.some(function (x) { return x.ore; })) {
      gol.motive = ['Nu știm încă orele, așa că întâi le măsurăm o săptămână.'];
      return gol;
    }
    var mz = rulareMotor(a, sector, marime, acts);
    var scoruri = {};
    mz.cand.forEach(function (x) { if (x.net && mz.procese[x.id]) { scoruri[x.id] = mz.procese[x.id].prioritate.scor; } });
    var ordine = Object.keys(scoruri).sort(function (i, j) { return scoruri[j] - scoruri[i] || (i < j ? -1 : 1); });
    gol.scoruri = scoruri;
    gol.ordine = ordine;
    if (recup.lo === null) {
      gol.motive = ['Datele nu ajung pentru o recomandare de automatizare, așa că întâi măsurăm.'];
      return gol;
    }
    if (recup.hi < PRAG_CASTIG_MIC * SL) {
      gol.motive = ['Câștigul estimat e mic, așa că nu îți propunem să automatizezi acum.'];
      return gol;
    }
    // ce intra in ordinea implementarii: aceeasi lista pentru etapele cladirii si pentru raport
    var etape = ordine.filter(function (i) {
      var y = acts.filter(function (z) { return z.id === i; })[0];
      return y.net.mid >= C.prioritate.prag_nu_merita_ore_sapt && mz.procese[i].clasa !== 'nu_merita';
    });
    function cuPrima(p) { return [p].concat(etape.filter(function (i) { return i !== p; })); }
    gol.etape = etape;
    var id = ordine.filter(function (i) {
      var x = acts.filter(function (y) { return y.id === i; })[0];
      return x.net.mid >= C.prioritate.prag_nu_merita_ore_sapt;
    })[0];
    var x = id ? acts.filter(function (y) { return y.id === id; })[0] : null;
    var decizii = lista(a.opriri).indexOf('decizii') >= 0;
    if (dep.nivel === 'mare' && (!x || (decizii && x.net.mid * (x.pondere || 0) < C.prima_miscare.delegare_inainte_de_automatizare.eliberat_proprietar_sub))) {
      gol.tip = 'delegare';
      gol.motive = ['Multe lucruri așteaptă după tine, așa că întâi predai o parte unui om din echipă.'];
      return gol;
    }
    if (!x) {
      gol.motive = ['Nicio activitate nu arată încă un câștig clar, așa că întâi măsurăm o săptămână.'];
      return gol;
    }
    var P = K.proces_in_sector(id, sector) || K.procese[id];
    if (preg.raspuns && preg.scor < C.prima_miscare.fundatie_generala_scor_sub) {
      gol.tip = 'pregatire';
      gol.id = id;
      gol.etape = cuPrima(id);
      gol.motive = ['Informația și pașii nu sunt încă puse în ordine, iar asta vine înaintea automatizării.'];
      gol.pasi = ca(P.primul_pas);
      return gol;
    }
    // aceeasi cifra ca in afisare (metoda celui mai mare rest peste toate activitatile)
    var cuOre = acts.filter(function (y) { return y.ore; });
    var intregi = imparte(cuOre.map(function (y) { return y.ore.mid * SL; }), rot(suma(cuOre, function (y) { return y.ore.mid; }) * SL));
    var motive = ['Aici se duc cam ' + catLuna(intregi[cuOre.indexOf(x)]) + '.'];
    if (x.pondere > 0) { motive.push(x.pondere === 1 ? 'O faci tu, deci timpul recuperat e al tău.' : 'O parte o faci tu, deci recuperezi și din timpul tău.'); }
    var bl = blocaje.filter(function (b) { return b.etaj === x.etaj; })[0];
    if (bl) { motive.push('Ai bifat: ' + bl.text + '.'); }
    var risc = C.procese[id].risc;
    if (motive.length < 3) { motive.push(risc >= 2 ? 'Un om verifică rezultatul înainte să plece.' : 'Dacă iese o greșeală, o vezi și o îndrepți ușor.'); }
    var p = mz.procese[id];
    return {
      tip: 'automatizare', id: id, motive: motive.slice(0, 3),
      net: { lo: x.net.lo * SL, mid: x.net.mid * SL, hi: x.net.hi * SL },
      control: risc >= 2 ? ca(P.control) : [], pasi: ca(P.primul_pas), scoruri: scoruri, ordine: ordine, etape: cuPrima(id),
      impl: { ore: { lo: p.implementare.ore.lo, mid: p.implementare.ore.mid, hi: p.implementare.ore.hi }, lei_luna: { lo: p.instrumente_luna.lo, hi: p.instrumente_luna.hi } }
    };
  }

  /* ---------- dependenta, blocaje ---------- */
  function calcDependenta(a, antreprenor, echipa) {
    var op = unice(lista(a.opriri));
    var reale = op.filter(function (x) { return x !== 'nimic' && C.liste.opriri.indexOf(x) >= 0; });
    var pe = antreprenor + echipa > 0 ? antreprenor / (antreprenor + echipa) : null;
    var nivel = 'medie';
    if (!op.length) { nivel = 'necunoscuta'; }
    else if (reale.length >= 3 || (pe !== null && pe >= 0.6 && reale.length >= 1)) { nivel = 'mare'; }
    else if (!reale.length && op.indexOf('nimic') >= 0 && (pe === null || pe < 0.3)) { nivel = 'mica'; }
    return { nivel: nivel, pondere_eu: pe, opriri: reale, ipoteza: true };
  }

  function calcBlocaje(a, sector) {
    var out = [];
    [['opriri', 'oprire'], ['incidente', 'greseala']].forEach(function (g) {
      var optiuni = K.intrebari[g[0]].optiuni;
      unice(lista(a[g[0]])).forEach(function (id) {
        if (id === 'nimic' || C.liste[g[0]].indexOf(id) < 0) { return; }
        var o = optiuni.filter(function (x) { return x.v === id; })[0];
        var etaj = id === 'comanda_gresita' ? etajActivitate('a_comenzi', sector) : BLOCAJ_ETAJ[id];
        out.push({ id: id, text: o ? o.eticheta : id, tip: g[1], etaj: etaj });
      });
    });
    return out;
  }

  /* ---------- etaje, departamente, simulare ---------- */
  function implicare(acts) {
    if (!acts.length) { return null; }
    var fara = acts.filter(function (x) { return x.pondere === null; });
    // «si eu, si echipa, nu stiu cat» se spune; orele raman necunoscute
    if (fara.length) { return fara.every(function (x) { return x.cine === 'amandoi'; }) ? 'impartit_necunoscut' : 'neconfirmat'; }
    if (acts.every(function (x) { return x.pondere === 1; })) { return 'tu'; }
    if (acts.every(function (x) { return x.pondere === 0; })) { return 'echipa'; }
    return 'impartit';
  }

  function calcEtaje(sector, acts, blocaje, prima) {
    var sec = sector ? K.sectoare[sector] : null;
    var disponibile = {};
    if (sec) { sec.procese.concat(IN_ORICE_DOMENIU).forEach(function (id) { var n = etajActivitate(id, sector); if (n !== null) { disponibile[n] = true; } }); }
    var out = [];
    for (var n = 0; n <= 8; n++) {
      var ale = acts.filter(function (x) { return x.etaj === n; });
      var cuOre = ale.filter(function (x) { return x.ore; });
      var stare = !sec ? 'gol' : (cuOre.length ? 'masurat' : (ale.length ? 'identificat' : (disponibile[n] ? 'neanalizat' : 'in_afara_analizei')));
      var nume = NUME_ETAJ[n];
      if (sector && NUME_JOS[sector] && n <= 3) { nume = NUME_JOS[sector][n]; }
      if (sector && NUME_SECTOR[sector]) { if (n === 7) { nume = NUME_SECTOR[sector][0]; } if (n === 6) { nume = NUME_SECTOR[sector][1]; } }
      out.push({
        nivel: n, nume: nume, stare: stare, implicare: n === 8 ? 'tu' : implicare(ale),
        ore: cuOre.length ? suma(cuOre, function (x) { return x.ore.mid; }) * SL : null,
        activitati: ale.map(function (x) { return x.id; }),
        blocaje: blocaje.filter(function (b) { return b.etaj === n; }).map(function (b) { return b.id; }),
        prioritar: false, etapa: null
      });
    }
    if (prima.tip === 'automatizare') {
      var primul = acts.filter(function (x) { return x.id === prima.id; })[0].etaj;
      out[primul].prioritar = true;
      out[primul].etapa = 1;
      var urm = 2;
      prima.etape.forEach(function (id) {
        var x = acts.filter(function (y) { return y.id === id; })[0];
        if (out[x.etaj].etapa === null) { out[x.etaj].etapa = Math.min(3, urm); urm++; }
      });
    }
    return out;
  }

  function calcDepartamente(acts) {
    return C.liste.departamente.map(function (dep) {
      var ale = acts.filter(function (x) { return x.id !== 'alta' && C.procese[x.id].departament === dep; });
      var cuOre = ale.filter(function (x) { return x.ore; });
      var st = implicare(ale);
      return { id: dep, ore: cuOre.length ? suma(cuOre, function (x) { return x.ore.mid; }) * SL : null, stare: st || 'neanalizat', activitati: ale.map(function (x) { return x.id; }) };
    });
  }

  /* Singura sursa a textelor simularii: cladirea din rezultat, cea din raport si exemplele citesc S.simulare.
     Textele pe domeniu stau in texte_rezultat.js (ordinea: etajele 1-7, apoi controlul, etajul 0). */
  function calcSimulare(sector, etaje) {
    var X = (node ? require('./texte_rezultat.js') : root.DG.texte_rezultat).simulare;
    var cmd = COMANDA[sector] || COMANDA.rest;
    var cat = X.pasi[sector] || X.pasi.altele;
    var rel = cmd.etaje.slice();
    etaje.forEach(function (e) { if (e.activitati.length && e.nivel !== 0 && e.nivel !== 8 && rel.indexOf(e.nivel) < 0) { rel.push(e.nivel); } });
    rel.push(0);
    function analizat(n) { return etaje[n].activitati.length > 0; }
    var pasi = [{ etaj: 8, text: X.comanda, analizat: true }];
    rel.forEach(function (n, i) {
      var tipar = i + 1 < rel.length ? X.preda.replace('{urmator}', etaje[rel[i + 1]].nume) : X.preda_tu;
      var text = tipar.replace('{text}', n === 0 ? cat[7] : cat[n - 1]);
      pasi.push({ etaj: n, text: text, analizat: analizat(n) });
    });
    pasi.push({ etaj: 8, text: X.aprobare, analizat: true });
    return { comanda: cmd.text, pasi: pasi };
  }

  /* ---------- Sumar ---------- */
  // departamentul recomandat = etajul primei activitati, cu numele lui din domeniul firmei
  function departamentPrima(prima, acts, etaje) {
    var x = acts.filter(function (y) { return y.id === prima.id; })[0];
    var e = x ? etaje.filter(function (y) { return y.nivel === x.etaj; })[0] : null;
    return e ? { nivel: e.nivel, nume: e.nume } : null;
  }

  /* un singur cost lunar al sistemului: cel din capacitate, apoi din economii, apoi din scenariile comerciale */
  function costSistem(a) {
    var sim = obiect(a.sim);
    var toate = [obiect(sim.productie).cost, obiect(a.economii).cost_lunar].concat(['oferte', 'rezervari', 'retentie', 'capacitate'].map(function (t) { return obiect(sim[t]).cost; }))
      .filter(function (v) { return esteNr(v) && v >= 0 && v <= 10000000; });
    return toate.length ? { lei: toate[0], diferit: toate.some(function (v) { return v !== toate[0]; }), scazut_din: null } : null;
  }
  function cuCost(a, cost) {
    if (!cost || !a.sim) { return a; }
    var sim = {};
    Object.keys(a.sim).forEach(function (t) {
      sim[t] = a.sim[t] && typeof a.sim[t] === 'object' && Object.keys(a.sim[t]).length ? Object.assign({}, a.sim[t], { cost: cost.lei }) : a.sim[t];
    });
    return Object.assign({}, a, { sim: sim });
  }
  // costul se scade intr-un singur loc: din profitul scenariului cu vanzari, altfel din economie
  function scadeOData(toate, E, cost) {
    if (!cost) { return null; }
    var inProfit = toate.some(function (x) { return x.complet && x.profit !== null && x.venit > 0; });
    var areEco = !!E && E.brut !== null;
    if (inProfit) {
      cost.scazut_din = 'profit';
      if (areEco) { E.cost_lunar = cost.lei; E.neta = null; E.luni_recuperare = null; E.motiv = E.implementare === null ? E.motiv : 'cost_in_profit'; E.cost_scazut_din = 'profit'; }
    } else if (areEco) {
      cost.scazut_din = 'economie';
      toate.forEach(function (x) { if (x.complet) { x.profit = null; } });
      var d = E.cost_lunar === cost.lei ? null : eco().calculeaza({ externalizari_lei: E.brut, externalizari_pct: 100, cost_lunar: cost.lei, implementare: E.implementare === null ? undefined : E.implementare });
      if (d) { E.cost_lunar = d.cost_lunar; E.neta = d.neta; E.luni_recuperare = d.luni_recuperare; E.motiv = d.motiv; }
    } else if (toate.some(function (x) { return x.complet && x.profit !== null; })) { cost.scazut_din = 'profit'; }
    return cost;
  }

  // vanzari in plus: cer executie; «neverosimil» = de peste 10 ori valoarea muncii declarate sau peste un milion pe luna (ipoteza de lucru)
  function semnale(toate, lei) {
    toate.forEach(function (x) {
      x.verifica_executia = !!x.complet && x.venit > 0 && (x.tip === 'productie' ? x.intrari.blocaj !== 'nu' : x.tip !== 'capacitate');
      x.neverosimil = !!x.complet && x.venit !== null && (x.venit > 1000000 || (!!lei && lei.total.hi > 0 && x.venit > 10 * lei.total.hi));
    });
  }

  // durata aleasa de om sub estimarea noastra optimista: orele la optimist, pe activitate si in total
  function subOptimist(p, baza, acts, eliberate) {
    p.sub_optimist = null;
    if (p.sursa_minute !== 'aleasa_de_tine') { return; }
    var x = acts.filter(function (y) { return y.id === baza.activitate; })[0];
    var IP = node ? require('./ipoteze.js') : root.DG.ipoteze;
    var sc = IP && x ? IP.scenarii(x.id, p.intrari.minute_acum, p.intrari.mod || x.mod) : null;
    if (!sc || p.minute_dupa >= sc.optimist.minute_dupa - 1e-9) { return; }
    var d = p.intrari, h = d.volum_zi * (d.minute_acum - sc.optimist.minute_dupa) / 60 * d.zile_luna;
    p.sub_optimist = { minute_optimist: sc.optimist.minute_dupa, ore_activitate: rot(h), ore_total: rot(eliberate - p.ore.recuperabile_luna + h) };
  }

  // v4: oportunitati, recomandare, simulari si plan (docs/13); campurile vechi raman pentru ecranele actuale
  function calcV4(a, sector, marime, acts, etaje, recup, tarife, neplauzibil, lei, baza) {
    var eliberate = baza ? baza.recuperabil.mid : (recup.lo === null ? null : recup.mid);
    var cost = costSistem(a);
    var au = cuCost(a, cost);
    var scenarii = SIM.toate(au, eliberate);
    var nume = function (id) { return numeActivitate(id, sector); };
    var productie = au.sim && Object.keys(SIM.curata('productie', au.sim.productie)).length ? SIM.calculeaza('productie', au.sim.productie, null, sector) : null;
    var E = eco() ? eco().calculeaza(a.economii) : null;
    var toate = productie ? scenarii.concat([productie]) : scenarii;
    var costul = scadeOData(toate, E, cost);
    semnale(toate, lei);
    if (productie && productie.complet && baza) { subOptimist(productie, baza, acts, eliberate); }
    var o = OP.construieste(a, { sector: sector, acts: acts, etaje: etaje, nume: nume, motor: rulareMotor(a, sector, marime, acts).procese, recup: recup, neplauzibil: neplauzibil, scenarii: scenarii,
      productie: productie, eliberate: eliberate, economie: E, economie_activitate: obiect(a.economii).activitate });
    var faPlan = function () { return PL.construieste(o.recomandare, {
      nume: nume,
      la: function (id) { return OP.dupaLa(nume(id)); },
      primul_pas: function (id) { var P = K.proces_in_sector(id, sector) || K.procese[id]; return P ? ca(P.primul_pas)[0] || null : null; },
      activitati: acts.filter(function (x) { return x.id !== 'alta'; }).map(function (x) { return x.id; }),
      sector: sector, scena: ['oferta', 'raspuns', 'revenire'].filter(function (id) { return CL.usi(a).some(function (u) { return u.id === id && u.stare === 'scapa'; }); })[0] || null,
      scenariu: scenarii.filter(function (x) { return x.complet && x.venit > 0 && x.tip !== 'capacitate' && o.recomandare.cta.categorie === 'comercial'; })
        .sort(function (i, j) { return j.venit - i.venit; })[0] || null,
      productie: productie && productie.complet && o.recomandare.cta.categorie === 'capacitate' ? productie : null,
      cost: costul ? costul.lei : null,
      net: o.recomandare.departament ? (o.recomandare.candidati.filter(function (c) { return c.etaj === o.recomandare.departament.nivel; })[0] || {}).net_luna : null
    }); };
    var simulari = {
      valoare_timp: lei ? { lo: lei.total.lo, hi: lei.total.hi } : null,
      timp_recuperabil: recup.lo === null ? null : { lo: recup.lo, mid: recup.mid, hi: recup.hi },
      cheltuieli_reduse: null, // doar din platile spuse de om (S.economie), niciodata din timpul eliberat
      scenarii: scenarii,
      productie: productie
    };
    return { economie: E, cost_sistem: costul, oportunitati: o.oportunitati, necunoscute: o.necunoscute, recomandare: o.recomandare, simulari: simulari, faPlan: faPlan };
  }

  // departamentele de aratat, cu agentii lor: cel recomandat, cele doua variante sau exemplul de la masurare
  function calcEchipa(R, sector) {
    var D = node ? require('./demo_date.js') : root.DG.demo_date;
    var l = R.tip === 'departament' ? [R.departament] : (R.tip === 'de_departajat' ? R.intre : (R.exemplu ? [R.exemplu] : []));
    return l.map(function (x) {
      var d = D && D.departamente[String(x.nivel)];
      if (!d) { return null; }
      var cand = (R.candidati || []).filter(function (c) { return c.etaj === x.nivel; })[0];
      var P = cand && C.procese[cand.activitati[0]];
      var risc = P ? P.risc : 2;
      return { nivel: x.nivel, nume: x.nume, exemplu: R.tip === 'masoara', manager: d.manager,
        efort: cand && cand.efort_ore !== null && cand.efort_ore !== undefined ? 'în jur de ' + Math.round(cand.efort_ore) + ' ore de construcție, estimarea noastră' : 'încă nu îl putem estima',
        risc: ['mic: o greșeală se vede și se îndreaptă ușor', 'mediu: o greșeală poate ajunge la client', 'mare: o greșeală poate costa bani sau acte'][risc - 1],
        agenti: d.agenti.map(function (g) { return { rol: g.rol, activitate: g.activitate, rezultat: g.rezultat }; }),
        aprobare: d.aprobare, ramane_om: d.ramane_om, raport: d.raport };
    }).filter(Boolean);
  }

  // orele, leii si recuperabilul unei liste de activitati (ore pe saptamana la intrare, pe luna la iesire)
  function cifre(acts, tot, motiv, tarife, minim) {
    var cu = acts.filter(function (x) { return x.ore; });
    var sEu = suma(cu, function (x) { return x.pondere === null ? 0 : x.ore.mid * x.pondere; });
    var sEch = suma(cu, function (x) { return x.pondere === null ? 0 : x.ore.mid * (1 - x.pondere); });
    var sNec = suma(cu, function (x) { return x.pondere === null ? x.ore.mid : 0; });
    var ore = null, lei = null;
    if (cu.length) {
      ore = { total: { lo: tot.lo * SL, mid: tot.mid * SL, hi: tot.hi * SL }, antreprenor: sEu * SL, echipa: sEch * SL, necunoscut: sNec * SL, minim: minim };
      // fiecare activitate are ratele ei (rol si segment, vezi costuri.js)
      var pe = function (f) { return suma(cu, function (x) { return f(x, tarife.de(x.id)); }) * SL; };
      var lEu = pe(function (x, t) { return x.pondere === null ? 0 : x.ore.mid * x.pondere * t.eu; });
      var lEch = pe(function (x, t) { return x.pondere === null ? 0 : x.ore.mid * (1 - x.pondere) * t.om; });
      var nLo = pe(function (x, t) { return x.pondere === null ? x.ore.mid * Math.min(t.om, t.eu) : 0; });
      var nHi = pe(function (x, t) { return x.pondere === null ? x.ore.mid * Math.max(t.om, t.eu) : 0; });
      lei = { total: { lo: lEu + lEch + nLo, hi: lEu + lEch + nHi }, antreprenor: lEu, echipa: lEch, necunoscut: { lo: nLo, hi: nHi }, tarife: tarife };
    }
    var recup;
    if (motiv) { recup = { lo: null, motiv: motiv }; }
    else {
      var cn = acts.filter(function (x) { return x.net; });
      var s = function (camp, k) { return suma(cn, function (x) { return x.detaliu[camp][k]; }) * SL; };
      var leiNet = function (k, nec) {
        return suma(cn, function (x) {
          var t = tarife.de(x.id);
          return x.net[k] * (x.pondere === null ? nec(t.om, t.eu) : x.pondere * t.eu + (1 - x.pondere) * t.om);
        }) * SL;
      };
      recup = {
        lo: s('net', 'lo'), mid: s('net', 'mid'), hi: s('net', 'hi'),
        lei: { lo: leiNet('lo', Math.min), hi: leiNet('hi', Math.max) },
        brut_mid: s('brut', 'mid'), verificare_mid: s('verificare', 'mid'), intretinere_mid: s('intretinere', 'mid')
      };
    }
    return { ore: ore, lei: lei, recup: recup };
  }

  /* cu productia completata, activitatea simulata primeste orele din volum si durate (cu verificarea inclusa).
     Orele bifate raman in S.ore si S.activitati; aceasta e baza pentru comparatie, valoarea muncii si raport. */
  function bazaProductie(a, sector, acts, optiuni) {
    var d = a.sim && a.sim.productie ? SIM.calculeaza('productie', a.sim.productie, null, sector) : null;
    if (!d || !d.complet) { return null; }
    var reale = acts.filter(function (x) { return x.id !== 'alta'; });
    var tinta = reale.filter(function (x) { return x.id === d.intrari.activitate; })[0]
      || reale.slice().sort(function (i, j) { return (j.ore ? j.ore.mid : 0) - (i.ore ? i.ore.mid : 0); })[0];
    if (!tinta) { return null; }
    var egal = function (v) { return { lo: v, mid: v, hi: v }; };
    var acum = d.ore.acum_luna / SL, rec = d.ore.recuperabile_luna / SL;
    var noi = acts.map(function (x) {
      return x !== tinta ? x : { id: x.id, etaj: x.etaj, pondere: x.pondere, ore: egal(acum), net: egal(rec),
        detaliu: { brut: egal(rec), verificare: egal(0), intretinere: egal(0), net: egal(rec) } };
    });
    var tot = {};
    ['lo', 'mid', 'hi'].forEach(function (k) { tot[k] = suma(noi.filter(function (x) { return x.ore; }), function (x) { return x.ore[k]; }); });
    var cf = cifre(noi, tot, null, CS.tabel(noi, optiuni), false);
    return { activitate: tinta.id, ore: cf.ore, lei: cf.lei, recuperabil: cf.recup, componente: eco() ? eco().componente(noi, SL) : null };
  }

  // nume de departament dupa activitatea dominanta, cand cel general nu spune ce se face
  function numeDupaActivitate(a, sector, acts) {
    var ale = acts.filter(function (x) { return x.etaj === 3; }).sort(function (i, j) { return (j.ore ? j.ore.mid : 0) - (i.ore ? i.ore.mid : 0); });
    if (!ale.length || ale[0].id !== 'f_clipuri') { return null; }
    var p = a.sim && a.sim.productie ? SIM.curata('productie', a.sim.productie) : {};
    var client = typeof a.pentru_client === 'boolean' ? a.pentru_client
      : (p.valoare_proiect !== undefined || p.contractabile !== undefined || sector === 'agentii' || sector === 'servicii');
    return client ? 'Montaj și livrare clipuri' : 'Montaj și clipuri';
  }

  // simulatorul aratat primul: dupa domeniu, semne comerciale si ce se produce; null cand nu are ce simula
  var INTERNE = ['a_facturi_emise', 'a_incasari', 'a_documente', 'a_rapoarte', 'a_contracte', 'a_recrutare', 'b_inregistrari', 'b_declaratii', 'b_salarii', 'k_coordonare', 'q_verificare', 'a_stocuri', 'a_teren', 'r_concurenta'];
  var PRODUCTIE_ACT = ['f_clipuri', 'd_materiale', 'p_materiale', 'm_articole', 'a_comenzi'];
  function simulatorPrincipal(a, sector, R, scenarii, productie) {
    if (R.tip === 'pastreaza') { return null; }
    if (productie && productie.complet) { return 'productie'; }
    var semne = CL.usi(a).some(function (u) { return u.stare === 'scapa' && u.id !== 'oameni'; }) || lista(a.incidente).indexOf('cerere_uitata') >= 0
      || scenarii.some(function (x) { return x.complet && x.tip !== 'capacitate'; });
    if (semne && (sector === 'horeca' || sector === 'salon')) { return 'rezervari'; }
    // agentia cu mai multe proiecte si cine produce pentru clienti: capacitatea de lucru
    if (sector === 'agentii' || a.pentru_client === true || (R.demo && R.demo.pentru_client === true)) { return 'productie'; }
    var act = R.demo && R.demo.activitate;
    // intre doua departamente ordinea nu decide: ajunge ca unul sa nu fie activitate interna
    if (R.tip === 'de_departajat') {
      act = R.intre.map(function (d) { var k = (R.candidati || []).filter(function (x) { return x.etaj === d.nivel; })[0]; return k && k.activitate_demo; })
        .filter(function (id) { return id && INTERNE.indexOf(id) < 0; })[0] || act;
    }
    if (act && INTERNE.indexOf(act) >= 0) { return null; }
    if (sector === 'constructii') { return 'oferte'; }
    if (sector === 'productie' || sector === 'comert_online' || (act && PRODUCTIE_ACT.indexOf(act) >= 0)) { return 'productie'; }
    var n = R.departament ? R.departament.nivel : (R.intre ? R.intre[0].nivel : null);
    var c = n === null ? null : (R.candidati || []).filter(function (x) { return x.etaj === n; })[0];
    return semne && c && c.simulator && c.simulator !== 'capacitate' ? c.simulator : null;
  }

  function construieste(a) {
    a = obiect(a);
    var sector = are(K.sectoare, a.sector) ? a.sector : null;
    var marime = C.liste.marimi.indexOf(a.marime) >= 0 ? a.marime : null;
    var solo = marime === '1';
    var av = [];
    var minim = false;
    if (a.link_vechi === true) { av.push('link_vechi'); }
    if (a.algoritm_vechi === true) { av.push('recalculat'); }
    var preg = factorPregatire(a, sector, marime);

    var acts = alegeActivitati(a, sector).map(function (id) {
      var o = citesteOre(obiect(a.ore_act)[id]);
      if (o.invalid && av.indexOf('ore_invalide') < 0) { av.push('ore_invalide'); }
      if (o.minim) { minim = true; }
      var c = citesteCine(a, id, solo);
      var mod = obiect(a.mod_act)[id];
      var modOk = mod === 'manual' || mod === 'partial' || mod === 'auto' || mod === 'nustiu';
      var x = {
        id: id, etaj: id === 'alta' ? null : etajActivitate(id, sector), ore: o.ore, sursa: o.sursa,
        cine: c.cine, pondere: c.pondere, mod: modOk ? mod : 'nustiu',
        prov: { ore: o.ore ? 'om' : 'lipsa', cine: c.prov, mod: modOk ? 'om' : 'lipsa' }, net: null, detaliu: null
      };
      if (id !== 'alta' && x.ore) { x.detaliu = calcNet(x, preg); x.net = x.detaliu.net; }
      return x;
    });

    var cu = acts.filter(function (x) { return x.ore; });
    var fara = acts.filter(function (x) { return !x.ore; });
    var tEu = (a.tarif_eu > 0 && a.tarif_eu <= PRET_MAX) ? Number(a.tarif_eu) : null;
    var tOm = (a.tarif_om > 0 && a.tarif_om <= PRET_MAX) ? Number(a.tarif_om) : null;
    var optiuni = { sector: sector, marime: marime, solo: solo, tarif_eu: tEu, tarif_om: tOm };
    var tarife = CS.tabel(acts, optiuni);

    // ore pe saptamana
    var sEu = suma(cu, function (x) { return x.pondere === null ? 0 : x.ore.mid * x.pondere; });
    var sEch = suma(cu, function (x) { return x.pondere === null ? 0 : x.ore.mid * (1 - x.pondere); });
    var sNec = suma(cu, function (x) { return x.pondere === null ? x.ore.mid : 0; });
    var tot = { lo: suma(cu, function (x) { return x.ore.lo; }), mid: suma(cu, function (x) { return x.ore.mid; }), hi: suma(cu, function (x) { return x.ore.hi; }) };
    SUPRAPUNERI.forEach(function (p) {
      var i = acts.filter(function (x) { return x.id === p[0]; })[0];
      var j = acts.filter(function (x) { return x.id === p[1]; })[0];
      if (!i || !j) { return; }
      if (av.indexOf('suprapunere_posibila') < 0) { av.push('suprapunere_posibila'); }
      if (i.ore && j.ore) { tot.lo = Math.max(0, tot.lo - Math.min(i.ore.lo, j.ore.lo)); }
    });

    var capFirma = marime && !solo ? C.capacitate.marime_max[marime] * C.capacitate.ore_pe_persoana.valoare : null;
    var neplauzibil = sEu > (solo ? ORE_SOLO_MAX : C.capacitate.ore_eu_max.valoare) ||
      (solo && tot.mid > ORE_SOLO_MAX) || (capFirma !== null && tot.mid > capFirma);
    if (neplauzibil) { av.push('ore_neplauzibile'); }
    if (fara.length && cu.length) { av.push('ore_lipsa'); }

    var motiv = null;
    if (!cu.length) { motiv = 'fara_ore'; }
    else if (neplauzibil) { motiv = 'ore_neplauzibile'; }
    else if (acts.every(function (x) { return x.id === 'alta'; })) { motiv = 'doar_alta'; }
    else if (fara.length * 2 >= acts.length) { motiv = 'prea_multe_necunoscute'; }

    var cf = cifre(acts, tot, motiv, tarife, minim);
    var ore = cf.ore, lei = cf.lei, recup = cf.recup;
    if (!motiv && recup.hi < PRAG_CASTIG_MIC * SL) { av.push('castig_mic'); }

    var dep = calcDependenta(a, sEu, sEch);
    var blocaje = calcBlocaje(a, sector);
    var prima = alegePrima(a, sector, marime, acts, recup, dep, preg, blocaje);
    var etaje = calcEtaje(sector, acts, blocaje, prima);
    var numeNou = numeDupaActivitate(a, sector, acts);
    if (numeNou) { etaje[3].nume = numeNou; }
    var baza = neplauzibil ? null : bazaProductie(a, sector, acts, optiuni);

    var ipoteze = ['Tarifele orare și procentele de preluare sunt estimări de lucru.', 'Dependența de tine e dedusă din răspunsuri, nu măsurată.'];
    if (!preg.raspuns) { ipoteze.push('Nu știm cât de ordonată e informația, așa că între cifra mică și cea mare e o diferență mai mare.'); }

    var v4 = calcV4(a, sector, marime, acts, etaje, recup, tarife, neplauzibil, baza ? baza.lei : lei, baza);
    var economie = v4.economie;
    if (economie) { v4.simulari.cheltuieli_reduse = economie.brut; }

    var out = {
      v: 2,
      algoritm: M.ALGORITM,
      oportunitati: v4.oportunitati,
      necunoscute: v4.necunoscute,
      recomandare: v4.recomandare,
      echipa: calcEchipa(v4.recomandare, sector),
      simulari: v4.simulari,
      economie: economie,
      cost_sistem: v4.cost_sistem,
      ore_eliberate: null,
      componente: eco() && recup.lo !== null ? eco().componente(acts, SL) : null,
      plan: null,
      firma: { sector: sector, marime: marime, solo: solo },
      ore: ore,
      lei: lei,
      recuperabil: recup,
      activitati: acts.map(function (x) {
        var P = x.id === 'alta' ? null : (K.proces_in_sector(x.id, sector) || K.procese[x.id]);
        return {
          id: x.id, nume: numeActivitate(x.id, sector), etaj: x.etaj,
          ore: x.ore ? { lo: x.ore.lo * SL, mid: x.ore.mid * SL, hi: x.ore.hi * SL } : null,
          sursa: x.sursa, cine: x.cine, pondere_eu: x.pondere, mod: x.mod,
          net: x.net ? { lo: x.net.lo * SL, mid: x.net.mid * SL, hi: x.net.hi * SL } : null,
          risc: P ? C.procese[x.id].risc : null,
          preia: P ? ca(P.face_ai) : [], ramane_om: P ? ca(P.ramane_om) : [],
          provenienta: x.prov
        };
      }),
      departamente: calcDepartamente(acts),
      etaje: etaje,
      dependenta: dep,
      blocaje: blocaje,
      prima: { tip: prima.tip, id: prima.id, motive: prima.motive, net: prima.net, control: prima.control, pasi: prima.pasi, etape: prima.etape, departament: departamentPrima(prima, acts, etaje) },
      dorinta: DORINTE.indexOf(a.dorinta) >= 0 ? a.dorinta : null,
      vreau: a.vreau || null,
      client: CL.rezumat(a), // doar texte; nicio ora sau suma din scene
      usi: CL.usi(a).filter(function (x) { return x.stare; }).map(function (x) { return { id: x.id, nume: x.nume, etaj: x.etaj, stare: x.stare }; }),
      vreau_alt: a.vreau === 'altceva' && a.vreau_alt ? String(a.vreau_alt).replace(/\s+/g, ' ').trim().slice(0, 120) : '',
      simulare: calcSimulare(sector, etaje),
      implementare: prima.impl,
      avertismente: av,
      ipoteze: ipoteze,
      nemasurate: fara.map(function (x) { return x.id; })
    };
    out.baza = baza;
    out.simulator_principal = simulatorPrincipal(a, sector, v4.recomandare, v4.simulari.scenarii, v4.simulari.productie);
    var f = afiseaza(out);
    // singura cifra de ore eliberate: titlu, indicator, bara si raport o citesc de aici
    var r = f.recuperabil;
    out.ore_eliberate = r.mid === null ? null : { luna: r.mid, an: r.anual, zile: r.zile, activitate_simulata: baza ? baza.activitate : null,
      din_activitatea_simulata: baza ? rot(v4.simulari.productie.ore.recuperabile_luna) : null };
    out.comparatie = comparatie(f, baza, out);
    out.semnale_text = semnaleText(out);
    out.dimensiuni = dim() ? dim().construieste(a, out, f) : null;
    out.descoperiri = desc() ? desc().construieste(a, out, f) : [];
    ctaFaraCerere(out);
    titluDinDescoperire(out);
    // planul vine din aceeasi recomandare, cu butonul si demonstratia finale
    out.plan = v4.faPlan();
    return out;
  }

  // titlul si subtitlul: prima descoperire; fara departament ales sau de departajat ramane concluzia recomandarii
  function titluDinDescoperire(S) {
    var R = S.recomandare, d = S.descoperiri[0];
    if (!d || (R.tip !== 'departament' && R.tip !== 'de_departajat') || R.pregatire) { return; }
    R.titlu = d.titlu;
    R.concluzie = d.urmare + (R.departament ? ' Primul pas e la „' + R.departament.nume + '”.' : '');
  }
  // fara cerere in plus, butonul vorbeste despre costuri sau despre gasirea cererii
  function ctaFaraCerere(S) {
    var p = S.simulari.productie, R = S.recomandare;
    if (!p || !p.intrari || p.intrari.contractabile !== 0 || R.tip !== 'departament') { return; }
    if (S.simulari.scenarii.some(function (x) { return x.complet && x.venit > 0 && x.tip !== 'capacitate'; })) { return; }
    var costuri = !!(S.economie && S.economie.brut > 0);
    R.cta = { categorie: costuri ? 'costuri' : 'comercial', text: costuri ? 'Vreau planul pentru optimizarea costurilor' : 'Vreau planul pentru găsirea clienților' };
    R.demo.categorie = R.cta.categorie;
  }
  // propozitii scurte din semnalele simulatoarelor
  function semnaleText(S) {
    var l = [], p = S.simulari.productie, toate = S.simulari.scenarii.concat(p ? [p] : []);
    if (toate.some(function (x) { return x.verifica_executia; })) { l.push('Vânzările în plus cer execuție: verifică dacă echipa le poate duce, altfel cifra scade.'); }
    if (toate.some(function (x) { return x.neverosimil; })) { l.push('Suma din scenariu e mult peste munca declarată: verifică cifrele introduse înainte să te bazezi pe ea.'); }
    var s = p && p.sub_optimist;
    if (s) {
      l.push('Ai ales o durată de ' + p.minute_dupa + ' minute, sub estimarea noastră optimistă de ' + Math.round(s.minute_optimist) + '. Până măsori, ia în calcul ' + catLuna(s.ore_total) + ' eliberate.');
    }
    return l;
  }

  // astazi fata de posibil, in ore intregi pe luna: total = ramane + verificare + intretinere + eliberat
  function comparatie(f, baza, S) {
    var K5 = f.componente;
    if (!K5) { return null; }
    // nota compara aceeasi activitate: orele bifate fata de cele din volum
    var nota = null;
    if (baza) {
      var x = S.activitati.filter(function (y) { return y.id === baza.activitate; })[0];
      var bifate = x && x.ore ? rot(x.ore.mid) : null, volum = rot(S.simulari.productie.ore.acum_luna);
      if (bifate !== null && bifate !== volum) { nota = 'La „' + x.nume + '”, volumul tău dă ' + catLuna(volum) + ', iar tu ai bifat ' + bifate + '. Folosim volumul.'; }
    }
    return { sursa: baza ? 'productie' : 'declarat', total: K5.total, ramane: K5.neautomatizabil, verificare: K5.verificare, intretinere: K5.intretinere, eliberat: K5.net,
      nota: nota };
  }

  /* ---------- afisare (singura rotunjire) ---------- */
  // metoda celui mai mare rest: partile intregi dau exact totalul cerut (in unitati)
  function imparte(valori, total) {
    var baza = valori.map(function (v) { return Math.floor(v + 1e-9); });
    var rest = total - suma(baza, function (v) { return v; });
    var ordine = valori.map(function (v, i) { return i; }).sort(function (i, j) { return (valori[j] - baza[j]) - (valori[i] - baza[i]) || i - j; });
    for (var k = 0; k < rest && k < ordine.length; k++) { baza[ordine[k]] += 1; }
    return baza;
  }
  function rot(v) { return Math.round(v + 1e-9); }
  function rot10(v) { return rot(v / 10) * 10; }

  function tarifeAfisate(t) {
    return { eu: t.eu, om: t.om, implicit: t.implicit, pe_activitate: t.pe_activitate.map(function (x) { return Object.assign({}, x); }) };
  }

  function afiseaza(S) {
    var out = { ore: null, lei: null, recuperabil: null, resurse: null, componente: null, economie: null };
    if (S.ore) {
      var t = rot(S.ore.total.mid);
      var p = imparte([S.ore.antreprenor, S.ore.echipa, S.ore.necunoscut], t);
      var cu = S.activitati.filter(function (x) { return x.ore; });
      var pa = imparte(cu.map(function (x) { return x.ore.mid; }), t);
      var act = {};
      cu.forEach(function (x, i) { act[x.id] = pa[i]; });
      var aduna = function (ids) { return suma(ids, function (id) { return are(act, id) ? act[id] : 0; }); };
      var etaje = {}, deps = {};
      S.etaje.forEach(function (e) { if (e.ore !== null) { etaje[e.nivel] = aduna(e.activitati); } });
      S.departamente.forEach(function (d) { if (d.ore !== null) { deps[d.id] = aduna(d.activitati); } });
      out.ore = {
        total: { lo: Math.min(rot(S.ore.total.lo), t), mid: t, hi: Math.max(rot(S.ore.total.hi), t) },
        antreprenor: p[0], echipa: p[1], necunoscut: p[2], minim: S.ore.minim,
        activitati: act, etaje: etaje, departamente: deps
      };
    }
    if (S.lei) {
      var L = S.lei;
      var tlo = rot10(L.total.lo), thi = rot10(L.total.hi);
      var q = imparte([L.antreprenor / 10, L.echipa / 10, L.necunoscut.lo / 10], tlo / 10).map(function (v) { return v * 10; });
      out.lei = {
        total: { lo: tlo, mid: rot10((L.total.lo + L.total.hi) / 2), hi: thi }, antreprenor: q[0], echipa: q[1],
        necunoscut: { lo: q[2], hi: Math.max(0, thi - q[0] - q[1]) },
        tarife: tarifeAfisate(L.tarife)
      };
    }
    var B5 = S.baza || null;
    if (B5) {
      // totalurile vin din volum; impartirea pe activitati de mai sus ramane cea bifata
      var bt = rot(B5.ore.total.mid);
      var bp = imparte([B5.ore.antreprenor, B5.ore.echipa, B5.ore.necunoscut], bt);
      out.ore = Object.assign({}, out.ore || { activitati: {}, etaje: {}, departamente: {} }, { total: { lo: bt, mid: bt, hi: bt }, antreprenor: bp[0], echipa: bp[1], necunoscut: bp[2], minim: false,
        declarat: S.ore ? rot(S.ore.total.mid) : 0 });
      var bl = B5.lei;
      var lq = imparte([bl.antreprenor / 10, bl.echipa / 10, bl.necunoscut.lo / 10], rot10(bl.total.lo) / 10).map(function (v) { return v * 10; });
      out.lei = { total: { lo: rot10(bl.total.lo), hi: rot10(bl.total.hi) }, antreprenor: lq[0], echipa: lq[1], necunoscut: { lo: lq[2], hi: rot10(bl.necunoscut.hi) }, tarife: tarifeAfisate(bl.tarife) };
    }
    var r = B5 ? B5.recuperabil : S.recuperabil;
    if (r.lo === null) { out.recuperabil = { lo: null, mid: null, hi: null, lei: null, motiv: r.motiv, mic: false }; }
    else {
      out.recuperabil = {
        lo: rot(r.lo), mid: rot(r.mid), hi: rot(r.hi), lei: { lo: rot10(r.lei.lo), hi: rot10(r.lei.hi) },
        motiv: null, mic: r.hi < PRAG_CASTIG_MIC * SL
      };
      // pentru ecran: recuperabilul mijlociu separat tu / echipa, pe an si in zile de 8 ore
      var cn = S.activitati.filter(function (x) { return x.net || (B5 && x.id === B5.activitate); });
      var netul = function (x) { return B5 && x.id === B5.activitate ? S.simulari.productie.ore.recuperabile_luna : x.net.mid; };
      var parte = function (f) { return suma(cn, function (x) { return f(netul(x), x.pondere_eu); }); };
      var rp = imparte([parte(function (v, q) { return q === null ? 0 : v * q; }), parte(function (v, q) { return q === null ? 0 : v * (1 - q); }),
        parte(function (v, q) { return q === null ? v : 0; })], out.recuperabil.mid);
      out.recuperabil.antreprenor = rp[0];
      out.recuperabil.echipa = rp[1];
      out.recuperabil.necunoscut = rp[2];
      out.recuperabil.anual = out.recuperabil.mid * 12;
      out.recuperabil.zile = rot(out.recuperabil.anual / 8);
    }
    // resursele consumate, pe luna si pe an (anul = 12 x luna afisata, ca cifrele sa se potriveasca)
    if (out.ore && out.lei) {
      var O = out.ore, B = out.lei;
      var per = function (n) {
        return { ore: { antreprenor: O.antreprenor * n, echipa: O.echipa * n, necunoscut: O.necunoscut * n, total: O.total.mid * n },
          lei: { antreprenor: B.antreprenor * n, echipa: B.echipa * n, necunoscut: { lo: B.necunoscut.lo * n, hi: B.necunoscut.hi * n }, total: { lo: B.total.lo * n, hi: B.total.hi * n } },
          tarife_implicite: B.tarife.implicit };
      };
      out.resurse = { luna: per(1), an: per(12) };
    }
    var comp = B5 ? B5.componente : S.componente;
    if (comp) {
      var K5 = comp.componente, chei = ['neautomatizabil', 'verificare', 'intretinere'];
      var tc = rot(comp.total);
      // eliberatul e aceeasi cifra ca la recuperabil; restul se imparte din ce ramane
      var net = out.recuperabil.mid === null ? rot(comp.net) : out.recuperabil.mid;
      var brute = chei.map(function (k) { return K5[k].ore; }), sb = suma(brute, function (v) { return v; });
      var pc = imparte(brute.map(function (v) { return sb > 0 ? v * (tc - net) / sb : 0; }), tc - net);
      out.componente = { total: tc, neautomatizabil: pc[0], verificare: pc[1], corectare: null, aprobare: null, intretinere: pc[2], net: net };
    }
    var E = S.economie;
    if (E) {
      var r0 = function (v) { return v === null ? null : rot(v); };
      var brut = r0(E.brut), cost = r0(E.cost_lunar);
      out.economie = { brut: brut, cost_lunar: cost, neta: brut === null || cost === null || E.cost_scazut_din === 'profit' ? null : brut - cost, implementare: r0(E.implementare),
        luni_recuperare: E.luni_recuperare === null ? null : Math.ceil(E.luni_recuperare - 1e-9), motiv: E.motiv, cost_scazut_din: E.cost_scazut_din || null, incomplete: E.incomplete };
    }
    return out;
  }

  /* ---------- rezumatul lead ---------- */
  // discutie: { url (linkul complet, cu #r=), cere: bool, intervale: string|[string], marketing: bool }
  function rezumatLead(S, discutie) {
    var d = obiect(discutie);
    var f = afiseaza(S);
    var cine = { eu: 'eu', echipa: 'echipa', amandoi: 'amândoi' };
    var acts = S.activitati.map(function (x) {
      var o = f.ore && are(f.ore.activitati, x.id) ? f.ore.activitati[x.id] + ' h' : 'ore?';
      return x.nume + ' ' + o + ' ' + (cine[x.cine] || 'neclar');
    });
    var R = S.recomandare;
    var numeAct = S.activitati.filter(function (x) { return x.id === R.activitate; })[0];
    var C = d.concluzie || null; // concluzia de pe ecran, daca apelantul o are
    var tinta = C && C.departament ? C.departament : (R.departament ? R.departament.nume : (R.intre ? R.intre[0].nume : (numeAct ? numeAct.nume : '')));
    var ops = S.oportunitati.map(function (o) { return o.categorie + ': ' + o.departament; }).filter(function (x, i, l) { return l.indexOf(x) === i; });
    var etape = S.plan.etape.map(function (e) { return e.zile + ' ' + e.titlu; }).join('; ');
    var r = f.recuperabil;
    var intervale = ca(d.intervale).join(', ').slice(0, 200);
    // bucatile care pot lipsi cand mesajul e prea lung, scoase de la coada
    var extra = [C ? '' : ' | Concluzie: ' + R.titlu, ' | Oportunități: ' + (ops.join(', ') || 'niciuna'),
      R.intrebare ? ' | De aflat: ' + R.intrebare.text : '', ' | Plan: ' + etape];
    var cap = 'Raport: ' + String(d.url || '') + ' | Firma: ' + (S.firma.sector || '?') + ', ' + (S.firma.marime || '?') + (C ? ' | Concluzie: ' + C.text : '');
    var coada = function () { return (f.ore ? ' | Total ' + f.ore.total.mid + ' h: tu ' + f.ore.antreprenor + ', echipa ' + f.ore.echipa + ', neclar ' + f.ore.necunoscut : ' | Total: neclar') +
      ' | Dependență: ' + S.dependenta.nivel +
      ' | Blocaje: ' + (S.blocaje.map(function (b) { return b.id; }).join(', ') || 'niciunul') +
      ' | Vrea: ' + (S.dorinta || '-') +
      (S.client ? ' | Client: ' + CL.textScurt(S.client) : '') +
      (S.vreau ? ' | Pentru afacere: ' + S.vreau + (S.vreau_alt ? ' „' + S.vreau_alt + '”' : '') : '') +
      ' | Recomandare: ' + R.tip + (tinta ? ', ' + tinta : '') +
      extra.join('') +
      ' | Recuperabil: ' + (r.motiv ? r.motiv : r.lo + '-' + r.hi + ' h') +
      ' | 1:1: ' + (d.cere ? 'da, ' + intervale : 'nu') +
      ' | Marketing: ' + (d.marketing ? 'da' : 'nu'); };
    var txt;
    do {
      txt = cap + (acts.length ? ' | Activități: ' + acts.join('; ') : '') + coada();
    } while (txt.length >= 2000 && (acts.pop() !== undefined || extra.pop() !== undefined));
    return txt;
  }

  var sumar = { construieste: construieste, afiseaza: afiseaza, rezumatLead: rezumatLead };

  if (typeof module !== 'undefined' && module.exports) { module.exports = sumar; }
  root.DG = root.DG || {};
  root.DG.sumar = sumar;
})(typeof window !== 'undefined' ? window : globalThis);
