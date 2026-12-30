/* raport.js - raportul complet al diagnosticului v3 (MISIUNE, sectiunile 9 si 10).
   DG.raport.deseneaza(el, {a, S, nume, onCerere, eveniment, linkProgramare}) ; DG.raport.html(o) in node.
   Orele, leii si recuperabilul vin doar din Sumar prin DG.sumar.afiseaza; planul si costurile de implementare
   vin din DG.motor, pe aceleasi ore. Textele despre activitati vin din continut.js. Script clasic + module.exports. */
(function (root) {
  'use strict';

  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var K = node ? require('./continut.js') : root.DG.continut;
  var SM = node ? require('./sumar.js') : root.DG.sumar;
  var MO = node ? require('./motor.js') : root.DG.motor;
  var C = node ? require('./coeficienti.js') : root.DG.coef;

  var SL = C.general.saptamani_pe_luna.valoare;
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
  var INVITATIE = 'Ai acum o imagine asupra proceselor pe care le-ai putea automatiza. În sesiunea individuală analizăm împreună aceste oportunități, validăm estimările și stabilim direcția de implementare potrivită firmei tale.';
  var CINE_DISCUTA = 'Discuția poate avea loc cu Marian sau Raluca.';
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

  // aceeasi intrare pe care o da sumar.js motorului: orele din Sumar, pe saptamana
  function rulare(a, S) {
    var cand = S.activitati.filter(function (x) { return x.id !== 'alta' && x.id !== 'k_coordonare' && x.ore && x.ore.mid > 0; }).slice(0, C.limite.procese_max);
    if (!cand.length) { return { procese: {}, ore_sapt: null, constructor: null }; }
    var det = {};
    cand.forEach(function (x) {
      det[x.id] = { ore: { lo: x.ore.lo / SL, mid: x.ore.mid / SL, hi: x.ore.hi / SL }, pondere_eu: x.pondere_eu };
      if (x.mod !== 'nustiu') { det[x.id].mod = x.mod; }
    });
    var r = { sector: S.firma.sector, marime: S.firma.marime, procese: cand.map(function (x) { return x.id; }), det: det, opriri: lista(a.opriri), incidente: lista(a.incidente) };
    ['info_loc', 'proceduri', 'ai'].forEach(function (k) { if (a[k]) { r[k] = a[k]; } });
    var z = MO.calculeaza(r);
    var procese = {};
    z.procese.forEach(function (x) { procese[x.id] = x; });
    return { procese: procese, ore_sapt: z.plan.ore_sapt, constructor: z.plan.constructor };
  }

  function model(o) {
    o = o || {};
    var a = o.a || {};
    var S = o.S || SM.construieste(a);
    var m = { o: o, a: a, S: S, F: SM.afiseaza(S), nume: String(o.nume || '').replace(/\s+/g, ' ').trim().split(' ')[0] };
    m.motor = rulare(a, S);
    // prima automatizare din Sumar sta in fata; restul in ordinea scorului din motor
    var P = m.motor.procese;
    var toti = Object.keys(P).filter(function (id) { var x = activitate(m, id); return x && x.net && x.net.mid > 0 && S.recuperabil.lo !== null; })
      .sort(function (i, j) { return P[j].prioritate.scor - P[i].prioritate.scor || (i < j ? -1 : 1); });
    m.ordine = (S.prima.etape || []).slice(); // hotarata in sumar.js, aceeasi ca etapele din cladire
    m.amanate = toti.filter(function (id) { return m.ordine.indexOf(id) < 0; });
    return m;
  }

  function numeSector(m) { return optiune('sector', m.S.firma.sector) || 'domeniu nespus'; }
  function numeMarime(m) { return optiune('marime', m.S.firma.marime) || 'număr de oameni nespus'; }
  function titluPrima(m) {
    var t = m.S.prima.tip, x = m.S.prima.id ? activitate(m, m.S.prima.id) : null;
    if (t === 'automatizare') { return x.nume; }
    if (t === 'delegare') { return 'Întâi predai o parte unui om din echipă'; }
    if (t === 'pregatire') { return 'Întâi pui în ordine informația și pașii' + (x ? ' pentru ' + jos(x.nume) : ''); }
    return 'Întâi măsori o săptămână';
  }
  /* estimarea de mijloc e textul principal; intervalul sta dedesubt (textul «int...» e gol cand nu exista) */
  function textOre(m) { var f = m.F.ore; return f ? (f.minim ? 'cel puțin ' : '') + ore(f.total.mid) + ' pe lună' : 'fără ore declarate'; }
  function intOre(m) { var f = m.F.ore; return f && f.total.lo !== f.total.hi ? 'între ' + mii(f.total.lo) + ' și ' + ore(f.total.hi) : ''; }
  function mijlocLei(v) { return v.lo === v.hi ? lei(v.lo) : 'în jur de ' + lei(v.mid != null ? v.mid : Math.round((v.lo + v.hi) / 20) * 10); }
  function textValoare(m) { var f = m.F.lei; return f ? mijlocLei(f.total) + ' pe lună' : 'fără ore declarate'; }
  function intValoare(m) { var f = m.F.lei; return f && f.total.lo !== f.total.hi ? 'între ' + mii(f.total.lo) + ' și ' + lei(f.total.hi) : ''; }
  function textRecuperabil(m) {
    var r = m.F.recuperabil;
    if (r.motiv) { return 'încă nu se poate estima'; }
    if (r.mic && r.hi === 0) { return 'câștig mic'; }
    if (!(r.mid > 0)) { return 'până la ' + ore(r.hi) + ' pe lună'; }
    return (r.lo === r.hi ? '' : 'în jur de ') + ore(r.mid) + ' pe lună';
  }
  function intRecuperabil(m) {
    var r = m.F.recuperabil;
    if (r.motiv || r.lo === r.hi || !(r.mid > 0)) { return ''; }
    return r.lo === 0 ? 'până la ' + ore(r.hi) : 'între ' + mii(r.lo) + ' și ' + ore(r.hi);
  }
  function cuInterval(t, i) { return i ? t + ' (' + i + ')' : t; }

  function propozitii(m) {
    var out = [], f = m.F;
    if (f.ore) {
      out.push('Activitățile analizate îți ocupă ' + cuInterval(textOre(m), intOre(m)) + ', după orele declarate de tine. Nu tot acest timp e pierdut.');
      out.push('La tarifele folosite, timpul acesta valorează ' + cuInterval(textValoare(m), intValoare(m)) + '.');
    } else { out.push('Ai ales activitățile, dar nu avem ore pentru ele. Primul pas e să le măsori.'); }
    if (f.recuperabil.motiv) { out.push(MOTIVE[f.recuperabil.motiv]); }
    else if (f.recuperabil.mic) { out.push('Ce s-ar putea recupera prin automatizare e puțin, așa că nu îți propunem să automatizezi acum.'); }
    else { out.push('Estimăm că s-ar putea recupera ' + cuInterval(textRecuperabil(m), intRecuperabil(m)) + ', după ce scădem verificarea și întreținerea.'); }
    out.push('De unde merită să începi: ' + punct(titluPrima(m)));
    if (m.S.prima.departament) { out.push('Departamentul recomandat: ' + punct(m.S.prima.departament.nume)); }
    var vr = K.vreauFraze(m.S, !!(m.F.recuperabil && m.F.recuperabil.mic));
    if (vr) { out.push(vr.ales, vr.timp); }
    return out;
  }

  /* ---------- planul pe 30, 60, 90 de zile ---------- */
  function saptamani(de_, pana) { return de_ === pana ? 'săptămâna ' + de_ : 'săptămânile ' + de_ + '-' + pana; }
  function etapaDe(s) { return s <= 4 ? 0 : (s <= 9 ? 1 : (s <= 13 ? 2 : 3)); }

  function plan(m) {
    var S = m.S, et = [[], [], [], []], cum = 0, ultima = 0;
    var tip = S.prima.tip;
    var disp = m.motor.ore_sapt;
    var mic = S.recuperabil.lo !== null && S.recuperabil.hi < 0.5 * SL;
    if (tip === 'masurare') {
      if (mic) {
        et[0].push('Păstrează felul de lucru de acum și notează o săptămână unde se duce timpul.');
        et[1].push('Alege o singură activitate repetitivă și scrie pașii ei pe o pagină.');
        et[2].push('Refă diagnosticul. Automatizezi doar dacă apar ore mai multe decât acum.');
      } else {
        et[0].push('Notează o săptămână, zilnic, cât durează fiecare activitate și cine o face.');
        et[1].push('Refă diagnosticul cu orele măsurate și alege o singură activitate.');
        et[2].push('Pregătește prima automatizare doar dacă cifrele măsurate o justifică.');
      }
      return { etape: et, automatizari: false, peste: [] };
    }
    if (tip === 'delegare') {
      et[0].push('Alege un lucru care așteaptă după tine, scrie pașii lui și dă-l unui om din echipă.');
      et[0].push('Stabiliți ce poate hotărî singur și ce îți trimite spre aprobare.');
      ultima = 4; cum = disp ? 4 * disp : 0;
    }
    if (tip === 'pregatire') {
      et[0].push('Strânge informația într-un singur loc și scrie pașii activității alese.');
      ultima = 4; cum = disp ? 4 * disp : 0;
    }
    var peste = [];
    m.ordine.slice(0, 3).forEach(function (id) {
      var x = activitate(m, id), pr = m.motor.procese[id], P = proces(m, id);
      var h = pr.implementare.ore_constructie || pr.implementare.ore;
      cum += (h.lo + h.hi) / 2;
      var start = ultima + 1;
      var sfarsit = Math.max(start, Math.ceil(cum / disp - 1e-9));
      ultima = sfarsit;
      var text = x.nume + ': ' + saptamani(start, sfarsit) + ', ' + interval(h.lo, h.hi, ore) + ' de lucru' +
        (m.motor.constructor === 'patron' ? ' ale tale' : ' ale unui specialist sau ale unui om desemnat') + '.';
      if (etapaDe(sfarsit) > 2) { peste.push(x.nume); }
      var e0 = Math.min(2, etapaDe(start)), e1 = Math.min(2, etapaDe(sfarsit));
      if (etapaDe(start) > 2) { return; }
      et[e0].push('Începi. ' + text + (P.primul_pas ? ' Primul pas: ' + punct(jos(P.primul_pas)) : ''));
      for (var k = e0 + 1; k <= e1; k++) { et[k].push('Continui construcția și proba pentru ' + jos(x.nume) + ', alături de felul vechi, cu verificare la fiecare rezultat.'); }
    });
    if (!m.ordine.length) { et[1].push('Refă diagnosticul după ce ai predat și măsurat.'); }
    if (!et[1].length) { et[1].push('Folosește prima automatizare în paralel cu felul vechi și notează corecturile.'); }
    if (!et[2].length) { et[2].push('Compară orele măsurate cu estimarea și hotărăște ce urmează.'); }
    return { etape: et, automatizari: m.ordine.length > 0, peste: peste, ore_sapt: disp };
  }

  function pasiConcreti(m) {
    var S = m.S, out = lista(S.prima.pasi).map(punct);
    if (S.prima.tip === 'masurare') {
      out = ['Notează o săptămână, zilnic, câte minute merg pe fiecare activitate.', 'Scrie lângă fiecare cine a făcut-o și ce a ieșit greșit.'];
    } else if (S.prima.tip === 'delegare') {
      out = ['Scrie lucrurile care te-au așteptat săptămâna asta.', 'Alege unul care se poate preda și scrie pașii lui.'].concat(out);
    }
    out.push('Numește omul care verifică rezultatul înainte să plece.');
    out.push('După prima săptămână de lucru, compară timpul măsurat cu cel declarat aici.');
    return out;
  }

  function limite(m) {
    var S = m.S, out = [], t = m.F.lei && m.F.lei.tarife;
    out.push('Orele sunt cele alese de tine. Dintr-un interval folosim mijlocul la totaluri și păstrăm capetele ca limite.');
    out.push('Luna are în calcul ' + String(SL).replace('.', ',') + ' săptămâni. Rotunjim doar la afișare.');
    if (t) {
      out.push('Tarife pe oră folosite: ' + lei(t.eu) + ' pentru ora ta și ' + lei(t.om) + ' pentru ora unui om din echipă' +
        (t.implicit ? '. Sunt valori de lucru, pe care le poți schimba.' : ', cu valorile date de tine.'));
    }
    if (m.F.ore && m.F.ore.necunoscut > 0) { out.push('La ' + ore(m.F.ore.necunoscut) + ' nu știm cum se împart între tine și echipă sau cine le face, așa că valoarea lor apare ca interval.'); }
    lista(S.ipoteze).forEach(function (x) { if (x.indexOf('Tarifele') !== 0) { out.push(x); } else { out.push('Procentele de preluare sunt estimări de lucru, fără o măsurătoare în firma ta.'); } });
    lista(S.avertismente).forEach(function (k) { if (AVERTISMENTE[k]) { out.push(AVERTISMENTE[k]); } });
    var nm = lista(S.nemasurate).map(function (id) { return activitate(m, id).nume; });
    if (nm.length) { out.push('Fără ore: ' + nm.join(', ') + '. Aceste activități nu intră în cifre.'); }
    out.push('Am analizat doar activitățile alese. Restul firmei nu a fost evaluat.');
    out.push('Costurile de implementare sunt intervale de lucru, nu o ofertă.');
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
    if (!lista(m.a.opriri).length) { out.push('Nu știm ce se oprește când lipsești.'); }
    return out;
  }

  // departamentul recomandat, cu aceleasi date in raport si in email
  function departament(m) {
    var pr = m.S.prima, x = pr.id ? activitate(m, pr.id) : null, construit = pr.tip === 'automatizare' || pr.tip === 'pregatire';
    var verificare = '';
    if (pr.tip === 'automatizare') {
      var P = proces(m, pr.id);
      verificare = punct(lista(pr.control).join(' ') || (P && P.control) || 'Un om verifică rezultatul înainte să plece.');
    }
    return {
      titlu: pr.departament ? 'Departamentul recomandat: ' + pr.departament.nume : 'Încă nu recomandăm un departament',
      prima: titluPrima(m), deCe: lista(pr.motive).slice(), preia: construit && x ? x.preia.slice() : [],
      ramane: x ? x.ramane_om.slice() : [], primulPas: punct(lista(pr.pasi)[0] || pasiConcreti(m)[0]), verificare: verificare
    };
  }

  /* ---------- povestea clientului ---------- */
  var CL = node ? require('./client.js') : root.DG.client;
  // fiecare usa care nu e deschisa, cu raspunsul omului; folosit de raport si de email
  function usiClient(S) {
    var c = S.client;
    if (!c) { return null; }
    if (c.toate) { return { titlu: CL.T.toate, usi: [] }; }
    return { titlu: CL.T.titlu, usi: [c.principala].concat(c.rest).map(function (u) {
      return { nume: u.nume + ' · ușa ' + CL.STARE[u.stare], randuri: [u.titlu, CL.T.raspuns + u.raspuns, u.usa, CL.T.reparatie + u.reparatie] };
    }) };
  }
  function sClient(m) {
    var x = usiClient(m.S);
    if (!x) { return ''; }
    return '<section class="rg-sec" id="rg-client" data-sec="client"><h2>' + esc(x.titlu) + '</h2>' +
      x.usi.map(function (u) { return '<article class="rg-card"><h3>' + esc(u.nume) + '</h3>' + u.randuri.map(function (t) { return p(t); }).join('') + '</article>'; }).join('') + '</section>';
  }

  /* ---------- sectiunile ---------- */
  var SECTIUNI = [['rezumat', 'Rezumatul diagnosticului'], ['prima', 'Departamentul recomandat'], ['pasi', 'Pașii pentru a începe: ce faci săptămâna asta'], ['plan', 'Planul pe 30, 60 și 90 de zile'], ['situatia', 'Situația actuală'], ['cladire', 'Clădirea firmei tale'], ['activitati', 'Activitățile analizate'],
    ['estimari', 'Timp și cost, estimat'], ['procese', 'Procesele automatizabile'], ['ordine', 'Ordinea implementării'],
    ['resurse', 'Resurse și condiții'], ['riscuri', 'Riscuri și verificări umane'], 
    ['limite', 'Ipoteze și limite'], ['discutie', 'Discuția individuală']];
  function titlu(id) { return SECTIUNI.filter(function (s) { return s[0] === id; })[0][1]; }
  function sec(id, corp) { return '<section class="rg-sec" id="rg-' + id + '" data-sec="' + id + '"><h2>' + esc(titlu(id)) + '</h2>' + corp + '</section>'; }
  function det(id, scurt, corp) {
    return '<section class="rg-sec" id="rg-' + id + '" data-sec="' + id + '"><details><summary><h2>' + esc(titlu(id)) + '</h2><span class="rg-scurt">' + esc(scurt) + '</span></summary>' +
      '<div class="rg-corp">' + corp + '</div></details></section>';
  }
  function nrAct(n) { return n === 1 ? '1 activitate' : n + ' activități'; }

  function sCoperta(m) {
    var S = m.S, h = '<header class="rg-cover"><p class="rg-brand">Dirijor</p><h1>Planul de automatizare al firmei tale' + (m.nume ? ', ' + esc(m.nume) : '') + '</h1>' +
      '<p class="rg-sub">' + esc(numeSector(m) + ' · ' + numeMarime(m)) + '</p><dl class="rg-kpi">';
    [['Timp pe lună', textOre(m), intOre(m)], ['Valoarea estimată a timpului', textValoare(m), intValoare(m)], ['Timp potențial recuperabil', textRecuperabil(m), intRecuperabil(m)], ['Prima mișcare', titluPrima(m), '']].forEach(function (k) {
      h += '<div><dt>' + esc(k[0]) + '</dt><dd>' + esc(k[1]) + (k[2] ? '<small class="rg-int">' + esc(k[2]) + '</small>' : '') + '</dd></div>';
    });
    h += '</dl>' + (S.recuperabil.lo !== null && m.F.lei ? '<p class="rg-nota-cop">' + esc(NOTA_BANI) + '</p>' : '') + '</header>';
    if (S.avertismente.indexOf('link_vechi') >= 0) { h += '<div class="rg-nota" data-link-vechi><p><strong>' + esc(AVERTISMENTE.link_vechi) + '</strong></p>' + ul(lipsuri(m)) + '</div>'; }
    return h;
  }

  function sSituatia(m) {
    var S = m.S, f = m.F.ore, h = '';
    if (f) {
      h += tabel('Cine duce orele, pe lună', ['Cine', 'Ore'], [['Tu', ore(f.antreprenor)], ['Echipa', ore(f.echipa)], ['Împărțire necunoscută', ore(f.necunoscut)], ['Total', ore(f.total.mid)]]
        .filter(function (r) { return !(S.firma.solo && r[0] === 'Echipa') && !(f.necunoscut === 0 && r[0] === 'Împărțire necunoscută'); }));
    }
    h += '<p><strong>Dependența de tine.</strong> ' + esc(DEPENDENTA[S.dependenta.nivel]) + '</p>';
    var op = S.blocaje.filter(function (b) { return b.tip === 'oprire'; }).map(function (b) { return b.text; });
    var gr = S.blocaje.filter(function (b) { return b.tip === 'greseala'; }).map(function (b) { return b.text; });
    if (op.length) { h += '<h3>Ce se oprește când lipsești</h3>' + ul(op); }
    if (gr.length) { h += '<h3>Ce s-a întâmplat deja</h3>' + ul(gr); }
    if (S.dorinta) { h += p('Cu timpul recuperat ai vrea: ' + DORINTA[S.dorinta][0] + '.'); }
    return sec('situatia', h);
  }

  function sCladire(m) {
    function usiPe(e) { return (m.S.usi || []).filter(function (u) { return u.etaj === e.nivel; }); }
    function atins(e) { return e.activitati.length || e.blocaje.length || usiPe(e).length; }
    var rows = m.S.etaje.slice().reverse().filter(atins).map(function (e) {
      var st = [];
      if (e.activitati.length) { st.push(e.activitati.map(function (id) { return activitate(m, id).nume; }).join(', ')); }
      if (usiPe(e).length) { st.push(CL.textUsi(usiPe(e))); }
      var h = m.F.ore && e.nivel in m.F.ore.etaje ? ore(m.F.ore.etaje[e.nivel]) : (e.activitati.length || usiPe(e).length ? 'fără ore' : 'nu ne-ai spus despre el');
      return [e.nume, st.join('; ') || '-', h, e.etapa ? (e.etapa === 1 ? 'prima zonă' : 'etapa ' + e.etapa) : '-'];
    });
    var alt = m.S.etaje.filter(function (e) { return !atins(e); }).map(function (e) { return e.nume; });
    return sec('cladire', '<div data-cladire></div>' + (rows.length ? tabel('Etajele atinse de răspunsurile tale', ['Etaj', 'Activități', 'Ore pe lună', 'Când'], rows) : p('Nu ai ales încă activități.')) +
      (alt.length ? p('Nu ne-ai spus despre: ' + alt.join(', ') + '.', 'rg-mic') : ''));
  }

  function sActivitati(m) {
    var S = m.S;
    var corp = S.activitati.map(function (x) {
      var h = m.F.ore && x.id in m.F.ore.activitati ? ore(m.F.ore.activitati[x.id]) + ' pe lună' : 'ore nespuse';
      return '<article class="rg-card"><h3>' + esc(x.nume) + '</h3>' + p(h + ' · face: ' + (x.cine === 'amandoi' && x.pondere_eu === null ? IMPARTIRE_NECUNOSCUTA : CINE[x.cine] || 'nu știm') + ' · azi: ' + MOD[x.mod || 'nustiu'], 'rg-meta') +
        (x.preia.length ? '<h4>Ce poate prelua sistemul</h4>' + ul(x.preia) : p('Pentru această activitate nu avem o descriere de automatizare.')) +
        (x.ramane_om.length ? '<h4>Ce rămâne la om</h4>' + ul(x.ramane_om) : '') + '</article>';
    }).join('');
    return det('activitati', nrAct(S.activitati.length) + ': ce preia sistemul și ce rămâne la om', corp || p('Nu ai ales încă activități.'));
  }

  function sEstimari(m) {
    var f = m.F, h = '';
    if (!f.ore) { return det('estimari', 'fără ore declarate', p(MOTIVE.fara_ore)); }
    var rows = [['Timpul total consumat de firmă', cuInterval(textOre(m), intOre(m)), cuInterval(textValoare(m), intValoare(m))]];
    rows.push(['Timpul tău', ore(f.ore.antreprenor) + ' pe lună', lei(f.lei.antreprenor) + ' pe lună']);
    if (!m.S.firma.solo) {
      rows.push(['Timpul echipei', ore(f.ore.echipa) + ' pe lună', lei(f.lei.echipa) + ' pe lună']);
      if (f.ore.necunoscut) { rows.push(['Neatribuit', ore(f.ore.necunoscut) + ' pe lună', cuInterval(mijlocLei(f.lei.necunoscut) + ' pe lună', f.lei.necunoscut.lo !== f.lei.necunoscut.hi ? 'între ' + mii(f.lei.necunoscut.lo) + ' și ' + lei(f.lei.necunoscut.hi) : '')]); }
    }
    var r = f.recuperabil;
    if (!r.motiv) {
      rows.push(['Potențial recuperabil', cuInterval(textRecuperabil(m), intRecuperabil(m)),
        cuInterval(mijlocLei(r.lei) + ' pe lună', r.lei.lo !== r.lei.hi ? 'între ' + mii(r.lei.lo) + ' și ' + lei(r.lei.hi) : '')]);
    }
    h += tabel('Timpul și valoarea lui', ['Ce măsurăm', 'Ore', 'Valoare estimată'], rows);
    h += p(NOTA_BANI);
    h += r.motiv ? p(MOTIVE[r.motiv]) : p('La timpul recuperabil am scăzut deja verificarea umană și întreținerea sistemelor.');
    var cost = m.ordine.map(function (id) {
      var pr = m.motor.procese[id], o = pr.implementare.ore_constructie || pr.implementare.ore, li = pr.instrumente_luna, it = pr.intretinere && pr.intretinere.ore_luna.mid;
      return [activitate(m, id).nume, interval(o.lo, o.hi, ore), li.hi > 0 ? interval(Math.round(li.lo / 10) * 10, Math.round(li.hi / 10) * 10, lei) : 'fără abonament în plus',
        it != null ? (it < 1 ? 'sub o oră' : ore(Math.round(it))) : '-'];
    });
    if (cost.length) {
      h += tabel('Efortul și costul implementării', ['Automatizarea', 'Construcție, o singură dată', 'Instrumente pe lună', 'Întreținere pe lună'], cost) +
        p('Abonamentele pot fi aceleași pentru mai multe automatizări, de aceea nu le adunăm.', 'rg-mic');
    }
    return det('estimari', textOre(m) + ', recuperabil: ' + textRecuperabil(m), h);
  }

  function sPrima(m) {
    var d = departament(m);
    var h = '<div class="rg-prima"><p class="rg-mare">' + esc(d.titlu) + '</p><p><strong>Prima automatizare:</strong> ' + esc(punct(d.prima)) + '</p><h3>De ce de aici</h3>' + ul(d.deCe);
    if (d.preia.length) { h += '<h3>Ce preia</h3>' + ul(d.preia); }
    if (d.ramane.length) { h += '<p><strong>Rămâne la om:</strong> ' + esc(punct(d.ramane.join('; '))) + '</p>'; }
    h += '<p><strong>Primul pas:</strong> ' + esc(d.primulPas) + '</p>';
    if (d.verificare) { h += '<p><strong>Verificare:</strong> ' + esc(d.verificare) + '</p>'; }
    return sec('prima', h + '</div>');
  }

  function sProcese(m) {
    var h = m.ordine.length ? ul(m.ordine.map(function (id) {
      var x = activitate(m, id);
      return x.nume + ': ' + (x.risc >= 2 ? 'cu verificare umană la fiecare rezultat.' : 'cu verificare prin sondaj și un om responsabil.');
    })) : p('Din datele de acum nu recomandăm încă o automatizare.');
    if (m.amanate.length) { h += '<h3>Nu acum</h3>' + ul(m.amanate.map(function (id) { return activitate(m, id).nume + ': câștigul estimat nu acoperă încă efortul.'; })); }
    return det('procese', m.ordine.length ? m.ordine.map(function (id) { return activitate(m, id).nume; }).join(', ') : 'încă niciunul', h);
  }

  function sOrdine(m) {
    var pasi = [];
    if (m.S.prima.tip !== 'automatizare') { pasi.push(titluPrima(m)); }
    m.ordine.forEach(function (id) {
      var P = proces(m, id);
      pasi.push(activitate(m, id).nume + (P && P.dependente ? '. Ai nevoie întâi de: ' + jos(P.dependente).replace(/\.$/, '') : ''));
    });
    if (!m.ordine.length) { pasi.push('Alegi prima automatizare după ce ai cifrele măsurate'); }
    return det('ordine', pasi.length === 1 ? 'un singur pas acum' : pasi.length + ' pași, în ordine', ul(pasi.map(punct), 'ol'));
  }

  function sPlan(m) {
    var pl = plan(m);
    var h = '<ol class="rg-plan">' + ['Zilele 1-30', 'Zilele 31-60', 'Zilele 61-90'].map(function (t, i) {
      return '<li><span class="rg-punct" aria-hidden="true">' + (i + 1) + '</span><h3>' + t + '</h3>' + ul(pl.etape[i]) + '</li>';
    }).join('') + '</ol>';
    if (pl.automatizari) { h += p('Săptămânile sunt calculate la ' + ore(pl.ore_sapt) + ' de lucru pe săptămână pentru construcție.', 'rg-mic'); }
    if (pl.peste.length) { h += p('Se termină după 90 de zile: ' + pl.peste.join(', ') + '.', 'rg-mic'); }
    return sec('plan', h);
  }

  function sResurse(m) {
    var h = m.ordine.map(function (id) {
      var P = proces(m, id);
      return '<article class="rg-card"><h3>' + esc(activitate(m, id).nume) + '</h3><dl><dt>Cine și ce pregătești</dt><dd>' + esc(P.resurse) + '</dd><dt>Instrumente</dt><dd>' + esc(P.instrumente) +
        '</dd><dt>Condiții</dt><dd>' + esc(P.dependente) + '</dd></dl></article>';
    }).join('') || p('Ai nevoie de o foaie sau un fișier în care notezi timpul și de omul care face activitatea.');
    return det('resurse', 'oameni, instrumente, condiții', h);
  }

  function sRiscuri(m) {
    var ids = m.ordine.length ? m.ordine : m.S.activitati.filter(function (x) { return x.id !== 'alta'; }).map(function (x) { return x.id; });
    var h = p('Nicio automatizare din acest plan nu lucrează fără un om care răspunde de ea.') + ids.map(function (id) {
      var P = proces(m, id);
      return '<article class="rg-card"><h3>' + esc(activitate(m, id).nume) + '</h3><p><strong>Risc:</strong> ' + esc(P.riscuri) + '</p><p><strong>Verificare:</strong> ' + esc(P.control) + '</p></article>';
    }).join('');
    return det('riscuri', 'ce poate merge greșit și cine verifică', h);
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
    return { text: INVITATIE, cine: CINE_DISCUTA, personal: d ? 'Ai spus că vrei ' + d[0] + '. ' + d[1] : '' };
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
      '<button type="button" class="rg-btn" data-tipareste>Tipărește sau salvează PDF</button></div>' + sCoperta(m) +
      sec('rezumat', propozitii(m).map(function (t) { return p(t); }).join('')) +
      sClient(m) + sPrima(m) + sec('pasi', ul(pasiConcreti(m), 'ol')) + sPlan(m) + sSituatia(m) + sCladire(m) + sActivitati(m) + sEstimari(m) + sProcese(m) + sOrdine(m) + sResurse(m) + sRiscuri(m) +
      det('limite', 'cum am calculat și ce nu știm', ul(limite(m))) + sDiscutie(m) + '</div>';
    return m.S.firma.sector === 'sanatate' ? K.pacientiHtml(h) : h;
  }

  /* ---------- in pagina ---------- */
  function deseneaza(el, o) {
    o = o || {};
    if (!el) { return null; }
    if (el.__rg) { el.__rg(); }
    var m = model(o);
    el.innerHTML = html(o);
    var rad = el.querySelector('[data-raport]'), cladire = null, stare = null;
    var zona = el.querySelector('[data-cladire]');
    if (zona && root.DG && root.DG.cladire) {
      // cladirea primeste numere exacte; textul lor vine din aceleasi intregi ca restul raportului
      var harta = {};
      if (m.F.ore) {
        m.S.etaje.forEach(function (e) { if (e.ore !== null) { harta[e.ore] = m.F.ore.etaje[e.nivel]; } });
        m.S.activitati.forEach(function (x) { if (x.ore) { harta[x.ore.mid] = m.F.ore.activitati[x.id]; } });
      }
      cladire = root.DG.cladire.deseneaza(zona, m.S, { vedere: 'azi', formatOre: function (v) { var k = typeof v === 'number' ? v : v.mid; return (k in harta ? harta[k] : Math.round(k)) + ' h/lună'; } });
    }
    function inainteDeTipar() {
      stare = [].map.call(rad.querySelectorAll('details'), function (d) { var x = d.open; d.open = true; return x; });
    }
    function dupaTipar() {
      if (stare) { [].forEach.call(rad.querySelectorAll('details'), function (d, i) { d.open = !!stare[i]; }); stare = null; }
    }
    if (root.addEventListener) { root.addEventListener('beforeprint', inainteDeTipar); root.addEventListener('afterprint', dupaTipar); }
    el.__rg = function () {
      if (root.removeEventListener) { root.removeEventListener('beforeprint', inainteDeTipar); root.removeEventListener('afterprint', dupaTipar); }
      if (cladire && cladire.distruge) { cladire.distruge(); }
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

  var api = { usiClient: usiClient, departament: departament, pasiConcreti: pasiConcreti, html: html, deseneaza: deseneaza, model: model, plan: plan, propozitii: propozitii, invitatie: invitatie, titluPrima: titluPrima,
    texte: { ore: textOre, valoare: textValoare, recuperabil: textRecuperabil, intOre: intOre, intValoare: intValoare, intRecuperabil: intRecuperabil, notaBani: NOTA_BANI }, sectiuni: SECTIUNI };
  if (node) { module.exports = api; }
  root.DG = root.DG || {};
  root.DG.raport = api;
})(typeof window !== 'undefined' ? window : globalThis);
