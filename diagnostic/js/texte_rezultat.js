/* texte_rezultat.js - toate textele ecranului de rezultat (v3). {x} se inlocuieste in rezultat.js.
   Script clasic: window.DG.texte_rezultat si module.exports. Textele asteapta aprobarea lui Marian. */
(function (root) {
  'use strict';
  var T = {
    cta: 'Vreau planul de automatizare al firmei mele',
    hero: {
      eticheta: 'Rezultatul tău · estimare',
      titlu_ore: 'pe lună se duc în activitățile alese',
      titlu_ore_minim: 'pe lună, cel puțin, se duc în activitățile alese',
      plaja: 'Din răspunsuri, între {lo} și {hi}.',
      valoare: 'Valoarea acestui timp',
      pe_luna: '{suma} pe lună',
      pe_luna_mid: 'în jur de {suma} pe lună',
      intre: 'Între {lo} și {hi}.',
      recuperabil: 'Ai putea recupera',
      recup_mijloc: 'în jur de {mid} pe lună',
      recup_interval: 'Între {lo} și {hi}, după cum arată lucrurile la tine.',
      recup_pana: 'Până la {hi}, după cum arată lucrurile la tine.',
      recup_pana_luna: 'până la {hi} pe lună',
      recup_nota: 'După ce fluxul e construit și verificat.',
      mic: 'Câștigul posibil e mic. Nu ți-am recomanda să automatizezi ceva acum.',
      fara_cifre: 'Încă nu putem spune câte ore se duc',
      fara_cifre_sub: 'Fără ore, orice cifră ar fi inventată. Planul pornește de la o săptămână de notat timpul.',
      ingust_mod: 'Între cifra mică și cea mare e o diferență mare, pentru că nu știm cum se face azi: {activitate}.',
      ingust_mod_buton: 'Spune cum se face azi',
      ingust_preg: 'Între cifra mică și cea mare e o diferență mare. Câteva răspunsuri despre cât de ordonată e informația o micșorează.',
      ingust_preg_buton: 'Spune-ne cât de ordonată e informația',
      ingust_ore: 'Între cifra mică și cea mare e o diferență mare, pentru că orele sunt date pe intervale. O cifră mai exactă o micșorează.',
      ingust_ore_buton: 'Scrie orele mai exact',
      sari_raspunsuri: 'Schimbă un răspuns', sari_precizie: 'Fă estimarea mai precisă',
      sub_cta: 'Rezultatul de aici rămâne liber. Planul complet îl deschizi cu nume și email.'
    },
    motiv: {
      titlu: 'Cât s-ar putea recupera: încă nu putem spune',
      fara_ore: 'Nu știm orele niciunei activități.',
      prea_multe_necunoscute: 'Lipsesc orele la cel puțin jumătate dintre activități.',
      ore_neplauzibile: 'Orele trec peste ce pot lucra oamenii din firmă. Verifică răspunsurile de la ore.',
      doar_alta: 'Ai ales doar „altă activitate”, iar pe ea nu o putem estima.'
    },
    avertismente: {
      suprapunere_posibila: 'Două dintre activități se pot suprapune. Dacă ai numărat aceeași oră de două ori, totalul real e mai mic.',
      ore_neplauzibile: 'Orele par prea multe pentru câți sunteți. Verifică-le înainte să te bazezi pe cifre.',
      ore_lipsa: 'Unele activități nu au ore, așa că nu intră în total.',
      ore_invalide: 'Un număr de ore nu a putut fi folosit.',
      link_vechi: 'Link mai vechi: unele răspunsuri lipsesc.'
    },
    timp: {
      titlu: 'Unde se duc orele',
      tu: 'Din acestea, {tu} sunt la tine și {echipa} la echipă.',
      tu_tot: 'Tot acest timp e al tău. Nu are cine să-l preia azi.',
      tu_zero: 'Din ce ai ales, orele sunt la echipă, nu la tine.',
      echipa_zero: 'Din ce ai ales, orele confirmate sunt la tine.',
      neconfirmat: 'Pentru {nec} nu știm cum se împart între tine și echipă, așa că nu le punem nici la tine, nici la echipă.',
      nepierdut: 'Nu tot timpul ăsta e pierdut. O parte e chiar munca firmei și rămâne de făcut.',
      declarat: 'Ai spus: {ore} pe săptămână', declarat_sub2: 'Ai spus: sub 2 ore pe săptămână', declarat_peste: 'Ai spus: peste 20 de ore pe săptămână', declarat_interval: 'Ai spus: {i} ore pe săptămână',
      legenda: { antreprenor: 'La tine', echipa: 'La echipă', necunoscut: 'Împărțire necunoscută' },
      cine: { eu: 'tu', echipa: 'echipa', amandoi: 'tu și echipa' },
      cine_lipsa: 'neconfirmat',
      cine_impartit: 'tu și echipa, împărțire necunoscută',
      ore_lipsa: 'fără ore',
      valoare_titlu: 'Ce înseamnă „valoarea timpului”',
      valoare: 'Am înmulțit orele cu un tarif pe oră: {eu} pentru ora ta și {om} pentru ora unui om din echipă. Arată cât cântăresc orele. Nu este o economie și nu este profit.',
      valoare_solo: 'Am înmulțit orele cu {eu} pe oră. Arată cât cântărește timpul tău. Nu este o economie și nu este profit.',
      impartire: 'La tine: {tu}. La echipă: {echipa}.',
      necunoscut_lei: 'Orele cu împărțire necunoscută: între {lo} și {hi}, după cine le face.',
      tarife_buton: 'Schimbă tarifele',
      tarife_explicatie: 'Tarifele de pornire sunt estimări de lucru. Pune cât valorează o oră la tine în firmă și cifrele se refac.',
      tarif_eu: 'Ora ta (lei)', tarif_om: 'Ora unui om din echipă (lei)', tarife_aplica: 'Refă cifrele',
      tarif_eroare: 'Scrie un număr mai mare ca zero.'
    },
    fir: { titlu: 'De la ce te ține pe loc la ce ai vrea', opreste: 'Ce se oprește fără tine', elibereaza: 'Ce te-ar putea elibera primul', dorit: 'Ce ți-ai dorit' },
    blocaje: {
      titlu: 'Unde se blochează',
      opriri: 'Când nu ești disponibil:',
      greseli: 'S-a întâmplat deja:',
      etaj: 'la {nume}',
      nimic: 'N-ai bifat niciun blocaj. Poate merge bine, poate nu s-a văzut încă. Nu avem de unde să știm.',
      nota: 'Un blocaj arată unde doare. Nu îi punem ore pe care nu le-ai declarat.'
    },
    dependenta: {
      titlu: 'Cât depinde firma de tine',
      mare: 'Mult. Dacă lipsești o zi, o parte din lucruri stă pe loc.',
      mare_solo: 'Mult. Lucrezi singur, iar când te oprești, se oprește și firma.',
      medie: 'Parțial. Unele lucruri merg fără tine, altele așteaptă.',
      mica: 'Puțin. Din răspunsuri, firma merge și când nu ești acolo. Ce merită schimbat ține mai mult de timpul echipei.',
      necunoscuta: 'Nu știm încă. N-ai spus ce se oprește când lipsești.',
      nota: 'E o deducție din răspunsurile tale, nu o măsurătoare.'
    },
    cladire: {
      titlu: 'Firma ta, etaj cu etaj',
      intro: 'Fiecare etaj e o parte din firmă. Aprinse sunt cele despre care ne-ai spus ceva. Apasă pe un etaj pentru detalii.',
      azi: 'Azi', sisteme: 'Cu sisteme', grup: 'Vederea clădirii'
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
    prima: {
      departament: 'Departamentul recomandat: {nume}.',
      titlu_automatizare: 'De unde ai începe: {nume}',
      titlu_pregatire: 'Întâi pui lucrurile în ordine',
      titlu_delegare: 'Întâi predai o parte unui om',
      titlu_masurare: 'Întâi măsori o săptămână',
      titlu_mic: 'Nu începe cu automatizarea',
      masurare_pas: 'Notează o săptămână cât durează fiecare activitate și cine o face. După aceea se poate alege corect.',
      spus: '{declarat}, iar asta se repetă.',
      de_ce_una: 'E singura activitate aleasă pentru care avem ore.',
      de_ce_prima: 'Am pus-o înaintea celorlalte după trei lucruri: cât timp îți ia, cât se poate prelua și cât de ușor verifici ce iese.',
      risc_mic: 'Dacă iese o greșeală, o vezi și o îndrepți fără pagube mari. De aceea e un loc bun de început.',
      risc_mare: 'Aici o greșeală costă. Din cauza asta nimic nu pleacă fără verificarea unui om.',
      o_faci: 'O faci tu, deci timpul recuperat e al tău.', o_parte: 'O parte o faci tu, deci recuperezi și din timpul tău.',
      de_ce: 'De ce', preia: 'Ce poate prelua sistemul', control: 'Ce verifică omul', ramane: 'Ce rămâne la om', pasi: 'Primul pas'
    },
    dorinta: {
      titlu: 'Ce ai spus că vrei',
      familie: { text: 'Mai mult timp acasă.', cu: 'Începem cu munca ce te urmărește și seara: {proces}.', fara: 'Primul pas e să vedem care muncă te urmărește și seara.', cta: 'Vreau planul pentru seri mai libere' },
      dezvoltare: { text: 'Să dezvolți firma.', cu: '{proces} îți ocupă ore pe care le poți muta acolo, după ce fluxul e testat.', fara: 'Întâi aflăm ce îți ocupă orele pe care le-ai muta acolo.', cta: 'Vreau să văd de unde începe creșterea' },
      clienti: { text: 'Mai mulți clienți.', cu: 'Verifică întâi cât durează azi: {proces}.', fara: 'Verifică întâi cât durează azi un răspuns sau o ofertă.', cta: 'Vreau planul pentru oferte și reveniri' },
      presiune: { text: 'Mai puțină presiune, la tine și în echipă.', cu: 'Primul candidat: {proces}, cu verificarea ta.', fara: 'Întâi vedem ce apasă cel mai tare, pe cifre.', cta: 'Vreau planul care ia din presiune' },
      vacanta: { text: 'Să poți pleca.', cu: 'Primul lucru pe care îl poți pregăti: {proces}.', fara: 'Întâi vedem ce se oprește azi fără tine.', cta: 'Vreau planul pentru o firmă care merge și când lipsesc' },
      venit_nou: { text: 'O sursă nouă de venit.', cu: 'Întâi eliberezi timp din ce ai deja, pornind de la {proces}. Venitul nou nu îl putem promite.', fara: 'Întâi eliberezi timp din ce ai deja. Venitul nou nu îl putem promite.', cta: 'Vreau să văd cât timp pot elibera pentru ideea mea' }
    },
    final: {
      titlu: 'Pasul următor',
      plan: 'Planul adună într-un loc ce ai văzut aici: ce poți automatiza, în ce ordine și cum să începi.',
      plan_mic: 'Planul adună într-un loc ce ai văzut aici și ce merită măsurat înainte să construiești ceva.',
      discutie_titlu: 'Verificăm împreună cifrele tale',
      discutie_prima: 'La tine, primul loc de început: {nume}.',
      discutie_ore: 'Estimarea spune că ai putea recupera în jur de {ore} pe lună, iar asta trebuie verificat pe cum lucrezi de fapt.',
      discutie_blocaj: 'Ai bifat și „{blocaj}”, deci pornim și de acolo.',
      discutie_delegare: 'La tine, multe lucruri așteaptă după tine. Stabilim ce poți preda și cui, înainte de orice automatizare.',
      discutie_masurare: 'Încă nu avem destule date pentru o recomandare. Stabilim ce merită notat o săptămână și cum.',
      discutie_pregatire: 'Înainte de automatizare trebuie puse în ordine informația și pașii. Vedem de unde se începe.',
      discutie_mic: 'Din răspunsuri, câștigul din automatizare e mic. Verificăm dacă există alt loc care merită schimbat.',
      discutie: 'Discuția e individuală, cu Marian sau Raluca. Dacă programul nu ți se potrivește, îți spunem.',
      discutie_buton: 'Vreau o discuție individuală'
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
      pas: { sector: 'Domeniul', marime: 'Mărimea firmei', poveste: 'Clientul prin firmă', activitati: 'Activitățile', ore: 'Orele', act: 'Cine și cum', greseli: 'Greșelile', opriri: 'Ce se oprește', vreau: 'Pentru afacere', dorinta: 'Ce vrei' },
      reia: 'Ia diagnosticul de la început'
    },
    precizie: {
      titlu: 'Fă estimarea mai precisă (opțional)',
      intro: 'Spune-ne cât de ordonată e informația la tine. Când ai completat tot, cifrele se refac.',
      alege: 'Alege un răspuns'
    }
  };
  root.DG = root.DG || {};
  root.DG.texte_rezultat = T;
  if (typeof module !== 'undefined' && module.exports) { module.exports = T; }
})(typeof window !== 'undefined' ? window : globalThis);
