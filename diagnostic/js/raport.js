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

  var SL = C.general.saptamani_pe_luna.valoare;
  var SIMU = node ? require('./simulatoare.js') : root.DG.simulatoare;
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
    return { o: o, S: S, F: SM.afiseaza(S), nume: String(o.nume || '').replace(/\s+/g, ' ').trim().split(' ')[0] };
  }

  function numeSector(m) { return optiune('sector', m.S.firma.sector) || 'domeniu nespus'; }
  function numeMarime(m) { return optiune('marime', m.S.firma.marime) || 'număr de oameni nespus'; }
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
    var out = [], f = m.F, R = m.S.recomandare;
    out.push(R.titlu, R.concluzie);
    if (f.ore) {
      out.push('Activitățile analizate îți ocupă ' + cuInterval(textOre(m), intOre(m)) + ', după orele declarate de tine. Nu tot acest timp e pierdut.');
      out.push('La tarifele folosite, timpul acesta valorează ' + cuInterval(textValoare(m), intValoare(m)) + '.');
    } else { out.push('Ai ales activitățile, dar nu avem ore pentru ele.'); }
    if (f.recuperabil.motiv) { out.push(MOTIVE[f.recuperabil.motiv]); }
    else if (f.recuperabil.mic) { out.push('Ce s-ar putea recupera prin automatizare e puțin, așa că nu îți propunem să automatizezi acum.'); }
    else { out.push('Estimăm că s-ar putea recupera ' + cuInterval(textRecuperabil(m), intRecuperabil(m)) + ', după ce scădem verificarea și întreținerea.'); }
    var vr = K.vreauFraze(m.S, !!(f.recuperabil && f.recuperabil.mic));
    if (vr) { out.push(vr.timp); }
    return out;
  }

  // recomandarea in cuvinte scurte, pentru coperta si email
  function recomandarea(m) {
    var R = m.S.recomandare, x = R.activitate ? activitate(m, R.activitate) : null;
    if (R.tip === 'departament') { return R.departament.nume; }
    if (R.tip === 'de_departajat') { return R.intre.map(function (y) { return y.nume; }).join(' sau '); }
    if (R.tip === 'optimizare') { return x ? 'Îmbunătățire punctuală: ' + x.nume : 'Îmbunătățire punctuală'; }
    return R.tip === 'masoara' ? 'Măsurare de 7 zile' : 'Păstrezi procesul de acum';
  }

  function argumente(m) {
    var R = m.S.recomandare;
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

  // departamentul recomandat (sau variantele, sau exemplul), cu agentii lui
  function departament(m) {
    var R = m.S.recomandare, x = R.activitate ? activitate(m, R.activitate) : null;
    var titluri = { departament: 'Departamentul recomandat', de_departajat: 'Cele două departamente între care alegi', masoara: 'Ce urmează după măsurare',
      optimizare: 'Ce îmbunătățești', pastreaza: 'Cu ce continui' };
    var DEMO = node ? require('./demo_departament.js') : root.DG.demo;
    var sector = m.S.firma.sector, scena = DEMO.scena(m.S);
    var echipa = m.S.echipa.map(function (d) {
      return { nume: d.nume, eticheta: d.exemplu ? 'Exemplu, după ce ai cifrele' : 'Exemplu: așa ar putea arăta', manager: d.manager,
        agenti: DEMO.agenti(d.nivel, sector, d.nivel === 6 ? scena : null).map(function (g) { return g.rol + ': ' + g.activitate + '. Rezultat: ' + g.rezultat + '.'; }),
        aprobare: d.aprobare, ramane: d.ramane_om, efort: d.efort, risc: d.risc };
    });
    var fara = R.tip === 'optimizare' ? '' : (R.tip === 'masoara' ? 'Alegem departamentul după cele 7 zile de notat.' : 'Din datele de acum nu propunem un departament nou.');
    return { titlu: titluri[R.tip], echipa: echipa, fara: echipa.length ? '' : fara,
      punctual: R.tip === 'optimizare' && x ? { nume: x.nume, preia: x.preia.slice(), ramane: x.ramane_om.slice() } : null };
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
    out.push('Alegerea compară departamentele pe mai multe criterii, fără un scor unic. Pragurile folosite sunt ipoteze de lucru.');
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

  /* ---------- sectiunile ---------- */
  var SECTIUNI = [['rezumat', 'Ce arată diagnosticul'], ['oportunitati', 'Oportunitățile identificate'], ['departament', 'Departamentul și agenții lui'],
    ['plan', 'Planul pe 30, 60 și 90 de zile'], ['situatia', 'Situația actuală'], ['activitati', 'Activitățile analizate'],
    ['estimari', 'Timp și cost, estimat'], ['limite', 'Ipoteze și limite'], ['discutie', 'Discuția individuală']];
  function titlu(id) { return SECTIUNI.filter(function (s) { return s[0] === id; })[0][1]; }
  function sec(id, corp) { return '<section class="rg-sec" id="rg-' + id + '" data-sec="' + id + '"><h2>' + esc(titlu(id)) + '</h2>' + corp + '</section>'; }
  function det(id, scurt, corp) {
    return '<section class="rg-sec" id="rg-' + id + '" data-sec="' + id + '"><details><summary><h2>' + esc(titlu(id)) + '</h2><span class="rg-scurt">' + esc(scurt) + '</span></summary>' +
      '<div class="rg-corp">' + corp + '</div></details></section>';
  }
  function nrAct(n) { return n === 1 ? '1 activitate' : n + ' activități'; }

  function cifre(m) {
    return [['Timp pe lună', textOre(m), intOre(m)], ['Valoarea estimată a timpului', textValoare(m), intValoare(m)],
      ['Timp potențial recuperabil', textRecuperabil(m), intRecuperabil(m)], ['Recomandarea', recomandarea(m), '']];
  }
  function sCoperta(m) {
    var S = m.S, h = '<header class="rg-cover"><p class="rg-brand">Dirijor</p><h1>Planul firmei tale' + (m.nume ? ', ' + esc(m.nume) : '') + '</h1>' +
      '<p class="rg-sub">' + esc(numeSector(m) + ' · ' + numeMarime(m)) + '</p><dl class="rg-kpi">';
    cifre(m).forEach(function (k) {
      h += '<div><dt>' + esc(k[0]) + '</dt><dd>' + esc(k[1]) + (k[2] ? '<small class="rg-int">' + esc(k[2]) + '</small>' : '') + '</dd></div>';
    });
    h += '</dl>' + (S.recuperabil.lo !== null && m.F.lei ? '<p class="rg-nota-cop">' + esc(NOTA_BANI) + '</p>' : '') + '</header>';
    if (S.avertismente.indexOf('link_vechi') >= 0) { h += '<div class="rg-nota" data-link-vechi><p><strong>' + esc(AVERTISMENTE.link_vechi) + '</strong></p>' + ul(lipsuri(m)) + '</div>'; }
    return h;
  }
  function blocuri(l) { return l.map(function (b) { return '<h3>' + esc(b[0]) + '</h3>' + ul(b[1]); }).join(''); }

  function sOportunitati(m) {
    var l = oportunitati(m);
    return sec('oportunitati', l.length ? blocuri(l) : p('Din răspunsuri nu reiese încă o oportunitate clară.'));
  }

  function sDepartament(m) {
    var d = departament(m), h = '<p class="rg-mare">' + esc(d.titlu) + '</p>';
    h += d.echipa.map(function (e) {
      return '<article class="rg-card"><h3>' + esc(e.nume) + '</h3>' + p(e.eticheta, 'rg-meta') + p(e.manager + ' primește comanda și o împarte.') +
        '<h4>Agenții</h4>' + ul(e.agenti) + p('Efort: ' + e.efort + '.') + p('Risc ' + e.risc + '.') + p('Ce verifici tu, la Aprobare: ' + e.aprobare) + p('Rămâne la om: ' + e.ramane) + '</article>';
    }).join('');
    if (d.punctual) { h += p(d.punctual.nume) + (d.punctual.preia.length ? '<h3>Ce preia un șablon sau un sistem</h3>' + ul(d.punctual.preia) : '') + (d.punctual.ramane.length ? '<h3>Ce rămâne la om</h3>' + ul(d.punctual.ramane) : ''); }
    if (d.fara) { h += p(d.fara); }
    return sec('departament', h);
  }

  function sPlan(m) {
    var pl = plan(m), h = '';
    if (pl.experiment) {
      h += '<h3>Experimentul de 7 zile</h3>' + ul(pl.experiment.pasi, 'ol') + '<h4>Ce notezi</h4>' + ul(pl.experiment.indicatori) + p('Procesul de urmărit: ' + jos(pl.experiment.proces_de_analizat) + '.', 'rg-mic');
    }
    h += '<ol class="rg-plan">' + pl.etape.map(function (e, i) {
      return '<li><span class="rg-punct" aria-hidden="true">' + (i + 1) + '</span><h3>' + esc(e.zile) + '</h3>' + p(e.titlu) + ul(e.pasi) + '</li>';
    }).join('') + '</ol>';
    return sec('plan', h);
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
    var vr = K.vreauFraze(S, false);
    if (vr) { h += p(vr.ales, 'rg-mic'); }
    if (S.dorinta) { h += p('Ținta aleasă pentru timpul recuperat: ' + DORINTA[S.dorinta][0] + '.', 'rg-mic'); }
    return sec('situatia', h);
  }

  function sActivitati(m) {
    var S = m.S;
    var corp = S.activitati.map(function (x) {
      var h = m.F.ore && x.id in m.F.ore.activitati ? ore(m.F.ore.activitati[x.id]) + ' pe lună' : 'ore nespuse';
      return '<article class="rg-card"><h3>' + esc(x.nume) + '</h3>' + p(h + ' · face: ' + (x.cine === 'amandoi' && x.pondere_eu === null ? IMPARTIRE_NECUNOSCUTA : CINE[x.cine] || 'nu știm') + ' · azi: ' + MOD[x.mod || 'nustiu'], 'rg-meta') +
        (x.preia.length ? '<h4>Ce poate prelua sistemul</h4>' + ul(x.preia) : p('Pentru această activitate nu avem o descriere de automatizare.')) +
        (x.ramane_om.length ? '<h4>Ce rămâne la om</h4>' + ul(x.ramane_om) : '') +
        (x.preia.length && proces(m, x.id) && proces(m, x.id).control ? p('Verificare: ' + proces(m, x.id).control) : '') + '</article>';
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
    h += scenarii(m).map(function (t) { return p(t); }).join('');
    h += p('Cheltuielile reduse efectiv nu le cunoaștem: timpul eliberat nu taie singur o plată.', 'rg-mic');
    return det('estimari', textOre(m) + ', recuperabil: ' + textRecuperabil(m), h);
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
      '<button type="button" class="rg-btn" data-tipareste>Tipărește sau salvează PDF</button></div>' + sCoperta(m) +
      sec('rezumat', propozitii(m).map(function (t) { return p(t); }).join('') + blocuri(argumente(m))) +
      sClient(m) + sOportunitati(m) + sDepartament(m) + sPlan(m) + sSituatia(m) + sActivitati(m) + sEstimari(m) +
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
    argumente: argumente, oportunitati: oportunitati, cifre: cifre, limite: limite, scenarii: scenarii, recomandarea: recomandarea,
    texte: { ore: textOre, valoare: textValoare, recuperabil: textRecuperabil, intOre: intOre, intValoare: intValoare, intRecuperabil: intRecuperabil, notaBani: NOTA_BANI }, sectiuni: SECTIUNI };
  if (node) { module.exports = api; }
  root.DG = root.DG || {};
  root.DG.raport = api;
})(typeof window !== 'undefined' ? window : globalThis);
