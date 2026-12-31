/* texte_rezultat.js - toate textele ecranului de rezultat (v5). {x} se inlocuieste in rezultat.js.
   Script clasic: window.DG.texte_rezultat si module.exports. Textele asteapta aprobarea lui Marian. */
(function (root) {
  'use strict';
  var T = {
    /* ecranul de rezultat v5. Concluziile, motivele si butonul vin din Sumar. */
    hero: {
      eticheta: 'Rezultatul tău · estimare',
      timp: 'Timp care se poate elibera', bani: 'Bani', crestere: 'Creștere', valoare: 'Valoarea orelor declarate',
      pe_luna: '{n} pe lună', din_declarate: 'Din {n} declarate pe lună.', din_volum: 'Din {n} din volum pe lună.', nestiut: 'Încă nu știm', nu_promisiune: 'Estimare, depinde de ce se vinde.', economie_nota: 'Apare doar dacă plata chiar se oprește.',
      observat: 'Ce am observat', de_ce_titlu: 'De ce spunem asta',
      intre: '{lo} - {hi}', sub_ora: 'sub o oră',
      tarif: '{eu} lei/oră la tine, {om} la echipă', tarif_solo: '{eu} lei/oră', ipoteza: 'ipoteza noastră, schimb-o cu a ta', tarif_al_tau: 'tarifele tale', schimba: 'Schimbă tariful',
      sub_cta: 'Rezultatul rămâne liber. Planul se deschide cu nume și email.',
      recalculat: 'Recalculat cu varianta nouă a diagnosticului.'
    },
    semnale: {
      incape_azi: 'Cererea spusă de tine încape și azi, fără sistem.',
      verifica_executia: 'Vânzările în plus cer și execuție: le poate face echipa de acum?',
      neverosimil: 'Suma e mult peste munca pe care ne-ai descris-o. Verifică cifrele înainte să te bazezi pe ea.',
      sub_optimist: 'Durata aleasă de tine ({m} minute minim în estimarea noastră optimistă) e mai scurtă decât optimistul. La optimist ar fi {h} pe lună în total.'
    },
    schimbare: {
      titlu: 'Ce s-a schimbat după răspunsurile noi', inainte: 'Înainte', acum: 'Acum', detalii: 'Înainte și acum',
      aceeasi: 'Concluzia rămâne aceeași. Cifrele de pe pagină sunt actualizate.',
      anunt: 'Recomandarea s-a schimbat: acum este „{nume}”. {motiv}'
    },
    azi: {
      titlu: 'Astăzi față de posibil cu AI', titlu_masoara: 'Ce măsori în 7 zile',
      total: 'Astăzi: munca declarată', total_volum: 'Astăzi: munca din volumul tău', posibil: 'Cu AI: aceeași muncă, împărțită',
      ore_luna: '{n} pe lună', la_tine: 'La tine {n}', la_echipa: 'la echipă {n}', neimpartit_azi: 'neîmpărțit {n}',
      segmente: { neautomatizabil: 'Rămâne ca azi', verificare: 'Verificarea ta', intretinere: 'Întreținerea sistemului', net: 'Se poate elibera', fara_estimare: 'Fără estimare' },
      explicatie: 'Bara de jos împarte orele de sus: ce rămâne la oameni, ce se duce pe verificat și întreținut și ce se poate elibera. E o estimare, nu o măsurătoare.',
      an: 'Cine câștigă timpul și cât face pe an', tu: 'la tine {n}', echipa: 'la echipă {n}', neimpartit: 'fără să știm cine {n}', din_eliberat: 'Din timpul eliberat: {lista}.',
      anual: 'În aceleași condiții, {luna} pe lună înseamnă {an} pe an, adică {zile} de lucru.',
      nepierdut: 'Timpul declarat nu e tot pierdut. O parte e chiar munca firmei.',
      fara_valori: 'Încă nu sunt cifre de pus aici.',
      indicatori: 'Ce notezi', proces: 'Procesul de urmărit: {proces}.'
    },
    dimensiuni: { titlu: 'Ce înseamnă pentru firma ta', oportunitate: 'Ce poți face:',
      intreaba: { cheltuieli: 'Spune ce plăți pot dispărea', marja: 'Adaugă marja și costul', cerere: 'Spune câtă cerere ai', greseli: 'Spune ce a mers prost', pregatire: 'Spune unde stă informația',
        ore: 'Adaugă orele', opriri: 'Spune ce se oprește fără tine', act: 'Spune cine face munca', simulator: 'Completează în simulator', sim_capacitate: 'Spune cât volum în plus poți primi' } },
    departament: {
      titlu: 'Departamentul tău AI', alege: 'Alege varianta pe care o vezi', egal_demo: 'Alege un departament ca să îi vezi demonstrația.', titlu_optimizare: 'Ce îmbunătățești', titlu_pastreaza: 'Cu ce continui', titlu_masoara: 'Un departament posibil', exemplu: 'Exemplu, după ce ai cifrele',
      de_ce: 'De ce', de_ce_nu: 'De ce nu altceva', schimba: 'Ce ar schimba alegerea', restul: 'Toate motivele', zile: 'Zilele {zile}',
      preia: 'Ce poate prelua un șablon sau un sistem', ramane: 'Ce rămâne la om'
    },
    rafinare: { titlu: 'Fă rezultatul mai precis', intro: 'Întrebări alese după ce am găsit. La fiecare poți răspunde cu „Nu știu”.', grup: 'Întrebările {n}', mai_multe: 'Mai multe întrebări' },
    final: {
      titlu: 'Planul de implementare', intro: 'Trei etape, în ordinea în care merită făcute.', pasi: 'Pașii',
      discutie_titlu: 'Verificăm împreună cifrele tale',
      discutie_departament: 'Pornim de la „{dep}” și verificăm cifrele pe cum lucrezi de fapt.',
      discutie_de_departajat: 'Stabilim cifra care desparte cele două variante.',
      discutie_optimizare: 'Vedem cum arată îmbunătățirea la tine, fără să construiești mai mult decât trebuie.',
      discutie_pastreaza: 'Verificăm dacă există alt loc care merită schimbat.',
      discutie_masoara: 'Stabilim ce merită notat în cele 7 zile și cum.',
      discutie: 'Discuția e individuală, cu Marian sau Raluca. Dacă programul nu ți se potrivește, îți spunem.',
      discutie_buton: 'Vreau o discuție individuală'
    },
    metoda: {
      titlu: 'Cum am calculat', tarife: 'Tarifele pe oră', limite: 'Limitele estimării',
      intro: 'Orele sunt declarate de tine pe săptămână și trecute pe lună. Recuperabilul scade verificarea și întreținerea. Alegerea compară departamentele pe mai multe criterii, fără un scor unic.',
      rand: '{nume}: {ore}, {cine}', ore: '{n} pe lună declarate', fara_ore: 'fără ore', cine: { eu: 'le faci tu', echipa: 'le face echipa', amandoi: 'tu și echipa' }, cine_lipsa: 'nu știm cine le face',
      nu_stim: 'Ce nu știm încă: {lista}.',
      tarife_explicatie: 'Tarifele de pornire sunt ipoteza noastră. Schimbă-le cu ale tale și cifrele se refac.',
      tarife_sursa: ['Formula: salariul brut pe lună plus 2,25% contribuția angajatorului, de 12 ori, împărțit la 1.800 de ore lucrate pe an.', '136 lei, ora antreprenorului: brut de 20.000 lei, ales de noi, cu reper un ghid de salarii Hays 2025 pentru manager de marketing (17.000-25.600 lei).', '59 lei, ora unui om din echipă: brut de 8.700 lei (muncă de birou), ales de noi între salariile medii pe domenii din septembrie 2026.', '89 lei, dacă lucrezi singur: brut de 13.100 lei (specialist), ales de noi din același tabel.', 'Surse: contribuția de 2,25% e cea legală; salariile pe domenii sunt de pe salariucalculator.ro, care citează INS. Orele lucrate pe an sunt estimarea noastră.'],
      tarif_eu: 'Ora ta (lei)', tarif_om: 'Ora unui om din echipă (lei)', tarife_aplica: 'Refă cifrele', tarif_eroare: 'Scrie un număr mai mare ca zero.'
    },
    motiv: {
      fara_ore: 'Nu știm orele niciunei activități.',
      prea_multe_necunoscute: 'Lipsesc orele la cel puțin jumătate dintre activități.',
      ore_neplauzibile: 'Orele trec peste ce pot lucra oamenii din firmă.',
      doar_alta: 'Ai ales doar „altă activitate”, iar pe ea nu o putem estima.'
    },
    avertismente: {
      suprapunere_posibila: 'Două dintre activități se pot suprapune, deci totalul real poate fi mai mic.',
      ore_neplauzibile: 'Orele par prea multe pentru câți sunteți. Verifică-le înainte să te bazezi pe cifre.',
      ore_lipsa: 'Unele activități nu au ore, așa că nu intră în total.',
      ore_invalide: 'Un număr de ore nu a putut fi folosit.',
      link_vechi: 'Link mai vechi: unele răspunsuri lipsesc.'
    },
    simulare: {
      intro: 'Să zicem că spui: „{comanda}”.',
      buton: 'Vezi cum ar merge comanda',
      nota: 'Simulare: o variantă posibilă, nimic de aici nu e construit încă.',
      comanda: 'Dai comanda o singură dată, în cuvintele tale.',
      preda: '{text} Apoi predă la {urmator}.',
      preda_tu: '{text} Apoi ajunge la tine.',
      aprobare: 'Citești, corectezi ce vrei și aprobi. Abia atunci pleacă ceva.',
      // ordinea: etajele 1-7, apoi controlul (etajul 0)
      pasi: {
        comert_online: ['Adună ce vând alții la produse asemănătoare și la ce preț.', 'Scrie descrierea produsului și mesajele de anunț.', 'Pregătește pozele așezate, bannerul și clipul scurt.', 'Aranjează postările și anunțul pentru ziua lansării.', 'Pregătește prețul în acte și ce trebuie comandat la furnizor.', 'Scrie răspunsurile la întrebările despre mărime, livrare și retur.', 'Verifică stocul și pregătește lista de împachetare.', 'Compară prețul, stocul și termenul din toate textele.'],
        comert_fizic: ['Caută prețurile din zonă pentru marfa de sezon.', 'Scrie textul ofertei de pe raft și de pe pagină.', 'Pregătește afișul și etichetele de preț.', 'Aranjează postarea despre ce a intrat în magazin.', 'Pune facturile furnizorilor lângă marfa primită.', 'Pregătește răspunsurile pentru clienții care întreabă ce aveți.', 'Face lista de aprovizionare din ce e pe terminate.', 'Compară prețurile de pe etichete cu cele din acte.'],
        horeca: ['Se uită la ce se întâmplă în zonă în weekend.', 'Scrie textul pentru meniul și oferta de weekend.', 'Pregătește meniul de tipărit și imaginea pentru pagină.', 'Aranjează postarea cu programul și mesele libere.', 'Pune pe hârtie comenzile la furnizori și programul oamenilor.', 'Confirmă rezervările și notează alergiile și cererile speciale.', 'Face lista de aprovizionare și de pregătit în bucătărie.', 'Compară rezervările cu mesele, stocul și numărul de oameni pe tură.'],
        salon: ['Se uită ce servicii se cer în perioada asta.', 'Scrie mesajul de reamintire și oferta.', 'Pregătește imaginea pentru pagina salonului.', 'Aranjează postarea cu orele rămase libere.', 'Pregătește bonurile, actele și comanda la furnizori.', 'Confirmă programările și propune altă oră celor care nu mai pot.', 'Face lista cu materialele care se termină.', 'Verifică să nu existe două programări pe aceeași oră.'],
        constructii: ['Caută prețurile actuale la materialele din lucrare.', 'Scrie descrierea lucrării, etapele și condițiile.', 'Așază oferta într-un document curat, cu poze din lucrări.', 'Pregătește prezentarea unei lucrări asemănătoare.', 'Pregătește contractul și devizul în forma ta.', 'Adună din mesaje ce a cerut clientul și ce mai lipsește.', 'Face lista de materiale și verifică ce e deja pe stoc.', 'Compară cantitățile, prețurile și termenul între deviz și ofertă.'],
        productie: ['Caută prețurile actuale la materia primă.', 'Scrie descrierea produsului și condițiile de livrare.', 'Așază fișa de produs și oferta.', 'Pregătește prezentarea pentru clienți.', 'Pregătește contractul, proforma și actele comenzii.', 'Adună cererea clientului: cantități, termen, detalii.', 'Verifică stocul și pune comanda în planul de producție.', 'Compară termenul promis cu ce se poate produce.'],
        sanatate: ['Se uită ce întreabă pacienții cel mai des.', 'Scrie indicațiile de dinainte de programare.', 'Așază indicațiile într-o fișă ușor de citit.', 'Pregătește anunțul cu programul cabinetului.', 'Pregătește actele și documentele pentru vizitele programate.', 'Confirmă programările și reamintește ora fiecăruia.', 'Face lista cu materialele necesare săptămâna asta.', 'Verifică orele și lasă orice întrebare medicală la medic.'],
        cabinete: ['Caută noutățile care ating dosarele în lucru.', 'Scrie ciornele de răspuns pentru clienți.', 'Așază documentele în modelul cabinetului.', 'Pregătește nota de informare pentru clienți.', 'Adună actele primite și face lista celor care lipsesc.', 'Pregătește cererile de acte și reamintirile de termen.', 'Pregătește lucrările de predat, pe fiecare client.', 'Verifică termenele și lasă partea de specialitate la tine.'],
        educatie: ['Se uită ce întreabă cursanții cel mai des.', 'Scrie anunțul de curs și mesajele către înscriși.', 'Pregătește materialele de curs în format curat.', 'Aranjează postarea cu programul.', 'Pregătește actele și evidența plăților.', 'Răspunde la cererile de înscriere și confirmă prezența.', 'Adună materialele pentru fiecare grupă.', 'Verifică datele, sala și lista de înscriși.'],
        imobiliare: ['Caută anunțuri asemănătoare din zonă și prețurile lor.', 'Scrie descrierea proprietății.', 'Alege și așază pozele pentru anunț.', 'Pregătește anunțurile pentru publicare.', 'Pregătește contractul de intermediere și lista de acte.', 'Răspunde celor interesați și propune ore de vizionare.', 'Pune vizionările în calendar, pe zile și zone.', 'Verifică prețul, suprafața și actele din anunț.'],
        agentii: ['Adună ce se știe despre client și piața lui.', 'Scrie ciorna propunerii pe structura ta.', 'Așază propunerea în prezentarea agenției.', 'Alege exemplele de lucrări care se potrivesc.', 'Pregătește contractul și devizul.', 'Adună din mesaje și apeluri ce a cerut clientul.', 'Împarte livrările pe oameni și termene.', 'Verifică prețul, termenele și promisiunile din propunere.'],
        servicii: ['Se uită ce întreabă clienții cel mai des.', 'Scrie ciornele de răspuns și de ofertă.', 'Așază documentele în modelul firmei.', 'Pregătește anunțul sau postarea săptămânii.', 'Pregătește facturile, reamintirile și actele.', 'Adună cererile primite și le pune în ordine.', 'Face programul lucrărilor de săptămâna asta.', 'Verifică sumele, numele și termenele înainte să plece ceva.'],
        altele: ['Caută informația de care ai nevoie săptămâna asta.', 'Scrie ciornele de răspuns.', 'Așază materialele într-o formă curată.', 'Pregătește postarea săptămânii.', 'Pregătește actele și reamintirile.', 'Adună cererile primite și le pune în ordine.', 'Face lista de lucrări pe zile.', 'Verifică sumele, numele și termenele înainte să plece ceva.']
      }
    },
    formular: {
      titlu: 'Deschide planul complet',
      titlu_email: 'Primește planul pe email',
      intro: 'Planul se deschide pe loc, pe această pagină, cu un link pe care îl poți copia.',
      intro_email: 'Planul se deschide pe loc, iar diagnosticul complet și planul le primești și pe email.',
      nume: 'Numele tău', email: 'Email',
      telefon: 'Telefon (opțional)',
      telefon_nota: 'Dacă îl lași, te putem suna în legătură cu diagnosticul tău.',
      marketing: 'Vreau să primesc și alte materiale de la Dirijor pe email.',
      informare: 'Folosim datele ca să îți deschidem planul și să îți răspundem.',
      privacy: 'Politica de confidențialitate',
      buton: 'Deschide planul complet',
      buton_email: 'Trimite-mi planul',
      incarca: 'Se deschide planul...',
      reincearca: 'Încearcă din nou',
      erori: {
        nume: 'Scrie numele tău.', email: 'Scrie o adresă de email completă.', telefon: 'Numărul nu pare întreg. Corectează-l sau lasă câmpul gol.',
        retea: 'Nu am putut trimite. Verifică internetul și încearcă din nou, răspunsurile rămân aici.',
        repede: 'Ai completat foarte repede. Mai apasă o dată peste câteva secunde.',
        spam: 'Formularul nu a putut fi trimis.',
        oprit: 'Trimiterea nu e pornită încă. Scrie-ne la contact@dirijorai.com.'
      }
    },
    deschis: {
      titlu: 'Planul tău e deschis',
      pe_pagina: 'Îl găsești pe această pagină.',
      trimis: 'Ți-am trimis diagnosticul complet și planul pe email.',
      eroare_email: 'Emailul nu a plecat. Planul rămâne deschis aici, copiază linkul ca să îl păstrezi.',
      link: 'Linkul planului',
      link_nota: 'Oricine are linkul vede planul, deci păstrează-l pentru tine.',
      copiaza: 'Copiază linkul', copiat: 'Link copiat', copiat_nu: 'Selectează linkul și copiază-l.',
      vezi: 'Vezi planul complet'
    },
    raspunsuri: {
      titlu: 'Schimbă un răspuns',
      pas: { sector: 'Domeniul', marime: 'Mărimea firmei', poveste: 'Clientul prin firmă', raspuns: 'Răspunsul la cereri', oferta: 'După ofertă', revenire: 'Clienții vechi', activitati: 'Activitățile', ore: 'Orele', act: 'Cine și cum', greseli: 'Greșelile', opriri: 'Ce se oprește', vreau: 'Pentru afacere', dorinta: 'Ce vrei' },
      reia: 'Ia diagnosticul de la început'
    }
  };
  root.DG = root.DG || {};
  root.DG.texte_rezultat = T;
  if (typeof module !== 'undefined' && module.exports) { module.exports = T; }
})(typeof window !== 'undefined' ? window : globalThis);
