/* simulatoare.js - scenarii comerciale si de capacitate (docs/13, sectiunea 5).
 * Functii pure, fara DOM. Nimic precompletat: un camp gol inseamna scenariu incomplet.
 * Script clasic: window.DG.simulatoare si module.exports. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';

  var MAX_NR = 100000, MAX_LEI = 10000000;
  // camp -> maxim; min e mereu 0
  var TIPURI = {
    oferte: { nume: 'Cereri fără revenire', obligatorii: ['cereri', 'fara_pct', 'valoare', 'conversie_pct'], campuri: { cereri: MAX_NR, fara_pct: 100, valoare: MAX_LEI, conversie_pct: 100, marja_pct: 100, cost: MAX_LEI } },
    retentie: { nume: 'Clienți care pot reveni', obligatorii: ['clienti', 'revin_pct', 'valoare'], campuri: { clienti: MAX_NR, revin_pct: 100, valoare: MAX_LEI, marja_pct: 100, cost: MAX_LEI } },
    rezervari: { nume: 'Programări și rezervări ratate', obligatorii: ['ratate', 'recuperate_pct', 'valoare'], campuri: { ratate: MAX_NR, recuperate_pct: 100, valoare: MAX_LEI, marja_pct: 100, cost: MAX_LEI } },
    capacitate: { nume: 'Volum în plus cu orele eliberate', obligatorii: ['ore_unitate'], campuri: { ore_unitate: 1000, valoare: MAX_LEI, marja_pct: 100, cost: MAX_LEI } },
    // docs/17: nu intra in toate(); are propriul rezultat (S.simulari.productie)
    productie: { nume: 'Capacitatea de lucru', obligatorii: ['minute_acum', 'volum_zi', 'zile_luna', 'ore_zi'],
      campuri: { minute_acum: MAX_NR, minute_dupa: MAX_NR, volum_zi: MAX_NR, zile_luna: 31, ore_zi: 24, proiecte_active: MAX_NR, valoare_proiect: MAX_LEI, contractabile: MAX_NR, oameni: MAX_NR, marja_pct: 100, cost: MAX_LEI },
      optiuni: { blocaj: ['da', 'nu', 'nustiu'], scenariu: ['prudent', 'moderat', 'optimist'], mod: ['manual', 'partial', 'auto', 'nustiu'], activitate: null } }
  };
  // unitatea de lucru [una, mai multe]: intai activitatea, apoi domeniul
  var UNITATI_ACT = { f_clipuri: ['clip', 'clipuri'], m_postari: ['postare', 'postări'], v_oferte: ['ofertă', 'oferte'], a_comenzi: ['comandă', 'comenzi'], c_programari: ['programare', 'programări'] };
  var UNITATI_SECTOR = { comert_online: ['comandă', 'comenzi'], comert_fizic: ['comandă', 'comenzi'], horeca: ['comandă', 'comenzi'], productie: ['comandă', 'comenzi'],
    salon: ['programare', 'programări'], sanatate: ['programare', 'programări'], constructii: ['lucrare', 'lucrări'], cabinete: ['oră facturabilă', 'ore facturabile'],
    educatie: ['lecție', 'lecții'], imobiliare: ['tranzacție', 'tranzacții'] };
  function unitate(sector, activitate) {
    // la HoReCa omul face rezervari, nu programari
    if (sector === 'horeca' && activitate === 'c_programari') { return ['rezervare', 'rezervări']; }
    return UNITATI_ACT[activitate] || UNITATI_SECTOR[sector] || ['lucrare', 'lucrări'];
  }
  function numeTip(tip, sector) { return tip === 'rezervari' && sector === 'horeca' ? 'Rezervări ratate' : TIPURI[tip].nume; }
  // ce se numara pe luna («proiecte») in cuvintele domeniului
  var UNITATI_VOLUM = { comert_online: ['comandă', 'comenzi'], comert_fizic: ['comandă', 'comenzi'], productie: ['comandă', 'comenzi'], horeca: ['rezervare', 'rezervări'],
    salon: ['programare', 'programări'], sanatate: ['programare', 'programări'], constructii: ['lucrare', 'lucrări'] };
  function unitateVolum(sector) { return UNITATI_VOLUM[sector] || ['proiect', 'proiecte']; }
  // pragurile cu care un scenariu intra la «impact comercial» (ipoteze de lucru, lei pe luna)
  var PRAGURI = { venit: { mare: 3000, mediu: 1000 }, profit: { mare: 1000, mediu: 300 } };

  function esteNr(x) { return typeof x === 'number' && isFinite(x); }
  // cat din procent ramane cand nu stim cat e deja automatizat
  var LIPSA_MOD = { lo: 0.2, mid: 0.6, hi: 1 };
  function modul(nume, glob) { return node ? require('./' + nume + '.js') : (root.DG && root.DG[glob || nume]); }
  function curata(tip, date) {
    var T = TIPURI[tip], out = {};
    if (!T || !date || typeof date !== 'object') { return out; }
    Object.keys(T.campuri).forEach(function (k) {
      var v = date[k];
      if (esteNr(v) && v >= 0 && v <= T.campuri[k]) { out[k] = v; }
    });
    Object.keys(T.optiuni || {}).forEach(function (k) {
      var v = date[k], l = T.optiuni[k];
      if (typeof v === 'string' && (l ? l.indexOf(v) >= 0 : /^[a-z]_[a-z_]{2,40}$/.test(v))) { out[k] = v; }
    });
    return out;
  }

  /* productie: ore, capacitate (teoretica si utilizabila) si bani, fiecare separat; nimic nu se aduna intre ele */
  function productie(d, sector) {
    var T = TIPURI.productie;
    var lipsa = T.obligatorii.filter(function (k) { return d[k] === undefined || (k === 'minute_acum' && d[k] === 0); });
    var IP = modul('ipoteze');
    var sc = IP ? IP.scenarii(d.activitate, d.minute_acum, d.mod) : null;
    var ales = d.minute_dupa !== undefined;
    var sursa = ales ? 'aleasa_de_tine' : (sc ? (d.scenariu || 'moderat') : null);
    var dupa = ales ? d.minute_dupa : (sc ? sc[sursa].minute_dupa : null);
    if (dupa === null) { lipsa.push('minute_dupa'); }
    var out = { tip: 'productie', nume: T.nume, eticheta: 'scenariu', complet: false, lipsa: lipsa, intrari: d, unitate: unitate(sector, d.activitate), unitate_volum: unitateVolum(sector), oameni: null, oameni_sursa: null, incape_azi: null,
      minute_dupa: dupa, sursa_minute: sursa, sursa_text: ales ? 'aleasă de tine' : (sursa ? 'scenariul ' + sursa : null), scenarii: sc,
      ore: null, capacitate: null, nevalorificate: null, conversii: null, venit: null, venit_actual: null, venit_total: null, profit: null, avertismente: [] };
    var P = d.proiecte_active, V = d.valoare_proiect;
    if (P !== undefined && V !== undefined) { out.venit_actual = P * V; }
    if (lipsa.length) { return out; }
    out.complet = true;
    // pe cati oameni se face volumul de azi: cat a spus omul, altfel cati cere volumul (nu presupunem unul singur)
    var spusi = d.oameni > 0;
    var oam = spusi ? d.oameni : (d.ore_zi > 0 ? Math.max(1, Math.ceil(d.volum_zi * d.minute_acum / (d.ore_zi * 60) - 1e-9)) : 1);
    out.oameni = oam;
    out.oameni_sursa = spusi ? 'spus_de_tine' : 'dedus_din_volum';
    // aceleasi formule pentru durata folosita si pentru fiecare dintre cele trei scenarii
    function calc(dupaMin) {
      var acum = d.volum_zi * d.minute_acum / 60, apoi = d.volum_zi * dupaMin / 60, rec = Math.max(0, acum - apoi);
      var cap = dupaMin > 0 ? oam * d.ore_zi * 60 / dupaMin : null;
      var teo = null, azi = null;
      if (cap !== null && P !== undefined && d.volum_zi > 0) {
        teo = Math.max(P, Math.floor(P * cap / d.volum_zi + 1e-9));
        azi = Math.max(P, Math.floor(P * oam * d.ore_zi * 60 / d.minute_acum / d.volum_zi + 1e-9));
      }
      // ce incape si azi, fara sistem, nu se trece la sistem
      var libere = azi === null ? null : azi - P;
      var supl = teo === null ? null : Math.max(0, teo - azi);
      // utilizabil doar cat poate fi contractat; cerere necunoscuta = necunoscut
      var util = d.contractabile === undefined ? null : (d.contractabile === 0 ? 0 : (teo === null ? null : Math.max(0, Math.min(d.contractabile, teo - P) - libere)));
      return { ore: { acum_zi: acum, dupa_zi: apoi, recuperabile_zi: rec, acum_luna: acum * d.zile_luna, recuperabile_luna: rec * d.zile_luna },
        capacitate: { unitati_zi: cap === null ? null : Math.floor(cap + 1e-9), proiecte_teoretice: teo, proiecte_suplimentare_teoretice: supl,
          libere_azi: libere, proiecte_suplimentare: util, proiecte_utilizabile: util === null || P === undefined ? null : P + util },
        venit: util !== null && V !== undefined ? util * V : null };
    }
    var x = calc(dupa), util = x.capacitate.proiecte_suplimentare;
    out.ore = x.ore;
    var libere = x.capacitate.libere_azi;
    out.incape_azi = d.contractabile === undefined || libere === null ? null : d.contractabile > 0 && d.contractabile <= libere;
    out.capacitate = x.capacitate;
    if (sc) {
      Object.keys(sc).forEach(function (k) {
        var y = calc(sc[k].minute_dupa);
        sc[k].ore = y.ore; sc[k].capacitate = y.capacitate; sc[k].venit = y.venit;
      });
    }
    out.conversii = util;
    if (d.volum_zi > oam * d.ore_zi * 60 / d.minute_acum + 1e-9) { out.avertismente.push('volum_peste_program'); }
    if (dupa >= d.minute_acum) { out.avertismente.push('fara_castig_de_timp'); }
    if (d.blocaj === 'da') { out.avertismente.push('alt_blocaj'); }
    if (d.blocaj === undefined || d.blocaj === 'nustiu') { out.avertismente.push('blocaj_necunoscut'); }
    if (d.contractabile === undefined) { out.avertismente.push('cerere_necunoscuta'); }
    if (x.venit !== null) {
      out.venit = x.venit;
      if (out.venit_actual !== null) { out.venit_total = out.venit_actual + out.venit; }
      if (d.marja_pct !== undefined && d.cost !== undefined) { out.profit = out.venit * d.marja_pct / 100 - d.cost; }
    }
    return out;
  }

  // ore_eliberate: ore pe luna, folosit doar de «capacitate»; sector: doar pentru unitatea de la «productie»
  function calculeaza(tip, date, ore_eliberate, sector) {
    var T = TIPURI[tip];
    if (!T) { return null; }
    var d = curata(tip, date);
    if (tip === 'productie') { return productie(d, sector); }
    var lipsa = T.obligatorii.filter(function (k) { return d[k] === undefined; });
    var out = { tip: tip, nume: numeTip(tip, sector), eticheta: 'scenariu', complet: false, lipsa: lipsa, intrari: d, nevalorificate: null, conversii: null, venit: null, profit: null };
    if (tip === 'rezervari' && sector === 'horeca') { out.horeca = true; }
    if (tip === 'capacitate' && !(esteNr(ore_eliberate) && ore_eliberate > 0)) { lipsa.push('ore_eliberate'); }
    if (tip === 'capacitate' && d.ore_unitate === 0) { lipsa.push('ore_unitate'); }
    if (lipsa.length) { return out; }
    out.complet = true;
    if (tip === 'oferte') { out.nevalorificate = d.cereri * d.fara_pct / 100; out.conversii = out.nevalorificate * d.conversie_pct / 100; }
    else if (tip === 'retentie') { out.nevalorificate = d.clienti; out.conversii = d.clienti * d.revin_pct / 100; }
    else if (tip === 'rezervari') { out.nevalorificate = d.ratate; out.conversii = d.ratate * d.recuperate_pct / 100; }
    else { out.conversii = Math.floor(ore_eliberate / d.ore_unitate + 1e-9); out.ore_eliberate = ore_eliberate; }
    if (d.valoare !== undefined) { out.venit = out.conversii * d.valoare; }
    // profitul apare doar cu marja si cost suplimentar completate
    if (out.venit !== null && d.marja_pct !== undefined && d.cost !== undefined) { out.profit = out.venit * d.marja_pct / 100 - d.cost; }
    return out;
  }

  function nr(n) { return String(Math.round(n * 10) / 10).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function de(n) { return n === Math.round(n) && n >= 20 && (n % 100 === 0 || n % 100 >= 20) ? ' de ' : ' '; }
  function lei(n) { var v = Math.round(n); return v === 1 ? '1 leu' : nr(v) + de(v) + 'lei'; }
  // cele trei cifre ale unui scenariu complet si formula lor pe un rand; acelasi text pe ecran, in raport si in email
  function detaliu(x) {
    if (!x || !x.complet) { return null; }
    if (x.tip === 'productie') { return detaliuProductie(x); }
    var d = x.intrari, E = { oferte: ['Cereri fără revenire', 'Vânzări ipotetice în plus'], retentie: ['Clienți vechi de contactat', 'Reveniri ipotetice în plus'],
      rezervari: x.horeca ? ['Rezervări ratate', 'Rezervări recuperate, ipotetic'] : ['Programări ratate', 'Programări recuperate, ipotetic'], capacitate: ['Ore eliberate pe lună', 'Lucrări ipotetice în plus'] }[x.tip];
    var randuri = [[E[0], nr(x.tip === 'capacitate' ? x.ore_eliberate : x.nevalorificate)], [E[1], nr(x.conversii)]];
    if (x.venit !== null) { randuri.push(['Venitul scenariului', lei(x.venit) + ' pe lună']); }
    var st = x.tip === 'oferte' ? nr(d.cereri) + ' cereri × ' + nr(d.fara_pct) + '% fără revenire × ' + nr(d.conversie_pct) + '% cumpără'
      : (x.tip === 'retentie' ? nr(d.clienti) + ' clienți × ' + nr(d.revin_pct) + '% revin'
        : (x.tip === 'rezervari' ? nr(d.ratate) + ' ratate × ' + nr(d.recuperate_pct) + '% recuperate' : nr(x.ore_eliberate) + ' ore ÷ ' + nr(d.ore_unitate) + ' ore pe lucrare'));
    var formula = x.venit !== null ? st + (x.tip === 'capacitate' ? ' = ' + nr(x.conversii) + ', × ' : ' × ') + lei(d.valoare) + ' = ' + lei(x.venit) + ' pe lună'
      : st + ' = ' + nr(x.conversii) + ' pe lună';
    return { nume: x.nume, randuri: randuri, formula: formula, nota: 'Scenariu, nu promisiune.' };
  }

  function detaliuProductie(x) {
    var d = x.intrari, c = x.capacitate;
    var randuri = [['Ore recuperabile pe lună', nr(x.ore.recuperabile_luna)]];
    if (c.unitati_zi !== null) { randuri.push(['Capacitate teoretică pe zi', nr(c.unitati_zi) + ' ' + x.unitate[c.unitati_zi === 1 ? 0 : 1]]); }
    if (c.proiecte_teoretice !== null) { randuri.push([x.unitate_volum[1].charAt(0).toUpperCase() + x.unitate_volum[1].slice(1) + ' posibile teoretic', nr(c.proiecte_teoretice)]); }
    if (x.venit_actual !== null) { randuri.push(['Venit actual', lei(x.venit_actual) + ' pe lună']); }
    if (x.venit !== null) { randuri.push(['Venit suplimentar în scenariu', lei(x.venit) + ' pe lună']); }
    if (x.venit_total !== null) { randuri.push(['Venit total în scenariu', lei(x.venit_total) + ' pe lună']); }
    if (x.profit !== null) { randuri.push(['Profit suplimentar în scenariu', lei(x.profit) + ' pe lună']); }
    var formula = nr(d.volum_zi) + ' × (' + nr(d.minute_acum) + ' - ' + nr(x.minute_dupa) + ') minute × ' + nr(d.zile_luna) + ' zile = ' + nr(x.ore.recuperabile_luna) + ' ore pe lună (durata «după»: ' + x.sursa_text + ')';
    return { nume: x.nume, randuri: randuri, formula: formula, nota: 'Scenariu, nu promisiune.' };
  }

  // nivelul de impact comercial al unui scenariu complet; null daca nu are cifra in lei
  function nivel(s) {
    if (!s || !s.complet || s.venit === null) { return null; }
    var p = s.profit !== null ? PRAGURI.profit : PRAGURI.venit;
    var v = s.profit !== null ? s.profit : s.venit;
    return v >= p.mare ? 'mare' : (v >= p.mediu ? 'mediu' : 'mic');
  }

  // toate scenariile pentru care omul a completat ceva
  function toate(a, ore_eliberate) {
    var sim = a && a.sim && typeof a.sim === 'object' ? a.sim : {};
    return Object.keys(TIPURI).filter(function (t) { return t !== 'productie' && Object.keys(curata(t, sim[t])).length; })
      .map(function (t) { return calculeaza(t, sim[t], ore_eliberate, a.sector); });
  }

  var simulatoare = { LIPSA_MOD: LIPSA_MOD, unitate: unitate, unitateVolum: unitateVolum, numeTip: numeTip, TIPURI: TIPURI, PRAGURI: PRAGURI, curata: curata, calculeaza: calculeaza, detaliu: detaliu, nivel: nivel, toate: toate };
  root.DG = root.DG || {};
  root.DG.simulatoare = simulatoare;
  if (node) { module.exports = simulatoare; }
})(typeof window !== 'undefined' ? window : globalThis);
