/*
 * coeficienti.js - toate cifrele diagnosticului dirijorai.com, intr-un singur loc.
 * Script clasic: expune window.DG.coef in browser si module.exports in node.
 * Fiecare coeficient are {valoare, sursa, incredere}; incredere: 'A' | 'B' | 'C' | 'ipoteza'.
 *   A = studiu independent sau statistica oficiala, B = sondaj cu metodologie descrisa,
 *   C = furnizor, blog, presa; ipoteza = judecata de lucru, fara sursa publicata.
 * Nu exista minute publicate pe proces pentru firme romanesti: toate reperele de minute sunt 'ipoteza'.
 * Date sursa: docs/02_research_procese.md, docs/03_research_costuri_industrii_legal.md,
 * date/costuri_instrumente.json, ../../docs/studii_impact/tarife_romania.md.
 */
(function (root) {
  'use strict';

  function k(valoare, sursa, incredere) {
    return { valoare: valoare, sursa: sursa, incredere: incredere };
  }

  /* ---------- liste inchise (folosite la validare si la decodare) ---------- */
  var liste = {
    sectoare: ['servicii', 'comert_online', 'comert_fizic', 'productie', 'constructii', 'horeca',
      'educatie', 'sanatate', 'imobiliare', 'agentii', 'cabinete', 'salon', 'altele'],
    marimi: ['1', '2-5', '6-10', '11-20', '21-50', '51-250', '250+'],
    opriri: ['oferte', 'raspunsuri', 'facturi', 'promovare', 'decizii', 'verificari', 'productie', 'nimic'],
    incidente: ['cerere_uitata', 'oferta_gresita', 'termen_ratat', 'factura_neincasata', 'material_gresit',
      'comanda_gresita', 'informatie_negasita', 'nimic'],
    raspuns_cereri: ['ora', 'zi', 'maine', 'nustiu'],
    directii: ['saptamana', 'luna', 'luni', 'nu_tin_minte'],
    idei: ['serviciu_nou', 'produs_digital', 'piata_noua', 'site', 'campanii', 'video', 'concurenta',
      'preturi', 'proceduri', 'recrutare', 'nimic'],
    frane: ['timp', 'cum', 'om', 'cost', 'valideaza', 'neterminat'],
    extern: ['design', 'video', 'social', 'texte', 'site', 'reclame', 'nimic'],
    info_loc: ['cap', 'hartii', 'foldere', 'program', 'programe_nelegate'],
    proceduri: ['nu', 'cateva', 'da'],
    ai: ['nu', 'uneori', 'constant', 'automatizari'],
    scop: ['clienti', 'serviciu', 'acasa', 'calitate', 'echipa', 'nu_stiu'],
    cine: ['eu', 'echipa', 'impartit'],
    mod: ['manual', 'partial', 'auto'],
    departamente: ['strategie', 'research', 'vanzari', 'marketing', 'design', 'video', 'produse', 'clienti',
      'admin', 'calitate', 'coordonare'],
    clase: ['reorganizeaza', 'incepe', 'dupa_fundatie', 'mai_tarziu', 'nu_merita'],
    // procese selectabile de utilizator (k_coordonare intra doar prin campul coord)
    procese_selectabile: [
      'v_cereri', 'v_oferte', 'v_reveniri', 'v_prospectare',
      'c_mesaje', 'c_programari', 'c_stadiu', 'c_recenzii', 'c_onboarding',
      'a_facturi_emise', 'a_documente', 'a_incasari', 'a_comenzi', 'a_rapoarte', 'a_stocuri', 'a_teren',
      'a_contracte', 'a_recrutare',
      'b_documente_clienti', 'b_inregistrari', 'b_declaratii', 'b_salarii',
      'm_postari', 'm_articole', 'm_anunturi', 'm_reclame', 'd_materiale', 'f_clipuri', 'r_concurenta',
      'p_materiale', 'q_verificare'
    ]
  };

  /* ---------- limite numerice acceptate la intrare si la decodare ---------- */
  var limite = {
    procese_max: 8,
    volum_max: 100000,
    minute_max: 1440,
    coord_ore_max: 80,
    pierdute10_max: 10,
    val_client_max: 10000000,
    cost_min: 100,
    cost_max: 1000000,
    suma_max: 10000000,
    sir_url_max: 4000
  };

  /* ---------- general ---------- */
  var general = {
    saptamani_pe_luna: k(4.33, 'aproximare uzuala: 52 / 12 = 4,33', 'A'),
    ore_efective_an: k(1800, 'date/costuri_instrumente.json: (250 zile - 21 concediu - 4 absente) x 8 h; concediul si absentele sunt ipoteze', 'C'),
    ore_efective_luna: k(150, '1.800 / 12', 'C'),
    cost_om_implicit: k(59, 'costuri_instrumente.json, treapta Administrativ: 59,30 lei/ora', 'C'),
    cost_eu_implicit: k(136, 'costuri_instrumente.json, treapta Antreprenor/manager: 136,33 lei/ora (cost de oportunitate, nu salariu platit)', 'ipoteza'),
    cost_eu_solo_implicit: k(89, 'costuri_instrumente.json, treapta Specialist: 89,30 lei/ora; pentru un antreprenor singur fara raspuns', 'ipoteza'),
    curs: {
      RON: k(1, 'moneda de baza', 'A'),
      EUR: k(5.35, 'docs/studii_impact/tarife_romania.md (BNR 5,3491 din 20.12.2026; costuri_instrumente.json are 5,34)', 'B'),
      USD: k(4.6, 'IPOTEZA: nu exista curs USD in documentele proiectului; calculat din EUR 5,35 si un EUR/USD de circa 1,16. De inlocuit cu cursul BNR la lansare', 'ipoteza')
    }
  };

  /* ---------- capacitate si plauzibilitate ---------- */
  var capacitate = {
    ore_solo: k(50, 'plafon de plauzibilitate: o saptamana de lucru a unui antreprenor singur', 'ipoteza'),
    ore_pe_persoana: k(40, 'plafon de plauzibilitate: ore pe persoana pe saptamana, pe capatul de sus al marimii', 'ipoteza'),
    ore_eu_max: k(60, 'plafon de plauzibilitate: ore pe saptamana ale proprietarului in procese declarate', 'ipoteza'),
    marime_max: { '1': 1, '2-5': 5, '6-10': 10, '11-20': 20, '21-50': 50, '51-250': 250, '250+': 251 },
    marime_medie: { '1': 1, '2-5': 3.5, '6-10': 8, '11-20': 15.5, '21-50': 35.5, '51-250': 150.5, '250+': 251 },
    eliberat_max_pct_capacitate: k(0.20, 'semnal informativ: timpul eliberat (intermediar) peste 20% din capacitatea totala de ore a firmei (plafonul de plauzibilitate) cere verificarea declaratiei; nu schimba cifrele', 'ipoteza'),
    ore_saptamana_referinta: k(40, 'saptamana de lucru standard, pentru raportul eliberat / ore totale', 'A'),
    reper_masurat_max: k(0.06, 'docs/02_research_procese.md sect. 4: masurari reale cu AI generativ dau 1-6% din orele totale (A05, A06); doar un semnal informativ', 'A')
  };

  /* ---------- mod actual: ce a mai ramas de preluat ---------- */
  var mod = {
    manual: k(1, 'tot ce se face de mana poate fi preluat', 'ipoteza'),
    partial: k(0.6, 'o parte e deja preluata', 'ipoteza'),
    auto: k(0.2, 'aproape totul e deja preluat; ramane doar ajustarea', 'ipoteza')
  };

  /* ---------- runda 7: locuri de licenta, intretinere pe mod si volum, factor de realizare pe marime ---------- */
  // locurile de licenta depind de munca facuta: locuri = min(locuri_pe_marime, max(1, ceil(ore declarate pe proces / ore_pe_loc)))
  var locuri_licenta = { ore_pe_loc: 15, sursa: 'ipoteza de lucru: un loc de licenta la 15 ore pe saptamana de munca in instrument', incredere: 'ipoteza' };
  // intretinerea scade daca munca e deja partial sau complet automatizata si creste cu volumul
  var intretinere_mod = { manual: 1, partial: 0.5, auto: 0.25, sursa: 'ipoteza de lucru: intretinerea se injumatateste la mod partial si se reduce la un sfert la mod automat', incredere: 'ipoteza' };
  var intretinere_volum = { ore_luna_la_1000: 1, sursa: 'ipoteza de lucru: o ora in plus pe luna la fiecare 1.000 de elemente pe luna', incredere: 'ipoteza' };
  // eliberatul brut se inmulteste cu un factor de realizare pe marimea firmei (coordonare, schimbare de proces, adoptare)
  var factor_realizare = { marimi: { '1': 1, '2-5': 1, '6-10': 1, '11-20': 1, '21-50': 0.8, '51-250': 0.6, '250+': 0.4 }, sursa: 'ipoteza de lucru: cu cat firma e mai mare, cu atat se realizeaza mai putin din eliberatul teoretic', incredere: 'ipoteza' };
  // plan: doar automatizarile care se recupereaza (intermediar) sub 52 de saptamani; sub 0,5 factor de capacitate se cere intai verificarea cifrelor
  var plan_reguli = { recuperare_plan_sub_sapt: 52, factor_capacitate_min: 0.5, masoara_sapt: 2, sursa: 'decizie de produs', incredere: 'ipoteza' };

  /* ---------- pregatire ---------- */
  var pregatire = {
    ponderi: { info_loc: 0.45, proceduri: 0.35, ai: 0.20 },
    info_loc: { cap: 0, hartii: 25, foldere: 55, program: 85, programe_nelegate: 65 },
    proceduri: { nu: 0, cateva: 50, da: 100 },
    ai: { nu: 30, uneori: 55, constant: 80, automatizari: 100 },
    implicit: { info_loc: 'foldere', proceduri: 'cateva', ai: 'uneori' },
    praguri: { sus: 65, jos: 35 },
    // factorul se interpoleaza liniar intre praguri (35 -> 0,7; 65 -> 1; 50 -> 0,85), fara salturi
    factor: { sus: 1, mijloc: 0.85, jos: 0.7 },
    interpolare: 'liniara',
    sursa: 'judecata de lucru: cu cat informatia si procedurile sunt mai ordonate, cu atat mai mult din timp se poate prelua',
    incredere: 'ipoteza'
  };

  /* ---------- implementare ---------- */
  var implementare = {
    ore: {
      1: { lo: 8, hi: 20 },
      2: { lo: 20, hi: 45 },
      3: { lo: 45, hi: 100 },
      sursa: 'estimare de lucru pe complexitate (c1/c2/c3), fara date publicate pentru firme romanesti',
      incredere: 'ipoteza'
    },
    tarif_specialist: { lo: 150, hi: 320, sursa: 'docs/studii_impact/tarife_romania.md rolul 2: integrator automatizari, estimare 150-320 lei/ora (Hays contractor 200-320)', incredere: 'C' },
    diy_multiplicator: { lo: 1.5, hi: 2, sursa: 'ipoteza: cine construieste singur are nevoie de 1,5-2 ori mai multe ore (invatare, greseli)', incredere: 'ipoteza' },
    intretinere_ore_luna: { 1: 1, 2: 2, 3: 3, sursa: 'ipoteza: ore pe luna pe automatizare, dupa complexitate (c1 1 h, c2 2 h, c3 3 h): verificare si ajustari', incredere: 'ipoteza' },
    ore_specialist_sapt: k(15, 'ipoteza: de la 21 de oameni, constructia o face un specialist sau un om desemnat, la 15 ore pe saptamana; patronului ii raman deciziile si aprobarile', 'ipoteza'),
    marime_constructie: {
      specialist_de_la: '21-50',
      multiplicator: { '1': 1, '2-5': 1, '6-10': 1, '11-20': 1, '21-50': 1.25, '51-250': 2, '250+': 3 },
      ordin_de_marime_de_la: '51-250',
      sursa: 'ipoteza: efortul de constructie creste cu marimea firmei (mai multe sisteme, mai multe aprobari, mai multi oameni de instruit): x1 pana la 20 de oameni, x1,25 la 21-50, x2 la 51-250, x3 la 250+',
      incredere: 'ipoteza'
    },
    ore_disponibile_sapt: k(5, 'ipoteza: orele pe saptamana pe care le poate dedica antreprenorul implementarii', 'ipoteza'),
    fundatie_ore: { lo: 8, hi: 20, sursa: 'ipoteza: documentarea procedurilor si strangerea informatiilor intr-un loc', incredere: 'ipoteza' },
    // o automatizare construita de patron se imparte in repere, in ordine; procentele sunt din orele ei de construire (ore_diy)
    repere_automatizare: {
      lista: [
        { id: 'pregatire', pct: 0.2 },
        { id: 'prima_versiune', pct: 0.5 },
        { id: 'paralel', pct: 0.3 }
      ],
      sursa: 'ipoteza de lucru: pregatirea datelor si a regulilor 20%, prima versiune 50%, rularea in paralel cu munca de mana si corecturile 30%; suma este 100%',
      incredere: 'ipoteza',
      nota: 'Procentele nu vin dintr-o sursa publica: sunt o impartire de lucru, pusa aici ca sa se poata schimba intr-un singur loc. Fiecare reper sta in etapa in care se termina.'
    },
    reorganizare_ore: { lo: 4, hi: 12, sursa: 'ipoteza: clarificarea unui proces inainte de automatizare', incredere: 'ipoteza' },
    baza_raspunsuri_ore: { lo: 6, hi: 14, sursa: 'ipoteza: strangerea raspunsurilor frecvente', incredere: 'ipoteza' },
    surse_date_ore: { lo: 6, hi: 16, sursa: 'ipoteza: aducerea datelor sursa intr-un loc', incredere: 'ipoteza' },
    luni_max_recuperare: 36,
    zile_etapa: { 30: 4.33, 60: 8.66, 90: 13 }
  };

  /* ---------- verificare umana: rezerva scazuta din eliberat ---------- */
  // eliberatul net = eliberat brut x (1 - rezerva) - intretinere. Rezerva acopera timpul de verificare a rezultatului de catre om.
  // Procesele al caror procent masoara deja efectul cap la cap, cu verificarea inclusa (pct.include_verificare), nu o scad a doua oara.
  var verificare_umana = {
    rezerva: { 1: 0.05, 2: 0.10, 3: 0.10 },
    sursa: 'ipoteza de lucru: 10% din orele eliberate la risc 2 sau 3 si 5% la risc 1 raman la verificarea umana; docs/02_research_procese.md, avertismentul 4: timpul de verificare trebuie scazut din castig',
    incredere: 'ipoteza'
  };

  /* ---------- economii efective (cheltuieli externe) ---------- */
  var economii = {
    prudent: k(0, 'nimic garantat: se poate obtine doar dupa negociere sau aducerea lucrarii in casa', 'ipoteza'),
    intermediar: k(0.15, 'ipoteza: 15% din suma externa declarata', 'ipoteza'),
    optimist: k(0.30, 'ipoteza: 30% din suma externa declarata', 'ipoteza'),
    nota: 'doar_daca_renegociezi_sau_aduci_lucrarea_in_casa'
  };

  /* ---------- idei: necesar orientativ de ore (total) ---------- */
  var idei = {
    serviciu_nou: k({ lo: 30, hi: 60 }, 'ipoteza de lucru; nu exista sursa publica pentru dezvoltare de produs nou (G04)', 'ipoteza'),
    produs_digital: k({ lo: 60, hi: 150 }, 'ipoteza de lucru (G04)', 'ipoteza'),
    piata_noua: k({ lo: 25, hi: 50 }, 'ipoteza de lucru', 'ipoteza'),
    site: k({ lo: 25, hi: 60 }, 'ipoteza de lucru; compara cu brig.ro: landing 1-2 saptamani, site 2-4', 'ipoteza'),
    campanii: k({ lo: 15, hi: 40 }, 'ipoteza de lucru', 'ipoteza'),
    video: k({ lo: 20, hi: 50 }, 'ipoteza de lucru', 'ipoteza'),
    concurenta: k({ lo: 6, hi: 15 }, 'ipoteza de lucru', 'ipoteza'),
    preturi: k({ lo: 6, hi: 15 }, 'ipoteza de lucru', 'ipoteza'),
    proceduri: k({ lo: 15, hi: 40 }, 'ipoteza de lucru', 'ipoteza'),
    recrutare: k({ lo: 15, hi: 30 }, 'ipoteza de lucru', 'ipoteza'),
    zile_fereastra: k(90, 'fereastra de calcul: 90 de zile dupa intrarea in functiune', 'ipoteza'),
    saptamani_fereastra: 12.86
  };

  /* ---------- instrumente (pret lunar, fara TVA) ---------- */
  // lo/hi: {v, m} in moneda furnizorului; loc: se inmulteste cu locurile; gratuit_locuri: planul gratuit acopera atatea locuri (doar la lo).
  // utilizare: true = se plateste pe mesaj (v = pret per mesaj), nu abonament.
  var locuri_pe_marime = { '1': 1, '2-5': 2, '6-10': 3, '11-20': 4, '21-50': 5, '51-250': 6, '250+': 8 };
  var instrumente = {
    ai_asistent: { nume: 'Asistent AI', loc: true, gratuit_locuri: 0,
      lo: { v: 17, m: 'USD' }, hi: { v: 25, m: 'USD' },
      sursa: 'costuri_instrumente.json: Claude Pro 17 USD/luna anual; Claude Team Standard 25 USD/loc/luna; ChatGPT Business 86 RON anual', incredere: 'B' },
    automatizare_fluxuri: { nume: 'Platforma de fluxuri', loc: false, gratuit_locuri: 0,
      lo: { v: 9, m: 'USD' }, hi: { v: 20, m: 'EUR' },
      sursa: 'costuri_instrumente.json: Make Core 9 USD; Zapier Professional 19,99 USD; n8n Cloud Starter 20 EUR', incredere: 'B' },
    suita_birou: { nume: 'Suita de birou (email, documente, calendar)', loc: true, gratuit_locuri: 0,
      lo: { v: 6.8, m: 'EUR' }, hi: { v: 13.6, m: 'EUR' },
      sursa: 'costuri_instrumente.json: Google Workspace Business Starter 6,80 EUR, Standard 13,60 EUR; multe firme o platesc deja', incredere: 'B' },
    crm: { nume: 'CRM', loc: true, gratuit_locuri: 2,
      lo: { v: 10, m: 'USD' }, hi: { v: 14, m: 'EUR' },
      sursa: 'costuri_instrumente.json: HubSpot CRM Free pana la 2 utilizatori, Starter 10 USD/loc; Pipedrive Lite 14 EUR/loc', incredere: 'B' },
    programari: { nume: 'Programari online', loc: true, gratuit_locuri: 1,
      lo: { v: 10, m: 'USD' }, hi: { v: 12, m: 'USD' },
      sursa: 'costuri_instrumente.json: Calendly Standard 10 USD, Cal.com Teams 12 USD; planuri gratuite pentru un singur utilizator', incredere: 'B' },
    facturare: { nume: 'Program de facturare', loc: false, gratuit_locuri: 0,
      lo: { v: 2.49, m: 'EUR' }, hi: { v: 5.84, m: 'EUR' },
      sursa: 'costuri_instrumente.json: Oblio 29 EUR/an; SmartBill Facturare de la 5,84 EUR/luna', incredere: 'B' },
    gestiune: { nume: 'Facturare cu gestiune', loc: false, gratuit_locuri: 0,
      lo: { v: 57, m: 'RON' }, hi: { v: 16.32, m: 'EUR' },
      sursa: 'costuri_instrumente.json: FGO Premium 57 RON/luna; SmartBill Gestiune + Facturare de la 16,32 EUR', incredere: 'B' },
    sms_whatsapp: { nume: 'Mesaje SMS / WhatsApp', loc: false, gratuit_locuri: 0, utilizare: true,
      lo: { v: 0.0239, m: 'EUR' }, hi: { v: 0.049, m: 'EUR' },
      sursa: 'costuri_instrumente.json: WhatsApp utilitate Romania 0,0239 EUR/mesaj (din cautare, neverificat direct); SMSLink 0,049 EUR/SMS. Nu include taxa furnizorului de acces WhatsApp', incredere: 'C' },
    design_instrument: { nume: 'Instrument de design', loc: false, gratuit_locuri: 0,
      lo: { v: 0, m: 'RON' }, hi: { v: 70.83, m: 'RON' },
      sursa: 'costuri_instrumente.json: Canva Business 850 RON/an (din cautare, pagina oficiala a dat 403); exista plan gratuit', incredere: 'C' },
    video_ai: { nume: 'Voce si video AI', loc: false, gratuit_locuri: 0,
      lo: { v: 6, m: 'USD' }, hi: { v: 51, m: 'USD' },
      sursa: 'costuri_instrumente.json: ElevenLabs Starter 6 USD; hi = ElevenLabs Creator 22 + HeyGen Creator 29 USD', incredere: 'B' },
    locuri_pe_marime: locuri_pe_marime,
    locuri_sursa: 'ipoteza: doar o parte din oameni folosesc automatizarea'
  };

  /* ---------- procese ---------- */
  function proc(id, dep, unitate, per, minute, p, c, r, supp, ins, extra) {
    var o = {
      id: id,
      departament: dep,
      unitate: unitate,
      per: per, // perioada volumului: 'sapt' | 'luna'
      reper: k(minute, 'reper de durata, ipoteza de lucru: nu exista minute publicate pe acest proces pentru firme romanesti', 'ipoteza'),
      pct: {
        valoare: { prudent: p[0], intermediar: p[1], optimist: p[2] },
        sursa: p[3] || '',
        incredere: p[4] || 'ipoteza'
      },
      suport: supp || [],
      complexitate: c,
      risc: r,
      instrumente: ins || [],
      dependente: [],
      mesaje_pe_unitate: 0
    };
    if (extra) { for (var key in extra) { if (Object.prototype.hasOwnProperty.call(extra, key)) o[key] = extra[key]; } }
    return o;
  }

  // plafon pentru procentele fara masurare independenta (incredere C sau ipoteza): 25 / 35 / 50 la prudent / intermediar / optimist
  var plafon_pct = { prudent: 25, intermediar: 35, optimist: 50, se_aplica_la: ['C', 'ipoteza'], sursa: 'ipoteza de lucru: un procent fara masurare independenta nu trece de 25 / 35 / 50; peste aceste valori e nevoie de o masurare', incredere: 'ipoteza' };

  // familia a doua de plafon: fluxurile cu reguli fixe, unde programul executa pasul fara sa scrie ceva nou
  // (comanda introdusa, programarea si reamintirea, factura generata din comanda, somatia de plata). Munca asistata de AI ramane la 25 / 35 / 50.
  var plafon_pct_fix = {
    prudent: 30, intermediar: 45, optimist: 60,
    procese: ['a_comenzi', 'c_programari', 'a_facturi_emise', 'a_incasari'],
    sursa: 'ipoteza de lucru: la un flux cu reguli fixe programul face pasul fara sa scrie ceva nou si fara sa greseasca in scris, deci plafonul poate fi mai sus decat la munca asistata de AI (25 / 35 / 50); nu exista masurare publica a timpului eliberat pe aceste fluxuri, de aceea ramane ipoteza, nu cifra masurata; peste 30 / 45 / 60 e nevoie de o masurare',
    incredere: 'ipoteza'
  };

  var P = {};
  function add(p) {
    // plafonul se aplica aici, o singura data; valoarea initiala ramane vizibila
    var pv = p.pct.valoare;
    if (plafon_pct.se_aplica_la.indexOf(p.pct.incredere) >= 0) {
      var PL = plafon_pct_fix.procese.indexOf(p.id) >= 0 ? plafon_pct_fix : plafon_pct;
      p.pct.valoare_initiala = { prudent: pv.prudent, intermediar: pv.intermediar, optimist: pv.optimist };
      ['prudent', 'intermediar', 'optimist'].forEach(function (sc) { if (pv[sc] > PL[sc]) { pv[sc] = PL[sc]; } });
      p.pct.plafonat = ['prudent', 'intermediar', 'optimist'].some(function (sc) { return p.pct.valoare_initiala[sc] !== pv[sc]; });
      p.pct.plafon_familie = PL === plafon_pct_fix ? 'reguli_fixe' : 'asistat_ai';
    } else { p.pct.plafonat = false; }
    P[p.id] = p;
  }

  add(proc('v_cereri', 'vanzari', 'cerere', 'sapt', 8, [30, 45, 60, 'G01: fara sursa buna; 30-60% din manipularea manuala, doar daca cererile sunt structurate (02_research sect. 3); plafonat la 25/35/50', 'ipoteza'], 1, 2, ['G01', 'P30'], ['automatizare_fluxuri', 'crm']));
  add(proc('v_oferte', 'vanzari', 'oferta', 'sapt', 40, [15, 25, 35, 'P04, P05: 15-35% la partea scrisa si de asamblare; masuratorile si pretul raman manuale', 'C'], 2, 2, ['P04', 'P05'], ['ai_asistent', 'suita_birou']));
  add(proc('v_reveniri', 'vanzari', 'revenire', 'sapt', 6, [40, 55, 70, 'G02, P03: P03 masoara cat scade sansa de calificare in functie de intarziere, nu timpul de reamintire; procentul e ipoteza (research 50-80% din munca de reamintire, coborat)', 'ipoteza'], 1, 2, ['G02', 'P03'], ['automatizare_fluxuri', 'crm', 'sms_whatsapp'], { mesaje_pe_unitate: 2 }));
  add(proc('v_prospectare', 'vanzari', 'contact cautat', 'sapt', 15, [15, 25, 40, 'fara sursa publica; ipoteza de lucru', 'ipoteza'], 2, 2, [], ['ai_asistent', 'crm', 'automatizare_fluxuri']));
  add(proc('c_mesaje', 'clienti', 'mesaj', 'sapt', 5, [10, 20, 25, 'P08 (A) masoara tichete rezolvate pe ora (+14-15%, circa 12-13% din timp), cap la cap, cu verificarea inclusa; procentul 10/20/25 e in jurul acestui efect; optimistul coborat de la 30 la 25', 'A'], 2, 2, ['P06', 'P07', 'P08'], ['ai_asistent', 'automatizare_fluxuri']));
  P.c_mesaje.pct.include_verificare = true;
  add(proc('c_programari', 'clienti', 'programare', 'sapt', 5, [50, 65, 80, 'P09-P11 masoara absentele la programare (reamintire SMS sau apel), nu timpul de lucru; procentul de timp e ipoteza de lucru: apelurile de confirmare, aproape tot', 'ipoteza'], 1, 1, ['P09', 'P10', 'P11'], ['programari', 'sms_whatsapp'], { mesaje_pe_unitate: 1 }));
  add(proc('c_stadiu', 'clienti', 'intrebare despre stadiu', 'sapt', 6, [12, 20, 25, 'P06, P08: raspuns repetitiv 10-25% din timpul de tratare; coborat de la 35/50/65, fara sursa pentru notificari automate', 'C'], 2, 1, ['P06', 'P08'], ['automatizare_fluxuri', 'sms_whatsapp'], { mesaje_pe_unitate: 1 }));
  add(proc('c_recenzii', 'clienti', 'client', 'sapt', 4, [40, 60, 75, 'fara sursa publica; ipoteza de lucru (cerere automata de recenzie dupa lucrare)', 'ipoteza'], 1, 1, [], ['automatizare_fluxuri', 'sms_whatsapp'], { mesaje_pe_unitate: 1 }));
  add(proc('c_onboarding', 'clienti', 'client nou', 'luna', 60, [20, 35, 50, 'fara sursa publica; ipoteza de lucru', 'ipoteza'], 2, 1, [], ['automatizare_fluxuri', 'suita_birou']));
  add(proc('a_facturi_emise', 'admin', 'factura', 'sapt', 6, [30, 50, 65, 'G03, P14: P14 masoara timpul administrativ total al antreprenorilor (36% din saptamana), nu facturarea; 30-70% daca factura se genereaza din comanda e ipoteza, fara baza publicata', 'ipoteza'], 1, 2, ['P14', 'G03'], ['facturare', 'automatizare_fluxuri']));
  add(proc('a_documente', 'admin', 'document', 'sapt', 6, [35, 50, 65, 'P12 (B) masoara costul pe factura primita (10,18 USD, ciclu de 10,9 zile), P15 e data e-Factura; procentul de timp e estimare de furnizor: factura primita 40-75% din munca, coborat pentru documente in general', 'C'], 2, 2, ['P12', 'P15'], ['ai_asistent', 'automatizare_fluxuri', 'suita_birou']));
  add(proc('a_incasari', 'admin', 'client restant', 'luna', 15, [30, 45, 60, 'P16, P17 (B) masoara restantele (procent din vanzari, procent din firme), nu timpul de urmarire; procentul de timp e ipoteza, minutele nu au sursa', 'ipoteza'], 2, 3, ['P16', 'P17'], ['facturare', 'automatizare_fluxuri', 'sms_whatsapp'], { mesaje_pe_unitate: 2 }));
  add(proc('a_comenzi', 'admin', 'comanda', 'sapt', 7, [45, 60, 75, 'P18, P19 masoara rata de erori la introducerea manuala, nu timpul; procentul e ipoteza: 50-90% din tastare daca sursa e digitala, iar erorile de extragere cer verificare', 'ipoteza'], 2, 2, ['P18', 'P19'], ['automatizare_fluxuri', 'gestiune']));
  add(proc('a_rapoarte', 'admin', 'raport', 'luna', 120, [35, 50, 65, 'P21 (C): 40-70% la strangerea datelor, 0-20% la interpretare', 'C'], 2, 1, ['P21'], ['automatizare_fluxuri', 'suita_birou']));
  add(proc('a_stocuri', 'admin', 'comanda la furnizor', 'sapt', 30, [15, 25, 40, 'P20 masoara acuratetea inregistrarilor de stoc, nu minute; fara sursa pentru timp; ipoteza de lucru', 'ipoteza'], 3, 2, ['P20'], ['gestiune', 'automatizare_fluxuri']));
  add(proc('a_teren', 'admin', 'foaie/situatie', 'sapt', 15, [25, 40, 55, 'P32, P29: fara coeficient pentru minute; ipoteza de lucru', 'ipoteza'], 2, 1, ['P32', 'P29'], ['suita_birou', 'automatizare_fluxuri']));
  add(proc('a_contracte', 'admin', 'contract sau act', 'luna', 40, [20, 30, 45, 'fara sursa publica; ipoteza de lucru', 'ipoteza'], 2, 3, [], ['ai_asistent', 'suita_birou']));
  add(proc('a_recrutare', 'admin', 'candidat', 'luna', 45, [10, 20, 30, 'P31 (B): doar zile calendaristice; coborat sub 30-50% la preselectie (AI Act: risc ridicat, doar programari si confirmari)', 'ipoteza'], 2, 3, ['P31'], ['programari', 'automatizare_fluxuri']));
  // cabinete (contabilitate, avocatura, consultanta): coeficienti prudenti, ipoteza; verificarea si semnatura raman la specialist
  var SURSA_B = 'fara sursa publica pentru acest flux; ipoteza prudenta de lucru; verificarea si semnatura ramin la specialist';
  add(proc('b_documente_clienti', 'clienti', 'dosar de client', 'luna', 20, [15, 25, 35, SURSA_B, 'ipoteza'], 2, 2, [], ['automatizare_fluxuri', 'suita_birou']));
  add(proc('b_inregistrari', 'admin', 'document inregistrat', 'luna', 6, [10, 20, 30, SURSA_B, 'ipoteza'], 2, 2, [], ['ai_asistent', 'automatizare_fluxuri']));
  add(proc('b_declaratii', 'admin', 'declaratie', 'luna', 90, [8, 15, 25, SURSA_B, 'ipoteza'], 3, 3, [], ['automatizare_fluxuri', 'suita_birou']));
  add(proc('b_salarii', 'admin', 'stat de plata', 'luna', 60, [8, 15, 25, SURSA_B, 'ipoteza'], 2, 3, [], ['automatizare_fluxuri', 'suita_birou']));
  add(proc('m_postari', 'marketing', 'postare', 'sapt', 60, [20, 30, 40, 'P22 (C), A01 (A): 20-40% la creare; limita de sus din laborator 37-40%', 'C'], 2, 2, ['P22', 'A01'], ['ai_asistent', 'automatizare_fluxuri']));
  add(proc('m_articole', 'marketing', 'articol sau newsletter', 'luna', 180, [15, 25, 30, 'P23 (B): ~20% mai putin in 4 ani cu 92% utilizare AI; optimistul coborat de la 35 la 30', 'B'], 2, 2, ['P23', 'A01'], ['ai_asistent']));
  add(proc('m_anunturi', 'marketing', 'anunt sau fisa de produs', 'sapt', 25, [25, 35, 40, 'G04: fara coeficient in research; coborat de la 25/40/55 la limita de laborator 37-40% (A01)', 'ipoteza'], 2, 2, ['G04', 'A01'], ['ai_asistent', 'automatizare_fluxuri']));
  add(proc('m_reclame', 'marketing', 'campanie urmarita', 'luna', 60, [10, 20, 30, 'fara sursa publica; ipoteza de lucru', 'ipoteza'], 3, 3, [], ['ai_asistent', 'automatizare_fluxuri']));
  add(proc('d_materiale', 'design', 'material grafic', 'luna', 60, [20, 30, 40, 'G04: fara coeficient in research; optimistul coborat de la 45 la limita de laborator 40% (A01)', 'ipoteza'], 2, 1, ['G04', 'A01'], ['ai_asistent', 'design_instrument']));
  add(proc('f_clipuri', 'video', 'clip montat', 'luna', 120, [20, 30, 40, 'P24 (C): 20-40% din taieturi, subtitrari, curatat taceri; optimistul coborat de la 45 la 40', 'C'], 3, 2, ['P24'], ['ai_asistent', 'video_ai']));
  add(proc('r_concurenta', 'research', 'verificare a pietei/preturilor', 'luna', 60, [20, 35, 50, 'G04: 30-50% la colectare, 0% la judecata; coborat sub interval pe total', 'ipoteza'], 2, 1, ['G04'], ['ai_asistent', 'automatizare_fluxuri']));
  add(proc('p_materiale', 'produse', 'material de curs/serviciu', 'luna', 180, [15, 25, 40, 'G04: research nu afirma niciun coeficient; ipoteza de lucru sub limita de laborator', 'ipoteza'], 3, 2, ['G04'], ['ai_asistent']));
  add(proc('q_verificare', 'calitate', 'lucrare verificata', 'sapt', 15, [5, 12, 20, 'P18-P20 masoara erori si acuratetea stocului, nu timp; verificarea reduce erori, nu minute; coborat de la 10/20/35', 'ipoteza'], 2, 2, ['P18', 'P19', 'P20'], ['automatizare_fluxuri', 'ai_asistent']));
  add(proc('k_coordonare', 'coordonare', 'ore de coordonare', 'sapt', 0, [0, 5, 10, 'P25-P27 masoara cat din timp se petrece in coordonare si sedinte, nu cat se poate elibera; A07 (Dillon, Jaffe, Immorlica, Stanton, NBER w33795, versiunea din noiembrie 2025) masoara doar timpul de email din Outlook (-1,4 h/saptamana, 12%) si nu gaseste nicio schimbare la sedinte; 0/5/10% din orele de coordonare declarate sunt ipoteza', 'ipoteza'], 3, 1, ['P25', 'P26', 'P27', 'A07'], ['ai_asistent', 'suita_birou'], { ore_directe: true }));
  // k_coordonare: reperul de minute nu se aplica (orele se declara direct)
  P.k_coordonare.reper = k(0, 'nu se aplica: orele se declara direct, pe saptamana', 'ipoteza');

  // dependente intre procese: tip 'proces' (tare), 'oricare' (cel putin unul din ids), 'fundatie' (pas virtual)
  P.v_oferte.dependente = [{ tip: 'proces', id: 'v_cereri', motiv: 'cererile intra structurat' }];
  P.v_reveniri.dependente = [{ tip: 'proces', id: 'v_cereri', motiv: 'reveniri la cereri intrate' }];
  P.c_mesaje.dependente = [{ tip: 'fundatie', id: 'baza_raspunsuri', motiv: 'raspunsuri frecvente adunate' }];
  P.c_stadiu.dependente = [{ tip: 'proces', id: 'a_comenzi', motiv: 'stadiul vine din comenzi' }];
  P.c_recenzii.dependente = [{ tip: 'oricare', ids: ['c_programari', 'a_facturi_emise'], motiv: 'cere recenzie dupa lucrare' }];
  P.a_facturi_emise.dependente = [{ tip: 'proces', id: 'a_comenzi', motiv: 'factura din comanda' }];
  P.a_incasari.dependente = [{ tip: 'proces', id: 'a_facturi_emise', motiv: 'restantele vin din facturi' }];
  P.a_rapoarte.dependente = [{ tip: 'oricare', ids: ['a_facturi_emise', 'a_comenzi', 'v_cereri', 'a_incasari', 'a_stocuri'], obligatoriu: 'surse_date', motiv: 'raportul are nevoie de surse' }];
  P.a_stocuri.dependente = [{ tip: 'proces', id: 'a_comenzi', motiv: 'stocul vine din comenzi' }];
  P.c_onboarding.dependente = [{ tip: 'oricare', ids: ['a_contracte', 'v_oferte'], motiv: 'contractul si oferta alimenteaza onboardingul' }];
  P.b_inregistrari.dependente = [{ tip: 'proces', id: 'b_documente_clienti', motiv: 'documentele clientilor intra structurat' }];
  P.b_declaratii.dependente = [{ tip: 'proces', id: 'b_inregistrari', motiv: 'declaratia se pregateste din inregistrari' }];
  P.m_reclame.dependente = [{ tip: 'oricare', ids: ['m_postari', 'm_anunturi'], motiv: 'reclama porneste de la materialele existente' }];

  /* ---------- prioritate ---------- */
  var prioritate = {
    ponderi: { impact_economic: 20, timp: 15, elibereaza_proprietar: 15, crestere: 10, complexitate: 6, cost: 4, urgenta: 10, calitate_date: 6, risc: 6, recuperare: 8 },
    // recuperare in saptamani = ore de constructie (diy) / (ore eliberate pe saptamana - intretinere saptamanala)
    recuperare_max_sapt: 104,
    recuperare_max_incepe_sapt: 39,
    complexitate_min_dupa_fundatie: 3,
    ref_valoare_luna: 3000,
    ref_ore_sapt: 4,
    ref_ore_eu_sapt: 2,
    ref_cost_implementare: 15000,
    prag_incepe: 30,
    max_incepe: 3,
    prag_nu_merita_ore_sapt: 0.5,
    calitate_date: { cap: 0, hartii: 0.2, foldere: 0.5, programe_nelegate: 0.6, program: 1 },
    crestere_departament: { vanzari: 1, marketing: 0.8, clienti: 0.7, produse: 0.6, research: 0.5, video: 0.5, strategie: 0.5, design: 0.4, admin: 0.2, calitate: 0.2, coordonare: 0.2 },
    crestere_scop: {
      clienti: { vanzari: 0.2, marketing: 0.2, clienti: 0.2 },
      serviciu: { produse: 0.2, clienti: 0.2, calitate: 0.2 },
      calitate: { calitate: 0.3, clienti: 0.2 },
      echipa: { coordonare: 0.2, admin: 0.2 }
    },
    crestere_idei: {
      serviciu_nou: { produse: 0.2, research: 0.2 },
      produs_digital: { produse: 0.2, research: 0.1 },
      piata_noua: { vanzari: 0.2, marketing: 0.2, research: 0.2 },
      site: { marketing: 0.2 },
      campanii: { marketing: 0.2 },
      video: { video: 0.2 },
      concurenta: { research: 0.2, vanzari: 0.1 },
      preturi: { research: 0.2, vanzari: 0.1 },
      proceduri: { calitate: 0.2, admin: 0.1 },
      recrutare: { admin: 0.1 }
    },
    urgenta: {
      incident: 0.6,
      oprire: 0.4,
      raspuns_maine: 0.6,
      raspuns_nustiu: 0.6,
      raspuns_zi: 0.2,
      incident_procese: {
        cerere_uitata: ['v_cereri', 'v_reveniri'],
        oferta_gresita: ['v_oferte'],
        termen_ratat: ['a_teren', 'a_comenzi', 'q_verificare', 'b_declaratii'],
        factura_neincasata: ['a_incasari', 'a_facturi_emise'],
        material_gresit: ['m_postari', 'm_articole', 'm_anunturi', 'd_materiale', 'p_materiale', 'f_clipuri'],
        comanda_gresita: ['a_comenzi', 'q_verificare'],
        informatie_negasita: ['c_mesaje', 'a_documente', 'c_onboarding']
      },
      oprire_procese: {
        oferte: ['v_oferte', 'v_cereri'],
        raspunsuri: ['c_mesaje', 'c_stadiu', 'v_cereri'],
        facturi: ['a_facturi_emise', 'a_incasari'],
        promovare: ['m_postari', 'm_articole', 'm_anunturi', 'm_reclame', 'd_materiale', 'f_clipuri'],
        decizii: ['a_rapoarte', 'r_concurenta', 'k_coordonare'],
        verificari: ['q_verificare', 'a_documente', 'a_contracte', 'b_declaratii', 'b_salarii'],
        productie: ['a_comenzi', 'a_stocuri', 'p_materiale', 'a_teren']
      },
      raspuns_procese: ['v_cereri', 'c_mesaje']
    },
    sursa: 'ponderi de lucru, nu rezultate masurate',
    incredere: 'ipoteza'
  };

  /* ---------- departamente: semnale din idei si cheltuieli externe ---------- */
  var departamente = {
    idei: {
      serviciu_nou: ['produse', 'research'],
      produs_digital: ['produse'],
      piata_noua: ['research', 'vanzari'],
      site: ['marketing'],
      campanii: ['marketing'],
      video: ['video'],
      concurenta: ['research'],
      preturi: ['research'],
      proceduri: ['calitate'],
      recrutare: ['admin']
    },
    extern: {
      design: ['design'], video: ['video'], social: ['marketing'], texte: ['marketing'], site: ['marketing'], reclame: ['marketing']
    },
    frane_strategie: ['neterminat', 'valideaza'],
    stare_prag_tu: 0.75,
    stare_prag_echipa: 0.25
  };

  /* ---------- blocaje ---------- */
  // perechi de procese cu posibila numarare dubla a aceluiasi timp
  var suprapuneri = [['v_cereri', 'c_mesaje'], ['a_facturi_emise', 'a_comenzi'], ['q_verificare', 'k_coordonare'],
    ['m_postari', 'd_materiale'], ['m_postari', 'f_clipuri'], ['d_materiale', 'f_clipuri'], ['v_cereri', 'v_reveniri'], ['c_mesaje', 'v_reveniri']];
  // perechi in care al doilea proces e o parte din primul: orele comune se numara o singura data (se scad din primul)
  var suprapuneri_scazute = [['c_mesaje', 'c_stadiu']];

  // prima miscare: pasi fara automatizare (ore estimate, ipoteze) si blocajele care duc la delegare, restul la directie
  var prima_miscare = {
    ore_delegare: { lo: 2, hi: 6, sursa: 'ipoteza: ore pentru a stabili ce se deleaga si cui', incredere: 'ipoteza' },
    ore_directie: { lo: 2, hi: 4, sursa: 'ipoteza: ore pentru a fixa directia si prioritatile', incredere: 'ipoteza' },
    blocaje_delegare: ['dependenta_de_tine', 'munca_repetata', 'coordonare_prin_tine', 'cereri_care_se_racesc', 'bani_blocati'],
    // daca blocajul 1 e dependenta de patron, patronul duce peste jumatate din ore, iar automatizarea aleasa il elibereaza sub 0,5 h/sapt, prima miscare e delegarea
    fundatie_generala_scor_sub: 50,
    delegare_inainte_de_automatizare: { blocaje: ['dependenta_de_tine', 'coordonare_prin_tine'], pondere_ore_proprietar_peste: 0.5, eliberat_proprietar_sub: 0.5, sursa: 'decizie de produs: prima miscare trebuie sa ajute omul care duce cel mai mult', incredere: 'ipoteza' }
  };

  var blocaje = {
    pozitiv_info_program: 20, pozitiv_proceduri_da: 15,   // runda 7: raspunsurile pozitive scad scorul blocajului «informatie imprastiata»
    scor_minim: 10,
    suprapunere_max: 0.5
  };

  /* ---------- incredere (nivel de incredere al rezultatului) ---------- */
  var incredere = {
    ponderi: { durata: 35, volum: 15, costuri: 15, campuri: 35 },
    campuri_cheie: ['marime', 'procese', 'opriri', 'incidente', 'directie', 'idei', 'frane', 'info_loc', 'proceduri', 'ai', 'scop', 'extern'],
    plafon: 80,
    scadere_plafonat: 10,
    praguri: { cifrele_tale: 75, mixt: 45 },
    sursa: 'metoda proprie: cat din rezultat vine din cifrele omului si cat din repere',
    incredere: 'ipoteza'
  };

  /* ---------- caz cinstit ---------- */
  // castig mic = eliberat net intermediar sub 1,5 h/sapt SI nicio automatizare din clasa «incepe»; intre 1,5 si 4 h/sapt: castig modest (raport normal, ton masurat)
  var castig_mic = {
    intermediar_sub: 1.5, castig_modest_sub: 4, fara_incepe: true, prudent_sub: null,
    sursa: 'decizie de produs: sub 1,5 h/sapt nete si fara nicio automatizare care se recupereaza in 39 de saptamani, raportul nu mai propune un plan de automatizare', incredere: 'ipoteza'
  };

  /* ---------- instrumente comune ---------- */
  // un instrument (platforma de fluxuri, asistent AI) se plateste o singura data; automatizarile se iau in ordinea scorului:
  // prima suporta platforma, urmatoarele doar costul in plus. false = fiecare automatizare suporta singura tot costul (doar pentru analiza de sensibilitate)
  var instrumente_comune = { o_data: true, sursa: 'decizie de produs: reuniunea instrumentelor se numara o singura data si la total, si la recuperarea fiecarei automatizari', incredere: 'ipoteza' };

  /* ---------- date insuficiente ---------- */
  var date_insuficiente = { fara_volum_pondere_min: 0.5, coordonare_nemasurate_pondere_peste: 0.5,
    sursa: 'decizie de produs: cand jumatate din munci nu au volum, sau coordonarea si muncile nemasurate trec de jumatate din ore, nu se poate judeca inca; o munca nemasurata se estimeaza la media orelor muncilor masurate', incredere: 'ipoteza' };

  /* ---------- cerere pierduta (simulare) ---------- */
  var cereri = { sursa: 'simulare: nu intra in nicio suma; cifra depinde de raspunsul omului', incredere: 'ipoteza' };

  var coef = {
    versiune: 1,
    liste: liste,
    limite: limite,
    general: general,
    capacitate: capacitate,
    mod: mod,
    locuri_licenta: locuri_licenta,
    intretinere_mod: intretinere_mod,
    intretinere_volum: intretinere_volum,
    factor_realizare: factor_realizare,
    plan_reguli: plan_reguli,
    pregatire: pregatire,
    implementare: implementare,
    economii: economii,
    idei: idei,
    instrumente: instrumente,
    procese: P,
    ordine_procese: Object.keys(P),
    prioritate: prioritate,
    departamente: departamente,
    blocaje: blocaje,
    suprapuneri: suprapuneri,
    suprapuneri_scazute: suprapuneri_scazute,
    plafon_pct: plafon_pct,
    plafon_pct_fix: plafon_pct_fix,
    instrumente_comune: instrumente_comune,
    verificare_umana: verificare_umana,
    prima_miscare: prima_miscare,
    incredere: incredere,
    castig_mic: castig_mic,
    date_insuficiente: date_insuficiente,
    cereri: cereri,
    sector_avertismente: {
      sanatate: ['date_sanatate_gdpr_art9'],
      educatie: ['date_minori'],
      imobiliare: ['spalare_bani_entitate_raportoare'],
      comert_online: ['retragere_14_zile'],
      horeca: ['alergeni_haccp'],
      constructii: ['documente_cu_raspundere_tehnica']
    }
  };

  if (typeof module !== 'undefined' && module.exports) { module.exports = coef; }
  root.DG = root.DG || {};
  root.DG.coef = coef;
})(typeof window !== 'undefined' ? window : globalThis);
