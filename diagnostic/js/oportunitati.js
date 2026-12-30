/* oportunitati.js - candidati, comparatie fara scor unic si recomandare (docs/13, sectiunile 3 si 4; docs/14).
 * Functii pure, fara DOM. Chemat doar din sumar.js.
 * Script clasic: window.DG.oportunitati si module.exports. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var C = node ? require('./coeficienti.js') : root.DG.coef;
  var CL = node ? require('./client.js') : root.DG.client;
  var SIM = node ? require('./simulatoare.js') : root.DG.simulatoare;

  var SL = C.general.saptamani_pe_luna.valoare;
  // praguri: toate sunt ipoteze de lucru, descrise in docs/14_algoritm.md
  var PRAGURI = {
    poarta_ore_luna: 4, intoarcere_luni: 12, optimizare_ore_luna: 2,
    timp_mare: 8, timp_mediu: 3, capacitate_mare: 8, capacitate_mediu: 4,
    efort_mic: 20, efort_mediu: 45, concentrare_pct: 50
  };
  var NEC = 'necunoscut';
  var GRUPE = {
    valoare: ['obiectiv', 'comercial', 'timp_personal', 'capacitate', 'dependenta'],
    realizare: ['fezabilitate', 'date', 'efort'],
    siguranta: ['risc', 'verificare', 'incredere']
  };
  var INVERSE = ['efort', 'risc', 'verificare']; // «mare» e rau
  var RANG = { mic: 1, mediu: 2, mare: 3 };
  // ce etaj ajuta dorinta declarata pentru firma
  var OBIECTIV = {
    clienti: { 6: 'mare', 4: 'mediu' }, promovare: { 4: 'mare', 3: 'mediu', 2: 'mediu' }, lansare: { 4: 'mare', 3: 'mare', 7: 'mediu' },
    extindere: { 6: 'mediu', 7: 'mediu' }, oameni: { 8: 'mediu', 5: 'mediu' }, calitate: { 0: 'mare', 7: 'mediu' },
    furnizori: { 7: 'mare' }, fonduri: { 5: 'mediu' }
  };
  // activitati care limiteaza volumul pe care il poate duce firma
  var LIMITEAZA = ['v_cereri', 'v_oferte', 'c_mesaje', 'c_programari', 'a_comenzi', 'd_materiale', 'f_clipuri', 'p_materiale', 'm_articole'];
  var USI_COM = {
    gasire: { etaj: 4, scurt: 'găsirea firmei' }, raspuns: { etaj: 6, scurt: 'răspunsul' }, oferta: { etaj: 6, scurt: 'revenirea după ofertă' },
    in_plus: { etaj: 6, scurt: 'vânzarea în plus' }, recenzie: { etaj: 6, scurt: 'recenzia' }, revenire: { etaj: 6, scurt: 'clienții mai vechi' }
  };
  var INCIDENT_COM = { cerere_uitata: { etaj: 6, scurt: 'cereri uitate' }, oferta_gresita: { etaj: 6, scurt: 'oferte greșite' } };
  var OPRIRE_ETAJ = { oferte: 6, raspunsuri: 6, facturi: 5, promovare: 4, decizii: 8, verificari: 0, productie: 7 };
  var OPRIRE_TEXT = { oferte: 'ofertele', raspunsuri: 'răspunsurile', facturi: 'facturile', promovare: 'promovarea', decizii: 'deciziile', verificari: 'verificările', productie: 'producția' };
  var RAMANE = ['decizii', 'verificari'];

  // numele unei activitati asa cum se spune dupa «la»: «la rezervări», dar «la materialele grafice»
  var DUPA_LA = {
    'Coordonarea echipei': 'coordonarea echipei',
    'Fișele de intervenție și procesele-verbale': 'fișe de intervenție și procese-verbale',
    'Stocurile': 'stocuri',
    'Devizele și ofertele de lucrare': 'devize și oferte de lucrare',
    'Reveniri după ofertă': 'revenirile după ofertă',
    'Programările și deplasările': 'programări și deplasări',
    'Recenziile': 'recenzii',
    'Încasările și restanțele': 'încasări și restanțe',
    'Comenzile': 'comenzi',
    'Rapoartele': 'rapoarte',
    'Contractele': 'contracte',
    'Recrutarea (programări și mesaje)': 'recrutare (programări și mesaje)',
    'Declarațiile și termenele': 'declarații și termene',
    'Salariile și statele de plată': 'salarii și state de plată',
    'Postările': 'postări',
    'Anunțurile și fișele de produs': 'anunțuri și fișe de produs',
    'Reclamele': 'reclame',
    'Clipurile': 'clipuri',
    'Articolele': 'articole',
    'Ofertele și devizele': 'oferte și devize',
    'Programările': 'programări',
    'Rambursurile și potrivirea plăților': 'rambursuri și potrivirea plăților',
    'Comenzile și AWB-urile': 'comenzi și AWB-uri',
    'Fișele de produs și listările': 'fișe de produs și listări',
    'Încasările': 'încasări',
    'Facturile de furnizor și NIR-urile': 'facturi de furnizor și NIR-uri',
    'Fișele de producție și pontajul': 'fișe de producție și pontaj',
    'Controlul calității și neconformitățile': 'controlul calității și neconformități',
    'Pontajul, jurnalul de șantier și procesele-verbale': 'pontaj, jurnal de șantier și procese-verbale',
    'Devizele și ofertele': 'devize și oferte',
    'Situațiile de lucrări și facturile pe etape': 'situații de lucrări și facturi pe etape',
    'Facturile de materiale și NIR-urile': 'facturi de materiale și NIR-uri',
    'Rezervările': 'rezervări',
    'Anunțurile și descrierile de meniu': 'anunțuri și descrieri de meniu',
    'Înscrierile și cererile de informații': 'înscrieri și cereri de informații',
    'Orarul, grupele și înlocuirile': 'orar, grupe și înlocuiri',
    'Ratele și abonamentele': 'rate și abonamente',
    'Lecțiile și materialele de curs': 'lecții și materiale de curs',
    'Programările și reamintirile': 'programări și reamintiri',
    'Facturile și documentele administrative': 'facturi și documente administrative',
    'Vizionările': 'vizionări',
    'Ofertele și propunerile comerciale': 'oferte și propuneri comerciale'
  };
  function dupaLa(nume) { return Object.prototype.hasOwnProperty.call(DUPA_LA, nume) ? DUPA_LA[nume] : mic(nume); }
  var INFO_NIVEL = { cap: 'mic', hartii: 'mic', foldere: 'mediu', programe_nelegate: 'mediu', program: 'mare' };
  var INFO_ORDINE = ['cap', 'hartii', 'foldere', 'programe_nelegate', 'program']; // de la cea mai slaba

  function lista(x) { return Array.isArray(x) ? x : []; }
  function suma(l, f) { var s = 0; l.forEach(function (x) { s += f(x); }); return s; }
  function mic(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function enumera(l) { return l.length < 2 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' și ' + l[l.length - 1]; }
  function ore(n) { var v = Math.round(n); return v === 1 ? 'o oră' : v + (v >= 20 ? ' de ore' : ' ore'); }
  function cam(n) { return Math.round(n) < 1 ? 'sub o oră' : 'în jur de ' + ore(n); }
  function gh(s) { return '„' + s + '”'; }
  function nivelDe(v, mare, mediu) { return v >= mare ? 'mare' : (v >= mediu ? 'mediu' : 'mic'); }

  /* ---------- semnale ---------- */
  function semnale(a) {
    var usi = CL.usi(a);
    var com = [], nevazute = [], oameni = false;
    usi.forEach(function (u) {
      if (u.stare === 'nevazut') { nevazute.push(u.id); } // necunoscut, niciodata pierdere
      else if (u.stare === 'scapa' && USI_COM[u.id]) { com.push({ etaj: USI_COM[u.id].etaj, scurt: USI_COM[u.id].scurt, camp: 'poveste.' + u.id, id: u.id }); }
      else if (u.stare === 'scapa' && u.id === 'oameni') { oameni = true; }
    });
    lista(a.incidente).forEach(function (i) {
      if (INCIDENT_COM[i]) { com.push({ etaj: INCIDENT_COM[i].etaj, scurt: INCIDENT_COM[i].scurt, camp: 'incidente.' + i, id: i }); }
    });
    var opriri = lista(a.opriri).filter(function (o) { return OPRIRE_ETAJ[o] !== undefined; });
    return { com: com, nevazute: nevazute, oameni: oameni, opriri: opriri };
  }

  function numeEtaj(ctx, n) { return ctx.etaje[n].nume; }

  /* ---------- lista de oportunitati ----------
   * Fiecare concluzie leaga cel putin doua date ale omului si spune ce se poate intampla daca raman la fel. */
  // cum se numeste slabiciunea si daca e la plural
  var SLAB = { raspuns: ['răspunsul la cereri'], oferta: ['revenirea după ofertă'], revenire: ['clienții mai vechi', true], in_plus: ['vânzarea în plus'],
    recenzie: ['recenziile', true], gasire: ['găsirea firmei'], cerere_uitata: ['cererile uitate', true], oferta_gresita: ['ofertele greșite', true] };
  var PRIORITATE = ['raspuns', 'oferta', 'cerere_uitata', 'revenire', 'oferta_gresita', 'in_plus', 'recenzie', 'gasire'];
  var URMARE_INCIDENT = { cerere_uitata: 'se poate pierde și ea, iar omul poate cumpăra în altă parte', oferta_gresita: 'poate ieși tot greșită și te poate costa bani' };
  var CINE_RISCA = { raspuns: 'cine întreabă', oferta: 'cine a cerut preț', revenire: 'cine a cumpărat o dată', in_plus: 'cine e deja client', recenzie: 'părerea celui mulțumit',
    gasire: 'cine te caută', cerere_uitata: 'cererea următoare', oferta_gresita: 'oferta următoare' };
  var SCOP = { clienti: 'mai mulți clienți', promovare: 'promovare constantă', lansare: 'o lansare', extindere: 'să te extinzi' };
  // ce se cheama «mai mult volum» la fiecare activitate
  var UNITATE = { v_cereri: 'cereri', v_oferte: 'oferte', c_mesaje: 'mesaje', c_programari: 'programări', a_comenzi: 'comenzi', d_materiale: 'materiale', f_clipuri: 'clipuri', p_materiale: 'materiale', m_articole: 'articole' };
  var URMARE_ABSENTA = { 4: 'firma poate dispărea din atenția oamenilor', 5: 'banii de încasat pot întârzia', 6: 'cererile pot rămâne fără răspuns', 7: 'livrările pot întârzia' };
  var SURSE = { recomandari: 'mai ales din recomandări', cautare: 'mai ales din căutări pe internet', retele: 'mai ales din rețele sociale', reclame: 'mai ales din reclame', nu_stiu: 'pe căi pe care nu le urmărești' };

  function mare(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function echipaDe(a) {
    var m = String(a.marime || '');
    return m === '1' ? 'lucrezi singur' : (/^\d+-\d+$/.test(m) ? 'echipa are ' + m + ' oameni' : 'aveți o echipă');
  }
  // cine face activitatile si cum, din raspunsuri
  function cineFace(l) {
    if (l.every(function (x) { return x.pondere === 1; })) { return { verb: 'faci', subiect: 'Tu faci', timp: 'din timpul tău' }; }
    if (l.every(function (x) { return x.pondere === 0; })) { return { verb: 'face', subiect: 'Echipa face', timp: 'din timpul echipei' }; }
    return { verb: 'faceți', subiect: 'Tu și echipa faceți', timp: 'de lucru' };
  }
  function cumSeFace(l) {
    if (l.every(function (x) { return x.mod === 'manual'; })) { return ' de mână'; }
    return l.every(function (x) { return x.mod === 'partial'; }) ? ' doar parțial cu un program' : '';
  }

  function construiesteLista(a, ctx, s) {
    var out = [];
    function pune(o) { out.push(o); }
    var cuOre = ctx.acts.filter(function (x) { return x.ore; }).sort(function (i, j) { return j.ore.mid - i.ore.mid; });
    var total = suma(cuOre, function (x) { return x.ore.mid; });
    var top = cuOre[0] || null;
    var pctTop = top ? Math.round(top.ore.mid / total * 100) : 0;
    var usi = {};
    CL.usi(a).forEach(function (u) { usi[u.id] = u; });
    function oreLa(etaj) { return suma(cuOre.filter(function (x) { return x.etaj === etaj; }), function (x) { return x.ore.mid; }) * SL; }
    function opritLa(etaj) { return s.opriri.filter(function (o) { return OPRIRE_ETAJ[o] === etaj && RAMANE.indexOf(o) < 0; }).map(function (o) { return OPRIRE_TEXT[o]; }); }

    // comercial
    [4, 6].forEach(function (etaj) {
      var l = s.com.filter(function (x) { return x.etaj === etaj; }).sort(function (i, j) { return PRIORITATE.indexOf(i.id) - PRIORITATE.indexOf(j.id); });
      if (!l.length) { return; }
      var slab = enumera(l.map(function (x) { return SLAB[x.id][0]; }));
      var pot = l.length > 1 || SLAB[l[0].id][1] ? 'pot' : 'poate';
      var scop = SCOP[a.vreau] ? 'Vrei ' + SCOP[a.vreau] + ', iar ' : '';
      var opr = opritLa(etaj), h = oreLa(etaj), fraza1, dovezi = l.map(function (x) { return x.camp; });
      if (top && top.etaj !== etaj && pctTop >= PRAGURI.concentrare_pct) {
        fraza1 = scop + pctTop + '% din ore merg la ' + dupaLa(ctx.nume(top.id)) + ', în timp ce ' + slab + ' ' + pot + ' rămâne pe margine.';
        dovezi.push('ore_act.' + top.id);
      } else if (h >= 1) {
        fraza1 = scop + 'aici se duc deja ' + ore(h) + ' pe lună și totuși ' + slab + ' ' + pot + ' scăpa.';
        dovezi.push('ore_act');
      } else if (scop) {
        fraza1 = scop + slab + ' ' + pot + ' scăpa chiar înainte de vânzare.';
        dovezi.push('vreau');
      } else if (opr.length) {
        fraza1 = 'Fără tine stau ' + enumera(opr) + ', iar în același loc ' + slab + ' ' + pot + ' scăpa.';
        dovezi.push('opriri');
      } else {
        fraza1 = mare(echipaDe(a)) + ' și totuși ' + slab + ' ' + pot + ' scăpa.';
        dovezi.push('marime');
      }
      var u = usi[l[0].id];
      var urmare = u && u.stare === 'scapa' && u.usa ? mic(u.usa).replace(/\.$/, '') : URMARE_INCIDENT[l[0].id];
      pune({ id: 'com_' + etaj, categorie: 'comercial', etaj: etaj, concluzie: mare(fraza1) + ' Dacă rămâne așa, riscul e la ' + CINE_RISCA[l[0].id] + ': ' + urmare + '.', dovezi: dovezi,
        nu_stim: ['câți clienți sunt în situația asta', 'cât valorează o vânzare'], incredere: 'partial', scurgere: true });
    });
    // raspunsul de dupa rezultat: de unde vin clientii
    var ev = a.vreau === 'clienti' ? 6 : 4;
    if (SCOP[a.vreau] && SURSE[a.sursa_clienti] && !s.com.some(function (x) { return x.etaj === ev; })) {
      pune({ id: 'com_sursa', categorie: 'comercial', etaj: ev, concluzie: 'Vrei ' + SCOP[a.vreau] + ', iar clienții noi vin ' + SURSE[a.sursa_clienti] + '. Dacă rămâne așa, ritmul poate depinde de un drum pe care nu îl controlezi.',
        dovezi: ['vreau', 'sursa_clienti'], nu_stim: ['câte cereri devin vânzări'], incredere: 'partial', scurgere: false });
    }

    // resurse: pe departament, doar cu ore
    var peEtaj = {};
    cuOre.forEach(function (x) { if (x.net && x.etaj !== null) { (peEtaj[x.etaj] = peEtaj[x.etaj] || []).push(x); } });
    Object.keys(peEtaj).forEach(function (k) {
      var l = peEtaj[k];
      var net = suma(l, function (x) { return x.net.mid; }) * SL;
      if (net < 1) { return; }
      var h = suma(l, function (x) { return x.ore.mid; }) * SL;
      var pct = Math.round(h / SL / total * 100);
      var cine = cineFace(l);
      var ce = enumera(l.map(function (x) { return mic(ctx.nume(x.id)); }));
      var inceput = cine.subiect + cumSeFace(l) + ' ' + ce;
      var concentrat = pct >= PRAGURI.concentrare_pct && cuOre.length > l.length;
      var concluzie = concentrat ? inceput + ': ' + pct + '% din orele declarate, ' + cam(h) + ' pe lună.'
        : inceput + ', ' + cam(h) + ' pe lună, din care se ' + (Math.round(net) <= 1 ? 'poate' : 'pot') + ' elibera ' + cam(net) + '.';
      var altele = s.com.filter(function (x) { return x.etaj !== +k; });
      concluzie += ' Dacă rămâne așa, într-un an pot fi ' + ore(h * 12) + ' ' + cine.timp
        + (concentrat && altele.length ? ', iar ' + SLAB[altele[0].id][0] + ' ' + (SLAB[altele[0].id][1] ? 'pot' : 'poate') + ' tot aștepta.' : '.');
      pune({ id: 'res_' + k, categorie: 'resurse', etaj: +k, concluzie: concluzie,
        dovezi: l.map(function (x) { return 'ore_act.' + x.id; }), nu_stim: ['cât durează de fapt, cronometrat'],
        incredere: l.every(function (x) { return x.pondere !== null && x.mod !== 'nustiu'; }) ? 'declarat' : 'partial' });
    });

    // capacitate
    function unitate(x) { return x.id === 'c_programari' && ctx.sector === 'horeca' ? 'rezervări' : UNITATE[x.id]; }
    var limita = cuOre.filter(function (x) { return LIMITEAZA.indexOf(x.id) >= 0 && x.net; });
    // tot ce merge singur intra intr-o singura concluzie
    var auto = limita.filter(function (x) { return x.mod === 'auto'; });
    if (auto.length) {
      var manual = cuOre.filter(function (y) { return y.mod === 'manual'; })[0];
      var unitati = enumera(auto.map(unitate));
      pune({ id: 'cap_' + auto[0].id, categorie: 'capacitate', etaj: auto[0].etaj,
        concluzie: 'La ' + enumera(auto.map(function (x, n) { return (n ? 'la ' : '') + dupaLa(ctx.nume(x.id)); })) + ' lucrul merge aproape singur' + (manual ? ', iar la ' + dupaLa(ctx.nume(manual.id)) + ' se lucrează de mână. Dacă vin mai multe ' + unitati + ', coada se poate muta acolo.'
          : ' și ' + echipaDe(a) + '. Dacă vin mai multe ' + unitati + ' și nimeni nu verifică, o greșeală se poate repeta neobservată.'),
        dovezi: auto.map(function (x) { return 'mod_act.' + x.id; }).concat([manual ? 'mod_act.' + manual.id : 'marime']), nu_stim: ['dacă volumul poate crește'], incredere: 'partial' });
    }
    limita.forEach(function (x) {
      var net = x.net.mid * SL;
      if (x.mod === 'auto' || net < PRAGURI.capacitate_mediu) { return; }
      var unit = unitate(x);
      pune({ id: 'cap_' + x.id, categorie: 'capacitate', etaj: x.etaj,
        concluzie: 'Cu ' + cam(net) + ' eliberate pe lună la ' + dupaLa(ctx.nume(x.id)) + ', ' + (a.marime === '1' ? 'ai loc singur' : 'aveți loc cu aceiași oameni') + ' pentru mai multe ' + unit + '. Dacă rămâne așa, o săptămână plină poate lăsa ' + unit + ' la coadă.',
        dovezi: ['ore_act.' + x.id, 'mod_act.' + x.id, 'marime'], nu_stim: ['câte ' + unit + ' mai pot veni', 'cât durează o unitate'], incredere: 'partial' });
    });

    // autonomie: o singura concluzie pe departament
    var grupe = {};
    s.opriri.forEach(function (o) { (grupe[OPRIRE_ETAJ[o]] = grupe[OPRIRE_ETAJ[o]] || []).push(o); });
    if (s.oameni) { grupe[8] = grupe[8] || []; }
    Object.keys(grupe).forEach(function (k) {
      var etaj = +k, l = grupe[k], om = etaj === 8 && s.oameni;
      var ramane = !om && l.every(function (o) { return RAMANE.indexOf(o) >= 0; });
      var ce = enumera(l.map(function (o) { return OPRIRE_TEXT[o]; }));
      var concluzie;
      if (om) {
        concluzie = (l.length ? mare(ce) + ' rămân la tine, iar când lipsește cineva' : 'Când lipsește cineva și ' + echipaDe(a) + ',') + ' pașii știuți doar de el pot opri lucrul. Dacă rămâne așa, o absență poate întârzia clienții.';
      } else if (ramane) {
        concluzie = mare(ce) + ' rămân la tine și ' + echipaDe(a) + '. Dacă rămâne așa, lucrul gata poate sta la rând până ajungi la el; un dosar pregătit poate scurta așteptarea.';
      } else {
        var semne = s.com.some(function (x) { return x.etaj === etaj; }), h = oreLa(etaj);
        concluzie = 'Fără tine stau ' + ce + (semne ? ', în același loc unde clienții pot scăpa' : (h >= 1 ? ', deși acolo se duc ' + ore(h) + ' pe lună' : (a.marime === '1' ? ' și nu are cine le prelua' : ', deși ' + echipaDe(a))))
          + '. Dacă rămâne așa, într-o săptămână de concediu ' + (URMARE_ABSENTA[etaj] || 'lucrul poate aștepta') + '.';
      }
      pune({ id: 'aut_' + k, categorie: 'autonomie', etaj: etaj, ramane_la_tine: ramane, concluzie: concluzie,
        dovezi: l.map(function (o) { return 'opriri.' + o; }).concat(om ? ['poveste.oameni'] : []),
        nu_stim: om ? ['ce pași sunt deja scriși'] : ['de câte ori pe lună se întâmplă'], incredere: 'declarat' });
    });
    out.forEach(function (o) {
      o.departament = numeEtaj(ctx, o.etaj);
      if (o.ramane_la_tine === undefined) { o.ramane_la_tine = false; }
    });
    return out;
  }

  /* ---------- candidati si cele 11 criterii ---------- */
  function crit(nivel, motiv, sursa) { return { nivel: nivel, motiv: motiv, sursa: sursa }; }

  function tipSimulator(etaj, s, sector) {
    if (etaj !== 6) { return null; }
    var ids = s.com.filter(function (x) { return x.etaj === 6; }).map(function (x) { return x.id; });
    if (ids.length === 1 && ids[0] === 'revenire') { return 'retentie'; }
    if (ids.indexOf('raspuns') >= 0 && ['horeca', 'salon', 'sanatate'].indexOf(sector) >= 0) { return 'rezervari'; }
    return 'oferte';
  }

  function candidat(etaj, a, ctx, s, ops) {
    var acts = ctx.acts.filter(function (x) { return x.etaj === etaj && x.id !== 'alta' && C.procese[x.id]; });
    var cu = acts.filter(function (x) { return x.net; });
    cu.sort(function (i, j) { return j.net.mid - i.net.mid; });
    var fara = acts.length > cu.length;
    var net = suma(cu, function (x) { return x.net.mid; }) * SL;
    var netEu = suma(cu, function (x) { return x.net.mid * (x.pondere === null ? 0 : x.pondere); }) * SL;
    var vol = suma(cu.filter(function (x) { return LIMITEAZA.indexOf(x.id) >= 0; }), function (x) { return x.net.mid; }) * SL;
    var scurgeri = s.com.filter(function (x) { return x.etaj === etaj; });
    var op = s.opriri.filter(function (o) { return OPRIRE_ETAJ[o] === etaj && RAMANE.indexOf(o) < 0; });
    var lead = cu[0] || acts[0] || null;
    var P = lead ? C.procese[lead.id] : null;
    var impl = lead && ctx.motor[lead.id] ? ctx.motor[lead.id].implementare.ore.mid : null;

    var sim = null;
    ctx.scenarii.forEach(function (x) {
      var alEtajului = x.tip === 'capacitate'
        ? cu.some(function (y) { return LIMITEAZA.indexOf(y.id) >= 0; })
        : etaj === 6;
      var n = alEtajului ? SIM.nivel(x) : null;
      if (n && (!sim || RANG[n] > RANG[sim])) { sim = n; }
    });

    var ob = OBIECTIV[a.vreau] || (a.dorinta === 'clienti' ? OBIECTIV.clienti : null);
    var c = {};
    c.obiectiv = ob ? crit(ob[etaj] || 'mic', 'ce vrei pentru firmă', 'vreau') : crit(NEC, 'nu ai ales o direcție', 'vreau');
    c.comercial = sim ? crit(sim, 'scenariul completat de tine', 'sim')
      : (scurgeri.length ? crit(NEC, 'sunt semne, lipsesc cifrele', 'poveste') : crit('mic', 'niciun semn comercial declarat aici', 'poveste'));
    c.timp_personal = !cu.length || (netEu === 0 && fara) ? crit(NEC, 'nu știm orele tale aici', 'ore_act')
      : crit(nivelDe(netEu, PRAGURI.timp_mare, PRAGURI.timp_mediu), 'în jur de ' + ore(netEu) + ' pe lună din timpul tău', 'ore_act');
    c.capacitate = !cu.length ? crit(NEC, 'nu știm orele aici', 'ore_act')
      : (vol >= PRAGURI.capacitate_mediu ? crit(nivelDe(vol, PRAGURI.capacitate_mare, PRAGURI.capacitate_mediu), 'orele eliberate pot duce mai mult volum', 'ore_act')
        : crit(cu.some(function (x) { return x.mod === 'auto' && LIMITEAZA.indexOf(x.id) >= 0; }) ? 'mediu' : 'mic', 'puțin volum în plus de aici', 'mod_act'));
    c.dependenta = op.length ? crit('mare', 'stă pe loc fără tine', 'opriri')
      : crit(acts.some(function (x) { return x.pondere === 1; }) ? 'mediu' : 'mic', 'din cine face treaba', 'cine_act');
    c.fezabilitate = crit(P ? ['mare', 'mediu', 'mic'][P.complexitate - 1] : 'mediu', 'cât de complicată e construcția', 'ipoteza');
    var loc = INFO_ORDINE.filter(function (v) { return [].concat(a.info_loc || []).indexOf(v) >= 0; })[0];
    c.date = loc ? crit(INFO_NIVEL[loc], 'unde stă informația', 'info_loc') : crit(NEC, 'nu știm cum e ținută informația', 'info_loc');
    c.efort = impl === null ? crit(NEC, 'fără activitate măsurată', 'ipoteza')
      : crit(impl <= PRAGURI.efort_mic ? 'mic' : (impl <= PRAGURI.efort_mediu ? 'mediu' : 'mare'), 'în jur de ' + ore(impl) + ' de construcție', 'ipoteza');
    c.risc = crit(P ? ['mic', 'mediu', 'mare'][P.risc - 1] : 'mediu', 'cât costă o greșeală', 'ipoteza');
    c.verificare = crit(!P || P.risc >= 2 ? 'mare' : 'mic', !P || P.risc >= 2 ? 'un om verifică înainte să plece' : 'ajunge o verificare din când în când', 'ipoteza');
    var complet = cu.length && !fara && cu.every(function (x) { return x.pondere !== null && x.mod !== 'nustiu'; });
    c.incredere = crit(complet ? 'mare' : (cu.length || scurgeri.length ? 'mediu' : 'mic'), 'cât ne-ai spus despre asta', 'raspunsuri');

    // poarta: fezabil si merita?
    var trece = false, motivPoarta;
    if (scurgeri.length) { trece = true; motivPoarta = 'ai semnalat ' + semne(scurgeri); }
    else if (!cu.length) { motivPoarta = 'nu ne-ai dat orele la ' + gh(ctx.nume((acts[0] || { id: 'alta' }).id)) + ' și nu apare un semn comercial'; }
    else if (net < PRAGURI.poarta_ore_luna) { motivPoarta = 'ar elibera ' + cam(net) + ' pe lună, sub pragul de ' + PRAGURI.poarta_ore_luna; }
    else if (impl !== null && impl / net > PRAGURI.intoarcere_luni) { motivPoarta = ore(impl) + ' de construcție la ' + ore(net) + ' eliberate pe lună nu se întorc într-un an'; }
    else { trece = true; motivPoarta = 'în jur de ' + ore(net) + ' eliberate pe lună'; }

    var ordine = cu.concat(acts.filter(function (x) { return !x.net; })); // cea cu cel mai mare net sta prima
    return { etaj: etaj, departament: numeEtaj(ctx, etaj), activitati: ordine.map(function (x) { return x.id; }),
      oportunitati: ops.filter(function (o) { return o.etaj === etaj; }).map(function (o) { return o.id; }),
      efort_ore: impl, vol_luna: vol, net_luna: cu.length ? net : null, net_eu_luna: cu.length ? netEu : null, simulator: tipSimulator(etaj, s, ctx.sector),
      scurgeri: scurgeri.length, criterii: c, trece: trece, motiv_poarta: motivPoarta };
  }

  /* ---------- comparatia pe perechi ---------- */
  function bun(k, nivel) { return INVERSE.indexOf(k) >= 0 ? 4 - RANG[nivel] : RANG[nivel]; }
  function semn(x) { return x > 0 ? 1 : (x < 0 ? -1 : 0); }
  // pesimist pentru A: necunoscutul lui A conteaza «mic», al lui B «mare»; daca lipseste la amandoi, nu se numara
  function grupa(g, A, B) {
    var s = 0, orb = false;
    GRUPE[g].forEach(function (k) {
      var x = A.criterii[k].nivel, y = B.criterii[k].nivel;
      if (x === NEC && y === NEC) { return; }
      if (g !== 'valoare' && (x === NEC || y === NEC)) { return; }
      if (x === NEC || y === NEC) { orb = true; }
      s += semn((x === NEC ? RANG.mic : bun(k, x)) - (y === NEC ? RANG.mare : bun(k, y)));
    });
    return { s: semn(s), orb: orb };
  }
  function inainte(A, B) {
    var v = grupa('valoare', A, B);
    if (grupa('realizare', A, B).s < 0 && grupa('siguranta', A, B).s < 0) { return false; }
    if (v.s > 0) { return true; }
    if (v.s < 0 || v.orb) { return false; }
    // egalitate fara necunoscute: intai impactul comercial, apoi timpul personal
    var k = ['comercial', 'timp_personal'];
    for (var i = 0; i < k.length; i++) {
      var x = A.criterii[k[i]].nivel, y = B.criterii[k[i]].nivel;
      if (x !== NEC && y !== NEC && x !== y) { return RANG[x] > RANG[y]; }
    }
    return false;
  }
  // [castigator] sau cele doua variante care nu pot fi departajate
  function ordoneaza(l) {
    var batuti = {}, batut = {};
    l.forEach(function (A) {
      batuti[A.etaj] = l.filter(function (B) { return A !== B && inainte(A, B); }).length;
      batut[A.etaj] = l.some(function (B) { return A !== B && inainte(B, A); });
    });
    function cheie(c) { var t = c.criterii.timp_personal.nivel, o = c.criterii.obiectiv.nivel; return [batuti[c.etaj], c.scurgeri, t === NEC ? 0 : RANG[t], o === NEC ? 0 : RANG[o], c.etaj]; }
    function sorteaza(x) { return x.slice().sort(function (i, j) { var a = cheie(i), b = cheie(j); for (var n = 0; n < a.length; n++) { if (a[n] !== b[n]) { return b[n] - a[n]; } } return 0; }); }
    var front = sorteaza(l.filter(function (c) { return !batut[c.etaj]; }));
    if (front.length === 1) { return front; }
    if (front.length > 1) { return front.slice(0, 2); }
    return sorteaza(l).slice(0, 2);
  }

  /* ---------- intrebarea decizionala ---------- */
  var INTREBARI = {
    oferte: 'Câte cereri primești într-o lună, câte rămân fără revenire și cât valorează o vânzare?',
    rezervari: 'Câte programări sau rezervări ratezi într-o lună și cât valorează una?',
    retentie: 'Câți clienți vechi ai putea contacta într-o lună și cât valorează o revenire?'
  };
  function cuNivel(c, k, nivel) {
    var cr = {};
    Object.keys(c.criterii).forEach(function (n) { cr[n] = c.criterii[n]; });
    cr[k] = crit(nivel, '', '');
    var o = {};
    Object.keys(c).forEach(function (n) { o[n] = c[n]; });
    o.criterii = cr;
    return o;
  }
  // cauta necunoscuta al carei raspuns ar schimba ordinea
  function intrebare(doi, toti) {
    var chei = ['comercial', 'timp_personal', 'capacitate'];
    for (var i = 0; i < chei.length; i++) {
      for (var j = 0; j < doi.length; j++) {
        var c = doi[j], k = chei[i];
        if (c.criterii[k].nivel !== NEC) { continue; }
        if (k === 'comercial' && !c.simulator) { continue; }
        var rez = ['mare', 'mic'].map(function (n) {
          return ordoneaza(toti.map(function (x) { return x === c ? cuNivel(x, k, n) : x; })).map(function (x) { return x.etaj; }).join(',');
        });
        if (rez[0] === rez[1]) { continue; }
        if (k === 'comercial') { return { id: 'sim_' + c.simulator, camp: 'sim.' + c.simulator, etaj: c.etaj, text: INTREBARI[c.simulator] }; }
        return { id: 'ore', camp: 'ore_act', etaj: c.etaj, text: 'Cât timp pe săptămână se duce la ' + mic(c.departament) + '?' };
      }
    }
    return { id: 'prefera', camp: 'prefera', etaj: null, text: 'Ce vrei să se vadă prima dată: ' + mic(doi[0].departament) + ' sau ' + mic(doi[1].departament) + '?' };
  }

  /* ---------- recomandarea ---------- */
  var PUNCTE = ['timp_personal', 'comercial', 'obiectiv', 'capacitate', 'dependenta', 'fezabilitate', 'date', 'efort', 'risc', 'verificare', 'incredere'];
  function avantaje(A, B) {
    var out = [];
    PUNCTE.forEach(function (k) {
      var x = A.criterii[k].nivel, y = B.criterii[k].nivel;
      if (x !== NEC && y !== NEC && bun(k, x) > bun(k, y)) { out.push(k); }
    });
    return out;
  }
  function fraza(s) { return s.charAt(0).toUpperCase() + s.slice(1) + '.'; }
  function semne(l) { return enumera(l.map(function (x) { return gh(SLAB[x.id][0]); })); }
  var UNDE_STA = { cap: 'în capul tău', hartii: 'pe hârtie', foldere: 'în foldere', programe_nelegate: 'în programe nelegate', program: 'într-un program' };
  // fiecare motiv se sprijina pe o cifra sau pe un raspuns al omului; null = nu avem pe ce sa-l sprijinim
  function dovada(k, A, a, ctx, s) {
    var act = A.activitati[0] ? gh(ctx.nume(A.activitati[0])) : null;
    if (k === 'timp_personal') {
      var eu = suma(ctx.acts.filter(function (x) { return x.ore; }), function (x) { return x.ore.mid * (x.pondere === null ? 0 : x.pondere); }) * SL;
      return A.net_eu_luna >= 1 && Math.round(eu) >= 2 ? 'Îți eliberează ' + Math.round(A.net_eu_luna) + ' din cele ' + ore(eu) + ' ale tale pe lună.' : null;
    }
    if (k === 'comercial') {
      var v = ctx.scenarii.filter(function (x) { return x.complet && x.venit !== null; }).sort(function (i, j) { return j.venit - i.venit; })[0];
      return v ? 'Scenariul tău dă aici ' + baniLei(v.venit) + ' vânzări posibile pe lună.' : null;
    }
    if (k === 'obiectiv') {
      var scop = SCOP[a.vreau] || (a.dorinta === 'clienti' ? SCOP.clienti : null);
      return scop ? 'Ai ales „' + scop + '”, iar aici se potrivește.' : null;
    }
    if (k === 'capacitate') { return A.vol_luna >= 1 ? 'Poate elibera ' + cam(A.vol_luna) + ' pe lună pentru mai mult volum.' : null; }
    if (k === 'dependenta') {
      var op = s.opriri.filter(function (o) { return OPRIRE_ETAJ[o] === A.etaj && RAMANE.indexOf(o) < 0; }).map(function (o) { return OPRIRE_TEXT[o]; });
      if (op.length) { return 'Din răspunsul tău, fără tine stau ' + enumera(op) + '.'; }
      var eul = ctx.acts.filter(function (x) { return x.etaj === A.etaj && x.pondere === 1; })[0];
      return eul ? 'La ' + gh(ctx.nume(eul.id)) + ' faci tu treaba.' : null;
    }
    if (k === 'fezabilitate' || k === 'efort') { return A.efort_ore !== null ? 'Construcția e în jur de ' + ore(A.efort_ore) + ', estimarea noastră.' : null; }
    if (k === 'date') { var loc = INFO_ORDINE.filter(function (x) { return [].concat(a.info_loc || []).indexOf(x) >= 0; })[0]; return loc ? 'Informația ta stă ' + UNDE_STA[loc] + '.' : null; }
    if (k === 'risc') { return act ? 'La ' + act + ' o greșeală costă mai puțin.' : null; }
    if (k === 'verificare') { return act ? 'La ' + act + ' ajunge o verificare din când în când.' : null; }
    if (k === 'incredere') {
      var n = ctx.acts.filter(function (x) { return x.etaj === A.etaj && x.ore; }).length;
      return n ? 'Aici ne-ai dat orele la ' + (n === 1 ? 'o activitate' : n + ' activități') + '.' : null;
    }
    return null;
  }
  function dovezi(A, B, a, ctx, s) {
    var out = [];
    avantaje(A, B).forEach(function (k) { var t = dovada(k, A, a, ctx, s); if (t && out.indexOf(t) < 0) { out.push(t); } });
    return out;
  }

  function recomanda(a, ctx, s, ops) {
    var etaje = [];
    ctx.acts.forEach(function (x) { if (x.etaj !== null && x.id !== 'k_coordonare' && etaje.indexOf(x.etaj) < 0) { etaje.push(x.etaj); } });
    ops.forEach(function (o) { if (o.etaj !== 8 && !o.ramane_la_tine && etaje.indexOf(o.etaj) < 0) { etaje.push(o.etaj); } });
    var toti = etaje.sort(function (i, j) { return i - j; }).map(function (n) { return candidat(n, a, ctx, s, ops); });
    var trec = toti.filter(function (c) { return c.trece; });
    var R = { tip: null, departament: null, intre: null, intrebare: null, activitate: null, concluzie: '', de_ce: [], de_ce_nu: [], ce_ar_schimba: '', vulnerabilitati: [], candidati: toti };
    R.vulnerabilitati = ops.filter(function (o) { return o.categorie === 'comercial' && o.scurgere || o.categorie === 'autonomie' && !o.ramane_la_tine; }).map(function (o) { return o.concluzie; });
    var faraOre = !ctx.acts.some(function (x) { return x.ore; });
    var cuSim = ctx.scenarii.some(function (x) { return SIM.nivel(x) !== null; });

    function masoara(concluzie) {
      R.tip = 'masoara';
      R.concluzie = concluzie;
      var goale = ctx.acts.filter(function (x) { return !x.ore; }).length, sv = R.vulnerabilitati.length;
      R.de_ce = [ctx.neplauzibil ? 'Ai declarat ' + ore(suma(ctx.acts.filter(function (x) { return x.ore; }), function (x) { return x.ore.mid; }) * SL) + ' pe lună, mai mult decât poate lucra echipa.'
        : (goale ? 'Ai lăsat fără ore ' + (goale === 1 ? 'o activitate' : goale + ' activități') + ', deci orice alegere ar fi o ghicire.' : 'Ai completat 0 scenarii cu cifre, deci orice alegere ar fi o ghicire.')];
      if (sv) { R.de_ce.push((sv === 1 ? 'Un semn declarat arată' : sv + ' semne declarate arată') + ' unde să te uiți, nu cât costă.'); }
      R.ce_ar_schimba = 'O săptămână de notat timpul și cererile poate arăta ce departament merită primul.';
      return R;
    }
    if ((faraOre && !cuSim) || ctx.neplauzibil) {
      return masoara(ctx.neplauzibil ? 'Orele declarate depășesc ce poate lucra echipa, deci întâi le verificăm.'
        : (R.vulnerabilitati.length ? 'Știm unde pot fi slăbiciunile, nu și cât te costă. Următoarea săptămână le poate măsura.' : 'Încă nu avem destule date ca să alegem cinstit un departament.'));
    }

    if (trec.length) {
      var ord = ordoneaza(trec);
      var ales = trec.filter(function (c) { return c.etaj === a.prefera; })[0];
      if (ord.length === 2 && ales && ord.indexOf(ales) >= 0 && intrebare(ord, trec).id === 'prefera') { ord = [ales]; }
      if (ord.length === 1) {
        var A = ord[0];
        var B = ordoneaza(trec.filter(function (c) { return c !== A; }))[0] || toti.filter(function (c) { return c !== A; })[0];
        R.tip = 'departament';
        R.departament = { nivel: A.etaj, nume: A.departament };
        R.concluzie = gh(A.departament) + ': ' + (A.scurgeri && A.net_luna >= 1 ? 'aici se întâlnesc timpul pierdut și semnele că pot scăpa clienți.'
          : (A.scurgeri ? 'semnele comerciale se adună aici, chiar dacă orele sunt puține.' : 'de aici se poate elibera cel mai mult, fără un semn comercial mai puternic în altă parte.'));
        var ale = B ? dovezi(A, B, a, ctx, s) : [];
        R.de_ce = ale.slice(0, 3);
        if (!R.de_ce.length) { R.de_ce = [fraza(A.motiv_poarta)]; }
        if (B) {
          var urma = B.net_luna !== null && A.net_luna > B.net_luna ? 'acolo se eliberează ' + cam(B.net_luna) + ' pe lună, față de ' + ore(A.net_luna) + ' la ' + gh(A.departament) + '.'
            : 'la ' + gh(A.departament) + ', ' + mic(ale[0] || fraza(A.motiv_poarta));
          R.de_ce_nu = [B.trece ? gh(B.departament) + ' rămâne pe urmă: ' + urma : 'Nu intră acum ' + gh(B.departament) + ': ' + B.motiv_poarta + '.'];
        }
        R.ce_ar_schimba = A.criterii.comercial.nivel === NEC ? 'Cifrele reale despre cereri și vânzări pot întări sau răsturna alegerea.'
          : 'Alte ore sau alte cifre comerciale pot schimba ordinea.';
        return R;
      }
      var X = ord[0], Y = ord[1];
      R.tip = 'de_departajat';
      R.intre = [{ nivel: X.etaj, nume: X.departament }, { nivel: Y.etaj, nume: Y.departament }];
      R.intrebare = intrebare(ord, trec);
      var h = X.net_luna >= (Y.net_luna || 0) ? X : Y, v = h === X ? Y : X;
      R.concluzie = v.scurgeri && h.net_luna >= 1 ? 'Mai multe ore sunt la ' + gh(h.departament) + ', iar semnele comerciale sunt la ' + gh(v.departament) + '. Lipsește cifra care să le pună pe același cântar.'
        : gh(X.departament) + ' și ' + gh(Y.departament) + ' ies la egalitate pe ce ne-ai spus.';
      var pt = function (P, Q) { return gh(P.departament) + ': ' + mic(dovezi(P, Q, a, ctx, s)[0] || fraza(P.motiv_poarta)); };
      R.de_ce = [pt(X, Y), pt(Y, X)];
      var cat = function (P) { return gh(P.departament) + (P.net_luna >= 1 ? ' are ' + cam(P.net_luna) + ' de eliberat' : ' are ' + (P.scurgeri === 1 ? 'un semn comercial' : P.scurgeri + ' semne comerciale')); };
      R.de_ce_nu = ['Nu alegem încă: ' + cat(X) + ', iar ' + cat(Y) + '.'];
      R.ce_ar_schimba = R.intrebare.text;
      return R;
    }

    if (ctx.recup.lo === null) { return masoara('Datele nu ajung încă pentru o alegere, așa că întâi măsurăm.'); }
    var mici = ctx.acts.filter(function (x) { return x.net && x.mod !== 'auto' && x.net.mid * SL >= PRAGURI.optimizare_ore_luna; })
      .sort(function (i, j) { return j.net.mid - i.net.mid; });
    var totalNet = ctx.recup.mid;
    if (mici.length) {
      R.tip = 'optimizare';
      R.activitate = mici[0].id;
      R.concluzie = 'Un departament întreg nu se justifică: se pot elibera ' + cam(totalNet) + ' pe lună. Ajunge o îmbunătățire la ' + dupaLa(ctx.nume(mici[0].id)) + '.';
      R.de_ce = ['Se pot elibera ' + cam(totalNet) + ' pe lună, prea puțin față de munca de construit.', 'La ' + gh(ctx.nume(mici[0].id)) + ', un șablon sau o listă de pași aduce cea mai mare parte.'];
    } else {
      R.tip = 'pastreaza';
      // butonul si recomandarea spun acelasi lucru (rezultat.js citeste acelasi semn)
      R.cu_capacitate = ops.some(function (o) { return o.categorie === 'capacitate'; });
      R.concluzie = R.cu_capacitate ? 'Păstrează cum lucrezi și folosește asta pentru mai mult volum: din timp e prea puțin de câștigat ca să construiești.'
        : 'Păstrează cum lucrezi și reevaluează când crește volumul: din timp e prea puțin de câștigat.';
      R.de_ce = ['Se poate elibera ' + cam(totalNet) + ' pe lună, sub pragul de ' + PRAGURI.poarta_ore_luna + ' ore de la care merită.'];
    }
    R.de_ce_nu = toti.slice().sort(function (i, j) { return (j.net_luna || 0) - (i.net_luna || 0); }).slice(0, 1).map(function (c) { return 'Nu intră acum ' + gh(c.departament) + ': ' + c.motiv_poarta + '.'; });
    R.ce_ar_schimba = 'Mai mult volum, mai multe ore decât ai declarat sau un semn că pierzi clienți.';
    return R;
  }

  /* ---------- titlul: ce s-a descoperit la firma, din date ---------- */
  function undeScapa(com) {
    var fara = com.some(function (x) { return x.id === 'gasire'; });
    var dupa = com.some(function (x) { return x.id !== 'gasire'; });
    return fara && dupa ? 'și înainte, și după primul contact' : (fara ? 'înainte să ajungă la tine' : 'după primul contact');
  }
  var TITLU_MAX = 90;
  // prima varianta care incape
  function incape(l) { return l.filter(function (t) { return t.length <= TITLU_MAX; })[0] || l[l.length - 1]; }
  function nr(n) { var v = Math.round(n * 10) / 10; return String(v).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function cate(n, unu, multe) { return n === 1 ? unu : nr(n) + (n >= 20 && (n % 100 === 0 || n % 100 >= 20) && n === Math.round(n) ? ' de ' : ' ') + multe; }
  function baniLei(n) { return cate(Math.round(n), '1 leu', 'lei'); }
  // dupa un scenariu completat, titlul foloseste cifra omului
  function titluScenariu(ctx) {
    var l = ctx.scenarii.filter(function (x) { return x.complet; }).sort(function (i, j) { return (j.venit || 0) - (i.venit || 0); });
    var x = l[0];
    if (!x) { return null; }
    if (x.venit === null) { return 'În scenariul tău, orele eliberate pot duce încă ' + cate(x.conversii, 'o lucrare', 'lucrări') + ' pe lună.'; }
    if (SIM.nivel(x) === 'mic') {
      var c = x.profit !== null ? x.profit : x.venit, ce = x.profit !== null ? 'profit' : 'vânzări';
      if (c <= 0) { return 'Pe cifrele tale, scenariul nu aduce câștig: nu construi doar pentru el.'; }
      return incape(['Pe cifrele tale, ' + baniLei(c) + ' ' + ce + ' pe lună: prea puțin ca să construiești doar pentru asta.', baniLei(c) + ' ' + ce + ' pe lună: prea puțin pentru o construcție.']);
    }
    var inceput = x.tip === 'oferte' ? cate(x.nevalorificate, 'O cerere', 'cereri') + ' fără revenire pe lună'
      : (x.tip === 'retentie' ? cate(x.nevalorificate, 'Un client vechi', 'clienți vechi') + ' de contactat'
        : (x.tip === 'rezervari' ? cate(x.nevalorificate, 'O programare ratată', 'programări ratate') + ' pe lună' : cate(x.conversii, 'O lucrare', 'lucrări') + ' în plus cu orele eliberate'));
    return incape([inceput + ': în scenariul tău, ' + baniLei(x.venit) + ' vânzări posibile.', inceput + ': scenariu de ' + baniLei(x.venit) + '.']);
  }
  function titlu(R, a, ctx, s) {
    var cu = ctx.acts.filter(function (x) { return x.ore; }).sort(function (i, j) { return j.ore.mid - i.ore.mid; });
    var total = suma(cu, function (x) { return x.ore.mid; });
    var pct = function (v) { return Math.round(v / total * 100); };
    var net = ctx.recup.lo === null ? null : ctx.recup.mid;
    var scapa = s.com.length ? 'clienții pot scăpa ' + undeScapa(s.com) : '';
    var opr = s.opriri.filter(function (o) { return RAMANE.indexOf(o) < 0; }).map(function (o) { return OPRIRE_TEXT[o]; });
    if (ctx.neplauzibil) { return 'Orele declarate nu încap în săptămâna echipei: întâi le verificăm.'; }
    var sim = titluScenariu(ctx);
    if (sim) { return sim; }
    if (R.tip === 'masoara') {
      if (scapa) { return fraza(scapa + ', iar orele nu le știm încă'); }
      if (opr.length) { return 'Fără tine stau ' + enumera(opr.slice(0, 2)) + ', iar orele nu le știm încă.'; }
      return 'Încă nu se vede unde se duce timpul: o săptămână de notat răspunde.';
    }
    if (R.tip === 'departament') {
      var et = R.departament.nivel, ale = cu.filter(function (x) { return x.etaj === et; });
      var parte = total ? pct(suma(ale, function (x) { return x.ore.mid; })) : 0;
      var aici = s.com.filter(function (x) { return x.etaj === et; });
      var cine = gh(R.departament.nume);
      if (!parte) { return incape(['La ' + cine + ' sunt puține ore, dar clienții pot scăpa ' + undeScapa(aici.length ? aici : s.com) + '.', cine + ': puține ore, dar clienții pot scăpa.']); }
      var inceput = parte === 100 ? 'Toate orele declarate țin de ' + cine : parte + '% din ore țin de ' + cine;
      return incape([inceput + (aici.length ? ', și tot acolo clienții pot scăpa.' : ': de acolo se eliberează cel mai mult timp.'),
        cine + ': ' + parte + '% din ore' + (aici.length ? ' și clienți care pot scăpa.' : ' declarate.')]);
    }
    if (R.tip === 'de_departajat') {
      if (!cu.length) { return fraza(scapa || 'două departamente ies la egalitate'); }
      var sus = pct(cu[0].ore.mid), loc = dupaLa(ctx.nume(cu[0].id));
      var cap = cu.length === 1 ? 'Toate orele declarate stau la ' + loc
        : (sus >= PRAGURI.concentrare_pct ? sus + '% din ore stau la ' + loc : 'Cele mai multe ore stau la ' + loc);
      var scurt = sus + '% din ore la ' + loc;
      if (scapa) { return incape([cap + ', dar ' + scapa + '.', scurt + ', dar clienții pot scăpa.', sus + '% din ore într-un loc, dar clienții pot scăpa în altul.']); }
      var coada = opr.length ? ', iar ' + enumera(opr.slice(0, 2)) + ' stau fără tine.' : ', dar nu e singurul loc care contează.';
      return incape([cap + coada, scurt + coada, sus + '% din ore stau într-un loc' + coada]);
    }
    if (R.tip === 'optimizare') {
      var merg = CL.usi(a).filter(function (u) { return u.stare === 'merge'; }).length;
      var x = dupaLa(ctx.nume(R.activitate));
      var final = cam(net) + ' pe lună de câștigat, mai ales la ' + x + '.';
      return !s.com.length && !s.nevazute.length && merg >= 3 ? incape(['Fără semne că pierzi clienți: ' + final, mare(final)]) : incape([mare(final), mare(cam(net)) + ' pe lună de câștigat.']);
    }
    var auto = ctx.acts.filter(function (x) { return x.mod === 'auto'; });
    if (auto.length && auto.length * 2 >= ctx.acts.length) {
      var unde = enumera(auto.slice(0, 2).map(function (x) { return dupaLa(ctx.nume(x.id)); }));
      return incape(['La ' + unde + ' lucrul merge aproape singur: ' + cam(net) + ' pe lună de câștigat.', 'Lucrul merge aproape singur: ' + cam(net) + ' pe lună de câștigat.']);
    }
    return 'Tot ce ai declarat ia ' + cam(total * SL) + ' pe lună, prea puțin ca să merite o construcție.';
  }
  // la masurare: departamentul cu cele mai multe semne, aratat doar ca exemplu
  function exemplu(ctx, s) {
    var nr = {};
    s.com.forEach(function (x) { nr[x.etaj] = (nr[x.etaj] || 0) + 1; });
    s.opriri.forEach(function (o) { if (RAMANE.indexOf(o) < 0) { nr[OPRIRE_ETAJ[o]] = (nr[OPRIRE_ETAJ[o]] || 0) + 1; } });
    var n = Object.keys(nr).sort(function (i, j) { return nr[j] - nr[i] || (+j === 6) - (+i === 6) || i - j; })[0];
    return n === undefined ? null : { nivel: +n, nume: numeEtaj(ctx, +n) };
  }

  // ctx: { sector, acts (ore pe saptamana), etaje, nume(id), motor (procese), recup (pe luna), neplauzibil, scenarii }
  function construieste(a, ctx) {
    var s = semnale(a);
    var ops = construiesteLista(a, ctx, s);
    var R = recomanda(a, ctx, s, ops);
    R.titlu = titlu(R, a, ctx, s);
    R.exemplu = R.tip === 'masoara' ? exemplu(ctx, s) : null;
    return { oportunitati: ops, necunoscute: s.nevazute, recomandare: R };
  }

  var oportunitati = { construieste: construieste, dupaLa: dupaLa, inainte: inainte, ordoneaza: ordoneaza, PRAGURI: PRAGURI, GRUPE: GRUPE };
  root.DG = root.DG || {};
  root.DG.oportunitati = oportunitati;
  if (node) { module.exports = oportunitati; }
})(typeof window !== 'undefined' ? window : globalThis);
