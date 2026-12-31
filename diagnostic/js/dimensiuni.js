/* dimensiuni.js - interpretarea pe cinci dimensiuni: timp, bani, crestere, independenta, control (docs/18).
 * Fiecare dimensiune: concluzie (leaga cel putin doua date), implicatie, oportunitate, indicator;
 * cand datele nu ajung, concluzia lipseste si se spune ce lipseste. Cifrele vin din Sumar si din afiseaza(S).
 * Functii pure, fara DOM. Script clasic: window.DG.dimensiuni si module.exports. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';

  function nr(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function cu(n, unu, multe) { var v = Math.round(n); return v === 1 ? unu : nr(v) + (v >= 20 && (v % 100 === 0 || v % 100 >= 20) ? ' de ' : ' ') + multe; }
  function lei(n) { return cu(n, '1 leu', 'lei'); }
  function ore(n) { return cu(n, 'o oră', 'ore'); }
  function gh(s) { return '„' + s + '”'; }
  function mare(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function intre(lo, hi) { return Math.round(lo) === Math.round(hi) ? 'cam ' + lei(lo) : 'între ' + nr(lo) + ' și ' + lei(hi); }
  var UNDE = { cap: 'în capul cuiva', hartii: 'pe hârtie', foldere: 'în foldere', programe_nelegate: 'în programe nelegate', program: 'într-un program' };
  var GRESEALA = { comanda_gresita: 'comenzile greșite', oferta_gresita: 'ofertele greșite', termen_ratat: 'termenele ratate', factura_neincasata: 'facturile neîncasate',
    material_gresit: 'materialele greșite', informatie_negasita: 'informația căutată și negăsită', cerere_uitata: 'cererile uitate' };

  function dim(id, titlu, o) {
    return { id: id, titlu: titlu, concluzie: o.concluzie || null, implicatie: o.implicatie || null, oportunitate: o.oportunitate || null, indicator: o.indicator || null, lipseste: o.lipseste || null };
  }
  function ind(eticheta, valoare) { return { eticheta: eticheta, valoare: valoare }; }

  function ales(S) {
    var R = S.recomandare;
    return R.departament ? R.candidati.filter(function (c) { return c.etaj === R.departament.nivel; })[0] : null;
  }
  function numeAct(S, id) { var x = S.activitati.filter(function (y) { return y.id === id; })[0]; return x ? x.nume : null; }

  function timp(S, f) {
    var r = f.recuperabil, p = S.simulari.productie, T = 'Timp';
    if (p && p.complet && p.ore.recuperabile_luna >= 1 && f.ore && r.mid !== null) {
      var h = r.mid, total = f.ore.total.mid;
      var rest = h === Math.round(p.ore.recuperabile_luna) ? '' : ', iar pentru celelalte activități din estimarea noastră';
      return dim('timp', T, {
        concluzie: 'La volumul și duratele din scenariul tău' + rest + ', din ' + ore(total) + ' pe lună rămân ' + ore(total - h) + ', cu verificarea ta inclusă.',
        implicatie: 'Într-un an asta înseamnă cam ' + cu(r.zile, 'o zi de lucru', 'zile de lucru') + ' care pot primi altă folosire.',
        oportunitate: 'Măsoară durata reală pe o singură lucrare înainte să construiești pentru tot volumul.',
        indicator: ind('Ore eliberate pe lună, în scenariu', ore(h)) });
    }
    if (!f.ore || r.lo === null || r.mid < 1) {
      return dim('timp', T, { lipseste: !f.ore ? 'Lipsesc orele pe activitate.' : 'Din orele declarate nu iese încă un câștig de timp pe care să îl calculăm.' });
    }
    var din = Math.round(r.mid / f.ore.total.mid * 10);
    var eu = r.antreprenor >= r.echipa;
    var c = ales(S), id = c ? c.activitate_demo : null;
    if (!id) {
      var l = S.activitati.filter(function (x) { return x.net; }).sort(function (i, j) { return j.net.mid - i.net.mid; })[0];
      id = l ? l.id : null;
    }
    return dim('timp', T, {
      concluzie: (din > 1 ? 'Cam ' + nr(din) + ' ore din fiecare 10 declarate pot fi eliberate' : (din === 1 ? 'Cam o oră' : 'Sub o oră') + ' din fiecare 10 declarate poate fi eliberată')
        + (S.firma.solo ? ', din timpul tău.' : (eu ? ', mai ales din timpul tău.' : ', mai ales din timpul echipei.')),
      implicatie: S.firma.solo || eu ? 'Câștigul ajunge la tine doar dacă hotărăști dinainte ce faci cu orele.' : 'Câștigul ajunge la echipă, deci agenda ta se poate schimba puțin.',
      oportunitate: id && numeAct(S, id) ? 'Începe de la ' + gh(numeAct(S, id)) + ' și compară după o lună.' : null,
      indicator: ind('Zile de lucru pe an', cu(r.zile, 'o zi', 'zile')) });
  }

  function bani(S, f) {
    var T = 'Bani', c = ales(S), E = f.economie;
    var cuLei = c && c.bani.venit ? c.bani : null;
    if (!cuLei) {
      var sc = (S.simulari.scenarii || []).concat(S.simulari.productie ? [S.simulari.productie] : []).filter(function (x) { return x.complet && x.venit; })
        .sort(function (i, j) { return j.venit - i.venit; })[0];
      if (sc) { cuLei = { venit: sc.venit, profit: sc.profit }; }
    }
    var timpLei = f.lei ? 'munca declarată valorează ' + intre(f.lei.total.lo, f.lei.total.hi) + ' pe lună' : null;
    var eco = E && E.brut !== null ? ' Separat, din plățile spuse de tine pot dispărea ' + lei(E.neta !== null ? E.neta : E.brut) + ' pe lună' + (E.neta !== null ? ' după costul sistemului.' : ', înainte de costul sistemului.') : '';
    if (cuLei) {
      return dim('bani', T, {
        concluzie: 'Din scenariul tău: vânzări posibile de ' + lei(cuLei.venit) + ' pe lună, înainte de costuri.' + (timpLei ? ' Valoarea orelor tale e altă socoteală și nu se pune peste.' : ''),
        implicatie: ([].concat(S.semnale_text || [])[0] || 'Vânzările și valoarea timpului sunt folosiri diferite ale acelorași ore.') + eco,
        oportunitate: cuLei.profit !== null ? 'Verifică o lună cât din vânzările din scenariu apar de fapt.' : 'Completează marja și costul, ca să vezi cât rămâne la tine.',
        indicator: cuLei.profit !== null ? ind('Profit în scenariu pe lună', lei(cuLei.profit)) : ind('Venit în scenariu pe lună, fără marjă', lei(cuLei.venit)),
        lipseste: cuLei.profit !== null ? null : 'Lipsesc marja și costul lunar, deci profitul nu se poate calcula.' });
    }
    if (E && E.brut !== null) {
      return dim('bani', T, {
        concluzie: (timpLei ? mare(timpLei) + '.' : 'Ai plăți care pot scădea.') + eco,
        implicatie: 'Banii economisiți apar doar dacă plata chiar se oprește.',
        oportunitate: 'Alege plata cea mai mare și vezi ce anume trebuie preluat ca să o poți reduce.',
        indicator: ind('Economie pe lună', lei(E.neta !== null ? E.neta : E.brut)) });
    }
    return dim('bani', T, {
      concluzie: timpLei && f.recuperabil.lei ? mare(timpLei) + ', iar partea care se poate elibera e ' + intre(f.recuperabil.lei.lo, f.recuperabil.lei.hi) + '.' : null,
      implicatie: timpLei && f.recuperabil.lei ? 'Orele eliberate devin bani doar dacă se vând sau dacă o plată dispare.' : null,
      lipseste: 'Lipsesc cifrele de vânzări sau plățile care ar putea dispărea.' });
  }

  function crestere(S) {
    var T = 'Creștere', p = S.simulari.productie;
    if (p && p.complet && p.capacitate.proiecte_teoretice !== null) {
      var k = p.capacitate, util = k.proiecte_suplimentare, U = p.unitate_volum, fem = U[0] !== 'proiect';
      var un = (fem ? 'o ' : 'un ') + U[0];
      return dim('crestere', T, {
        concluzie: 'Teoretic, programul ar încăpea ' + cu(k.proiecte_teoretice, un, U[1]) + ' în loc de ' + nr(p.intrari.proiecte_active)
          + (util === null ? ', dar nu știm câte se pot vinde.' : (p.incape_azi ? ', iar cererea spusă de tine încape și azi, fără sistem.' : ', iar din cererea spusă de tine sistemul adaugă ' + cu(util, fem ? 'una' : 'unul', U[1]) + '.')),
        implicatie: 'Peste cererea reală, capacitatea în plus rămâne timp liber și nu aduce bani.',
        oportunitate: p.intrari.blocaj === 'nu' ? 'Vinde întâi lucrările pe care le poți contracta acum.' : 'Verifică dacă vânzarea, aprobarea clientului sau altceva limitează volumul înaintea timpului de lucru.',
        indicator: util === null ? null : ind(mare(U[1]) + ' în plus pe lună, în scenariu', nr(util)),
        lipseste: util === null ? 'Lipsește numărul de ' + U[1] + ' pe care le poți contracta.' : null });
    }
    var c = ales(S);
    if (c && c.vol_luna >= 4) {
      return dim('crestere', T, {
        concluzie: 'La ' + gh(c.departament) + ' se pot elibera cam ' + ore(c.vol_luna) + ' pe lună exact în munca ce limitează volumul' + (S.firma.solo ? ', fără să angajezi pe cineva.' : ', cu aceiași oameni.'),
        implicatie: 'Poți primi mai mult doar dacă există cerere și dacă pasul următor ține ritmul.',
        oportunitate: 'Numără o lună cererile pe care le amâni sau le refuzi.',
        indicator: ind('Ore eliberate în munca de volum', ore(c.vol_luna) + ' pe lună'),
        lipseste: 'Lipsesc cererea și durata unei lucrări.' });
    }
    return dim('crestere', T, { lipseste: 'Lipsesc durata unei lucrări, volumul și cererea, deci nu putem spune cât poate crește.' });
  }

  function independenta(S) {
    var T = 'Independență', d = S.dependenta;
    var op = d.opriri.slice(), transf = op.filter(function (x) { return x !== 'decizii' && x !== 'verificari'; });
    if (!op.length) {
      return dim('independenta', T, d.nivel === 'mica' ? { concluzie: 'După răspunsul tău, nimic nu se oprește când lipsești. Nu am verificat asta.', oportunitate: 'Alege o zi fără telefon și notează de câte ori ești căutat.' }
        : { lipseste: 'Lipsește ce se oprește când nu ești în firmă.' });
    }
    var pe = d.pondere_eu === null ? null : Math.round(d.pondere_eu * 10);
    return dim('independenta', T, {
      concluzie: (!transf.length ? 'Ce stă fără tine sunt decizii și verificări, care rămân la tine'
        : (op.length === 1 ? 'Singurul lucru care stă fără tine poate fi pregătit de un sistem'
          : (transf.length === op.length ? 'Toate cele ' + nr(op.length) + ' lucruri care stau fără tine pot fi pregătite de un sistem'
            : 'Din ' + nr(op.length) + ' lucruri care stau fără tine, ' + (transf.length === 1 ? 'unul poate fi pregătit' : nr(transf.length) + ' pot fi pregătite') + ' de un sistem')))
        + (pe === null ? '.' : (pe === 10 ? ', iar munca declarată o faci toată tu.' : ', iar din munca declarată faci tu cam ' + nr(pe) + ' din 10 ore.')),
      implicatie: 'Când lipsești, lucrul pregătit poate aștepta doar aprobarea ta, în loc să aștepte tot drumul.',
      oportunitate: transf.length ? 'Scrie pașii pentru un singur lucru care stă și dă-l în probă o săptămână.' : 'Cere un dosar pregătit pentru fiecare decizie, ca să durezi mai puțin.',
      indicator: d.pondere_eu === null ? null : ind('Partea ta din orele declarate', nr(d.pondere_eu * 100) + '%') });
  }

  function control(S, a) {
    var T = 'Control';
    var gr = S.blocaje.filter(function (b) { return b.tip === 'greseala' && GRESEALA[b.id]; });
    var loc = [].concat(a.info_loc || []).filter(function (x) { return UNDE[x]; })[0];
    var riscante = S.activitati.filter(function (x) { return x.risc >= 2; });
    if (gr.length && (loc || riscante.length)) {
      return dim('control', T, {
        concluzie: 'Problema cu ' + GRESEALA[gr[0].id] + (loc ? ' apare într-o firmă unde informația stă ' + UNDE[loc] + '.' : ' apare lângă ' + gh(riscante[0].nume) + ', unde o greșeală ajunge la client.'),
        implicatie: 'Fără o evidență comună, aceeași greșeală se poate repeta până o observă clientul.',
        oportunitate: 'Un raport scurt, săptămânal, cu ce a întârziat și ce s-a greșit; un om verifică înainte să plece ceva.',
        indicator: ind('Greșeli și întârzieri pe săptămână', 'de numărat') });
    }
    if (riscante.length && loc) {
      return dim('control', T, {
        concluzie: 'La ' + gh(riscante[0].nume) + ' o greșeală ajunge la client, iar informația stă ' + UNDE[loc] + '.',
        implicatie: 'Verificarea depinde de cine își amintește unde să se uite.',
        oportunitate: 'Sistemul pregătește și ține evidența, un om aprobă fiecare rezultat.',
        indicator: null });
    }
    return dim('control', T, { lipseste: 'Lipsesc greșelile care s-au întâmplat și locul unde ții informația.' });
  }

  function construieste(a, S, f) {
    a = a || {};
    return [timp(S, f), bani(S, f), crestere(S), independenta(S), control(S, a)];
  }

  var dimensiuni = { construieste: construieste };
  root.DG = root.DG || {};
  root.DG.dimensiuni = dimensiuni;
  if (node) { module.exports = dimensiuni; }
})(typeof window !== 'undefined' ? window : globalThis);
