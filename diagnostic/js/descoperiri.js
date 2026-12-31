/* descoperiri.js - ce nu stia omul inainte de test (docs/21). Maximum 3, ordonate dupa importanta.
 * Fiecare leaga cel putin doua raspunsuri; fara date suficiente nu apare. Titlul rezultatului vine din prima,
 * subtitlul din urmarea ei. Praguri si impartiri: ipoteze de lucru. Functii pure, fara DOM. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var SL = (node ? require('./coeficienti.js') : root.DG.coef).general.saptamani_pe_luna.valoare;
  var MAX = 3, TITLU_MAX = 90;
  var OPRIT = { oferte: 'ofertele', raspunsuri: 'răspunsurile', facturi: 'facturile', promovare: 'promovarea', decizii: 'deciziile', verificari: 'verificările', productie: 'producția' };
  var CREATIE = ['f_clipuri', 'd_materiale', 'p_materiale', 'm_articole']; // unde lucrarea vanduta e chiar activitatea masurata
  var CLIENTI = [4, 6]; // etajele unde se aduc si se pastreaza clienti

  function nr(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function cu(n, unu, multe) { var v = Math.round(n); return v === 1 ? unu : nr(v) + (v >= 20 && (v % 100 === 0 || v % 100 >= 20) ? ' de ' : ' ') + multe; }
  function ore(n) { return cu(n, 'o oră', 'ore'); }
  function lei(n) { return cu(n, '1 leu', 'lei'); }
  function gh(s) { return '„' + s + '”'; }
  function enumera(l) { return l.length < 2 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' și ' + l[l.length - 1]; }
  function suma(l, f) { return l.reduce(function (s, x) { return s + f(x); }, 0); }
  function incape(l) { return l.filter(function (t) { return t.length <= TITLU_MAX; })[0] || l[l.length - 1]; }
  function fem(u) { return u[0] !== 'proiect'; }
  function unit(n, u) { return cu(n, (fem(u) ? 'o ' : 'un ') + u[0], u[1]); }
  // ce se recupereaza in fiecare scenariu comercial, in cuvintele domeniului
  function unitateScenariu(x, sector) {
    if (x.tip === 'rezervari') { return sector === 'horeca' ? ['rezervare', 'rezervări'] : ['programare', 'programări']; }
    if (x.tip === 'retentie') { return ['client revenit', 'clienți reveniți']; }
    return ['lucrare', 'lucrări'];
  }
  function cateS(n, x, sector) {
    var u = unitateScenariu(x, sector);
    return cu(n, (x.tip === 'retentie' ? 'un ' : 'o ') + u[0], u[1]);
  }

  function construieste(a, S, f) {
    a = a || {};
    var out = [], R = S.recomandare, sector = S.firma.sector, solo = S.firma.solo;
    function pune(rang, id, camp, titluri, text, deCe, urmare) {
      out.push({ rang: rang, id: id, camp: camp, titlu: incape([].concat(titluri)), text: text, de_ce: deCe, urmare: urmare });
    }
    var p = S.simulari.productie && S.simulari.productie.complet ? S.simulari.productie : null;
    var com = (S.simulari.scenarii || []).filter(function (x) { return x.complet && x.venit > 0 && x.tip !== 'capacitate'; })
      .sort(function (i, j) { return j.venit - i.venit; })[0] || null;
    var elib = f.recuperabil.mid, total = f.ore ? f.ore.total.mid : null;
    var cand = R.candidati || [];
    function candEtaj(n) { return cand.filter(function (c) { return c.etaj === n; })[0] || null; }
    var ales = R.departament ? candEtaj(R.departament.nivel) : null;
    function numeEtaj(n) { return S.etaje[n].nume; }
    var oreEtaj = f.ore ? Object.keys(f.ore.etaje).map(function (n) { return { n: +n, ore: f.ore.etaje[n] }; }).filter(function (x) { return x.ore > 0; })
      .sort(function (i, j) { return j.ore - i.ore; }) : [];

    /* cererea: lipsa sau incape deja azi */
    if (p && p.intrari.contractabile === 0) {
      var h0 = Math.round(p.ore.recuperabile_luna);
      pune(1, 'fara_cerere', 'sim.productie.contractabile',
        h0 >= 1 ? [ore(h0) + ' eliberate nu aduc bani cât nu ai cerere în plus.', 'Orele eliberate nu aduc bani cât nu ai cerere în plus.'] : 'Fără cerere în plus, sistemul nu aduce vânzări.',
        'Orele eliberate nu se transformă singure în vânzări: din cifrele tale, nu ai ce contracta în plus. Câștigul e real doar dacă scade o plată sau dacă apar comenzi noi.',
        'Leagă cererea pe care o poți contracta cu durata unei lucrări.',
        'Alege întâi ce faci cu orele: scazi o plată sau cauți comenzi noi.');
    } else if (p && p.incape_azi) {
      var U = p.unitate_volum;
      pune(1, 'incape_azi', 'sim.productie.contractabile', ['Problema ta e vânzarea: cererea spusă încape deja în programul de azi.', 'Problema ta e vânzarea, nu programul.'],
        (p.intrari.contractabile === 1 ? (fem(U) ? 'Singura ' : 'Singurul ') + U[0] + ' în plus pe care îl poți contracta încape' : 'Cele ' + cu(p.intrari.contractabile, '', U[1]) + ' pe care le poți contracta încap') + ' în timpul de acum, fără niciun sistem. O durată mai mică nu aduce, singură, ' + (fem(U) ? 'nicio ' : 'niciun ') + U[0] + ' în plus.',
        'Leagă durata, programul și volumul de azi cu cererea spusă de tine.',
        'Întâi contractează ce încape azi; sistemul devine util când programul se umple.');
    }

    /* dorinta fata de ore */
    var vreaClienti = a.vreau === 'clienti' || a.dorinta === 'clienti';
    if (vreaClienti && total >= 4) {
      var lc = suma(oreEtaj.filter(function (x) { return CLIENTI.indexOf(x.n) >= 0; }), function (x) { return x.ore; });
      if (lc / total <= 0.15) {
        pune(2, 'dorinta_ore', 'ore_act',
          lc ? 'Vrei mai mulți clienți, dar aproape tot timpul declarat merge în altă parte.' : 'Vrei mai mulți clienți, dar nicio oră declarată nu merge la adus clienți.',
          'Vrei mai mulți clienți, iar la adus și păstrat clienți ' + (lc ? 'merg doar ' + cu(lc, 'o oră', 'ore') + ' din ' + ore(total) + ' pe lună.' : 'nu merge nicio oră din cele ' + ore(total) + ' pe lună declarate.'),
          'Leagă ce vrei pentru firmă cu locul unde se duc orele.',
          'Orele eliberate trebuie mutate spre clienți, altfel dorința rămâne fără timp.');
      }
    }

    /* orele lungi nu sunt acolo unde sunt banii sau clientii */
    var tintaBani = ales || (R.intre ? R.intre.map(function (d) { return candEtaj(d.nivel); }).filter(function (c) { return c && c.bani.venit; })[0] : null);
    var comercial = R.cta.categorie === 'comercial' || !!(tintaBani && tintaBani.bani.venit && com);
    if (tintaBani && comercial && oreEtaj.length && oreEtaj[0].n !== tintaBani.etaj && oreEtaj[0].ore > (f.ore.etaje[tintaBani.etaj] || 0)) {
      var B = numeEtaj(oreEtaj[0].n), A = tintaBani.departament;
      var bani = !!(tintaBani.bani.venit && com);
      pune(3, 'ore_vs_bani', 'ore_act',
        bani ? ['Cele mai multe ore sunt la ' + gh(B) + ', dar banii sunt la ' + gh(A) + '.', 'Unde pui cele mai multe ore nu e locul unde sunt banii.']
          : ['Cele mai multe ore sunt la ' + gh(B) + ', dar clienții se joacă la ' + gh(A) + '.', 'Unde pui cele mai multe ore nu e locul unde se câștigă clienți.'],
        'Cele mai multe ore merg la ' + gh(B) + ' (' + ore(oreEtaj[0].ore) + ' pe lună), dar eliberarea lor nu aduce singură un client. ' + (bani ? 'Vânzările din scenariul tău țin de ' + gh(A) + '.' : 'Semnele că pierzi clienți sunt la ' + gh(A) + '.'),
        'Leagă orele pe activitate cu ' + (bani ? 'cifrele din scenariul tău.' : 'răspunsurile despre clienți.'),
        'Prima construcție nu trebuie să plece de la munca cea mai lungă.');
    }

    /* doua variante la egalitate */
    if (R.tip === 'de_departajat') {
      var X = R.intre[0].nume, Y = R.intre[1].nume;
      pune(4, 'egalitate', 'ore_act', ['Încă nu se știe unde să începi: orele măsurate hotărăsc.'],
        gh(X) + ' și ' + gh(Y) + ' ies prea aproape din răspunsurile tale. Două săptămâni de notat timpul la amândouă arată de unde pornești.',
        'Leagă orele, cine face munca și semnele de la clienți.', 'Măsoară întâi, apoi construiește un singur lucru.');
    }

    /* pragul de merita */
    var cost = S.cost_sistem ? S.cost_sistem.lei : null;
    var x = com || (p && p.venit > 0 ? p : null);
    if (x) {
      var d = x.intrari, V = x.tip === 'productie' ? d.valoare_proiect : d.valoare;
      var are = d.marja_pct > 0 && cost > 0 && V > 0;
      var u = x.tip === 'productie' ? x.unitate_volum : unitateScenariu(x, sector);
      var cate = function (n) { return x.tip === 'productie' ? unit(n, u) : cateS(n, x, sector); };
      if (are) {
        var n = Math.ceil(cost / (V * d.marja_pct / 100) - 1e-9), k = x.conversii;
        var ajunge = n <= k;
        pune(ajunge ? 5 : 2.5, 'prag', 'sim.' + x.tip + '.marja_pct',
          ajunge ? ['Sistemul se plătește de la ' + cate(n) + ' în plus pe lună.', 'Pragul de la care merită: ' + cate(n) + ' pe lună.']
            : ['Pe cifrele tale, costul nu se acoperă: ar trebui ' + cate(n) + ' în plus.', 'Pe cifrele tale, sistemul nu își acoperă costul lunar.'],
          'La marja ta și la un cost de ' + lei(cost) + ' pe lună, sistemul se acoperă de la ' + cate(n) + ' în plus. Scenariul tău presupune ' + (k < 1 ? 'mai puțin de una' : 'cam ' + nr(k)) + '.',
          'Leagă costul lunar, marja, valoarea unei vânzări și câte recuperezi.',
          ajunge ? 'Acesta e numărul de urmărit în prima lună; sub el, oprești.' : 'Verifică cifrele sau caută o variantă mai ieftină înainte să construiești.');
      } else {
        var lipsa = !(d.marja_pct > 0) && !(cost > 0) ? 'marja și costul lunar' : (d.marja_pct > 0 ? 'costul lunar' : 'marja');
        pune(8, 'prag_lipsa', 'sim.' + x.tip + '.marja_pct', ['Nu se poate spune încă dacă merită: lipsește ' + lipsa.replace(' și costul lunar', ' și costul') + '.'],
          'Ai cifre de vânzări, dar fără ' + lipsa + ' nu se vede de la câte ' + u[1] + ' în plus se plătește sistemul.',
          'Leagă vânzările din scenariu cu costul și marja.', 'Completează ' + lipsa + ' și afli pragul de la care merită.');
      }
    }

    /* unde se muta blocajul dupa primul pas */
    if (p && p.intrari.contractabile > 0 && !p.incape_azi && p.capacitate.proiecte_teoretice !== null) {
      var UU = p.unitate_volum, liber = p.capacitate.proiecte_teoretice - p.intrari.proiecte_active, c = p.intrari.contractabile;
      if (p.intrari.blocaj === 'da') {
        pune(6, 'blocaj', 'sim.productie.blocaj', 'După primul pas rămâne blocajul semnalat de tine, iar timpul de lucru nu îl rezolvă.',
          'Ai cerere în plus, dar, după tine, altceva limitează volumul. Orele eliberate nu îl rezolvă.', 'Leagă cererea cu blocajul semnalat.', 'Scrie care e blocajul înainte de a construi.');
      } else if (c > liber) {
        pune(6, 'blocaj', 'sim.productie.contractabile', ['După primul pas, programul rămâne plin: cererea ta nu încape toată.'],
          'Chiar și cu durata nouă, din ' + unit(c, UU) + ' pe care le poți contracta rămân ' + nr(c - liber) + ' pe dinafară. Blocajul rămâne programul.',
          'Leagă cererea, programul zilnic și durata unei lucrări.', 'Gândește dinainte cine preia restul sau ce refuzi.');
      } else if (liber - c >= 1) {
        pune(6, 'blocaj', 'sim.productie.contractabile', ['După primul pas, blocajul se mută de la timp la cerere.'],
          'Programul ar mai încăpea ' + unit(liber - c, UU) + ' peste cele pe care le poți contracta. De acolo încolo timpul nu te mai limitează: te limitează câți cumpără.',
          'Leagă programul, durata și cererea spusă de tine.', 'Vânzarea trebuie pregătită în același timp cu sistemul.');
      }
    } else if (com && com.verifica_executia && com.conversii >= 1) {
      var k2 = com.conversii, pe = elib ? elib / k2 : null;
      pune(6, 'blocaj', 'sim.' + com.tip, com.tip === 'rezervari'
        ? [sector === 'horeca' ? 'Rezervările recuperate mută blocajul în sală: loc și oameni la orele cerute.'
          : (sector === 'sanatate' ? 'Programările recuperate mută blocajul în cabinet: ai locuri la orele cerute?' : 'Programările recuperate mută blocajul în program: ai locuri la orele cerute?')]
        : ['Vânzările recuperate mută blocajul la livrare: cine duce ' + cateS(k2, com, sector) + ' în plus?', 'Vânzările recuperate mută blocajul la livrare.'],
        'Scenariul tău aduce cam ' + cateS(k2, com, sector) + ' în plus pe lună, iar cineva trebuie să le și ducă.'
          + (com.tip === 'rezervari' ? ' Verifică dacă ai loc și oameni exact în orele cerute.'
            : (pe >= 1 ? ' Orele eliberate lasă cam ' + ore(pe) + ' pentru fiecare; dacă una cere mai mult, te blochezi la livrare.' : ' Din orele eliberate nu rămâne timp pentru ele.')),
        'Leagă cifrele din scenariu cu orele care se eliberează.', 'Verifică înainte dacă echipa poate duce lucrul în plus.');
    } else if (p && p.intrari.contractabile === undefined && elib >= 4) {
      pune(7, 'cerere_necunoscuta', 'sim.productie.contractabile', ['Orele eliberate aduc bani doar dacă ai cui să vinzi: asta lipsește.'],
        'Nu știm câte ' + p.unitate_volum[1] + ' în plus poți contracta. De răspunsul acesta depinde dacă timpul eliberat devine venit sau doar timp liber.',
        'Leagă durata unei lucrări cu cererea, care lipsește.', 'Numără o lună cererile pe care le amâni sau le refuzi.');
    }

    /* o saptamana fara tine */
    var mele = f.ore ? suma(S.activitati.filter(function (y) { return y.pondere_eu > 0 && f.ore.activitati[y.id] !== undefined; }), function (y) { return f.ore.activitati[y.id] * y.pondere_eu; }) / SL : 0;
    var oprite = S.dependenta.opriri.map(function (o) { return OPRIT[o]; }).filter(Boolean);
    var nimic = !oprite.length && [].concat(a.opriri || []).indexOf('nimic') >= 0;
    if (mele >= 2 && oprite.length) {
      var ce = enumera(oprite.slice(0, 3)), verb = oprite.length === 1 && /a$/.test(oprite[0]) ? 'se oprește' : 'se opresc';
      pune(solo ? 9 : 7, 'absenta', 'cine_act',
        ['O săptămână fără tine lasă cam ' + ore(mele) + ' nefăcute și oprește ' + enumera(oprite.slice(0, 2)) + '.', 'O săptămână fără tine lasă cam ' + ore(mele) + ' de muncă nefăcute.'],
        'Dacă lipsești o săptămână, cam ' + ore(mele) + ' din munca declarată rămân nefăcute, iar ' + ce + ' ' + verb + '.',
        'Leagă cine face fiecare activitate cu ce ai spus că se oprește.', 'Ce pregătește un sistem așteaptă doar aprobarea ta, nu tot drumul.');
    } else if (mele >= 2 && nimic && !solo) {
      pune(6.5, 'absenta', 'opriri', ['Spui că nimic nu se oprește fără tine, dar cam ' + ore(mele) + ' pe săptămână le faci tu.', 'Nimic nu se oprește fără tine? Cam ' + ore(mele) + ' pe săptămână le faci tu.'],
        'După răspunsul tău, nimic nu se oprește când lipsești, dar din orele declarate faci tu cam ' + ore(mele) + ' pe săptămână. Verifică cine le preia.',
        'Leagă răspunsul despre absență cu cine face munca.', 'Alege o zi fără telefon și notează de câte ori ești căutat.');
    }

    /* venitul pe ora de lucru, azi si in scenariu */
    if (p && p.venit_actual > 0 && p.ore.acum_luna >= 1 && S.baza && CREATIE.indexOf(S.baza.activitate) >= 0) {
      var dupa = p.ore.dupa_zi * p.intrari.zile_luna;
      if (dupa >= 1 && dupa < p.ore.acum_luna) {
        var azi = p.venit_actual / p.ore.acum_luna, apoi = p.venit_actual / dupa;
        var act = S.activitati.filter(function (y) { return S.baza && y.id === S.baza.activitate; })[0];
        var la = act ? ' la ' + gh(act.nume) : '';
        pune(8.5, 'venit_ora', 'sim.productie.valoare_proiect', ['O oră de lucru poate susține ' + lei(apoi) + ' din încasări, față de ' + lei(azi) + ' azi.'],
          'Azi o oră' + la + ' susține cam ' + lei(azi) + ' din încasări. Cu durata din scenariu, aceleași încasări ar cere mai puține ore: cam ' + lei(apoi) + ' pe oră.',
          'Leagă valoarea lucrărilor, volumul și durata lor.', 'Diferența devine bani doar dacă orele primesc altă treabă plătită.');
      }
    }

    /* aprobarea ta */
    var ver = f.componente && !f.recuperabil.motiv ? f.componente.verificare : 0;
    if (ver >= 2 && (solo || S.dependenta.opriri.indexOf('decizii') >= 0)) {
      pune(9.5, 'aprobare', 'opriri', ['După primul pas, lucrul așteaptă aprobarea ta: rezervă-i loc în agendă.'],
        'Sistemul pregătește, dar verificarea rămâne: cam ' + ore(ver) + ' pe lună. Dacă nu au loc în agenda ta, aprobarea devine blocajul.',
        'Leagă orele pe activitate cu rolul tău la decizii.', 'Stabilește o oră fixă de aprobare.');
    }

    /* ultima varianta: cat din munca departamentului se poate elibera de fapt */
    if (ales && ales.net_luna >= 1) {
      var h = f.ore ? f.ore.etaje[ales.etaj] : 0, net = Math.round(ales.net_luna);
      if (h > net) {
        var ramas = h - net;
        pune(10, 'eliberare', 'mod_act', ['La ' + gh(ales.departament) + ', cam ' + ore(ramas) + ' pe lună rămân la om și după sistem.', 'O parte din muncă rămâne la om și după sistem: nu totul se automatizează.'],
          'La ' + gh(ales.departament) + ' se pot elibera cam ' + ore(net) + ' din ' + ore(h) + ' pe lună. Restul rămâne la om: verificare, excepții și discuții.',
          'Leagă orele tale cu felul în care se face munca azi.', 'Planifică din start cine verifică și cât timp are.');
      }
    }

    return out.sort(function (i, j) { return i.rang - j.rang; }).slice(0, MAX).map(function (y) {
      return { id: y.id, titlu: y.titlu, text: y.text, de_ce: y.de_ce, urmare: y.urmare, camp: y.camp };
    });
  }

  var api = { construieste: construieste };
  root.DG = root.DG || {};
  root.DG.descoperiri = api;
  if (node) { module.exports = api; }
})(typeof window !== 'undefined' ? window : globalThis);
