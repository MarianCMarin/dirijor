/* raport.js - raportul complet al diagnosticului (MISIUNE, sectiunile 11 si 12).
   DG.raport.deseneaza(el, {a, S, nume, onCerere, eveniment, linkProgramare}) ; DG.raport.html(o) in node.
   Citeste doar Sumarul: recomandare, oportunitati, echipa, simulari, plan si cifrele din DG.sumar.afiseaza.
   Nu ruleaza motorul si nu reface alegerea; aceleasi blocuri (continut) intra si in email. Script clasic + module.exports. */
(function (root) {
  'use strict';

  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var K = node ? require('./continut.js') : root.DG.continut;
  var SM = node ? require('./sumar.js') : root.DG.sumar;
  var C = node ? require('./coeficienti.js') : root.DG.coef;
  var CS = node ? require('./costuri.js') : root.DG.costuri;
  function interpretare() { return node ? require('./interpretare_model.js') : root.DG.interpretare; }

  var SL = C.general.saptamani_pe_luna.valoare;
  var SIMU = node ? require('./simulatoare.js') : root.DG.simulatoare;
  var OP = node ? require('./oportunitati.js') : root.DG.oportunitati;
  function ipoteze() { return node ? require('./ipoteze.js') : root.DG.ipoteze; } // poate lipsi din pagina
  var ZILE = [['luni', 'Luni'], ['marti', 'Marți'], ['miercuri', 'Miercuri'], ['joi', 'Joi'], ['vineri', 'Vineri']];
  var PARTI = [['dimineata', 'Dimineața (9-12)'], ['pranz', 'La prânz (12-14)'], ['dupamasa', 'După-amiaza (14-18)']];
  var CINE = { eu: 'tu', echipa: 'echipa', amandoi: 'și tu, și echipa' };
  var IMPARTIRE_NECUNOSCUTA = 'tu și echipa, împărțire necunoscută';
  var MOD = { manual: 'de mână', partial: 'o parte în program', auto: 'merge aproape singură', nustiu: 'nu știm' };
  var DEPENDENTA = {
    mare: 'Mare: multe lucruri așteaptă după tine.', medie: 'Medie: o parte din treabă se oprește când lipsești.',
    mica: 'Mică: firma merge o vreme și fără tine.', necunoscuta: 'Nu știm încă: nu ai spus ce se oprește când lipsești.'
  };
  var MOTIVE = {
    fara_ore: 'Nu avem ore declarate, așa că nu calculăm cât s-ar putea recupera.',
    ore_neplauzibile: 'Orele declarate depășesc ce încape într-o săptămână de lucru. Verifică-le înainte de orice estimare.',
    doar_alta: 'Ai ales doar o activitate scrisă de tine, pentru care nu avem o regulă de estimare.',
    prea_multe_necunoscute: 'Pentru prea multe activități lipsesc orele, așa că nu dăm o estimare de recuperare.'
  };
  var AVERTISMENTE = {
    link_vechi: 'Link mai vechi: unele răspunsuri lipsesc.',
    ore_invalide: 'Cel puțin un număr de ore nu a putut fi citit și a fost lăsat deoparte.',
    suprapunere_posibila: 'Două activități alese se pot suprapune, așa că limita de jos a totalului e mai prudentă.',
    ore_neplauzibile: 'Orele declarate depășesc o săptămână de lucru obișnuită. Verifică-le.',
    ore_lipsa: 'Pentru unele activități lipsesc orele; ele nu intră în total.',
    castig_mic: 'Câștigul estimat e mic.'
  };
  var DORINTA = {
    familie: ['mai mult timp cu familia', 'Pornim de la munca ce te ține ocupat și seara.'],
    dezvoltare: ['să dezvolți firma', 'Vedem de unde se pot elibera ore pe care să le muți acolo.'],
    clienti: ['mai mulți clienți', 'Vedem cât durează azi un răspuns sau o ofertă și ce se poate scurta.'],
    presiune: ['mai puțină presiune, pentru tine și pentru echipă', 'Vedem ce poate prelua un sistem, cu verificarea voastră.'],
    vacanta: ['să poți pleca fără să se oprească totul', 'Vedem ce se oprește azi fără tine și ce pregătim primul.'],
    venit_nou: ['o sursă nouă de venit', 'Întâi vedem cât timp se poate elibera din ce faci acum. Venitul nou nu ți-l putem promite.']
  };
  var CATEGORII = [['comercial', 'Dezvoltare comercială'], ['resurse', 'Optimizarea resurselor'], ['capacitate', 'Creșterea capacității'], ['autonomie', 'Mai puțină dependență de tine']];
  var INCREDERE = { declarat: 'din ce ai declarat', partial: 'date parțiale', insuficient: 'date insuficiente' };
  var INVITATIE = 'Ai acum o imagine asupra locurilor de unde merită să începi. În sesiunea individuală analizăm împreună aceste oportunități, validăm estimările și stabilim direcția de implementare potrivită firmei tale.';
  var CINE_DISCUTA = 'Discuția poate avea loc cu Marian sau Raluca.';
  var SURSA_INS = 'INS TEMPO FOM121C, salariile din octombrie 2025 în sectorul privat (actualizat de INS la 23.12.2026), aduse la zi cu creșterea medie din comunicatul INS 317 din 11.12.2026.';
  var NU_SE_ADUNA = 'Valoarea timpului, economia, venitul și profitul nu se adună: sunt folosiri diferite ale acelorași ore. O oră eliberată poate fi vândută, poate reduce o plată sau poate rămâne timp liber.';
  var CRITERII = { financiar: 'bani', crestere: 'creștere', timp: 'timpul tău', dependenta: 'dependența de tine', fezabilitate: 'cât de ușor și de ieftin se face', greseli: 'greșeli și riscuri' };
  var LIPSA_PRODUCTIE = { activitate: 'activitatea', minute_acum: 'durata de azi a unei lucrări', minute_dupa: 'durata de după', volum_zi: 'numărul de lucrări pe zi', zile_luna: 'zilele lucrate pe lună', ore_zi: 'orele de lucru pe zi' };
  var ATENTIONARI = {
    volum_peste_program: 'Volumul și durata spuse de tine depășesc programul zilnic. Verifică cifrele.',
    fara_castig_de_timp: 'Durata de după nu e mai mică decât cea de azi, deci nu apare timp câștigat.',
    alt_blocaj: 'Ai spus că și altceva limitează volumul: timpul eliberat poate să nu ducă la mai multe lucrări.',
    blocaj_necunoscut: 'Nu știm dacă altceva limitează volumul înaintea timpului de lucru.',
    cerere_necunoscuta: 'Nu știm câte lucrări în plus se pot vinde.'
  };
  var NOTA_BANI = 'E o valoare a timpului, calculată cu tarifele de mai jos. Nu reprezintă bani cheltuiți, profit în plus sau o economie garantată.';

  /* ---------- text ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function mii(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function de(n) { var u = n % 100; return n >= 20 && (u === 0 || u >= 20) ? 'de ' : ''; }
  function ore(n) { return n === 1 ? '1 oră' : mii(n) + ' ' + de(n) + 'ore'; }
  function lei(n) { return mii(n) + ' ' + de(n) + 'lei'; }
  function interval(lo, hi, unit) { return lo === hi ? unit(hi) : mii(lo) + ' - ' + unit(hi); }
  function punct(s) { s = String(s == null ? '' : s).trim(); return !s || /[.!?]$/.test(s) ? s : s + '.'; }
  function jos(s) { s = String(s); return s.charAt(0).toLowerCase() + s.slice(1); }
  function p(t, cls) { return '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(t) + '</p>'; }
  function ul(arr, tag) { tag = tag || 'ul'; return arr.length ? '<' + tag + '>' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</' + tag + '>' : ''; }
  function tabel(cap, head, rows) {
    return '<table class="rg-t"><caption>' + esc(cap) + '</caption><thead><tr>' + head.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.map(function (r) {
        return '<tr>' + r.map(function (c, i) { return (i ? '<td data-c="' + esc(head[i]) + '">' : '<th scope="row">') + esc(c) + (i ? '</td>' : '</th>'); }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
  }
  function lista(x) { return Array.isArray(x) ? x : []; }
  function optiune(q, v) {
    var o = lista(K.intrebari[q] && K.intrebari[q].optiuni).filter(function (x) { return x.v === v; })[0];
    return o ? o.eticheta : '';
  }

  /* ---------- modelul ---------- */
  function activitate(m, id) { return m.S.activitati.filter(function (x) { return x.id === id; })[0] || null; }
  function proces(m, id) { return id === 'alta' ? null : (K.proces_in_sector(id, m.S.firma.sector) || K.procese[id] || null); }

  function model(o) {
    o = o || {};
    var S = o.S || SM.construieste(o.a || {});
    var F = SM.afiseaza(S);
    // I = aceeasi poveste ca pe ecran: titlu, ore, recuperat, departament
    return { o: o, S: S, F: F, I: interpretare().construieste(S, o.a || {}, F), nume: String(o.nume || '').replace(/\s+/g, ' ').trim().split(' ')[0] };
  }

  function numeSector(m) { return optiune('sector', m.S.firma.sector) || 'domeniu nespus'; }
  function numeMarime(m) { return optiune('marime', m.S.firma.marime) || 'număr de oameni nespus'; }
  /* cifrele principale sunt cele de pe ecran (m.I); intervalele vin din Sumar si stau dedesubt, in calcule */
  function neplauzibil(m) { return m.S.avertismente.indexOf('ore_neplauzibile') >= 0; }
  function faraCifra(m) { return neplauzibil(m) ? 'fără cifre până verifici orele' : 'fără ore declarate'; }
  function textOre(m) { var n = m.I.consum.ore; return n === null ? faraCifra(m) : (m.F.ore && m.F.ore.minim ? 'cel puțin ' : '') + ore(n) + ' pe lună'; }
  function intOre(m) { var f = m.F.ore; return f && m.I.consum.ore !== null && f.total.lo !== f.total.hi ? 'între ' + mii(f.total.lo) + ' și ' + ore(f.total.hi) : ''; }
  function mijlocLei(v) { return v.lo === v.hi ? lei(v.lo) : 'în jur de ' + lei(v.mid != null ? v.mid : Math.round((v.lo + v.hi) / 20) * 10); }
  function textValoare(m) { var t = m.I.consum.lei_text; return t ? t + ' pe lună' : faraCifra(m); }
  function intValoare(m) { var f = m.F.lei; return f && m.I.consum.lei !== null && f.total.lo !== f.total.hi ? 'între ' + mii(f.total.lo) + ' și ' + lei(f.total.hi) : ''; }
  function textRecuperabil(m) {
    if (m.I.recuperat) { return ore(m.I.recuperat.ore) + ' pe lună'; }
    var r = m.F.recuperabil;
    return r.motiv ? 'încă nu se poate estima' : 'câștig mic';
  }
  function intRecuperabil(m) {
    var r = m.F.recuperabil;
    if (r.motiv || r.lo === r.hi || !(r.mid > 0)) { return ''; }
    return r.lo === 0 ? 'până la ' + ore(r.hi) : 'între ' + mii(r.lo) + ' și ' + ore(r.hi);
  }
  function cuInterval(t, i) { return i ? t + ' (' + i + ')' : t; }

  // concluzia de pe ecran, in propozitii; o folosesc emailul si raportul
  function propozitii(m) {
    var i = m.I, c = i.consum, r = i.recuperat, out = [c.titlu, c.text];
    if (c.principal) { out.push('Încasări posibile în plus: ' + c.principal.text + ' pe lună. Depinde de cererea și prețul spuse de tine și nu înseamnă profit.'); }
    else if (c.ore !== null) { out.push('Treburile analizate îți iau ' + textOre(m) + '. Ca timp, asta valorează ' + textValoare(m) + '; nu tot e pierdut.'); }
    if (r) {
      out.push('Ai putea recâștiga ' + textRecuperabil(m) + (r.lei_luna_text ? ', adică ' + r.lei_luna_text + ' pe lună și ' + r.lei_an_text + ' pe an ca valoare a timpului' : '') + ', după verificare și întreținere.');
    } else if (!c.principal && m.F.recuperabil.motiv) { out.push(MOTIVE[m.F.recuperabil.motiv]); }
    if (i.departament.nume) { out.push(punct(i.departament.titlu)); }
    return out;
  }

  // recomandarea in cuvinte scurte, pentru coperta si email
  function recomandarea(m) {
    var R = m.S.recomandare, d = m.I.departament, x = R.activitate ? activitate(m, R.activitate) : null;
    if (d.nume) { return d.nume; }
    if (R.tip === 'optimizare') { return x ? 'Îmbunătățire punctuală: ' + x.nume : 'Îmbunătățire punctuală'; }
    return R.tip === 'masoara' ? 'Măsurare de 7 zile' : 'Păstrezi procesul de acum';
  }

  // o linie pentru rezumatul leadului
  function concluzieScurta(S, a) {
    var m = model({ S: S, a: a }), c = m.I.consum, r = m.I.recuperat;
    var cifre = c.principal ? c.principal.text + ' ' + c.principal.eticheta
      : (c.ore === null ? '' : ore(c.ore) + ' pe lună' + (r ? ', recuperabil ' + ore(r.ore) + (r.lei_luna_text ? ' (' + r.lei_luna_text + ')' : '') : ''));
    return { text: c.titlu + (cifre ? '; ' + cifre : ''), departament: m.I.departament.nume };
  }

  // fara departament pe ecran (ce e automatizat ramane cum e), raportul nu argumenteaza unul
  function faraDepartament(m) { return m.S.recomandare.tip === 'departament' && !m.I.departament.nume; }

  function argumente(m) {
    var R = m.S.recomandare;
    if (faraDepartament(m) || R.tip === 'de_departajat') { return []; }
    return [['De ce', lista(R.de_ce)], ['De ce nu altceva', lista(R.de_ce_nu)], ['Ce ar schimba alegerea', R.ce_ar_schimba ? [R.ce_ar_schimba] : []]]
      .filter(function (b) { return b[1].length; });
  }

  function oportunitati(m) {
    return CATEGORII.map(function (c) {
      return [c[1], m.S.oportunitati.filter(function (o) { return o.categorie === c[0]; }).map(function (o) {
        return o.departament + ': ' + o.concluzie + ' (' + INCREDERE[o.incredere] + (o.ramane_la_tine ? ', rămâne la tine' : '') + ')';
      })];
    }).filter(function (b) { return b[1].length; });
  }

  // acelasi departament ca pe ecran, cu agentii lui
  function departament(m) {
    var R = m.S.recomandare, d0 = m.I.departament, x = R.activitate ? activitate(m, R.activitate) : null;
    var DEMO = node ? require('./demo_departament.js') : root.DG.demo;
    var sector = m.S.firma.sector, scena = DEMO.scena(m.S);
    var echipa = m.S.echipa.filter(function (d) { return d.nivel === d0.nivel; }).map(function (d) {
      var x = DEMO.date(d.nivel, sector, d.nivel === 6 ? scena : null, R.demo);
      return { nume: d.nume, eticheta: d.exemplu ? 'Exemplu, după ce ai cifrele' : 'Exemplu: așa ar putea arăta', manager: x.manager,
        agenti: x.agenti.map(function (g) { return g.rol + ': ' + g.activitate + '. Rezultat: ' + g.rezultat + '.'; }),
        aprobare: x.aprobare, ramane: x.ramane_om, efort: d.efort, risc: d.risc, exemplu: !!d.exemplu };
    });
    return { titlu: d0.titlu, problema: echipa.length ? d0.problema : '', aproape: d0.aproape, echipa: echipa, fara: echipa.length ? '' : d0.problema,
      punctual: R.tip === 'optimizare' && x ? { nume: x.nume, preia: x.preia.slice(), ramane: x.ramane_om.slice() } : null };
  }

  /* ---------- blocurile v5: [[subtitlu, randuri]], aceleasi in raport si in email; totul vine din Sumar ---------- */
  function cuBani(n) { return n < 0 ? '-' + lei(-n) : lei(n); }
  function zec(n) { return mii(String(Math.round(n * 10) / 10).replace('.', ',')); }
  function plajaLei(x) { return x.lo === x.hi ? lei(x.hi) : 'între ' + mii(x.lo) + ' și ' + lei(x.hi); }

  function dimensiuni(m) {
    return lista(m.S.dimensiuni).map(function (d) {
      var l = [];
      if (d.concluzie) { l.push(d.concluzie); }
      if (d.implicatie) { l.push(d.implicatie); }
      if (d.oportunitate) { l.push('Ce poți face: ' + d.oportunitate); }
      if (d.indicator) { l.push(d.indicator.eticheta + ': ' + d.indicator.valoare + '.'); }
      if (d.lipseste) { l.push(d.lipseste); }
      return [d.titlu, l];
    });
  }

  // ordinea vine din recomandare; motivul fiecarui departament e cel din Sumar
  function prioritati(m) {
    var R = m.S.recomandare;
    if ((R.tip !== 'departament' && R.tip !== 'de_departajat') || !m.I.departament.nume) { return []; }
    var intai = [m.I.departament.nivel];
    function rand(c) { return c.departament + ': ' + punct(c.motiv_poarta); }
    var toti = lista(R.candidati);
    return [['Întâi', toti.filter(function (c) { return intai.indexOf(c.etaj) >= 0; }).map(rand)],
      ['Merită și ele, după prima', toti.filter(function (c) { return intai.indexOf(c.etaj) < 0 && c.trece; }).map(rand)],
      ['Nu intră acum', toti.filter(function (c) { return intai.indexOf(c.etaj) < 0 && !c.trece; }).map(rand)]]
      .filter(function (b) { return b[1].length; });
  }

  // orele, capacitatea si venitul fiecarui scenariu; apar doar cifrele care se pot calcula din ce a scris omul
  function cifreScenariu(s, unitate) {
    var l = [], k = s.capacitate;
    if (s.ore) { l.push('Ore recuperabile pe lună: ' + zec(s.ore.recuperabile_luna) + '.'); }
    if (k && k.unitati_zi !== null) { l.push('Capacitate teoretică pe zi: ' + zec(k.unitati_zi) + '.'); }
    var U = s.unitate_volum || unitate || ['proiect', 'proiecte'];
    if (k && k.proiecte_teoretice !== null) { l.push(U[1].charAt(0).toUpperCase() + U[1].slice(1) + ' posibile teoretic: ' + zec(k.proiecte_teoretice) + '.'); }
    if (s.venit !== null && s.venit !== undefined) { l.push('Venit suplimentar în scenariu: ' + lei(s.venit) + ' pe lună.'); }
    return l;
  }

  function scenariiCrestere(m) {
    var x = m.S.simulari.productie, out = [];
    if (x && x.scenarii) {
      ['prudent', 'moderat', 'optimist'].forEach(function (k) {
        var s = x.scenarii[k];
        out.push(['Scenariul ' + k + (x.sursa_minute === k ? ', folosit în calculul de capacitate' : ''),
          ['Durata unei lucrări: de la ' + zec(x.intrari.minute_acum) + ' la ' + zec(s.minute_dupa) + ' minute.'].concat(cifreScenariu(s, x.unitate_volum), s.ipoteze)]);
      });
    } else {
      var d = (x && x.intrari) || {};
      var lipsa = ['activitate', 'minute_acum'].filter(function (k) { return !d[k]; }).map(function (k) { return LIPSA_PRODUCTIE[k]; });
      out.push(['Prudent, moderat, optimist', ['Cele trei scenarii nu se pot calcula: lipsește ' + (lipsa.join(' și ') || 'o activitate cu regulă de estimare') + '.']]);
    }
    if (x && x.complet) {
      var det5 = SIMU.detaliu(x);
      out.push(['Capacitatea de lucru, cu durata ' + (x.sursa_minute === 'aleasa_de_tine' ? x.sursa_text : 'din ' + x.sursa_text), det5.randuri.map(function (r) { return r[0] + ': ' + r[1] + '.'; }).concat(['Calcul: ' + det5.formula + '.'])]);
    } else if (x) {
      out.push(['Capacitatea de lucru', ['Nu se poate calcula: lipsesc ' + x.lipsa.map(function (k) { return LIPSA_PRODUCTIE[k] || k; }).join(', ') + '.']]);
    }
    var com = scenarii(m);
    if (com.length) { out.push(['Scenariile tale comerciale', com]); }
    if (x || com.length) { out.push(['De reținut', ['Sunt scenarii, nu promisiuni.']]); }
    return out;
  }

  function resurse(m) {
    var S = m.S, F = m.F, R = S.recomandare, out = [];
    var efort = departament(m).echipa.filter(function (e) { return !e.exemplu; }).map(function (e) { return e.nume + ': ' + e.efort + '.'; });
    var id = R.demo && R.demo.activitate, pr = id ? proces(m, id) : null;
    if (pr && pr.resurse) {
      out.push(['De ce ai nevoie', ['Cine din firmă: ' + punct(pr.resurse), 'Ce acces: ' + punct(pr.instrumente), 'Ce date: ' + punct(pr.dependente),
        'Timpul tău: exemple la început, apoi aprobarea rezultatelor' + (F.componente && !F.recuperabil.motiv && F.componente.verificare >= 1 ? ', cam ' + ore(F.componente.verificare) + ' pe lună.' : '.')]]);
    }
    out.push(['Timp de implementare, o singură dată', efort.length ? efort.concat(['Se socotește separat de orele lunare și nu e scăzut din ele.'])
      : ['Nu îl estimăm până nu e ales un departament.']]);
    var c = F.componente;
    if (c && !F.recuperabil.motiv) {
      out.push(['Ce cere lunar, la activitățile analizate', ['Verificare, corectare și aprobare de către om: ' + ore(c.verificare) + ' pe lună.',
        'Întreținerea sistemului: ' + ore(c.intretinere) + ' pe lună.']]);
    }
    if (R.pregatire) { out.push(['Înainte de construcție', ['Informația de care are nevoie procesul, scrisă într-un singur loc.']]); }
    var cost = [], E = F.economie, imp = S.implementare;
    if (imp && imp.lei_luna && R.demo && R.demo.activitate === S.prima.id) {
      cost.push('Abonamente la instrumente, estimare: ' + plajaLei({ lo: Math.round(imp.lei_luna.lo), hi: Math.round(imp.lei_luna.hi) }) + ' pe lună.');
    } else { cost.push('Abonamentele la instrumente nu sunt estimate aici.'); }
    cost.push(E && E.cost_lunar !== null ? 'Costul lunar al sistemului, spus de tine: ' + lei(E.cost_lunar) + '.' : 'Lipsește costul lunar al sistemului.');
    cost.push(E && E.implementare !== null ? 'Costul de pornire, spus de tine: ' + lei(E.implementare) + '.' : 'Lipsește costul de pornire.');
    out.push(['Costuri', cost]);
    var eco = [];
    if (!E || E.brut === null) { eco.push('Economia netă nu se poate calcula: lipsesc plățile care ar putea dispărea (servicii externe, ore suplimentare, erori), cu suma și partea care dispare.'); }
    else {
      eco.push('Plăți care pot dispărea: ' + lei(E.brut) + ' pe lună.');
      if (E.cost_scazut_din === 'profit') { eco.push('Costul lunar al sistemului e scăzut o singură dată, din profitul scenariului; economia de aici e înainte de el.'); }
      else eco.push(E.neta !== null ? 'Economie netă, după costul sistemului: ' + cuBani(E.neta) + ' pe lună.' : 'Economia netă nu se poate calcula fără costul lunar al sistemului.');
      if (E.luni_recuperare !== null) { eco.push('Costul de pornire se recuperează în ' + (E.luni_recuperare === 1 ? '1 lună' : E.luni_recuperare + ' ' + de(E.luni_recuperare) + 'luni') + '.'); }
      else if (E.motiv === 'nu_se_recupereaza') { eco.push('Economia netă nu acoperă costul de pornire.'); }
    }
    if (E && E.incomplete.length) { eco.push('La unele plăți lipsește suma sau partea care dispare, așa că nu intră în calcul.'); }
    out.push(['Economia', eco.concat([NU_SE_ADUNA])]);
    return out;
  }

  function riscuri(m) {
    var S = m.S, R = S.recomandare, out = [];
    var dep = departament(m).echipa.map(function (e) { return e.nume + ': risc ' + punct(e.risc); });
    lista(R.candidati).filter(function (c) { return c.veto; }).forEach(function (c) { dep.push(c.departament + ': ' + punct(c.motiv_poarta)); });
    if (dep.length) { out.push(['Pe departament', dep]); }
    var l = [];
    var om = S.activitati.filter(function (x) { return x.risc >= 2; }).map(function (x) { return x.nume; });
    if (om.length) { l.push('Un om verifică fiecare rezultat la: ' + om.join(', ') + '.'); }
    if (R.pregatire) { l.push('Informația e doar în capul cuiva. Până nu e scrisă, sistemul nu are de unde lucra.'); }
    var x = S.simulari.productie;
    lista(x && x.avertismente).forEach(function (k) { if (ATENTIONARI[k]) { l.push(ATENTIONARI[k]); } });
    lista(S.semnale_text).forEach(function (t) { l.push(t); });
    if (l.length) { out.push(['De urmărit', l]); }
    if (!out.length) { out.push(['De urmărit', ['Din activitățile alese nu reiese un risc anume.']]); }
    return out;
  }

  // registrul ipotezelor folosite la firma asta, fiecare cu clasa ei
  function registru(m) {
    var I = ipoteze(), S = m.S, rows = [];
    if (!I) { return rows; }
    var reg = I.registru();
    function unul(id) { return reg.filter(function (r) { return r.id === id; })[0]; }
    S.activitati.forEach(function (x) {
      var r = unul('pct.' + x.id);
      if (r) { rows.push(['Cât din timp poate prelua sistemul la „' + x.nume + '”', 'prudent ' + r.valoare.prudent + '%, moderat ' + r.valoare.intermediar + '%, optimist ' + r.valoare.optimist + '%', r.eticheta]); }
    });
    if (m.F.ore) {
      var v = unul('verificare_umana'), i = unul('intretinere'), g = unul('lipsa_mod');
      rows.push(['Partea care rămâne la verificare, pe risc mic, mediu, mare', [1, 2, 3].map(function (k) { return Math.round(v.valoare[k] * 100) + '%'; }).join(', '), v.eticheta]);
      rows.push(['Întreținere pe lună, la complexitate mică, medie, mare', [1, 2, 3].map(function (k) { return ore(i.valoare[k]); }).join(', '), i.eticheta]);
      if (S.activitati.some(function (x) { return x.mod === 'nustiu'; })) {
        rows.push(['Cât din câștig păstrăm când nu știm ce e deja automatizat', ['lo', 'mid', 'hi'].map(function (k) { return Math.round(g.valoare[k] * 100) + '%'; }).join(', '), g.eticheta]);
      }
      var t = m.F.lei.tarife;
      t.pe_activitate.forEach(function (x) {
        var a = m.S.activitati.filter(function (y) { return y.id === x.id; })[0];
        rows.push(['Ora la „' + (a ? a.nume : x.id) + '”, lei', String(Math.round(x.lei_ora * 10) / 10).replace('.', ',') + ' (' + x.rol + ', ' + mii(Math.round(x.cost_lunar)) + ' lei pe lună la 160 de ore)',
          x.sursa === 'declarat de tine' ? x.sursa : 'sursă publică']);
      });
    }
    Object.keys(OP.PONDERI).forEach(function (k) { rows.push(['Ponderea criteriului „' + CRITERII[k] + '” în alegere', OP.PONDERI[k] + ' din 100', 'estimare internă']); });
    return rows;
  }

  function metoda() {
    var l = Object.keys(OP.PONDERI).map(function (k) { return CRITERII[k] + ' ' + OP.PONDERI[k]; }).join(', ');
    return 'Alegerea adună un scor din șase criterii: ' + l + '. Ponderile și pragurile sunt ipotezele noastre de lucru, netestate pe clienți. Unde lipsesc date, scorul e un interval. Alegem un singur departament doar când rămâne înainte oricum s-ar completa datele; altfel îți arătăm două. Scorul nu e o măsurătoare.';
  }

  /* ---------- planul pe 30, 60, 90 de zile: exact cel din Sumar ---------- */
  function plan(m) {
    var pl = m.S.plan;
    return { etape: pl.etape.map(function (e) { return { zile: 'Zilele ' + e.zile, titlu: e.titlu, pasi: e.pasi.slice() }; }), experiment: pl.experiment };
  }

  function limite(m) {
    var S = m.S, out = [], t = m.F.lei && m.F.lei.tarife, nuStim = [];
    out.push('Orele sunt cele alese de tine. Dintr-un interval folosim mijlocul la totaluri și păstrăm capetele ca limite.');
    out.push('Luna are în calcul ' + String(SL).replace('.', ',') + ' săptămâni. Rotunjim doar la afișare.');
    if (t) {
      out.push('Tarife pe oră folosite: ' + lei(t.eu) + ' pentru ora ta și ' + lei(t.om) + ' pentru ora unui om din echipă' +
        (t.implicit ? '. Sunt ipoteza noastră, pe care o poți schimba.' : ', cu valorile date de tine.'));
    }
    if (m.F.ore && m.F.ore.necunoscut > 0) { out.push('La ' + ore(m.F.ore.necunoscut) + ' nu știm cum se împart între tine și echipă sau cine le face, așa că valoarea lor apare ca interval.'); }
    out.push(metoda());
    lista(S.ipoteze).forEach(function (x) { if (x.indexOf('Tarifele') !== 0) { out.push(x); } else { out.push('Procentele de preluare sunt estimări de lucru, fără o măsurătoare în firma ta.'); } });
    lista(S.avertismente).forEach(function (k) { if (AVERTISMENTE[k]) { out.push(AVERTISMENTE[k]); } });
    S.oportunitati.forEach(function (o) { o.nu_stim.forEach(function (x) { if (nuStim.indexOf(x) < 0) { nuStim.push(x); } }); });
    if (nuStim.length) { out.push('Ce nu știm încă: ' + nuStim.join(', ') + '.'); }
    var nm = lista(S.nemasurate).map(function (id) { return activitate(m, id).nume; });
    if (nm.length) { out.push('Fără ore: ' + nm.join(', ') + '. Aceste activități nu intră în cifre.'); }
    out.push('Am analizat doar activitățile alese. Restul firmei nu a fost evaluat.');
    return out;
  }

  // ce lipseste dintr-un link vechi: se spune, nu se completeaza
  function lipsuri(m) {
    var S = m.S, out = [];
    function cu(f) { return S.activitati.filter(f).map(function (x) { return x.nume; }); }
    var c = cu(function (x) { return !x.cine; }), md = cu(function (x) { return x.mod === 'nustiu'; }), h = cu(function (x) { return !x.ore; });
    if (h.length) { out.push('Orele lipsesc la: ' + h.join(', ') + '.'); }
    if (c.length) { out.push('Nu știm cine face: ' + c.join(', ') + '.'); }
    if (md.length) { out.push('Nu știm cum se face azi: ' + md.join(', ') + '.'); }
    if (!S.dorinta) { out.push('Nu știm ce vrei să faci cu timpul recuperat.'); }
    if (!lista(S.dependenta.opriri).length) { out.push('Nu știm ce se oprește când lipsești.'); }
    return out;
  }

  // scenariile completate de om; venit si profit doar din cifrele lui
  function scenarii(m) {
    return lista(m.S.simulari && m.S.simulari.scenarii).filter(function (x) { return x.complet; }).map(function (x) {
      var d = SIMU.detaliu(x);
      var t = [];
      if (x.venit !== null) { t.push('venit ipotetic ' + lei(Math.round(x.venit)) + ' pe lună'); }
      if (x.profit !== null) { t.push('profit ipotetic ' + lei(Math.round(x.profit)) + ' pe lună'); }
      if (!t.length) { t.push(mii(x.conversii) + ' unități în plus pe lună'); }
      return 'Scenariu „' + x.nume + '”, cu ipotezele tale: ' + t.join(', ') + '. ' + d.randuri.slice(0, 2).map(function (r) { return r[0] + ': ' + r[1]; }).join(', ') + '. Calcul: ' + d.formula + '. ' + d.nota;
    });
  }

  /* ---------- povestea clientului ---------- */
  var CL = node ? require('./client.js') : root.DG.client;
  // fiecare usa care nu e deschisa, cu raspunsul omului; folosit de raport si de email
  function usiClient(S) {
    var c = S.client;
    if (!c) { return null; }
    if (c.toate) { return { titlu: CL.T.toate, usi: [] }; }
    return { titlu: CL.T.titlu, usi: [c.principala].concat(c.rest).map(function (u) {
      return { nume: u.nume + ' · ușa ' + CL.STARE[u.stare], randuri: [u.titlu, u.usa, CL.T.reparatie + u.reparatie], detaliu: 'Răspunsul ales: ' + u.raspuns };
    }) };
  }
  function sClient(m) {
    var x = usiClient(m.S);
    if (!x) { return ''; }
    return '<section class="rg-sec" id="rg-client" data-sec="client"><h2>' + esc(x.titlu) + '</h2>' +
      x.usi.map(function (u) { return '<article class="rg-card"><h3>' + esc(u.nume) + '</h3>' + u.randuri.map(function (t) { return p(t); }).join('') + p(u.detaliu, 'rg-mic') + '</article>'; }).join('') + '</section>';
  }

  /* ---------- sectiunile: concluzia, prioritatile, departamentul, planul, costurile, calculele ---------- */
  var SECTIUNI = [['rezumat', 'Concluzia'], ['oportunitati', 'Prioritățile'], ['departament', 'Departamentele relevante'],
    ['plan', 'Planul pe etape'], ['costuri', 'Costurile'], ['calcule', 'Calculele detaliate'], ['discutie', 'Discuția individuală']];
  function titlu(id) { return SECTIUNI.filter(function (s) { return s[0] === id; })[0][1]; }
  function sec(id, corp) { return '<section class="rg-sec" id="rg-' + id + '" data-sec="' + id + '"><h2>' + esc(titlu(id)) + '</h2>' + corp + '</section>'; }
  function det(id, scurt, corp) {
    return '<section class="rg-sec" id="rg-' + id + '" data-sec="' + id + '"><details><summary><h2>' + esc(titlu(id)) + '</h2><span class="rg-scurt">' + esc(scurt) + '</span></summary>' +
      '<div class="rg-corp">' + corp + '</div></details></section>';
  }
  // parte din blocul pliat de calcule
  function parte(id, t, corp) { return '<div data-sec="' + id + '"><h3>' + esc(t) + '</h3>' + corp + '</div>'; }

  function cifre(m) {
    var c = m.I.consum, r = m.I.recuperat;
    var out = c.principal ? [['Încasări posibile în plus', c.principal.text + ' pe lună', '']]
      : [['Timp pe lună', textOre(m), ''], ['Valoarea estimată a timpului', textValoare(m), ''],
        ['Timp potențial recuperabil', textRecuperabil(m), r && r.lei_luna_text ? r.lei_luna_text + ' pe lună, ' + r.lei_an_text + ' pe an' : '']];
    return out.concat([['Recomandarea', recomandarea(m), '']]);
  }
  function sRezumat(m) {
    var S = m.S, c = m.I.consum, h = '<section class="rg-sec" id="rg-rezumat" data-sec="rezumat"><header class="rg-cover"><p class="rg-brand">Dirijor · ' + esc(titlu('rezumat')) + '</p>' +
      '<h1>Planul firmei tale' + (m.nume ? ', ' + esc(m.nume) : '') + '</h1>' +
      '<p class="rg-sub">' + esc(numeSector(m) + ' · ' + numeMarime(m)) + '</p><p class="rg-mare">' + esc(c.titlu) + '</p>' + p(c.text) + '<dl class="rg-kpi">';
    cifre(m).forEach(function (k) {
      h += '<div><dt>' + esc(k[0]) + '</dt><dd>' + esc(k[1]) + (k[2] ? '<small class="rg-int">' + esc(k[2]) + '</small>' : '') + '</dd></div>';
    });
    h += '</dl>' + (c.lei !== null ? '<p class="rg-nota-cop">' + esc(NOTA_BANI) + '</p>' : '') + '</header>';
    if (S.avertismente.indexOf('link_vechi') >= 0) { h += '<div class="rg-nota" data-link-vechi><p><strong>' + esc(AVERTISMENTE.link_vechi) + '</strong></p>' + ul(lipsuri(m)) + '</div>'; }
    return h + '</section>';
  }
  function blocuri(l) { return l.map(function (b) { return '<h3>' + esc(b[0]) + '</h3>' + ul(b[1]); }).join(''); }

  function sOportunitati(m) {
    var l = prioritati(m);
    if (!l.length) { l = oportunitati(m); }
    l = l.concat(argumente(m));
    return sec('oportunitati', l.length ? blocuri(l) : p('Din răspunsuri nu reiese încă o oportunitate clară.'));
  }
  function carduri(l) { return l.map(function (b) { return '<article class="rg-card"><h3>' + esc(b[0]) + '</h3>' + b[1].map(function (t) { return p(t); }).join('') + '</article>'; }).join(''); }

  function sDepartament(m) {
    var d = departament(m), h = '<p class="rg-mare">' + esc(d.titlu) + '</p>' + (d.problema ? p(d.problema) : '');
    h += d.echipa.map(function (e) {
      return '<article class="rg-card"><h3>' + esc(e.nume) + '</h3>' + p(e.eticheta, 'rg-meta') + p(e.manager + ' primește comanda și o împarte.') +
        '<h4>Agenții</h4>' + ul(e.agenti) + p('Efort: ' + e.efort + '.') + p('Risc ' + e.risc + '.') + p('Ce verifici tu, la Aprobare: ' + e.aprobare) + p('Rămâne la om: ' + e.ramane) + '</article>';
    }).join('');
    if (d.punctual) { h += p(d.punctual.nume) + (d.punctual.preia.length ? '<h3>Ce preia un șablon sau un sistem</h3>' + ul(d.punctual.preia) : '') + (d.punctual.ramane.length ? '<h3>Ce rămâne la om</h3>' + ul(d.punctual.ramane) : ''); }
    if (d.fara) { h += p(d.fara); }
    if (d.aproape) { h += p(d.aproape); }
    return sec('departament', h);
  }

  function sPlan(m) {
    var pl = plan(m), h = '';
    if (pl.experiment) {
      h += '<h3>Experimentul de 7 zile</h3>' + ul(pl.experiment.pasi, 'ol') + '<h4>Ce notezi</h4>' + ul(pl.experiment.indicatori) + p('Procesul de urmărit: ' + jos(pl.experiment.proces_de_analizat) + '.', 'rg-mic');
    }
    h += '<ol class="rg-plan">' + pl.etape.map(function (e, i) {
      return '<li><span class="rg-punct" aria-hidden="true">' + (i + 1) + '</span><h3>' + esc(e.zile) + '</h3>' + p(e.titlu) + ul(e.pasi) + '</li>';
    }).join('') + '</ol>' + blocuri(riscuri(m));
    return sec('plan', h);
  }

  // cat costa firma o luna de munca pe rolurile implicate; patronul e pretuit cu reperul unui manager angajat
  function roluri(m) {
    var S = m.S, a = m.o.a || {}, solo = S.firma.solo, rows = [], vazut = {};
    function pune(nume, t) {
      if (vazut[nume]) { return; }
      vazut[nume] = true;
      rows.push([nume, lei(Math.round(t.cost_lunar)) + ' pe lună', lei(Math.round(t.lei_ora)), t.segment ? 'medie INS' : 'declarat de tine']);
    }
    S.activitati.forEach(function (x) { var r = CS.rol(x.id); pune(r, CS.tarif(r, S.firma.sector, S.firma.marime, solo ? a.tarif_eu : a.tarif_om)); });
    if (!solo && rows.length) { pune('Tu, ca patron', CS.tarif('Antreprenor', S.firma.sector, S.firma.marime, a.tarif_eu)); }
    return rows;
  }
  function sCosturi(m) {
    var rows = m.F.ore ? roluri(m) : [], h = '';  // fara ore nu aratam sume
    if (rows.length) {
      h += tabel('Cât costă firma o lună de muncă, pe rol', ['Rolul', 'Cost total pe lună', 'Pe oră', 'De unde'], rows) +
        ul([m.S.firma.solo ? 'Lucrezi singur, așa că fiecare oră e prețuită la rolul treburii pe care o faci.' : 'Ora ta e prețuită cu reperul unui manager angajat. Nu e câștigul tău și nu sunt bani economisiți.',
          'Cifrele sunt medii INS pentru sectorul privat, aduse la zi printr-o ipoteză.',
          'Mediile pot fi mari pentru firmele mici. Dacă știi costul tău real, el contează.']);
    }
    return sec('costuri', h + blocuri(resurse(m)));
  }

  function situatia(m) {
    var S = m.S, h = '<p><strong>Dependența de tine.</strong> ' + esc(DEPENDENTA[S.dependenta.nivel]) + '</p>';
    var op = S.blocaje.filter(function (b) { return b.tip === 'oprire'; }).map(function (b) { return b.text; });
    var gr = S.blocaje.filter(function (b) { return b.tip === 'greseala'; }).map(function (b) { return b.text; });
    if (op.length) { h += '<p>Ce se oprește când lipsești:</p>' + ul(op); }
    if (gr.length) { h += '<p>Ce s-a întâmplat deja:</p>' + ul(gr); }
    var vr = K.vreauFraze(S, false);
    if (vr) { h += p(vr.ales, 'rg-mic'); }
    if (S.dorinta) { h += p('Ținta aleasă pentru timpul recuperat: ' + DORINTA[S.dorinta][0] + '.', 'rg-mic'); }
    return h;
  }

  function activitati(m) {
    return m.S.activitati.map(function (x) {
      var h = m.F.ore && x.id in m.F.ore.activitati ? ore(m.F.ore.activitati[x.id]) + ' pe lună' : 'ore nespuse';
      return '<article class="rg-card"><h4>' + esc(x.nume) + '</h4>' + p(h + ' · face: ' + (x.cine === 'amandoi' && x.pondere_eu === null ? IMPARTIRE_NECUNOSCUTA : CINE[x.cine] || 'nu știm') + ' · azi: ' + MOD[x.mod || 'nustiu'], 'rg-meta') +
        (x.preia.length ? '<p>Ce poate prelua sistemul:</p>' + ul(x.preia) : p('Pentru această activitate nu avem o descriere de automatizare.')) +
        (x.ramane_om.length ? '<p>Ce rămâne la om:</p>' + ul(x.ramane_om) : '') +
        (x.preia.length && proces(m, x.id) && proces(m, x.id).control ? p('Verificare: ' + proces(m, x.id).control) : '') + '</article>';
    }).join('') || p('Nu ai ales încă activități.');
  }

  function estimari(m) {
    var f = m.F, h = '';
    if (!f.ore) { return p(MOTIVE.fara_ore); }
    if (neplauzibil(m)) { return p(AVERTISMENTE.ore_neplauzibile); }
    var total = m.I.consum.ore !== null ? cuInterval(textOre(m), intOre(m)) : ore(f.ore.total.mid) + ' pe lună';
    var valoare = m.I.consum.lei !== null ? cuInterval(textValoare(m), intValoare(m)) : mijlocLei(f.lei.total) + ' pe lună';
    var rows = [['Timpul total consumat de firmă', total, valoare]];
    rows.push(['Timpul tău', ore(f.ore.antreprenor) + ' pe lună', lei(f.lei.antreprenor) + ' pe lună']);
    if (!m.S.firma.solo) {
      rows.push(['Timpul echipei', ore(f.ore.echipa) + ' pe lună', lei(f.lei.echipa) + ' pe lună']);
      if (f.ore.necunoscut) { rows.push(['Neatribuit', ore(f.ore.necunoscut) + ' pe lună', cuInterval(mijlocLei(f.lei.necunoscut) + ' pe lună', f.lei.necunoscut.lo !== f.lei.necunoscut.hi ? 'între ' + mii(f.lei.necunoscut.lo) + ' și ' + lei(f.lei.necunoscut.hi) : '')]); }
    }
    var r = f.recuperabil, rec = m.I.recuperat;
    if (rec) {
      rows.push(['Potențial recuperabil', cuInterval(textRecuperabil(m), intRecuperabil(m)),
        cuInterval(rec.lei_luna_text ? rec.lei_luna_text + ' pe lună' : 'sub 10 lei pe lună', r.lei && r.lei.lo !== r.lei.hi ? 'între ' + mii(r.lei.lo) + ' și ' + lei(r.lei.hi) : '')]);
    }
    h += tabel('Timpul și valoarea lui', ['Ce măsurăm', 'Ore', 'Valoare estimată'], rows);
    var an = f.resurse.an;
    h += p('Pe an: ' + ore(an.ore.total) + ' de muncă. Ca timp, asta valorează ' + plajaLei(an.lei.total) + '; nu sunt bani în plus.');
    var c = f.componente;
    if (c && rec) {
      h += tabel('Ce se întâmplă cu orele analizate, pe lună', ['Parte', 'Ore'], [['Rămâne în sarcina omului', ore(c.neautomatizabil)],
        ['Verificare, corectare și aprobare', ore(c.verificare)], ['Întreținerea sistemului', ore(c.intretinere)], ['Se poate elibera', ore(rec.ore)]]);
    }
    h += r.motiv ? p(MOTIVE[r.motiv]) : p('La timpul recuperabil am scăzut deja verificarea umană și întreținerea sistemelor.');
    return h + p('Timpul eliberat nu taie singur o plată.', 'rg-mic');
  }

  function sCalcule(m) {
    var S = m.S, x = usiClient(S), dims = dimensiuni(m), rows = registru(m);
    var h = parte('estimari', 'Timp și cost, estimat', p('Cost pe oră = costul lunar total al firmei pentru rol, împărțit la ' + CS.ORE_LUNA + ' de ore (o lună de muncă).') +
      p('Sursa: ' + SURSA_INS) + estimari(m));
    h += parte('scenarii', 'Scenariile de creștere', blocuri(scenariiCrestere(m)));
    h += parte('dimensiuni', 'Cele cinci dimensiuni', dims.length ? carduri(dims) : p('Cele cinci dimensiuni nu sunt disponibile în această pagină.'));
    h += parte('situatia', 'Situația actuală', situatia(m));
    if (x) {
      h += parte('client', x.titlu, x.usi.map(function (u) { return '<article class="rg-card"><h4>' + esc(u.nume) + '</h4>' + u.randuri.map(function (t) { return p(t); }).join('') + p(u.detaliu, 'rg-mic') + '</article>'; }).join(''));
    }
    h += parte('activitati', 'Activitățile analizate', activitati(m));
    h += parte('ipoteze', 'Registrul ipotezelor', rows.length ? tabel('Registrul ipotezelor', ['Ipoteza', 'Valoarea', 'Clasa'], rows) +
      p('Azi niciun procent de preluare nu e validat prin implementare reală la un client.', 'rg-mic') : p('Registrul nu e disponibil în această pagină.'));
    h += parte('limite', 'Ipoteze și limite', ul(limite(m)));
    return det('calcule', 'cum am calculat, de unde vin cifrele și ce nu știm', h);
  }

  function selInterval(n) {
    function sel(nume, et, arr) {
      return '<label>' + et + '<select name="' + nume + n + '" required><option value="">Alege</option>' +
        arr.map(function (z) { return '<option value="' + z[0] + '">' + z[1] + '</option>'; }).join('') + '</select></label>';
    }
    return '<fieldset><legend>Intervalul ' + n + (n === 1 ? ', cel preferat' : ', a doua variantă') + '</legend>' + sel('zi', 'Ziua', ZILE) + sel('parte', 'Partea zilei', PARTI) + '</fieldset>';
  }
  function linkProgramare(o) {
    var l = (o && o.linkProgramare) || (root.DG && root.DG.config && root.DG.config.LINK_PROGRAMARE) || '';
    return /^https:\/\/[^\s"'<>]+$/.test(l) ? l : '';
  }
  function invitatie(m) {
    var d = m.S.dorinta ? DORINTA[m.S.dorinta] : null;
    return { text: INVITATIE, cine: CINE_DISCUTA, personal: d ? d[1] : '' };
  }
  function sDiscutie(m) {
    var i = invitatie(m), lp = linkProgramare(m.o);
    var h = p(i.text) + (i.personal ? p(i.personal) : '') + p(i.cine);
    if (lp) { h += '<p class="rg-fara-tipar"><a class="rg-btn rg-btn-p" data-programare href="' + esc(lp) + '" target="_blank" rel="noopener noreferrer">Alege un interval în calendar</a></p>'; }
    h += '<form class="rg-cerere rg-fara-tipar" data-cerere novalidate><p>Alege două intervale care ți se potrivesc. Ora o stabilim împreună.</p><div class="rg-doua">' + selInterval(1) + selInterval(2) + '</div>' +
      '<p class="rg-eroare" role="alert" data-eroare hidden></p><button type="submit" class="rg-btn' + (lp ? '' : ' rg-btn-p') + '">Cere discuția 1:1</button><p class="rg-ok" role="status" data-ok hidden></p></form>';
    return sec('discutie', h);
  }

  function html(o) {
    var m = model(o);
    var h = '<div class="rg" data-raport><div class="rg-bara rg-fara-tipar"><a class="rg-btn" href="#rg-discutie" data-salt>Vreau discuția 1:1</a>' +
      '<button type="button" class="rg-btn" data-tipareste>Tipărește sau salvează PDF</button></div>' +
      sRezumat(m) + sOportunitati(m) + sDepartament(m) + sPlan(m) + sCosturi(m) + sCalcule(m) + sDiscutie(m) + '</div>';
    return m.S.firma.sector === 'sanatate' ? K.pacientiHtml(h) : h;
  }

  /* ---------- in pagina ---------- */
  function deseneaza(el, o) {
    o = o || {};
    if (!el) { return null; }
    if (el.__rg) { el.__rg(); }
    var m = model(o);
    el.innerHTML = html(o);
    var rad = el.querySelector('[data-raport]'), stare = null;
    function inainteDeTipar() {
      stare = [].map.call(rad.querySelectorAll('details'), function (d) { var x = d.open; d.open = true; return x; });
    }
    function dupaTipar() {
      if (stare) { [].forEach.call(rad.querySelectorAll('details'), function (d, i) { d.open = !!stare[i]; }); stare = null; }
    }
    if (root.addEventListener) { root.addEventListener('beforeprint', inainteDeTipar); root.addEventListener('afterprint', dupaTipar); }
    el.__rg = function () {
      if (root.removeEventListener) { root.removeEventListener('beforeprint', inainteDeTipar); root.removeEventListener('afterprint', dupaTipar); }
      el.__rg = null;
    };
    rad.addEventListener('click', function (ev) {
      var t = ev.target.closest ? ev.target : null;
      if (!t) { return; }
      if (t.closest('[data-tipareste]') && root.print) { root.print(); }
      // fara schimbare de hash: linkul raportului (#r=) ramane in bara de adrese
      if (t.closest('[data-salt]')) { ev.preventDefault(); var d = rad.querySelector('#rg-discutie'); if (d) { d.scrollIntoView(); } }
      if (t.closest('[data-programare]') && o.eveniment) { o.eveniment('diag_cta_programare', { loc: 'raport' }); }
    });
    var form = rad.querySelector('[data-cerere]');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var er = form.querySelector('[data-eroare]'), ok = form.querySelector('[data-ok]'), btn = form.querySelector('button[type=submit]');
      er.hidden = true; ok.hidden = true;
      var v = function (n) { return form.elements[n] ? form.elements[n].value : ''; };
      var i1 = { zi: v('zi1'), parte: v('parte1') }, i2 = { zi: v('zi2'), parte: v('parte2') };
      function eroare(t) { er.textContent = t; er.hidden = false; }
      if (!i1.zi || !i1.parte || !i2.zi || !i2.parte) { eroare('Alege ziua și partea zilei pentru ambele intervale.'); return; }
      if (i1.zi === i2.zi && i1.parte === i2.parte) { eroare('Cele două intervale sunt la fel. Alege unul diferit.'); return; }
      function esec(e) {
        btn.disabled = false;
        eroare(e && e.message === 'fara_date' ? 'Cererea nu a plecat: nu mai avem datele tale de contact în această pagină. Scrie-ne la contact@dirijorai.com.' : 'Nu am putut trimite cererea acum. Încearcă din nou.');
      }
      if (typeof o.onCerere !== 'function') { eroare('Cererea nu se poate trimite de aici. Scrie-ne la contact@dirijorai.com.'); return; }
      btn.disabled = true;
      try {
        Promise.resolve(o.onCerere({ intervale: [i1, i2] })).then(function () { ok.textContent = 'Am notat cele două intervale.'; ok.hidden = false; }, esec);
      } catch (e) { esec(e); }
    });
    return { distruge: el.__rg };
  }

  var api = { usiClient: usiClient, departament: departament, html: html, deseneaza: deseneaza, model: model, plan: plan, propozitii: propozitii, invitatie: invitatie,
    argumente: argumente, oportunitati: oportunitati, dimensiuni: dimensiuni, prioritati: prioritati, scenariiCrestere: scenariiCrestere,
    resurse: resurse, roluri: roluri, concluzieScurta: concluzieScurta, riscuri: riscuri, registru: registru, cifre: cifre, limite: limite, scenarii: scenarii, recomandarea: recomandarea,
    texte: { ore: textOre, valoare: textValoare, recuperabil: textRecuperabil, intOre: intOre, intValoare: intValoare, intRecuperabil: intRecuperabil, notaBani: NOTA_BANI }, sectiuni: SECTIUNI };
  if (node) { module.exports = api; }
  root.DG = root.DG || {};
  root.DG.raport = api;
})(typeof window !== 'undefined' ? window : globalThis);
