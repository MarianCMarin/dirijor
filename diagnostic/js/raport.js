/*
 * raport.js - raportul complet al diagnosticului dirijorai.com (21.12.2026).
 * Script clasic: window.DG.raport si module.exports. Fara biblioteci.
 *   DG.raport.html(r, rezultat, opt)            -> sir HTML (testabil in node)
 *   DG.raport.deseneaza(container, r, rezultat, opt) -> scrie HTML-ul si leaga interactiunile
 *   opt: {nume, data, linkRaport, linkProgramare, onCerere}
 * Textele proprii ale raportului sunt aici. Textele de domeniu (munci, departamente, reglementari)
 * vin din DG.continut, iar cifrele din DG.motor.calculeaza (nu se recalculeaza nimic important).
 * Orice text variabil trece prin esc(). Cifrele sunt estimari pe raspunsurile omului, nu promisiuni.
 */
(function (root) {
  'use strict';

  var isNode = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var K = isNode ? require('./continut.js') : (root.DG && root.DG.continut);
  var CO = isNode ? require('./coeficienti.js') : (root.DG && root.DG.coef);
  var MO = isNode ? require('./motor.js') : (root.DG && root.DG.motor);

  /* ------------------------------------------------------------------ utilitare de text */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function g(o, cale, alt) {
    var p = cale.split('.');
    for (var i = 0; i < p.length; i++) {
      if (o == null || typeof o !== 'object') { return alt; }
      o = o[p[i]];
    }
    return o == null ? alt : o;
  }
  function esteNr(x) { return typeof x === 'number' && isFinite(x); }
  function n0(x) { return esteNr(x) ? x : 0; }

  // numar in format romanesc: 1.234,5
  function nr(x, z) {
    x = n0(x);
    z = z == null ? 0 : z;
    var s = Math.abs(x).toFixed(z);
    var p = s.split('.');
    var i = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    var out = p[1] ? i + ',' + p[1] : i;
    return (x < 0 && Number(s) !== 0 ? '-' : '') + out;
  }
  // de la 51 de oameni cifrele sunt ordine de marime: o cifra semnificativa peste 10, intregi intre 1 si 10
  var ORD = false;
  function unaSemn(x) { x = n0(x); if (x <= 0) { return 0; } var q = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)); return Math.floor(x / q + 1e-9) * q; }
  // la ordin de marime rotunjirea e mereu in jos: cifra afisata nu depaseste calculul
  // altfel aceeasi rotunjire ca pe ecran (DG.rezultat.rotOre): sub 10, o zecimala; 10-19, intreg; 20-200, din 5 in 5; peste 200, din 10 in 10
  function roEcran(x) {
    if (x <= 0) { return 0; }
    if (x < 10) { var z = Math.round(x * 10) / 10; return z > 0 ? z : x; }
    if (x < 20) { return Math.round(x); }
    if (x <= 200) { return Math.round(x / 5) * 5; }
    return Math.round(x / 10) * 10;
  }
  function ro(x) { x = n0(x); if (!ORD) { return roEcran(x); } if (x >= 10) { return unaSemn(x); } if (x >= 1) { return Math.floor(x + 1e-9); } return Math.floor(x * 10 + 1e-9) / 10; }
  function zec(x) { x = n0(x); return x >= 10 ? 0 : 1; }
  function nrOre(x) {
    x = ro(x);
    var z = zec(x);
    var t = nr(x, z);
    return z === 1 ? t.replace(/,0$/, '') : t;
  }
  // "3 ore", "1 oră", "25 de ore"
  function ore(x) {
    x = ro(x);
    if (x > 0 && x < 0.25) { return 'sub o oră'; }   // sub o ora pe luna (0,25 ore pe saptamana): nu scriem cifre rupte
    var t = nrOre(x);
    if (t === '1') { return '1 oră'; }
    var r = Math.round(x);
    var de = (zec(x) === 0 && (r % 100 === 0 || r % 100 >= 20));
    return t + (de ? ' de ore' : ' ore');
  }
  // valoare lunara: sub o ora pe luna se scrie in cuvinte
  function oreLuna(x) { x = ro(x); return x > 0 && x < 1 ? 'sub o oră' : ore(x); }
  function oreInt(lo, hi) {
    lo = ro(lo); hi = ro(hi);
    if (hi > 0 && hi < 0.25) { return 'sub o oră'; }
    // limita de jos zero sau foarte mica: «pana la X», nu «0-X»
    if (lo < 0.25 && hi >= 0.25) { return 'până la ' + ore(hi); }
    if (nrOre(lo) === nrOre(hi)) { return ore(hi); }
    var r = Math.round(hi);
    var de = (zec(hi) === 0 && (r % 100 === 0 || r % 100 >= 20));
    return nrOre(lo) + '-' + nrOre(hi) + (de ? ' de ore' : ' ore');
  }
  function rotLei(x) {
    x = n0(x);
    if (ORD) { return x >= 100 ? unaSemn(x) : (x >= 10 ? Math.floor(x / 10 + 1e-9) * 10 : Math.floor(x + 1e-9)); }
    if (x >= 10000) { return Math.round(x / 100) * 100; }
    if (x >= 1000) { return Math.round(x / 10) * 10; }
    return Math.round(x);
  }
  function lei(x) {
    var r = rotLei(x);
    var m = r % 100;
    var de = (m === 0 || m >= 20);
    return nr(r, 0) + (r === 1 ? ' leu' : (de ? ' de lei' : ' lei'));
  }
  function leiInt(lo, hi) {
    var a = rotLei(lo), b = rotLei(hi);
    if (a === b) { return lei(hi); }
    if (a <= 0 && b > 0) { return 'până la ' + lei(hi); }
    var m = b % 100;
    return nr(a, 0) + '-' + nr(b, 0) + ((m === 0 || m >= 20) ? ' de lei' : ' lei');
  }
  function unit(n, sg, pl, plDe) {
    n = Math.round(n0(n));
    var m = n % 100;
    return nr(n, 0) + ' ' + (n === 1 ? sg : ((m === 0 || m >= 20) ? plDe : pl));
  }
  function deN(n, subst) {
    var r = Math.round(n0(n)), m = r % 100;
    return (r !== 1 && (m === 0 || m >= 20) ? 'de ' : '') + subst;
  }
  function minute(x) { return unit(x, 'minut', 'minute', 'de minute'); }
  function saptamani(x) { return unit(x, 'săptămână', 'săptămâni', 'de săptămâni'); }
  function luni(x) { return unit(x, 'lună', 'luni', 'de luni'); }
  function saptInt(lo, hi) {
    var a = Math.max(1, Math.round(n0(lo))), b = Math.max(1, Math.round(n0(hi)));
    if (a >= b) { return saptamani(b); }
    return nr(a, 0) + '-' + nr(b, 0) + ((b % 100 === 0 || b % 100 >= 20) ? ' de săptămâni' : ' săptămâni');
  }
  function cap1(s) { s = String(s == null ? '' : s); return s.charAt(0).toUpperCase() + s.slice(1); }
  function jos1(s) { s = String(s == null ? '' : s); return s.charAt(0).toLowerCase() + s.slice(1); }
  function listaTxt(arr) {
    arr = (arr || []).filter(function (x) { return x; });
    if (!arr.length) { return ''; }
    if (arr.length === 1) { return arr[0]; }
    return arr.slice(0, -1).join(', ') + ' și ' + arr[arr.length - 1];
  }
  function fara(s) { return String(s == null ? '' : s).replace(/[.\s]+$/, ''); }
  function umple(sablon, v) {
    return String(sablon || '').replace(/\{([a-z0-9_]+)\}/gi, function (m, k) {
      return v && v[k] != null ? String(v[k]) : '';
    });
  }

  /* ------------------------------------------------------------------ date de domeniu */
  var CLASE = {
    incepe: { et: 'Începe cu ea', forma: 'cerc', culoare: '#FF6B4A', ordine: 1,
      expl: 'Eliberează destul timp, se construiește într-un efort rezonabil și orele puse în ea se întorc repede (pragul exact e în secțiunea Metodă).' },
    dupa_fundatie: { et: 'După fundație', forma: 'patrat', culoare: '#0F4C4A', ordine: 2,
      expl: 'Merită, dar depinde de altă automatizare sau de informații care trebuie mai întâi puse în ordine.' },
    reorganizeaza: { et: 'Reorganizează întâi', forma: 'romb', culoare: '#B7791F', ordine: 3,
      expl: 'Procesul nu e încă scris limpede. Automatizat acum, ar repeta confuzia de azi.' },
    mai_tarziu: { et: 'Mai târziu', forma: 'triunghi', culoare: '#4F8F86', ordine: 4,
      expl: 'Se poate face, dar câștigul e mai mic sau orele de construcție se recuperează mai lent decât la celelalte.' },
    nu_merita: { et: 'Nu merită acum', forma: 'gol', culoare: '#6B7F7C', ordine: 5,
      expl: 'După verificarea umană și întreținere, eliberează sub o jumătate de oră pe săptămână, sau orele de construcție s-ar întoarce abia după mai mult de doi ani. Efortul nu se justifică.' }
  };
  var ORDINE_CLASE = ['incepe', 'dupa_fundatie', 'reorganizeaza', 'mai_tarziu', 'nu_merita'];

  var SCENARII = [
    { id: 'prudent', et: 'Prudent', expl: 'Pornește de la capătul de jos al volumului pe care l-ai dat. Procentele sunt ipoteze de lucru, sprijinite pe studii, nu rezultate măsurate la firma ta. Aici folosim cel mai mic dintre ele, adică cifra la care ne-am aștepta chiar dacă lucrurile merg modest.' },
    { id: 'intermediar', et: 'Intermediar', expl: 'Folosește mijlocul volumului tău și procentul de lucru. E scenariul pe care se sprijină ordinea din raport.' },
    { id: 'optimist', et: 'Optimist', expl: 'Aceeași bază ca intermediarul, cu cel mai mare dintre procentele folosite ca ipoteze de lucru. Rămâne sub rezultatele de laborator și nu e o țintă.' }
  ];

  var PRETURI = {
    'Claude Pro': { pret: '20 USD pe lună (17 USD la plata anuală)', data: '21.12.2026', v: true },
    'Claude Team (Standard)': { pret: '25 USD pe loc pe lună', data: '21.12.2026', v: true },
    'ChatGPT Business (Standard)': { pret: '86 RON pe utilizator pe lună, plata anuală', data: '21.12.2026', v: true },
    'Make Core': { pret: '9 USD pe lună', data: '21.12.2026', v: true },
    'Zapier Professional (750 sarcini)': { pret: '19,99 USD pe lună, plata anuală', data: '21.12.2026', v: true },
    'n8n Cloud Starter': { pret: '20 EUR pe lună, plata anuală', data: '21.12.2026', v: true },
    'Google Workspace Business Starter': { pret: '6,80 EUR pe utilizator pe lună', data: '21.12.2026', v: true },
    'HubSpot Starter': { pret: '10 USD pe loc pe lună', data: '21.12.2026', v: true },
    'Pipedrive Lite': { pret: '14 EUR pe loc pe lună, plata anuală', data: '21.12.2026', v: true },
    'Calendly Standard': { pret: '10 USD pe loc pe lună, plata anuală', data: '21.12.2026', v: true },
    'Cal.com Teams': { pret: '12 USD pe utilizator pe lună, plata anuală', data: '21.12.2026', v: true },
    'SmartBill Facturare': { pret: 'de la 5,84 EUR pe lună', data: '21.12.2026', v: true },
    'Oblio': { pret: '29 EUR pe an (2,49 EUR pe lună)', data: '21.12.2026', v: true },
    'FGO (GO eFactura)': { pret: '25 RON pe lună', data: '21.12.2026', v: true },
    'WhatsApp Business Platform (Meta)': { pret: 'pe mesaj livrat, în EUR sau USD; tariful pentru România nu a fost verificat direct', data: '21.12.2026', v: true },
    'SMS Romania (SMSLink, gateway)': { pret: '0,049 EUR pe SMS', data: '21.12.2026', v: true },
    'Canva (Pro / Business)': { pret: 'există plan gratuit; prețul planurilor plătite nu a putut fi verificat pe pagina oficială', data: '21.12.2026', v: false },
    'ElevenLabs Creator': { pret: '22 USD pe lună', data: '21.12.2026', v: true },
    'HeyGen Creator': { pret: '29 USD pe lună', data: '21.12.2026', v: true }
  };
  var INSTR_NUME = {
    ai_asistent: ['Claude Pro', 'Claude Team (Standard)', 'ChatGPT Business (Standard)'],
    automatizare_fluxuri: ['Make Core', 'Zapier Professional (750 sarcini)', 'n8n Cloud Starter'],
    suita_birou: ['Google Workspace Business Starter'],
    crm: ['HubSpot Starter', 'Pipedrive Lite'],
    programari: ['Calendly Standard', 'Cal.com Teams'],
    facturare: ['SmartBill Facturare', 'Oblio'],
    gestiune: ['FGO (GO eFactura)'],
    sms_whatsapp: ['WhatsApp Business Platform (Meta)', 'SMS Romania (SMSLink, gateway)'],
    design_instrument: ['Canva (Pro / Business)'],
    video_ai: ['ElevenLabs Creator', 'HeyGen Creator']
  };
  var INSTR_ROL = {
    ai_asistent: 'Asistent AI', automatizare_fluxuri: 'Platformă de fluxuri', suita_birou: 'Suită de birou',
    crm: 'CRM', programari: 'Programări online', facturare: 'Program de facturare', gestiune: 'Facturare cu gestiune',
    sms_whatsapp: 'Mesaje SMS și WhatsApp', design_instrument: 'Instrument de design', video_ai: 'Voce și video AI'
  };

  var SURSE = {
    A01: 'Noy și Zhang, Science (MIT), 2023: scriere profesională cu AI generativ',
    A07: 'Dillon, Jaffe, Immorlica și Stanton, 2025 (NBER w33795, versiunea din noiembrie 2025): timpul de email din Outlook cu Copilot, 66 de firme; fără schimbare la timpul de ședințe',
    P03: 'InsideSales.com cu James Oldroyd, 2007: viteza de revenire la un lead',
    P04: 'Pro Remodeler, 2015: timpul de scriere a unei oferte',
    P05: 'Jewson și Housecall Pro: timpul de scriere a unei oferte',
    P06: 'SuperOffice: viteza răspunsului la mesaje repetitive',
    P07: 'Gartner, 2019: costul suportului pentru clienți',
    P08: 'Brynjolfsson, Li și Raymond, Quarterly Journal of Economics, 2023: AI în suportul pentru clienți',
    P09: 'Cochrane, 2013: mesaje de reamintire pentru programări',
    P10: 'Guy și alții, Health Services Research, 2012: reamintiri și neprezentări',
    P11: 'Dantas și alții, Health Policy, 2018: rata de neprezentare',
    P12: 'Ardent Partners, 2023: procesarea facturilor primite',
    P14: 'Xero și FreshBooks, 2023: timpul administrativ al patronului',
    P15: 'Comisia Europeană, 2026: e-Factura în România',
    P16: 'Atradius, 2025: plăți și restanțe în România',
    P17: 'Atradius, 2026: plăți și restanțe în România',
    P18: 'Garza și alții, 2023: erori la introducerea manuală',
    P19: 'Barchard și Pace, 2011: erori la introducerea manuală',
    P20: 'DeHoratius și Raman, Management Science, 2008: acuratețea stocurilor',
    P21: 'Sprout Social, 2024: raportare și analiză',
    P22: 'Sprout Social, 2024: postări pe rețele sociale',
    P23: 'Orbit Media, 2026: timpul unui articol',
    P24: 'Upwork și blogurile firmelor de montaj: montaj video',
    P25: 'Microsoft WorkLab, 2023: coordonare și ședințe',
    P26: 'Asana, 2020: Anatomy of Work',
    P27: 'Perlow, Hadley și Eun, Harvard Business Review, 2017: ședințe',
    P29: 'FMI Corporation cu PlanGrid, 2018: timp pierdut căutând informații',
    P30: 'Salesforce, State of Sales, 2022: introducerea datelor în CRM',
    P31: 'SHRM, 2026: recrutare',
    P32: 'Fișe ale unor furnizori de salarii: pontaj',
    G01: 'Ipoteză de lucru fără sursă publică bună (preluarea cererilor)',
    G02: 'Ipoteză de lucru (revenirea la oferte)',
    G03: 'Ipoteză de lucru (timpul unei facturi)',
    G04: 'Ipoteză de lucru (materiale, cercetare, produs nou)'
  };

  var INCREDERE_NUME = { A: 'studiu independent sau statistică oficială', B: 'sondaj cu metodologie descrisă',
    C: 'furnizor, blog sau presă', ipoteza: 'judecată de lucru, fără sursă publicată' };
  var NIVEL_INCREDERE = {
    cifrele_tale: { et: 'cifrele tale', expl: 'Cea mai mare parte a rezultatului vine din volumele, duratele și costurile pe care le-ai dat tu.' },
    mixt: { et: 'mixt', expl: 'O parte din rezultat vine din răspunsurile tale, o parte din repere de lucru marcate ca atare.' },
    orientativ: { et: 'orientativ', expl: 'Rezultatul se sprijină mai ales pe repere de lucru. E bun ca punct de plecare pentru o discuție, nu ca bază pentru o decizie.' }
  };

  var CINE = { eu: 'tu', echipa: 'echipa', impartit: 'împărțit între tine și echipă' };
  var MOD = { manual: 'se face de mână', partial: 'se face în parte pe programe', auto: 'merge deja în mare parte pe programe' };
  var STARE_DEP = { tu: 'La tine', echipa: 'La echipă', impartit: 'Împărțit', nimeni: 'La nimeni', neanalizat: 'Neanalizat' };

  /* ------------------------------------------------------------------ acces la continut */
  function proc(id, sector) {
    var p = null;
    try { p = K.proces_in_sector(id, sector); } catch (e) { p = null; }
    return p || (K.procese && K.procese[id]) || { nume: id, ajutor: '', azi: '', dupa: '', face_ai: [], ramane_om: [], nume_automatizare: id };
  }
  function listaOpt(qid) { return g(K, 'intrebari.' + qid + '.optiuni', []) || []; }
  var sectorCurent = null; // domeniul raportului, pentru etichetele pe domeniu
  function eticheta(qid, v) {
    var dom = g(K, 'variante.' + (qid === 'opriri' ? 'nume' : 'etichete') + '.' + qid + '.' + sectorCurent + '.' + v, '');
    if (dom) { return dom; }
    var o = listaOpt(qid);
    for (var i = 0; i < o.length; i++) { if (o[i].v === v) { return o[i].nume || o[i].eticheta; } }
    return '';
  }
  function numeSector(id) {
    var n = g(K, 'sectoare.' + id + '.nume', '');
    return n ? String(n).replace(/\s*\(.*\)\s*$/, '') : '';
  }
  function marimeTxt(m) {
    var e = eticheta('marime', m);
    return e || '';
  }
  function numeDep(id) { return g(K, 'departamente.' + id + '.nume', id); }

  /* ------------------------------------------------------------------ model */
  function seturi(rez) {
    var T = rez.totaluri || {};
    var pr = T.primele && T.primele.procese ? T.primele : null;
    var vp = rez.valoare && rez.valoare.primele ? rez.valoare.primele : null;
    var primele = null;
    if (pr && pr.procese.length) {
      primele = {
        id: 'primele', procese: pr.procese,
        elib: pr.eliberat,
        val: vp ? vp.eliberat : null,
        constr: pr.ore_constructie, spec_ore: pr.ore_specialist, spec_cost: pr.cost_specialist,
        instr: pr.instrumente, intr: pr.intretinere, rec_ore: pr.recuperare_ore || {},
        luni: rez.recuperare && rez.recuperare.incepe ? rez.recuperare.incepe : null
      };
    }
    var rec = (rez.procese || []).filter(function (p) { return p.recomandat; });
    var impl = rez.implementare || {};
    var it = impl.total || {};
    var intr = impl.intretinere || {};
    var intreg = null;
    if (rec.length) {
      var iol = n0(g(intr, 'ore_luna.mid', 0));
      intreg = {
        id: 'intreg', procese: rec.map(function (p) { return p.id; }),
        elib: T.eliberat,
        val: rez.valoare ? rez.valoare.eliberat : null,
        constr: it.ore_constructie || it.ore_diy || { lo: 0, mid: 0, hi: 0 }, spec_ore: it.ore || { lo: 0, mid: 0, hi: 0 }, spec_cost: it.cost || { lo: 0, mid: 0, hi: 0 },
        instr: { lista: g(rez, 'instrumente.lista', []), lunar: g(rez, 'instrumente.lunar', { lo: 0, hi: 0 }) },
        intr: { ore_luna: iol, ore_sapt: iol / 4.33, valoare_luna: n0(intr.valoare_luna) },
        rec_ore: g(rez, 'recuperare.toate.recuperare_ore', {}) || {},
        luni: rez.recuperare ? rez.recuperare.toate : null
      };
    }
    return { primele: primele, intreg: intreg };
  }

  function primaMiscare(rez, M) {
    if (rez.prima_miscare && rez.prima_miscare.tip) { return rez.prima_miscare; }
    var pasi = g(rez, 'plan.pasi', []);
    if (!pasi.length) { return null; }
    var s = pasi[0];
    var tip = s.tip === 'fundatie' ? 'fundatie' : (s.tip === 'reorganizare' ? 'reorganizare' : 'automatizare');
    var deb = (M.clase.incepe || []).map(function (p) { return p.id; });
    return { tip: tip, proces: s.proces || null, motiv: '', ore_estimate: { lo: s.ore.lo, hi: s.ore.hi }, deblocheaza: tip === 'automatizare' ? [] : deb, eliberat_dupa_sapt: null, derivat: true };
  }

  function model(r, rez, opt) {
    r = r || {};
    rez = rez || {};
    opt = opt || {};
    var M = { r: r, rez: rez, opt: opt };
    M.intrare = rez.intrare || {};
    M.sector = M.intrare.sector || r.sector || null;
    sectorCurent = M.sector;
    K.domenii_alese = [M.sector].concat(Array.isArray(r.domenii_extra) ? r.domenii_extra : []);
    M.solo = !!M.intrare.solo;
    M.procese = rez.procese || [];
    M.byId = {};
    M.procese.forEach(function (p) { M.byId[p.id] = p; });
    M.clase = {};
    ORDINE_CLASE.forEach(function (c) { M.clase[c] = []; });
    M.procese.forEach(function (p) { if (M.clase[p.clasa]) { M.clase[p.clasa].push(p); } });
    ORDINE_CLASE.forEach(function (c) {
      M.clase[c].sort(function (a, b) { return n0(g(b, 'prioritate.scor', 0)) - n0(g(a, 'prioritate.scor', 0)); });
    });
    M.seturi = seturi(rez);
    M.faraPrimele = !M.seturi.primele;
    M.H = M.seturi.primele || M.seturi.intreg;
    M.faraProcese = M.procese.length === 0;
    M.castigMic = !!rez.castig_mic;
    M.constructie = rez.constructie || {};
    M.specialist = M.constructie.constructor === 'specialist';
    M.ordin = !!(rez.ordin_de_marime || M.constructie.ordin_de_marime || rez.rotunjire === 'jos');
    M.mult = n0(M.constructie.multiplicator) || 1;
    ORD = M.ordin;
    M.cost = rez.cost_orar || {};
    M.pm = primaMiscare(rez, M);
    M.top3 = g(rez, 'blocaje.top3', []);
    return M;
  }

  function numeProces(M, id) {
    if (id === 'k_coordonare') { return g(K, 'procese.k_coordonare.nume', 'Coordonarea echipei'); }
    return proc(id, M.sector).nume || id;
  }
  // același nume pentru aceeași activitate pe ecran, în raport și în email; numele automatizării apare doar ca subtitlu în fișă
  function numeAut(M, id) { return numeProces(M, id); }
  function numeAutSub(M, id) { return proc(id, M.sector).nume_automatizare || ''; }

  var api = {};
  api._intern = {
    esc: esc, g: g, nr: nr, ore: ore, oreInt: oreInt, lei: lei, leiInt: leiInt, luni: luni, saptamani: saptamani,
    saptInt: saptInt, unit: unit, cap1: cap1, jos1: jos1, listaTxt: listaTxt, fara: fara, umple: umple, n0: n0, esteNr: esteNr,
    CLASE: CLASE, ORDINE_CLASE: ORDINE_CLASE, SCENARII: SCENARII, PRETURI: PRETURI, INSTR_NUME: INSTR_NUME, INSTR_ROL: INSTR_ROL, SURSE: SURSE,
    INCREDERE_NUME: INCREDERE_NUME, NIVEL_INCREDERE: NIVEL_INCREDERE, CINE: CINE, MOD: MOD, STARE_DEP: STARE_DEP,
    proc: proc, eticheta: eticheta, listaOpt: listaOpt, numeSector: numeSector, marimeTxt: marimeTxt, numeDep: numeDep,
    model: model, numeProces: numeProces, numeAut: numeAut, nrOre: nrOre, rotLei: rotLei,
    saptamaniPas: saptamaniPas, miscareText: miscareText, miscareDetalii: miscareDetalii, propozitiiRezumat: propozitiiRezumat, continutPas: continutPas,
    planAlternativ: planAlternativ, alternativaCastigMic: alternativaCastigMic
  };

  /* ------------------------------------------------------------------ blocuri HTML */
  // numărul secțiunii vine din ordinea din SECTIUNI, ca să nu se desincronizeze de cuprins
  function nrSec(id) {
    for (var i = 0; i < SECTIUNI.length; i++) { if (SECTIUNI[i][0] === id) { return String(i + 1); } }
    return '';
  }
  // bloc care se poate strânge; la tipărire se deschid toate
  function det(titlu, corp, deschis, cls) {
    if (!corp) { return ''; }
    return '<details class="rg-det' + (cls ? ' ' + cls : '') + '"' + (deschis ? ' open' : '') + '><summary>' + esc(titlu) + '</summary><div class="rg-det-c">' + corp + '</div></details>';
  }
  // valoarea orei spusă lângă orice sumă în lei care vine din ore
  function refOra(M) {
    var co = M.cost || {};
    if (M.solo || !esteNr(co.om) || n0(co.om) === n0(co.eu)) { return 'cu ' + lei(n0(co.eu)) + ' pe oră ca reper, nu salariul tău'; }
    return 'cu ' + lei(n0(co.eu)) + ' pe oră pentru tine și ' + lei(n0(co.om)) + ' pe oră pentru echipă, ca repere, nu salarii';
  }
  function sec(id, nr_, titlu, intro, corp, cls) {
    return '<section class="rg-sec' + (cls ? ' ' + cls : '') + '" id="' + id + '" aria-labelledby="' + id + '-t">' +
      '<header class="rg-sec-h"><span class="rg-num" aria-hidden="true">' + esc(nrSec(id) || nr_) + '</span><h2 id="' + id + '-t">' + esc(titlu) + '</h2></header>' +
      (intro ? '<p class="rg-intro">' + intro + '</p>' : '') + corp + '</section>';
  }
  function tabel(cap, heads, rows, cls) {
    var h = '<div class="rg-tabel-w"><table class="rg-tabel' + (cls ? ' ' + cls : '') + '"><caption>' + esc(cap) + '</caption><thead><tr>';
    heads.forEach(function (x) { h += '<th scope="col"' + (x.num ? ' class="num"' : '') + '>' + esc(x.t || x) + '</th>'; });
    h += '</tr></thead><tbody>';
    rows.forEach(function (row) {
      h += '<tr' + (row.cls ? ' class="' + row.cls + '"' : '') + '>';
      row.c.forEach(function (c, i) {
        var num = heads[i] && heads[i].num;
        var cell = typeof c === 'object' && c !== null ? c : { h: esc(c) };
        h += (i === 0 && !row.fara_th ? '<th scope="row">' : '<td' + (num ? ' class="num"' : '') + '>') + cell.h + (i === 0 && !row.fara_th ? '</th>' : '</td>');
      });
      h += '</tr>';
    });
    return h + '</tbody></table></div>';
  }
  function H(x) { return { h: x }; }
  function ul(arr, cls) {
    arr = (arr || []).filter(function (x) { return x; });
    if (!arr.length) { return ''; }
    return '<ul' + (cls ? ' class="' + cls + '"' : '') + '>' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
  }
  function chipClasa(c) {
    var k = CLASE[c];
    if (!k) { return ''; }
    return '<span class="rg-chip rg-c-' + esc(c) + '"><svg class="rg-shape" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">' + forma(k.forma, 6, 6, 5, k.culoare) + '</svg>' + esc(k.et) + '</span>';
  }
  function forma(tip, cx, cy, r, culoare, cls) {
    var c = ' class="rg-pt' + (cls ? ' ' + cls : '') + '"';
    var ct = culoare === '#FF6B4A' ? ' stroke="#0E2F2E" stroke-width="1.2"' : '';
    if (tip === 'cerc') { return '<circle' + c + ' cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + culoare + '"' + ct + '/>'; }
    if (tip === 'patrat') { return '<rect' + c + ' x="' + (cx - r) + '" y="' + (cy - r) + '" width="' + 2 * r + '" height="' + 2 * r + '" fill="' + culoare + '"/>'; }
    if (tip === 'romb') { return '<polygon' + c + ' points="' + cx + ',' + (cy - r - 1) + ' ' + (cx + r + 1) + ',' + cy + ' ' + cx + ',' + (cy + r + 1) + ' ' + (cx - r - 1) + ',' + cy + '" fill="' + culoare + '"/>'; }
    if (tip === 'triunghi') { return '<polygon' + c + ' points="' + cx + ',' + (cy - r - 1) + ' ' + (cx + r + 1) + ',' + (cy + r) + ' ' + (cx - r - 1) + ',' + (cy + r) + '" fill="' + culoare + '"/>'; }
    return '<circle' + c + ' cx="' + cx + '" cy="' + cy + '" r="' + (r - 1) + '" fill="#fff" stroke="' + culoare + '" stroke-width="2"/>';
  }

  /* ------------------------------------------------------------------ valori pentru textele din continut */
  function valoriLocuri(M) {
    var r = M.r, rez = M.rez, v = {};
    function etichete(qid, arr) {
      return (arr || []).filter(function (x) { return x !== 'nimic'; }).map(function (x) { return jos1(eticheta(qid, x)); }).filter(Boolean);
    }
    var opriri = etichete('opriri', r.opriri);
    if (opriri.length) { v.lista_opriri = listaTxt(opriri); v.nr_opriri = opriri.length; }
    var inc = etichete('incidente', r.incidente);
    if (inc.length) { v.lista_incidente = listaTxt(inc); }
    var idei = etichete('idei', r.idei);
    if (idei.length) { v.lista_idei = listaTxt(idei); }
    var frane = etichete('frane', r.frane);
    if (frane.length) { v.lista_frane = listaTxt(frane); }
    var ext = etichete('extern', r.extern);
    if (ext.length) { v.lista_extern = listaTxt(ext); }
    var es = rez.economii_efective;
    if (es && es.suma_luna) { v.suma_extern = nr(rotLei(es.suma_luna.mid), 0); }
    if (r.info_loc) { v.loc_informatii = jos1(eticheta('info_loc', r.info_loc)); }
    if (r.directie) {
      var dc = { saptamana: 'în ultima săptămână', luna: 'în ultima lună', luni: 'acum câteva luni sau mai demult', nu_tin_minte: 'de nu mai ții minte' };
      v.directie_cand = dc[r.directie];
    }
    if (r.coord && esteNr(r.coord.ore)) { v.ore_coordonare = nr(r.coord.ore, 0); }
    var cp = rez.cereri_pierdute || {};
    if (esteNr(r.pierdute10)) { v.pierdute = nr(r.pierdute10, 0); }
    if (esteNr(r.val_client)) { v.valoare_client = nr(r.val_client, 0); }
    if (cp.aplicabil && esteNr(r.val_client) && cp.pierdute_luna) { v.suma_estimata = nr(rotLei(cp.pierdute_luna.mid * r.val_client), 0); }
    if (r.raspuns_cereri) { v.raspuns_cereri = jos1(eticheta('raspuns_cereri', r.raspuns_cereri)); }
    var top = M.procese.filter(function (p) { return p.id !== 'k_coordonare'; }).sort(function (a, b) { return b.ore_sapt.mid - a.ore_sapt.mid; })[0];
    if (top) {
      v.proces_top = jos1(numeProces(M, top.id));
      v.ore_luna = nr(top.ore_sapt.mid * 4.33, 0);
      v.cine = CINE[top.cine] || '';
    }
    v.nr_procese = M.procese.length;
    var f = M.byId.a_incasari || M.byId.a_facturi_emise;
    // dintr-un interval nu scoatem o cifră exactă: fără volum exact, textul cu cifre cade pe varianta fără cifre
    if (f && f.volum.exact) {
      v.nr_facturi = nr(f.volum.perioada === 'luna' ? f.volum.mid : f.volum.mid * 4.33, 0);
      if (f.minute.de_la_om) { v.minute = nr(f.minute.valoare, 0); }
    }
    return v;
  }
  function completeaza(sablon, vals) {
    if (!sablon) { return null; }
    var lipsa = false;
    var t = String(sablon).replace(/\{([a-z0-9_]+)\}/gi, function (m, k) {
      if (vals[k] == null || vals[k] === '') { lipsa = true; return ''; }
      return String(vals[k]);
    });
    return lipsa ? null : t;
  }
  function dovadaBlocaj(M, b, vals) {
    var B = g(K, 'blocaje.' + b.id, null);
    if (!B) { return ''; }
    var d = B.dovada || {};
    return completeaza(d.cu_cifre, vals) || completeaza(d.din_raspuns, vals) || '';
  }


  /* ------------------------------------------------------------------ blocaje: dovada din raspunsuri, titlu si text pe cifrele firmei */
  function dovadaB(M, b) {
    var d = b.dovada || {}, r = M.r;
    function L(q, v) { return jos1(eticheta(q, v)); }
    function lista(q, arr) { return (arr || []).map(function (x) { return L(q, x); }).filter(Boolean); }
    var parts = [], t = '';
    switch (b.id) {
      case 'munca_repetata':
        if (d.proces) {
          var pD = M.byId[d.proces];
          var durataOm = pD && pD.minute && pD.minute.de_la_om;
          return 'Ai trecut «' + cap1(numeProces(M, d.proces)) + '» ca activitate repetitivă și ' + (durataOm ? 'în estimarea ta' : 'cu un reper de lucru de ' + minute(pD && pD.minute ? pD.minute.valoare : 0) + ' pe repetare') + ' ocupă circa ' + ore(n0(d.ore_sapt)) + ' pe săptămână, mai mult decât oricare altă activitate din listă.';
        }
        break;
      case 'dependenta_de_tine':
        if (esteNr(d.ore_eu_pct)) { parts.push('circa ' + nr(d.ore_eu_pct, 0) + '% din orele activităților descrise stau pe tine' + (esteNr(d.ore_eu_sapt) ? ' (circa ' + ore(d.ore_eu_sapt) + ' pe săptămână)' : '')); }
        if ((d.opriri || []).indexOf('decizii') >= 0) { parts.push('deciziile care nu pot aștepta se opresc dacă lipsești'); }
        if (parts.length) { return 'Din ce ai trecut, ' + listaTxt(parts) + '.'; }
        break;
      case 'cereri_care_se_racesc':
        var op = (d.opriri || []).map(function (x) { return x === 'raspunsuri' ? 'răspunsurile către clienți' : (x === 'oferte' ? 'ofertele și devizele' : ''); }).filter(Boolean);
        if ((d.incidente || []).indexOf('cerere_uitata') >= 0) { parts.push('în ultimul an o cerere de la un client a rămas fără răspuns'); }
        if (d.raspuns_cereri === 'maine') { parts.push('răspunzi de obicei a doua zi sau mai târziu'); }
        else if (d.raspuns_cereri === 'zi') { parts.push('răspunzi de obicei în aceeași zi'); }
        else if (d.raspuns_cereri === 'nustiu') { parts.push('nu ai măsurat cât de repede răspunzi'); }
        if (esteNr(d.pierdute10)) { parts.push('din 10 cereri, ' + nr(d.pierdute10, 0) + ' rămân fără răspuns sau fără revenire'); }
        // doar bifa de la „ce se oprește”: dovada citează întrebarea și alegerea, ca să nu repete titlul cardului
        if (!parts.length && op.length) { return 'Ai bifat ' + listaTxt(op.map(function (x) { return '«' + cap1(x) + '»'; })) + ' la întrebarea despre ce se întâmplă în firmă dacă lipsești o săptămână, fără telefon.'; }
        if (op.length) { parts.push(listaTxt(op) + ' se opresc dacă lipsești'); }
        if (parts.length) { return 'Ai răspuns că ' + listaTxt(parts) + '.'; }
        break;
      case 'bani_blocati':
        if ((d.incidente || []).indexOf('factura_neincasata') >= 0) { parts.push('o factură a rămas neîncasată mult timp'); }
        if ((d.opriri || []).indexOf('facturi') >= 0) { parts.push('facturile și încasările se opresc dacă lipsești'); }
        (d.procese || []).forEach(function (id) { if (M.byId[id]) { parts.push('ai trecut «' + cap1(numeProces(M, id)) + '» printre activitățile repetitive'); } });
        if (parts.length) { return 'Ai răspuns că ' + listaTxt(parts) + '.'; }
        break;
      case 'informatie_imprastiata':
        if (d.info_loc) { parts.push('informațiile stau ' + L('info_loc', d.info_loc)); }
        else if (r.info_loc === 'program') { parts.push('informațiile stau într-un program care le ține la un loc'); }
        if ((d.incidente || []).indexOf('informatie_negasita') >= 0) { t = 'o informație n-a fost găsită când era nevoie de ea'; }
        if (d.proceduri === 'nu') { parts.push('procedurile nu sunt scrise: le știi tu sau oamenii din echipă'); }
        else if (d.proceduri === 'cateva') { parts.push('doar o parte din proceduri sunt scrise'); }
        if (t) { return 'Ai răspuns că ' + (parts.length ? parts.join(', ') + (d.info_loc ? ' și că ' : ', dar ') : '') + t + '.'; }
        if (parts.length) { return 'Ai răspuns că ' + listaTxt(parts) + '.'; }
        break;
      case 'greseli_care_scapa':
        parts = lista('incidente', (d.incidente || []));
        if ((d.opriri || []).indexOf('verificari') >= 0) { t = ' și că verificarea a ce iese din firmă se oprește dacă lipsești'; }
        if (parts.length) { return 'Ai răspuns că în ultimul an s-a întâmplat: ' + parts.join('; ') + (t ? '.' + t.replace(' și că', ' Ai mai spus că') + '.' : '.'); }
        break;
      case 'idei_amanate':
        parts = lista('idei', d.idei);
        if (parts.length) { var fr = lista('frane', d.frane); return 'Ai bifat idei amânate: ' + listaTxt(parts) + (fr.length ? '. Ce te oprește: ' + listaTxt(fr) : '') + '.'; }
        break;
      case 'competente_lipsa':
        parts = lista('frane', d.frane);
        if (parts.length) { return 'Ai răspuns că ceea ce te oprește este: ' + listaTxt(parts) + '.'; }
        break;
      case 'fara_directie':
        if (d.directie === 'nu_tin_minte') { parts.push('nu ții minte când ai stat ultima dată să te gândești la direcția firmei'); }
        else if (d.directie === 'luni') { parts.push('ultima dată când ai stat să te gândești la direcția firmei a fost acum câteva luni sau mai demult'); }
        if (d.scop === 'nu_stiu') { parts.push('la întrebarea despre ce vrei de la firmă ai ales „Nu știu”'); }
        if (parts.length) { return 'Ai răspuns că ' + listaTxt(parts) + '.'; }
        break;
      case 'coordonare_prin_tine':
        if (esteNr(d.coord_ore_sapt)) {
          var o2 = (d.opriri || []).map(function (x) { return x === 'decizii' ? 'deciziile care nu pot aștepta' : (x === 'verificari' ? 'verificarea a ce iese din firmă' : ''); }).filter(Boolean);
          return 'Ai trecut circa ' + ore(d.coord_ore_sapt) + ' pe săptămână pentru coordonarea echipei' + (o2.length ? ' și ai spus că ' + listaTxt(o2) + ' se opresc dacă lipsești' : '') + '.';
        }
        break;
      case 'cheltuiala_externa':
        parts = lista('extern', d.extern);
        return 'Ai bifat ce dai altora' + (parts.length ? ': ' + listaTxt(parts) : ' din muncă') + (esteNr(d.suma_luna) && d.suma_luna > 0 ? ', circa ' + lei(rotLei(d.suma_luna)) + ' pe lună' : '') + '.';
      default: break;
    }
    return '';
  }
  function titluB(M, b, B) {
    var d = b.dovada || {};
    if (b.id === 'informatie_imprastiata' && !d.info_loc) { return 'Informația nu se găsește când ai nevoie de ea'; }
    if (b.id === 'cereri_care_se_racesc' && !(d.incidente || d.raspuns_cereri || esteNr(d.pierdute10))) { return 'Răspunsurile către clienți se opresc dacă lipsești'; }
    return B.titlu;
  }
  function poatiB(M, b, B) {
    var d = b.dovada || {};
    if (b.id === 'informatie_imprastiata' && !d.info_loc && M.r.info_loc === 'program') {
      return 'Notează ce informație n-a fost găsită și de ce (nu era în program, nu era actuală sau nu știai unde s-o cauți), apoi completează acolo ce lipsea. Un departament poate căuta apoi în program în locul tău.';
    }
    return B.ce_poti_face || '';
  }
  function inseamnaB(M, b, B) {
    var d0 = b.dovada || {};
    if (b.id === 'cereri_care_se_racesc' && !(d0.incidente || d0.raspuns_cereri || esteNr(d0.pierdute10))) {
      return 'Cât timp răspunsul către client depinde de tine, fiecare zi în care lipsești întârzie răspunsul.';
    }
    var t = String(B.ce_inseamna || B.explicatie || '');
    var fr = t.split(/(?<=[.!?])\s+/).filter(function (x) { return !/^(Nu avem cifre|La unele firme|Cifra ta din raport)/.test(x); });
    var extra = '';
    if (b.id === 'munca_repetata') {
      var c = oreConsumate(M);
      if (c.mid > 0) { extra = ' Activitățile descrise ocupă împreună circa ' + ore(c.mid) + ' pe săptămână, adică circa ' + ore(c.mid * 4.33) + ' pe lună.'; }
    } else if (b.id === 'cereri_care_se_racesc') {
      var cp = M.rez.cereri_pierdute || {};
      if (cp.aplicabil && cp.pierdute_luna && esteNr(cp.pierdute_luna.mid) && cp.pierdute_luna.mid > 0) { extra = ' La câte cereri primești, asta înseamnă circa ' + nr(Math.round(cp.pierdute_luna.mid), 0) + ' cereri pe lună.'; }
    }
    return fr.join(' ') + extra;
  }

  /* ------------------------------------------------------------------ prima miscare */
  var MOTIVE = {
    incepe_recuperare_sub_39_sapt: 'orele de construcție se întorc repede',
    proceduri_lipsa_informatie_neorganizata: 'pașii nu sunt scriși, iar informațiile nu stau într-un loc',
    incident_fara_proceduri: 's-au întâmplat greșeli în acest proces și nu are pași scriși',
    pregatire_scazuta: 'informațiile și procedurile firmei nu sunt încă destul de ordonate pentru o automatizare solidă',
    dependenta_de_fundatie: 'automatizările bune depind de o fundație de informații și pași scriși',
    pentru_siguranta: 'e singurul proces cu un incident documentat, iar o verificare în plus îl protejează',
    fara_recuperare_sub_39_sapt: 'nicio automatizare nu își întoarce repede orele de construcție, deci pregătirea e pasul sigur',
    informatie_imprastiata: 'informația nu se găsește când ai nevoie de ea, deci întâi o completezi și o ordonezi',
    dependenta_de_tine: 'firma se oprește când lipsești, iar automatizarea cea mai bună ți-ar elibera prea puțin din ce duci tu',
    coordonare_prin_tine: 'coordonarea trece prin tine, iar automatizarea cea mai bună ți-ar elibera prea puțin din ce duci tu'
  };
  var FUNDATII = { general: 'informațiile și procedurile firmei', baza_raspunsuri: 'răspunsurile frecvente către clienți', surse_date: 'sursele de date pentru rapoarte' };
  function recFirma(M, id) {
    var p = id && M.byId[id];
    var ri = p && g(p, 'recuperare_ore.intermediar', null);
    return ri && esteNr(ri.mid) && ri.mid > 0 ? saptamani(ri.mid) : '';
  }
  function miscareText(M, pm) {
    if (!pm) { return ''; }
    var n = pm.proces ? numeProces(M, pm.proces) : '';
    switch (pm.tip) {
      case 'automatizare': return 'să pornești automatizarea pentru «' + (pm.proces ? cap1(numeProces(M, pm.proces)) : 'activitatea aleasă') + '»';
      case 'reorganizare': return 'să scrii pașii pentru «' + n + '» înainte să o automatizezi';
      case 'fundatie':
        if (pm.motiv === 'informatie_imprastiata') { return 'să completezi și să ordonezi informațiile firmei într-un singur loc, ca să le găsești când ai nevoie de ele'; }
        return 'să strângi ' + (FUNDATII[pm.fundatie] || FUNDATII.general) + ' într-un singur loc, ca automatizările să aibă de unde citi';
      case 'delegare': return 'să predai o activitate pe care acum o faci doar tu' + (n ? ', începând cu «' + n + '»' : '');
      case 'directie': return 'să-ți rezervi o jumătate de zi pentru direcția firmei';
      default: return '';
    }
  }
  function miscareDetalii(M, pm) {
    if (!pm) { return ''; }
    var b = [];
    var disp = n0(g(M.rez, 'plan.ore_sapt', 0));
    if (pm.ore_estimate && esteNr(pm.ore_estimate.hi) && pm.ore_estimate.hi > 0) {
      b.push('Estimăm ' + oreInt(pm.ore_estimate.lo, pm.ore_estimate.hi) + ' de lucru' + (M.specialist ? ' ale unui specialist sau ale unui om desemnat' : '') + (disp ? ', adică ' + saptInt(pm.ore_estimate.lo / disp, pm.ore_estimate.hi / disp) + ' la ' + ore(disp) + ' pe săptămână' : '') + '.');
    }
    var deb = (pm.deblocheaza || []).map(function (id) { return M.byId[id] ? '«' + numeAut(M, id) + '»' : ''; }).filter(Boolean);
    if (deb.length) { b.push('Pregătește terenul pentru: ' + listaTxt(deb) + '.'); }
    var ed = pm.eliberat_dupa_sapt;
    if (ed && esteNr(ed.sapt) && ed.sapt > 0) {
      b.push('Primele ore eliberate apar după circa ' + saptamani(ed.sapt) + (esteNr(ed.ore_sapt) && ed.ore_sapt > 0 ? ', în jur de ' + ore(ed.ore_sapt) + ' pe săptămână, după verificarea umană și întreținere' : '') + '.');
    }
    var mt = MOTIVE[pm.motiv];
    if (pm.tip === 'delegare' && pm.urmeaza && pm.urmeaza.proces && M.byId[pm.urmeaza.proces]) {
      var eu = n0(pm.urmeaza.eliberat_proprietar_sapt);
      b.push('Imediat după, sau în paralel în aceeași etapă, pornești «' + numeAut(M, pm.urmeaza.proces) + '». Singură, ea ți-ar elibera doar circa ' + ore(eu) + ' pe săptămână din timpul tău, iar tu duci peste jumătate din orele firmei, de aceea delegarea vine prima.');
    }
    if (pm.motiv === 'incepe_recuperare_sub_39_sapt') { var rf = recFirma(M, pm.proces); if (rf) { mt = 'orele de construcție se întorc în circa ' + rf; } }
    // delegare fara nicio automatizare alaturi: patronul duce peste jumatate din ore, deci primul castig vine din delegare
    if (pm.tip === 'delegare' && !pm.urmeaza && (pm.motiv === 'dependenta_de_tine' || pm.motiv === 'coordonare_prin_tine')) {
      mt = (pm.motiv === 'dependenta_de_tine' ? 'firma se oprește când lipsești' : 'coordonarea trece prin tine') + ', iar tu duci peste jumătate din orele firmei: primul câștig vine din delegare și din pași scriși';
    }
    if (mt) { b.push('De ce: ' + mt + '.'); }
    return b.join(' ');
  }

  /* ------------------------------------------------------------------ 1. rezumat */
  function oreConsumate(M) {
    var c = g(M.rez, 'totaluri.consumat.ore_sapt', { mid: 0, eu: 0, echipa: 0 });
    return c;
  }
  // scopul ales e o dorință, nu o constatare din cifre
  var SCOP_DORINTA = {
    clienti: 'Ți-ai dori ca o zi liberă să meargă pe căutarea de clienți noi. Raportul ține cont de dorința asta și pune în față vânzările și răspunsul către clienți.',
    serviciu: 'Ți-ai dori ca o zi liberă să meargă pe serviciu sau pe produs. Raportul caută ce ar putea prelua un departament, ca să-ți rămână timp pentru asta.',
    acasa: 'Ți-ai dori să-ți petreci o zi liberă acasă. Raportul caută activitatea pe care o poți preda fără să rămâi tu singurul care o știe.',
    calitate: 'Ți-ai dori ca o zi liberă să meargă pe verificarea mai atentă a ce iese din firmă. Raportul ține cont de asta și pune în față verificarea și regulile scrise.',
    echipa: 'Ți-ai dori ca o zi liberă să meargă pe lucrul cu echipa. Raportul pune în față coordonarea și procedurile.'
  };
  function masoaraIntai(M) {
    return M.procese.filter(function (p) { return p.recomandat && p.motiv_clasa === 'masoara_intai'; });
  }
  function propozitiiRezumat(M) {
    var r = M.r, rez = M.rez, out = [];
    var sec_ = numeSector(M.sector) || 'domeniul tău';
    var mar = M.solo ? 'în care lucrezi singur' : (marimeTxt(r.marime || M.intrare.marime) ? 'cu ' + jos1(marimeTxt(r.marime || M.intrare.marime)) : '');
    var c = oreConsumate(M);
    if (M.faraProcese) {
      out.push('Pentru o firmă din ' + jos1(sec_) + (mar ? ', ' + mar : '') + ', nu ai trecut nicio activitate repetitivă. Raportul nu are deci ore de calculat și pornește din celelalte răspunsuri: ce s-ar opri dacă lipsești, ce s-a întâmplat în ultimul an și ce idei așteaptă.');
    } else {
      var s1 = 'Pentru o firmă din ' + jos1(sec_) + (mar ? ', ' + mar : '') + ', ai descris ' + unit(M.procese.length, 'activitate', 'activități', 'de activități') + ' care ocupă, după răspunsurile tale, circa ' + ore(c.mid) + ' pe săptămână';
      if (!M.solo && c.eu > 0.4) { s1 += ', din care circa ' + ore(c.eu) + ' stau pe tine'; }
      out.push(s1 + '.');
    }
    var b = M.top3[0];
    if (b) {
      var Bt = g(K, 'blocaje.' + b.id, null);
      out.push('Cel mai clar semnal din răspunsuri: «' + (Bt ? titluB(M, b, Bt) : '') + '».');
    }
    var scop = SCOP_DORINTA[r.scop] || g(K, 'conectori.rezumat_executiv.scop.' + r.scop, '');
    if (scop) { out.push(scop); }
    if (rez.verificare_cifre) {
      out.push('Orele declarate depășesc cu mult ce încape în capacitatea unei firme ca a ta, așa că nu construim un plan de automatizare pe ele. Primul pas e să verifici volumele și duratele, apoi să refaci diagnosticul.');
    } else if (!M.faraProcese) {
      if (rez.date_insuficiente) {
        out.push('Încă nu putem spune dacă automatizarea e sau nu urgentă la tine: ' + (rez.date_insuficiente_motiv === 'jumatate_din_munci_fara_volum' ? 'pentru jumătate sau mai multe dintre activități nu avem volumul' : 'coordonarea echipei și activitățile fără volum ocupă împreună mai mult de jumătate din ore') + '. Măsoară două săptămâni ce lipsește și refă diagnosticul.');
      }
      if (rez.castig_modest && !M.castigMic) { out.push('Câștigul estimat e modest: circa ' + ore(g(rez, 'totaluri.eliberat.intermediar.ore_sapt.total', 0)) + ' pe săptămână eliberate în estimarea intermediară, după ce scazi verificarea și întreținerea. Îl spunem direct, ca să nu aștepți de la automatizare mai mult decât poate da. Merită doar ce se recuperează repede.'); }
      if (M.castigMic) {
        var tI = g(rez, 'totaluri.eliberat.intermediar.ore_sapt.total', 0);
        if (c.mid * 4.33 < n0(g(K, 'conectori.castig_mic.ore_putine_luna_sub', 40))) {
          out.push('Cifrele sunt mici: activitățile descrise ocupă circa ' + ore(c.mid * 4.33) + ' pe lună, prea puțin ca să justifice acum un program nou. Primul câștig vine din ce poți face gratuit.');
        } else {
          out.push('Automatizarea ar elibera acum puțin: în estimarea intermediară ' + (tI < 0.05 ? 'aproape nimic' : 'circa ' + ore(tI) + ' pe săptămână') + ', după ce scazi verificarea și întreținerea, iar nicio automatizare nu își întoarce repede orele de construcție. Primul câștig vine din ce poți face gratuit. Automatizarea nu e urgența ta acum.');
        }
      } else if (M.seturi.primele) {
        var P = M.seturi.primele, nm = P.procese.map(function (id) { return '«' + cap1(numeProces(M, id)) + '»'; });
        out.push((P.procese.length === 1 ? 'Prima automatizare, ' + nm[0] + ',' : 'Primele ' + unit(P.procese.length, 'automatizare', 'automatizări', 'de automatizări') + ' (' + listaTxt(nm) + ')') +
          ' ar elibera, în estimarea prudentă, circa ' + ore(P.elib.prudent.ore_sapt.total) + ' pe săptămână, iar în cea intermediară circa ' + ore(P.elib.intermediar.ore_sapt.total) + ', după verificarea umană și întreținere. Asta e o capacitate nouă de timp, nu bani economisiți.');
      } else if (M.seturi.intreg) {
        var I = M.seturi.intreg;
        out.push('Din ce ai spus, nicio automatizare nu e gata de pornit chiar acum, pentru că mai întâi trebuie pusă în ordine o parte din muncă. După aceea, setul recomandat ar elibera circa ' + oreInt(I.elib.prudent.ore_sapt.total, I.elib.intermediar.ore_sapt.total) + ' pe săptămână, între estimarea prudentă și cea intermediară.');
      }
      var mi = masoaraIntai(M);
      if (mi.length && !M.castigMic) {
        out.push('Pentru ' + listaTxt(mi.map(function (p) { return '«' + cap1(numeProces(M, p.id)) + '»'; })) + ' măsoară două săptămâni înainte să construiești: în estimarea intermediară orele se întorc repede, dar în cea prudentă nu se întorc în doi ani.');
      }
    }
    if (M.pm && !M.castigMic) {
      out.push('Prima mișcare: ' + miscareText(M, M.pm) + '. ' + miscareDetalii(M, M.pm));
    } else if (M.castigMic && M.pm && M.pm.tip === 'delegare') {
      out.push('Prima mișcare: ' + miscareText(M, M.pm) + '. ' + miscareDetalii(M, M.pm));
    } else if (M.castigMic) {
      out.push('Un pas mai bun acum: ' + alternativaCastigMic(M) + '.');
    }
    if (M.ordin) {
      out.push('Firma ta are peste 50 de oameni, așa că cifrele din raport sunt ordine de mărime, rotunjite în jos. Înainte de orice decizie, măsoară două săptămâni cât ocupă de fapt aceste activități.');
    }
    if (M.specialist && !M.castigMic && !rez.verificare_cifre) {
      out.push('De la 21 de oameni, construcția nu mai e a ta: o face un specialist sau un om desemnat din firmă, la circa ' + ore(n0(g(rez, 'plan.ore_sapt', 15)) || 15) + ' pe săptămână, iar ție îți rămân deciziile și aprobările.');
    }
    return out.map(function (s) { return s.replace(/\s+/g, ' ').trim(); });
  }
  // un pas mai bun decât automatizarea, compus din ce a spus firma (același pas apare în plan și în email)
  function alternativaCastigMic(M) {
    var p = pasiFirma(M)[0];
    return p ? p.scurt : 'să scrii pașii pentru activitatea care depinde de tine';
  }

  var ESTIMARI = 'Estimări, nu promisiuni: cifrele vin din răspunsurile tale, cu reguli fixe, fără măsurători. Orice rezultat al unei automatizări trece prin verificarea unui om.';
  function sRezumat(M) {
    var props = propozitiiRezumat(M);
    var corp = '';
    corp += '<div class="rg-rezumat">' + props.map(function (p, i) {
      var cls = /^Prima mișcare:/.test(p) ? ' class="rg-prima"' : '';
      return '<p' + cls + '>' + esc(p) + '</p>';
    }).join('') + '<p class="rg-mic rg-estimari">' + esc(ESTIMARI) + '</p></div>';
    if (M.castigMic && !M.rez.date_insuficiente) {
      var cm = g(K, 'conectori.castig_mic.titlu', '');
      corp = '<div class="rg-nota rg-nota-cinstit"><strong>' + esc(cm || 'Din ce ai spus, automatizarea nu e urgența ta acum') + '</strong><p>Raportul rămâne complet, ca să vezi cifrele și să le judeci singur. Concluzia lui cinstită: un alt pas te ajută mai mult acum.</p></div>' + corp;
    }
    if (M.top3.length) {
      var vals = valoriLocuri(M);
      corp += '<h3 class="rg-h3">Ce iese din răspunsurile tale</h3><div class="rg-blocaje">';
      M.top3.forEach(function (b, i) {
        var B = g(K, 'blocaje.' + b.id, null);
        if (!B) { return; }
        var dov = dovadaB(M, b) || dovadaBlocaj(M, b, vals);
        corp += '<article class="rg-blocaj"><h4>' + esc(titluB(M, b, B)) + '</h4>' + (dov ? '<p class="rg-dovada">' + esc(dov) + '</p>' : '') +
          '<p>' + esc(inseamnaB(M, b, B)) + '</p><p class="rg-poti"><strong>Ce poți face:</strong> ' + esc(poatiB(M, b, B)) + '</p></article>';
      });
      corp += '</div>';
    } else {
      corp += '<p class="rg-nota">' + esc(g(K, 'conectori.rezumat_executiv.blocaj.niciun_blocaj', 'Din răspunsuri nu iese un blocaj mare.')) + '</p>';
    }
    return sec('rezumat', '1', 'Rezumat executiv', '', corp);
  }

  /* ------------------------------------------------------------------ coperta */
  function coperta(M) {
    var o = M.opt, c = oreConsumate(M);
    var P = M.H;
    var kp = [];
    kp.push({ e: 'Ore pe săptămână în activitățile descrise', v: M.faraProcese ? '-' : ore(c.mid), n: M.faraProcese ? 'nicio activitate trecută' : (M.solo ? 'toate la tine' : 'din care ' + ore(c.eu) + ' la tine') });
    if (M.rez.verificare_cifre) {
      kp.push({ e: 'Ore eliberabile', v: '-', n: 'întâi verifică cifrele declarate' });
    } else if (P && !M.castigMic) {
      kp.push({ e: M.faraPrimele ? 'Ore eliberabile, setul întreg' : 'Ore eliberabile, primele automatizări', v: oreInt(P.elib.prudent.ore_sapt.total, P.elib.intermediar.ore_sapt.total), n: 'pe săptămână, prudent și intermediar' });
    } else if (P) {
      kp.push({ e: 'Ore eliberabile', v: oreInt(P.elib.prudent.ore_sapt.total, P.elib.intermediar.ore_sapt.total), n: 'pe săptămână: puțin' });
    } else {
      kp.push({ e: 'Ore eliberabile', v: '-', n: 'fără automatizări de calculat' });
    }
    var pmt = M.rez.verificare_cifre ? 'Verifică întâi cifrele' : (M.castigMic && !(M.pm && M.pm.tip === 'delegare') ? 'Alt pas, nu automatizarea' : (M.pm ? cap1(miscareText(M, M.pm)).replace(/^Să /, '') : '-'));
    kp.push({ e: 'Prima mișcare', v: pmt, n: M.pm && M.pm.ore_estimate && M.pm.ore_estimate.hi ? oreInt(M.pm.ore_estimate.lo, M.pm.ore_estimate.hi) + ' de lucru' : '', mic: true });
    var nv = g(M.rez, 'incredere.nivel', '');
    kp.push({ e: 'Încrederea în cifre', v: NIVEL_INCREDERE[nv] ? cap1(NIVEL_INCREDERE[nv].et) : '-', n: esteNr(g(M.rez, 'incredere.scor', null)) ? 'scor ' + nr(M.rez.incredere.scor, 0) + ' din 80' : '' });
    var h = '<header class="rg-cover"><p class="rg-brand">Dirijor</p><h1>Raportul tău de diagnostic' + (o.nume ? ' <span class="rg-pentru">pentru ' + esc(o.nume) + '</span>' : '') + '</h1>' +
      '<p class="rg-sub">' + esc(cap1(numeSector(M.sector) || 'Firma ta')) + (M.solo ? ', un om' : (marimeTxt(M.r.marime || M.intrare.marime) ? ', ' + jos1(marimeTxt(M.r.marime || M.intrare.marime)) : '')) + (o.data ? ' · ' + esc(o.data) : '') + '</p>' +
      '<dl class="rg-kpi">';
    kp.forEach(function (k) {
      h += '<div class="rg-kpi-i' + (k.mic ? ' rg-kpi-mic' : '') + '"><dt>' + esc(k.e) + '</dt><dd>' + esc(k.v) + '</dd>' + (k.n ? '<dd class="rg-kpi-n">' + esc(k.n) + '</dd>' : '') + '</div>';
    });
    h += '</dl>' + (M.ordin ? '<p class="rg-nota-cop">Firma ta are peste 50 de oameni, deci cifrele sunt ordine de mărime: măsoară două săptămâni înainte de orice decizie.</p>' : '') + '</header>';
    return h;
  }

  /* ------------------------------------------------------------------ 2. tabloul economic */
  function textInstrumente(lista) {
    var h = '', data = '';
    (lista || []).forEach(function (it) {
      var nume = INSTR_NUME[it.cheie] || [];
      h += '<li><strong>' + esc(INSTR_ROL[it.cheie] || it.nume || it.cheie) + '</strong>: ' + (it.utilizare ? 'plată pe mesaj, de ' + leiInt(it.lunar.lo, it.lunar.hi) + ' pe lună la volumul tău' : leiInt(it.lunar.lo, it.lunar.hi) + ' pe lună') +
        (nume.length ? '<span class="rg-mic"> Exemple: ' + nume.map(function (n) {
          var p = PRETURI[n];
          if (p && p.data && (!data || p.data > data)) { data = p.data; }
          return esc(n) + (p ? ' (' + esc(p.pret) + (p.v ? '' : '; neverificat direct') + ')' : '');
        }).join('; ') + '.</span>' : '') + '</li>';
    });
    if (!h) { return ''; }
    return '<ul class="rg-instr">' + h + '</ul><p class="rg-mic rg-instr-n">Prețurile sunt cele publice de pe paginile furnizorilor' + (data ? ', verificate la ' + esc(data) : '') + ', fără TVA dacă nu scrie altfel. Se schimbă; verifică la furnizor înainte să cumperi.</p>';
  }

  function luniSpecialist(P, scen) {
    if (!P || !P.val || !P.val[scen]) { return null; }
    var net = P.val[scen].luna.total - n0(g(P, 'instr.lunar.hi', 0)); // valoarea e deja netă de întreținere și verificare
    var cost = n0(g(P, 'spec_cost.mid', 0));
    if (!(net > 0) || !(cost > 0)) { return null; }
    var l = Math.max(1, Math.ceil(cost / net));
    return l > 36 ? null : l;
  }
  function recuperareOre(rc) {
    if (!rc || !esteNr(rc.mid)) { return null; }
    return rc;
  }

  // activități bifate fără ore în totaluri, cu motivul fiecăreia
  function textNemasurate(M) {
    var nm = M.rez.nemasurate || [];
    if (!nm.length && !(M.rez.acoperire && M.rez.acoperire.alta_activitate)) { return ''; }
    var mot = M.rez.nemasurate_motive || {};
    var ac = M.rez.acoperire || {};
    var nume = function (i) { return '«' + cap1(numeProces(M, i)) + '»'; };
    var fv = nm.filter(function (i) { return mot[i] !== 'nealeasa'; });
    var fd = nm.filter(function (i) { return mot[i] === 'nealeasa'; });
    var t = '';
    if (fv.length) { t += 'La ' + listaTxt(fv.map(nume)) + ' ai răspuns „nu știu” la volum, așa că ' + (fv.length === 1 ? 'nu are' : 'nu au') + ' ore în cifre. '; }
    if (fd.length) { t += 'Ai bifat și ' + listaTxt(fd.map(nume)) + ', dar ' + (fd.length === 1 ? 'nu e printre cele pe care le-ai detaliat' : 'nu sunt printre cele pe care le-ai detaliat') + ' (ai ales altele, mai grele), așa că ' + (fd.length === 1 ? 'nu are' : 'nu au') + ' ore în cifre. '; }
    if (ac.alta_activitate) { t += 'Ai trecut și o altă activitate, fără cifre, care nu e în totaluri. '; }
    return t + 'Nu dispar din raport: sunt exact ce merită măsurat două săptămâni.';
  }
  function notaDateInsuficiente(M) {
    var rez = M.rez;
    if (!rez.date_insuficiente) { return ''; }
    var ac = rez.acoperire || {};
    var mot = rez.date_insuficiente_motiv;
    var t = mot === 'jumatate_din_munci_fara_volum' ? 'Pentru jumătate sau mai multe dintre activitățile trecute nu avem volumul, așa că' : 'Coordonarea echipei și activitățile fără volum ocupă împreună mai mult de jumătate din ore, așa că';
    return '<p class="rg-nota rg-nota-cinstit"><strong>Încă nu se poate judeca.</strong> ' + esc(t + ' nu putem spune dacă automatizarea e sau nu e urgentă. Măsoară două săptămâni activitățile fără volum și refă diagnosticul' + (n0(ac.pondere_necuantificata) > 0 ? ' (partea necuantificată: circa ' + nr(n0(ac.pondere_necuantificata) * 100, 0) + '% din ore)' : '') + '.') + '</p>';
  }

  function sEconomie(M) {
    var rez = M.rez, P = M.H;
    var intro = '';
    if (M.faraProcese) {
      return sec('economie', '2', 'Tabloul economic', intro, '<p class="rg-nota">Nu ai trecut nicio activitate repetitivă, deci nu avem ore de socotit și nu inventăm cifre. Dacă refaci diagnosticul cu două-trei activități concrete (oferte, facturi, răspunsuri), tabloul se completează singur.</p>' + (textNemasurate(M) ? '<p class="rg-mic">' + esc(textNemasurate(M)) + '</p>' : '') + sEconomiiEfective(M));
    }
    var c = oreConsumate(M);
    var vc = g(rez, 'valoare.consumat.luna', { total: 0, eu: 0, echipa: 0 });
    var h = '';

    h += '<h3 class="rg-h3">Ce ocupă azi activitățile descrise</h3>';
    var rows = M.procese.map(function (p) {
      return { c: [cap1(numeProces(M, p.id)) + (p.scalat ? ' (redus la plafon)' : ''), nrOre(p.ore_sapt.mid), nrOre(p.ore_eu_sapt.mid), nrOre(p.ore_echipa_sapt.mid), lei(p.consumat_valoare_luna)] };
    });
    rows.push({ cls: 'total', c: ['Total', nrOre(c.mid), nrOre(c.eu), nrOre(c.echipa), lei(vc.total)] });
    h += tabel('Ore pe săptămână și valoarea lor pe lună, pe fiecare activitate', ['Activitatea', { t: 'Ore pe săptămână', num: 1 }, { t: 'Din care tu', num: 1 }, { t: 'Din care echipa', num: 1 }, { t: 'Valoarea pe lună', num: 1 }], rows);
    var co = M.cost;
    h += '<p class="rg-mic">Valoarea pe lună e socotită ' + esc(refOra(M)) + (co.implicit ? ' (valori de lucru, pentru că nu ai dat costurile)' : ' (din costurile pe care le-ai dat)') + '. E un cost de oportunitate, nu bani plătiți sau economisiți. O lună înseamnă 4,33 săptămâni.' +
      (co.eu_la_cost_echipa ? ' Ai spus că n-ai angaja pe nimeni pentru munca ta, așa că orele tale sunt la costul orei echipei.' : '') + '</p>';
    if (g(rez, 'plafon.avertisment', false) && !rez.verificare_cifre) {
      h += '<p class="rg-nota">Orele declarate depășeau ce încape într-o săptămână de lucru a firmei tale, așa că cifrele au fost reduse proporțional. Merită să verifici volumele și duratele.</p>';
    }
    if (rez.verificare_cifre) {
      h += '<p class="rg-nota rg-nota-cinstit"><strong>Verifică întâi cifrele.</strong> Orele declarate sunt de ' + esc(nr(n0(g(rez, 'plafon.ore_declarate', 0)) / Math.max(n0(g(rez, 'plafon.capacitate', 1)), 1), 1)) + ' ori mai multe decât încape în capacitatea firmei, așa că nu construim un plan de automatizare pe ele. Corectează volumele sau duratele și refă diagnosticul.</p>';
    }
    h += notaDateInsuficiente(M);
    var nem = textNemasurate(M);
    if (nem) { h += '<p class="rg-nota">' + esc(nem) + '</p>'; }
    if (n0(rez.factor_realizare) > 0 && n0(rez.factor_realizare) < 1) {
      h += '<p class="rg-mic">Pentru o firmă de această mărime socotim din orele eliberate brute doar ' + esc(nr(n0(rez.factor_realizare) * 100, 0)) + '% (ipoteză de lucru): mai multe persoane, mai multe excepții, mai puțină uniformitate. Cifrele sunt rotunjite în jos.</p>';
    }

    if (rez.verificare_cifre) { return sec('economie', '2', 'Tabloul economic', intro, h + sEconomiiEfective(M)); }
    if (!P) {
      h += '<p class="rg-nota">Din ce ai trecut, nicio activitate nu iese cu ore eliberabile care să justifice o automatizare. Vezi fișele din secțiunea următoare.</p>';
      return sec('economie', '2', 'Tabloul economic', intro, h + sEconomiiEfective(M));
    }
    h += '<h3 class="rg-h3">' + (M.faraPrimele ? 'Ce ar elibera setul recomandat întreg' : 'Ce ar elibera primele automatizări') + '</h3>';
    if (M.faraPrimele) {
      h += '<p class="rg-nota">Nicio automatizare nu e încă gata de pornit: fiecare are nevoie de o fundație, de o reorganizare, de mai mult volum sau de două săptămâni de măsurare. De aceea cifrele de mai jos sunt pentru toată lista recomandată, ca să vezi ce câștig vine după pregătire.</p>';
    } else {
      h += '<p>Primele automatizări: ' + esc(listaTxt(P.procese.map(function (id) { return '«' + cap1(numeProces(M, id)) + '»'; }))) + '. Sunt cele pe care ți le recomandăm întâi, pe baza orelor eliberate, a efortului de construcție și a recuperării lui.</p>';
    }
    h += '<div class="rg-scen">';
    SCENARII.forEach(function (s) {
      var e = P.elib[s.id], v = P.val ? P.val[s.id] : null;
      h += '<article class="rg-scen-c rg-scen-' + s.id + '"><h4>' + esc(s.et) + '</h4><p class="rg-big">' + esc(ore(e.ore_sapt.total)) + '<span> pe săptămână</span></p>' +
        '<p class="rg-big2">' + esc(oreLuna(e.ore_luna.total)) + ' pe lună</p>' +
        (v ? '<p class="rg-val">Echivalent în valoarea timpului: <strong>' + esc(lei(v.luna.total)) + ' pe lună</strong>' + (M.ordin ? '' : ', circa ' + esc(lei(v.an.total)) + ' pe an') + (M.solo || v.luna.eu < 1 || v.luna.echipa < 1 ? '' : '. Din ea, ' + esc(lei(v.luna.eu)) + ' e timpul tău și ' + esc(lei(v.luna.echipa)) + ' al echipei') + '.</p>' : '') +
        '<p class="rg-mic">' + esc(s.expl) + '</p></article>';
    });
    h += '</div>';
    h += '<p class="rg-mic">Echivalentul în valoarea timpului e socotit ' + esc(refOra(M)) + ': orele nete eliberate înmulțite cu valoarea unei ore. Nu intră bani în firmă; devine bani doar dacă folosești orele pentru ceva care aduce bani sau pentru ceva ce ai tot amânat.</p>';
    if (!M.faraPrimele && M.seturi.intreg && M.seturi.intreg.procese.length > P.procese.length) {
      var I = M.seturi.intreg;
      h += det('Pentru context: tot setul recomandat', '<p>Dacă parcurgi tot setul recomandat (' + esc(unit(I.procese.length, 'automatizare', 'automatizări', 'de automatizări')) + '), estimarea ajunge la ' + esc(oreInt(I.elib.prudent.ore_sapt.total, I.elib.intermediar.ore_sapt.total)) + ' pe săptămână, între prudent și intermediar, dar cere mai multă muncă de construcție (' + esc(oreInt(I.constr.lo, I.constr.hi)) + ') și vine după primele.</p>');
    }
    h += sEconomiiEfective(M);
    return sec('economie', '2', 'Tabloul economic', intro, h);
  }

  function sCosturi(M) {
    var rez = M.rez, P = M.H;
    var intro = '';
    if (M.faraProcese || !P || rez.verificare_cifre) {
      return sec('costuri', '6', 'Costuri și recuperare', '', '<p class="rg-nota">' + (M.faraProcese ? 'Fără activități trecute nu avem ce construi, deci nici costuri de socotit.' : (rez.verificare_cifre ? 'Nu socotim costuri până nu sunt verificate cifrele declarate: orele de la care pornesc nu încap în capacitatea firmei.' : 'Din ce ai trecut, nicio automatizare nu are cifre de cost care să conteze acum: nu recomandăm să construiești nimic înainte de măsurare.')) + '</p>');
    }
    var h = '';
    var disp = n0(g(rez, 'plan.ore_sapt', 5)) || 5;
    h += '<h3 class="rg-h3">Cât costă să le construiești</h3><div class="rg-doua">';
    if (M.specialist) {
      h += '<article class="rg-cale"><h4>Un om desemnat sau un specialist, în ore</h4><p class="rg-big">' + esc(oreInt(P.constr.lo, P.constr.hi)) + '</p>' +
        '<p>La ' + esc(ore(disp)) + ' pe săptămână, asta înseamnă ' + esc(saptInt(P.constr.lo / disp, P.constr.hi / disp)) + '. De la 21 de oameni, construcția nu mai e a patronului: cere ' + (M.mult > 1 ? 'de ' + esc(nr(M.mult, 2).replace(/,00$/, '').replace(/(,\d)0$/, '$1')) + ' ori mai mult efort decât la o firmă mică, pentru mai multe persoane, date și conturi' : 'ore de specialist') + '. Ție îți rămân deciziile și aprobările.</p></article>';
    } else {
      h += '<article class="rg-cale"><h4>Construiești tu, în ore</h4><p class="rg-big">' + esc(oreInt(P.constr.lo, P.constr.hi)) + '</p>' +
        '<p>La ' + esc(ore(disp)) + ' pe săptămână, asta înseamnă ' + esc(saptInt(P.constr.lo / disp, P.constr.hi / disp)) + '. Plătești doar instrumentele. Costul real e timpul tău: circa ' + esc(lei(P.constr.mid * n0(M.cost.eu))) + ' de timp, ' + esc(refOra(M)) + '. Cine construiește singur are nevoie de 1,5-2 ori mai multe ore decât un specialist, pentru învățare și greșeli.</p></article>';
    }
    var tar = g(rez, 'implementare.tarif_specialist', { lo: 150, hi: 320 });
    h += '<article class="rg-cale"><h4>Specialist extern, în lei</h4><p class="rg-big">' + esc(leiInt(P.spec_cost.lo, P.spec_cost.hi)) + '</p>' +
      '<p>Un specialist ar lucra circa ' + esc(oreInt(P.spec_ore.lo, P.spec_ore.hi)) + ', la ' + esc(nr(tar.lo, 0) + '-' + nr(tar.hi, 0)) + ' de lei pe oră (estimare de piață). Ai nevoie și de timpul tău pentru reguli, date de test și verificări. Cifra e un ordin de mărime, nu o ofertă.</p></article>';
    h += '</div>';

    h += '<div class="rg-doua">';
    var instrLo = n0(g(P, 'instr.lunar.lo', 0)), instrHi = n0(g(P, 'instr.lunar.hi', 0));
    h += '<article class="rg-cale"><h4>Instrumente, lunar</h4><p class="rg-big2">' + (instrHi > 0 ? esc(leiInt(instrLo, instrHi)) + ' pe lună' : 'practic zero') + '</p>' +
      '<p class="rg-mic">' + (instrHi > 0 ? 'Circa ' + esc(leiInt(instrLo * 12, instrHi * 12)) + ' pe an. Capătul de jos presupune planurile gratuite acolo unde există; cel de sus, planurile plătite.' : 'Instrumentele din setul ales au planuri gratuite sau le ai deja.') + '</p></article>';
    h += '<article class="rg-cale"><h4>Întreținere</h4><p class="rg-big2">' + esc(ore(P.intr.ore_luna)) + ' pe lună</p>' +
      '<p class="rg-mic">Verificări și ajustări, mai puține când automatizarea merge singură și mai multe la volume mari. În lei, ' + esc(lei(P.intr.valoare_luna)) + ' pe lună, ' + esc(refOra(M)) + '. Fără ele, o automatizare se degradează încet.</p></article>';
    h += '</div>';
    var lst = textInstrumente(P.instr.lista);
    if (lst) { h += det('Exemple de instrumente pentru fiecare rol', lst); }

    var rc = '';
    rc += '<p>Recuperarea o măsurăm în ore: câte săptămâni de ore nete eliberate (după verificarea umană și întreținere, minus instrumentele convertite în ore) acoperă orele puse în construcție' + (M.specialist ? '.' : ', dacă o construiești tu.') + '</p>';
    var rp = recuperareOre(P.rec_ore.prudent), ri = recuperareOre(P.rec_ore.intermediar);
    rc += '<div class="rg-rec">';
    [['Prudent', rp], ['Intermediar', ri]].forEach(function (x) {
      rc += '<div class="rg-rec-i"><span>' + x[0] + '</span><strong>' + (x[1] ? esc(saptInt(x[1].lo, x[1].hi)) : 'peste 2 ani') + '</strong><em>' +
        (x[1] ? 'circa ' + esc(saptamani(x[1].mid)) + ' la mijloc' : 'doar din timp nu se recuperează în 2 ani') + '</em></div>';
    });
    rc += '</div>';
    if (!rp && !ri) {
      rc += '<p class="rg-nota">Din timpul eliberat, efortul de construcție nu se recuperează în doi ani nici în estimarea intermediară. Asta nu înseamnă că nu are rost; motivul ar trebui să fie altul, de exemplu erori evitate, cereri care nu se mai pierd sau liniște. Din ce ai declarat nu putem pune cifre pe asta.</p>';
    }
    h += '<h3 class="rg-h3">Când se întoarce efortul</h3>' + rc;
    var lp = luniSpecialist(P, 'prudent'), li = luniSpecialist(P, 'intermediar');
    var verd;
    if (lp !== null && lp <= 12) {
      verd = 'Poate merita. Chiar în estimarea prudentă, costul unui specialist se recuperează din timpul eliberat în circa ' + luni(lp) + (li !== null ? ' (în cea intermediară, circa ' + luni(li) + ')' : '') + '. Rămâne o condiție: să folosești orele eliberate, altfel recuperarea rămâne pe hârtie.';
    } else if (lp !== null) {
      verd = 'Doar cu rezerve. În estimarea prudentă, costul unui specialist se recuperează în circa ' + luni(lp) + (li !== null ? ' (în cea intermediară, ' + luni(li) + ')' : '') + ', ceea ce e mult pentru o cifră care e ea însăși o estimare. Dacă ai timp, construiește tu primele automatizări și cheamă un specialist doar pentru partea la care te blochezi.';
    } else if (li !== null) {
      verd = 'Nu în estimarea prudentă: costul unui specialist nu se recuperează în 36 de luni din timpul eliberat. În cea intermediară s-ar recupera în ' + luni(li) + '. Pentru acest volum nu îți recomandăm să plătești un specialist; construiește tu, în ore, sau așteaptă până crește volumul.';
    } else {
      verd = 'Nu pentru acest volum. Costul unui specialist nu se recuperează în 36 de luni din timpul eliberat, nici în estimarea prudentă, nici în cea intermediară. Nu îți recomandăm să plătești un specialist acum; construiește tu, în ore, sau reia diagnosticul când volumul crește.';
    }
    if (M.specialist) {
      verd = verd.replace('Dacă ai timp, construiește tu primele automatizări și cheamă un specialist doar pentru partea la care te blochezi.', 'Desemnează un om din firmă pentru primele automatizări și cheamă un specialist doar pentru partea la care se blochează.')
        .replace('construiește tu, în ore, sau', 'desemnează un om din firmă, în ore, sau');
    }
    h += '<h3 class="rg-h3">Merită un specialist extern?</h3><p class="rg-verdict">' + esc(verd) + '</p>';
    h += '<p class="rg-mic">Recuperarea în lei e doar informativă: echivalentul în valoarea timpului din scenariul respectiv (net de întreținere și verificare), minus instrumentele, comparat cu costul mijlociu al specialistului (' + esc(lei(P.spec_cost.mid)) + '). Nu sunt bani încasați; e un reper de comparație.</p>';
    return sec('costuri', '6', 'Costuri și recuperare', intro, h);
  }

  function sEconomiiEfective(M) {
    var rez = M.rez, r = M.r, e = rez.economii_efective;
    var h = '<h3 class="rg-h3">Cheltuieli externe, separat</h3>';
    var ext = (r.extern || []).filter(function (x) { return x !== 'nimic'; });
    if (e) {
      var cats = (e.categorii || []).map(function (x) { return jos1(eticheta('extern', x)); }).filter(Boolean);
      h += '<p>Ai spus că dai altora ' + esc(listaTxt(cats)) + ', în jur de ' + esc(lei(e.suma_luna.mid)) + ' pe lună. Sunt cheltuieli reale, așa că le tratăm separat de valoarea timpului și nu le adunăm cu ea. Nu avem o sursă pentru cât s-ar putea economisi, așa că nu punem nicio cifră de economie.</p>';
      h += '<p class="rg-mic">Ce să verifici: ce primești pentru suma asta, ce parte se repetă și s-ar putea face în casă sau cu un instrument, și dacă merită renegociat. Dacă ce plătești aduce rezultate bune, poate fi alegerea potrivită.</p>';
    } else if ((r.extern || []).indexOf('nimic') >= 0 && !ext.length) {
      h += '<p>Ai spus că nu dai altora muncă de creație sau de promovare, deci aici nu avem ce economisi. Nu avem date suficiente pentru o cifră și nu inventăm una.</p>';
    } else if (ext.length) {
      h += '<p>Ai spus ce dai altora (' + esc(listaTxt(ext.map(function (x) { return jos1(eticheta('extern', x)); }))) + '), dar nu și cât plătești lunar. Nu avem date suficiente pentru o cifră. Dacă o adaugi, apare aici, separat de valoarea timpului.</p>';
    } else {
      h += '<p>Nu avem date suficiente: nu am întrebat dacă plătești pe cineva din afară pentru design, video, texte sau promovare, deci nu punem nicio cifră de economie și nu o inventăm. Dacă răspunzi în «Fă cifrele mai precise», apare aici, separat de valoarea timpului.</p>';
    }
    return h;
  }

  /* ------------------------------------------------------------------ 3. harta de prioritizare */
  function ticks(max, n) {
    max = Math.max(max, 1e-6);
    var raw = max / n;
    var p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var f = raw / p;
    var step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
    var out = [];
    for (var v = 0; v <= max + step * 0.999; v += step) { out.push(Math.round(v * 1000) / 1000); if (out.length > 12) { break; } }
    return { step: step, vals: out, max: out[out.length - 1] };
  }
  function scurt(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; }

  function etLinii(t) {
    t = String(t);
    var max = 24;
    if (t.length <= max) { return [t]; }
    var cuv = t.split(' '), a = '', i = 0;
    while (i < cuv.length && (a + ' ' + cuv[i]).trim().length <= max) { a = (a + ' ' + cuv[i]).trim(); i++; }
    if (!a) { a = cuv[0]; i = 1; }
    var b = cuv.slice(i).join(' ');
    return b ? [a, b.length > max + 2 ? b.slice(0, max).replace(/\s+\S*$/, '') + '…' : b] : [a];
  }
  function harta(M) {
    var pts = M.procese.map(function (p) {
      return { id: p.id, clasa: p.clasa, x: n0(g(p, 'implementare.ore_constructie.mid', g(p, 'implementare.ore_diy.mid', 0))), y: n0(g(p, 'eliberat.intermediar.total', 0)), nume: numeProces(M, p.id), linii: etLinii(numeProces(M, p.id)), p: p };
    });
    if (!pts.length) { return null; }
    var W = 760, Hh = 440, ml = 58, mr = 20, mt = 18, mb = 56;
    var pw = W - ml - mr, ph = Hh - mt - mb;
    var mx = ticks(Math.max(1, Math.max.apply(null, pts.map(function (q) { return q.x; })) * 1.12), 5);
    var my = ticks(Math.max(0.5, Math.max.apply(null, pts.map(function (q) { return q.y; })) * 1.15), 5);
    function X(v) { return ml + (v / mx.max) * pw; }
    function Y(v) { return mt + ph - (v / my.max) * ph; }
    pts.forEach(function (q) { q.px = X(q.x); q.py = Y(q.y); });
    // puncte cu aceleași cifre (sau aproape): se așază alăturat, simetric, ca să se vadă fiecare marcator
    var DECALAJ = 17, grupeP = [];
    pts.forEach(function (q) {
      var gr = grupeP.filter(function (G) { return G.some(function (r) { return Math.hypot(r.px - q.px, r.py - q.py) < 15; }); })[0];
      if (gr) { gr.push(q); } else { grupeP.push([q]); }
    });
    var decalate = 0;
    grupeP.forEach(function (G) {
      if (G.length < 2) { return; }
      var cx = G.reduce(function (a, r) { return a + r.px; }, 0) / G.length;
      G.sort(function (a, b) { return a.x - b.x || a.y - b.y || (a.id < b.id ? -1 : (a.id > b.id ? 1 : 0)); });
      G.forEach(function (r, i) {
        r.px = Math.min(W - mr - 10, Math.max(ml + 10, cx + (i - (G.length - 1) / 2) * DECALAJ));
        r.decalat = true; decalate++;
      });
    });
    var ordine = pts.slice().sort(function (a, b) {
      return CLASE[a.clasa].ordine - CLASE[b.clasa].ordine || n0(g(b.p, 'prioritate.scor', 0)) - n0(g(a.p, 'prioritate.scor', 0));
    });
    ordine.forEach(function (q, i) { q.n = i + 1; });
    var ocupat = pts.map(function (q) { return { x0: q.px - 9, x1: q.px + 9, y0: q.py - 9, y1: q.py + 9 }; });
    function liber(b) {
      if (b.x0 < ml - 2 || b.x1 > W - mr + 4 || b.y0 < mt - 4 || b.y1 > mt + ph + 2) { return false; }
      return !ocupat.some(function (o) { return b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0; });
    }
    ordine.forEach(function (q) {
      var nl = q.linii.length, lung = Math.max.apply(null, q.linii.map(function (x) { return x.length; }));
      var w = lung * (q.clasa === 'incepe' ? 7.4 : 6.6) + 6;
      var cand = [
        { a: 'start', x: q.px + 11, y: q.py + 4 }, { a: 'end', x: q.px - 11, y: q.py + 4 },
        { a: 'start', x: q.px + 11, y: q.py - 10 }, { a: 'start', x: q.px + 11, y: q.py + 17 },
        { a: 'middle', x: q.px, y: q.py - 14 }, { a: 'middle', x: q.px, y: q.py + 24 },
        { a: 'end', x: q.px - 11, y: q.py - 10 }, { a: 'end', x: q.px - 11, y: q.py + 17 }
      ];
      q.lab = null;
      for (var i = 0; i < cand.length; i++) {
        var c = cand[i];
        var x0 = c.a === 'start' ? c.x : (c.a === 'end' ? c.x - w : c.x - w / 2);
        var off = (nl - 1) * 6.5;
        var box = { x0: x0, x1: x0 + w, y0: c.y - 11 - off, y1: c.y + 4 + off };
        if (liber(box)) { q.lab = { a: c.a, x: c.x, y: c.y - off }; ocupat.push(box); break; }
      }
    });
    var svg = '<svg class="rg-harta" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-labelledby="harta-t harta-d" focusable="false">';
    svg += '<title id="harta-t">Harta de prioritizare: efortul de construcție pe orizontală, orele eliberate pe verticală</title>';
    svg += '<desc id="harta-d">' + esc(pts.length + ' automatizări. ' + ordine.map(function (q) { return q.n + '. ' + numeProces(M, q.id) + ', ' + CLASE[q.clasa].et + ', ' + nrOre(q.x) + ' ore de construcție, ' + nrOre(q.y) + ' ore eliberate pe săptămână'; }).join('; ') + '. Tabelul de sub grafic are aceleași date.') + '</desc>';
    my.vals.forEach(function (v) {
      svg += '<line class="rg-gr" x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text class="rg-ax" x="' + (ml - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + nrOre(v) + '</text>';
    });
    mx.vals.forEach(function (v) {
      svg += '<line class="rg-gr rg-gr-v" x1="' + X(v) + '" x2="' + X(v) + '" y1="' + mt + '" y2="' + (mt + ph) + '"/><text class="rg-ax" x="' + X(v) + '" y="' + (mt + ph + 18) + '" text-anchor="middle">' + nr(v, 0) + '</text>';
    });
    svg += '<line class="rg-axl" x1="' + ml + '" x2="' + (W - mr) + '" y1="' + (mt + ph) + '" y2="' + (mt + ph) + '"/>';
    svg += '<text class="rg-axt" x="' + (ml + pw / 2) + '" y="' + (Hh - 10) + '" text-anchor="middle">Efort de construcție, ore (' + (M.specialist ? 'un specialist sau un om desemnat' : 'dacă construiești tu') + ')</text>';
    svg += '<text class="rg-axt" transform="translate(14 ' + (mt + ph / 2) + ') rotate(-90)" text-anchor="middle">Ore nete eliberate pe săptămână (intermediar)</text>';
    svg += '<text class="rg-ghid" x="' + (ml + 8) + '" y="' + (mt + 14) + '">Sus și în stânga: mult câștig, puțin efort</text>';
    ordine.forEach(function (q) {
      var k = CLASE[q.clasa];
      var tip = nrOre(q.y) + ' ore pe săptămână, ' + nrOre(q.x) + ' ore de construcție';
      svg += '<g class="rg-punct" tabindex="0"><title>' + esc(numeProces(M, q.id) + ' (' + k.et + '): ' + tip) + '</title>' +
        '<circle class="rg-inel" cx="' + q.px + '" cy="' + q.py + '" r="9" fill="#fff"/>' + forma(k.forma, q.px, q.py, 6.5, k.culoare);
      if (q.lab) {
        svg += '<text class="rg-et' + (q.clasa === 'incepe' ? ' rg-et-b' : '') + '" x="' + q.lab.x + '" y="' + q.lab.y + '" text-anchor="' + q.lab.a + '">' + q.linii.map(function (x, k) { return '<tspan x="' + q.lab.x + '"' + (k ? ' dy="13"' : '') + '>' + esc(x) + '</tspan>'; }).join('') + '</text>';
      } else {
        svg += '<text class="rg-nrp" x="' + (q.px + 11) + '" y="' + (q.py + 4) + '">' + q.n + '</text>';
      }
      svg += '</g>';
    });
    svg += '</svg>';
    return { svg: svg, ordine: ordine, decalate: decalate };
  }

  function sHarta(M) {
    var intro = 'Fiecare punct e o automatizare: sus, mai multe ore eliberate; la stânga, mai puține ore de construcție. Harta e un ajutor de citit, nu o concluzie, și e închisă ca să nu lungească raportul.';
    var hh = M.faraProcese ? null : harta(M);
    if (!hh) {
      return sec('harta', '3', 'Harta de prioritizare', '', '<p class="rg-nota">Fără activități trecute, nu avem puncte de așezat pe hartă.</p>');
    }
    var h = '<figure class="rg-fig">' + hh.svg;
    h += '<figcaption><ul class="rg-legenda">';
    ORDINE_CLASE.forEach(function (c) {
      if (!M.clase[c].length) { return; }
      h += '<li>' + chipClasa(c) + '<span class="rg-mic">' + esc(CLASE[c].expl) + '</span></li>';
    });
    h += '</ul>' + (hh.decalate ? '<p class="rg-mic">Punctele care au aceleași cifre sunt așezate unul lângă altul, ca să se vadă fiecare; cifrele lor exacte sunt în tabelul de mai jos.</p>' : '') + '</figcaption></figure>';
    var rows = hh.ordine.map(function (q) {
      var p = q.p;
      var rp = p.recuperare_ore && p.recuperare_ore.intermediar;
      return { c: [q.n + '. ' + numeProces(M, q.id), H(chipClasa(q.clasa)), oreInt(oreC(p).lo, oreC(p).hi),
        oreInt(g(p, 'eliberat.prudent.total', 0), g(p, 'eliberat.intermediar.total', 0)), rp ? saptamani(rp.mid) : 'peste 2 ani', nr(g(p, 'prioritate.scor', 0), 0)] };
    });
    h += tabel('Tabelul hărții: aceleași date, în cuvinte (ore nete eliberate, între estimarea prudentă și cea intermediară)', ['Automatizarea', 'Clasa', { t: 'Ore de construcție', num: 1 }, { t: 'Ore nete eliberate pe săptămână', num: 1 }, { t: 'Recuperare în ore', num: 1 }, { t: 'Scor', num: 1 }], rows, 'rg-tabel-harta');
    h += '<p class="rg-mic">Scorul de prioritate (0-100) combină impactul, timpul eliberat, ce preia de la tine, efectul asupra creșterii, complexitatea, costul, urgența, calitatea informațiilor, riscul și recuperarea. Ponderile sunt judecăți de lucru, nu rezultate măsurate. Clasa contează mai mult decât scorul.</p>';
    return sec('harta', '3', 'Harta de prioritizare', intro, det('Deschide harta și tabelul ei', h));
  }

  /* ------------------------------------------------------------------ 4. departamente */
  function semnalText(s) {
    var t = s.tip, c = s.cheie;
    if (t === 'idee') { return 'ai bifat ideea: ' + jos1(eticheta('idei', c)); }
    if (t === 'extern') { return 'dai altora: ' + jos1(eticheta('extern', c)); }
    if (t === 'incident') { return 'în ultimul an: ' + jos1(eticheta('incidente', c)); }
    if (t === 'directie') { return c === 'luni' ? 'ultima jumătate de zi pentru direcție a fost acum câteva luni sau mai demult' : 'nu ții minte ultima jumătate de zi pentru direcție'; }
    if (t === 'scop') { return 'nu ai ales ce ai face cu o zi liberă'; }
    if (t === 'frana') { return 'te oprește: ' + jos1(eticheta('frane', c)); }
    return '';
  }
  // semnalele de același fel se strâng într-o singură formulare (nu «în ultimul an: x și în ultimul an: y»)
  function semnaleGrupate(list) {
    var tipuri = { idee: ['ai bifat ideile', 'idei'], extern: ['dai altora', 'extern'], incident: ['în ultimul an', 'incidente'], frana: ['te oprește', 'frane'] };
    var out = [], gr = {}, ordine = [];
    (list || []).forEach(function (s) {
      if (tipuri[s.tip]) {
        if (!gr[s.tip]) { gr[s.tip] = []; ordine.push(s.tip); }
        gr[s.tip].push(jos1(eticheta(tipuri[s.tip][1], s.cheie)));
      } else {
        var t = semnalText(s);
        if (t) { out.push(t); }
      }
    });
    ordine.forEach(function (tp) { out.push(tipuri[tp][0] + ': ' + listaTxt(gr[tp].filter(Boolean))); });
    return out;
  }
  function sDepartamente(M) {
    var deps = M.rez.departamente || [];
    var byDep = {};
    deps.forEach(function (d) { byDep[d.id] = d; });
    var ordineMeta = g(K, 'meta.ordine_departamente', CO.liste.departamente) || CO.liste.departamente;
    var rel = [], alt = [];
    ordineMeta.forEach(function (id) {
      var d = byDep[id];
      if (!d) { return; }
      var relevant = d.stare !== 'neanalizat' && (d.procese.length > 0 || d.semnale.length > 0 || d.scor >= 25);
      (relevant ? rel : alt).push(d);
    });
    rel.sort(function (a, b) { return b.scor - a.scor; });
    var intro = 'Cele unsprezece departamente AI, privite la fel. Primele trei sunt detaliate, restul pe o linie.';
    var h = '';
    var detaliate = rel.slice(0, 3), scurte = rel.slice(3);
    if (detaliate.length) { h += '<h3 class="rg-h3">Departamentele care ies în față</h3><div class="rg-deps">'; }
    detaliate.forEach(function (d) {
      var D = g(K, 'departamente.' + d.id, {});
      var analiza = g(D, 'analiza.' + d.stare, '');
      h += '<article class="rg-dep" id="dep-' + esc(d.id) + '"><header><h4>' + esc(D.nume || d.id) + '</h4><span class="rg-stare rg-st-' + esc(d.stare) + '">' + esc(STARE_DEP[d.stare] || '') + '</span></header>' +
        '<p class="rg-azi">' + esc(analiza) + '</p>';
      if (d.ore_consumate_sapt && d.ore_consumate_sapt.total > 0) {
        h += '<p class="rg-cifre">Ocupă ' + esc(ore(d.ore_consumate_sapt.total)) + ' pe săptămână' + (M.solo ? '' : ' (tu ' + esc(nrOre(d.ore_consumate_sapt.eu)) + ', echipa ' + esc(nrOre(d.ore_consumate_sapt.echipa)) + ')') +
          (d.ore_eliberate_sapt > 0.05 ? '; poate elibera circa ' + esc(ore(d.ore_eliberate_sapt)) + ' pe săptămână în estimarea intermediară' : '; din ce ai spus, nu eliberează ore care să justifice o automatizare') + '.</p>';
      }
      var sem = semnaleGrupate(d.semnale || []);
      if (sem.length) { h += '<p class="rg-sem"><strong>Din răspunsuri:</strong> ' + esc(listaTxt(sem)) + '.</p>'; }
      if (d.procese.length) {
        h += '<p class="rg-auts"><strong>Automatizări legate:</strong> ' + d.procese.map(function (id) { var p = M.byId[id]; return p ? esc(cap1(numeAut(M, id))) + ' ' + chipClasa(p.clasa) : ''; }).join('; ') + '</p>';
      }
      h += det('Ce ar putea prelua și ce rămâne la tine', '<p class="rg-rol">' + esc(D.rol || '') + '</p><div class="rg-doua rg-doua-mic"><div><h5>Ar putea prelua</h5>' + ul(D.ce_ar_prelua) + '</div><div><h5>Rămâne la tine</h5><p>' + esc(D.ramane_om || '') + '</p></div></div>') + '</article>';
    });
    if (detaliate.length) { h += '</div>'; }
    if (scurte.length) {
      h += '<p class="rg-mic rg-deps-1"><strong>Alte departamente cu semnale:</strong> ' + scurte.map(function (d) {
        var D = g(K, 'departamente.' + d.id, {});
        var oreD = d.ore_consumate_sapt && d.ore_consumate_sapt.total > 0 ? ', ' + ore(d.ore_consumate_sapt.total) + ' pe săptămână' : '';
        return '<span id="dep-' + esc(d.id) + '">' + esc(D.nume || d.id) + ' (' + esc(jos1(STARE_DEP[d.stare] || '')) + esc(oreD) + ')</span>';
      }).join('; ') + '.</p>';
    }
    if (alt.length) {
      h += '<p class="rg-mic rg-deps-fd"><strong>Fără date în răspunsurile tale:</strong> ' + alt.map(function (d) { var D = g(K, 'departamente.' + d.id, {}); return '<span id="dep-' + esc(d.id) + '">' + esc(D.nume || d.id) + '</span>'; }).join('; ') + '. Nu spunem nimic despre ele.</p>';
    }
    return sec('departamente', '7', 'Diagnosticul departamentelor', intro, h);
  }

  /* ------------------------------------------------------------------ 5. fisele automatizarilor */
  var COMPLEXITATE = { 1: 'mică', 2: 'medie', 3: 'mare' };
  var RISC = { 1: 'scăzut', 2: 'mediu', 3: 'ridicat' };

  function volumTxt(M, p, pr) {
    var v = p.volum, un = (pr.unitate_pl || 'unități');
    var per = v.perioada === 'luna' ? 'pe lună' : 'pe săptămână';
    var x = v.exact ? nr(v.mid, 0) + ' ' + deN(v.mid, un) : 'între ' + nr(v.lo, 0) + ' și ' + nr(v.hi, 0) + ' ' + deN(v.hi, un);
    return x + ' ' + per;
  }
  function depTxt(M, d) {
    if (d.tip === 'proces') { return 'vine după «' + numeProces(M, d.id) + '»' + (d.motiv ? ' (' + d.motiv + ')' : ''); }
    if (d.tip === 'oricare') { return 'are nevoie de cel puțin una dintre: ' + listaTxt((d.ids || []).map(function (i) { return '«' + numeProces(M, i) + '»'; })) + (d.motiv ? ' (' + d.motiv + ')' : ''); }
    if (d.tip === 'fundatie') {
      var f = { baza_raspunsuri: 'o bază de răspunsuri frecvente', surse_date: 'surse de date aduse într-un loc', general: 'informațiile și procedurile puse în ordine' }[d.id] || 'o fundație de informații';
      return 'cere ' + f + (d.motiv ? ' (' + d.motiv + ')' : '');
    }
    if (d.tip === 'minim_o_automatizare') { return 'se simte abia după ce prima automatizare e pornită (' + d.motiv + ')'; }
    return d.motiv || '';
  }

  function oreC(p) { return g(p, 'implementare.ore_constructie', null) || g(p, 'implementare.ore_diy', { lo: 0, mid: 0, hi: 0 }); }
  function planFix(id) { return ((CO.plafon_pct_fix || {}).procese || []).indexOf(id) >= 0; }
  var NOTA_PLAFON = 'Nu există măsurători publice pentru aceste fluxuri. Plafonul e alegerea noastră; măsoară două săptămâni.';
  function fisa(M, p, compact) {
    var pr = proc(p.id, M.sector);
    var k = CLASE[p.clasa] || CLASE.mai_tarziu;
    var e = p.eliberat;
    var nume = cap1(numeProces(M, p.id));
    var sub = numeAutSub(M, p.id);
    var id = 'fisa-' + p.id;
    var h = '<article class="rg-fisa rg-f-' + esc(p.clasa) + (compact ? ' rg-f-compact' : '') + '" id="' + esc(id) + '" data-clasa="' + esc(p.clasa) + '"' + (M.primaFisa === p.id ? ' data-prima="da"' : '') + '>';
    h += '<h3 class="rg-fisa-t"><button type="button" class="rg-fisa-h" aria-expanded="true" aria-controls="' + esc(id) + '-c"><span class="rg-fisa-n"><strong>' + esc(nume) + '</strong><span class="rg-mic">' + esc((sub ? sub + ' · ' : '') + numeDep(p.departament)) + '</span></span>' +
      chipClasa(p.clasa) + '<span class="rg-fisa-r">' + esc(ore(e.intermediar.total)) + ' pe săpt.</span></button></h3>';
    h += '<div class="rg-fisa-c" id="' + esc(id) + '-c">';
    var rfp = p.clasa === 'incepe' ? recFirma(M, p.id) : '';
    h += '<p class="rg-fisa-clasa">' + esc(rfp ? 'Eliberează destul timp și se construiește într-un efort rezonabil: orele de construcție se întorc în circa ' + rfp + '.' : k.expl) + (p.clasa !== 'incepe' && p.motiv_clasa && MOTIV_CLASA[p.motiv_clasa] ? ' ' + esc(MOTIV_CLASA[p.motiv_clasa]) : '') + '</p>';
    h += '<div class="rg-fisa-g">';
    h += '<div><h5>Ce e activitatea</h5><p>' + esc(pr.ajutor || '') + '</p></div>';
    // doar ce a spus omul; descrierea tipică stă separat, cu etichetă
    var din;
    if (p.id === 'k_coordonare') {
      din = 'Ai spus că ocupă circa ' + ore(p.volum.mid) + ' pe săptămână.';
    } else {
      din = 'Volumul trecut de tine: ' + volumTxt(M, p, pr) + (M.solo || p.cine_implicit ? '' : ', ' + (p.cine === 'eu' ? 'făcute de tine' : (p.cine === 'echipa' ? 'făcute de echipă' : 'împărțite între tine și echipă'))) + '. Durata: ' +
        (p.minute.de_la_om ? 'dată de tine, ' + minute(p.minute.valoare) + ' pe repetare' : 'un reper de lucru de ' + minute(p.minute.valoare) + ' pe repetare') + '.' +
        (p.mod_implicit ? '' : ' ' + cap1(MOD[p.mod] || '') + '.') + ' Rezultă circa ' + ore(p.ore_sapt.mid) + ' pe săptămână.';
    }
    h += '<div><h5>Din răspunsurile tale</h5><p>' + esc(din) + '</p>' + (pr.azi ? '<p class="rg-mic"><strong>De obicei, în firme ca a ta:</strong> ' + esc(pr.azi) + '</p>' : '') + '</div>';
    h += '</div>';
    h += '<div class="rg-fisa-g"><div><h5>După automatizare</h5><p>' + esc(pr.dupa || '') + '</p></div>';
    h += '<div><h5>Ore nete eliberate și echivalentul lor în valoarea timpului</h5><table class="rg-mini"><thead><tr><th scope="col">Scenariu</th><th scope="col" class="num">Ore pe săptămână</th><th scope="col" class="num">Echivalent în valoarea timpului, pe lună</th></tr></thead><tbody>' +
      SCENARII.map(function (s) { return '<tr><th scope="row">' + s.et + '</th><td class="num">' + esc(nrOre(e[s.id].total)) + '</td><td class="num">' + esc(lei(e[s.id].valoare_luna.total)) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p class="rg-mic">Orele sunt nete: după verificarea umană' + (p.include_verificare ? ' (deja cuprinsă în procent)' : ' (rezervă de ' + nr(n0(g(p, 'eliberat.intermediar.deduceri.rezerva_verificare_pct', 0)) * 100, 0) + '%)') + ' și întreținere. Echivalentul în lei e socotit ' + esc(refOra(M)) + '; e capacitate nouă de timp, nu bani economisiți. Procentul din ore pe care îl poate prelua: ' + esc(nr(p.pct.valoare.prudent, 0) + '-' + nr(p.pct.valoare.optimist, 0)) + '%, după scenariu.' + (planFix(p.id) ? ' ' + esc(NOTA_PLAFON) : '') + '</p></div></div>';
    var fa = '<div class="rg-fisa-g rg-doua-mic"><div><h5>Ce face departamentul AI</h5>' + ul(pr.face_ai) + '</div><div><h5>Ce rămâne la tine</h5>' + ul(pr.ramane_om) + '</div></div>';
    if (compact) {
      h += fa;
      h += '<p class="rg-fisa-s"><strong>De ce nu acum:</strong> ' + esc(motivNuAcum(M, p)) + '</p>';
      h += '<p><strong>Primul pas, când vine momentul:</strong> ' + esc(pr.primul_pas || '') + '</p>';
      if (p.dependente && p.dependente.length) { h += '<p class="rg-mic"><strong>Dependențe:</strong> ' + esc(listaTxt(p.dependente.map(function (d) { return depTxt(M, d); }))) + '.</p>'; }
      h += ordineInPlan(M, p);
      h += '<p class="rg-mic"><strong>Complexitate:</strong> ' + esc(COMPLEXITATE[p.complexitate] || '') + ' (' + esc(oreInt(oreC(p).lo, oreC(p).hi)) + (M.specialist ? ' pentru un specialist sau un om desemnat' : ' dacă construiești tu') + '). <strong>Risc:</strong> ' + esc(RISC[p.risc] || '') + '.</p>';
      h += '</div></article>';
      return h;
    }
    var d2 = fa;
    d2 += '<div class="rg-fisa-g"><div><h5>Complexitate și efort</h5><p>Complexitate ' + esc(COMPLEXITATE[p.complexitate] || '') + '. Construcția cere ' + (M.specialist ? esc(oreInt(oreC(p).lo, oreC(p).hi)) + ' de la un specialist sau un om desemnat' + (M.mult > 1 ? ' (cu înmulțirea ' + esc(nr(M.mult, 2).replace(/,00$/, '').replace(/(,\d)0$/, '$1')) + ' pentru mărimea firmei)' : '') : esc(oreInt(oreC(p).lo, oreC(p).hi)) + ' dacă o faci tu și ' + esc(oreInt(p.implementare.ore.lo, p.implementare.ore.hi)) + ' dacă o face un specialist') + '.</p></div>';
    d2 += '<div><h5>Resurse și competențe</h5><p>' + esc(pr.resurse || '') + '</p></div></div>';
    var rp = p.recuperare_ore && p.recuperare_ore.prudent, ri = p.recuperare_ore && p.recuperare_ore.intermediar;
    d2 += '<div class="rg-fisa-g"><div><h5>Cost orientativ</h5><p>Specialist extern: ' + esc(leiInt(p.implementare.cost.lo, p.implementare.cost.hi)) + '. ' + (M.specialist ? 'Om desemnat sau specialist, în ore: ' : 'Construit de tine: ') + esc(oreInt(oreC(p).lo, oreC(p).hi)) + ' de timp. Instrumente: ' + (p.instrumente_luna.hi > 0 ? esc(leiInt(p.instrumente_luna.lo, p.instrumente_luna.hi)) + ' pe lună' : 'practic zero') + (p.instrumente_luna_in_plus && p.instrumente_luna.hi - p.instrumente_luna_in_plus.hi > 1 ? ' (în plan contează doar ' + esc(leiInt(p.instrumente_luna_in_plus.lo, p.instrumente_luna_in_plus.hi)) + ' pe lună, pentru că restul sunt platforme deja numărate la alte automatizări)' : '') + '. Întreținere: ' + esc(ore(g(p, 'intretinere.ore_luna.mid', 0))) + ' pe lună.</p>' +
      '<p class="rg-mic">Recuperarea orelor de construcție, din ore nete și după instrumente: ' + (ri ? 'circa ' + esc(saptamani(ri.mid)) + ' în estimarea intermediară' : 'peste 2 ani în estimarea intermediară') + (rp ? ', ' + esc(saptamani(rp.mid)) + ' în cea prudentă' : ', peste 2 ani în cea prudentă') + '.</p></div>';
    d2 += '<div><h5>Instrumente</h5><p>' + esc(pr.instrumente || '') + '</p>' + textInstrumente(p.instrumente) + '</div></div>';
    d2 += '<div class="rg-fisa-g"><div><h5>Dependențe</h5><p>' + esc(pr.dependente || '') + '</p>' + (p.dependente && p.dependente.length ? ul(p.dependente.map(function (d) { return cap1(depTxt(M, d)); })) : '') + '</div>';
    d2 += '<div><h5>Riscuri și control</h5><p>' + esc(pr.riscuri || '') + '</p><p>' + esc(pr.control || '') + '</p>' + (p.risc >= 3 ? '<p class="rg-nota rg-nota-mic">Risc ridicat: ' + esc(pasVerificare(p.id)) + '</p>' : '') + '</div></div>';
    h += det('Detalii: ce face departamentul AI, efort, costuri, instrumente, dependențe și riscuri', d2);
    h += ordineInPlan(M, p);
    h += '<p class="rg-pas"><strong>Primul pas:</strong> ' + esc(pr.primul_pas || '') + '</p>';
    if (pr.exemplu && pr.exemplu.text) { h += '<p class="rg-exemplu"><strong>Din proiectele Dirijor:</strong> ' + esc(pr.exemplu.text) + '</p>'; }
    h += '</div></article>';
    return h;
  }
  // ce pleacă din firmă în fiecare activitate: pasul de verificare își ia numele din domeniu
  var CE_PLEACA = {
    v_cereri: 'un răspuns către un client nou', v_oferte: 'o ofertă', v_reveniri: 'un mesaj de revenire', v_prospectare: 'un mesaj către un contact nou',
    c_mesaje: 'un răspuns către un client', c_programari: 'o confirmare de programare', c_stadiu: 'un răspuns despre stadiul comenzii', c_recenzii: 'un răspuns la o recenzie',
    c_onboarding: 'un mesaj către un client nou', a_facturi_emise: 'o factură', a_documente: 'un document', a_incasari: 'o reamintire de plată', a_comenzi: 'o comandă',
    a_rapoarte: 'un raport', a_stocuri: 'o comandă de stoc', a_teren: 'o fișă din teren', a_contracte: 'un contract', a_recrutare: 'un mesaj către un candidat',
    m_postari: 'o postare', m_articole: 'un articol', m_anunturi: 'un anunț', m_reclame: 'o reclamă', d_materiale: 'un material grafic', f_clipuri: 'un clip',
    r_concurenta: 'o sinteză', p_materiale: 'un material nou', q_verificare: 'un material', b_documente_clienti: 'o cerere de documente către un client',
    b_inregistrari: 'o înregistrare', b_declaratii: 'o declarație', b_salarii: 'un stat de plată', k_coordonare: 'o sarcină'
  };
  function ceLaPleca(id) { return CE_PLEACA[id] || 'un rezultat'; }
  function pasVerificare(id) { return 'un om verifică ' + ceLaPleca(id) + ' înainte să plece.'; }
  var MOTIV_CLASA = {
    proceduri_lipsa_informatie_neorganizata: 'La tine, pașii nu sunt scriși, iar informațiile stau în capul cuiva sau pe hârtie.',
    incident_proces_neclar: 'S-au întâmplat greșeli în acest proces, semn că pașii lui nu sunt încă limpezi.',
    incident_fara_proceduri: 'S-au întâmplat greșeli în acest proces și nu are pași scriși.',
    dependenta: 'Depinde de o altă automatizare sau de o fundație.',
    complexitate_3: 'Complexitate mare: se face după ce ai prins ritmul cu cele mai simple.',
    pregatire_scazuta: 'Informațiile și procedurile firmei nu sunt încă destul de ordonate pentru o automatizare complexă.',
    recuperare_sub_39_sapt: 'Orele puse în construcție se recuperează repede.',
    pentru_siguranta: 'E singurul proces cu un incident documentat, așa că o verificare în plus îl protejează.',
    eliberat_net_sub_jumatate_de_ora: 'După verificarea umană și întreținere, rămâne sub o jumătate de oră pe săptămână.',
    nu_se_recupereaza_in_2_ani: 'Orele de construcție s-ar întoarce abia după mai mult de doi ani.',
    masoara_intai: 'În estimarea intermediară orele se întorc repede, dar în cea prudentă nu se întorc în doi ani: măsoară două săptămâni cât ocupă de fapt, apoi hotărăști.'
  };
  function motivNuAcum(M, p) {
    if (p.clasa === 'nu_merita') {
      if (p.motiv_clasa === 'nu_se_recupereaza_in_2_ani') { return 'eliberează circa ' + ore(p.eliberat.intermediar.total) + ' pe săptămână, după verificare și întreținere, iar construcția cere ' + oreInt(oreC(p).lo, oreC(p).hi) + ': orele nu se recuperează în doi ani. Dacă volumul crește, reiei diagnosticul.'; }
      return 'eliberează sub o jumătate de oră pe săptămână (' + ore(p.eliberat.intermediar.total) + ', după verificare și întreținere), iar construcția cere ' + oreInt(oreC(p).lo, oreC(p).hi) + '. Dacă volumul crește, reiei diagnosticul.';
    }
    return 'câștigul (' + ore(p.eliberat.intermediar.total) + ' pe săptămână) e mai mic sau se recuperează mai lent decât la primele; are sens după ele.';
  }

  // locul fișei în plan, când ordinea vine dintr-o dependență (apare și când pasul e mai departe de primii trei)
  function ordineInPlan(M, p) {
    var st = g(M.rez, 'plan.pasi', []).filter(function (x) { return x.tip === 'automatizare' && x.proces === p.id; })[0];
    var t = st ? ordinePas(M, st) : '';
    return t ? '<p class="rg-mic"><strong>Ordine în plan (' + esc(saptamaniPas(st)) + '):</strong> ' + esc(t) + '</p>' : '';
  }
  function motivScurt(M, p) {
    if (p.motiv_clasa === 'nu_se_recupereaza_in_2_ani') { return 'orele de construcție (' + oreInt(oreC(p).lo, oreC(p).hi) + ') nu se recuperează în doi ani'; }
    return 'sub o jumătate de oră pe săptămână după verificare și întreținere, față de ' + oreInt(oreC(p).lo, oreC(p).hi) + ' de construcție';
  }
  function sFise(M) {
    if (M.faraProcese) {
      return sec('automatizari', '5', 'Fișa fiecărei automatizări', '', '<p class="rg-nota">Nu ai trecut nicio activitate, deci nu avem fișe. Când refaci diagnosticul cu activități concrete, fiecare primește o fișă: ce face azi, ce ar face departamentul, ce rămâne la tine, costuri, riscuri și primul pas.</p>');
    }
    var intro = 'Se deschide doar fișa primei mișcări; pe celelalte le deschizi cu un clic.';
    var h = '<div class="rg-fise-bara"><button type="button" class="rg-btn rg-btn-mic" data-act="deschide-fise">Deschide toate</button><button type="button" class="rg-btn rg-btn-mic" data-act="inchide-fise">Strânge toate</button></div>';
    var grupe = [['incepe', 'Începe cu ele'], ['dupa_fundatie', 'După fundație'], ['reorganizeaza', 'Reorganizează întâi'], ['mai_tarziu', 'Mai târziu']];
    var prima = M.pm && M.pm.proces && M.byId[M.pm.proces] && M.byId[M.pm.proces].clasa !== 'nu_merita' ? M.pm.proces : (M.clase.incepe[0] ? M.clase.incepe[0].id : null);
    M.primaFisa = prima;
    grupe.forEach(function (gr) {
      var arr = M.clase[gr[0]];
      if (!arr.length) { return; }
      h += '<h3 class="rg-h3 rg-grup">' + esc(gr[1]) + '</h3>';
      arr.forEach(function (p) { h += fisa(M, p, gr[0] === 'mai_tarziu'); });
    });
    var nm = M.clase.nu_merita;
    if (nm.length) {
      var rows = nm.map(function (p) {
        return { c: [cap1(numeProces(M, p.id)), oreInt(g(p, 'eliberat.prudent.total', 0), g(p, 'eliberat.intermediar.total', 0)), motivScurt(M, p)] };
      });
      h += '<h3 class="rg-h3 rg-grup">Nu merită acum</h3>' + tabel('Activități care nu merită automatizate acum: ore nete eliberate pe săptămână și motivul', ['Activitatea', { t: 'Ore nete pe săptămână', num: 1 }, 'De ce nu acum'], rows, 'rg-tabel-nu') +
        '<p class="rg-mic">Dacă volumul crește, reiei diagnosticul.</p>';
    }
    return sec('automatizari', '5', 'Fișa fiecărei automatizări', intro, h);
  }

  /* ------------------------------------------------------------------ 6. planul 30/60/90 */
  function numeEtapa(e) {
    return { '30': 'Primele 30 de zile', '60': 'Zilele 31-60', '90': 'Zilele 61-90', peste_90: 'După 90 de zile' }[String(e)];
  }
  // săptămânile afișate vin din motor (întregi, consecutive, fără suprapunere); la lipsă se calculează din ore
  function saptamaniPas(s) {
    var a = esteNr(s.sapt_de) ? s.sapt_de : Math.floor(n0(s.start_sapt) + 1e-9) + 1;
    var b = esteNr(s.sapt_pana) ? s.sapt_pana : Math.max(a, Math.ceil(n0(s.sfarsit_sapt) - 1e-9));
    return a === b ? 'săptămâna ' + a : 'săptămânile ' + a + '-' + b;
  }
  function saptamaniDe(a, b) { return a === b ? 'săptămâna ' + a : 'săptămânile ' + a + '-' + b; }
  // textele reperelor unei automatizări (pregătire, prima versiune, rulare în paralel); procentele sunt în coeficienti.js
  var REPERE = {
    pregatire: { nume: 'Pregătirea datelor și a regulilor' },
    prima_versiune: { nume: 'Prima versiune' },
    paralel: { nume: 'Rularea în paralel și corecturile' }
  };
  function continutReper(M, s, r) {
    var pr = s.proces ? proc(s.proces, M.sector) : null;
    var p = M.byId[s.proces];
    var o = { nume: (REPERE[r.id] || {}).nume || r.id, faci: [], gata: '', decizi: '' };
    if (r.id === 'pregatire') {
      o.faci = [pr && pr.primul_pas ? pr.primul_pas : 'Notează cum se face azi, pas cu pas.', 'Strânge 10-20 de cazuri reale, fiecare cu rezultatul corect lângă el.', 'Scrie regulile: ce are voie să facă singură și ce îți arată înainte.'];
      o.gata = 'pașii, cazurile și regulile sunt pe o pagină, iar cineva care nu a lucrat la ele le înțelege';
      o.decizi = 'Ce date primește AI-ul și ce nu primește niciodată.';
    } else if (r.id === 'prima_versiune') {
      o.faci = ['Construiește prima versiune doar pe cazurile obișnuite.', 'Pune aprobarea ta pe fiecare rezultat.'];
      o.gata = 'prima versiune dă rezultate corecte pe cazurile obișnuite, iar tu aprobi fiecare rezultat';
      o.decizi = 'Ce trimite singură și ce îți aduce la aprobare.';
    } else {
      o.faci = ['Rulează-o pe 10 cazuri reale, în paralel cu munca de mână, și notează diferențele.', 'Corectează regulile acolo unde rezultatele diferă.'];
      if (p && p.risc >= 3) { o.faci.push('Pentru că riscul e ridicat, ' + pasVerificare(p.id)); }
      o.gata = '10 cazuri reale au trecut prin ea, greșelile sunt notate și știi ce trimite singură și ce aprobi tu';
    }
    if (r.din > 1) { o.nume += ' (partea ' + r.parte + ' din ' + r.din + ')'; }
    return o;
  }
  // de ce stă pasul acolo: dependențe reale (datele vin din alt pas) sau pasul pe care îl pregătește
  function ordinePas(M, s) {
    var out = [];
    var dupa = (s.dupa || []).map(function (k) {
      var m = /^automatizeaza:(.+)$/.exec(k);
      if (m) { return '«' + numeAut(M, m[1]) + '»'; }
      if (k === 'fundatie:baza_raspunsuri') { return 'pasul „Adună răspunsurile frecvente”'; }
      if (k === 'fundatie:surse_date') { return 'pasul „Adu datele sursă într-un loc”'; }
      if (/^reorganizeaza:/.test(k)) { return 'pașii scriși ai procesului'; }
      return '';
    }).filter(Boolean);
    if (dupa.length) { out.push('Vine după ' + listaTxt(dupa) + ', de care depinde.'); }
    if (s.adus_pentru && M.byId[s.adus_pentru]) { out.push('Intră în plan acum, înaintea lui «' + numeAut(M, s.adus_pentru) + '», care depinde de acest pas.'); }
    return out.join(' ');
  }
  function continutPas(M, s) {
    var cheie = String(s.cheie || '');
    var out = { titlu: '', faci: [], gata: '', decizi: '' };
    var nume = s.proces ? numeProces(M, s.proces) : '';
    var pr = s.proces ? proc(s.proces, M.sector) : null;
    if (s.tip === 'fundatie') {
      if (cheie === 'fundatie:baza_raspunsuri') {
        out.titlu = 'Adună răspunsurile frecvente';
        out.faci = ['Din ultimele 30 de conversații cu clienții, alege întrebările care se repetă.', 'Scrie răspunsul corect la fiecare, cu prețuri și condiții la zi.'];
        out.gata = 'ai cel puțin 15 răspunsuri scrise și verificate, într-un singur document';
        out.decizi = 'Ce promiți și ce nu promiți niciodată în scris.';
      } else if (cheie === 'fundatie:surse_date') {
        out.titlu = 'Adu datele sursă într-un loc';
        out.faci = ['Notează de unde vin cifrele pentru rapoarte: facturi, comenzi, cereri.', 'Exportă ultima lună din fiecare sursă într-o singură foaie, cu aceleași coloane.'];
        out.gata = 'ai pe o foaie datele ultimei luni din fiecare sursă';
        out.decizi = 'Ce cifre vrei să vezi lunar și cine are voie să le vadă.';
      } else {
        out.titlu = 'Fundația: informații și pași într-un singur loc';
        out.faci = ['Alege un singur loc pentru prețuri, clienți și proceduri (un folder, o foaie sau programul pe care îl ai deja).', 'Treci acolo cele zece lucruri pe care le cauți cel mai des.', 'Scrie pe jumătate de pagină pașii celor mai frecvente trei activități din raport.'];
        out.gata = 'găsești oricare dintre cele zece lucruri în mai puțin de un minut, iar pașii celor trei activități sunt scriși și citiți de încă o persoană (sau de tine, a doua zi)';
        out.decizi = 'Ce informații sunt corecte și actuale, și ce nu are voie să iasă din firmă.';
      }
    } else if (s.tip === 'reorganizare') {
      out.titlu = 'Pune în ordine «' + nume + '»';
      out.faci = ['Scrie pașii procesului, în ordine, pe o singură pagină: de unde pornește, ce se decide, unde se termină.', 'Treci 5 cazuri reale prin acești pași și notează unde ai improvizat.', 'Notează cum arată un rezultat corect și cum arată unul greșit.'];
      out.gata = 'pașii sunt scriși, 5 cazuri reale au trecut prin ei fără să improvizezi, iar o altă persoană i-a citit';
      out.decizi = 'Cine decide la fiecare pas și ce nu se face niciodată fără tine.';
    } else if (s.tip === 'delegare') {
      out.titlu = 'Predă o activitate care acum stă doar pe tine';
      out.faci = ['Alege o activitate din cele care s-ar opri dacă lipsești și scrie-i pașii pe o pagină.', 'Dă pașii unui coleg sau unui departament AI și stai alături la primele trei repetări.'];
      out.gata = 'o activitate care înainte stătea doar pe tine a mers o dată fără tine, cu aprobarea ta la final';
      out.decizi = 'Ce hotărăște singur cel care preia activitatea și ce îți aduce la aprobare.';
    } else if (s.tip === 'directie') {
      out.titlu = 'O jumătate de zi pentru direcția firmei';
      out.faci = ['Blochează în calendar o jumătate de zi pe lună, doar pentru direcție.', 'Pregătește-o cu o foaie: ce merge, ce nu, ce vrei în următoarele trei luni.'];
      out.gata = 'ai o jumătate de zi în calendar, în fiecare lună, și foaia cu ce merge și ce nu';
      out.decizi = 'Ce vrei să crești, ce oprești și ce nu mai accepți.';
    } else {
      out.titlu = 'Construiește automatizarea pentru «' + cap1(nume) + '»';
      out.faci = [pr && pr.primul_pas ? pr.primul_pas : 'Notează cum se face azi, pas cu pas.', 'Construiește prima versiune doar pe cazurile obișnuite, cu aprobarea ta pe fiecare rezultat.', 'Rulează-o pe 10 cazuri reale, în paralel cu munca de mână, și notează diferențele.'];
      out.gata = '10 cazuri reale au trecut prin ea, greșelile sunt notate și știi ce trimite singură și ce aprobi tu';
      out.decizi = 'Ce date primește AI-ul și ce nu primește niciodată, și ce trimite fără tine.';
      var p = M.byId[s.proces];
      if (p && p.risc >= 3) { out.faci.push('Pentru că riscul e ridicat, ' + pasVerificare(p.id)); }
    }
    return out;
  }
  // planul fără automatizare: fiecare pas pleacă din ce a spus firma (blocaje, activitatea dominantă, ce se oprește, incidente, idei)
  function etichLista(qid, arr) {
    return (arr || []).filter(function (x) { return x !== 'nimic'; }).map(function (x) { return jos1(eticheta(qid, x)); }).filter(Boolean);
  }
  function pasiFirma(M) {
    var r = M.r, rez = M.rez;
    var dom = M.procese.filter(function (p) { return p.id !== 'k_coordonare'; }).sort(function (a, b) { return b.ore_sapt.mid - a.ore_sapt.mid; })[0];
    var domN = dom ? '«' + cap1(numeProces(M, dom.id)) + '»' : null;
    var opr = etichLista('opriri', r.opriri), inc = etichLista('incidente', r.incidente), idei = etichLista('idei', r.idei);
    var nem = (rez.nemasurate || []).map(function (i) { return '«' + cap1(numeProces(M, i)) + '»'; });
    var bl = M.top3.map(function (b) { return b.id; });
    var coord = M.byId.k_coordonare;
    var out = [];
    var s1, s2, s3;
    // săptămânile 1-2
    if (rez.verificare_cifre) {
      var top = M.procese.slice().sort(function (a, b) { return n0(b.ore_declarate_sapt && b.ore_declarate_sapt.mid) - n0(a.ore_declarate_sapt && a.ore_declarate_sapt.mid); }).slice(0, 3);
      s1 = { titlu: 'Verifică cifrele declarate', scurt: 'să verifici volumele și duratele declarate',
        faci: ['Începe cu ' + listaTxt(top.map(function (p) { return '«' + cap1(numeProces(M, p.id)) + '» (' + ore(p.ore_declarate_sapt.mid) + ' pe săptămână declarate)'; })) + ': numără volumul real al ultimei luni, nu din memorie.', 'Notează de trei ori cât durează de fapt o repetare.'],
        gata: 'orele pe săptămână încap în programul oamenilor care fac munca, iar fiecare cifră are o sursă', decizi: 'Care dintre volume erau trecute prea mari.', ore: 3 };
    } else if (rez.date_insuficiente || nem.length) {
      var ce = nem.length ? listaTxt(nem) : 'coordonarea echipei';
      s1 = { titlu: 'Măsoară două săptămâni ' + (nem.length ? 'ce nu are volum' : 'coordonarea'), scurt: 'să măsori două săptămâni ' + ce,
        faci: ['Notează zilnic, două săptămâni, de câte ori apare și cât durează: ' + ce + '.', 'Trece cifrele într-o foaie, fără să le rotunjești.'],
        gata: 'ai cifre reale pe două săptămâni pentru ' + ce, decizi: 'Care dintre ele merită automatizată după ce vezi cifrele reale.', ore: 2 };
    } else if (opr.length || r.proceduri === 'nu' || r.proceduri === 'cateva' || bl.indexOf('dependenta_de_tine') >= 0) {
      s1 = { titlu: 'Scrie pașii pentru ' + (domN || 'activitatea care depinde de tine'), scurt: 'să scrii pașii pentru ' + (domN || 'activitatea care depinde de tine'),
        faci: ['Scrie pe o pagină pașii pentru ' + (domN || 'activitatea care depinde de tine') + ', în ordine, așa cum se fac azi.' + (opr.length ? ' Pornește de la ce se oprește dacă lipsești: ' + opr.join('; ') + '.' : ''), 'Treci prin ei ultimele cinci cazuri și notează unde ai improvizat.'],
        gata: 'pașii sunt scriși și un coleg, sau tu a doua zi, îi poți urma fără întrebări', decizi: 'Ce poate face altcineva fără tine și ce rămâne al tău.', ore: 3 };
    } else {
      s1 = { titlu: 'Măsoară cât ocupă ' + (domN || 'activitatea principală'), scurt: 'să măsori două săptămâni cât ocupă ' + (domN || 'activitatea principală'),
        faci: ['Notează două săptămâni cât durează de fapt ' + (domN || 'activitatea principală') + ' și de câte ori apare.', 'Compară cu cifrele din raport.'],
        gata: 'ai cifrele reale pe două săptămâni lângă cele estimate', decizi: 'Dacă diferența schimbă ceva din concluzie.', ore: 2 };
    }
    // săptămânile 3-6
    var infoLoc = r.info_loc && ['cap', 'hartii', 'foldere'].indexOf(r.info_loc) >= 0;
    if (rez.verificare_cifre) {
      s2 = { titlu: 'Refă diagnosticul cu cifrele verificate', scurt: 'să refaci diagnosticul cu cifrele verificate', faci: ['Reia formularul cu volumele și duratele corectate.', 'Compară noul raport cu acesta și vezi ce s-a schimbat.'],
        gata: 'ai un raport pe cifre care încap în programul real', decizi: 'Ce activități rămân pe listă după corectare.', ore: 2 };
    } else if (infoLoc || bl.indexOf('informatie_imprastiata') >= 0 || (r.incidente || []).indexOf('informatie_negasita') >= 0) {
      var unde = r.info_loc ? jos1(eticheta('info_loc', r.info_loc)) : '';
      s2 = { titlu: 'Adună informațiile firmei într-un singur loc', scurt: 'să aduni informațiile firmei într-un singur loc',
        faci: ['Alege un loc (un folder, o foaie sau programul pe care îl ai) și treci acolo ce ții acum ' + (unde || 'în mai multe locuri') + '.', 'Începe cu cele zece lucruri pe care le cauți cel mai des.'],
        gata: 'găsești oricare dintre ele în mai puțin de un minut', decizi: 'Ce informații sunt actuale și ce se șterge.', ore: 6 };
    } else if (inc.length) {
      s2 = { titlu: 'Fă o listă de verificare din greșelile ultimului an', scurt: 'să faci o listă de verificare din greșelile ultimului an',
        faci: ['Din ce s-a întâmplat în ultimul an (' + inc.join('; ') + '), notează pentru fiecare cum s-ar fi prins la timp.', 'Scrie regula de verificare pentru ' + (dom ? ceLaPleca(dom.id) : 'ce iese din firmă') + ', înainte să plece.'],
        gata: 'lista are cel mult zece întrebări, iar o verifici pe ultimele cinci cazuri', decizi: 'Cine verifică și ce nu pleacă fără verificare.', ore: 5 };
    } else if (coord && (n0(coord.ore_sapt.mid) >= 3 || bl.indexOf('coordonare_prin_tine') >= 0)) {
      s2 = { titlu: 'Predă o parte din coordonare', scurt: 'să predai o parte din coordonarea echipei',
        faci: ['Din cele ' + ore(coord.ore_sapt.mid) + ' pe săptămână de coordonare, alege sarcina care se repetă cel mai des și scrie-o pe o pagină.', 'Dă-o unui coleg și rămâi doar cu aprobarea de la final.'],
        gata: 'o sarcină de coordonare a mers o dată fără tine', decizi: 'Ce hotărăște singur colegul și ce îți aduce la aprobare.', ore: 4 };
    } else {
      s2 = { titlu: 'Pune în ordine ' + (domN || 'activitatea principală'), scurt: 'să pui în ordine ' + (domN || 'activitatea principală'),
        faci: ['Alege un loc pentru ce îți trebuie la ' + (domN || 'activitatea principală') + ' (prețuri, clienți, proceduri).', 'Scrie regula de verificare pentru ' + (dom ? ceLaPleca(dom.id) : 'ce iese din firmă') + ', înainte să plece.'],
        gata: 'găsești ce îți trebuie în mai puțin de un minut', decizi: 'Ce informații sunt actuale.', ore: 4 };
    }
    // săptămânile 7-12
    if (idei.length) {
      s3 = { titlu: 'Alege prima idee amânată și dă-i timp', scurt: 'să alegi prima idee amânată și să-i dai timp',
        faci: ['Din ideile bifate (' + idei.join('; ') + '), alege-o pe cea mai mică.', 'Rezervă-i două ore pe săptămână, cu o dată de predare.'],
        gata: 'prima idee are o dată și un rezultat de arătat', decizi: 'Ce idee rămâne pe loc.', ore: 4 };
    } else if (r.directie === 'luni' || r.directie === 'nu_tin_minte') {
      s3 = { titlu: 'Rezervă o jumătate de zi pe lună pentru direcția firmei', scurt: 'să rezervi o jumătate de zi pe lună pentru direcția firmei',
        faci: ['Pune în calendar o jumătate de zi lunară doar pentru direcție.', 'Pregătește-o cu o foaie: ce merge, ce nu, ce vrei în următoarele trei luni.'],
        gata: 'ai primele două jumătăți de zi trecute prin calendar și foaia scrisă', decizi: 'Ce crești și ce oprești.', ore: 4 };
    } else {
      s3 = { titlu: 'Refă diagnosticul cu cifrele măsurate', scurt: 'să refaci diagnosticul cu cifrele măsurate',
        faci: ['Reia formularul cu volumele și duratele din măsurătoare.', 'Compară cu raportul de acum și vezi ce s-a schimbat.'],
        gata: 'ai un al doilea raport pe cifre reale', decizi: 'Dacă acum o automatizare merită.', ore: 2 };
    }
    s1.etapa = '30'; s1.sapt = 'săptămânile 1-2';
    s2.etapa = '60'; s2.sapt = 'săptămânile 3-6';
    s3.etapa = '90'; s3.sapt = 'săptămânile 7-12';
    return [s1, s2, s3];
  }
  function planAlternativ(M) { return pasiFirma(M); }
  function etapaDet(et, titlu, corp) {
    return det(titlu, corp, false, 'rg-det-etapa');
  }
  function sPlan(M) {
    var plan = M.rez.plan || { pasi: [] };
    var intro = 'Pe săptămâni, la ' + ore(n0(plan.ore_sapt) || 5) + ' pe săptămână' + (M.specialist ? ', ale unui specialist sau ale unui om desemnat din firmă' : ' din timpul tău') + '. Intră doar ce își recuperează orele în mai puțin de 52 de săptămâni, plus ce depinde de ele.';
    var h = '';
    var alt = M.castigMic || !plan.pasi.length || plan.verificare_cifre || M.rez.date_insuficiente && !plan.pasi.length;
    if (alt) {
      var altp = planAlternativ(M);
      var lead = M.faraProcese ? 'Fără activități trecute, nu avem automatizări de planificat. ' : (plan.verificare_cifre ? 'Cifrele declarate nu încap în capacitatea firmei, așa că planul începe cu verificarea lor. ' : (M.rez.date_insuficiente ? 'Încă nu putem judeca dacă automatizarea merită, așa că planul începe cu măsurarea. ' : (M.castigMic ? 'Din ce ai spus, automatizarea nu e urgența ta acum. ' : 'Din ce ai spus, nicio automatizare nu se recuperează destul de repede pentru plan. ')));
      h += '<p class="rg-nota rg-nota-cinstit">' + esc(lead) + 'Planul de mai jos e cel pe care îl recomandăm în loc, pe aceleași 30, 60 și 90 de zile, și pleacă din răspunsurile tale.</p>';
      altp.forEach(function (s, i) {
        h += '<article class="rg-pas-c"><header><span class="rg-etapa">' + esc(numeEtapa(s.etapa)) + '</span><h3>' + esc(s.titlu) + '</h3><p class="rg-mic">' + esc(cap1(s.sapt)) + ' · circa ' + esc(ore(s.ore)) + ' în total</p></header>' + ul(s.faci) +
          '<p class="rg-gata"><strong>Gata când:</strong> ' + esc(s.gata) + '.</p><p class="rg-decizi"><strong>Decizi tu:</strong> ' + esc(s.decizi) + '</p></article>';
      });
      var ms = g(K, 'conectori.castig_mic.masurare', null);
      if (ms && M.castigMic) {
        h += det(ms.titlu, ul(ms.puncte), false);
      }
      h += blocReluare(M);
      if (M.castigMic && plan.pasi.length) {
        var f = plan.pasi.filter(function (x) { return x.tip === 'automatizare'; })[0];
        if (f) { h += '<p class="rg-mic">Dacă totuși vrei să construiești ceva, cea mai potrivită primă automatizare ar fi cea pentru «' + esc(cap1(numeAut(M, f.proces))) + '». Planul motorului pentru ea are ' + esc(plan.pasi.length) + ' pași; îi poți discuta la întâlnirea individuală.</p>'; }
      }
      return sec('plan', '6', 'Ordinea și planul pe 30, 60 și 90 de zile', intro, h);
    }
    if (plan.fara_automatizare) {
      h += '<p class="rg-nota rg-nota-cinstit">Din ce ai spus, nicio automatizare nu își întoarce repede orele de construcție. De aceea planul are pași fără automatizare: pui în ordine ce nu e scris, strângi procedurile într-un loc și predai o activitate. Automatizările se reiau când volumul crește sau când refaci diagnosticul.</p>';
    }
    if (M.pm) {
      h += '<p class="rg-prima rg-prima-b"><strong>Prima mișcare:</strong> ' + esc(miscareText(M, M.pm)) + '. Detaliile sunt în rezumat.</p>';
    }
    if (plan.fundatie_prima_etapa) {
      var fPrima = plan.pasi.length && plan.pasi[0].tip === 'fundatie';
      h += '<p>' + (fPrima ? 'Planul începe cu fundația' : 'Planul include și o fundație, imediat după prima mișcare') + ', pentru că informațiile și procedurile firmei nu sunt încă destul de ordonate ca orice automatizare să se sprijine pe ele.</p>';
    }
    // fiecare reper sta in etapa in care se termina; un pas lung apare in fiecare etapa in care se termina un reper al lui
    function grupe(et) {
      var out = [];
      plan.pasi.forEach(function (s) {
        var rp = (s.repere || []).filter(function (r) { return String(r.etapa) === et; });
        if (rp.length) { out.push({ s: s, rp: rp }); }
      });
      return out;
    }
    function oreGrup(rp, k) { return rp.reduce(function (a, r) { return a + n0(g(r, 'ore.' + k, 0)); }, 0); }
    ['30', '60', '90'].forEach(function (et) {
      var gr = grupe(et);
      if (!gr.length) { return; }
      var oreT = gr.reduce(function (a, x) { return a + oreGrup(x.rp, 'mid'); }, 0);
      var eb = '', arts = [];
      gr.forEach(function (x) {
        var s = x.s, rp = x.rp;
        var eb = '';
        var c = continutPas(M, s);
        var automat = s.tip === 'automatizare';
        var primaParte = rp[0] === s.repere[0];
        var sapt = saptamaniDe(rp[0].sapt_de, rp[rp.length - 1].sapt_pana);
        var totalPas = oreInt(g(s, 'ore.lo', 0), g(s, 'ore.hi', 0));
        var titlu = c.titlu + (automat && !primaParte ? ' (continuare)' : '');
        var cap = 'Circa ' + oreInt(oreGrup(rp, 'lo'), oreGrup(rp, 'hi')) + ' de lucru în această etapă';
        if (automat && rp.length < s.repere.length) { cap += ', din ' + totalPas + ' în total'; }
        if (M.specialist && automat && s.cost_specialist && primaParte) { cap += '; cost estimat pentru un specialist extern: ' + leiInt(s.cost_specialist.lo, s.cost_specialist.hi); }
        eb += '<article class="rg-pas-c"><header><span class="rg-etapa">' + esc(cap1(sapt)) + '</span><h4>' + esc(titlu) + '</h4><p class="rg-mic">' + esc(cap) + '</p></header>';
        var ord = primaParte ? ordinePas(M, s) : '';
        if (ord) { eb += '<p class="rg-ordine">' + esc(ord) + '</p>'; }
        if (automat) {
          eb += '<ol class="rg-repere">';
          rp.forEach(function (r) {
            var cr = continutReper(M, s, r);
            eb += '<li><strong>' + esc(cr.nume) + '</strong><span class="rg-mic"> · ' + esc(saptamaniDe(r.sapt_de, r.sapt_pana)) + ', circa ' + esc(oreInt(g(r, 'ore.lo', 0), g(r, 'ore.hi', 0))) + '</span>' + ul(cr.faci) +
              '<p class="rg-gata"><strong>Gata când:</strong> ' + esc(cr.gata) + '.</p>' + (cr.decizi ? '<p class="rg-decizi"><strong>Decizi tu:</strong> ' + esc(cr.decizi) + '</p>' : '') + '</li>';
          });
          eb += '</ol>';
        } else {
          eb += ul(c.faci) + '<p class="rg-gata"><strong>Gata când:</strong> ' + esc(c.gata) + '.</p><p class="rg-decizi"><strong>Decizi tu:</strong> ' + esc(c.decizi) + '</p>';
        }
        eb += '</article>';
        arts.push(eb);
      });
      var tit = numeEtapa(et);
      if (et === '30') {
        // primul pas se vede; ceilalți pași din primele 30 de zile se deschid cu un clic
        var corp30 = arts[0] + (arts.length > 1 ? det('Încă ' + unit(arts.length - 1, 'pas', 'pași', 'de pași') + ' în primele 30 de zile', arts.slice(1).join(''), false, 'rg-det-etapa') : '');
        h += '<div class="rg-etapa-b"><h3 class="rg-h3 rg-etapa-t">' + esc(tit) + '<span>' + esc(ore(oreT)) + ' de lucru în etapă</span></h3>' + corp30 + '</div>';
      } else {
        h += '<div class="rg-etapa-b">' + etapaDet(et, tit + ' · ' + ore(oreT) + ' de lucru în etapă', arts.join('')) + '</div>';
      }
    });
    // după 90 de zile: doar următorii trei pași, cu o frază pentru rest; ordinea nu e o promisiune
    var dupa90 = grupe('peste_90');
    if (dupa90.length) {
      var d9 = '<p class="rg-mic">Următorii pași, în ordine:</p><ol class="rg-dupa90">';
      dupa90.slice(0, 3).forEach(function (x) {
        var c = continutPas(M, x.s);
        d9 += '<li><strong>' + esc(c.titlu) + '</strong><span class="rg-mic"> · ' + esc(saptamaniDe(x.rp[0].sapt_de, x.rp[x.rp.length - 1].sapt_pana)) + ', circa ' + esc(oreInt(oreGrup(x.rp, 'lo'), oreGrup(x.rp, 'hi'))) + '</span>' + (ordinePas(M, x.s) ? '<br><span class="rg-mic">' + esc(ordinePas(M, x.s)) + '</span>' : '') + '</li>';
      });
      d9 += '</ol>';
      var rest = dupa90.length - 3;
      var tot = n0(plan.total_sapt);
      d9 += '<p class="rg-mic">' + (rest > 0 ? 'Mai sunt ' + esc(unit(rest, 'pas', 'pași', 'de pași')) + ' pe listă, în aceeași logică. ' : '') +
        'Toată lista ar însemna circa ' + esc(tot <= 26 ? saptamani(Math.round(tot)) : luni(Math.round(tot / 4.33))) + ' de lucru la ' + esc(ore(n0(plan.ore_sapt) || 5)) + ' pe săptămână' + (M.specialist ? ', cu un specialist sau un om desemnat' : ', dacă construiești singur') + '. Ia-o ca pe o ordine de lucru; după primele 90 de zile planul se reface cu ce ai învățat.</p>';
      h += '<div class="rg-etapa-b">' + etapaDet('peste_90', numeEtapa('peste_90') + ' · ' + unit(dupa90.length, 'pas', 'pași', 'de pași'), d9) + '</div>';
    }
    h += blocReluare(M);
    var d = M.rez.durata || {};
    if (d.primele_3 && d.primele_3.procese && d.primele_3.procese.length) {
      h += '<p class="rg-mic">Primele ' + esc(d.primele_3.procese.length) + ' automatizări, ' + (M.specialist ? 'construite de un specialist sau de un om desemnat' : 'construite de tine') + ', cer circa ' + esc(saptInt(d.primele_3.saptamani.lo, d.primele_3.saptamani.hi)) + ' la ' + esc(ore(n0(plan.ore_sapt) || 5)) + ' pe săptămână. Costurile sunt în secțiunea despre costuri.</p>';
    }
    return sec('plan', '6', 'Ordinea și planul pe 30, 60 și 90 de zile', intro, h);
  }
  // ce nu intră în plan: de măsurat două săptămâni și de reluat la următorul diagnostic
  var MOTIV_RELUARE = {
    fara_recuperare: 'orele de construcție nu se recuperează în doi ani',
    recuperare_peste_52_sapt: 'se recuperează abia peste un an',
    dependenta_neindeplinita: 'depinde de o activitate care nu e încă în plan'
  };
  function blocReluare(M) {
    var plan = M.rez.plan || {}, h = '';
    var dm = plan.de_masurat || [], dr = plan.de_reluat || [];
    if (dm.length) {
      h += '<p><strong>De măsurat două săptămâni înainte de decizie:</strong> ' + esc(listaTxt(dm.map(function (x) { return '«' + cap1(numeProces(M, x.proces)) + '»'; }))) + '. Se întorc repede în estimarea intermediară, dar nu și în cea prudentă; după măsurare hotărăști.</p>';
    }
    if (dr.length) {
      h += '<p class="rg-mic"><strong>De reluat la următorul diagnostic:</strong> ' + esc(listaTxt(dr.map(function (x) { return '«' + cap1(numeProces(M, x.proces)) + '» (' + (MOTIV_RELUARE[x.motiv] || '') + ')'; }))) + '.</p>';
    }
    return h;
  }

  /* ------------------------------------------------------------------ 7. ce ai putea construi + simulator */
  function sIdei(M) {
    var li = M.rez.loc_idei || { idei: [], total_idei: 0, incap: {}, ore_eu_90_zile: {} };
    var h = '';
    var intro = 'Ideile pe care le tot amâni au nevoie de ore. Aici le punem lângă orele pe care primele automatizări le-ar elibera la tine în primele 90 de zile după ce intră în funcțiune.';
    if (!li.total_idei) {
      h += '<p class="rg-nota">N-ai bifat nicio idee amânată, deci nu avem ce așeza lângă orele eliberate. Dacă te gândești la ceva ce vrei să pornești, adaugă-l la discuția individuală.</p>';
    } else {
      var d = li.ore_eu_90_zile || {};
      if (n0(d.prudent) || n0(d.intermediar)) h += '<p>Orele care s-ar elibera la tine în fereastra de 90 de zile: <strong>circa ' + esc(ore(n0(d.prudent))) + '</strong> în estimarea prudentă și <strong>circa ' + esc(ore(n0(d.intermediar))) + '</strong> în cea intermediară. Din ' + esc(unit(li.total_idei, 'idee', 'idei', 'de idei')) + ', ' + esc(nr(li.incap.prudent || 0, 0)) + ' încap în estimarea prudentă și ' + esc(nr(li.incap.intermediar || 0, 0)) + ' în cea intermediară, începând cu cele mai mici.</p>';
      if (!n0(d.prudent) && !n0(d.intermediar)) {
        h += '<p class="rg-nota">Nicio automatizare din primele 90 de zile nu eliberează ore la tine, așa că nicio idee nu „încape” încă. Ideile rămân pe listă, iar prima mișcare din plan e cea care le poate face loc.</p>';
      }
      var rows = li.idei.map(function (x) {
        var o = g(K, 'oportunitati.' + x.id, {});
        return { c: [o.nume || eticheta('idei', x.id), oreInt(x.ore.lo, x.ore.hi), H(x.incape_prudent ? '<span class="rg-da">încape</span>' : '<span class="rg-nu">nu încape</span>'), H(x.incape_intermediar ? '<span class="rg-da">încape</span>' : '<span class="rg-nu">nu încape</span>')] };
      });
      h += tabel('Ideile tale și orele de care ar avea nevoie', ['Ideea', { t: 'Ore necesare', num: 1 }, 'Estimare prudentă', 'Estimare intermediară'], rows);
      h += '<p class="rg-mic">Necesarul de ore e o ipoteză de lucru, fără sursă publică. Ideile se încarcă în ordinea mărimii, de la cea mai mică.</p>';
      h += '<div class="rg-idei">';
      li.idei.forEach(function (x) {
        var o = g(K, 'oportunitati.' + x.id, null);
        if (!o) { return; }
        h += '<article class="rg-idee"><h4>' + esc(o.nume) + '</h4><p>' + esc(o.ce_face_departamentul) + '</p><p><strong>Rămâne la tine:</strong> ' + esc(o.ce_ramane_la_tine) + '</p><p><strong>Primul pas:</strong> ' + esc(o.primul_pas) + '</p><p class="rg-mic"><strong>Ce primești:</strong> ' + esc(o.livrabil) + '</p></article>';
      });
      h += '</div>';
    }
    var sim = simulator(M);
    if (!li.total_idei && !sim) { return sec('idei', '7', 'Ce ai putea construi', intro, h); }
    return sec('idei', '7', 'Ce ai putea construi', intro, det('Deschide ideile' + (sim ? ' și simulatorul' : ''), h + sim));
  }
  function simulator(M) {
    var cp = M.rez.cereri_pierdute || {};
    if (!cp.aplicabil) { return ''; }
    var vc = esteNr(M.r.val_client) ? M.r.val_client : null;
    var h = '<div class="rg-sim" data-sim data-pierdute="' + esc(cp.pierdute_luna.mid) + '" data-val="' + esc(vc == null ? '' : vc) + '"><h3 class="rg-h3">Simulator: cereri care nu se mai pierd</h3>';
    h += '<p>Ai spus că din 10 cereri, ' + esc(nr(cp.pierdute10, 0)) + ' rămân fără răspuns sau fără revenire. La volumul tău, asta înseamnă circa <strong>' + esc(nr(cp.pierdute_luna.mid, 0)) + ' cereri pe lună</strong>' + (vc != null ? ', iar un client nou valorează în medie ' + esc(lei(vc)) + ' în primul an' : '') + '.</p>';
    h += '<label class="rg-sim-l" for="rg-sim-in">Dacă răspunzi la toate, din 10 cereri recuperate, câte ar deveni clienți?</label>';
    h += '<div class="rg-sim-r"><input id="rg-sim-in" type="range" min="0" max="10" step="1" value="0" aria-describedby="rg-sim-o"><output id="rg-sim-o" for="rg-sim-in" aria-live="polite"><strong data-sim-n>0</strong> din 10</output></div>';
    h += '<p class="rg-sim-res" data-sim-res>La 0 din 10, nu apare niciun client nou. Mută glisorul ca să vezi ordinul de mărime.</p>';
    h += '<p class="rg-mic"><strong>Simulare, nu prognoză.</strong> Nu intră în niciun total din raport, nu e timp economisit și nu e promisiune. Câte cereri devin clienți depinde de ofertă, de preț și de cât de repede răspunzi.</p></div>';
    return h;
  }
  function simText(pierdute, val, d) {
    var rec = pierdute * d / 10;
    if (MO && MO.simulare) {
      var s = MO.simulare(pierdute, d, val === '' || val == null ? null : Number(val));
      if (s && s.valida) { rec = s.cereri_recuperate_luna; }
    }
    if (d === 0) { return 'La 0 din 10, nu apare niciun client nou. Mută glisorul ca să vezi ordinul de mărime.'; }
    var t = 'La ' + d + ' din 10, ar însemna circa ' + (rec < 1 ? 'mai puțin de un client nou pe lună' : unit(Math.round(rec * 10) / 10 === Math.round(rec) ? rec : rec, 'client nou pe lună', 'clienți noi pe lună', 'de clienți noi pe lună').replace(/^(\d+),(\d)/, '$1,$2'));
    if (val !== '' && val != null && Number(val) > 0) { t += ', adică o valoare de circa ' + lei(rec * Number(val)) + ' adusă în primul an, pentru fiecare lună de cereri recuperate'; }
    return t + '. Simulare, nu prognoză.';
  }

  /* ------------------------------------------------------------------ 8. riscuri, date, reguli */
  var AVERT = {
    plafon_capacitate: 'Orele declarate depășeau ce încape într-o firmă de mărimea ta, așa că cifrele au fost reduse proporțional. Verifică volumele și duratele.',
    plafon_ore_eu: 'Orele puse pe tine depășeau 60 pe săptămână, așa că cifrele au fost reduse. Verifică ce activități faci tu cu adevărat.',
    castig_mic: 'Câștigul estimat e mic. Citește raportul ca pe o hartă, nu ca pe un motiv să cumperi ceva.',
    costuri_implicite: 'Nu ai dat costurile lunare sau ai trecut „nu știu”, așa că valoarea orei vine dintr-un reper de lucru. Dacă le dai, cifrele în lei se schimbă proporțional; orele rămân la fel.',
    procese_fara_volum: 'Pentru unele activități nu ai dat volumul. Sunt listate separat, cu motivul, și nu intră în ore.',
    peste_reper_masurat_din_ore_totale: 'Estimarea intermediară trece de 6% din orele totale ale firmei, peste ce au măsurat studiile reale cu AI generativ (1-6%). Citește cifrele ca pe o limită de sus.',
    eliberat_peste_20pct_din_capacitate: 'Timpul eliberat depășește 20% din capacitatea de ore a firmei. Merită să verifici declarația înainte să te bazezi pe cifră.',
    posibila_suprapunere: 'Două dintre activități pot număra aceleași ore.',
    ore_comune_numarate_o_data: 'Întrebările despre stadiul comenzii sunt o parte din mesajele cu clienții, așa că orele lor comune sunt numărate o singură dată.',
    ore_patron_la_costul_echipei: 'Ai spus că n-ai angaja pe nimeni pentru munca ta, așa că orele tale sunt socotite la costul orei echipei.',
    pregatire_pe_valori_implicite: 'Nu ai răspuns la întrebările despre informații, proceduri și AI, așa că pregătirea firmei e socotită pe valori neutre. Pe baza lor nu propunem o fundație generală.',
    marime_mare_ordin_de_marime: 'La o firmă de peste 50 de oameni, cifrele sunt ordine de mărime. Măsoară două săptămâni înainte de orice decizie.',
    constructie_de_specialist: 'De la 21 de oameni, construcția e a unui specialist sau a unui om desemnat, la 15 ore pe săptămână, iar efortul crește cu mărimea firmei.',
    recrutare_ai_act_risc_ridicat: 'Selecția de candidați cu AI e considerată cu risc ridicat în AI Act. Folosește AI doar pentru programări și confirmări, nu pentru triaj de CV-uri. De confirmat cu un avocat.',
    verificare_umana_obligatorie: 'Rezultatul trece prin verificarea unui om înainte să plece.',
    date_sanatate_gdpr_art9: 'Datele de sănătate sunt categorie specială (art. 9 GDPR): se discută cu un avocat înainte de orice AI generalist.',
    date_minori: 'Datele copiilor au reguli stricte de protecție. Se confirmă cu un avocat înainte de orice AI.',
    spalare_bani_entitate_raportoare: 'Agențiile imobiliare pot fi entități raportoare pentru prevenirea spălării banilor. Se confirmă cu un specialist ce ai de raportat.',
    retragere_14_zile: 'La comerțul online, dreptul de retragere în 14 zile și informarea despre el se confirmă cu un avocat.',
    alergeni_haccp: 'Alergenii și regulile HACCP rămân verificate de un om; AI-ul nu confirmă conținutul unui preparat.',
    documente_cu_raspundere_tehnica: 'Documentele cu răspundere tehnică se semnează de omul autorizat; AI-ul pregătește, nu semnează.'
  };
  var NICIODATA = [
    'Parole, coduri de acces, chei de conectare și datele cardurilor. Un instrument are nevoie de acces limitat, nu de parola ta.',
    'Datele personale ale clienților în programe pe care nu le-ai citit (cine le vede, unde sunt păstrate, dacă furnizorul le folosește mai departe). Alege instrumente cu setări de confidențialitate clare și informează clienții.',
    'Documente cu secrete comerciale, liste de prețuri nepublice sau contracte în versiuni gratuite ale asistenților AI, fără să fi verificat setările de confidențialitate.',
    'Decizia finală: prețul unei oferte, o reducere, un contract, o concediere, o reclamație. AI-ul pregătește, tu hotărăști.',
    'Trimiterea unui mesaj către o persoană reală fără ca un om să-l fi citit, cel puțin până ai trecut prin zeci de cazuri verificate.'
  ];
  function sRiscuri(M) {
    var rez = M.rez, h = '';
    var sec_ = g(K, 'sectoare.' + M.sector, null);
    var av = [];
    (rez.avertismente || []).forEach(function (a) {
      var t = AVERT[a.cheie];
      if (!t) { return; }
      if (a.sector && sec_ && sec_.reglementari && sec_.reglementari.length) { return; }
      if (a.cheie === 'posibila_suprapunere' && a.perechea) { t = 'Activitatea «' + numeProces(M, a.perechea[0]) + '» și «' + numeProces(M, a.perechea[1]) + '» pot număra aceleași ore, deci cifra lor adunată poate fi puțin mare.'; }
      if (a.cheie === 'verificare_umana_obligatorie' && a.proces) { t = 'Pentru «' + numeProces(M, a.proces) + '» riscul e ridicat: orice rezultat trece prin verificarea unui om înainte să plece.'; }
      if (av.indexOf(t) < 0) { av.push(t); }
    });
    if (sec_) {
      h += '<h3 class="rg-h3">Reguli pentru domeniul tău: ' + esc(jos1(numeSector(M.sector))) + '</h3>';
      if (sec_.reglementari && sec_.reglementari.length) { h += '<h4 class="rg-h4">Reglementări de care să ții cont</h4>' + ul(sec_.reglementari) + '<p class="rg-mic">Sunt informări, nu consultanță juridică. Le confirmi cu contabilul sau cu avocatul înainte să le aplici.</p>'; }
      if (sec_.nu_automatiza && sec_.nu_automatiza.length) { h += '<h4 class="rg-h4">Ce nu automatizezi în domeniul tău</h4>' + ul(sec_.nu_automatiza); }
    }
    if (av.length) { h += '<h3 class="rg-h3">Ce trebuie verificat în cifre și în proces</h3>' + ul(av, 'rg-av'); }
    h += det('Ce nu dai niciodată unui AI', ul(NICIODATA));
    h += det('Cum păstrezi controlul', ul([
      'Până decizi altfel, orice mesaj către un client trece prin aprobarea ta.',
      'Fiecare automatizare lasă un jurnal: ce a primit, ce a produs și când.',
      'Începi cu 10 cazuri reale în paralel cu munca de mână și treci la mai mult doar după ce greșelile sunt notate.',
      'Ai un buton de oprire: știi unde se oprește fiecare automatizare și cine o oprește când tu lipsești.'
    ]));
    return sec('riscuri', '8', 'Riscuri, date și reguli', 'Reglementările și ce e de verificat sunt la vedere; restul se deschide cu un clic.', h);
  }

  /* ------------------------------------------------------------------ 9. metoda */
  var CRESTE = {
    durata_proceselor: function (M, x) { return 'Dă durata reală a unei repetări pentru: ' + listaTxt((x.procese || []).map(function (i) { return '«' + numeProces(M, i) + '»'; })) + '. Acum folosim un reper de lucru.'; },
    volum_exact: function (M, x) { return 'Numără volumul exact, nu pe interval, pentru: ' + listaTxt((x.procese || []).map(function (i) { return '«' + numeProces(M, i) + '»'; })) + '.'; },
    cost_eu: function () { return 'Spune cât ar costa lunar, cu taxe, cineva care să facă ce faci tu. Acum folosim un reper de lucru.'; },
    cost_om: function () { return 'Spune cât costă lunar, cu taxe, omul din echipă care face cele mai multe dintre activități.'; },
    campuri_lipsa: function (M, x) {
      var nume = { directie: 'cât de des te gândești la direcția firmei', ai: 'cât folosești AI azi', extern: 'ce plătești în afara firmei', idei: 'ideile amânate', frane: 'ce te oprește', info_loc: 'unde stau informațiile', proceduri: 'procedurile scrise', scop: 'ce vrei de la firmă', opriri: 'ce se oprește dacă lipsești', incidente: 'ce s-a întâmplat în ultimul an' };
      var l = (x.campuri || []).map(function (k) { return nume[k]; }).filter(Boolean);
      return l.length ? 'Răspunde la întrebările opționale rămase: ' + listaTxt(l) + '.' : 'Răspunde la întrebările opționale rămase.';
    },
    alege_procese: function () { return 'Alege măcar două-trei activități repetitive, cu volumul și durata lor.'; },
    verifica_orele_declarate: function () { return 'Verifică orele declarate: depășeau ce încape într-o săptămână de lucru.'; }
  };
  function sMetoda(M) {
    var rez = M.rez, r = M.r, h = '';
    var pre = rez.pregatire || {};
    var co = M.cost || {};
    h += '<h3 class="rg-h3">Formulele, cu cifrele tale</h3><ol class="rg-formule">';
    h += '<li><strong>Ore pe săptămână</strong> = volum × minute ÷ 60. Pentru volume lunare, se împarte și la 4,33. Dacă ai dat un interval de volum, folosim mijlocul lui pentru intermediar și optimist, și capătul de jos pentru prudent.</li>';
    h += '<li><strong>Ore eliberate, brute</strong> = ore pe săptămână × procentul preluabil × cât se mai face de mână × factorul de pregătire. Procentele cu încredere C sau ipoteză au plafon de 25% (prudent), 35% (intermediar) și 50% (optimist). La fluxurile cu reguli fixe (comenzi, programări, facturi emise, încasări), unde programul execută pasul fără să scrie ceva nou, plafonul e 30%, 45% și 60% (ipoteză). Nu există măsurători publice pentru aceste fluxuri. Plafonul e alegerea noastră; măsoară două săptămâni. Factorul de pregătire crește liniar de la 0,7 (scor 35 sau mai puțin) la 1 (scor 65 sau mai mult). Apoi se aplică factorul de realizare după mărimea firmei: 1 până la 20 de oameni, 0,8 la 21-50, 0,6 la 51-250 și 0,4 peste 250 (ipoteză de lucru)' + (M.rez.factor_realizare && M.rez.factor_realizare < 1 ? ', la tine ' + nr(M.rez.factor_realizare, 1) : '') + '. Pregătirea ta: ' + (esteNr(pre.scor) ? esc(nr(pre.scor, 0)) + ' din 100, deci factorul ' + esc(nr(n0(pre.factor), 3)) : 'necalculată') + ' (' + esc(['info_loc', 'proceduri', 'ai'].map(function (k) {
      var et = { info_loc: 'informații', proceduri: 'proceduri', ai: 'AI' }[k];
      return et + ': ' + ((pre.implicite || []).indexOf(k) >= 0 ? 'nu am întrebat, valoare neutră' : jos1(eticheta(k, pre.valori && pre.valori[k])));
    }).join('; ')) + ').</li>';
    h += '<li><strong>Ore eliberate, nete</strong> (cele din tot raportul) = brut × (1 - rezerva de verificare umană) - întreținerea pe săptămână, cel puțin 0. Rezerva e de 10% la risc 2 sau 3 și de 5% la risc 1 (ipoteze); la mesaje procentul include deja verificarea, deci rezerva e 0. Întreținerea pe lună e 1-3 ore după complexitate, înmulțită cu 0,5 când munca se face în parte pe programe și cu 0,25 când merge deja pe programe, plus o oră la fiecare 1.000 de elemente pe lună (ipoteze).</li>';
    h += '<li><strong>Echivalent în valoarea timpului</strong> = ore nete eliberate × valoarea orei × 4,33 pentru o lună. Nu e numerar economisit. Valoarea orei: ' + (M.solo ? esc(lei(n0(co.eu))) + ' pentru tine' : esc(lei(n0(co.eu))) + ' pentru tine și ' + esc(lei(n0(co.om))) + ' pentru echipă') + ' (' + (co.implicit ? 'reper de lucru' : 'din costurile tale lunare ÷ 150 de ore efective pe lună') + ').</li>';
    h += '<li><strong>Recuperarea în ore</strong> = ore de construcție ÷ (ore nete eliberate pe săptămână - instrumentele convertite în ore). Instrumentele (lei pe lună) se împart la 4,33 și la valoarea orei activității: la capătul de sus în estimarea prudentă, la mijloc în cea intermediară. Instrumentele comune se plătesc o singură dată: automatizările recomandate se iau în ordinea scorului, prima suportă platforma, iar următoarele doar costul în plus; același calcul folosește clasele, recuperarea și afișarea. Locurile plătite la fiecare instrument depind de munca făcută: ore declarate pe activitate ÷ 15, cel mult câte permite mărimea firmei.</li>';
    h += '<li><strong>Recuperarea în lei, cu specialist</strong> (doar informativă) = costul mijlociu al specialistului ÷ (echivalentul în valoarea timpului, net - instrumente), pe lună, în scenariul prudent.</li>';
    h += '<li><strong>Câștig mic</strong>: ore nete intermediare sub 1,5 pe săptămână și nicio automatizare din clasa „Începe cu ea”. Între 1,5 și 4 ore câștigul e modest: raportul rămâne normal, cu plan doar pentru ce se recuperează, iar dacă nimic nu se recuperează repede, planul are pași fără automatizare. Când pentru jumătate sau mai multe dintre activități nu avem volumul, sau când coordonarea și activitățile fără volum ocupă peste jumătate din ore, nu declarăm câștig mic: spunem că încă nu se poate judeca.</li>';
    h += '<li><strong>Nu merită acum</strong>: ore nete intermediare sub 0,5 pe săptămână sau fără recuperare în doi ani. Activitățile cu incident documentat fac excepție de la regula de 0,5 ore.</li>';
    h += '<li><strong>Mărimea firmei</strong>: efortul de construcție se înmulțește cu 1 până la 20 de oameni, 1,25 la 21-50, 2 la 51-250 și 3 peste 250. De la 21 de oameni construiește un specialist sau un om desemnat, la 15 ore pe săptămână; de la 51, cifrele sunt ordine de mărime (ipoteze).</li>';
    h += '<li><strong>Clasa „Începe cu ea”</strong>: cel mult trei automatizări cu scor de prioritate de cel puțin 30, cu orele de construcție recuperate în cel mult 39 de săptămâni în estimarea intermediară și în cel mult 104 în cea prudentă. Ce trece doar de pragul intermediar are nevoie de două săptămâni de măsurare înainte de decizie. Pragurile sunt judecăți de lucru, nu rezultate măsurate. Fără recuperare în aceste praguri apare doar automatizarea cu un incident documentat, pentru siguranță.</li>';
    h += '<li><strong>Planul</strong> cuprinde doar automatizările care își recuperează orele în mai puțin de 52 de săptămâni în estimarea intermediară și ce depinde de ele. Restul apar ca „de reluat la următorul diagnostic”. Dacă orele declarate depășesc capacitatea firmei de peste două ori, planul începe cu verificarea cifrelor și nu are automatizări.</li>';
    h += '<li><strong>Prioritatea</strong> (0-100) adună zece componente: impact economic, timp, ce preia de la tine, creștere, complexitate, cost, urgență justificată, calitatea informațiilor, risc și recuperare.</li></ol>';
    h += '<p class="rg-nota"><strong>Limitele datelor.</strong> Procentele de preluare din scenarii sunt ipoteze de lucru, sprijinite pe studii, nu rezultate măsurate la firma ta. Nu avem cifre publicate, pentru firme mici din România, despre cât timp se pierde căutând informații sau despre cât scade șansa de a transforma o cerere dacă răspunsul întârzie. Studiile din alte țări arată direcția, nu mărimea, așa că cifrele din raport sunt estimări pe răspunsurile tale.</p>';

    var ex = M.procese.filter(function (p) { return p.recomandat && p.id !== 'k_coordonare'; }).sort(function (a, b) { return b.ore_sapt.mid - a.ore_sapt.mid; })[0];
    if (ex) {
      var pr = proc(ex.id, M.sector);
      h += '<p class="rg-exemplu-calc"><strong>Un exemplu din răspunsurile tale, «' + esc(numeProces(M, ex.id)) + '»:</strong> ' + (ex.volum.exact ? esc(nr(ex.volum.mid, 0)) + ' ' + esc(deN(ex.volum.mid, pr.unitate_pl || 'unități')) : 'între ' + esc(nr(ex.volum.lo, 0)) + ' și ' + esc(nr(ex.volum.hi, 0)) + ' ' + esc(deN(ex.volum.hi, pr.unitate_pl || 'unități')) + ' (calculăm cu mijlocul, ' + esc(nr(ex.volum.mid, 0)) + ')') + (ex.volum.perioada === 'luna' ? ' pe lună' : ' pe săptămână') + ' × ' + esc(minute(ex.minute.valoare)) + ' ÷ 60' + (ex.volum.perioada === 'luna' ? ' ÷ 4,33' : '') + ' = ' + esc(ore(ex.ore_declarate_sapt.mid)) + ' pe săptămână. Procentele folosite: ' + esc(nr(ex.pct.valoare.prudent, 0)) + '% prudent, ' + esc(nr(ex.pct.valoare.intermediar, 0)) + '% intermediar, ' + esc(nr(ex.pct.valoare.optimist, 0)) + '% optimist. Rezultat: ' + esc(ore(ex.eliberat.prudent.total)) + ' prudent, ' + esc(ore(ex.eliberat.intermediar.total)) + ' intermediar, ' + esc(ore(ex.eliberat.optimist.total)) + ' optimist, pe săptămână.</p>';
    }
    if (M.procese.length) {
      var rows = M.procese.map(function (p) {
        var pr2 = proc(p.id, M.sector);
        return { c: [numeProces(M, p.id), (p.id === 'k_coordonare' ? nr(p.volum.mid, 0) + ' ore' : (p.volum.exact ? nr(p.volum.mid, 0) : nr(p.volum.lo, 0) + '-' + nr(p.volum.hi, 0)) + ' ' + (p.volum.perioada === 'luna' ? 'pe lună' : 'pe săpt.')), p.id === 'k_coordonare' ? '-' : minute(p.minute.valoare) + (p.minute.de_la_om ? ' (ale tale)' : ' (reper)'), nrOre(p.ore_declarate_sapt.mid), nr(p.pct.valoare.prudent, 0) + ' / ' + nr(p.pct.valoare.intermediar, 0) + ' / ' + nr(p.pct.valoare.optimist, 0), p.pct.incredere === 'ipoteza' ? 'ipoteză' : p.pct.incredere] };
      });
      h += tabel('Ce intră în calcul pentru fiecare activitate', ['Activitatea', { t: 'Volum declarat', num: 1 }, { t: 'Minute pe repetare', num: 1 }, { t: 'Ore declarate pe săpt.', num: 1 }, { t: '% prudent / intermediar / optimist', num: 1 }, 'Încrederea în procent'], rows);
    }

    var declarat = [], reper = [], ipoteze = [];
    if (M.sector) { declarat.push('domeniul: ' + jos1(numeSector(M.sector))); }
    if (r.marime || M.intrare.marime) { declarat.push('mărimea firmei: ' + jos1(marimeTxt(r.marime || M.intrare.marime))); }
    M.procese.forEach(function (p) {
      if (p.id === 'k_coordonare') { declarat.push('orele de coordonare: ' + ore(p.volum.mid) + ' pe săptămână'); return; }
      declarat.push('«' + numeProces(M, p.id) + '»: volum ' + (p.volum.exact ? 'exact' : 'pe interval') + (p.minute.de_la_om ? ', durată dată de tine' : '') + (p.cine_implicit ? '' : ', făcută de ' + (p.cine === 'eu' ? 'tine' : p.cine === 'echipa' ? 'echipă' : 'amândoi')));
      if (!p.minute.de_la_om) { reper.push('durata unei repetări la «' + numeProces(M, p.id) + '»: ' + minute(p.minute.valoare) + ' (reper de lucru)'); }
      if (p.cine_implicit) { reper.push('cine face «' + numeProces(M, p.id) + '»: împărțit în mod egal (n-ai ales)'); }
    });
    [['opriri', 'ce s-ar opri dacă lipsești'], ['incidente', 'ce s-a întâmplat în ultimul an'], ['idei', 'ideile amânate'], ['frane', 'ce te oprește'], ['extern', 'ce dai altora']].forEach(function (x) { if ((r[x[0]] || []).length) { declarat.push(x[1]); } });
    if (r.directie) { declarat.push('cât de des te gândești la direcția firmei'); }
    if (r.ai) { declarat.push('cât folosești AI azi'); }
    if ((M.rez.nemasurate || r.nemasurate || []).length) { declarat.push('activități bifate, dar nemăsurate, fără ore în totaluri: ' + listaTxt((M.rez.nemasurate || r.nemasurate).map(function (i) { return '«' + numeProces(M, i) + '»'; }))); }
    if (esteNr(r.cost_om) || esteNr(r.cost_eu)) { declarat.push('costurile lunare, în intervalul ales'); }
    if (r.cost_eu_nimeni || co.eu_la_cost_echipa) { declarat.push('n-ai angaja pe nimeni pentru munca ta: orele tale sunt la costul orei echipei'); }
    if (co.implicit_eu) { reper.push('valoarea orei tale: ' + lei(n0(co.eu)) + ' (reper de lucru pe treaptă)'); }
    if (!M.solo && co.implicit_om) { reper.push('valoarea orei echipei: ' + lei(n0(co.om)) + ' (reper de lucru pe treaptă)'); }
    (pre.implicite || []).forEach(function (k) { reper.push('la «' + ({ info_loc: 'unde stau informațiile', proceduri: 'procedurile scrise', ai: 'folosirea AI' }[k] || k) + '» nu avem răspuns, deci am pus o valoare neutră'); });
    ipoteze = [
      'procentele de preluare pe fiecare activitate: doar unele au sursă independentă, restul sunt judecăți de lucru (vezi tabelul și sursele)',
      'orele de construcție (8-100 pe automatizare, după complexitate), înmulțirea cu 1,5-2 pentru cine construiește singur și înmulțirea cu 1, 1,25, 2 sau 3 după mărimea firmei',
      'rezerva de verificare umană: 10% la risc 2 sau 3, 5% la risc 1',
      'plafonul procentelor fără sursă măsurată: 25%, 35% și 50% la munca asistată de AI, 30%, 45% și 60% la fluxurile cu reguli fixe (comenzi, programări, facturi emise, încasări)',
      'tariful unui specialist: 150-320 de lei pe oră, estimare de piață',
      'întreținerea: 1-3 ore pe lună pe automatizare, scăzută când munca merge deja pe programe și crescută la volume mari',
      'factorul de realizare după mărimea firmei (1, 0,8, 0,6, 0,4)',
      (M.specialist ? 'cele ' + ore(n0(g(rez, 'plan.ore_sapt', 15)) || 15) + ' pe săptămână ale unui specialist sau ale unui om desemnat' : 'cele ' + ore(n0(g(rez, 'plan.ore_sapt', 5)) || 5) + ' pe săptămână pe care le poți dedica'),
      'numărul de locuri plătite la instrumente: ore pe activitate ÷ 15, cel mult cât permite mărimea firmei',
      'cursul: ' + nr(n0(g(rez, 'instrumente.curs.EUR', 5.35)), 2) + ' lei pentru un euro și ' + nr(n0(g(rez, 'instrumente.curs.USD', 4.6)), 2) + ' pentru un dolar (cel din dolari e estimat)'
    ];
    h += '<h3 class="rg-h3">Ce ai declarat, ce e reper, ce e ipoteză</h3><div class="rg-trei"><div><h4 class="rg-h4">Declarat de tine</h4>' + ul(declarat.slice(0, 14)) + '</div><div><h4 class="rg-h4">Reper de lucru</h4>' + (reper.length ? ul(reper) : '<p class="rg-mic">Nu a fost nevoie de repere în locul răspunsurilor tale.</p>') + '</div><div><h4 class="rg-h4">Ipoteză</h4>' + ul(ipoteze) + '</div></div>';

    var inc = rez.incredere || {};
    var nv = NIVEL_INCREDERE[inc.nivel];
    h += '<h3 class="rg-h3">Cât de sigure sunt cifrele</h3><p>Nivel de încredere: <strong>' + esc(nv ? nv.et : 'necalculat') + '</strong>' + (esteNr(inc.scor) ? ', scor ' + esc(nr(inc.scor, 0)) + ' din 80' : '') + '. ' + esc(nv ? nv.expl : '') + ' Scorul măsoară cât din rezultat vine din cifrele tale, nu cât de adevărați sunt coeficienții; de aceea nu trece de 80.</p>';
    var cr = (inc.ce_ar_creste_precizia || []).map(function (x) { var f = CRESTE[x.cheie]; return f ? f(M, x) : ''; }).filter(Boolean);
    if (cr.length) { h += '<h4 class="rg-h4">Ce ar crește precizia</h4>' + ul(cr); }

    var ids = {};
    M.procese.forEach(function (p) { ((CO.procese[p.id] || {}).suport || []).forEach(function (i) { ids[i] = true; }); });
    var idl = Object.keys(ids).sort().filter(function (i) { return SURSE[i]; });
    h += '<h3 class="rg-h3">Surse</h3><p>Fiecare procent are o treaptă de încredere: <strong>A</strong>, ' + esc(INCREDERE_NUME.A) + '; <strong>B</strong>, ' + esc(INCREDERE_NUME.B) + '; <strong>C</strong>, ' + esc(INCREDERE_NUME.C) + '; <strong>ipoteză</strong>, ' + esc(INCREDERE_NUME.ipoteza) + '. Duratele de referință ale tuturor activităților sunt ipoteze: nu există minute publicate pe procese pentru firme mici din România.</p>';
    if (idl.length) { h += ul(idl.map(function (i) { return i + ': ' + SURSE[i]; }), 'rg-surse'); }
    var note = g(K, 'conectori.note_metoda', []) || [];
    if (note.length) { h += '<h4 class="rg-h4">Cum să citești raportul</h4>' + ul(note); }
    return sec('metoda', '9', 'Metodă: cum am calculat', 'Anexă: formulele, ce a venit de la tine, ce e reper și ce e ipoteză, ca să poți verifica sau contesta orice cifră. E închisă ca să nu lungească raportul.', det('Deschide anexa de metodă', h));
  }

  /* ------------------------------------------------------------------ 10. invitatia */
  var ZILE = [['luni', 'Luni'], ['marti', 'Marți'], ['miercuri', 'Miercuri'], ['joi', 'Joi'], ['vineri', 'Vineri']];
  var PARTI = [['dimineata', 'Dimineața (9-12)'], ['pranz', 'La prânz (12-14)'], ['dupamasa', 'După-amiaza (14-18)']];
  function selInterval(n) {
    var h = '<fieldset class="rg-int"><legend>Intervalul ' + n + (n === 1 ? ', cel preferat' : ', a doua variantă') + '</legend><label>Ziua<select name="zi' + n + '" required><option value="">Alege ziua</option>' +
      ZILE.map(function (z) { return '<option value="' + z[0] + '">' + z[1] + '</option>'; }).join('') + '</select></label><label>Partea zilei<select name="parte' + n + '" required><option value="">Alege</option>' +
      PARTI.map(function (z) { return '<option value="' + z[0] + '">' + z[1] + '</option>'; }).join('') + '</select></label></fieldset>';
    return h;
  }
  function linkProgramare(opt) {
    var l = opt && opt.linkProgramare;
    if (!l && root.DG && root.DG.config && root.DG.config.LINK_PROGRAMARE) { l = root.DG.config.LINK_PROGRAMARE; }
    return typeof l === 'string' && /^https:\/\/[^\s"'<>]+$/.test(l) ? l : '';
  }
  // mesajul de contact e același în raport și în email
  // aceeasi fraza ca in formular: sursa e continut.js (final.formular.cine_poate_contacta); textul de rezerva e doar plasa de siguranta
  var MESAJ_CONTACT = (K && K.final && K.final.formular && K.final.formular.cine_poate_contacta) || 'Marian sau Raluca te poate suna sau îți poate scrie o dată despre raport. Dacă nu vrei, răspunde «stop» la email.';
  var DESCRIERE_1LA1 = 'Discuția 1:1 e gratuită, cu cine dintre ei e disponibil, fără obligații. Unul dintre subiecte: dacă Academia de Dirijori ți se potrivește.';
  function sInvitatie(M) {
    var opt = M.opt, h = '';
    h += '<p class="rg-contact">' + esc(MESAJ_CONTACT) + '</p>';
    h += '<p>' + esc(DESCRIERE_1LA1) + '</p>';
    var lp = linkProgramare(opt);
    if (lp) { h += '<p><a class="rg-btn rg-btn-p" href="' + esc(lp) + '" target="_blank" rel="noopener noreferrer">Alege un interval în calendar</a></p><p class="rg-mic">Sau trimite două intervale preferate, iar noi te contactăm.</p>'; }
    h += '<form class="rg-cerere" data-cerere novalidate><p class="rg-form-t">Dacă vrei discuția, alege două intervale care ți se potrivesc. Ora exactă o stabilim împreună, pe emailul pe care ni l-ai dat.</p><div class="rg-doua">' + selInterval(1) + selInterval(2) + '</div>' +
      '<p class="rg-eroare" role="alert" data-eroare hidden></p><button type="submit" class="rg-btn rg-btn-p">Trimite cererea</button><p class="rg-mic">Cererea e opțională și nu schimbă nimic din raport.</p>' +
      '<p class="rg-ok" role="status" data-ok hidden></p></form>';
    return sec('discutie', '2', 'Discuția individuală', '', h);
  }

  /* ------------------------------------------------------------------ asamblare */
  var SECTIUNI = [
    ['rezumat', 'Rezumat executiv'], ['discutie', 'Discuția individuală'], ['economie', 'Tabloul economic'], ['automatizari', 'Fișele automatizărilor'],
    ['plan', 'Planul 30/60/90'], ['costuri', 'Costuri și recuperare'], ['departamente', 'Departamentele'], ['riscuri', 'Riscuri și reguli'],
    ['harta', 'Harta de prioritizare'], ['idei', 'Ce ai putea construi'], ['metoda', 'Metodă (anexă)']
  ];
  function capCit(t) {
    return String(t).replace(/«([a-zăâîșț])(?!top»)/g, function (m, c) { return '«' + c.toUpperCase(); })
      // formulari care nu se citesc: «circa sub o ora», «circa 0 ore», «pana la sub o ora»
      .replace(/\bcirca sub o oră/g, 'sub o oră').replace(/\bpână la sub o oră/g, 'sub o oră').replace(/\bcirca 0 ore/g, 'aproape nicio oră');
  }
  function html(r, rez, opt) {
    opt = opt || {};
    r = r || {};
    if (!rez && MO) { rez = MO.calculeaza(r); }
    rez = rez || {};
    var M = model(r, rez, opt);
    var out = '<div class="rg" data-raport>';
    out += '<div class="rg-bara" role="toolbar" aria-label="Acțiuni pentru raport"><button type="button" class="rg-btn" data-act="copiaza">Copiază linkul raportului</button><button type="button" class="rg-btn" data-act="tipareste">Tipărește / salvează PDF</button><span class="rg-stat" role="status" aria-live="polite" data-stat></span></div>';
    out += coperta(M);
    out += '<div class="rg-layout"><nav class="rg-toc" aria-label="Cuprins"><p class="rg-toc-t">Cuprins</p><ol>' + SECTIUNI.map(function (s, i) { return '<li><a href="#' + s[0] + '"><span>' + (i + 1) + '</span>' + esc(s[1]) + '</a></li>'; }).join('') + '</ol></nav>';
    out += '<main class="rg-main">' + sRezumat(M) + sInvitatie(M) + sEconomie(M) + sFise(M) + sPlan(M) + sCosturi(M) + sDepartamente(M) + sRiscuri(M) + sHarta(M) + sIdei(M) + sMetoda(M) + '</main></div>';
    out += '<footer class="rg-foot"><p>Raportul e calculat din răspunsurile tale, cu reguli fixe, fără model AI.</p><p class="rg-mic">Dirijor · dirijorai.com</p></footer>';
    out = capCit(out + '</div>');
    return M.sector === 'sanatate' ? K.pacientiHtml(out) : out;
  }

  /* ------------------------------------------------------------------ interactiuni */
  function deseneaza(container, r, rezultat, opt) {
    opt = opt || {};
    if (!container) { return; }
    container.innerHTML = html(r, rezultat, opt);
    var rootEl = container.querySelector('[data-raport]');
    if (!rootEl) { return; }
    rootEl.classList.add('rg-js');
    var stat = rootEl.querySelector('[data-stat]');
    function mesaj(t) { if (stat) { stat.textContent = t; setTimeout(function () { if (stat.textContent === t) { stat.textContent = ''; } }, 4000); } }

    // fise
    function seteaza(fisa, deschis) {
      fisa.setAttribute('data-deschis', deschis ? 'da' : 'nu');
      var b = fisa.querySelector('.rg-fisa-h');
      if (b) { b.setAttribute('aria-expanded', deschis ? 'true' : 'false'); }
    }
    var fise = [].slice.call(rootEl.querySelectorAll('.rg-fisa'));
    // doar fișa primei mișcări e deschisă; la tipărire se deschide tot
    var prima = fise.filter(function (f) { return f.getAttribute('data-prima') === 'da'; });
    fise.forEach(function (f) { seteaza(f, prima.length ? f.getAttribute('data-prima') === 'da' : f.getAttribute('data-clasa') === 'incepe'); });
    function deschideTot() {
      fise.forEach(function (f2) { seteaza(f2, true); });
      [].forEach.call(rootEl.querySelectorAll('details'), function (d) { d.open = true; });
    }
    if (root.addEventListener) { root.addEventListener('beforeprint', deschideTot); }
    rootEl.addEventListener('click', function (ev) {
      var t = ev.target;
      var b = t.closest ? t.closest('.rg-fisa-h') : null;
      if (b) { var f = b.closest('.rg-fisa'); seteaza(f, f.getAttribute('data-deschis') !== 'da'); return; }
      var a = t.closest ? t.closest('[data-act]') : null;
      if (!a) { return; }
      var act = a.getAttribute('data-act');
      if (act === 'deschide-fise') { fise.forEach(function (f2) { seteaza(f2, true); }); }
      if (act === 'inchide-fise') { fise.forEach(function (f2) { seteaza(f2, false); }); }
      if (act === 'tipareste') {
        deschideTot();
        if (root.print) { root.print(); }
      }
      if (act === 'copiaza') {
        var link = opt.linkRaport || (root.location ? root.location.href : '');
        if (root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText) {
          root.navigator.clipboard.writeText(link).then(function () { mesaj('Linkul raportului e copiat.'); }, function () { mesaj('Nu am putut copia. Copiază linkul din bara browserului.'); });
        } else { mesaj('Copiază linkul din bara browserului.'); }
      }
    });
    // simulator
    var sim = rootEl.querySelector('[data-sim]');
    if (sim) {
      var inp = sim.querySelector('input[type=range]');
      var n = sim.querySelector('[data-sim-n]');
      var res = sim.querySelector('[data-sim-res]');
      var p = Number(sim.getAttribute('data-pierdute')), val = sim.getAttribute('data-val');
      inp.addEventListener('input', function () {
        var d = Number(inp.value);
        n.textContent = String(d);
        res.textContent = simText(p, val, d);
      });
    }
    // cuprins activ
    if (root.IntersectionObserver) {
      var links = {};
      [].forEach.call(rootEl.querySelectorAll('.rg-toc a'), function (a) { links[a.getAttribute('href').slice(1)] = a; });
      var obs = new root.IntersectionObserver(function (ent) {
        ent.forEach(function (e) {
          if (e.isIntersecting) {
            Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
            if (links[e.target.id]) { links[e.target.id].setAttribute('aria-current', 'true'); }
          }
        });
      }, { rootMargin: '-20% 0px -70% 0px' });
      [].forEach.call(rootEl.querySelectorAll('.rg-sec'), function (s) { obs.observe(s); });
    }
    // cererea de discutie
    var form = rootEl.querySelector('[data-cerere]');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var er = form.querySelector('[data-eroare]'), ok = form.querySelector('[data-ok]');
        er.hidden = true; ok.hidden = true;
        var v = function (nm) { return form.elements[nm] ? form.elements[nm].value : ''; };
        var i1 = { zi: v('zi1'), parte: v('parte1') }, i2 = { zi: v('zi2'), parte: v('parte2') };
        if (!i1.zi || !i1.parte || !i2.zi || !i2.parte) { er.textContent = 'Alege ziua și partea zilei pentru ambele intervale.'; er.hidden = false; return; }
        if (i1.zi === i2.zi && i1.parte === i2.parte) { er.textContent = 'Cele două intervale sunt la fel. Alege unul diferit, ca să avem de unde alege.'; er.hidden = false; return; }
        var detaliu = { intervale: [i1, i2] };
        var fin = function () { ok.textContent = 'Am notat cele două intervale. Te contactăm pe emailul pe care l-ai dat, ca să stabilim ora.'; ok.hidden = false; };
        var esec = function (e) { er.textContent = e && e.message === 'fara_date' ? 'Cererea nu a plecat. Scrie-ne la contact@dirijorai.com și stabilim ora.' : 'Nu am putut trimite cererea acum. Încearcă din nou peste câteva minute.'; er.hidden = false; };
        try {
          if (typeof root.CustomEvent === 'function') { container.dispatchEvent(new root.CustomEvent('dg:cere-discutie', { detail: detaliu, bubbles: true })); }
          var rr = typeof opt.onCerere === 'function' ? opt.onCerere(detaliu) : null;
          if (rr && typeof rr.then === 'function') { rr.then(fin, esec); } else if (opt.previzualizare) { ok.textContent = 'Previzualizare: cererea nu se trimite nicăieri.'; ok.hidden = false; } else { fin(); }
        } catch (e) { esec(); }
      });
    }
  }

  api.capCit = capCit;
  api.html = html;
  api.mesajContact = MESAJ_CONTACT;
  api.descriere1la1 = DESCRIERE_1LA1;
  api.pasiFirma = pasiFirma;
  // logica blocajelor e una singura: raportul si ecranul de rezultat (rezultat.js) o folosesc pe aceeasi
  api.blocaj = {
    model: function (r, rez, opt) { return model(r, rez, opt); },
    dovadaB: dovadaB, titluB: titluB, poatiB: poatiB, inseamnaB: inseamnaB,
    dovada: function (M, b) { return dovadaB(M, b) || dovadaBlocaj(M, b, valoriLocuri(M)); }
  };
  api._intern.dovadaB = dovadaB; api._intern.titluB = titluB; api._intern.poatiB = poatiB; api._intern.inseamnaB = inseamnaB;
  api.deseneaza = deseneaza;
  api.sectiuni = SECTIUNI;
  api.simText = simText;

  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
  root.DG = root.DG || {};
  root.DG.raport = api;
})(typeof window !== 'undefined' ? window : globalThis);
