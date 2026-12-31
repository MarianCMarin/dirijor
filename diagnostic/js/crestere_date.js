/* crestere_date.js - Etapa 3: ce poate dezvolta patronul cu timpul recuperat, pe fiecare sector.
   Doar date, fara ore si sume. Rand: [id, titlu, faci, ai, pentru, usi, greutate, solo].
   pentru = valori vreau/dorinta; usi = id-uri din client.js; greutate 1-3 (cat cantareste in impartirea timpului).
   Script clasic: window.DG.crestere_date si module.exports. */
(function (root) {
  'use strict';

  var R = {
    horeca: [
      ['mese_pline', 'Umpli zilele slabe', 'Alegi seara cea mai goală, gândești o ofertă pentru ea și o anunți în cartier.', 'Scrie postările și mesajul pentru serile goale și propune un calendar de două săptămâni.', 'promovare venit_nou lansare', 'gasire', 3, true],
      ['evenimente', 'Închizi mesele de grup', 'Suni pe cei care au cerut preț pentru botez sau masă de firmă și stabiliți o degustare.', 'Ține lista cererilor fără răspuns și pregătește revenirea cu meniul și data cerută.', 'clienti venit_nou', 'raspuns oferta', 3, true],
      ['oaspeti', 'Readuci oaspeții de altădată', 'Alegi ce le oferi celor care n-au mai venit: masa de aniversare, meniul de sezon.', 'Adună rezervările cu acord de contact și scrie invitația pentru fiecare grup de oaspeți.', 'clienti promovare', 'revenire', 2, true],
      ['sala', 'Stai printre mese', 'Ești în sală la ore de vârf, întrebi ce a plăcut și ceri pe loc o recenzie.', 'Strânge recenziile, arată ce se repetă și propune răspunsurile, pe care le aprobi tu.', 'calitate clienti', 'in_plus recenzie', 2, true],
      ['marfa', 'Negociezi mai bine marfa', 'Te vezi cu doi furnizori noi de carne, legume sau băuturi și guști înainte să schimbi.', 'Compară ofertele pe kilogram și termen de plată și arată ce ingredient a scumpit porția.', 'furnizori calitate', 'castig', 2, true],
      ['meniu', 'Testezi preparate noi', 'Intri în bucătărie, gătești două variante, calculezi porția și le pui ca preparatul zilei.', 'Adună meniurile și prețurile din zonă și face fișa de cost pentru preparatul nou.', 'lansare venit_nou dezvoltare calitate', 'castig', 2, true],
      ['parteneri', 'Legi parteneriate în zonă', 'Treci pe la firmele, pensiunile și organizatorii din jur cu o ofertă de prânz sau catering.', 'Face lista partenerilor posibili și scrie propunerea pentru fiecare.', 'extindere promovare venit_nou furnizori', 'gasire', 2, true],
      ['echipa', 'Crești ospătari și bucătari', 'Faci probe de meniu cu echipa și arăți cum se recomandă un desert sau un vin.', 'Scrie fișele de preparat, pașii de deschidere și închidere și întrebările pentru interviu.', 'oameni calitate', 'oameni in_plus', 2, false],
      ['finantare', 'Cauți bani pentru dotări', 'Mergi la bancă sau la consultant cu ce vrei să cumperi: cuptor, terasă, răcire.', 'Caută programe deschise pentru HoReCa și pune în ordine cerințele și actele cerute.', 'fonduri extindere', '', 1, true],
      ['extindere', 'Socotești pasul următor', 'Decizi dacă urmează terasă, catering, încă un bucătar sau al doilea local.', 'Face scenarii cu cifrele tale: chirie, salarii, investiție și câte mese îți trebuie.', 'extindere fonduri oameni dezvoltare', 'castig', 1, true]
    ],
    salon: [
      ['agenda', 'Umpli golurile din agendă', 'Alegi serviciul pentru orele libere și îl arăți cu lucrări făcute de tine.', 'Scrie postările despre orele libere și propune ce să fotografiezi în săptămâna asta.', 'promovare venit_nou lansare', 'gasire', 3, true],
      ['intrebari', 'Revii la cei nehotărâți', 'Suni sau scrii celor care au întrebat de preț pentru colorare sau pachet și n-au revenit.', 'Ține lista întrebărilor fără programare și pregătește mesajul de revenire cu ore libere.', 'clienti venit_nou', 'raspuns oferta', 3, true],
      ['revin', 'Chemi clienții la retuș', 'Hotărăști după cât timp chemi fiecare serviciu și ce primesc clienții fideli.', 'Arată cine a trecut de termenul de retuș și scrie reamintirea, pentru cele cu acord.', 'clienti promovare', 'revenire', 3, true],
      ['experienta', 'Rafinezi vizita în salon', 'Verifici primirea, consultația dinainte și sfatul de îngrijire de acasă.', 'Scrie fișa de consultație și sfaturile pe serviciu și adună părerile după vizită.', 'calitate clienti', 'in_plus recenzie', 2, true],
      ['produse', 'Alegi produse mai bune', 'Testezi o gamă nouă de vopsea sau tratament și ceri preț de la alt distribuitor.', 'Compară costul pe aplicare între distribuitori și semnalează ce se consumă prea repede.', 'furnizori calitate', 'castig', 2, true],
      ['serviciu_nou', 'Lansezi un tratament nou', 'Înveți tehnica, o probezi pe câțiva clienți și stabilești prețul și durata.', 'Arată ce servicii oferă saloanele din zonă, la ce preț, și scrie anunțul de lansare.', 'lansare venit_nou dezvoltare', 'castig in_plus', 2, true],
      ['colaborari', 'Colaborezi cu vecinii de stradă', 'Propui pachete cu un fotograf, un magazin de rochii sau o sală de sport.', 'Face lista colaboratorilor posibili și scrie propunerea și mesajul pentru clienții comuni.', 'extindere promovare venit_nou furnizori', 'gasire', 2, true],
      ['ucenici', 'Formezi echipa din salon', 'Lucrezi cot la cot cu omul nou și arăți cum explici îngrijirea de acasă.', 'Scrie pașii pe fiecare serviciu, lista de igienizare și întrebările pentru interviu.', 'oameni calitate', 'oameni', 2, false],
      ['aparatura', 'Finanțezi aparatură nouă', 'Alegi aparatul sau amenajarea și discuți cu banca, leasingul sau un consultant.', 'Caută programe deschise pentru saloane și adună condițiile și actele într-o listă.', 'fonduri extindere', '', 1, true],
      ['scaun_nou', 'Cântărești încă un scaun', 'Hotărăști dacă iei un om, închiriezi un scaun sau muți salonul într-un loc mai mare.', 'Socotește pe cifrele tale câte programări cere fiecare variantă ca să se acopere.', 'extindere fonduri oameni dezvoltare', 'castig', 1, true]
    ],
    constructii: [
      ['lucrari', 'Arăți lucrările terminate', 'Fotografiezi predările, ceri voie beneficiarului și alegi zona unde vrei lucrări.', 'Face din poze și note de șantier descrieri de lucrări și postări gata de aprobat.', 'promovare venit_nou lansare', 'gasire', 2, true],
      ['devize', 'Închizi devizele trimise', 'Suni clienții care au primit devizul, mergi la fața locului și lămurești obiecțiile.', 'Ține evidența devizelor fără răspuns și pregătește revenirea cu punctele de discutat.', 'clienti venit_nou', 'raspuns oferta', 3, true],
      ['beneficiari', 'Revii la beneficiarii vechi', 'Treci pe la casele predate, verifici cum se comportă și întrebi ce mai urmează.', 'Arată cine are lucrarea de peste un an și scrie mesajul de verificare și întreținere.', 'clienti promovare', 'revenire', 2, true],
      ['receptie', 'Controlezi calitatea pe șantier', 'Faci tura pe faze, prinzi defectele înainte de tencuială și ții clientul la curent.', 'Pregătește lista de verificare pe etape și raportul cu poze pentru beneficiar.', 'calitate clienti', 'in_plus recenzie', 3, true],
      ['depozite', 'Scoți prețuri la materiale', 'Ceri ofertă de la alte depozite pentru oțel, beton, adeziv și negociezi transportul.', 'Pune ofertele una lângă alta, pe cantitățile din deviz, cu livrare și termen de plată.', 'furnizori calitate', 'castig', 2, true],
      ['lucrare_noua', 'Intri pe un tip nou', 'Alegi ce adaugi (termosistem, acoperiș, renovări la cheie) și faci primul deviz-model.', 'Adună ce oferă firmele din zonă și pregătește structura devizului pentru lucrarea nouă.', 'lansare venit_nou dezvoltare', 'castig in_plus', 2, true],
      ['colaboratori', 'Aduni arhitecți și subantreprenori', 'Te vezi cu arhitecți, diriginți de șantier și echipe de instalații care pot da lucrări.', 'Face lista contactelor din zonă și scrie scrisoarea de prezentare a firmei.', 'extindere promovare venit_nou furnizori', 'gasire', 2, true],
      ['meseriasi', 'Formezi șefi de echipă', 'Lucrezi cu omul bun până poate conduce o lucrare fără să-l suni din oră în oră.', 'Scrie instructajul pe lucrare, lista de scule și fișa zilnică pe care o completează șeful.', 'oameni calitate', 'oameni', 2, false],
      ['utilaje', 'Finanțezi utilaje noi', 'Alegi utilajul sau schela și discuți cu banca, leasingul sau un consultant.', 'Caută programe de finanțare și licitații potrivite și face lista actelor cerute.', 'fonduri extindere', '', 1, true],
      ['santiere', 'Planifici al doilea șantier', 'Hotărăști câți oameni și ce utilaje îți trebuie ca să duci două lucrări deodată.', 'Face calendarul lucrărilor și un scenariu de costuri și încasări pe cifrele tale.', 'extindere fonduri oameni dezvoltare', 'castig', 1, true]
    ],
    comert_online: [
      ['campanii', 'Pui campanii pe produse', 'Alegi produsele cu marjă bună, bugetul și oferta și urmărești ce se vinde.', 'Scrie variante de reclamă și texte de produs și strânge rezultatele campaniei într-un tabel.', 'promovare venit_nou lansare', 'gasire', 3, true],
      ['cosuri', 'Recuperezi coșurile abandonate', 'Stabilești ce oferi celor care au pus în coș sau au întrebat și n-au comandat.', 'Pregătește mesajele pentru coșuri părăsite și întrebări rămase, doar unde există acord.', 'clienti venit_nou', 'raspuns oferta', 3, true],
      ['recomanda', 'Aduci a doua comandă', 'Alegi ce recomanzi după prima cumpărătură și ce primește clientul care revine.', 'Grupează clienții după ce au cumpărat și scrie mesajele pentru reaprovizionare sau accesorii.', 'clienti promovare', 'revenire in_plus', 3, true],
      ['retururi', 'Repari ce aduce retururi', 'Comanzi ca un client, desfaci coletul și schimbi ambalajul sau descrierea care încurcă.', 'Grupează motivele de retur și recenziile pe produs și propune ce să corectezi întâi.', 'calitate clienti', 'recenzie in_plus', 2, true],
      ['sursa', 'Găsești surse mai bune', 'Ceri mostre de la alți furnizori și negociezi prețul, cantitatea minimă și termenul.', 'Compară ofertele cu transport și comisioane și arată produsele pe care marja e subțire.', 'furnizori calitate', 'castig', 2, true],
      ['gama', 'Testezi un produs nou', 'Alegi un produs, aduci un lot mic și vezi dacă se comandă înainte să umpli depozitul.', 'Adună prețurile și recenziile din piață și scrie pagina de produs pentru test.', 'lansare venit_nou dezvoltare', 'castig', 2, true],
      ['canale', 'Intri pe canale noi', 'Alegi un marketplace, un magazin partener sau un creator care să-ți prezinte produsele.', 'Face lista canalelor și a creatorilor potriviți și scrie propunerile și fișele de listare.', 'extindere promovare venit_nou furnizori', 'gasire', 2, true],
      ['depozit_oameni', 'Instruiești omul de la comenzi', 'Arăți cum se ambalează, cum se răspunde la reclamații și când se face excepție.', 'Scrie pașii de împachetare, răspunsurile tip și lista de verificare a coletului.', 'oameni calitate', 'oameni', 2, false],
      ['capital', 'Finanțezi stocul de sezon', 'Stabilești de cât stoc ai nevoie și discuți o linie de credit sau un program.', 'Caută finanțări pentru comerț online și face prognoza de stoc din vânzările tale.', 'fonduri extindere', '', 1, true],
      ['piata_noua', 'Cântărești o piață nouă', 'Decizi dacă vinzi în altă țară, iei spațiu mai mare sau angajezi la depozit.', 'Face un scenariu cu transport, comisioane, retururi și salarii pe cifrele magazinului.', 'extindere fonduri oameni dezvoltare', 'castig', 1, true]
    ],
    comert_fizic: [
      ['vitrina', 'Aduci lume în magazin', 'Schimbi vitrina, alegi oferta săptămânii și o anunți oamenilor din cartier.', 'Scrie afișul, postările locale și un calendar de oferte pe sezoane.', 'promovare venit_nou lansare', 'gasire', 3, true],
      ['comenzi', 'Suni pentru marfa cerută', 'Revii la cei care au întrebat de un produs lipsă sau au cerut preț la cantitate.', 'Ține caietul de cereri, anunță când intră marfa și pregătește mesajul de trimis.', 'clienti venit_nou', 'raspuns oferta', 3, true],
      ['fideli', 'Răsplătești clienții de casă', 'Alegi cum îi recunoști: card de fidelitate, rezervare de marfă, seară doar pentru ei.', 'Scrie mesajele pentru cei înscriși cu acord și arată cine n-a mai trecut de mult.', 'clienti promovare', 'revenire', 2, true],
      ['raion', 'Sfătuiești la raft', 'Stai printre rafturi, asculți ce se cere și rearanjezi ce se caută greu.', 'Face fișe scurte de recomandare și strânge ce spun clienții în recenzii.', 'calitate clienti', 'in_plus recenzie', 2, true],
      ['distribuitori', 'Schimbi termenii cu distribuitorii', 'Vizitezi un depozit nou, ceri discount, retur la nevândute și plată la termen.', 'Compară listele de preț și arată marfa care stă pe raft și cea care se termină prea des.', 'furnizori calitate', 'castig', 3, true],
      ['categorie', 'Aduci o categorie nouă', 'Alegi câteva produse noi, le pui lângă casă și vezi dacă se cumpără.', 'Arată ce vând magazinele din zonă și la ce preț și propune ce să probezi.', 'lansare venit_nou dezvoltare', 'castig in_plus', 2, true],
      ['firme_locale', 'Vinzi către firme din zonă', 'Treci pe la firme, școli și asociații cu o ofertă de aprovizionare sau pachete cadou.', 'Face lista firmelor din apropiere și scrie oferta pentru fiecare tip de client.', 'extindere promovare venit_nou furnizori', 'gasire', 2, true],
      ['vanzatori', 'Înveți vânzătorii să recomande', 'Arăți la tejghea cum se oferă produsul potrivit fără să insiști.', 'Scrie fișele de produs pentru vânzători, lista de închidere și întrebările de interviu.', 'oameni calitate', 'oameni in_plus', 2, false],
      ['modernizare', 'Finanțezi un magazin mai bun', 'Alegi ce înnoiești (frigidere, rafturi, casa de marcat) și discuți cu banca.', 'Caută programe pentru comerț și pune cerințele și actele într-o listă clară.', 'fonduri extindere', '', 1, true],
      ['punct_nou', 'Studiezi un al doilea punct', 'Te plimbi prin zonele posibile, numeri trecătorii și întrebi de chirii.', 'Face scenariul cu chirie, stoc, salarii și vânzarea de care ai nevoie ca să se țină.', 'extindere fonduri oameni dezvoltare', 'castig', 1, true]
    ],
    productie: [
      ['prezentare', 'Îți prezinți fabrica', 'Alegi produsele de împins, mergi la un târg sau trimiți mostre unor cumpărători.', 'Face catalogul, fișele de produs și mesajele către cumpărătorii pe care îi alegi.', 'promovare venit_nou lansare', 'gasire', 2, true],
      ['cotatii', 'Urmărești cotațiile trimise', 'Suni cumpărătorii care au primit preț, ajustezi cantitatea sau termenul și închizi.', 'Ține cotațiile fără răspuns și pregătește revenirea cu variante de cantitate și livrare.', 'clienti venit_nou', 'raspuns oferta', 3, true],
      ['recomanda_lot', 'Aduci recomenzi de la distribuitori', 'Vizitezi clienții mari, afli ce urmează în sezon și rezervi capacitate pentru ei.', 'Arată cine comandă mai rar ca de obicei și propune mesajul înainte de sezon.', 'clienti promovare', 'revenire', 3, true],
      ['rebuturi', 'Reduci rebuturile', 'Stai pe linie, găsești unde apare defectul și schimbi reglajul sau verificarea.', 'Adună fișele de neconformitate, grupează cauzele și pregătește raportul pe săptămână.', 'calitate clienti', 'in_plus recenzie', 3, true],
      ['materie_prima', 'Cauți altă materie primă', 'Ceri mostre și preț de la alți furnizori și faci o probă înainte de comandă mare.', 'Compară ofertele pe unitate, cu transport și termen, și arată ce s-a scumpit.', 'furnizori calitate', 'castig', 2, true],
      ['prototip', 'Scoți un prototip', 'Gândești produsul nou cu oamenii din atelier și faci o serie mică de probă.', 'Adună ce vând concurenții și calculează costul pe bucată din rețeta ta.', 'lansare venit_nou dezvoltare', 'castig', 2, true],
      ['retele', 'Intri în rețele de vânzare', 'Negociezi cu distribuitori, lanțuri de magazine sau firme care vor marcă proprie.', 'Face lista rețelelor posibile și pregătește dosarul de listare și oferta.', 'extindere promovare venit_nou furnizori', 'gasire', 2, true],
      ['operatori', 'Pregătești operatori noi', 'Arăți la utilaj cum se reglează și cum se oprește când ceva nu iese.', 'Scrie instrucțiunile de post, lista de predare între schimburi și testul de final.', 'oameni calitate', 'oameni', 2, false],
      ['linie', 'Finanțezi un utilaj', 'Alegi utilajul care scoate gâtuirea și discuți cu banca sau consultantul.', 'Caută programe pentru producție și face dosarul de date cerut de fiecare.', 'fonduri extindere', '', 2, true],
      ['capacitate', 'Planifici creșterea capacității', 'Decizi între al doilea schimb, spațiu nou sau un om în plus la linie.', 'Face scenarii de costuri și volume pentru fiecare variantă, pe cifrele tale.', 'extindere fonduri oameni dezvoltare', 'castig', 1, true]
    ],
    sanatate: [
      ['informare', 'Explici ce faci în cabinet', 'Alegi temele pe care le întreabă pacienții și le explici pe înțelesul lor.', 'Scrie ciorne de materiale informative, fără promisiuni medicale; le verifici medical tu.', 'promovare venit_nou lansare', 'gasire', 2, true],
      ['planuri', 'Lămurești planurile de tratament', 'Suni, cu acordul lor, pacienții care au primit planul și le răspunzi la întrebări.', 'Arată planurile fără răspuns și pregătește un mesaj discret, pe care îl aprobi.', 'clienti venit_nou', 'raspuns oferta', 3, true],
      ['controale', 'Chemi pacienții la control', 'Stabilești intervalele de control pe fiecare serviciu și cine trebuie sunat personal.', 'Pregătește reamintirile pentru pacienții care și-au dat acordul și lista celor de sunat.', 'clienti promovare', 'revenire', 3, true],
      ['primire', 'Îmbunătățești drumul pacientului', 'Parcurgi vizita ca un pacient: programarea, așteptarea, explicațiile de la plecare.', 'Scrie foile cu pașii de după consultație și grupează părerile primite de la pacienți.', 'calitate clienti', 'in_plus recenzie', 3, true],
      ['consumabile', 'Verifici furnizorii de consumabile', 'Ceri oferte pentru consumabile, laborator și service și compari calitatea.', 'Compară prețurile și termenele și semnalează stocurile și expirările apropiate.', 'furnizori calitate', 'castig', 2, true],
      ['serviciu_medical', 'Pregătești un serviciu nou', 'Faci cursul, verifici avizele necesare și stabilești durata și prețul serviciului.', 'Adună ce oferă cabinetele din zonă și face lista pașilor și actelor de lămurit.', 'lansare venit_nou dezvoltare', 'castig', 2, true],
      ['trimiteri', 'Colaborezi cu alți medici', 'Te vezi cu medici, laboratoare sau firme pentru trimiteri și controale de grup.', 'Face lista colaboratorilor posibili și scrie scrisoarea de prezentare a cabinetului.', 'extindere promovare venit_nou furnizori', 'gasire', 2, true],
      ['asistente', 'Instruiești recepția și asistentele', 'Repetați cum se răspunde la un pacient speriat și ce nu se spune la telefon.', 'Scrie protocoalele de recepție, lista de confidențialitate și întrebările de interviu.', 'oameni calitate', 'oameni', 2, false],
      ['echipament', 'Finanțezi aparatură medicală', 'Alegi aparatul și discuți finanțarea cu banca, leasingul sau un consultant.', 'Caută programe deschise pentru cabinete și adună condițiile și actele cerute.', 'fonduri extindere', '', 1, true],
      ['specialitate', 'Cumpănești o extindere', 'Decizi dacă aduci un coleg, o specialitate nouă sau încă un cabinet.', 'Face un scenariu de costuri și programări necesare, pe cifrele cabinetului.', 'extindere fonduri oameni dezvoltare', 'castig', 1, true]
    ],
    cabinete: [
      ['expertiza', 'Îți arăți expertiza', 'Alegi problema pe care o rezolvi des și o explici într-un articol sau la un eveniment.', 'Scrie ciorna de articol sau newsletter din notițele tale, fără date de la clienți.', 'promovare venit_nou lansare', 'gasire', 2, true],
      ['colaborare', 'Revii la ofertele de colaborare', 'Suni firmele care au primit oferta de onorariu și lămurești ce le-a ținut în loc.', 'Ține ofertele fără răspuns și pregătește revenirea cu serviciile discutate.', 'clienti venit_nou', 'raspuns oferta', 3, true],
      ['consiliere', 'Stai de vorbă cu clienții', 'Programezi întâlniri despre ce urmează la ei, dincolo de actele lunii.', 'Arată ce termene și schimbări îi ating și pregătește notițele pentru întâlnire.', 'clienti promovare', 'revenire in_plus', 3, true],
      ['dosare', 'Ridici calitatea dosarelor', 'Revezi lucrările grele și stabilești ce se verifică înainte să plece din cabinet.', 'Face liste de control pe tip de dosar și semnalează documentele lipsă.', 'calitate clienti', 'recenzie in_plus', 2, true],
      ['programe', 'Alegi unelte și furnizori', 'Probezi alt program, altă arhivare sau alt colaborator extern și compari costul.', 'Face tabelul cu abonamente și contracte, ce folosești din fiecare și când expiră.', 'furnizori calitate', 'castig', 2, true],
      ['pachet', 'Construiești un serviciu nou', 'Alegi ce cer clienții în plus și îl transformi în pachet cu preț clar.', 'Adună ce oferă alte cabinete și scrie descrierea pachetului și a pașilor de lucru.', 'lansare venit_nou dezvoltare', 'castig', 2, true],
      ['recomandari', 'Crești rețeaua de recomandări', 'Te întâlnești cu notari, avocați, consultanți sau bănci care îți pot trimite clienți.', 'Face lista contactelor, scrie mesajele și îți amintește cu cine n-ai mai vorbit.', 'extindere promovare venit_nou furnizori', 'gasire', 2, true],
      ['juniori', 'Crești colegii mai tineri', 'Lucrezi cu ei pe un dosar real și arăți cum gândești cazurile grele.', 'Scrie ghidul pe tip de lucrare, lista de predare și întrebările pentru interviu.', 'oameni calitate', 'oameni', 2, false],
      ['digitalizare', 'Finanțezi dotarea cabinetului', 'Stabilești ce cumperi și întrebi consultantul sau banca ce ți se potrivește.', 'Caută programe pentru servicii profesionale și verifică dacă formele tale sunt eligibile.', 'fonduri extindere', '', 1, true],
      ['portofoliu', 'Gândești portofoliul viitor', 'Decizi ce clienți mai vrei, pe care îi refuzi și când aduci încă un om.', 'Arată cât timp și onorariu aduce fiecare tip de client și face scenariile de creștere.', 'extindere fonduri oameni dezvoltare', 'castig', 2, true]
    ],
    educatie: [
      ['inscrieri', 'Aduci cursanți noi', 'Ții o lecție deschisă, alegi grupa care are locuri și o faci cunoscută.', 'Scrie anunțurile, pagina cursului și calendarul de postări până la începere.', 'promovare venit_nou lansare', 'gasire', 3, true],
      ['interesati', 'Revii la cei interesați', 'Suni părinții sau cursanții care au cerut detalii și nu s-au înscris.', 'Ține lista cererilor fără înscriere și pregătește revenirea cu orarul și lecția de probă.', 'clienti venit_nou', 'raspuns oferta', 3, true],
      ['continuare', 'Păstrezi cursanții mai departe', 'Discuți cu ei ce urmează după modul și propui nivelul următor.', 'Arată cine termină curând și scrie mesajul de continuare, pentru cei cu acord.', 'clienti promovare', 'revenire', 3, true],
      ['lectii', 'Îmbunătățești lecțiile', 'Stai la ore, refaci exercițiile care nu prind și vorbești cu cursanții.', 'Strânge răspunsurile din chestionare și propune exerciții și fișe, pe care le corectezi.', 'calitate clienti', 'in_plus recenzie', 3, true],
      ['platforme', 'Compari săli și platforme', 'Cauți altă sală, altă platformă sau alt furnizor de materiale și negociezi.', 'Compară abonamentele, chiriile și costul materialelor pe cursant.', 'furnizori calitate', 'castig', 1, true],
      ['curs_nou', 'Deschizi un curs nou', 'Alegi tema cerută, ții o grupă pilot și stabilești prețul după ea.', 'Adună ce cursuri există în zonă și online și face schița de module pentru tine.', 'lansare venit_nou dezvoltare', 'castig', 2, true],
      ['scoli', 'Colaborezi cu școli și firme', 'Propui ateliere unor școli, grădinițe sau firme care își instruiesc oamenii.', 'Face lista instituțiilor și scrie propunerea de atelier pentru fiecare.', 'extindere promovare venit_nou furnizori', 'gasire', 2, true],
      ['profesori', 'Sprijini profesorii', 'Asiști la ore, dai observații și pregătiți împreună cursantul care rămâne în urmă.', 'Scrie planul de lecție model, ghidul profesorului nou și întrebările de interviu.', 'oameni calitate', 'oameni', 2, false],
      ['granturi', 'Cauți granturi educaționale', 'Alegi proiectul pe care vrei bani și discuți cu un partener sau consultant.', 'Caută apeluri deschise pentru educație și pune cerințele și termenele într-o listă.', 'fonduri extindere', '', 2, true],
      ['filiala', 'Plănuiești o grupă în plus', 'Decizi dacă iei un profesor, o sală nouă sau muți o parte din cursuri online.', 'Calculează din cifrele tale câți cursanți cere fiecare variantă ca să se acopere.', 'extindere fonduri oameni dezvoltare', 'castig', 1, true]
    ],
    imobiliare: [
      ['proprietari', 'Aduci proprietari noi', 'Bați cartierul, vorbești cu proprietari și explici cum lucrezi la o vânzare.', 'Scrie materialul pentru proprietari și postările despre zona în care vrei mandate.', 'promovare venit_nou lansare', 'gasire', 3, true],
      ['vizionari', 'Revii după vizionări', 'Suni cumpărătorii după vizionare și proprietarii care au primit evaluarea.', 'Notează cine n-a răspuns și pregătește revenirea cu proprietăți apropiate de cerință.', 'clienti venit_nou', 'raspuns oferta', 3, true],
      ['fosti_clienti', 'Ții legătura după tranzacție', 'Suni foștii clienți, afli ce mai caută și ceri o recomandare.', 'Arată aniversările de tranzacție și scrie mesajul pentru cei cu acord de contact.', 'clienti promovare', 'revenire recenzie', 2, true],
      ['anunturi', 'Prezinți mai bine proprietățile', 'Refaci fotografiile, pregătești casa pentru vizionare și lămurești actele din timp.', 'Scrie descrierile din datele verificate de tine și face lista actelor lipsă.', 'calitate clienti', 'in_plus', 3, true],
      ['servicii_terte', 'Alegi fotografi și portaluri', 'Probezi alt fotograf sau portal și renunți la ce nu aduce telefoane.', 'Ține evidența cererilor pe fiecare portal și compară cu cât plătești.', 'furnizori calitate', 'castig', 2, true],
      ['segment', 'Intri pe un segment nou', 'Alegi închirieri, terenuri sau spații comerciale și înveți piața de acolo.', 'Adună anunțurile și prețurile cerute din zonă și face un tablou al concurenței.', 'lansare venit_nou dezvoltare', 'castig', 2, true],
      ['dezvoltatori', 'Lucrezi cu dezvoltatori și brokeri', 'Te întâlnești cu dezvoltatori, brokeri de credite și notari pentru recomandări.', 'Face lista contactelor și scrie propunerea de colaborare pentru fiecare.', 'extindere promovare venit_nou furnizori', 'gasire', 2, true],
      ['agenti', 'Antrenezi agenții', 'Mergi cu agentul nou la vizionare și repetați discuția despre preț și comision.', 'Scrie pașii de la preluare la semnare, răspunsurile la obiecții și grila de interviu.', 'oameni calitate', 'oameni', 2, false],
      ['buget', 'Finanțezi creșterea agenției', 'Stabilești ce cumperi sau închiriezi și discuți cu banca ori un consultant.', 'Caută linii de finanțare pentru firme de servicii și adună actele cerute.', 'fonduri extindere', '', 1, true],
      ['zona_noua', 'Studiezi o zonă nouă', 'Decizi dacă acoperi alt cartier sau oraș și dacă iei încă un agent.', 'Face scenariul cu cheltuieli și tranzacții necesare, pe cifrele agenției tale.', 'extindere fonduri oameni dezvoltare', 'castig', 2, true]
    ],
    agentii: [
      ['studii', 'Publici propriile rezultate', 'Alegi un proiect reușit, ceri acordul clientului și îl povestești public.', 'Scrie ciorna studiului de caz și postările din materialele proiectului.', 'promovare venit_nou lansare', 'gasire', 2, true],
      ['propuneri', 'Recuperezi propunerile tăcute', 'Suni clienții cu propunere trimisă și ajustezi pachetul sau bugetul.', 'Ține propunerile fără răspuns și pregătește revenirea cu o idee nouă pentru fiecare.', 'clienti venit_nou', 'raspuns oferta', 3, true],
      ['conturi', 'Crești conturile existente', 'Faci o întâlnire de strategie cu clientul și propui ce merită adăugat.', 'Adună rezultatele pe cont și semnalează contractele care expiră și ideile de propus.', 'clienti promovare', 'revenire in_plus', 3, true],
      ['creatie', 'Ridici nivelul creației', 'Revezi munca înainte să ajungă la client și dai feedback pe idei.', 'Pregătește briefurile, lista de verificare înainte de livrare și variantele de pornire.', 'calitate clienti', 'recenzie', 3, true],
      ['abonamente', 'Tai din abonamente', 'Alegi uneltele și colaboratorii pe care îi păstrezi și renegociezi restul.', 'Face inventarul abonamentelor și al freelancerilor, cu cost și folosire pe proiect.', 'furnizori calitate', 'castig', 2, true],
      ['pachet_nou', 'Pui pe piață un pachet', 'Alegi un serviciu nou, îl probezi la un client apropiat și îi dai preț.', 'Cercetează ce vând alte agenții și scrie pagina și structura pachetului.', 'lansare venit_nou dezvoltare', 'castig', 2, true],
      ['aliante', 'Faci echipă cu alte firme', 'Cauți studiouri, programatori sau consultanți cu care intri pe proiecte mai mari.', 'Face lista partenerilor posibili și scrie mesajul și oferta comună.', 'extindere promovare venit_nou furnizori', 'gasire', 2, true],
      ['specialisti', 'Formezi specialiștii', 'Lucrezi cu omul nou pe o campanie și îi dai treptat clientul.', 'Scrie procesul pe tip de livrabil, ghidul de ton pe client și grila de interviu.', 'oameni calitate', 'oameni', 2, false],
      ['finantare_agentie', 'Finanțezi un proiect propriu', 'Alegi produsul sau dotarea și discuți cu banca, un partener sau consultantul.', 'Caută apeluri de digitalizare și credite potrivite și adună condițiile.', 'fonduri extindere', '', 1, true],
      ['nisa', 'Alegi nișa de crescut', 'Decizi pe ce industrie mergi, ce clienți refuzi și când angajezi.', 'Arată marja și timpul pe tip de client și face scenariile pentru echipă mai mare.', 'extindere fonduri oameni dezvoltare', 'castig', 2, true]
    ],
    servicii: [
      ['vizibilitate', 'Te faci găsit în zonă', 'Alegi serviciul pe care vrei comenzi și arăți exemple din munca ta.', 'Scrie textele pentru profilul de firmă, postările și anunțul local.', 'promovare venit_nou lansare', 'gasire', 3, true],
      ['preturi_date', 'Închizi prețurile date', 'Suni oamenii care au cerut preț și n-au programat și afli ce i-a oprit.', 'Ține cererile fără răspuns și pregătește revenirea cu intervalele libere.', 'clienti venit_nou', 'raspuns oferta', 3, true],
      ['intretinere', 'Vinzi vizite periodice', 'Propui clienților mulțumiți o revizie sau un abonament, la intervale clare.', 'Arată cui îi vine rândul și scrie reamintirea, pentru clienții cu acord.', 'clienti promovare', 'revenire in_plus', 3, true],
      ['interventie', 'Verifici lucrul la client', 'Mergi la câteva intervenții, vezi ce se uită și întrebi clientul cum a fost.', 'Face lista de final pentru fiecare tip de lucrare și grupează recenziile.', 'calitate clienti', 'recenzie in_plus', 2, true],
      ['piese', 'Cauți piese și consumabile', 'Ceri preț la alți furnizori pentru piese, consumabile și închirieri de scule.', 'Compară ofertele și arată la ce lucrări materialele îți mănâncă încasarea.', 'furnizori calitate', 'castig', 2, true],
      ['oferta_noua', 'Adaugi un serviciu cerut', 'Alegi ce te întreabă clienții des, faci câteva lucrări de probă și pui preț.', 'Adună ce oferă alte firme din zonă și scrie descrierea și tariful de discutat.', 'lansare venit_nou dezvoltare', 'castig', 2, true],
      ['administratori', 'Cauți contracte cu administratori', 'Vizitezi asociații, administratori și firme care au nevoie de tine constant.', 'Face lista lor și scrie oferta de contract pentru fiecare tip de client.', 'extindere promovare venit_nou furnizori', 'gasire', 2, true],
      ['tehnicieni', 'Pregătești oamenii de teren', 'Ieși cu omul nou pe lucrare și arăți cum vorbește cu clientul.', 'Scrie fișa de intervenție, pașii de siguranță și întrebările pentru interviu.', 'oameni calitate', 'oameni', 2, false],
      ['dotare', 'Finanțezi mașina sau sculele', 'Alegi ce îți trebuie și discuți leasing, credit sau un program.', 'Caută finanțări pentru firme de servicii și face lista actelor cerute.', 'fonduri extindere', '', 1, true],
      ['echipa_noua', 'Socotești încă o echipă', 'Decizi dacă angajezi, iei a doua mașină sau lărgești zona de lucru.', 'Calculează din cifrele tale câte lucrări cere a doua echipă ca să se plătească.', 'extindere fonduri oameni dezvoltare', 'castig', 1, true]
    ],
    creativ: [
      ['portofoliu', 'Îți refaci portofoliul', 'Alegi lucrările cu care vrei să fii chemat și filmezi sau editezi reclipuri proprii.', 'Scrie textele de prezentare, ideile de reclipuri și calendarul de postare.', 'promovare venit_nou lansare', 'gasire', 3, true],
      ['pret_cerut', 'Reiei discuțiile de preț', 'Suni sau scrii celor care au întrebat cât costă un proiect și apoi au tăcut.', 'Ține lista ofertelor fără răspuns și pregătește revenirea cu un exemplu din portofoliu.', 'clienti venit_nou', 'raspuns oferta', 3, true],
      ['lunar', 'Propui colaborare lunară', 'Alegi clienții cu care ai lucrat bine și le propui un număr fix de materiale pe lună.', 'Arată cine n-a mai comandat și scrie propunerea de abonament, pe care o ajustezi.', 'clienti promovare venit_nou', 'revenire in_plus', 3, true],
      ['versiuni', 'Scurtezi șirul de versiuni', 'Stabilești cu clientul stilul și numărul de revizii înainte să te apuci de lucru.', 'Face briefingul, lista de verificare la export și adună observațiile într-un loc.', 'calitate clienti', 'in_plus recenzie', 2, true],
      ['unelte', 'Cerni uneltele și licențele', 'Păstrezi programele, muzica și stocul pe care le folosești și cauți altele mai bune.', 'Face tabelul cu abonamente, licențe și date de expirare și compară variantele.', 'furnizori calitate', 'castig', 1, true],
      ['pachet_creativ', 'Adaugi un serviciu creativ', 'Probezi scenariu, reels sau thumbnail la un client apropiat și îi pui preț.', 'Adună ce oferă alți creatori și scrie descrierea pachetului și câteva ciorne.', 'lansare venit_nou dezvoltare', 'castig', 2, true],
      ['agentii_partenere', 'Lucrezi cu agenții', 'Trimiți showreel-ul unor agenții și studiouri care au nevoie de ajutor pe proiecte.', 'Face lista agențiilor potrivite și scrie un mesaj diferit pentru fiecare.', 'extindere promovare venit_nou furnizori', 'gasire', 2, true],
      ['ajutor', 'Aduci un al doilea editor', 'Dai cuiva un proiect de probă, îi arăți stilul tău și verifici rezultatul.', 'Scrie ghidul de stil, structura de dosare și proba pentru colaboratorul nou.', 'oameni calitate extindere', 'oameni', 2, true],
      ['echipament_creativ', 'Finanțezi camera sau stația', 'Alegi echipamentul care te ține pe loc și discuți cu banca sau un consultant.', 'Caută programe pentru activități creative și adună condițiile și actele cerute.', 'fonduri extindere', '', 1, true],
      ['nisa_pret', 'Alegi nișa și prețul', 'Decizi pentru ce fel de clienți lucrezi, ce refuzi și cât ceri de acum.', 'Arată din proiectele tale cât timp și bani aduce fiecare tip și face scenarii.', 'extindere dezvoltare oameni fonduri', 'castig', 2, true]
    ],
    altele: [
      ['mesaj', 'Spui clar ce oferi', 'Alegi clientul pe care îl vrei și locul unde îl găsești și testezi un mesaj.', 'Propune variante de mesaj, de pagină și un plan de postări pe două săptămâni.', 'promovare venit_nou lansare', 'gasire', 3, true],
      ['cereri_deschise', 'Reiei cererile rămase', 'Iei legătura cu cei care au cerut preț sau detalii și au tăcut.', 'Strânge cererile deschise într-o listă și scrie revenirea pentru fiecare.', 'clienti venit_nou', 'raspuns oferta', 3, true],
      ['clienti_vechi', 'Readuci clienții vechi', 'Alegi motivul bun de revenire: o noutate, o verificare, o ofertă pentru ei.', 'Arată cine n-a mai cumpărat și scrie mesajele pentru cei care au dat acordul.', 'clienti promovare', 'revenire', 2, true],
      ['experienta_client', 'Asculți ce spun clienții', 'Suni câțiva clienți, întrebi ce a mers greu și repari lucrul cel mai des pomenit.', 'Face întrebările, grupează răspunsurile și propune răspunsurile la recenzii.', 'calitate clienti', 'in_plus recenzie', 2, true],
      ['costuri', 'Renegociezi costurile mari', 'Iei cele mai mari cheltuieli și ceri oferte de la alți furnizori.', 'Ordonează cheltuielile din documentele tale și compară ofertele primite.', 'furnizori calitate', 'castig', 2, true],
      ['idee_noua', 'Probezi o idee nouă', 'Vorbești cu câțiva clienți despre ea și vinzi o primă variantă la scară mică.', 'Cercetează ce există deja în piață și scrie oferta de test.', 'lansare venit_nou dezvoltare', 'castig', 2, true],
      ['firme_complementare', 'Găsești firme complementare', 'Te vezi cu firme care au aceiași clienți, dar vând altceva, și vă recomandați.', 'Face lista firmelor potrivite și scrie propunerea de recomandare reciprocă.', 'extindere promovare venit_nou furnizori', 'gasire', 2, true],
      ['colegi', 'Dai din ce știi', 'Arăți unui coleg cum faci lucrul pe care acum îl poți face doar tu.', 'Transformă explicațiile tale în pași scriși, listă de verificare și fișa postului.', 'oameni calitate', 'oameni', 2, false],
      ['surse_bani', 'Te uiți după finanțare', 'Scrii pe o foaie la ce ți-ar trebui bani și discuți cu banca sau un consultant.', 'Caută programe deschise pe domeniul tău și rezumă condițiile de eligibilitate.', 'fonduri extindere', '', 1, true],
      ['plan_an', 'Faci planul de creștere', 'Alegi o direcție pentru anul ăsta: alt oraș, alt tip de client sau încă un om.', 'Pune cifrele tale în scenarii și arată ce ar trebui să fie adevărat pentru fiecare.', 'extindere fonduri oameni dezvoltare', 'castig', 1, true]
    ]
  };

  function lista(s) { return s ? s.split(' ') : []; }
  var date = {};
  Object.keys(R).forEach(function (sector) {
    date[sector] = R[sector].map(function (r) {
      return { id: r[0], titlu: r[1], faci: r[2], ai: r[3], pentru: lista(r[4]), usi: lista(r[5]), greutate: r[6], solo: r[7] };
    });
  });

  root.DG = root.DG || {};
  root.DG.crestere_date = date;
  if (typeof module !== 'undefined' && module.exports) module.exports = date;
}(typeof window !== 'undefined' ? window : globalThis));
