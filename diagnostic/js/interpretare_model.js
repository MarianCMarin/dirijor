/* interpretare_model.js - povestea rezultatului, ca model pur (fara DOM): DG.interpretare.construieste(S, a[, f]).
   S = sumar.construieste(a), a = raspunsurile, f = sumar.afiseaza(S) (optional; il calculeaza singur).
   Nu schimba formulele motorului: orele si leii vin din afiseaza(); aici doar se impart la 160 / 8 si se pun in cuvinte.
   Valoarea timpului si venitul nu se aduna niciodata. Script clasic: window.DG.interpretare si module.exports. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  function modul(nume, fisier) {
    if (node) { return require(fisier); }
    return (root.DG || {})[nume] || null; // poate lipsi din pagina
  }

  var ORE_ANGAJAT = 160, ORE_ZI = 8, PRAG_ANGAJATI = 0.25;

  var SCAPA = {
    gasire: 'clienții noi te găsesc greu', raspuns: 'unele mesaje așteaptă răspuns', oferta: 'unele oferte rămân fără revenire',
    in_plus: 'vânzarea în plus se pierde', recenzie: 'recenziile nu se cer', revenire: 'clienții vechi nu sunt chemați înapoi',
    oameni: 'o absență blochează munca', castig: 'câștigul real se vede greu'
  };
  // ce se opreste daca patronul lipseste o saptamana (raspunsul de la «opriri»)
  var OPRIT = {
    oferte: 'ofertele nu mai pleacă', raspunsuri: 'răspunsurile așteaptă', facturi: 'facturile rămân neemise', promovare: 'promovarea se oprește',
    decizii: 'deciziile te așteaptă', verificari: 'nu mai verifică nimeni', productie: 'livrarea stă în loc'
  };
  var INCIDENT = {
    cerere_uitata: 'o cerere a fost uitată', oferta_gresita: 'o ofertă a plecat greșit', termen_ratat: 'un termen a fost ratat',
    factura_neincasata: 'o factură a rămas neîncasată', material_gresit: 'un material a ieșit greșit', comanda_gresita: 'o comandă s-a încurcat', informatie_negasita: 'o informație n-a fost găsită'
  };
  var CRESTERE_VREAU = ['extindere', 'clienti', 'promovare', 'lansare', 'venit_nou'];
  var SCOP = {
    extindere: 'să crești', clienti: 'mai mulți clienți', promovare: 'să fii mai cunoscut', lansare: 'să lansezi ceva nou', venit_nou: 'un venit în plus'
  };

  // cuvintele domeniului: clienti, oferte, treburile de livrare
  var VORBE = {
    horeca: { client: 'oaspeții', client_mulți: 'oaspeți', livrare: 'aprovizionare și bucătărie' }, constructii: { oferte: 'devizele', livrare: 'treburi de șantier' },
    sanatate: { client: 'pacienții', client_mulți: 'pacienți' }, educatie: { client: 'cursanții', client_mulți: 'cursanți' }, productie: { livrare: 'producție și marfă' },
    comert_online: { livrare: 'comenzi și marfă' }, comert_fizic: { livrare: 'marfă și aprovizionare' }
  };

  /* consumul. Regula: varianta puternica apare doar cand raspunsurile o dovedesc, altfel cea neutra.
     Ordinea dovezii: o usa care scapa (valoarea aleasa in client.js) > lucreaza singur > o greseala si vrea sa creasca >
     peste 60% din ore sunt ale patronului > echipa duce grupul si vrea sa creasca > greseala > ce se opreste fara el > ce vrea > neutru.
     Grupele, in ordine: oferte, mesaje, livrare, acte, montaj, promovare, coordonare, altele. */
  var GRUPE = ['oferte', 'mesaje', 'livrare', 'acte', 'montaj', 'promovare', 'coordonare', 'altele'];
  // {Iau} = «Aprovizionarea si bucataria iau», {obiect} = «pe ...»
  var SUBIECT = ['{Oferte_scurt} iau', 'Mesajele și programările iau', '{Livrare_iau}', 'Actele și cifrele iau', 'Montajul și materialele iau',
    'Textele și promovarea iau', 'Coordonarea ia', 'Verificările și documentarea iau'];
  var OBIECT = ['{oferte_pe}', 'mesaje și programări', '{livrare}', 'acte și cifre', 'montaj și materiale', 'texte și promovare', 'coordonare', 'verificări și documentare'];
  var LIVRARE_IAU = { horeca: 'Aprovizionarea și bucătăria iau', constructii: 'Treburile de șantier iau', productie: 'Producția și marfa iau', comert_online: 'Comenzile și marfa iau', comert_fizic: 'Marfa și aprovizionarea iau' };
  // ce cauta clientul, pe meserie: [ce voia, o oferta]
  var MESERIE = {
    horeca: ['o masă', 'o ofertă'], sanatate: ['o programare', 'o ofertă'], salon: ['o programare', 'o ofertă'], cabinete: ['o programare', 'o ofertă'],
    constructii: ['o lucrare', 'un deviz'], comert_online: ['o comandă', 'o ofertă'], comert_fizic: ['un produs', 'o ofertă'], productie: ['o comandă', 'o ofertă'],
    educatie: ['un loc la curs', 'o ofertă'], imobiliare: ['o vizionare', 'o ofertă'], agentii: ['un proiect', 'o ofertă']
  };

  /* usile: raspuns ales -> {greutate, a doua fraza, titlul general, titlurile pe grup} */
  var USI = {
    'raspuns:se_pierde': { g: 5, text: 'Printre ele se pierd oameni care voiau {dorit}.', titlu: '{Client} te caută, dar unele mesaje se pierd',
      oferte: 'Scrii {oferte}, dar unele mesaje noi se pierd', mesaje: 'Mesajele curg, iar unele rămân fără niciun răspuns',
      acte: 'Actele ies, iar unele mesaje de la {client_de} se pierd', montaj: 'Montajul merge înainte, iar unele mesaje se pierd',
      promovare: 'Atragi oameni, dar unele mesaje se pierd', coordonare: 'Coordonezi echipa, iar unele mesaje se pierd' },
    'raspuns:mai_tarziu': { g: 2, text: 'Cine scrie primește răspuns abia când apuci.', titlu: '{Client} scriu, iar răspunsul pleacă atunci când apuci',
      oferte: 'Scrii {oferte}, iar cine întreabă așteaptă să apuci', mesaje: 'Mesajele sunt multe, iar răspunsul pleacă atunci când apuci' },
    'oferta:astept': { g: 3, text: 'După ce pleacă, urmarea depinde doar de client.', altText: 'După ce trimiți {o_oferta}, urmarea depinde doar de client.',
      titlu: 'Trimiți {oferte}, apoi aștepți să sune clientul', oferte: 'Faci {oferte}, apoi aștepți să sune clientul',
      mesaje: 'Răspunzi la cereri, apoi aștepți să revină clientul', montaj: 'Montezi, trimiți prețul, apoi aștepți să sune clientul',
      promovare: 'Atragi interes, trimiți prețul, apoi aștepți', acte: 'Actele au termen, iar {oferte_scurt} trimise doar așteaptă' },
    'oferta:din_memorie': { g: 3, text: 'După ce pleacă, revii doar dacă îți aduci aminte.', altText: 'După ce trimiți {o_oferta}, revii doar dacă îți aduci aminte.',
      titlu: 'Revenirea la {oferte} depinde de memoria ta', oferte: 'Faci {oferte}, iar revenirea stă în memoria ta',
      mesaje: 'Printre mesaje, revenirea la {oferte} stă în memoria ta', montaj: 'Montezi, iar revenirea la {oferte} stă în memoria ta' },
    'revenire:deloc': { g: 4, text: '{Client} de altădată nu au mai primit nimic de la tine.', titlu: '{Client} de ieri nu mai primesc niciun semn de la tine',
      oferte: 'Faci {oferte} noi, iar {client} vechi nu mai aud de tine', mesaje: 'Răspunzi celor noi, iar {client} vechi nu mai aud de tine',
      livrare: 'Livrezi, {client} pleacă și nu mai aud de tine', montaj: 'Predai lucrarea și clientul nu mai aude de tine' },
    'revenire:rar': { g: 1, text: '{Client} de altădată aud foarte rar de tine.', titlu: '{Client} vechi aud foarte rar de tine' },
    'gasire:nimic': { g: 2, text: 'Cine te caută nu găsește aproape nimic despre tine.', titlu: 'Cine te caută nu găsește aproape nimic despre tine',
      montaj: 'Montezi mult, iar despre tine nu se găsește aproape nimic' },
    'gasire:vechi': { g: 1, text: 'Cine te caută găsește puțin sau lucruri vechi.', titlu: 'Cine te caută găsește puțin despre tine' }
  };
  // vrea mai multi clienti si nu ii cheama pe cei vechi: legatura dintre cele doua raspunsuri
  var VECHI_SI_NOI = 'Vrei mai mulți {client_multi}, iar pe cei vechi nu îi mai chemi';
  // singur: [titlul «... apuci tu ___», «Cat stai ___»]
  var SINGUR = [['să faci {oferte}', 'la {oferte}'], ['să răspunzi', 'în mesaje'], ['să livrezi', 'în {livrare_scurt}'], ['să termini actele', 'în acte'],
    ['să montezi', 'la montaj'], ['să faci promovare', 'la promovare'], ['să coordonezi', 'în coordonare'], ['să verifici', 'în verificări']];
  var SCOP_VREAU = { calitate: 'lucru mai bun', furnizori: 'furnizori mai buni', fonduri: 'finanțare', oameni: 'o echipă mai bună' };
  var PE_SCURT = { horeca: 'bucătărie', constructii: 'șantier', productie: 'producție', comert_online: 'comenzi', comert_fizic: 'marfă' };

  // ce preia departamentul, pe etaj (0..8)
  var PREIA = ['verificările care se repetă', 'strângerea informațiilor de care ai nevoie ca să decizi', 'pregătirea textelor', 'pregătirea materialelor vizuale',
    'pregătirea promovării', 'actele și cifrele care se repetă', 'mesajele, ofertele și revenirile', 'urmărirea comenzilor și a livrării', 'urmărirea sarcinilor din echipă'];
  var LIPSA_VENIT = 'Ca să estimăm cât ai putea încasa în plus, avem nevoie de prețul a ceea ce vinzi, de cererea pe care o ai și de cât poți livra azi.';
  var CTA = { intrebare: 'Vrei să vezi ce sisteme AI ai putea construi în afacerea ta și în ce ordine?', buton: 'Vreau planul personalizat pentru afacerea mea', final: 'Vrei să știi cu ce să începi?' };

  /* ---------- ajutoare ---------- */
  function esteNr(x) { return typeof x === 'number' && isFinite(x); }
  function lista(x) { return Array.isArray(x) ? x : []; }
  function suma(l, f) { return l.reduce(function (s, x) { return s + f(x); }, 0); }
  function zecimale(v, n) { var p = Math.pow(10, n); return Math.round(v * p + 1e-9) / p; }
  function ro(v) {
    var s = String(v).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return s.join(',');
  }
  function cu(n, unu, multe) { return n === 1 ? unu : ro(n) + (n >= 20 && n % 1 === 0 && (n % 100 === 0 || n % 100 >= 20) ? ' de ' : ' ') + multe; }
  function ore(n) { return cu(n, 'o oră', 'ore'); }
  function mare(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function bani(n) { return n === null ? null : cu(n, '1 leu', 'lei'); }
  function angajati(o) {
    if (o === null) { return null; }
    var v = o / ORE_ANGAJAT;
    if (v < PRAG_ANGAJATI) { return null; } // sub un sfert de om se arata zilele
    return zecimale(v, v < 2 ? 2 : 1);
  }
  // pe intelesul omului; cifra exacta ramane in «Cum am calculat»
  function angajatiText(v) {
    if (v === null) { return null; }
    if (v < 0.375) { return 'cam un sfert de angajat'; }
    if (v < 0.625) { return 'cam jumătate de angajat'; }
    if (v < 0.875) { return 'cam trei sferturi de angajat'; }
    if (v < 1.125) { return 'cam un angajat'; }
    return 'cam ' + cu(zecimale(v, 1), 'un angajat', 'angajați');
  }
  function zile(o) { return o === null ? null : zecimale(o / ORE_ZI, 1); }
  // suma din motor: mijlocul, cand motorul il da, altfel mijlocul intervalului; rotunjit la 10 lei
  function leiMijloc(x) {
    if (!x) { return null; }
    var v = esteNr(x.mid) ? x.mid : (x.lo + x.hi) / 2;
    return esteNr(v) ? Math.round(v / 10) * 10 : null;
  }

  /* ---------- cifrele de baza ---------- */
  function cifreleDin(S, f) {
    var neplauzibil = lista(S.avertismente).indexOf('ore_neplauzibile') >= 0;
    var total = f.ore && f.ore.total && !neplauzibil && f.ore.total.mid > 0 ? f.ore.total.mid : null;
    var rec = total !== null && f.recuperabil && esteNr(f.recuperabil.mid) ? Math.min(f.recuperabil.mid, total) : null;
    var lei = total !== null && f.resurse ? leiMijloc(f.resurse.luna.lei.total) : null;
    var leiRec = rec >= 1 ? leiMijloc(f.recuperabil.lei) || null : null;
    if (lei !== null && leiRec !== null) { leiRec = Math.min(leiRec, lei); }
    return { ore: total, rec: rec, lei: lei, leiRec: leiRec };
  }

  function tipul(S, f, c) {
    if (c.rec === null) { return 'fara_ore'; }
    var reale = lista(S.activitati).filter(function (x) { return x.id !== 'alta'; });
    if (reale.length && reale.every(function (x) { return x.mod === 'auto'; })) { return 'automatizat'; }
    if (c.rec < 1 || f.recuperabil.mic || lista(S.avertismente).indexOf('castig_mic') >= 0) { return 'castig_mic'; }
    return 'complet';
  }

  function grup(x) {
    if (x.id === 'v_oferte') { return 'oferte'; }
    if (x.etaj === 6) { return 'mesaje'; }
    return { 2: 'promovare', 3: 'montaj', 4: 'promovare', 5: 'acte', 7: 'livrare', 8: 'coordonare' }[x.etaj] || 'altele';
  }
  // grupul cu cele mai multe ore; activitatea calculata din volum trece prima, egalitatea o rupe activitatea recomandata
  function grupDominant(S, f) {
    var reale = lista(S.activitati).filter(function (x) { return x.id !== 'alta'; });
    if (!reale.length) { return { g: 'altele', strict: false }; }
    var h = (f.ore && f.ore.activitati) || {}, sume = {};
    reale.forEach(function (x) {
      var o = S.baza && x.id === S.baza.activitate && f.ore ? f.ore.total.mid - suma(reale, function (y) { return y === x ? 0 : (h[y.id] || 0); }) : (h[x.id] || 0);
      sume[grup(x)] = (sume[grup(x)] || 0) + o;
    });
    var max = Math.max.apply(null, Object.keys(sume).map(function (k) { return sume[k]; }));
    var primele = Object.keys(sume).filter(function (k) { return sume[k] === max; });
    var rec = reale.filter(function (x) { return x.id === activitateRecomandata(S); })[0];
    return { g: rec && primele.indexOf(grup(rec)) >= 0 ? grup(rec) : primele[0], strict: primele.length === 1 && max > 0 };
  }

  function activitateRecomandata(S) {
    var R = S.recomandare || {};
    return (S.baza && S.baza.activitate) || (R.demo && R.demo.activitate) || (S.prima && S.prima.id) || null;
  }

  function consecinta(S, a) {
    var usi = lista(S.usi).filter(function (u) { return u.stare === 'scapa' && ['oferta', 'raspuns', 'revenire', 'gasire'].indexOf(u.id) >= 0; });
    if (usi.length) { return { k: usi[0].id }; }
    var inc = lista(a.incidente).map(function (x) { return INCIDENT[x]; }).filter(Boolean)[0];
    if (inc) { return { k: 'incident', greseala: inc }; }
    if (CRESTERE_VREAU.indexOf(a.vreau) >= 0) { return { k: 'crestere', scop: SCOP[a.vreau] }; }
    var stop = lista(a.opriri).map(function (x) { return OPRIT[x]; }).filter(Boolean)[0];
    if (stop) { return { k: 'absenta', stop: stop }; }
    return { k: 'neutru' };
  }

  // usa cu cea mai puternica dovada, dupa valoarea aleasa de om in poveste
  function usaAleasa(a) {
    var p = a.poveste || {};
    return Object.keys(p).map(function (id) { return { id: id, v: p[id], u: USI[id + ':' + p[id]] }; })
      .filter(function (x) { return x.u; }).sort(function (x, y) { return y.u.g - x.u.g; })[0] || null;
  }

  // titlul si textul pentru orele cunoscute; vorbele ({...}) se pun dupa
  function dovada(S, a, f, d, v, sector) {
    var i = GRUPE.indexOf(d.g), solo = !!(S.firma && S.firma.solo);
    var marime = (S.firma && S.firma.marime) || a.marime;
    var mult = (d.strict ? 'cele mai multe' : 'multe') + ' ore.';
    var ore1 = SUBIECT[i] + ' ' + mult;
    var cate = v.mult + ' ore se duc pe ' + OBIECT[i] + '.';
    function ret(titlu, fraza, intai) { return { titlu: titlu, text: (intai || ore1) + ' ' + fraza }; }
    var usa = usaAleasa(a);
    if (usa) {
      var proprie = d.g === 'oferte'; // «dupa ce pleaca» se refera la oferta doar cand orele sunt pe oferte
      var titlu = usa.id === 'revenire' && usa.v !== 'regulat' && a.vreau === 'clienti' ? VECHI_SI_NOI : (usa.u[d.g] || usa.u.titlu);
      return ret(titlu, proprie ? usa.u.text : (usa.u.altText || usa.u.text), proprie ? cate : null);
    }
    var inc = lista(a.incidente).filter(function (x) { return INCIDENT[x]; })[0];
    var creste = CRESTERE_VREAU.indexOf(a.vreau) >= 0;
    var scop = v.scop || SCOP_VREAU[a.vreau];
    if (solo) {
      var cine = d.g === 'livrare' ? 'nimeni altcineva nu caută clienți noi.' : (d.g === 'promovare' ? 'nimeni altcineva nu caută clienți și nu închide vânzări.' : 'nimeni altcineva nu caută clienți și nu livrează.');
      return ret('Firma ta crește doar cât apuci tu ' + SINGUR[i][0], 'Cât stai ' + SINGUR[i][1] + ', ' + cine, cate);
    }
    if (inc && creste) {
      var mare_ = marime === '21-50' || marime === '50+';
      return ret(mare_ ? 'Echipa ta e mare, iar ' + INCIDENT[inc].replace(/ (a fost|a plecat|a rămas|a ieșit|s-a|n-a) /, ' tot $1 ') : mare(INCIDENT[inc]) + ' deja, iar tu vrei să crești',
        'Recent ' + INCIDENT[inc] + ', iar mai mult volum înseamnă și mai mult de urmărit.');
    }
    var total = f.ore && f.ore.total && f.ore.total.mid, alMeu = total > 0 ? (f.ore.antreprenor || 0) / total : 0;
    if (alMeu > 0.6) {
      return ret(creste ? 'Vrei {scop}, dar {obiect_titlu} trec tot prin mâinile tale' : '{Obiect_titlu} trec prin mâinile tale',
        'Din orele astea, peste 60% sunt ale tale.');
    }
    var aleGrupului = lista(S.activitati).filter(function (x) { return x.id !== 'alta' && grup(x) === d.g; });
    var echipa = aleGrupului.length && aleGrupului.every(function (x) { return x.cine === 'echipa'; });
    if (echipa && scop) {
      return ret('Vrei {scop}, iar echipa stă mult în {in_ce}', d.g === 'acte' ? 'Sunt necesare, dar nu aduc singure niciun client nou.' : 'Cât stă acolo, restul așteaptă.');
    }
    if (inc) { return ret(mare(INCIDENT[inc]) + ', iar volumul e mare', 'Recent ' + INCIDENT[inc] + '.'); }
    var stop = lista(a.opriri).map(function (x) { return OPRIT[x]; }).filter(Boolean)[0];
    if (stop) { return ret('Dacă lipsești o săptămână, ' + stop, 'Atunci ' + stop + '.'); }
    if (scop) { return ret('Vrei {scop}, iar timpul se duce pe {in_ce}', 'Orele acestea nu te duc singure acolo.'); }
    return ret(mare(ore1.replace(/ ore\.$/, ' ore din săptămână')), 'O parte sunt pași care se repetă de la o dată la alta.', cate);
  }

  function consum(S, a, f, c, tip) {
    var sector = (S.firma && S.firma.sector) || a.sector;
    var d = grupDominant(S, f), k = consecinta(S, a);
    var v = VORBE[sector] || {};
    var oferte = v.oferte || 'ofertele';
    var vorbe = {
      mult: d.strict ? 'Cele mai multe' : 'Multe', client: v.client || 'clienții', livrare: v.livrare || 'livrare',
      oferte: oferte === 'devizele' ? 'devize' : 'oferte', oferte_pe: oferte === 'devizele' ? 'devize' : 'oferte', oferte_scurt: oferte === 'devizele' ? 'devizele' : 'ofertele',
      scop: k.scop, greseala: k.greseala, stop: k.stop, livrare_scurt: PE_SCURT[sector] || 'livrare',
      Livrare_iau: LIVRARE_IAU[sector] || 'Livrarea ia', dorit: (MESERIE[sector] || ['serviciile tale'])[0], o_oferta: (MESERIE[sector] || [0, 'o ofertă'])[1],
      client_de: v.client_mulți || 'clienți', client_multi: v.client_mulți || 'clienți'
    };
    // cum se numeste grupul intr-un titlu («... prin mainile tale», «echipa sta in ...»)
    var sus = lista(S.activitati).filter(function (x) { return x.id !== 'alta' && grup(x) === d.g; })
      .sort(function (x, y) { return (((f.ore || {}).activitati || {})[y.id] || 0) - (((f.ore || {}).activitati || {})[x.id] || 0); })[0] || {};
    var oferteT = oferte === 'devizele' ? 'devizele' : 'ofertele';
    var peScurt = { oferte: [oferteT, oferte === 'devizele' ? 'devize' : 'oferte'], mesaje: ['mesajele', 'mesaje'], livrare: [sector === 'comert_online' ? 'comenzile' : 'livrările', PE_SCURT[sector] || 'livrare'],
      acte: ['actele', { a_rapoarte: 'rapoarte', a_documente: 'documente', b_inregistrari: 'înregistrări' }[sus.id] || 'acte'], montaj: ['montajele', 'montaj'], promovare: ['materialele', 'promovare'], coordonare: ['treburile echipei', 'coordonare'], altele: ['verificările', 'verificări'] }[d.g];
    vorbe.obiect_titlu = peScurt[0]; vorbe.Obiect_titlu = mare(peScurt[0]); vorbe.in_ce = peScurt[1];
    if (!vorbe.scop) { vorbe.scop = SCOP_VREAU[a.vreau]; }    if (a.vreau === 'clienti' && vorbe.scop) { vorbe.scop = 'mai mulți ' + (v['client_mulți'] || 'clienți'); }
    vorbe.Client = mare(vorbe.client);
    vorbe.Oferte_scurt = mare(vorbe.oferte_scurt);
    function pune(t) { return mare(t.replace(/\{(\w+)\}/g, function (m, n) { return vorbe[n]; })); }
    var dv = tip === 'complet' ? dovada(S, a, f, d, vorbe, sector) : null;
    var titlu = dv ? pune(dv.titlu) : '', text = dv ? pune(dv.text) : '';
    // fara ore, automatizat sau castig mic: nu afirmam unde se duc orele, doar consecinta raspunsa
    if (tip !== 'complet') {
      var usa = usaAleasa(a);
      var urm = k.k === 'incident' ? 'Recent ' + k.greseala + '.' : (k.k === 'absenta' ? 'Dacă lipsești o săptămână, ' + k.stop + '.'
        : (k.k === 'crestere' ? 'Tu vrei ' + k.scop + '.' : (SCAPA[k.k] ? mare(SCAPA[k.k]) + '.' : '')));
      if (tip === 'fara_ore') {
        titlu = usa ? pune(usa.u[d.g] || usa.u.titlu) : 'Întâi aflăm cât timp îți cer treburile de zi cu zi';
        text = (usa ? pune(usa.u.altText || usa.u.text) : (urm || 'Ai ales treburi care se repetă.')) + ' Nu știm încă orele, așa că nu punem cifre.';
      } else if (tip === 'automatizat') {
        titlu = 'O bună parte din rutină merge deja singură';
        text = 'Rutina e în mare parte rezolvată. De aici, câștigul vine din creștere.';
      } else {
        titlu = 'Aici nu se pierde mult timp acum';
        text = 'Treburile alese cer puține ore. ' + (urm || 'Câștigul de timp ar fi mic.');
      }
    }
    return { titlu: titlu, text: text, ore: c.ore, angajati: angajati(c.ore), angajati_text: angajatiText(angajati(c.ore)), zile: zile(c.ore), lei: c.lei, lei_text: bani(c.lei) };
  }

  /* ---------- 2. cat se recupereaza ---------- */
  function recuperat(S, c, tip) {
    if (tip === 'fara_ore') { return null; }
    var titlu = tip === 'automatizat' ? 'Mai e puțin de recâștigat aici'
      : (tip === 'castig_mic' ? 'Câștigul de timp ar fi mic' : 'Cât timp ai putea recâștiga');
    return { titlu: titlu, ore: c.rec, zile: zile(c.rec) >= 1 ? zile(c.rec) : null, angajati: angajati(c.rec), lei_luna: c.leiRec, lei_an: c.leiRec === null ? null : c.leiRec * 12,
      lei_luna_text: bani(c.leiRec), lei_an_text: c.leiRec === null ? null : bani(c.leiRec * 12), raman: c.ore - c.rec };
  }

  /* ---------- 3. ce faci cu timpul ---------- */
  function catalog(S, a) {
    var C = modul('crestere_date', './crestere_date.js') || {};
    var sector = (S.firma && S.firma.sector) || a.sector || 'altele';
    if (sector === 'servicii' || sector === 'altele') {
      var reale = lista(S.activitati).filter(function (x) { return x.id !== 'alta'; });
      var principala = (S.baza && S.baza.activitate) || (reale.slice().sort(function (i, j) { return (j.ore ? j.ore.mid : 0) - (i.ore ? i.ore.mid : 0); })[0] || {}).id;
      if ((principala === 'f_clipuri' || principala === 'd_materiale') && C.creativ) { return C.creativ; }
    }
    return C[sector] || C.altele || [];
  }

  var USI_CLIENTI = ['gasire', 'raspuns', 'oferta', 'revenire'];
  var PLAFON = 40, PLAFON_PLAN = 10;
  function are(x, v) { return !!v && lista(x.pentru).indexOf(v) >= 0; }
  function finantare(x) { return !lista(x.usi).length; }
  // finantare, plan si nisa: cel mult 10 ore pe luna
  function plafon(x) { return finantare(x) || (are(x, 'fonduri') && are(x, 'extindere') && lista(x.usi).indexOf('castig') >= 0) ? PLAFON_PLAN : PLAFON; }
  function aduceClienti(x) { return lista(x.usi).some(function (u) { return USI_CLIENTI.indexOf(u) >= 0; }); }

  function cateActiuni(o) {
    if (o === null) { return 3; }
    if (o < 1) { return 0; }
    if (o < 4) { return 1; }
    if (o < 8) { return 2; }
    return o < 24 ? 3 : (o < 60 ? 4 : 5);
  }

  function alegeActiuni(S, a, cate, liber) {
    var solo = S.firma && S.firma.solo;
    var usi = {};
    lista(S.usi).forEach(function (u) { usi[u.id] = u.stare; });
    var vreau = a.vreau && a.vreau !== 'altceva' ? a.vreau : null;
    var l = catalog(S, a).filter(function (x) {
      return (!solo || x.solo) && (!finantare(x) || a.vreau === 'fonduri' || a.vreau === 'extindere');
    }).map(function (x, i) {
      var nota = x.greutate;
      if (are(x, vreau)) { nota += 3; }
      if (are(x, a.dorinta)) { nota += 2; }
      lista(x.usi).forEach(function (u) { nota += usi[u] === 'scapa' ? 3 : (usi[u] === 'nevazut' ? 1.5 : 0); });
      return { x: x, i: i, nota: nota, vreau: are(x, vreau) };
    }).sort(function (p, q) { return q.nota - p.nota || p.i - q.i; });
    var prima = l.filter(function (p) { return p.vreau; })[0];
    if (prima) { l = [prima].concat(l.filter(function (p) { return p !== prima; })); }
    function libera(p, alese) {
      return alese.indexOf(p) < 0 && !lista(p.x.usi).some(function (u) { return alese.some(function (q) { return lista(q.x.usi).indexOf(u) >= 0; }); });
    }
    var luate = [];
    l.forEach(function (p) { if (luate.length < cate && libera(p, luate)) { luate.push(p); } });
    var scapa = USI_CLIENTI.filter(function (u) { return usi[u] === 'scapa'; });
    if (cate > 0 && (liber || scapa.length) && !luate.some(function (p) { return aduceClienti(p.x); })) {
      var pastrate = luate.length < cate ? luate : luate.slice(0, -1);
      var client = l.filter(function (p) { return aduceClienti(p.x) && libera(p, pastrate); })
        .sort(function (p, q) {
          function tinta(z) { return lista(z.x.usi).some(function (u) { return scapa.indexOf(u) >= 0; }) ? 1 : 0; }
          return tinta(q) - tinta(p) || q.nota - p.nota;
        })[0];
      if (client) {
        // cu un singur loc, prima ramane cea care raspunde la ce vrea, iar clientii vin ca a doua
        luate = (luate.length === 1 && luate[0].vreau ? luate : pastrate).concat([client]);
      }
    }
    return luate;
  }

  // ore intregi in pasi (1 sau 5), proportional cu nota, fiecare sub plafonul ei; ce nu incape ramane nealocat
  function imparteOre(total, alese) {
    var pas = total > PLAFON ? 5 : 1;
    var u = Math.floor(total / pas);
    var l = alese.slice(0, u);
    var h = l.map(function () { return 1; });
    var liber = u - l.length;
    while (liber > 0) {
      var best = -1;
      l.forEach(function (p, i) {
        if ((h[i] + 1) * pas <= plafon(p.x) && (best < 0 || p.nota / (h[i] + 1) > l[best].nota / (h[best] + 1))) { best = i; }
      });
      if (best < 0) { break; }
      h[best] += 1;
      liber -= 1;
    }
    return l.map(function (p, i) { return { p: p, ore: h[i] * pas }; });
  }

  // ce faci tu si ce face AI cand livrezi proiectele noi, dupa felul activitatii
  var LIVRARE = {
    oferte: ['Verifici prețurile și închizi proiectele noi.', 'Pregătește oferta din datele cererii și ține evidența revenirilor.'],
    mesaje: ['Vorbești cu clienții noi unde e nevoie de tine.', 'Scrie răspunsurile și programările, pentru aprobarea ta.'],
    livrare: ['Duci comenzile noi până la capăt.', 'Pregătește lista de comenzi, necesarul și ce e în întârziere.'],
    acte: ['Lucrezi la proiectele noi și verifici actele lor.', 'Completează documentele și semnalează ce lipsește.'],
    montaj: ['Montezi pentru clienții noi, pornind de la prima variantă.', 'Alege pasajele, pune subtitrările și pregătește prima variantă.'],
    promovare: ['Alegi direcția și dai forma finală materialelor pentru clienții noi.', 'Pregătește primele variante de texte și materiale.'],
    coordonare: ['Împarți proiectele noi și verifici ce iese.', 'Ține lista cu cine face ce și până când.'],
    altele: ['Lucrezi la proiectele noi și faci verificarea finală.', 'Pregătește partea care se repetă, gata de verificat.']
  };

  // proiectele noi din care vine venitul cer si ele ore: proiecte noi x ore pe proiect dupa AI
  function livrare(S, rec) {
    var venit = venitul(S);
    var p = S.simulari && S.simulari.productie;
    if (!venit || venit.tip !== 'productie' || !p.intrari.proiecte_active) { return null; }
    var n = p.capacitate.proiecte_suplimentare;
    if (!(n > 0)) { return null; }
    var peProiect = p.minute_dupa / 60 * p.intrari.volum_zi * p.intrari.zile_luna / p.intrari.proiecte_active;
    var o = Math.min(rec, Math.round(n * peProiect));
    if (!(o >= 1)) { return null; }
    var u = p.unitate_volum || ['proiect', 'proiecte'];
    var fem = u[0] !== 'proiect';
    var act = lista(S.activitati).filter(function (x) { return x.id === activitateRecomandata(S); })[0];
    var text = LIVRARE[act ? grup(act) : 'altele'];
    return {
      id: 'livrare', titlu: 'Livrezi ' + (n === 1 ? (fem ? u[0] + ' nouă' : u[0] + 'ul nou') : 'cele ' + n + ' ' + u[1] + ' noi'), ore: o,
      faci: text[0], ai: text[1]
    };
  }

  function reinvestire(S, a, c, tip) {
    // totul merge automat: nu mai impartim ore, propunem 3 directii de crestere
    var auto = tip === 'automatizat';
    var total = tip === 'fara_ore' || auto ? null : c.rec;
    var liv = total === null ? null : livrare(S, total);
    var rest = total === null ? null : total - (liv ? liv.ore : 0);
    var p = S.simulari && S.simulari.productie;
    var liber = rest > 0 && !!(p && p.complet && p.capacitate.proiecte_suplimentare_teoretice > 0);
    var cate = rest === null ? 3 : Math.min(cateActiuni(rest), liv ? 4 : 5);
    var l = alegeActiuni(S, a, cate, liber);
    function rand(x, o) { return { id: x.id, titlu: x.titlu, ore: o, faci: x.faci, ai: x.ai }; }
    var actiuni = rest === null ? l.map(function (q) { return rand(q.x, null); })
      : (l.length ? imparteOre(rest, l).map(function (y) { return rand(y.p.x, y.ore); }) : []);
    // descrescator dupa ore; pe primul loc ramane livrarea sau raspunsul la ce vrea
    var fix = !liv && actiuni.length && a.vreau && are(l[0].x, a.vreau) ? actiuni.shift() : liv;
    actiuni.sort(function (x, y) { return (y.ore || 0) - (x.ore || 0); });
    if (fix) { actiuni.unshift(fix); }
    var ramas = total === null ? 0 : total - suma(actiuni, function (x) { return x.ore; });
    if (ramas > 0 && actiuni.length) {
      actiuni.push({ id: 'ramane', titlu: 'Rămâne pentru tine', ore: ramas, faci: 'Timp de rezervă sau liber. Nu trebuie umplută fiecare oră.', ai: '' });
    }
    var titlu, intro;
    if (auto) {
      titlu = 'Următorul pas e creșterea';
      intro = 'Trei direcții din care poți alege.';
    } else if (total === null) {
      titlu = 'La ce ai putea folosi timpul recâștigat';
      intro = 'O propunere pentru când știm orele. Alegi tu ce merită.';
    } else if (!actiuni.length) {
      titlu = 'Deocamdată nu rămâne timp de mutat';
      intro = 'Timpul recâștigat e prea puțin ca să-l împărțim pe activități.';
    } else {
      titlu = 'Ce ai putea face cu ' + (total === 1 ? 'ora recâștigată' : 'cele ' + ore(total));
      intro = 'O propunere de împărțire pe o lună. O schimbi cum crezi.';
    }
    return { titlu: titlu, intro: intro, actiuni: actiuni };
  }

  /* ---------- 4. cum ar putea creste ---------- */
  function venitul(S) {
    var sector = S.firma && S.firma.sector;
    var p = S.simulari && S.simulari.productie;
    var toate = lista(S.simulari && S.simulari.scenarii).concat(p ? [p] : []).filter(function (x) { return x.complet && x.venit > 0 && x.tip !== 'capacitate'; })
      .sort(function (i, j) { return j.venit - i.venit; });
    var x = toate[0]; // scenariile se pot suprapune: se arata unul singur, nu suma lor
    if (!x) { return null; }
    var conditie = {
      productie: 'Doar dacă cererea declarată chiar vine și o poți livra la prețul de azi.',
      oferte: 'Doar dacă revii la cererile rămase fără răspuns și ele cumpără în proporția declarată.',
      rezervari: 'Doar dacă prinzi înapoi partea aleasă din ' + (sector === 'horeca' ? 'rezervările' : 'programările') + ' ratate și ai loc pentru ele.',
      retentie: 'Doar dacă clienții chiar revin în proporția declarată.'
    }[x.tip] || 'Doar dacă cererea și prețul declarate se confirmă.';
    return { eticheta: 'Cât ai putea încasa în plus pe lună', tip: x.tip, lei_luna: Math.round(x.venit), text: bani(Math.round(x.venit)), conditie: conditie + ' Sunt încasări, nu profit.' };
  }

  // ce spunem cand nu exista venit: {text, cifre} (cifre = chiar lipsesc si le cerem; textul gol = nu spunem nimic)
  function lipsaVenit(S) {
    var p = S.simulari && S.simulari.productie;
    var gata = lista(S.simulari && S.simulari.scenarii).some(function (x) { return x.complet; });
    var i = (p && p.intrari) || {};
    if (p && i.contractabile === 0) { return { text: 'Acum nu ai clienți în plus care să aștepte, deci câștigul tău e timpul.', cifre: false }; }
    var doarDurata = p && !p.complet && lista(p.lipsa).join() === 'minute_dupa';
    var incape = p && p.incape_azi;
    if (doarDurata && i.contractabile > 0) {
      // ce incape azi nu depinde de durata cu AI: aceeasi formula din motor, cu durata de azi
      var SIM = modul('simulatoare', './simulatoare.js');
      var azi = SIM && SIM.calculeaza('productie', Object.assign({}, i, { minute_dupa: i.minute_acum }), null, S.firma && S.firma.sector);
      incape = azi && azi.incape_azi;
    }
    if (incape) { return { text: 'Clienții în plus pe care îi ai încap și azi, fără AI. Câștigul tău e timpul.', cifre: false }; }
    if (doarDurata) { return { text: 'Ca să estimăm cât ai putea încasa în plus, mai lipsește o cifră: cât ar dura lucrul cu AI.', cifre: true }; }
    var lipsesc = p ? !p.complet || i.contractabile === undefined || i.valoare_proiect === undefined : !gata;
    return lipsesc ? { text: LIPSA_VENIT, cifre: true } : { text: '', cifre: false };
  }

  // unitatea activitatii, pentru «la fiecare 10 ... de azi»
  var UNITATE = {
    v_cereri: 'cereri preluate', v_oferte: 'oferte făcute', v_reveniri: 'reveniri făcute', v_prospectare: 'contacte căutate', c_mesaje: 'mesaje rezolvate',
    c_programari: 'programări făcute', c_stadiu: 'întrebări despre stadiu lămurite', c_recenzii: 'recenzii urmărite', c_onboarding: 'clienți primiți',
    a_facturi_emise: 'facturi emise', a_documente: 'documente rezolvate', a_incasari: 'încasări urmărite', a_comenzi: 'comenzi rezolvate', a_rapoarte: 'rapoarte făcute',
    a_stocuri: 'verificări de stoc', a_teren: 'hârtii din teren', a_contracte: 'contracte făcute', a_recrutare: 'candidați programați', b_documente_clienti: 'documente primite',
    b_inregistrari: 'înregistrări făcute', b_declaratii: 'declarații pregătite', b_salarii: 'state de plată', m_postari: 'postări făcute', m_articole: 'articole scrise',
    m_anunturi: 'anunțuri făcute', m_reclame: 'reclame pregătite', d_materiale: 'materiale grafice', f_clipuri: 'clipuri montate', r_concurenta: 'verificări de piață',
    p_materiale: 'materiale noi', q_verificare: 'verificări făcute', k_coordonare: 'treburi coordonate'
  };

  function crestere(S, f, c, tip, liv) {
    var r = [];
    // va, vb = cifrele comparate: sub 10% diferenta, randul nu spune nimic
    function pune(eticheta, azi, maine, va, vb) {
      if (va !== undefined && !(Math.abs(vb - va) >= 0.1 * va && vb !== va)) { return; }
      // azi_n / maine_n: doar cand se pot desena
      if (r.length < 4) { r.push({ eticheta: eticheta, azi: azi, maine: maine, azi_n: va === undefined ? null : va, maine_n: va === undefined ? null : vb }); }
    }
    var p = S.simulari && S.simulari.productie;
    if (tip !== 'fara_ore' && c.rec >= 1 && !(tip === 'automatizat' && c.rec < 4)) {
      var productie = p && p.complet && p.capacitate && esteNr(p.capacitate.proiecte_teoretice) && p.intrari.proiecte_active > 0;
      if (productie) {
        var P = p.intrari.proiecte_active, u = p.unitate_volum || ['proiect', 'proiecte'];
        pune('Cât ai putea duce în paralel, teoretic', cu(P, '1 ' + u[0], u[1]), 'până la ' + cu(p.capacitate.proiecte_teoretice, '1 ' + u[0], u[1]), P, p.capacitate.proiecte_teoretice);
        if (esteNr(p.capacitate.proiecte_utilizabile) && p.intrari.contractabile !== undefined) {
          pune('Cât ai avea de lucru, cu cererea declarată', cu(P, '1 ' + u[0], u[1]), cu(p.capacitate.proiecte_utilizabile, '1 ' + u[0], u[1]), P, p.capacitate.proiecte_utilizabile);
        }
      } else {
        // raportul activitatii recomandate, nu al amestecului
        var x = lista(S.activitati).filter(function (y) { return y.id === activitateRecomandata(S) && y.ore && y.net && y.net.mid < y.ore.mid; })[0];
        var n = x ? Math.floor(10 * x.ore.mid / (x.ore.mid - x.net.mid) + 1e-9) : 0;
        if (n > 10 && UNITATE[x.id]) { pune('La fiecare 10 ' + UNITATE[x.id] + ' azi', '10', n + ', în aceleași ore', 10, n); }
      }
      var dezvoltare = c.rec - (liv || 0);
      if (dezvoltare >= 1) { pune('Timp pentru dezvoltare', 'cât apuci', ore(dezvoltare) + ' pe lună'); }
      var eu = f.ore.antreprenor, euRec = f.recuperabil.antreprenor;
      if (!(S.firma && S.firma.solo) && eu > 0 && euRec > 0 && eu > euRec) { pune('Timpul tău prins în aceste treburi', ore(eu) + ' pe lună', ore(eu - euRec) + ' pe lună', eu, eu - euRec); }
    }
    var venit = venitul(S), lipsa = venit ? null : lipsaVenit(S);
    return { titlu: 'Firma ta azi și cu ajutor AI', randuri: r, venit: venit, lipsa: lipsa && lipsa.text, lipsa_cifre: !!(lipsa && lipsa.cifre), ascunde: tip === 'automatizat' };
  }

  // castigul de timp e mic, dar din cifrele lui vine un venit: povestea vorbeste despre ce se pierde, nu despre ore
  function miza(S, sector, venit) {
    var x = lista(S.simulari.scenarii).filter(function (y) { return y.tip === venit.tip && y.complet; })[0];
    var i = (x && x.intrari) || {};
    var rezervari = sector === 'horeca' ? 'Rezervările' : 'Programările';
    var titlu = 'Aici miza sunt încasările pe care le poți prinde', intai = 'Din cifrele tale, o parte din cerere nu ajunge la vânzare.';
    if (venit.tip === 'rezervari') {
      titlu = rezervari + ' pierdute cântăresc mai mult decât orele';
      if (i.ratate > 0) { intai = 'Din cifrele tale, ' + cu(i.ratate, 'o ' + (sector === 'horeca' ? 'rezervare se pierde' : 'programare se pierde'), sector === 'horeca' ? 'rezervări se pierd' : 'programări se pierd') + ' într-o lună.'; }
    } else if (venit.tip === 'oferte') {
      titlu = 'Ofertele fără răspuns cântăresc mai mult decât orele';
    } else if (venit.tip === 'retentie') {
      titlu = 'Clienții care nu revin cântăresc mai mult decât orele';
    }
    return { titlu: titlu, text: intai + ' Dacă prinzi o parte, poți încasa în plus cam ' + venit.text + ' pe lună.' };
  }

  /* ---------- 5. primul departament ---------- */
  // problema: doar ce a raspuns omul (usa, greseala sau orele bifate la etajul ales), plus ce preia departamentul
  function problema(S, a, nivel, f) {
    var usa = nivel === 6 ? usaAleasa(a) : null;
    var spus = { se_pierde: 'unele mesaje rămân fără răspuns', mai_tarziu: 'răspunzi atunci când apuci', astept: 'după ofertă aștepți un semn de la client',
      din_memorie: 'revii după ofertă doar dacă îți aduci aminte', deloc: 'clienții vechi nu mai primesc nimic de la tine', rar: 'clienții vechi aud foarte rar de tine',
      nimic: 'despre tine nu se găsește aproape nimic', vechi: 'despre tine se găsește puțin sau lucruri vechi' };
    var inc = lista(a.incidente).filter(function (x) { return (nivel === 7 && x === 'comanda_gresita') || (nivel === 5 && x === 'factura_neincasata') || (nivel === 6 && (x === 'cerere_uitata' || x === 'oferta_gresita')); })[0];
    var h = (f.ore && f.ore.activitati) || {};
    var ore_ = Math.round(suma(lista(S.activitati).filter(function (y) { return y.etaj === nivel; }), function (y) { return h[y.id] || 0; }));
    var intai = usa ? 'Ai răspuns că ' + spus[usa.v] + '.' : (inc ? 'Recent ' + INCIDENT[inc] + '.'
      : (ore_ >= 1 ? 'Aici se duc cam ' + ore(ore_) + ' pe lună din ce ai ales.' : ''));
    return (intai + ' Departamentul preia ' + PREIA[nivel] + '.').trim();
  }

  function unDepartament(S, a, x, f) {
    var demo = modul('demo', './demo_departament.js');
    var opt = (S.recomandare && S.recomandare.demo) || {};
    var d = demo ? demo.date(x.nivel, S.firma && S.firma.sector, demo.scena(S), opt) : null;
    d = d || lista(S.echipa).filter(function (e) { return e.nivel === x.nivel; })[0];
    if (!d) { return null; }
    return {
      nivel: x.nivel, nume: x.nume, problema: problema(S, a, x.nivel, f),
      manager: d.manager,
      agenti: d.agenti.map(function (g) { return { rol: g.rol, activitate: g.activitate }; }),
      primesti: d.agenti.map(function (g) { return g.rezultat; }).slice(0, 3),
      ramane: [d.aprobare, d.ramane_om].filter(Boolean)
    };
  }

  function departament(S, a, tip, f) {
    var R = S.recomandare || {};
    var gol = { nivel: null, nume: null, problema: null, manager: null, agenti: [], primesti: [], ramane: [], candidati: [], aproape: null };
    if (tip === 'automatizat' || R.tip === 'pastreaza') {
      return Object.assign(gol, { ascunde: tip === 'automatizat', titlu: 'Nu îți propunem un departament nou acum', problema: 'Ce ai spus că merge automat rămâne cum e. Verifică din când în când dacă încă lucrează bine.' });
    }
    // un singur departament; la departajare veche (fara R.departament) se ia primul candidat
    var doi = lista(R.intre);
    var x = R.departament || doi[0] || R.exemplu;
    var d = x ? unDepartament(S, a, x, f) : null;
    if (!d) { return Object.assign(gol, { titlu: 'Primul departament îl alegem după măsurare', problema: 'Notează o săptămână cât durează treburile care se repetă.' }); }
    var aproape = R.aproape || (!R.departament && doi[1]) || null;
    var sigur = (R.departament || doi[0]) && tip !== 'fara_ore';
    d.titlu = !sigur ? 'Un exemplu de început: ' + d.nume : (tip === 'castig_mic' ? 'Poți începe cu: ' + d.nume : 'Primul departament AI: ' + d.nume);
    d.candidati = [];
    d.aproape = aproape && aproape.nume ? 'Aproape la fel de important: ' + aproape.nume + '.' : null;
    return d;
  }

  /* ---------- cum am calculat ---------- */
  function calcul(S, f, c, venit) {
    var l = [];
    function pune(ce, formula, rezultat) { l.push({ ce: ce, formula: formula, rezultat: rezultat }); }
    if (c.ore === null) {
      if (venit) { pune('Încasări posibile în plus pe lună', 'din cererea și prețul spuse de tine', venit.text); }
      return l;
    }
    pune('Ore consumate pe lună', S.baza ? 'din volumul și durata spuse de tine' : 'orele bifate pe săptămână, trecute pe lună', ore(c.ore));
    pune('Echivalentul în oameni', ro(c.ore) + ' ore / ' + ORE_ANGAJAT + ' ore (1 om = 20 de zile a câte 8 ore)', ro(zecimale(c.ore / ORE_ANGAJAT, 2)));
    if (c.lei !== null) {
      pune('Valoarea timpului pe lună', ore(c.ore) + ' x costul pe oră (' + (f.lei && f.lei.tarife && f.lei.tarife.implicit === false ? 'declarat de tine' : 'estimare de lucru') + ')', bani(c.lei));
    }
    if (c.rec >= 1) {
      pune('Ore recuperabile pe lună', 'partea pe care o poate prelua AI, minus verificarea și întreținerea', ore(c.rec));
      pune('Zile de lucru recâștigate', ro(c.rec) + ' ore / ' + ORE_ZI, ro(zile(c.rec)));
      if (c.leiRec > 0) { pune('Valoarea timpului recâștigat pe an', bani(c.leiRec) + ' x 12', bani(c.leiRec * 12)); }
    }
    if (venit) { pune('Încasări posibile în plus pe lună', 'din cererea și prețul spuse de tine; nu se adună cu valoarea timpului', venit.text); }
    return l;
  }

  function construieste(S, a, f) {
    a = a || {};
    if (!f) { f = modul('sumar', './sumar.js').afiseaza(S); }
    var c = cifreleDin(S, f);
    var tip = tipul(S, f, c);
    var vz = venitul(S);
    var mizaVenit = tip === 'castig_mic' && vz && vz.lei_luna > (c.lei || 0);
    var re = reinvestire(S, a, c, tip);
    var cr = crestere(S, f, c, tip, re.actiuni.length && re.actiuni[0].id === 'livrare' ? re.actiuni[0].ore : 0);
    var cons = consum(S, a, f, c, tip);
    cons.principal = null;
    if (mizaVenit) {
      Object.assign(cons, miza(S, (S.firma && S.firma.sector) || a.sector, vz), { ore: null, angajati: null, angajati_text: null, zile: null, lei: null, lei_text: null,
        principal: { lei: vz.lei_luna, text: vz.text, eticheta: 'încasări posibile pe lună' } });
    }
    return {
      tip: tip,
      consum: cons,
      // fara ore de recuperat (sau cand miza sunt incasarile) nu exista etapa de timp
      recuperat: mizaVenit || tip === 'automatizat' || !(c.rec >= 1) ? null : recuperat(S, c, tip),
      reinvestire: re,
      crestere: cr,
      departament: departament(S, a, tip, f),
      cta: { intrebare: CTA.intrebare, buton: CTA.buton, final: CTA.final },
      calcul: calcul(S, f, mizaVenit ? { ore: null } : c, cr.venit)
    };
  }

  var api = { construieste: construieste, ORE_ANGAJAT: ORE_ANGAJAT };
  root.DG = root.DG || {};
  root.DG.interpretare = api;
  if (node) { module.exports = api; }
})(typeof window !== 'undefined' ? window : globalThis);
