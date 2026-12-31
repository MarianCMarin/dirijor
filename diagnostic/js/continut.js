/* Conținutul românesc al diagnosticului gratuit dirijorai.com (21.12.2026).
   Script clasic: window.DG.continut și module.exports. Doar date și două funcții mici de text.
   Cifrele din raport sunt estimări pe răspunsurile omului, nu măsurători și nu promisiuni de rezultat. */
(function (root) {
  'use strict';
  var continut = {
    "meta": {
      "versiune": "1.0",
      "data": "2026-12-21",
      "limba": "ro",
      "nota": "Conținut pentru diagnosticul gratuit dirijorai.com. Estimări, nu măsurători. Vezi docs/05_intrebari_si_logica.md.",
      "perioade": {
        "saptamana": {
          "nume": "săptămână",
          "la": "pe săptămână"
        },
        "luna": {
          "nume": "lună",
          "la": "pe lună"
        }
      },
      "ordine_procese": [
        "v_cereri",
        "v_oferte",
        "v_reveniri",
        "v_prospectare",
        "c_mesaje",
        "c_programari",
        "c_stadiu",
        "c_recenzii",
        "c_onboarding",
        "a_facturi_emise",
        "a_documente",
        "a_incasari",
        "a_comenzi",
        "a_rapoarte",
        "a_stocuri",
        "a_teren",
        "a_contracte",
        "a_recrutare",
        "m_postari",
        "m_articole",
        "m_anunturi",
        "m_reclame",
        "d_materiale",
        "f_clipuri",
        "r_concurenta",
        "p_materiale",
        "q_verificare",
        "b_documente_clienti",
        "b_inregistrari",
        "b_declaratii",
        "b_salarii",
        "k_coordonare"
      ],
      "ordine_sectoare": [
        "servicii",
        "comert_online",
        "comert_fizic",
        "productie",
        "constructii",
        "horeca",
        "educatie",
        "sanatate",
        "imobiliare",
        "agentii",
        "cabinete",
        "salon",
        "altele"
      ],
      "ordine_departamente": [
        "strategie",
        "research",
        "vanzari",
        "marketing",
        "design",
        "video",
        "clienti",
        "produse",
        "admin",
        "calitate",
        "coordonare"
      ]
    },
    "sectoare": {
      "servicii": {
        "nume": "Servicii (instalații, service, curățenie, transport)",
        "descriere": "Firme care merg la client sau primesc clienți pentru o intervenție: instalatori, service auto sau IT, curățenie, transport, saloane, reparații.",
        "procese": [
          "v_cereri",
          "c_programari",
          "v_oferte",
          "v_reveniri",
          "c_stadiu",
          "a_teren",
          "a_facturi_emise",
          "a_incasari",
          "a_documente",
          "c_recenzii",
          "c_mesaje",
          "m_postari",
          "a_rapoarte",
          "k_coordonare"
        ],
        "suprascrieri": {
          "c_programari": {
            "nume": "Programările și deplasările",
            "ajutor": "Cine ajunge unde și când, plus reprogramările. Mesajele fără termen sunt la «Mesajele de la clienți».",
            "unitate_sg": "programare",
            "unitate_pl": "programări"
          },
          "v_oferte": {
            "nume": "Devizele și ofertele de lucrare",
            "ajutor": "Estimarea unei lucrări sau intervenții pentru client. Răspunsul la prima cerere e la «Cererile noi».",
            "unitate_sg": "deviz",
            "unitate_pl": "devize",
            "intrebare_volum": "Câte devize sau oferte de lucrare scrii într-o săptămână obișnuită?"
          },
          "a_teren": {
            "nume": "Fișele de intervenție și procesele-verbale",
            "ajutor": "Fișa completată la client și procesul-verbal de predare. Facturarea lor e la «Facturile emise».",
            "unitate_sg": "fișă de intervenție",
            "unitate_pl": "fișe de intervenție",
            "intrebare_volum": "Câte intervenții închei cu fișă sau proces-verbal într-o săptămână?"
          },
          "a_incasari": {
            "nume": "Încasările și restanțele"
          }
        },
        "reglementari": [
          "e-Factura: termen de transmitere de 5 zile lucrătoare de la emitere, din 2026 (de confirmat cu contabilul).",
          "Casă de marcat pentru încasările în numerar de la persoane fizice (de confirmat cu contabilul).",
          "Garanția legală pentru lucrări și produse vândute consumatorilor, de obicei 2 ani (de confirmat cu un avocat)."
        ],
        "nu_automatiza": [
          "prețul final pentru lucrări neobișnuite",
          "promisiunea de termen",
          "reclamațiile și litigiile",
          "orice mesaj către un client supărat"
        ],
        "exemplu_zi": "Să zicem că luni dimineață intră patru cereri de intervenție, una urgentă. Cineva le citește, sună, potrivește programările și abia apoi scrie ofertele, între două deplasări."
      },
      "comert_online": {
        "nume": "Comerț online (magazin propriu, marketplace)",
        "descriere": "Magazine online, vânzare pe eMAG sau pe alte platforme, firme care expediază prin curier.",
        "procese": [
          "a_comenzi",
          "a_facturi_emise",
          "c_stadiu",
          "c_mesaje",
          "a_stocuri",
          "m_anunturi",
          "m_reclame",
          "m_postari",
          "d_materiale",
          "c_recenzii",
          "a_incasari",
          "a_rapoarte",
          "r_concurenta",
          "k_coordonare"
        ],
        "suprascrieri": {
          "a_comenzi": {
            "nume": "Comenzile și AWB-urile",
            "ajutor": "Preluarea comenzii, trimiterea ei la depozit sau la curier și confirmarea. Statusul spus clientului e la «Statusul coletului».",
            "volume": [
              {
                "lo": 1,
                "hi": 20,
                "eticheta": "1-20"
              },
              {
                "lo": 21,
                "hi": 60,
                "eticheta": "21-60"
              },
              {
                "lo": 61,
                "hi": 150,
                "eticheta": "61-150"
              },
              {
                "lo": 151,
                "hi": 400,
                "eticheta": "151-400"
              },
              {
                "lo": 401,
                "hi": 1000,
                "eticheta": "401-1000"
              },
              {
                "lo": 1001,
                "hi": 1500,
                "eticheta": "Peste 1000"
              }
            ]
          },
          "c_stadiu": {
            "nume": "Statusul coletului",
            "ajutor": "Răspunsurile la «unde e coletul?». Retururile și reclamațiile sunt la «Întrebările de suport».",
            "unitate_sg": "întrebare despre colet",
            "unitate_pl": "întrebări despre colete",
            "intrebare_volum": "Câți clienți te întreabă într-o săptămână unde e coletul?"
          },
          "c_mesaje": {
            "nume": "Întrebările de suport",
            "ajutor": "Mărimi, garanție, retururi, rambursări și alte întrebări de la cumpărători. Statusul coletului e la «Statusul coletului»."
          },
          "m_anunturi": {
            "nume": "Fișele de produs și listările",
            "ajutor": "Descrierile de produs din magazin și de pe marketplace, plus actualizările de preț. Postările de pe rețele sunt la «Postările».",
            "unitate_sg": "fișă de produs",
            "unitate_pl": "fișe de produs",
            "intrebare_volum": "Câte fișe de produs scrii sau actualizezi într-o săptămână?",
            "volume": [
              {
                "lo": 1,
                "hi": 10,
                "eticheta": "1-10"
              },
              {
                "lo": 11,
                "hi": 30,
                "eticheta": "11-30"
              },
              {
                "lo": 31,
                "hi": 80,
                "eticheta": "31-80"
              },
              {
                "lo": 81,
                "hi": 200,
                "eticheta": "81-200"
              },
              {
                "lo": 201,
                "hi": 500,
                "eticheta": "201-500"
              },
              {
                "lo": 501,
                "hi": 800,
                "eticheta": "Peste 500"
              }
            ]
          },
          "a_incasari": {
            "nume": "Rambursurile și potrivirea plăților",
            "ajutor": "Potrivirea plăților cu cardul și a rambursului încasat de curier cu comenzile. Emiterea facturii e la «Facturile emise»."
          }
        },
        "reglementari": [
          "Dreptul de retragere în 14 zile și informarea clară despre el (OUG 34/2014). Funcția de retragere online din 2026 se confirmă cu un avocat.",
          "Garanția legală de 2 ani pentru produse (de confirmat cu un avocat).",
          "e-Factura și GDPR pentru adresele și telefoanele cumpărătorilor.",
          "Informațiile despre siguranța produselor (GPSR) se confirmă cu un specialist."
        ],
        "nu_automatiza": [
          "acceptarea unui retur sau a unei garanții în litigiu",
          "rambursările mari",
          "răspunsul la reclamațiile ANPC",
          "descrierile de produs despre compoziție sau siguranță"
        ],
        "exemplu_zi": "Să zicem că vineri seara intră 40 de comenzi după o postare care a mers bine. Ele se copiază în programul de facturare, se fac AWB-urile, iar luni dimineață vin întrebările despre colete."
      },
      "comert_fizic": {
        "nume": "Comerț fizic (magazin, băcănie, feronerie, haine, auto)",
        "descriere": "Magazine și puncte de vânzare cu marfă pe raft, casă de marcat și furnizori care livrează periodic.",
        "procese": [
          "a_documente",
          "a_stocuri",
          "a_comenzi",
          "a_rapoarte",
          "a_facturi_emise",
          "a_incasari",
          "a_contracte",
          "m_postari",
          "m_anunturi",
          "c_mesaje",
          "c_recenzii",
          "d_materiale",
          "q_verificare",
          "k_coordonare"
        ],
        "suprascrieri": {
          "a_documente": {
            "nume": "Facturile de furnizor și NIR-urile",
            "ajutor": "Recepția mărfii: factura verificată cu ce a venit, NIR-ul și trecerea în evidență.",
            "unitate_sg": "document de recepție",
            "unitate_pl": "documente de recepție"
          },
          "a_comenzi": {
            "nume": "Comenzile către furnizori",
            "ajutor": "Ce comanzi, în ce cantități și când. Verificarea stocului în sine e la «Stocurile».",
            "unitate_sg": "comandă către furnizor",
            "unitate_pl": "comenzi către furnizori",
            "intrebare_volum": "Câte comenzi dai furnizorilor într-o săptămână obișnuită?",
            "reper_min": 12,
            "volume": [
              {
                "lo": 1,
                "hi": 3,
                "eticheta": "1-3"
              },
              {
                "lo": 4,
                "hi": 8,
                "eticheta": "4-8"
              },
              {
                "lo": 9,
                "hi": 15,
                "eticheta": "9-15"
              },
              {
                "lo": 16,
                "hi": 30,
                "eticheta": "16-30"
              },
              {
                "lo": 31,
                "hi": 60,
                "eticheta": "31-60"
              },
              {
                "lo": 61,
                "hi": 90,
                "eticheta": "Peste 60"
              }
            ]
          },
          "a_stocuri": {
            "nume": "Inventarul și stocul din raft"
          },
          "a_rapoarte": {
            "nume": "Raportul Z și închiderea zilei",
            "ajutor": "Închiderea casei, potrivirea cu banca și cifrele zilei. Rapoartele către contabil sunt tot aici.",
            "unitate_sg": "raport zilnic",
            "unitate_pl": "rapoarte zilnice",
            "intrebare_volum": "Câte închideri de zi sau rapoarte faci într-o lună obișnuită?",
            "reper_min": 30,
            "volume": [
              {
                "lo": 1,
                "hi": 4,
                "eticheta": "1-4"
              },
              {
                "lo": 5,
                "hi": 12,
                "eticheta": "5-12"
              },
              {
                "lo": 13,
                "hi": 26,
                "eticheta": "13-26"
              },
              {
                "lo": 27,
                "hi": 31,
                "eticheta": "27-31"
              },
              {
                "lo": 32,
                "hi": 62,
                "eticheta": "32-62"
              },
              {
                "lo": 63,
                "hi": 90,
                "eticheta": "Peste 62"
              }
            ]
          }
        },
        "reglementari": [
          "Casa de marcat conectată la ANAF. Un proiect de HG din 2026 prevede bon digital cu cod QR (de confirmat cu contabilul).",
          "e-Factura pentru facturile de furnizor.",
          "SAF-T (D406) pentru firmele cu contabilitate în partidă dublă (de confirmat cu contabilul).",
          "e-Transport pentru mărfurile cu risc fiscal ridicat, când le muți (de confirmat cu contabilul)."
        ],
        "nu_automatiza": [
          "diferențele de inventar",
          "scoaterea din gestiune a mărfii deteriorate",
          "ajustările de preț cu efect contabil"
        ],
        "exemplu_zi": "Să zicem că marți vine marfa de la furnizor. Cineva verifică factura cu ce a sosit, face NIR-ul, trece prețurile și actualizează stocul, între doi clienți de la tejghea."
      },
      "productie": {
        "nume": "Producție (atelier, fabrică mică, panificație, mobilă)",
        "descriere": "Firme care fac produse la comandă sau pe stoc: ateliere, mobilă, panificație, confecții, mici fabrici.",
        "procese": [
          "v_cereri",
          "v_oferte",
          "a_comenzi",
          "a_stocuri",
          "a_documente",
          "c_stadiu",
          "a_teren",
          "q_verificare",
          "a_facturi_emise",
          "a_incasari",
          "a_rapoarte",
          "a_recrutare",
          "c_mesaje",
          "k_coordonare"
        ],
        "suprascrieri": {
          "v_oferte": {
            "nume": "Ofertele cu cost pe produs",
            "ajutor": "Costul produsului din materiale și manoperă, plus oferta către client. Răspunsul la prima cerere e la «Cererile noi».",
            "reper_min": 60
          },
          "a_comenzi": {
            "nume": "Comenzile de materii prime",
            "ajutor": "Necesarul de materiale și comenzile la furnizori. Comenzile primite de la clienți intră la «Cererile noi» și «Ofertele».",
            "unitate_sg": "comandă de materiale",
            "unitate_pl": "comenzi de materiale",
            "intrebare_volum": "Câte comenzi de materiale dai într-o săptămână obișnuită?",
            "reper_min": 12,
            "volume": [
              {
                "lo": 1,
                "hi": 3,
                "eticheta": "1-3"
              },
              {
                "lo": 4,
                "hi": 8,
                "eticheta": "4-8"
              },
              {
                "lo": 9,
                "hi": 15,
                "eticheta": "9-15"
              },
              {
                "lo": 16,
                "hi": 30,
                "eticheta": "16-30"
              },
              {
                "lo": 31,
                "hi": 60,
                "eticheta": "31-60"
              },
              {
                "lo": 61,
                "hi": 90,
                "eticheta": "Peste 60"
              }
            ]
          },
          "a_stocuri": {
            "nume": "Stocul de materii prime și produse finite"
          },
          "a_teren": {
            "nume": "Fișele de producție și pontajul",
            "ajutor": "Planul zilei în producție, fișele tehnologice completate și pontajul echipei.",
            "unitate_sg": "fișă de producție",
            "unitate_pl": "fișe de producție",
            "intrebare_volum": "Câte fișe de producție sau pontaje completezi într-o săptămână?"
          },
          "q_verificare": {
            "nume": "Controlul calității și neconformitățile",
            "ajutor": "Fișele de neconformitate și verificările produsului înainte de livrare. Hotărârea rămâne la omul responsabil.",
            "unitate_sg": "verificare de calitate",
            "unitate_pl": "verificări de calitate",
            "intrebare_volum": "Câte verificări de calitate sau fișe de neconformitate faci într-o săptămână?"
          }
        },
        "reglementari": [
          "e-Transport pentru bunurile cu risc fiscal ridicat: declarare înainte de transport (de confirmat cu contabilul).",
          "e-Factura și SAF-T (de confirmat cu contabilul).",
          "Trasabilitate pe lot și HACCP pentru produsele alimentare (Reg. CE 852/2004), de confirmat cu un specialist."
        ],
        "nu_automatiza": [
          "deciziile de control al calității",
          "rețetele și specificațiile tehnice",
          "comenzile mari de materii prime",
          "schimbările de procedură de siguranță"
        ],
        "exemplu_zi": "Să zicem că dimineața vine o comandă mare cu termen strâns. Trebuie văzut dacă ajung materialele, cât costă produsul și când poate intra în producție, iar răspunsul către client așteaptă toate trei."
      },
      "constructii": {
        "nume": "Construcții și instalații",
        "descriere": "Firme de construcții, finisaje, instalații, acoperișuri, șantiere cu echipe și subcontractori.",
        "procese": [
          "v_cereri",
          "v_oferte",
          "a_comenzi",
          "a_documente",
          "a_teren",
          "a_facturi_emise",
          "a_incasari",
          "a_contracte",
          "a_recrutare",
          "c_mesaje",
          "c_stadiu",
          "a_rapoarte",
          "q_verificare",
          "k_coordonare"
        ],
        "suprascrieri": {
          "v_oferte": {
            "nume": "Devizele și ofertele",
            "ajutor": "Devizul cu cantități, manoperă și materiale. Răspunsul la prima cerere e la «Cererile noi».",
            "unitate_sg": "deviz",
            "unitate_pl": "devize",
            "intrebare_volum": "Câte devize sau oferte scrii într-o săptămână obișnuită?",
            "reper_min": 90
          },
          "a_comenzi": {
            "nume": "Comenzile de materiale",
            "ajutor": "Necesarul de materiale pe șantier și comenzile la furnizori.",
            "unitate_sg": "comandă de materiale",
            "unitate_pl": "comenzi de materiale",
            "intrebare_volum": "Câte comenzi de materiale dai într-o săptămână obișnuită?",
            "reper_min": 12,
            "volume": [
              {
                "lo": 1,
                "hi": 3,
                "eticheta": "1-3"
              },
              {
                "lo": 4,
                "hi": 8,
                "eticheta": "4-8"
              },
              {
                "lo": 9,
                "hi": 15,
                "eticheta": "9-15"
              },
              {
                "lo": 16,
                "hi": 30,
                "eticheta": "16-30"
              },
              {
                "lo": 31,
                "hi": 60,
                "eticheta": "31-60"
              },
              {
                "lo": 61,
                "hi": 90,
                "eticheta": "Peste 60"
              }
            ]
          },
          "a_documente": {
            "nume": "Facturile de materiale și NIR-urile",
            "unitate_sg": "document de recepție",
            "unitate_pl": "documente de recepție"
          },
          "a_teren": {
            "nume": "Pontajul, jurnalul de șantier și procesele-verbale",
            "ajutor": "Documentele întocmite pe șantier. Semnarea lor rămâne la responsabilii autorizați.",
            "unitate_sg": "fișă de șantier",
            "unitate_pl": "fișe de șantier",
            "intrebare_volum": "Câte fișe de șantier sau pontaje se completează într-o săptămână?"
          },
          "a_facturi_emise": {
            "nume": "Situațiile de lucrări și facturile pe etape",
            "ajutor": "Situația lunară de lucrări și factura emisă pe baza ei. Urmărirea plății e la «Încasările».",
            "unitate_sg": "situație de lucrări",
            "unitate_pl": "situații de lucrări",
            "intrebare_volum": "Câte situații de lucrări sau facturi pe etape emiți într-o săptămână?",
            "reper_min": 25
          }
        },
        "reglementari": [
          "Legea 10/1995 privind calitatea în construcții (de confirmat cu un avocat sau cu responsabilul tehnic).",
          "e-Factura și taxarea inversă în construcții (de confirmat cu contabilul).",
          "e-Transport pentru unele materiale cu risc fiscal (de confirmat cu contabilul).",
          "Sănătate și securitate în activitate."
        ],
        "nu_automatiza": [
          "semnarea situațiilor de lucrări",
          "procesele-verbale de lucrări ascunse și de recepție",
          "calculele de structură",
          "orice document cu răspundere tehnică"
        ],
        "exemplu_zi": "Să zicem că joi seara, după șantier, rămân de făcut devizul pentru un client nou, comanda de materiale pentru mâine și pontajul echipei. Toate se fac din telefon și din hârtiile adunate în mașină."
      },
      "horeca": {
        "nume": "HoReCa (restaurant, cafenea, pensiune)",
        "descriere": "Restaurante, cafenele, baruri, pensiuni și catering, cu rezervări, furnizori zilnici și program în ture.",
        "procese": [
          "c_programari",
          "a_comenzi",
          "a_documente",
          "a_stocuri",
          "a_teren",
          "a_rapoarte",
          "a_incasari",
          "c_recenzii",
          "c_mesaje",
          "m_postari",
          "m_anunturi",
          "a_recrutare",
          "q_verificare",
          "k_coordonare"
        ],
        "suprascrieri": {
          "c_programari": {
            "nume": "Rezervările",
            "ajutor": "Rezervările de la telefon, WhatsApp și platforme, plus confirmările și anulările.",
            "unitate_sg": "rezervare",
            "unitate_pl": "rezervări",
            "intrebare_volum": "Câte rezervări preiei sau muți într-o săptămână obișnuită?",
            "volume": [
              {
                "lo": 1,
                "hi": 20,
                "eticheta": "1-20"
              },
              {
                "lo": 21,
                "hi": 50,
                "eticheta": "21-50"
              },
              {
                "lo": 51,
                "hi": 100,
                "eticheta": "51-100"
              },
              {
                "lo": 101,
                "hi": 200,
                "eticheta": "101-200"
              },
              {
                "lo": 201,
                "hi": 400,
                "eticheta": "201-400"
              },
              {
                "lo": 401,
                "hi": 600,
                "eticheta": "Peste 400"
              }
            ]
          },
          "a_comenzi": {
            "nume": "Comenzile către furnizori",
            "unitate_sg": "comandă către furnizor",
            "unitate_pl": "comenzi către furnizori",
            "intrebare_volum": "Câte comenzi dai furnizorilor într-o săptămână obișnuită?",
            "reper_min": 12,
            "volume": [
              {
                "lo": 1,
                "hi": 3,
                "eticheta": "1-3"
              },
              {
                "lo": 4,
                "hi": 8,
                "eticheta": "4-8"
              },
              {
                "lo": 9,
                "hi": 15,
                "eticheta": "9-15"
              },
              {
                "lo": 16,
                "hi": 30,
                "eticheta": "16-30"
              },
              {
                "lo": 31,
                "hi": 60,
                "eticheta": "31-60"
              },
              {
                "lo": 61,
                "hi": 90,
                "eticheta": "Peste 60"
              }
            ]
          },
          "a_teren": {
            "nume": "Programul personalului și pontajul",
            "ajutor": "Turele, schimburile și pontajul echipei.",
            "unitate_sg": "tură",
            "unitate_pl": "ture",
            "intrebare_volum": "Câte ture sau schimburi aranjezi într-o săptămână obișnuită?"
          },
          "a_rapoarte": {
            "nume": "Raportările zilnice",
            "ajutor": "Încasările zilei, casa de marcat și cifrele de stoc, strânse într-un raport.",
            "unitate_sg": "raport zilnic",
            "unitate_pl": "rapoarte zilnice",
            "intrebare_volum": "Câte rapoarte zilnice strângi într-o lună obișnuită?",
            "reper_min": 30,
            "volume": [
              {
                "lo": 1,
                "hi": 4,
                "eticheta": "1-4"
              },
              {
                "lo": 5,
                "hi": 12,
                "eticheta": "5-12"
              },
              {
                "lo": 13,
                "hi": 26,
                "eticheta": "13-26"
              },
              {
                "lo": 27,
                "hi": 31,
                "eticheta": "27-31"
              },
              {
                "lo": 32,
                "hi": 62,
                "eticheta": "32-62"
              },
              {
                "lo": 63,
                "hi": 90,
                "eticheta": "Peste 62"
              }
            ]
          },
          "a_incasari": {
            "nume": "Încasările de la firme și de la evenimente",
            "ajutor": "Facturile către firme și evenimente care așteaptă plata. Încasările zilnice de la masă sunt la «Raportările zilnice»."
          },
          "q_verificare": {
            "nume": "Verificările HACCP și de igienă",
            "ajutor": "Fișele de temperaturi, igienă și recepție. Deciziile HACCP le iei tu.",
            "unitate_sg": "verificare",
            "unitate_pl": "verificări",
            "intrebare_volum": "Câte verificări de igienă sau temperatură notezi într-o săptămână?",
            "reper_min": 10
          }
        },
        "reglementari": [
          "Casă de marcat conectată la ANAF și bon fiscal (de confirmat cu contabilul).",
          "HACCP, Reg. CE 852/2004, cu evidențe de temperaturi și igienă (de confirmat cu un specialist).",
          "Informarea despre alergeni, Reg. UE 1169/2011 (de confirmat cu un specialist).",
          "GDPR pentru numele și telefoanele din rezervări."
        ],
        "nu_automatiza": [
          "informațiile despre alergeni și compoziția preparatelor",
          "deciziile HACCP (retragerea unui lot, temperaturi depășite)",
          "răspunsul la o reclamație serioasă sau la o intoxicație"
        ],
        "exemplu_zi": "Să zicem că vineri la prânz telefonul sună pentru rezervări, un furnizor întârzie livrarea, iar tabelul cu turele nu mai corespunde cu cine a venit. Toate se rezolvă între două servicii."
      },
      "educatie": {
        "nume": "Educație (cursuri, grădiniță, afterschool, academie online)",
        "descriere": "Cursuri private, grădinițe, afterschool, traininguri și academii online, cu grupe, orar și părinți sau cursanți.",
        "procese": [
          "v_cereri",
          "c_onboarding",
          "a_contracte",
          "c_programari",
          "c_mesaje",
          "a_facturi_emise",
          "a_incasari",
          "p_materiale",
          "d_materiale",
          "m_postari",
          "m_articole",
          "a_rapoarte",
          "q_verificare",
          "k_coordonare"
        ],
        "suprascrieri": {
          "v_cereri": {
            "nume": "Înscrierile și cererile de informații",
            "unitate_sg": "cerere de înscriere",
            "unitate_pl": "cereri de înscriere",
            "intrebare_volum": "Câte cereri de înscriere sau de informații primești într-o săptămână?"
          },
          "c_programari": {
            "nume": "Orarul, grupele și înlocuirile",
            "ajutor": "Orarul, formarea grupelor, înlocuirile și reprogramările.",
            "unitate_sg": "schimbare de orar",
            "unitate_pl": "schimbări de orar",
            "intrebare_volum": "Câte schimbări de orar sau de grupă faci într-o săptămână?"
          },
          "c_mesaje": {
            "nume": "Mesajele către părinți și cursanți",
            "ajutor": "Anunțuri, teme, întrebări și răspunsuri. Discuțiile despre comportament rămân la tine."
          },
          "a_incasari": {
            "nume": "Ratele și abonamentele"
          },
          "p_materiale": {
            "nume": "Lecțiile și materialele de curs",
            "ajutor": "Lecții, teme, fișe de lucru și evaluări noi. Ofertele de preț sunt la «Ofertele și devizele».",
            "unitate_sg": "lecție sau material",
            "unitate_pl": "lecții sau materiale",
            "intrebare_volum": "Câte lecții sau materiale de curs pregătești într-o lună?"
          }
        },
        "reglementari": [
          "Datele minorilor: acordul părintelui sub 16 ani, art. 8 GDPR (de confirmat cu un avocat).",
          "Autorizarea ANC pentru cursurile de formare profesională (de confirmat).",
          "e-Factura."
        ],
        "nu_automatiza": [
          "notele, evaluările și calificativele finale",
          "deciziile de admitere sau respingere",
          "discuțiile cu părinții despre comportament",
          "orice sistem care detectează emoțiile elevilor"
        ],
        "exemplu_zi": "Să zicem că la început de serie vin zece înscrieri. În aceeași săptămână, patru părinți cer schimbarea grupei și trei rate trebuie reamintite."
      },
      "sanatate": {
        "nume": "Sănătate (cabinet, clinică, stomatologie, laborator, fizioterapie)",
        "descriere": "Cabinete, clinici, stomatologie, laboratoare și fizioterapie, cu programări, pacienți și consumabile.",
        "procese": [
          "c_programari",
          "c_mesaje",
          "a_facturi_emise",
          "a_incasari",
          "a_comenzi",
          "a_stocuri",
          "a_documente",
          "a_contracte",
          "c_recenzii",
          "m_postari",
          "a_rapoarte",
          "a_recrutare",
          "q_verificare",
          "k_coordonare"
        ],
        "suprascrieri": {
          "c_programari": {
            "nume": "Programările și reamintirile",
            "ajutor": "Fixarea, confirmarea și reamintirea programărilor, plus mutările. Conținutul medical nu intră aici."
          },
          "c_mesaje": {
            "nume": "Mesajele administrative de la pacienți",
            "ajutor": "Întrebări despre program, prețuri și documente. Orice întrebare medicală merge direct la medic."
          },
          "a_comenzi": {
            "nume": "Comenzile de consumabile",
            "unitate_sg": "comandă de consumabile",
            "unitate_pl": "comenzi de consumabile",
            "intrebare_volum": "Câte comenzi de consumabile dai într-o săptămână obișnuită?",
            "reper_min": 12,
            "volume": [
              {
                "lo": 1,
                "hi": 3,
                "eticheta": "1-3"
              },
              {
                "lo": 4,
                "hi": 8,
                "eticheta": "4-8"
              },
              {
                "lo": 9,
                "hi": 15,
                "eticheta": "9-15"
              },
              {
                "lo": 16,
                "hi": 30,
                "eticheta": "16-30"
              },
              {
                "lo": 31,
                "hi": 60,
                "eticheta": "31-60"
              },
              {
                "lo": 61,
                "hi": 90,
                "eticheta": "Peste 60"
              }
            ]
          },
          "a_contracte": {
            "nume": "Contractele cu asigurători și furnizori"
          },
          "a_documente": {
            "nume": "Facturile și documentele administrative",
            "ajutor": "Facturile de furnizor și documentele firmei. Fișa pacientului nu intră aici."
          }
        },
        "reglementari": [
          "Datele de sănătate sunt categorie specială (art. 9 GDPR) și rămân în afara AI-ului generalist (de confirmat cu un avocat).",
          "ANSPDCP a sancționat cabinete pentru date trimise pe canale nesecurizate, de exemplu WhatsApp sau email (de confirmat cu un avocat).",
          "Sistemele naționale de raportare (de confirmat cu un specialist)."
        ],
        "nu_automatiza": [
          "orice conținut medical: diagnostic, tratament, interpretarea analizelor",
          "triajul urgențelor",
          "trimiterea rezultatelor pe canale nesecurizate",
          "răspunsul la cererile de acces la dosar"
        ],
        "exemplu_zi": "Să zicem că luni dimineață recepția are de confirmat programările zilei și de mutat două anulări. Mai sunt de pregătit și facturile de săptămâna trecută, în timp ce telefonul sună."
      },
      "imobiliare": {
        "nume": "Imobiliare (agenție, dezvoltator, administrare)",
        "descriere": "Agenții imobiliare, dezvoltatori mici și firme de administrare, cu anunțuri, vizionări și dosare de proprietăți.",
        "procese": [
          "m_anunturi",
          "v_cereri",
          "c_programari",
          "v_reveniri",
          "v_oferte",
          "a_contracte",
          "a_documente",
          "a_facturi_emise",
          "a_rapoarte",
          "m_postari",
          "c_recenzii",
          "c_mesaje",
          "a_incasari",
          "k_coordonare"
        ],
        "suprascrieri": {
          "m_anunturi": {
            "nume": "Anunțurile pe portaluri",
            "ajutor": "Scrierea și actualizarea anunțurilor pe portaluri. Postările de pe rețele sunt la «Postările».",
            "unitate_sg": "anunț",
            "unitate_pl": "anunțuri",
            "reper_min": 40
          },
          "c_programari": {
            "nume": "Vizionările",
            "ajutor": "Programarea, confirmarea și reamintirea vizionărilor.",
            "unitate_sg": "vizionare",
            "unitate_pl": "vizionări",
            "intrebare_volum": "Câte vizionări programezi sau muți într-o săptămână obișnuită?"
          },
          "v_oferte": {
            "nume": "Propunerile de proprietăți către clienți",
            "ajutor": "Alegerea proprietăților potrivite și trimiterea lor către client. Prima cerere e la «Cererile noi».",
            "unitate_sg": "propunere",
            "unitate_pl": "propuneri",
            "intrebare_volum": "Câte propuneri de proprietăți trimiți într-o săptămână obișnuită?",
            "reper_min": 25
          },
          "a_documente": {
            "nume": "Dosarul proprietății și actele",
            "unitate_sg": "dosar",
            "unitate_pl": "dosare",
            "intrebare_volum": "Câte dosare sau seturi de acte pregătești într-o săptămână?",
            "reper_min": 15
          },
          "a_rapoarte": {
            "nume": "Rapoartele către proprietari",
            "unitate_sg": "raport către proprietar",
            "unitate_pl": "rapoarte către proprietari"
          }
        },
        "reglementari": [
          "Agențiile imobiliare sunt entități raportoare pentru prevenirea spălării banilor (Legea 129/2019), de confirmat cu un avocat.",
          "GDPR pentru actele de identitate ale clienților.",
          "e-Factura pentru comisioane."
        ],
        "nu_automatiza": [
          "verificarea identității și a titlului proprietății",
          "evaluarea prețului propus",
          "raportarea tranzacțiilor suspecte",
          "negocierea"
        ],
        "exemplu_zi": "Să zicem că sâmbătă dimineață ai trei vizionări. Luni mai ai de scris două anunțuri noi, de trimis un raport proprietarului și de reluat doi clienți care au tăcut."
      },
      "agentii": {
        "nume": "Agenții și consultanță (marketing, IT, training)",
        "descriere": "Agenții de marketing, firme IT, consultanți și traineri care lucrează pe proiecte sau pe abonament.",
        "procese": [
          "v_prospectare",
          "v_cereri",
          "v_oferte",
          "v_reveniri",
          "c_onboarding",
          "c_programari",
          "a_contracte",
          "a_rapoarte",
          "a_facturi_emise",
          "a_incasari",
          "m_postari",
          "m_articole",
          "q_verificare",
          "k_coordonare"
        ],
        "suprascrieri": {
          "v_oferte": {
            "nume": "Ofertele și propunerile comerciale",
            "reper_min": 60
          },
          "c_onboarding": {
            "nume": "Primirea clienților noi (acces, documente, brief)"
          },
          "c_programari": {
            "nume": "Ședințele cu clienții",
            "ajutor": "Programarea ședințelor, minutele și sarcinile care rezultă.",
            "unitate_sg": "ședință",
            "unitate_pl": "ședințe",
            "intrebare_volum": "Câte ședințe programezi sau muți într-o săptămână obișnuită?"
          },
          "a_rapoarte": {
            "nume": "Rapoartele lunare pentru clienți",
            "ajutor": "Cifrele din platforme și comentariile pentru fiecare client. Rapoartele interne sunt tot aici.",
            "unitate_sg": "raport pentru client",
            "unitate_pl": "rapoarte pentru clienți",
            "intrebare_volum": "Câte rapoarte pentru clienți scrii într-o lună obișnuită?"
          }
        },
        "reglementari": [
          "Contract de prelucrare a datelor (art. 28 GDPR) când lucrezi cu datele clienților (de confirmat cu un avocat).",
          "Pentru contabili: SAF-T, SPV și termene fiscale. Pentru avocați: secretul profesional (de confirmat).",
          "e-Factura."
        ],
        "nu_automatiza": [
          "sfaturile juridice sau fiscale către clienți",
          "trimiterea unui raport către client fără verificare",
          "semnarea oricărui act",
          "orice promisiune de rezultat"
        ],
        "exemplu_zi": "Să zicem că la sfârșit de lună ai de strâns cifrele pentru șase clienți. Pentru fiecare scrii câte un raport, apoi emiți facturile pe abonament."
      },
      "cabinete": {
        "nume": "Contabilitate, avocatură și alte cabinete",
        "descriere": "Birouri de contabilitate, cabinete de avocatură, notariale, de consultanță fiscală sau de resurse umane, care lucrează cu dosare, documente și termene pentru clienți.",
        "procese": [
          "b_documente_clienti",
          "b_inregistrari",
          "b_declaratii",
          "b_salarii",
          "c_onboarding",
          "c_mesaje",
          "c_programari",
          "v_cereri",
          "a_contracte",
          "a_rapoarte",
          "a_facturi_emise",
          "a_incasari",
          "q_verificare",
          "k_coordonare"
        ],
        "suprascrieri": {
          "c_onboarding": {
            "nume": "Primirea clienților noi (acte, împuterniciri, acces)"
          },
          "c_mesaje": {
            "nume": "Întrebările clienților",
            "ajutor": "Mesajele, emailurile și apelurile cu întrebări despre dosare, termene sau documente."
          },
          "c_programari": {
            "nume": "Întâlnirile cu clienții",
            "ajutor": "Fixarea, confirmarea și mutarea întâlnirilor, plus notițele care rezultă.",
            "unitate_sg": "întâlnire",
            "unitate_pl": "întâlniri",
            "intrebare_volum": "Câte întâlniri cu clienții fixezi sau muți într-o săptămână obișnuită?"
          },
          "v_cereri": {
            "nume": "Cererile de la clienți noi",
            "ajutor": "Primul răspuns și notarea cererii de la cineva care nu e încă client."
          },
          "a_rapoarte": {
            "nume": "Rapoartele și situațiile pentru clienți",
            "ajutor": "Situații lunare, balanțe, note sau rapoarte pentru fiecare client.",
            "unitate_sg": "raport pentru client",
            "unitate_pl": "rapoarte pentru clienți",
            "intrebare_volum": "Câte rapoarte sau situații pentru clienți pregătești într-o lună obișnuită?"
          },
          "a_contracte": {
            "nume": "Contractele și angajamentele cu clienții"
          }
        },
        "reglementari": [
          "Contract de prelucrare a datelor (art. 28 GDPR) cu orice furnizor care vede documentele clienților (de confirmat cu un avocat).",
          "Secretul profesional și obligațiile de confidențialitate din profesia ta (de confirmat cu un avocat).",
          "SAF-T, SPV, e-Factura și termenele fiscale (de confirmat cu contabilul)."
        ],
        "nu_automatiza": [
          "sfaturile juridice sau fiscale către clienți",
          "depunerea oricărei declarații fără verificare",
          "semnarea oricărui act",
          "orice mesaj către un client care are o problemă cu fiscul sau cu o instanță"
        ],
        "exemplu_zi": "Să zicem că la sfârșit de lună ai de strâns documentele de la patruzeci de clienți. Pentru fiecare reamintești ce lipsește, treci documentele în evidență, pregătești declarația și răspunzi la întrebări între două termene."
      },
      "salon": {
        "nume": "Salon, frizerie și înfrumusețare",
        "descriere": "Saloane de coafură, frizerii, cosmetică, manichiură, masaj și wellness, cu programări, produse și clienți fideli.",
        "procese": [
          "c_programari",
          "c_mesaje",
          "c_recenzii",
          "m_postari",
          "a_comenzi",
          "a_stocuri",
          "a_documente",
          "a_recrutare",
          "v_cereri",
          "a_facturi_emise",
          "a_incasari",
          "k_coordonare"
        ],
        "suprascrieri": {
          "c_programari": {
            "nume": "Programările și reamintirile",
            "ajutor": "Fixarea, confirmarea și reamintirea programărilor, plus mutările și anulările de ultim moment.",
            "unitate_sg": "programare",
            "unitate_pl": "programări",
            "intrebare_volum": "Câte programări fixezi, muți sau reamintești într-o săptămână obișnuită?"
          },
          "c_mesaje": {
            "nume": "Mesajele de la clienți",
            "ajutor": "Întrebări despre prețuri, program și disponibilitate, pe telefon, Instagram sau WhatsApp."
          },
          "a_comenzi": {
            "nume": "Comenzile de produse și consumabile",
            "unitate_sg": "comandă de produse",
            "unitate_pl": "comenzi de produse",
            "intrebare_volum": "Câte comenzi de produse sau consumabile dai într-o săptămână obișnuită?"
          },
          "a_stocuri": {
            "nume": "Stocul de produse și consumabile"
          }
        },
        "reglementari": [
          "Casă de marcat pentru încasările în numerar (de confirmat cu contabilul).",
          "Datele clienților (telefon, fișe) se păstrează în regim GDPR; mesajele de promovare cer acord separat."
        ],
        "nu_automatiza": [
          "sfatul despre tratamente sau despre sănătate",
          "răspunsul către un client nemulțumit",
          "promisiunea unui rezultat estetic",
          "orice mesaj fără acordul clientului"
        ],
        "exemplu_zi": "Să zicem că într-o zi de vineri intră cincisprezece mesaje pentru programări, două clienți anulează și un produs se termină. Între două clienți răspunzi, muți ore și notezi ce trebuie comandat."
      },
      "altele": {
        "nume": "Altele (ONG, transport, agricol, veterinar, turism, autoservice)",
        "descriere": "Firme care nu se regăsesc în celelalte domenii: ONG-uri, transport, agricultură, medicină veterinară, turism, autoservice. Lista de mai jos e una generală.",
        "procese": [
          "v_cereri",
          "v_oferte",
          "v_reveniri",
          "c_mesaje",
          "c_programari",
          "c_stadiu",
          "a_facturi_emise",
          "a_documente",
          "a_incasari",
          "a_comenzi",
          "a_stocuri",
          "a_rapoarte",
          "m_postari",
          "k_coordonare"
        ],
        "suprascrieri": {
          "a_rapoarte": {
            "nume": "Raportarea internă: cât am vândut, cât am încasat",
            "ajutor": "Cifrele firmei strânse într-un raport pentru tine sau pentru finanțatori."
          }
        },
        "reglementari": [
          "Cerințele depind de domeniu. Transportatorii au e-Transport și CMR (de confirmat cu contabilul).",
          "ONG-urile au raportări către finanțatori (de confirmat).",
          "Fermele au obligații PAC și APIA (de confirmat)."
        ],
        "nu_automatiza": [
          "orice decizie cu răspundere legală, financiară sau de siguranță a persoanelor",
          "ce nu ai scris încă într-o regulă"
        ],
        "exemplu_zi": "Să zicem că într-o zi obișnuită aceleași date se mută de mână. Din mesaje ajung în calendar, din calendar în facturi, iar din facturi în raportul de la sfârșit de lună."
      }
    },
    "procese": {
      "v_cereri": {
        "dep": "vanzari",
        "nume": "Cererile noi",
        "ajutor": "Primul răspuns și notarea cererii, indiferent pe ce canal vine. Oferta propriu-zisă intră la «Ofertele și devizele», iar reluarea ei la «Reveniri după ofertă».",
        "perioada": "saptamana",
        "intrebare_volum": "Câte cereri de la oameni noi primești într-o săptămână obișnuită?",
        "unitate_sg": "cerere",
        "unitate_pl": "cereri",
        "volume": [
          {
            "lo": 1,
            "hi": 5,
            "eticheta": "1-5"
          },
          {
            "lo": 6,
            "hi": 15,
            "eticheta": "6-15"
          },
          {
            "lo": 16,
            "hi": 30,
            "eticheta": "16-30"
          },
          {
            "lo": 31,
            "hi": 60,
            "eticheta": "31-60"
          },
          {
            "lo": 61,
            "hi": 120,
            "eticheta": "61-120"
          },
          {
            "lo": 121,
            "hi": 180,
            "eticheta": "Peste 120"
          }
        ],
        "reper_min": 8,
        "durate": [
          {
            "exact": 3,
            "eticheta": "Cam 3 minute"
          },
          {
            "exact": 5,
            "eticheta": "Cam 5 minute"
          },
          {
            "exact": 8,
            "eticheta": "Cam 8 minute"
          },
          {
            "exact": 12,
            "eticheta": "Cam 12 minute"
          },
          {
            "exact": 20,
            "eticheta": "Cam 20 de minute"
          },
          {
            "exact": 30,
            "eticheta": "Cam 30 de minute"
          }
        ],
        "nume_automatizare": "Preluarea și primul răspuns la cereri",
        "azi": "Cererile vin pe telefon, WhatsApp, email și formular, iar răspunsul se scrie de mână, între alte treburi. Ce nu e urgent așteaptă până se face loc.",
        "dupa": "Cererile ajung într-un singur loc, fiecare cu datele principale notate. Departamentul pregătește primul răspuns din regulile și prețurile scrise de tine, iar tu aprobi ciorna, cel puțin la început.",
        "face_ai": [
          "adună cererile de pe toate canalele într-o listă",
          "notează ce vrea omul, unde și până când",
          "pregătește primul răspuns și întrebările de clarificare",
          "marchează cererile care par urgente"
        ],
        "ramane_om": [
          "trimiterea răspunsului, cât timp ești în faza de aprobare",
          "cererile neobișnuite sau cu preț de negociat"
        ],
        "resurse": "O persoană care cunoaște serviciile și prețurile (de obicei tu) și cam două ore pentru a scrie regulile de răspuns.",
        "instrumente": "Căsuța de email sau contul de WhatsApp Business pe care le ai deja. O foaie de calcul sau un CRM simplu și un asistent AI.",
        "dependente": "Lista de servicii și prețuri la zi și accesul la canalele pe care vin mesajele.",
        "riscuri": "Un răspuns care promite ceva ce firma nu face, sau un om care vrea să vorbească cu cineva și nu află cum. Se acoperă cu reguli scrise și cu o cale clară spre tine. Dacă omul scrie cu un asistent în direct, trebuie să știe că e AI.",
        "control": "Fiecare răspuns trece prin aprobarea ta până decizi altfel, iar jurnalul arată ce a plecat și când.",
        "primul_pas": "Timp de o săptămână, notează într-o foaie fiecare cerere: canalul, ora la care a venit și ora la care ai răspuns.",
        "exemplu": null
      },
      "v_oferte": {
        "dep": "vanzari",
        "nume": "Ofertele și devizele",
        "ajutor": "Pregătirea și trimiterea ofertei sau a devizului. Răspunsul la prima cerere e la «Cererile noi», iar reluarea după trimitere la «Reveniri după ofertă».",
        "perioada": "saptamana",
        "intrebare_volum": "Câte oferte sau devize pregătești într-o săptămână obișnuită?",
        "unitate_sg": "ofertă",
        "unitate_pl": "oferte",
        "volume": [
          {
            "lo": 1,
            "hi": 2,
            "eticheta": "1-2"
          },
          {
            "lo": 3,
            "hi": 5,
            "eticheta": "3-5"
          },
          {
            "lo": 6,
            "hi": 10,
            "eticheta": "6-10"
          },
          {
            "lo": 11,
            "hi": 20,
            "eticheta": "11-20"
          },
          {
            "lo": 21,
            "hi": 40,
            "eticheta": "21-40"
          },
          {
            "lo": 41,
            "hi": 60,
            "eticheta": "Peste 40"
          }
        ],
        "reper_min": 40,
        "durate": [
          {
            "exact": 15,
            "eticheta": "Cam 15 minute"
          },
          {
            "exact": 25,
            "eticheta": "Cam 25 de minute"
          },
          {
            "exact": 40,
            "eticheta": "Cam 40 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          },
          {
            "exact": 90,
            "eticheta": "Cam o oră și jumătate"
          },
          {
            "exact": 150,
            "eticheta": "Cam 2 ore și jumătate"
          }
        ],
        "nume_automatizare": "Pregătirea ofertelor și a devizelor",
        "azi": "Oferta se scrie de la zero sau dintr-un fișier vechi, cu prețurile căutate prin foldere. Pe lângă calcul, o mare parte din timp merge pe formulare și pe verificat că nu lipsește nimic.",
        "dupa": "Din cererea completată și din prețurile tale, departamentul asamblează oferta în forma firmei, cu variante de pachet între care alegi tu. Cantitățile și prețul final le verifici tu înainte de trimitere.",
        "face_ai": [
          "asamblează oferta din secțiuni și prețuri pe care le-ai aprobat deja",
          "calculează totalurile din lista ta de prețuri",
          "scrie descrierea serviciului pe înțelesul clientului",
          "pregătește variante de pachet pentru tine"
        ],
        "ramane_om": [
          "prețul final și reducerile",
          "măsurătorile, cantitățile și orice promisiune de termen"
        ],
        "resurse": "Tu sau omul care știe prețurile. La început, circa o zi pentru a strânge secțiunile și prețurile într-un singur loc.",
        "instrumente": "Programul în care ții prețurile (foaie de calcul sau programul de facturare), un șablon de ofertă, un asistent AI.",
        "dependente": "Prețuri la zi, un șablon de ofertă, cererea clientului notată clar.",
        "riscuri": "Un preț greșit care pleacă mai departe sau o cantitate omisă. Se acoperă prin verificarea ta înainte de trimitere și prin lista de prețuri ținută într-un singur loc.",
        "control": "Nicio ofertă nu pleacă fără aprobarea ta. Fiecare ofertă păstrează lista de prețuri folosită.",
        "primul_pas": "Alege trei oferte recente și copiază într-un fișier părțile care se repetă la toate: descrierea, condițiile, termenele.",
        "exemplu": null
      },
      "v_reveniri": {
        "dep": "vanzari",
        "nume": "Reveniri după ofertă",
        "ajutor": "Mesajele și apelurile de după ce oferta a plecat, de tipul «ați apucat să vă uitați pe ofertă?». Contactarea oamenilor care nu ți-au scris încă e la «Căutarea de clienți noi».",
        "perioada": "saptamana",
        "intrebare_volum": "Câte reveniri la oferte trimise faci într-o săptămână obișnuită?",
        "unitate_sg": "revenire",
        "unitate_pl": "reveniri",
        "volume": [
          {
            "lo": 1,
            "hi": 5,
            "eticheta": "1-5"
          },
          {
            "lo": 6,
            "hi": 10,
            "eticheta": "6-10"
          },
          {
            "lo": 11,
            "hi": 20,
            "eticheta": "11-20"
          },
          {
            "lo": 21,
            "hi": 40,
            "eticheta": "21-40"
          },
          {
            "lo": 41,
            "hi": 80,
            "eticheta": "41-80"
          },
          {
            "lo": 81,
            "hi": 120,
            "eticheta": "Peste 80"
          }
        ],
        "reper_min": 6,
        "durate": [
          {
            "exact": 2,
            "eticheta": "Cam 2 minute"
          },
          {
            "exact": 4,
            "eticheta": "Cam 4 minute"
          },
          {
            "exact": 6,
            "eticheta": "Cam 6 minute"
          },
          {
            "exact": 10,
            "eticheta": "Cam 10 minute"
          },
          {
            "exact": 15,
            "eticheta": "Cam 15 minute"
          },
          {
            "exact": 25,
            "eticheta": "Cam 25 de minute"
          }
        ],
        "nume_automatizare": "Reluarea ofertelor trimise",
        "azi": "Revenirile se fac când își amintește cineva, de obicei după câteva zile, iar unele oferte rămân fără niciun semn. Nu există o listă clară cu cine a primit ofertă și cine a răspuns.",
        "dupa": "Departamentul ține lista ofertelor trimise și pregătește un mesaj de reluare la intervalul pe care îl alegi tu. Se oprește singur când omul răspunde.",
        "face_ai": [
          "ține lista ofertelor trimise și a datei fiecăreia",
          "pregătește mesajul de reluare în vocea ta",
          "oprește reluările când omul a răspuns",
          "îți arată dimineața ce oferte așteaptă un semn"
        ],
        "ramane_om": [
          "negocierea și orice discuție despre preț",
          "decizia de a mai insista sau de a lăsa oferta să se închidă"
        ],
        "resurse": "Cineva care poate aproba mesajele (tu), cam o oră pentru a scrie două-trei variante de mesaj.",
        "instrumente": "O foaie de calcul sau un CRM cu data trimiterii ofertei, email sau WhatsApp, un asistent AI.",
        "dependente": "O listă cu ofertele trimise și un canal prin care omul poate răspunde ușor.",
        "riscuri": "Insistența care enervează sau un mesaj trimis unui om care deja a răspuns pe alt canal. Se acoperă prin intervalul ales de tine și prin oprirea la primul răspuns. Mesajele comerciale către persoane noi cer acord sau altă bază legală.",
        "control": "La început aprobi fiecare mesaj de reluare. Mai târziu poți aproba doar lista zilei.",
        "primul_pas": "Scrie într-o foaie ofertele trimise în ultimele 30 de zile și marchează în dreptul fiecăreia dacă ai mai revenit.",
        "exemplu": null
      },
      "v_prospectare": {
        "dep": "vanzari",
        "nume": "Căutarea de clienți noi",
        "ajutor": "Găsirea și contactarea unor firme sau persoane care nu ți-au scris. Cererile care vin singure sunt la «Cererile noi».",
        "perioada": "saptamana",
        "intrebare_volum": "Câte firme sau persoane noi cauți și contactezi într-o săptămână?",
        "unitate_sg": "contact",
        "unitate_pl": "contacte",
        "volume": [
          {
            "lo": 1,
            "hi": 5,
            "eticheta": "1-5"
          },
          {
            "lo": 6,
            "hi": 10,
            "eticheta": "6-10"
          },
          {
            "lo": 11,
            "hi": 25,
            "eticheta": "11-25"
          },
          {
            "lo": 26,
            "hi": 50,
            "eticheta": "26-50"
          },
          {
            "lo": 51,
            "hi": 100,
            "eticheta": "51-100"
          },
          {
            "lo": 101,
            "hi": 150,
            "eticheta": "Peste 100"
          }
        ],
        "reper_min": 15,
        "durate": [
          {
            "exact": 5,
            "eticheta": "Cam 5 minute"
          },
          {
            "exact": 10,
            "eticheta": "Cam 10 minute"
          },
          {
            "exact": 15,
            "eticheta": "Cam 15 minute"
          },
          {
            "exact": 25,
            "eticheta": "Cam 25 de minute"
          },
          {
            "exact": 40,
            "eticheta": "Cam 40 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          }
        ],
        "nume_automatizare": "Pregătirea listei și a primului mesaj",
        "azi": "Lista se face din căutări pe internet, din recomandări sau din ce ți-a rămas în minte. Mesajul se scrie pe rând, iar notarea celor contactați se pierde ușor.",
        "dupa": "Departamentul adună firme potrivite profilului tău, din surse publice, și pregătește pentru fiecare o fișă scurtă și o ciornă de mesaj. Tu alegi cui scrii și aprobi mesajele.",
        "face_ai": [
          "caută firme din surse publice, potrivite profilului tău",
          "face o fișă scurtă pentru fiecare",
          "scrie o ciornă de mesaj personalizată",
          "ține evidența celor contactați"
        ],
        "ramane_om": [
          "alegerea cui scrii și ce promiți",
          "trimiterea mesajelor și discuția cu cei care răspund"
        ],
        "resurse": "Tu, pentru a descrie clientul potrivit într-o jumătate de pagină și a aproba mesajele.",
        "instrumente": "O foaie de calcul, LinkedIn sau căutări publice, un asistent AI.",
        "dependente": "Un profil clar al clientului potrivit și o bază legală pentru mesaje.",
        "riscuri": "Mesaje trimise fără acord sau către adrese personale, care pot fi amendate (Legea 506/2004, de confirmat cu un avocat). Se acoperă prin adrese de firmă, motiv clar al contactării și opțiune de refuz.",
        "control": "Nicio listă și niciun mesaj nu pleacă fără aprobarea ta. Fiecare contact are notat de unde vine.",
        "primul_pas": "Scrie pe o jumătate de pagină cum arată clientul tău potrivit: domeniu, mărime, oraș, ce nevoie are.",
        "exemplu": null
      },
      "c_mesaje": {
        "dep": "clienti",
        "nume": "Mesajele de la clienți",
        "ajutor": "Întrebările și mesajele de la clienții pe care îi ai deja. Cererile de la oameni noi sunt la «Cererile noi», iar starea unei comenzi la «Starea comenzii sau a lucrării».",
        "perioada": "saptamana",
        "intrebare_volum": "Câte mesaje primești de la clienți într-o săptămână obișnuită?",
        "unitate_sg": "mesaj",
        "unitate_pl": "mesaje",
        "volume": [
          {
            "lo": 1,
            "hi": 20,
            "eticheta": "1-20"
          },
          {
            "lo": 21,
            "hi": 50,
            "eticheta": "21-50"
          },
          {
            "lo": 51,
            "hi": 100,
            "eticheta": "51-100"
          },
          {
            "lo": 101,
            "hi": 200,
            "eticheta": "101-200"
          },
          {
            "lo": 201,
            "hi": 400,
            "eticheta": "201-400"
          },
          {
            "lo": 401,
            "hi": 600,
            "eticheta": "Peste 400"
          }
        ],
        "reper_min": 5,
        "durate": [
          {
            "exact": 2,
            "eticheta": "Cam 2 minute"
          },
          {
            "exact": 3,
            "eticheta": "Cam 3 minute"
          },
          {
            "exact": 5,
            "eticheta": "Cam 5 minute"
          },
          {
            "exact": 8,
            "eticheta": "Cam 8 minute"
          },
          {
            "exact": 12,
            "eticheta": "Cam 12 minute"
          },
          {
            "exact": 20,
            "eticheta": "Cam 20 de minute"
          }
        ],
        "nume_automatizare": "Sortarea și răspunsurile la mesaje",
        "azi": "Mesajele vin pe email, telefon, WhatsApp și rețele, iar răspunsurile se scriu pe rând. Întrebările care se repetă primesc de fiecare dată un răspuns scris din nou.",
        "dupa": "Mesajele ajung într-un singur loc, sortate pe temă și urgență. Departamentul pregătește răspunsul din documentele firmei, iar tu intervii la reclamații și la cazurile neobișnuite.",
        "face_ai": [
          "adună mesajele de pe toate canalele",
          "le sortează pe temă și urgență",
          "pregătește răspunsuri din întrebările frecvente ale firmei",
          "îți trimite imediat reclamațiile și mesajele despre plată"
        ],
        "ramane_om": [
          "reclamațiile și clienții nemulțumiți",
          "orice mesaj care angajează firma (retur, rambursare, excepție)"
        ],
        "resurse": "O persoană care cunoaște regulile firmei (retur, termene, garanție) și două-trei ore pentru a scrie întrebările frecvente.",
        "instrumente": "Căsuța de email, WhatsApp Business, un asistent AI conectat la documentele firmei.",
        "dependente": "Un set scris de întrebări frecvente și acces la conturile de mesagerie.",
        "riscuri": "Un răspuns greșit despre garanție sau retur. Dacă un asistent răspunde direct clienților, ei trebuie să știe că vorbesc cu un AI (regulă europeană valabilă din 2 august 2026). Pe WhatsApp, mesajele pornite de firmă cer acordul clientului.",
        "control": "Răspunsurile pleacă cu aprobarea ta până stabilești ce teme poate trata singur asistentul.",
        "primul_pas": "Ia ultimele 20 de mesaje primite și subliniază cele care se repetă. Acelea sunt primele întrebări frecvente.",
        "exemplu": null
      },
      "c_programari": {
        "dep": "clienti",
        "nume": "Programările",
        "ajutor": "Fixarea, confirmarea și reamintirea întâlnirilor, vizionărilor sau rezervărilor, plus reprogramările. Mesajele fără termen sunt la «Mesajele de la clienți».",
        "perioada": "saptamana",
        "intrebare_volum": "Câte programări fixezi sau muți într-o săptămână obișnuită?",
        "unitate_sg": "programare",
        "unitate_pl": "programări",
        "volume": [
          {
            "lo": 1,
            "hi": 10,
            "eticheta": "1-10"
          },
          {
            "lo": 11,
            "hi": 25,
            "eticheta": "11-25"
          },
          {
            "lo": 26,
            "hi": 50,
            "eticheta": "26-50"
          },
          {
            "lo": 51,
            "hi": 100,
            "eticheta": "51-100"
          },
          {
            "lo": 101,
            "hi": 200,
            "eticheta": "101-200"
          },
          {
            "lo": 201,
            "hi": 300,
            "eticheta": "Peste 200"
          }
        ],
        "reper_min": 5,
        "durate": [
          {
            "exact": 2,
            "eticheta": "Cam 2 minute"
          },
          {
            "exact": 3,
            "eticheta": "Cam 3 minute"
          },
          {
            "exact": 5,
            "eticheta": "Cam 5 minute"
          },
          {
            "exact": 8,
            "eticheta": "Cam 8 minute"
          },
          {
            "exact": 12,
            "eticheta": "Cam 12 minute"
          },
          {
            "exact": 20,
            "eticheta": "Cam 20 de minute"
          }
        ],
        "nume_automatizare": "Programări, confirmări și reamintiri",
        "azi": "Programările se fixează pe telefon sau pe mesaj, iar calendarul se ține fie pe hârtie, fie într-o aplicație. Confirmările și reamintirile se trimit când ai timp.",
        "dupa": "Omul alege singur un interval liber din calendarul tău. Departamentul trimite confirmarea și reamintirea și te anunță de reprogramări. Tu vezi lista zilei.",
        "face_ai": [
          "oferă intervalele libere din calendarul tău",
          "trimite confirmarea imediat",
          "trimite reamintirea înainte de termen",
          "mută programarea când omul cere și te anunță"
        ],
        "ramane_om": [
          "excepțiile (urgențe, clienți importanți)",
          "decizia despre cât timp rezervi pentru fiecare tip de programare"
        ],
        "resurse": "Un calendar digital ținut la zi și o jumătate de oră pentru a stabili tipurile de programare și durata lor.",
        "instrumente": "Google Calendar sau calendarul pe care îl ai, un program de rezervări (de exemplu Calendly sau Cal.com), SMS sau WhatsApp.",
        "dependente": "Calendar la zi și acordul clientului pentru reamintiri (SMS sau WhatsApp).",
        "riscuri": "Dublă programare sau un interval ținut doar pe hârtie. Se acoperă prin calendarul digital ca singură sursă.",
        "control": "Tu setezi orele disponibile. Orice mutare în afara regulilor ajunge la tine.",
        "primul_pas": "Treci toate programările din săptămâna viitoare într-un singur calendar digital, chiar dacă azi le ții pe hârtie.",
        "exemplu": null
      },
      "c_stadiu": {
        "dep": "clienti",
        "nume": "Starea comenzii sau a lucrării",
        "ajutor": "Răspunsurile la «unde e comanda mea?» sau «când veniți?». Reclamațiile merg la «Mesajele de la clienți».",
        "perioada": "saptamana",
        "intrebare_volum": "Câți clienți te întreabă într-o săptămână unde a ajuns comanda sau lucrarea?",
        "unitate_sg": "întrebare",
        "unitate_pl": "întrebări",
        "volume": [
          {
            "lo": 1,
            "hi": 5,
            "eticheta": "1-5"
          },
          {
            "lo": 6,
            "hi": 15,
            "eticheta": "6-15"
          },
          {
            "lo": 16,
            "hi": 30,
            "eticheta": "16-30"
          },
          {
            "lo": 31,
            "hi": 60,
            "eticheta": "31-60"
          },
          {
            "lo": 61,
            "hi": 120,
            "eticheta": "61-120"
          },
          {
            "lo": 121,
            "hi": 180,
            "eticheta": "Peste 120"
          }
        ],
        "reper_min": 6,
        "durate": [
          {
            "exact": 2,
            "eticheta": "Cam 2 minute"
          },
          {
            "exact": 4,
            "eticheta": "Cam 4 minute"
          },
          {
            "exact": 6,
            "eticheta": "Cam 6 minute"
          },
          {
            "exact": 10,
            "eticheta": "Cam 10 minute"
          },
          {
            "exact": 15,
            "eticheta": "Cam 15 minute"
          },
          {
            "exact": 25,
            "eticheta": "Cam 25 de minute"
          }
        ],
        "nume_automatizare": "Informarea clienților despre stadiu",
        "azi": "Clientul întreabă, tu sau colegul te uiți într-un tabel, într-un program sau într-un telefon, apoi răspunzi. Dacă ceva întârzie, clientul află abia după ce întreabă.",
        "dupa": "Departamentul citește starea din programul sau tabelul firmei și răspunde la cerere. Când ceva întârzie, pregătește un mesaj către client înainte să întrebe el.",
        "face_ai": [
          "citește starea comenzii din evidența firmei",
          "răspunde la întrebarea clientului din datele reale",
          "pregătește mesajul proactiv la întârzieri",
          "îți arată comenzile blocate"
        ],
        "ramane_om": [
          "decizia când ceva întârzie (ce promiți, ce oferi)",
          "situațiile cu client nemulțumit"
        ],
        "resurse": "Cineva care ține starea comenzilor la zi într-un singur loc.",
        "instrumente": "Programul de comenzi sau o foaie de calcul, curierul (AWB), email sau WhatsApp.",
        "dependente": "Starea comenzilor trecută la zi de oameni sau de programe, într-un singur loc.",
        "riscuri": "Un răspuns bazat pe o stare neactualizată. Se acoperă prin sursa unică de date și prin mențiunea «verificat azi la ora X».",
        "control": "Mesajele proactive despre întârzieri pleacă după aprobarea ta.",
        "primul_pas": "Alege un loc unde se trece starea fiecărei comenzi (o coloană într-o foaie) și treci toate comenzile deschise acolo.",
        "exemplu": null
      },
      "c_recenzii": {
        "dep": "clienti",
        "nume": "Recenziile",
        "ajutor": "Cererea de părere după comandă sau lucrare și ciornele de răspuns la recenzii. Răspunsul public îl publici tu.",
        "perioada": "saptamana",
        "intrebare_volum": "Câte recenzii sau păreri de la clienți ceri sau primești într-o săptămână?",
        "unitate_sg": "recenzie",
        "unitate_pl": "recenzii",
        "volume": [
          {
            "lo": 1,
            "hi": 3,
            "eticheta": "1-3"
          },
          {
            "lo": 4,
            "hi": 8,
            "eticheta": "4-8"
          },
          {
            "lo": 9,
            "hi": 15,
            "eticheta": "9-15"
          },
          {
            "lo": 16,
            "hi": 30,
            "eticheta": "16-30"
          },
          {
            "lo": 31,
            "hi": 60,
            "eticheta": "31-60"
          },
          {
            "lo": 61,
            "hi": 90,
            "eticheta": "Peste 60"
          }
        ],
        "reper_min": 4,
        "durate": [
          {
            "exact": 2,
            "eticheta": "Cam 2 minute"
          },
          {
            "exact": 3,
            "eticheta": "Cam 3 minute"
          },
          {
            "exact": 4,
            "eticheta": "Cam 4 minute"
          },
          {
            "exact": 7,
            "eticheta": "Cam 7 minute"
          },
          {
            "exact": 10,
            "eticheta": "Cam 10 minute"
          },
          {
            "exact": 20,
            "eticheta": "Cam 20 de minute"
          }
        ],
        "nume_automatizare": "Cererea de părere și ciornele de răspuns",
        "azi": "Cererea de recenzie se trimite când își amintește cineva, iar recenziile noi se citesc când ai timp. Unele rămân săptămâni întregi fără răspuns.",
        "dupa": "Departamentul trimite cererea la momentul potrivit după comandă și îți arată recenziile noi, cu o ciornă de răspuns calmă pentru fiecare.",
        "face_ai": [
          "trimite cererea de părere la momentul potrivit",
          "îți arată zilnic recenziile noi",
          "pregătește ciorna de mulțumire sau de răspuns",
          "adună lunar temele care revin în păreri"
        ],
        "ramane_om": [
          "răspunsul public, pe care îl publici tu",
          "recenziile negative serioase, cu un client real în spate"
        ],
        "resurse": "Accesul la profilul firmei pe Google sau pe platforma unde vin recenziile.",
        "instrumente": "Profilul de firmă Google, email sau SMS, un asistent AI.",
        "dependente": "Datele de contact ale clientului și acordul lui pentru mesaj.",
        "riscuri": "O cerere de recenzie trimisă unui client care are o reclamație deschisă. Se acoperă prin trimiterea doar după închiderea comenzii fără probleme. Nu se cer recenzii în schimbul unor beneficii.",
        "control": "Nimic nu se publică fără tine, iar ciornele negative trec prin aprobarea ta.",
        "primul_pas": "Deschide profilul firmei pe Google și răspunde manual la ultimele trei recenzii, ca să-ți fixezi tonul.",
        "exemplu": null
      },
      "c_onboarding": {
        "dep": "clienti",
        "nume": "Primirea clienților noi",
        "ajutor": "Pașii de după ce un client a spus «da»: mesajul de bun venit, datele și documentele cerute, accesul, prima întâlnire. Contractul în sine e la «Contractele».",
        "perioada": "luna",
        "intrebare_volum": "Câți clienți noi primești într-o lună obișnuită?",
        "unitate_sg": "client nou",
        "unitate_pl": "clienți noi",
        "volume": [
          {
            "lo": 1,
            "hi": 2,
            "eticheta": "1-2"
          },
          {
            "lo": 3,
            "hi": 5,
            "eticheta": "3-5"
          },
          {
            "lo": 6,
            "hi": 10,
            "eticheta": "6-10"
          },
          {
            "lo": 11,
            "hi": 20,
            "eticheta": "11-20"
          },
          {
            "lo": 21,
            "hi": 40,
            "eticheta": "21-40"
          },
          {
            "lo": 41,
            "hi": 60,
            "eticheta": "Peste 40"
          }
        ],
        "reper_min": 60,
        "durate": [
          {
            "exact": 20,
            "eticheta": "Cam 20 de minute"
          },
          {
            "exact": 40,
            "eticheta": "Cam 40 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          },
          {
            "exact": 90,
            "eticheta": "Cam o oră și jumătate"
          },
          {
            "exact": 150,
            "eticheta": "Cam 2 ore și jumătate"
          },
          {
            "exact": 240,
            "eticheta": "Cam 4 ore"
          }
        ],
        "nume_automatizare": "Primirea și pregătirea clienților noi",
        "azi": "După ce clientul acceptă, datele și documentele se cer pe rând, prin mai multe mesaje. Pașii depind de memoria celui care se ocupă.",
        "dupa": "Fiecare client nou primește același traseu: mesaj de bun venit, formular cu datele necesare, pașii următori explicați simplu. Departamentul verifică ce lipsește și îți arată starea fiecăruia.",
        "face_ai": [
          "trimite mesajul de bun venit și lista cu pașii",
          "cere datele și documentele lipsă",
          "verifică dacă a primit totul",
          "răspunde la întrebările de început din materialele firmei"
        ],
        "ramane_om": [
          "prima discuție cu clientul",
          "orice excepție de la traseul obișnuit"
        ],
        "resurse": "Un traseu scris pe pași, o dată, cam o jumătate de zi.",
        "instrumente": "Un formular online, email, o foaie de calcul sau CRM, un asistent AI.",
        "dependente": "Lista documentelor cerute și un loc unde le păstrezi.",
        "riscuri": "Date personale primite pe canale nesigure. Se acoperă printr-un formular sau un dosar cu acces limitat și prin cerut doar ce e necesar.",
        "control": "Tu vezi lista clienților noi și pasul la care e fiecare.",
        "primul_pas": "Scrie pașii pe care îi faci la ultimul client nou, în ordine. Acela e primul traseu.",
        "exemplu": null
      },
      "a_facturi_emise": {
        "dep": "admin",
        "nume": "Facturile emise",
        "ajutor": "Emiterea facturilor și a proformelor din comenzi sau din lucrări terminate, plus trimiterea lor către client. Urmărirea plății e la «Încasările».",
        "perioada": "saptamana",
        "intrebare_volum": "Câte facturi sau proforme emiți într-o săptămână obișnuită?",
        "unitate_sg": "factură",
        "unitate_pl": "facturi",
        "volume": [
          {
            "lo": 1,
            "hi": 5,
            "eticheta": "1-5"
          },
          {
            "lo": 6,
            "hi": 15,
            "eticheta": "6-15"
          },
          {
            "lo": 16,
            "hi": 30,
            "eticheta": "16-30"
          },
          {
            "lo": 31,
            "hi": 60,
            "eticheta": "31-60"
          },
          {
            "lo": 61,
            "hi": 120,
            "eticheta": "61-120"
          },
          {
            "lo": 121,
            "hi": 180,
            "eticheta": "Peste 120"
          }
        ],
        "reper_min": 6,
        "durate": [
          {
            "exact": 2,
            "eticheta": "Cam 2 minute"
          },
          {
            "exact": 4,
            "eticheta": "Cam 4 minute"
          },
          {
            "exact": 6,
            "eticheta": "Cam 6 minute"
          },
          {
            "exact": 10,
            "eticheta": "Cam 10 minute"
          },
          {
            "exact": 15,
            "eticheta": "Cam 15 minute"
          },
          {
            "exact": 25,
            "eticheta": "Cam 25 de minute"
          }
        ],
        "nume_automatizare": "Emiterea și trimiterea facturilor",
        "azi": "Datele se iau din comandă sau din fișa lucrării și se trec în programul de facturare. Apoi factura se trimite pe email, iar în e-Factura se transmite în termenul legal.",
        "dupa": "Departamentul pregătește factura din comanda sau lucrarea terminată, cu seria corectă și datele clientului. Tu sau contabilul o aprobați, iar trimiterea către client și către SPV se face după regulile firmei.",
        "face_ai": [
          "pregătește factura din comandă sau fișa lucrării",
          "verifică datele clientului (CUI, adresă, serie)",
          "trimite factura clientului pe email, după aprobare",
          "îți arată facturile care așteaptă a fi emise"
        ],
        "ramane_om": [
          "aprobarea facturilor la început și orice stornare",
          "tratamentul fiscal în cazurile neobișnuite, de confirmat cu contabilul"
        ],
        "resurse": "Contabilul sau omul care emite facturile azi, plus o zi pentru a lega programul de facturare de comenzi.",
        "instrumente": "Programul de facturare pe care îl folosești (de exemplu SmartBill, Oblio, FGO sau Keez), comenzile sau fișele de lucrare, un asistent AI.",
        "dependente": "Un program de facturare cu e-Factura și acces la datele comenzilor într-un format clar.",
        "riscuri": "O factură cu datele greșite sau emisă de două ori. Se acoperă prin verificarea datelor și prin aprobarea ta la început. Termenele și amenzile e-Factura se confirmă cu contabilul.",
        "control": "Fiecare factură trece prin aprobare până decizi altfel, iar jurnalul păstrează ce a fost emis și de cine a fost aprobat.",
        "primul_pas": "Verifică în programul de facturare dacă poți emite o factură dintr-o comandă salvată. Multe programe au funcția deja.",
        "exemplu": null
      },
      "a_documente": {
        "dep": "admin",
        "nume": "Documentele de zi cu zi",
        "ajutor": "Facturile primite de la furnizori, avizele, NIR-urile, bonurile și trecerea lor în evidență. Facturile pe care le emiți tu sunt la «Facturile emise».",
        "perioada": "saptamana",
        "intrebare_volum": "Câte documente primite sau întocmite treci în evidență într-o săptămână?",
        "unitate_sg": "document",
        "unitate_pl": "documente",
        "volume": [
          {
            "lo": 1,
            "hi": 10,
            "eticheta": "1-10"
          },
          {
            "lo": 11,
            "hi": 25,
            "eticheta": "11-25"
          },
          {
            "lo": 26,
            "hi": 50,
            "eticheta": "26-50"
          },
          {
            "lo": 51,
            "hi": 100,
            "eticheta": "51-100"
          },
          {
            "lo": 101,
            "hi": 200,
            "eticheta": "101-200"
          },
          {
            "lo": 201,
            "hi": 300,
            "eticheta": "Peste 200"
          }
        ],
        "reper_min": 6,
        "durate": [
          {
            "exact": 2,
            "eticheta": "Cam 2 minute"
          },
          {
            "exact": 4,
            "eticheta": "Cam 4 minute"
          },
          {
            "exact": 6,
            "eticheta": "Cam 6 minute"
          },
          {
            "exact": 10,
            "eticheta": "Cam 10 minute"
          },
          {
            "exact": 15,
            "eticheta": "Cam 15 minute"
          },
          {
            "exact": 25,
            "eticheta": "Cam 25 de minute"
          }
        ],
        "nume_automatizare": "Citirea și clasarea documentelor",
        "azi": "Facturile vin pe email, în SPV sau pe hârtie și se trec de mână în programe sau în foldere. Lunar, contabilul cere ce lipsește.",
        "dupa": "Departamentul citește facturile (PDF sau e-Factura), extrage furnizorul, suma și scadența și le clasează. Îți arată ce lipsește pentru contabil, iar plata o aprobi tu.",
        "face_ai": [
          "citește facturile PDF sau e-Factura primite",
          "extrage furnizor, CUI, sumă și scadență",
          "semnalează dublurile și diferențele",
          "clasează documentele pe furnizor și dată"
        ],
        "ramane_om": [
          "aprobarea plății",
          "înregistrarea contabilă, pe care o validează contabilul"
        ],
        "resurse": "Contabilul pentru validare și o persoană care strânge documentele într-un singur loc.",
        "instrumente": "Un folder partajat, SPV pentru e-Factura, un asistent AI care citește documentele.",
        "dependente": "Un singur loc unde ajung toate documentele (email dedicat sau folder).",
        "riscuri": "O sumă citită greșit sau un document pus la furnizorul nepotrivit. Se acoperă prin verificare pe un eșantion și prin validarea contabilului. Datele personale din documente se păstrează în regim GDPR.",
        "control": "Tu aprobi plățile. Contabilul validează ce se înregistrează.",
        "primul_pas": "Creează o adresă de email sau un folder unic pentru facturile primite și cere furnizorilor să trimită acolo.",
        "exemplu": null
      },
      "a_incasari": {
        "dep": "admin",
        "nume": "Încasările",
        "ajutor": "Potrivirea plăților cu facturile și urmărirea celor neplătite, inclusiv reamintirile către clienți. Emiterea facturii e la «Facturile emise».",
        "perioada": "luna",
        "intrebare_volum": "Câte facturi sau plăți urmărești într-o lună obișnuită?",
        "unitate_sg": "factură urmărită",
        "unitate_pl": "facturi urmărite",
        "volume": [
          {
            "lo": 1,
            "hi": 5,
            "eticheta": "1-5"
          },
          {
            "lo": 6,
            "hi": 15,
            "eticheta": "6-15"
          },
          {
            "lo": 16,
            "hi": 30,
            "eticheta": "16-30"
          },
          {
            "lo": 31,
            "hi": 60,
            "eticheta": "31-60"
          },
          {
            "lo": 61,
            "hi": 120,
            "eticheta": "61-120"
          },
          {
            "lo": 121,
            "hi": 200,
            "eticheta": "Peste 120"
          }
        ],
        "reper_min": 15,
        "durate": [
          {
            "exact": 5,
            "eticheta": "Cam 5 minute"
          },
          {
            "exact": 10,
            "eticheta": "Cam 10 minute"
          },
          {
            "exact": 15,
            "eticheta": "Cam 15 minute"
          },
          {
            "exact": 25,
            "eticheta": "Cam 25 de minute"
          },
          {
            "exact": 40,
            "eticheta": "Cam 40 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          }
        ],
        "nume_automatizare": "Potrivirea plăților și reamintirile",
        "azi": "Extrasul de cont se compară cu facturile de mână, iar clienții întârziați sunt sunați sau scriși când își amintește cineva.",
        "dupa": "Departamentul compară plățile din bancă sau de la procesator cu facturile și îți arată ce nu se leagă. Pentru facturile scadente pregătește mesajul de reamintire, pe care îl trimiți tu sau îl aprobi.",
        "face_ai": [
          "potrivește plățile cu facturile",
          "semnalează plățile duble și sumele diferite",
          "ține lista facturilor scadente",
          "pregătește mesajul de reamintire"
        ],
        "ramane_om": [
          "mesajele către clienții în întârziere, cât timp le aprobi",
          "deciziile despre clienții care nu plătesc"
        ],
        "resurse": "Cineva cu acces la extrasul de cont sau la procesatorul de plăți și o oră pentru a stabili când se trimite reamintirea.",
        "instrumente": "Extrasul de cont (export), programul de facturare, un asistent AI.",
        "dependente": "Export al extrasului într-un format citibil și numere de factură trecute în detaliile plății.",
        "riscuri": "O plată potrivită cu factura greșită. Se acoperă prin trimiterea cazurilor îndoielnice la tine. Accesul la bancă se dă doar în citire.",
        "control": "Departamentul nu are acces la plăți. Reamintirile pleacă după aprobarea ta.",
        "primul_pas": "Fă o listă cu facturile scadente din ultimele 30 de zile și notează în dreptul fiecăreia dacă a fost plătită.",
        "exemplu": {
          "id": "EFN-20",
          "text": "Exemplu din proiectele noastre, nu de la un client plătitor: în magazinul EffiNov, la fiecare 5 minute sistemul compară plățile primite de procesator cu comenzile din magazin. Clasificare: declarată, adică descrisă în raportul proiectului. Nu e o măsurătoare de timp economisit."
        }
      },
      "a_comenzi": {
        "dep": "admin",
        "nume": "Comenzile",
        "ajutor": "Preluarea comenzilor, trimiterea lor la depozit sau la furnizor și confirmările. Ce spui clientului despre starea comenzii e la «Starea comenzii sau a lucrării».",
        "perioada": "saptamana",
        "intrebare_volum": "Câte comenzi primești sau dai furnizorilor într-o săptămână obișnuită?",
        "unitate_sg": "comandă",
        "unitate_pl": "comenzi",
        "volume": [
          {
            "lo": 1,
            "hi": 10,
            "eticheta": "1-10"
          },
          {
            "lo": 11,
            "hi": 30,
            "eticheta": "11-30"
          },
          {
            "lo": 31,
            "hi": 70,
            "eticheta": "31-70"
          },
          {
            "lo": 71,
            "hi": 150,
            "eticheta": "71-150"
          },
          {
            "lo": 151,
            "hi": 300,
            "eticheta": "151-300"
          },
          {
            "lo": 301,
            "hi": 450,
            "eticheta": "Peste 300"
          }
        ],
        "reper_min": 7,
        "durate": [
          {
            "exact": 3,
            "eticheta": "Cam 3 minute"
          },
          {
            "exact": 5,
            "eticheta": "Cam 5 minute"
          },
          {
            "exact": 7,
            "eticheta": "Cam 7 minute"
          },
          {
            "exact": 12,
            "eticheta": "Cam 12 minute"
          },
          {
            "exact": 20,
            "eticheta": "Cam 20 de minute"
          },
          {
            "exact": 30,
            "eticheta": "Cam 30 de minute"
          }
        ],
        "nume_automatizare": "Preluarea și trimiterea comenzilor",
        "azi": "Comenzile vin din magazin, de pe email sau din telefon și se copiază de mână în programul de gestiune sau către depozit. Greșelile apar, de obicei, la copiat.",
        "dupa": "Comanda plătită ajunge direct la depozit sau la furnizor, în formatul cerut, iar confirmarea se întoarce în evidență. Departamentul îți arată comenzile blocate sau cu date lipsă.",
        "face_ai": [
          "preia comenzile din magazin sau din email",
          "le trimite la depozit sau la furnizor în formatul cerut",
          "preia confirmările de expediere",
          "semnalează comenzile blocate sau cu date lipsă"
        ],
        "ramane_om": [
          "comenzile neobișnuite sau foarte mari",
          "comenzile către furnizori, pe care le aprobi tu"
        ],
        "resurse": "Cineva care cunoaște fluxul comenzii și o zi pentru a lega magazinul de depozit sau de programul de gestiune.",
        "instrumente": "Magazinul online sau căsuța de email, programul de gestiune, platforma depozitului sau a curierului.",
        "dependente": "Acces la magazin sau la evidența comenzilor și acordul depozitului pentru formatul datelor.",
        "riscuri": "O comandă trimisă cu date greșite sau o legătură care cade fără să observi. Se acoperă prin alerte la comenzile blocate peste un prag stabilit de tine.",
        "control": "Tu stabilești ce comenzi trec singure și ce comenzi cer aprobare. Comenzile blocate ajung la tine cu explicația.",
        "primul_pas": "Desenează pe o foaie drumul unei comenzi, de la plată la livrare. Marchează unde se copiază de mână.",
        "exemplu": {
          "id": "EFN-19",
          "text": "Exemplu din proiectele noastre, nu de la un client plătitor: în magazinul EffiNov, nouă comenzi reale au trecut automat de la plată la depozit și la documentul de facturare, până în noiembrie 2026. Clasificare: declarată, adică descrisă în raportul proiectului. Numărul nu spune nimic despre bani încasați, iar o parte din comenzi vin din interiorul firmei."
        }
      },
      "a_rapoarte": {
        "dep": "admin",
        "nume": "Rapoartele",
        "ajutor": "Strângerea cifrelor și scrierea rapoartelor pentru tine, pentru contabil sau pentru clienți. Documentele zilnice sunt la «Documentele de zi cu zi».",
        "perioada": "luna",
        "intrebare_volum": "Câte rapoarte strângi și scrii într-o lună obișnuită?",
        "unitate_sg": "raport",
        "unitate_pl": "rapoarte",
        "volume": [
          {
            "lo": 1,
            "hi": 1,
            "eticheta": "1"
          },
          {
            "lo": 2,
            "hi": 3,
            "eticheta": "2-3"
          },
          {
            "lo": 4,
            "hi": 6,
            "eticheta": "4-6"
          },
          {
            "lo": 7,
            "hi": 12,
            "eticheta": "7-12"
          },
          {
            "lo": 13,
            "hi": 25,
            "eticheta": "13-25"
          },
          {
            "lo": 26,
            "hi": 40,
            "eticheta": "Peste 25"
          }
        ],
        "reper_min": 120,
        "durate": [
          {
            "exact": 30,
            "eticheta": "Cam 30 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          },
          {
            "exact": 120,
            "eticheta": "Cam 2 ore"
          },
          {
            "exact": 180,
            "eticheta": "Cam 3 ore"
          },
          {
            "exact": 300,
            "eticheta": "Cam 5 ore"
          },
          {
            "exact": 480,
            "eticheta": "Cam 8 ore"
          }
        ],
        "nume_automatizare": "Strângerea cifrelor și scrierea rapoartelor",
        "azi": "Cifrele se iau din mai multe locuri (bancă, programe, platforme) și se așază într-un Excel. Interpretarea vine la final, dacă mai rămâne timp.",
        "dupa": "Departamentul strânge datele din sursele conectate și scrie raportul în forma pe care o alegi, cu un rezumat de câteva rânduri. Tu citești interpretarea și corectezi.",
        "face_ai": [
          "strânge cifrele din sursele conectate",
          "așază raportul în forma aleasă de tine",
          "scrie un rezumat de câteva rânduri",
          "compară cu perioada anterioară și marchează diferențele"
        ],
        "ramane_om": [
          "interpretarea și deciziile care urmează",
          "validarea cifrelor de către contabil când raportul are efect fiscal"
        ],
        "resurse": "Un om care știe ce cifre contează (de obicei tu) și o zi pentru a stabili forma raportului.",
        "instrumente": "Foi de calcul, exporturi din programele pe care le folosești, un asistent AI.",
        "dependente": "Date exportabile din surse și o formă de raport stabilită.",
        "riscuri": "Cifre bune doar cât sunt de bune datele de intrare. Se acoperă prin trecerea sursei lângă fiecare cifră și prin validarea contabilului.",
        "control": "Raportul se citește de tine înainte să plece către oricine altcineva.",
        "primul_pas": "Alege un raport pe care îl faci lunar și scrie ce cifre conține și de unde le iei.",
        "exemplu": null
      },
      "a_stocuri": {
        "dep": "admin",
        "nume": "Stocurile",
        "ajutor": "Numărarea și actualizarea stocului, pragurile de realimentare și lista de comandat. Comenzile către furnizori propriu-zise sunt la «Comenzile».",
        "perioada": "saptamana",
        "intrebare_volum": "Câte verificări sau actualizări de stoc faci într-o săptămână?",
        "unitate_sg": "verificare de stoc",
        "unitate_pl": "verificări de stoc",
        "volume": [
          {
            "lo": 1,
            "hi": 2,
            "eticheta": "1-2"
          },
          {
            "lo": 3,
            "hi": 5,
            "eticheta": "3-5"
          },
          {
            "lo": 6,
            "hi": 10,
            "eticheta": "6-10"
          },
          {
            "lo": 11,
            "hi": 20,
            "eticheta": "11-20"
          },
          {
            "lo": 21,
            "hi": 40,
            "eticheta": "21-40"
          },
          {
            "lo": 41,
            "hi": 60,
            "eticheta": "Peste 40"
          }
        ],
        "reper_min": 30,
        "durate": [
          {
            "exact": 10,
            "eticheta": "Cam 10 minute"
          },
          {
            "exact": 20,
            "eticheta": "Cam 20 de minute"
          },
          {
            "exact": 30,
            "eticheta": "Cam 30 de minute"
          },
          {
            "exact": 45,
            "eticheta": "Cam 45 de minute"
          },
          {
            "exact": 90,
            "eticheta": "Cam o oră și jumătate"
          },
          {
            "exact": 180,
            "eticheta": "Cam 3 ore"
          }
        ],
        "nume_automatizare": "Urmărirea stocului și lista de comandat",
        "azi": "Stocul se numără sau se verifică din ochi. Lista de comandat se face din memorie sau dintr-un Excel care nu mai e la zi.",
        "dupa": "Departamentul citește stocul din evidența firmei, compară cu pragurile tale și pregătește lista de comandat. Diferențele mari ajung la tine.",
        "face_ai": [
          "citește stocul din evidență",
          "compară cu pragurile stabilite de tine",
          "pregătește lista de comandat",
          "semnalează diferențele între stocul scris și cel numărat"
        ],
        "ramane_om": [
          "numărătoarea fizică, pe care nu o poate face un program",
          "scoaterea din gestiune și ajustările cu efect contabil"
        ],
        "resurse": "Un om care numără stocul și un program sau o foaie unde se trece.",
        "instrumente": "Programul de gestiune sau foaia de calcul, un asistent AI.",
        "dependente": "Evidență de stoc ținută la zi, chiar și într-o foaie.",
        "riscuri": "Dacă stocul din evidență nu e corect, lista de comandat va fi greșită. Se acoperă prin numărători pe eșantion și prin alerte la diferențe.",
        "control": "Comenzile către furnizori pleacă doar după aprobarea ta.",
        "primul_pas": "Numără un singur raft sau o singură categorie și compară cu ce scrie în evidență.",
        "exemplu": null
      },
      "a_teren": {
        "dep": "admin",
        "nume": "Hârtiile din teren",
        "ajutor": "Fișele de intervenție, pontajele, procesele-verbale și jurnalele întocmite la locul lucrării. Facturarea lor e la «Facturile emise».",
        "perioada": "saptamana",
        "intrebare_volum": "Câte fișe, pontaje sau procese-verbale se completează într-o săptămână?",
        "unitate_sg": "fișă",
        "unitate_pl": "fișe",
        "volume": [
          {
            "lo": 1,
            "hi": 10,
            "eticheta": "1-10"
          },
          {
            "lo": 11,
            "hi": 25,
            "eticheta": "11-25"
          },
          {
            "lo": 26,
            "hi": 50,
            "eticheta": "26-50"
          },
          {
            "lo": 51,
            "hi": 100,
            "eticheta": "51-100"
          },
          {
            "lo": 101,
            "hi": 200,
            "eticheta": "101-200"
          },
          {
            "lo": 201,
            "hi": 300,
            "eticheta": "Peste 200"
          }
        ],
        "reper_min": 15,
        "durate": [
          {
            "exact": 5,
            "eticheta": "Cam 5 minute"
          },
          {
            "exact": 10,
            "eticheta": "Cam 10 minute"
          },
          {
            "exact": 15,
            "eticheta": "Cam 15 minute"
          },
          {
            "exact": 25,
            "eticheta": "Cam 25 de minute"
          },
          {
            "exact": 40,
            "eticheta": "Cam 40 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          }
        ],
        "nume_automatizare": "Fișele și pontajele din teren",
        "azi": "Echipa completează hârtii sau trimite poze, iar cineva le trece apoi în calculator. Unele fișe ajung târziu sau incomplete.",
        "dupa": "Echipa completează fișa pe telefon, cu câmpurile cerute. Departamentul o verifică, o clasează și semnalează ce lipsește, iar datele merg mai departe la facturare.",
        "face_ai": [
          "pregătește fișa cu câmpurile cerute",
          "verifică dacă fișa e completă",
          "o clasează pe lucrare și dată",
          "adună pontajele într-un tabel"
        ],
        "ramane_om": [
          "semnăturile și confirmările cu răspundere (proces-verbal, recepție)",
          "verificarea cantităților și a calității lucrării"
        ],
        "resurse": "Echipa din teren, un telefon și o jumătate de zi pentru a stabili câmpurile fișei.",
        "instrumente": "Un formular pe telefon (de exemplu Google Forms), o foaie de calcul, un asistent AI.",
        "dependente": "Echipa e de acord să completeze pe telefon și are semnal sau acces la rețea.",
        "riscuri": "Fișe completate neglijent sau întârziat. Se acoperă prin câmpuri obligatorii și prin verificare săptămânală. Datele angajaților se păstrează în regim GDPR.",
        "control": "Tu vezi fișele incomplete și hotărăști ce se corectează.",
        "primul_pas": "Cere echipei ca, o săptămână, să trimită pe un grup poza fiecărei fișe în aceeași zi.",
        "exemplu": null
      },
      "a_contracte": {
        "dep": "admin",
        "nume": "Contractele",
        "ajutor": "Pregătirea, trimiterea și urmărirea semnării contractelor, plus termenele de reînnoire. Pașii de primire a clientului sunt la «Primirea clienților noi».",
        "perioada": "luna",
        "intrebare_volum": "Câte contracte pregătești sau urmărești într-o lună obișnuită?",
        "unitate_sg": "contract",
        "unitate_pl": "contracte",
        "volume": [
          {
            "lo": 1,
            "hi": 2,
            "eticheta": "1-2"
          },
          {
            "lo": 3,
            "hi": 5,
            "eticheta": "3-5"
          },
          {
            "lo": 6,
            "hi": 10,
            "eticheta": "6-10"
          },
          {
            "lo": 11,
            "hi": 20,
            "eticheta": "11-20"
          },
          {
            "lo": 21,
            "hi": 40,
            "eticheta": "21-40"
          },
          {
            "lo": 41,
            "hi": 60,
            "eticheta": "Peste 40"
          }
        ],
        "reper_min": 40,
        "durate": [
          {
            "exact": 15,
            "eticheta": "Cam 15 minute"
          },
          {
            "exact": 25,
            "eticheta": "Cam 25 de minute"
          },
          {
            "exact": 40,
            "eticheta": "Cam 40 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          },
          {
            "exact": 90,
            "eticheta": "Cam o oră și jumătate"
          },
          {
            "exact": 150,
            "eticheta": "Cam 2 ore și jumătate"
          }
        ],
        "nume_automatizare": "Pregătirea și urmărirea contractelor",
        "azi": "Contractul se pornește dintr-un fișier vechi, se adaptează de mână și se trimite pe email. Termenele de reînnoire se țin minte sau stau într-un calendar.",
        "dupa": "Departamentul completează un șablon aprobat de avocat cu datele clientului, urmărește semnarea și pune termenele de reînnoire în calendar. Clauzele noi merg la avocat.",
        "face_ai": [
          "completează șablonul cu datele clientului",
          "trimite contractul spre semnare, după aprobare",
          "urmărește semnarea",
          "ține registrul de contracte și termenele"
        ],
        "ramane_om": [
          "clauzele noi sau negociate, validate de avocat",
          "semnătura"
        ],
        "resurse": "Un șablon verificat de un avocat și un om care ține registrul.",
        "instrumente": "Un șablon în Word sau Google Docs, un registru în foaie de calcul, un asistent AI.",
        "dependente": "Un șablon aprobat și datele clientului completate.",
        "riscuri": "Un contract cu o clauză greșită. Se acoperă prin șablon aprobat de avocat și prin aprobarea ta înainte de trimitere.",
        "control": "Nimic nu se semnează fără tine și fără avocat, unde e cazul.",
        "primul_pas": "Alege contractul pe care îl folosești cel mai des și marchează, într-o copie, părțile care se schimbă de la client la client.",
        "exemplu": null
      },
      "a_recrutare": {
        "dep": "admin",
        "nume": "Recrutarea (programări și mesaje)",
        "ajutor": "Anunțul, programarea interviurilor și mesajele către candidați. Alegerea candidaților rămâne la om; departamentul nu face triaj și nu dă punctaje.",
        "perioada": "luna",
        "intrebare_volum": "Câți candidați programezi sau cărora le scrii într-o lună obișnuită?",
        "unitate_sg": "candidat",
        "unitate_pl": "candidați",
        "volume": [
          {
            "lo": 1,
            "hi": 5,
            "eticheta": "1-5"
          },
          {
            "lo": 6,
            "hi": 15,
            "eticheta": "6-15"
          },
          {
            "lo": 16,
            "hi": 30,
            "eticheta": "16-30"
          },
          {
            "lo": 31,
            "hi": 60,
            "eticheta": "31-60"
          },
          {
            "lo": 61,
            "hi": 120,
            "eticheta": "61-120"
          },
          {
            "lo": 121,
            "hi": 200,
            "eticheta": "Peste 120"
          }
        ],
        "reper_min": 45,
        "durate": [
          {
            "exact": 15,
            "eticheta": "Cam 15 minute"
          },
          {
            "exact": 30,
            "eticheta": "Cam 30 de minute"
          },
          {
            "exact": 45,
            "eticheta": "Cam 45 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          },
          {
            "exact": 90,
            "eticheta": "Cam o oră și jumătate"
          },
          {
            "exact": 150,
            "eticheta": "Cam 2 ore și jumătate"
          }
        ],
        "nume_automatizare": "Programarea și mesajele către candidați",
        "azi": "Candidaturile vin pe mai multe canale, iar programarea interviurilor se face prin mesaje și apeluri, uneori în mai multe runde.",
        "dupa": "Departamentul pregătește anunțul, ține evidența candidaturilor, propune ore libere pentru interviu și trimite confirmările. Citirea CV-urilor și decizia rămân la tine.",
        "face_ai": [
          "pregătește anunțul și fișa postului",
          "ține evidența candidaturilor primite",
          "programează interviurile și trimite confirmările",
          "pregătește întrebări de interviu pe care le alegi tu"
        ],
        "ramane_om": [
          "citirea CV-urilor și alegerea candidaților",
          "interviul și decizia de angajare"
        ],
        "resurse": "Tu sau omul care conduce interviurile și o oră pentru fișa postului.",
        "instrumente": "Un calendar, email, o foaie de calcul, un asistent AI.",
        "dependente": "Fișa postului scrisă și un calendar cu orele de interviu.",
        "riscuri": "Triajul sau punctarea candidaților cu AI intră în categoria de risc ridicat din Regulamentul european privind AI, deci nu se face. Datele candidaților se păstrează în regim GDPR, pe durată limitată.",
        "control": "Nicio candidatură nu e respinsă de departament. Tu decizi fiecare pas.",
        "primul_pas": "Scrie într-o pagină ce trebuie să facă omul pe care îl cauți și ce îți trebuie ca să zici da.",
        "exemplu": null
      },
      "m_postari": {
        "dep": "marketing",
        "nume": "Postările",
        "ajutor": "Postările scurte pentru rețelele sociale: idee, text și programare. Articolele lungi sunt la «Articolele», iar imaginile la «Materialele grafice».",
        "perioada": "saptamana",
        "intrebare_volum": "Câte postări pregătești într-o săptămână obișnuită?",
        "unitate_sg": "postare",
        "unitate_pl": "postări",
        "volume": [
          {
            "lo": 1,
            "hi": 1,
            "eticheta": "1"
          },
          {
            "lo": 2,
            "hi": 3,
            "eticheta": "2-3"
          },
          {
            "lo": 4,
            "hi": 6,
            "eticheta": "4-6"
          },
          {
            "lo": 7,
            "hi": 10,
            "eticheta": "7-10"
          },
          {
            "lo": 11,
            "hi": 20,
            "eticheta": "11-20"
          },
          {
            "lo": 21,
            "hi": 30,
            "eticheta": "Peste 20"
          }
        ],
        "reper_min": 60,
        "durate": [
          {
            "exact": 20,
            "eticheta": "Cam 20 de minute"
          },
          {
            "exact": 40,
            "eticheta": "Cam 40 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          },
          {
            "exact": 90,
            "eticheta": "Cam o oră și jumătate"
          },
          {
            "exact": 120,
            "eticheta": "Cam 2 ore"
          },
          {
            "exact": 180,
            "eticheta": "Cam 3 ore"
          }
        ],
        "nume_automatizare": "Ideile, textele și programarea postărilor",
        "azi": "Ideea apare când ai o clipă liberă, textul se scrie de la zero, iar postarea iese când apuci. Calendarul se ține în cap sau într-o foaie.",
        "dupa": "Departamentul propune subiecte din ce se întâmplă în firmă, scrie ciornele în vocea ta și le așază într-un calendar. Tu alegi ce pleacă, iar programarea se face după aprobare.",
        "face_ai": [
          "propune subiecte din activitatea reală a firmei",
          "scrie ciornele în vocea ta",
          "adaptează aceeași idee pentru mai multe canale",
          "așază postările în calendar"
        ],
        "ramane_om": [
          "alegerea subiectelor și a poveștilor reale din firmă",
          "aprobarea fiecărei postări înainte de publicare"
        ],
        "resurse": "Tu pentru subiecte și aprobare, o oră pe săptămână. La început, o jumătate de zi pentru a scrie ghidul de ton.",
        "instrumente": "Un calendar în foaie de calcul, conturile de rețele sociale, un asistent AI.",
        "dependente": "Un ghid scurt de ton și subiecte din viața firmei.",
        "riscuri": "Texte generice care nu sună a tine și cifre fără sursă. Se acoperă prin ghidul de ton, prin verificarea cifrelor și prin aprobarea ta. Textele generate cu AI pentru informarea publicului cer, în anumite cazuri, menționarea lor.",
        "control": "Nimic nu se publică fără aprobarea ta. Rezultatele de vânzări sau vizualizări nu se garantează.",
        "primul_pas": "Scrie pe o foaie cinci lucruri banale din ziua de ieri a firmei. Fiecare poate deveni o postare.",
        "exemplu": {
          "id": "DIR-23",
          "text": "Estimare din proiectul nostru, nu de la un client plătitor: pentru 30 de postări pe lună, manual circa 20-35 de ore, cu sistemele noastre AI circa 5-9 ore de lucru plus 2-4 ore de procesare. Clasificare: estimată, nu măsurată pe clienți. În firma ta cifrele pot ieși altfel."
        }
      },
      "m_articole": {
        "dep": "marketing",
        "nume": "Articolele",
        "ajutor": "Articole de blog, buletine pe email sau postări lungi, de la idee la text final. Postările scurte sunt la «Postările».",
        "perioada": "luna",
        "intrebare_volum": "Câte articole sau buletine scrii într-o lună obișnuită?",
        "unitate_sg": "articol",
        "unitate_pl": "articole",
        "volume": [
          {
            "lo": 1,
            "hi": 1,
            "eticheta": "1"
          },
          {
            "lo": 2,
            "hi": 2,
            "eticheta": "2"
          },
          {
            "lo": 3,
            "hi": 4,
            "eticheta": "3-4"
          },
          {
            "lo": 5,
            "hi": 8,
            "eticheta": "5-8"
          },
          {
            "lo": 9,
            "hi": 15,
            "eticheta": "9-15"
          },
          {
            "lo": 16,
            "hi": 30,
            "eticheta": "Peste 15"
          }
        ],
        "reper_min": 180,
        "durate": [
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          },
          {
            "exact": 120,
            "eticheta": "Cam 2 ore"
          },
          {
            "exact": 180,
            "eticheta": "Cam 3 ore"
          },
          {
            "exact": 240,
            "eticheta": "Cam 4 ore"
          },
          {
            "exact": 360,
            "eticheta": "Cam 6 ore"
          },
          {
            "exact": 480,
            "eticheta": "Cam 8 ore"
          }
        ],
        "nume_automatizare": "Documentarea și scrierea articolelor",
        "azi": "Documentarea, schița și textul se fac în aceeași seară, iar articolul iese greu de plasat între alte treburi. Multe rămân începute.",
        "dupa": "Departamentul strânge sursele, propune o schiță, scrie prima versiune în vocea ta și marchează unde lipsește o sursă sau o poveste reală. Tu completezi ce știi doar tu și aprobi.",
        "face_ai": [
          "strânge sursele și le trece cu link",
          "propune schița articolului",
          "scrie prima versiune în vocea ta",
          "marchează afirmațiile care cer sursă"
        ],
        "ramane_om": [
          "experiența reală și poveștile din firmă",
          "aprobarea finală și orice cifră care intră în text"
        ],
        "resurse": "Tu pentru subiect, exemple din firmă și aprobare. Cam o oră per articol.",
        "instrumente": "Un editor de texte, platforma de blog sau de newsletter, un asistent AI.",
        "dependente": "Un ghid de ton și acces la platforma unde publici.",
        "riscuri": "Afirmații greșite sau fără sursă și un ton generic. Se acoperă prin sursele trecute lângă fiecare cifră și prin citirea ta. Trimiterea buletinelor către o listă cere acordul destinatarilor.",
        "control": "Nimic nu se publică și niciun email nu pleacă fără aprobarea ta.",
        "primul_pas": "Alege o întrebare pe care ți-o pun clienții des și scrie răspunsul în 10 rânduri. E un început de articol.",
        "exemplu": null
      },
      "m_anunturi": {
        "dep": "marketing",
        "nume": "Anunțurile și fișele de produs",
        "ajutor": "Anunțurile de pe portaluri și descrierile de produs din magazin sau de pe marketplace. Postările de pe rețele sunt la «Postările».",
        "perioada": "saptamana",
        "intrebare_volum": "Câte anunțuri sau fișe de produs scrii sau actualizezi într-o săptămână?",
        "unitate_sg": "anunț",
        "unitate_pl": "anunțuri",
        "volume": [
          {
            "lo": 1,
            "hi": 5,
            "eticheta": "1-5"
          },
          {
            "lo": 6,
            "hi": 15,
            "eticheta": "6-15"
          },
          {
            "lo": 16,
            "hi": 30,
            "eticheta": "16-30"
          },
          {
            "lo": 31,
            "hi": 60,
            "eticheta": "31-60"
          },
          {
            "lo": 61,
            "hi": 120,
            "eticheta": "61-120"
          },
          {
            "lo": 121,
            "hi": 200,
            "eticheta": "Peste 120"
          }
        ],
        "reper_min": 25,
        "durate": [
          {
            "exact": 10,
            "eticheta": "Cam 10 minute"
          },
          {
            "exact": 15,
            "eticheta": "Cam 15 minute"
          },
          {
            "exact": 25,
            "eticheta": "Cam 25 de minute"
          },
          {
            "exact": 40,
            "eticheta": "Cam 40 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          },
          {
            "exact": 90,
            "eticheta": "Cam o oră și jumătate"
          }
        ],
        "nume_automatizare": "Scrierea anunțurilor și a fișelor de produs",
        "azi": "Fiecare anunț sau fișă se scrie pe rând, cu date copiate din alte locuri. Actualizările de preț sau de disponibilitate se fac de mână, pe fiecare platformă.",
        "dupa": "Departamentul scrie descrierea din datele pe care i le dai (caracteristici, poze, preț) și o adaptează pentru fiecare platformă. Tu verifici datele tehnice înainte de publicare.",
        "face_ai": [
          "scrie descrierea din datele produsului sau proprietății",
          "o adaptează pentru fiecare platformă",
          "actualizează prețurile după lista ta",
          "semnalează câmpurile lipsă"
        ],
        "ramane_om": [
          "verificarea datelor tehnice (compoziție, siguranță, suprafață)",
          "prețul și poza de prezentare"
        ],
        "resurse": "Datele produselor într-un tabel și o oră pentru a stabili modelul de descriere.",
        "instrumente": "Un tabel cu produsele sau proprietățile, platformele de publicare, un asistent AI.",
        "dependente": "Date de produs corecte și complete.",
        "riscuri": "O caracteristică inventată de AI sau o informație învechită. Se acoperă prin lucru doar din datele tale și prin verificarea câmpurilor tehnice.",
        "control": "Nicio descriere nu se publică fără verificarea ta.",
        "primul_pas": "Alege un produs sau o proprietate și scrie într-un tabel toate datele reale care apar în anunț.",
        "exemplu": null
      },
      "m_reclame": {
        "dep": "marketing",
        "nume": "Reclamele",
        "ajutor": "Pregătirea textelor, imaginilor și variantelor pentru reclame plătite și citirea rezultatelor. Pornirea reclamelor și banii rămân la tine.",
        "perioada": "luna",
        "intrebare_volum": "Câte campanii sau reclame pregătești și urmărești într-o lună?",
        "unitate_sg": "campanie",
        "unitate_pl": "campanii",
        "volume": [
          {
            "lo": 1,
            "hi": 1,
            "eticheta": "1"
          },
          {
            "lo": 2,
            "hi": 3,
            "eticheta": "2-3"
          },
          {
            "lo": 4,
            "hi": 6,
            "eticheta": "4-6"
          },
          {
            "lo": 7,
            "hi": 12,
            "eticheta": "7-12"
          },
          {
            "lo": 13,
            "hi": 25,
            "eticheta": "13-25"
          },
          {
            "lo": 26,
            "hi": 40,
            "eticheta": "Peste 25"
          }
        ],
        "reper_min": 60,
        "durate": [
          {
            "exact": 20,
            "eticheta": "Cam 20 de minute"
          },
          {
            "exact": 40,
            "eticheta": "Cam 40 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          },
          {
            "exact": 90,
            "eticheta": "Cam o oră și jumătate"
          },
          {
            "exact": 150,
            "eticheta": "Cam 2 ore și jumătate"
          },
          {
            "exact": 240,
            "eticheta": "Cam 4 ore"
          }
        ],
        "nume_automatizare": "Pregătirea și citirea reclamelor",
        "azi": "Textele și imaginile se fac pe rând pentru fiecare reclamă, iar rezultatele se citesc din platformă când ai timp.",
        "dupa": "Departamentul pregătește mai multe variante de text și de imagine, iar săptămânal îți arată ce a mers și ce a costat. Tu pornești reclamele și stabilești bugetul.",
        "face_ai": [
          "pregătește variante de text și imagine",
          "adaptează reclama pentru fiecare platformă",
          "citește rezultatele și le explică pe scurt",
          "propune ce să oprești sau să testezi"
        ],
        "ramane_om": [
          "bugetul și pornirea reclamelor",
          "aprobarea fiecărei reclame"
        ],
        "resurse": "Tu pentru buget și aprobare și accesul la contul de reclame (în citire).",
        "instrumente": "Contul de reclame (de exemplu Meta sau Google), un asistent AI.",
        "dependente": "Un obiectiv clar al campaniei și acces la rezultate.",
        "riscuri": "Bani cheltuiți fără rezultat. Nicio reclamă nu garantează vânzări sau poziții. Se acoperă prin buget mic de test și prin oprirea ta când rezultatele nu vin.",
        "control": "Departamentul nu are acces la bani. Tu pornești fiecare reclamă și vezi costul zilnic.",
        "primul_pas": "Scrie cât ai cheltuit pe reclame în ultimele trei luni și ce ai primit pentru bani, chiar și aproximativ.",
        "exemplu": null
      },
      "d_materiale": {
        "dep": "design",
        "nume": "Materialele grafice",
        "ajutor": "Imagini pentru postări, bannere, prezentări și PDF-uri în culorile și fonturile firmei. Clipurile video sunt la «Clipurile».",
        "perioada": "luna",
        "intrebare_volum": "Câte materiale grafice pregătești sau comanzi într-o lună?",
        "unitate_sg": "material",
        "unitate_pl": "materiale",
        "volume": [
          {
            "lo": 1,
            "hi": 3,
            "eticheta": "1-3"
          },
          {
            "lo": 4,
            "hi": 8,
            "eticheta": "4-8"
          },
          {
            "lo": 9,
            "hi": 15,
            "eticheta": "9-15"
          },
          {
            "lo": 16,
            "hi": 30,
            "eticheta": "16-30"
          },
          {
            "lo": 31,
            "hi": 60,
            "eticheta": "31-60"
          },
          {
            "lo": 61,
            "hi": 100,
            "eticheta": "Peste 60"
          }
        ],
        "reper_min": 60,
        "durate": [
          {
            "exact": 20,
            "eticheta": "Cam 20 de minute"
          },
          {
            "exact": 40,
            "eticheta": "Cam 40 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          },
          {
            "exact": 90,
            "eticheta": "Cam o oră și jumătate"
          },
          {
            "exact": 150,
            "eticheta": "Cam 2 ore și jumătate"
          },
          {
            "exact": 240,
            "eticheta": "Cam 4 ore"
          }
        ],
        "nume_automatizare": "Imagini, prezentări și PDF-uri în brandul tău",
        "azi": "Materialele se fac în Canva sau la un designer, iar fiecare modificare cere timp. Aceeași imagine se reface pentru fiecare canal.",
        "dupa": "Departamentul produce materialul după culorile și fonturile tale, în formatele cerute de fiecare canal. Îți arată variante, iar tu alegi.",
        "face_ai": [
          "produce imaginea sau prezentarea în brandul tău",
          "adaptează formatul pentru fiecare canal",
          "pregătește variante între care alegi",
          "verifică culorile și fonturile față de ghidul de brand"
        ],
        "ramane_om": [
          "direcția creativă și alegerea variantei",
          "imaginile cu oameni sau produse reale, verificate de tine"
        ],
        "resurse": "Ghidul de brand (culori, fonturi, logo) și 2-3 exemple de materiale care ți-au plăcut.",
        "instrumente": "Canva sau alt editor, un asistent AI pentru imagini și text.",
        "dependente": "Fișiere sursă (logo, poze, fonturi) și drepturi de folosire pentru ele.",
        "riscuri": "Imaginile generate pot avea erori de detaliu sau de text. Se verifică una câte una. Se respectă drepturile de autor și licențele.",
        "control": "Fiecare material trece prin aprobarea ta înainte să iasă din firmă.",
        "primul_pas": "Strânge într-un singur folder logo-ul, culorile și fonturile firmei. Fără ele, nimeni nu poate lucra în brandul tău.",
        "exemplu": null
      },
      "f_clipuri": {
        "dep": "video",
        "nume": "Clipurile",
        "ajutor": "Montajul, subtitrările și clipurile scurte făcute din filmările tale. Imaginile statice și prezentările sunt la «Materialele grafice».",
        "perioada": "luna",
        "intrebare_volum": "Câte clipuri montezi sau dai la montat într-o lună?",
        "unitate_sg": "clip",
        "unitate_pl": "clipuri",
        "volume": [
          {
            "lo": 1,
            "hi": 2,
            "eticheta": "1-2"
          },
          {
            "lo": 3,
            "hi": 5,
            "eticheta": "3-5"
          },
          {
            "lo": 6,
            "hi": 10,
            "eticheta": "6-10"
          },
          {
            "lo": 11,
            "hi": 20,
            "eticheta": "11-20"
          },
          {
            "lo": 21,
            "hi": 40,
            "eticheta": "21-40"
          },
          {
            "lo": 41,
            "hi": 60,
            "eticheta": "Peste 40"
          }
        ],
        "reper_min": 120,
        "durate": [
          {
            "exact": 30,
            "eticheta": "Cam 30 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          },
          {
            "exact": 120,
            "eticheta": "Cam 2 ore"
          },
          {
            "exact": 180,
            "eticheta": "Cam 3 ore"
          },
          {
            "exact": 300,
            "eticheta": "Cam 5 ore"
          },
          {
            "exact": 480,
            "eticheta": "Cam 8 ore"
          }
        ],
        "nume_automatizare": "Montajul și subtitrările clipurilor",
        "azi": "Filmarea stă pe telefon sau pe disc până se face timp pentru montaj. Tăieturile, subtitrările și formatele se fac manual, pe fiecare clip.",
        "dupa": "Departamentul transcrie filmarea, propune tăieturile și subtitrările și poate scoate clipuri scurte din cele lungi. Tu vezi o listă cu tăieturile și aprobi versiunea finală.",
        "face_ai": [
          "transcrie filmarea în română",
          "propune tăieturile și curăță pauzele",
          "pregătește subtitrările",
          "propune clipuri scurte dintr-un video lung"
        ],
        "ramane_om": [
          "filmarea",
          "verificarea subtitrărilor și aprobarea clipului"
        ],
        "resurse": "Filmări cu sunet clar și o persoană care verifică rezultatul. O jumătate de zi pentru a stabili stilul.",
        "instrumente": "Un editor video, un program de transcriere, un asistent AI.",
        "dependente": "Filmări cu voce clară și reguli de stil (fonturi, culori, ritm).",
        "riscuri": "Transcrierea în română poate greși, deci subtitrările se verifică. Greșelile de rostire nu dispar fără refilmare. Timpul câștigat nu e garantat.",
        "control": "Poți opri un lot sau reface o tăietură oricând. Nimic nu se publică fără aprobarea ta.",
        "primul_pas": "Alege un clip filmat și neterminat și notează ce lipsește ca să iasă: tăieturi, subtitrări, titlu.",
        "exemplu": {
          "id": "DIR-18",
          "text": "Estimare din proiectul nostru, nu de la un client plătitor: pentru un Reel de 30-60 de secunde, manual circa 45-90 de minute, cu sistemele noastre AI circa 15-30 de minute de lucru plus 3-8 minute de procesare. Clasificare: estimată, nemăsurată pe clienți. Timpul din firma ta poate ieși altfel."
        }
      },
      "r_concurenta": {
        "dep": "research",
        "nume": "Urmărirea pieței și a concurenței",
        "ajutor": "Ce fac concurenții: prețuri, oferte, mesaje, pagini noi, plus ce spun clienții în recenzii. Produsele noi pe care vrei să le lansezi sunt la «Produsele și materialele noi».",
        "perioada": "luna",
        "intrebare_volum": "Câte cercetări sau verificări de piață faci într-o lună?",
        "unitate_sg": "cercetare",
        "unitate_pl": "cercetări",
        "volume": [
          {
            "lo": 1,
            "hi": 1,
            "eticheta": "1"
          },
          {
            "lo": 2,
            "hi": 3,
            "eticheta": "2-3"
          },
          {
            "lo": 4,
            "hi": 6,
            "eticheta": "4-6"
          },
          {
            "lo": 7,
            "hi": 12,
            "eticheta": "7-12"
          },
          {
            "lo": 13,
            "hi": 25,
            "eticheta": "13-25"
          },
          {
            "lo": 26,
            "hi": 40,
            "eticheta": "Peste 25"
          }
        ],
        "reper_min": 60,
        "durate": [
          {
            "exact": 20,
            "eticheta": "Cam 20 de minute"
          },
          {
            "exact": 40,
            "eticheta": "Cam 40 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          },
          {
            "exact": 90,
            "eticheta": "Cam o oră și jumătate"
          },
          {
            "exact": 150,
            "eticheta": "Cam 2 ore și jumătate"
          },
          {
            "exact": 240,
            "eticheta": "Cam 4 ore"
          }
        ],
        "nume_automatizare": "Adunarea informațiilor despre piață",
        "azi": "Te uiți pe site-urile concurenților când ai un moment sau când un client pomenește un preț. Ce afli rămâne în cap sau în câteva capturi.",
        "dupa": "Departamentul urmărește sursele publice alese de tine și îți trimite un raport cu ce s-a schimbat, cu link și dată la fiecare informație. Faptele sunt separate de ipoteze.",
        "face_ai": [
          "urmărește site-urile și paginile concurenților",
          "notează schimbările de preț și de ofertă",
          "adună ce spun clienții în recenzii",
          "scrie un raport scurt cu surse"
        ],
        "ramane_om": [
          "judecata: ce faci cu ce ai aflat",
          "verificarea cifrelor care intră într-o decizie de bani"
        ],
        "resurse": "O listă cu 3-5 concurenți și o oră pentru a stabili ce vrei să afli.",
        "instrumente": "Căutări publice, o foaie de calcul, un asistent AI.",
        "dependente": "Lista concurenților și a subiectelor urmărite.",
        "riscuri": "AI-ul poate trata un zvon ca pe o sursă oficială. Se acoperă prin link și dată la fiecare afirmație și prin verificarea cifrelor importante. Doar informații publice.",
        "control": "Orice cifră care ajunge într-o decizie sau într-un material public trece prin verificarea ta.",
        "primul_pas": "Alege trei concurenți și notează, într-o foaie, prețurile și ofertele lor de azi, cu data.",
        "exemplu": null
      },
      "p_materiale": {
        "dep": "produse",
        "nume": "Produsele și materialele noi",
        "ajutor": "Pregătirea unui serviciu, curs, ghid sau pachet nou: structură, texte, materiale. Ofertele către un client sunt la «Ofertele și devizele».",
        "perioada": "luna",
        "intrebare_volum": "Câte materiale noi pregătești într-o lună (lecții, ghiduri, pachete, fișe)?",
        "unitate_sg": "material nou",
        "unitate_pl": "materiale noi",
        "volume": [
          {
            "lo": 1,
            "hi": 1,
            "eticheta": "1"
          },
          {
            "lo": 2,
            "hi": 2,
            "eticheta": "2"
          },
          {
            "lo": 3,
            "hi": 4,
            "eticheta": "3-4"
          },
          {
            "lo": 5,
            "hi": 8,
            "eticheta": "5-8"
          },
          {
            "lo": 9,
            "hi": 15,
            "eticheta": "9-15"
          },
          {
            "lo": 16,
            "hi": 30,
            "eticheta": "Peste 15"
          }
        ],
        "reper_min": 180,
        "durate": [
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          },
          {
            "exact": 120,
            "eticheta": "Cam 2 ore"
          },
          {
            "exact": 180,
            "eticheta": "Cam 3 ore"
          },
          {
            "exact": 240,
            "eticheta": "Cam 4 ore"
          },
          {
            "exact": 360,
            "eticheta": "Cam 6 ore"
          },
          {
            "exact": 600,
            "eticheta": "Cam 10 ore"
          }
        ],
        "nume_automatizare": "Structurarea și scrierea materialelor noi",
        "azi": "Ideile noi se notează undeva și rămân acolo. Un ghid sau un pachet nou cere zile libere, pe care rar le ai.",
        "dupa": "Departamentul pornește de la ideea ta și pregătește structura, textele și materialele de lucru. Tu pui experiența ta reală în ele și hotărăști dacă se lansează.",
        "face_ai": [
          "propune structura materialului sau a pachetului",
          "scrie prima versiune a textelor",
          "pregătește liste de verificare și întrebări frecvente",
          "marchează ce trebuie completat din experiența ta"
        ],
        "ramane_om": [
          "experiența ta reală pusă în material",
          "hotărârea de a lansa și prețul"
        ],
        "resurse": "Tu, pentru conținutul care vine din experiență, câteva ore pe material.",
        "instrumente": "Un editor de texte, o platformă pentru curs sau pentru livrare, un asistent AI.",
        "dependente": "O idee clară, un public definit și timp pentru conținutul care vine doar de la tine.",
        "riscuri": "Material superficial, fără experiența ta. Se acoperă prin completarea ta și prin testarea cu primii utilizatori. Nu se garantează că un produs se vinde.",
        "control": "Nimic nu se lansează fără aprobarea ta. Prețul îl stabilești tu.",
        "primul_pas": "Scrie într-o pagină ideea amânată: pentru cine e, ce problemă are omul, ce ai tu în plus față de alții.",
        "exemplu": null
      },
      "q_verificare": {
        "dep": "calitate",
        "nume": "Verificarea înainte să plece",
        "ajutor": "Citirea și verificarea a ceea ce iese din firmă (oferte, postări, facturi, răspunsuri) înainte de trimitere. Aprobarea ta finală rămâne.",
        "perioada": "saptamana",
        "intrebare_volum": "Câte materiale verifici într-o săptămână, înainte să plece din firmă?",
        "unitate_sg": "material verificat",
        "unitate_pl": "materiale verificate",
        "volume": [
          {
            "lo": 1,
            "hi": 5,
            "eticheta": "1-5"
          },
          {
            "lo": 6,
            "hi": 15,
            "eticheta": "6-15"
          },
          {
            "lo": 16,
            "hi": 30,
            "eticheta": "16-30"
          },
          {
            "lo": 31,
            "hi": 60,
            "eticheta": "31-60"
          },
          {
            "lo": 61,
            "hi": 120,
            "eticheta": "61-120"
          },
          {
            "lo": 121,
            "hi": 180,
            "eticheta": "Peste 120"
          }
        ],
        "reper_min": 15,
        "durate": [
          {
            "exact": 5,
            "eticheta": "Cam 5 minute"
          },
          {
            "exact": 10,
            "eticheta": "Cam 10 minute"
          },
          {
            "exact": 15,
            "eticheta": "Cam 15 minute"
          },
          {
            "exact": 25,
            "eticheta": "Cam 25 de minute"
          },
          {
            "exact": 40,
            "eticheta": "Cam 40 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          }
        ],
        "nume_automatizare": "Verificarea înaintea trimiterii",
        "azi": "Cineva citește o ofertă, o postare sau o factură înainte de trimitere, de obicei tu, când ai timp. Greșelile se văd uneori abia după ce au plecat.",
        "dupa": "Regulile tale (cuvinte interzise, cifre care cer sursă, formate, date personale) se aplică automat fiecărui material. Ce nu trece se oprește, cu motivul scris.",
        "face_ai": [
          "aplică regulile tale fiecărui material",
          "caută contradicții între ofertă, factură și mesaj",
          "verifică dacă fiecare cifră are sursă",
          "oprește materialul și spune motivul"
        ],
        "ramane_om": [
          "regulile, pe care le scrii tu",
          "excepțiile și verdictele nesigure"
        ],
        "resurse": "O jumătate de zi pentru a scrie regulile firmei: ce nu are voie să iasă, ce cifre cer sursă.",
        "instrumente": "Liste de verificare, reguli fixe, un asistent AI separat care citește materialul a doua oară.",
        "dependente": "Reguli scrise despre ce e permis și ce nu.",
        "riscuri": "Nicio verificare nu elimină toate greșelile, iar un agent poate avea aceleași puncte oarbe ca cel verificat. De aceea regulile fixe și omul rămân în flux. Conformitatea juridică sau fiscală o confirmă un specialist.",
        "control": "Tu primești lista a ceea ce s-a oprit și de ce. Orice excepție de la reguli o aprobi tu.",
        "primul_pas": "Scrie cinci greșeli care s-au întâmplat sau aproape s-au întâmplat în firmă. Din ele pornește lista de verificare.",
        "exemplu": {
          "id": "RST-19",
          "text": "Exemplu din proiectele noastre (RESET), nu de la un client plătitor: textele care încalcă regulile scrise dinainte, de exemplu limita de cuvinte sau un final fără scop, sunt oprite automat înainte de publicare. Clasificare: declarată. Verificarea privește forma textului, nu adevărul faptelor."
        }
      },
      "b_documente_clienti": {
        "dep": "clienti",
        "nume": "Documentele primite de la clienți",
        "ajutor": "Strânsul actelor de la clienți, reamintirile pentru ce lipsește și clasarea lor. Trecerea în evidență e la «Înregistrările în evidență».",
        "perioada": "luna",
        "intrebare_volum": "Câte documente primești de la clienți într-o lună obișnuită?",
        "unitate_sg": "document de la client",
        "unitate_pl": "documente de la clienți",
        "volume": [
          {
            "lo": 1,
            "hi": 50,
            "eticheta": "1-50"
          },
          {
            "lo": 51,
            "hi": 150,
            "eticheta": "51-150"
          },
          {
            "lo": 151,
            "hi": 400,
            "eticheta": "151-400"
          },
          {
            "lo": 401,
            "hi": 1000,
            "eticheta": "401-1.000"
          },
          {
            "lo": 1001,
            "hi": 2500,
            "eticheta": "1.001-2.500"
          },
          {
            "lo": 2501,
            "hi": 3500,
            "eticheta": "Peste 2.500"
          }
        ],
        "reper_min": 3,
        "durate": [
          {
            "exact": 1,
            "eticheta": "Cam un minut"
          },
          {
            "exact": 2,
            "eticheta": "Cam 2 minute"
          },
          {
            "exact": 3,
            "eticheta": "Cam 3 minute"
          },
          {
            "exact": 5,
            "eticheta": "Cam 5 minute"
          },
          {
            "exact": 8,
            "eticheta": "Cam 8 minute"
          },
          {
            "exact": 12,
            "eticheta": "Cam 12 minute"
          }
        ],
        "nume_automatizare": "Strângerea și clasarea documentelor de la clienți",
        "azi": "Documentele vin pe email, pe WhatsApp, pe hârtie sau în foldere diferite. Cineva întreabă fiecare client ce lipsește și le pune la locul lor.",
        "dupa": "Departamentul adună documentele într-un singur loc, recunoaște tipul și clientul, trimite reamintiri pentru ce lipsește și îți arată o listă pe client. Tu decizi ce se cere mai departe.",
        "face_ai": [
          "primește documentele de pe email și dintr-un folder comun",
          "recunoaște clientul și tipul documentului",
          "trimite reamintiri blânde pentru ce lipsește",
          "ține o listă cu ce a venit și ce mai așteptăm"
        ],
        "ramane_om": [
          "orice document neclar sau neobișnuit",
          "discuția cu clientul care nu trimite"
        ],
        "resurse": "O persoană care stabilește unde trebuie să ajungă documentele și ce se cere lunar fiecărui client.",
        "instrumente": "Un folder partajat pe client, un email dedicat și un asistent AI care citește documentele.",
        "dependente": "Un singur loc unde ajung toate documentele și o listă cu ce trebuie să trimită fiecare client.",
        "riscuri": "Un document pus la clientul nepotrivit. Datele clienților sunt confidențiale, deci se lucrează doar în instrumente cu contract de prelucrare a datelor (GDPR), de confirmat cu un avocat.",
        "control": "Tu aprobi ce reamintiri pleacă. Documentele se verifică pe un eșantion înainte de înregistrare.",
        "primul_pas": "Creează o adresă de email sau un folder unic pe client și spune-le clienților că de acum documentele se trimit acolo.",
        "exemplu": null
      },
      "b_inregistrari": {
        "dep": "admin",
        "nume": "Înregistrările în evidență",
        "ajutor": "Trecerea documentelor în programul de contabilitate sau în dosarul clientului. Strânsul lor de la clienți e la «Documentele primite de la clienți».",
        "perioada": "luna",
        "intrebare_volum": "Câte înregistrări sau trecerea de documente în evidență faci într-o lună obișnuită?",
        "unitate_sg": "înregistrare",
        "unitate_pl": "înregistrări",
        "volume": [
          {
            "lo": 1,
            "hi": 100,
            "eticheta": "1-100"
          },
          {
            "lo": 101,
            "hi": 300,
            "eticheta": "101-300"
          },
          {
            "lo": 301,
            "hi": 800,
            "eticheta": "301-800"
          },
          {
            "lo": 801,
            "hi": 2000,
            "eticheta": "801-2.000"
          },
          {
            "lo": 2001,
            "hi": 5000,
            "eticheta": "2.001-5.000"
          },
          {
            "lo": 5001,
            "hi": 7000,
            "eticheta": "Peste 5.000"
          }
        ],
        "reper_min": 2,
        "durate": [
          {
            "exact": 1,
            "eticheta": "Cam un minut"
          },
          {
            "exact": 2,
            "eticheta": "Cam 2 minute"
          },
          {
            "exact": 3,
            "eticheta": "Cam 3 minute"
          },
          {
            "exact": 5,
            "eticheta": "Cam 5 minute"
          },
          {
            "exact": 8,
            "eticheta": "Cam 8 minute"
          },
          {
            "exact": 12,
            "eticheta": "Cam 12 minute"
          }
        ],
        "nume_automatizare": "Pregătirea înregistrărilor din documente",
        "azi": "Fiecare document se citește și se trece de mână în program: furnizor, sumă, dată, cont. Greșelile se descoperă la închiderea lunii.",
        "dupa": "Departamentul citește documentul, completează câmpurile (furnizor, sumă, dată, cont propus) și îți arată o listă de verificat. Tu sau colegul validați înainte să intre în evidență.",
        "face_ai": [
          "citește documentele PDF sau e-Factura",
          "propune furnizor, sumă, dată și cont",
          "semnalează dublurile și diferențele",
          "pregătește lista pentru validare"
        ],
        "ramane_om": [
          "validarea înregistrării",
          "orice caz care nu se potrivește tiparelor"
        ],
        "resurse": "Omul care înregistrează azi, pentru a valida primele loturi.",
        "instrumente": "Programul tău de contabilitate sau de evidență, SPV pentru e-Factura și un asistent AI care citește documentele.",
        "dependente": "Documentele într-un singur loc și un plan de conturi stabil.",
        "riscuri": "Un cont propus greșit sau o sumă citită greșit. Se acoperă prin validare pe fiecare lot, la început, și pe un eșantion după aceea. Datele clienților se prelucrează în regim GDPR.",
        "control": "Nimic nu intră în evidență fără validarea ta sau a colegului.",
        "primul_pas": "Alege un client cu documente simple și numără, o săptămână, câte înregistrări faci pentru el și cât durează fiecare.",
        "exemplu": null
      },
      "b_declaratii": {
        "dep": "admin",
        "nume": "Declarațiile și termenele",
        "ajutor": "Pregătirea, verificarea și depunerea declarațiilor sau a dosarelor, plus urmărirea termenelor.",
        "perioada": "luna",
        "intrebare_volum": "Câte declarații sau dosare pregătești într-o lună obișnuită?",
        "unitate_sg": "declarație sau dosar",
        "unitate_pl": "declarații sau dosare",
        "volume": [
          {
            "lo": 1,
            "hi": 5,
            "eticheta": "1-5"
          },
          {
            "lo": 6,
            "hi": 15,
            "eticheta": "6-15"
          },
          {
            "lo": 16,
            "hi": 40,
            "eticheta": "16-40"
          },
          {
            "lo": 41,
            "hi": 100,
            "eticheta": "41-100"
          },
          {
            "lo": 101,
            "hi": 250,
            "eticheta": "101-250"
          },
          {
            "lo": 251,
            "hi": 350,
            "eticheta": "Peste 250"
          }
        ],
        "reper_min": 20,
        "durate": [
          {
            "exact": 10,
            "eticheta": "Cam 10 minute"
          },
          {
            "exact": 15,
            "eticheta": "Cam 15 minute"
          },
          {
            "exact": 20,
            "eticheta": "Cam 20 de minute"
          },
          {
            "exact": 30,
            "eticheta": "Cam 30 de minute"
          },
          {
            "exact": 45,
            "eticheta": "Cam 45 de minute"
          },
          {
            "exact": 60,
            "eticheta": "Cam o oră"
          }
        ],
        "nume_automatizare": "Pregătirea declarațiilor și urmărirea termenelor",
        "azi": "Datele se adună din mai multe locuri, declarația se completează de mână și termenele stau într-un calendar sau în capul cuiva.",
        "dupa": "Departamentul adună datele din evidență, completează declarația ca ciornă, semnalează ce nu se potrivește și reamintește termenele. Tu verifici și depui.",
        "face_ai": [
          "adună datele necesare din evidență",
          "completează ciorna declarației",
          "semnalează diferențele față de luna trecută",
          "reamintește termenele fiecărui client"
        ],
        "ramane_om": [
          "verificarea finală și depunerea",
          "orice interpretare fiscală sau juridică"
        ],
        "resurse": "Omul care depune azi declarațiile, pentru a verifica ciornele primelor luni.",
        "instrumente": "Programul tău de contabilitate, SPV, un calendar al termenelor și un asistent AI pentru ciorne.",
        "dependente": "Evidența la zi și o listă clară a termenelor pe client.",
        "riscuri": "O sumă pusă greșit sau un termen ratat. Se acoperă prin verificare înainte de depunere și prin reamintiri duble. Interpretarea fiscală sau juridică rămâne la om.",
        "control": "Nimic nu se depune fără verificarea ta.",
        "primul_pas": "Scrie într-o foaie toate termenele unui client pe un an și cine răspunde de fiecare.",
        "exemplu": null
      },
      "b_salarii": {
        "dep": "admin",
        "nume": "Salariile și statele de plată",
        "ajutor": "Pontajul, calculul salariilor, statele de plată și declarațiile legate de ele.",
        "perioada": "luna",
        "intrebare_volum": "Pentru câți angajați pregătești salariile într-o lună obișnuită?",
        "unitate_sg": "angajat",
        "unitate_pl": "angajați",
        "volume": [
          {
            "lo": 1,
            "hi": 10,
            "eticheta": "1-10"
          },
          {
            "lo": 11,
            "hi": 30,
            "eticheta": "11-30"
          },
          {
            "lo": 31,
            "hi": 80,
            "eticheta": "31-80"
          },
          {
            "lo": 81,
            "hi": 200,
            "eticheta": "81-200"
          },
          {
            "lo": 201,
            "hi": 500,
            "eticheta": "201-500"
          },
          {
            "lo": 501,
            "hi": 700,
            "eticheta": "Peste 500"
          }
        ],
        "reper_min": 6,
        "durate": [
          {
            "exact": 3,
            "eticheta": "Cam 3 minute"
          },
          {
            "exact": 5,
            "eticheta": "Cam 5 minute"
          },
          {
            "exact": 6,
            "eticheta": "Cam 6 minute"
          },
          {
            "exact": 10,
            "eticheta": "Cam 10 minute"
          },
          {
            "exact": 15,
            "eticheta": "Cam 15 minute"
          },
          {
            "exact": 25,
            "eticheta": "Cam 25 de minute"
          }
        ],
        "nume_automatizare": "Pregătirea statelor de plată",
        "azi": "Pontajele vin pe hârtie sau pe mesaje, se trec de mână în program, iar diferențele se găsesc după ce statele sunt făcute.",
        "dupa": "Departamentul adună pontajele, calculează propunerea de salariu, semnalează diferențele față de luna trecută și pregătește statele. Tu verifici și aprobi.",
        "face_ai": [
          "adună pontajele din sursele existente",
          "semnalează diferențele față de luna trecută",
          "pregătește ciorna statelor",
          "reamintește termenele de depunere"
        ],
        "ramane_om": [
          "aprobarea statelor",
          "situațiile speciale (concedii medicale, încetări, litigii)"
        ],
        "resurse": "Omul care face salariile azi, pentru verificarea primelor luni.",
        "instrumente": "Programul de salarizare pe care îl folosești, un formular de pontaj și un asistent AI pentru ciorne.",
        "dependente": "Pontaje strânse la aceeași dată, în același format.",
        "riscuri": "Un calcul greșit afectează oameni reali, deci fiecare stat se verifică înainte de plată. Datele salariale sunt personale și se prelucrează în regim GDPR.",
        "control": "Statele de plată nu pleacă fără aprobarea ta.",
        "primul_pas": "Cere pontajele toate în același format și la aceeași dată în fiecare lună.",
        "exemplu": null
      },
      "k_coordonare": {
        "dep": "coordonare",
        "nume": "Coordonarea echipei",
        "ajutor": "Timpul în care împarți sarcini, întrebi unde a ajuns ceva, aduni rapoarte și răspunzi la «cum facem?». Decizia propriu-zisă și direcția firmei nu intră aici.",
        "perioada": "saptamana",
        "intrebare_volum": "Câte ore pe săptămână împarți sarcini și întrebi unde a ajuns fiecare lucru?",
        "unitate_sg": "oră",
        "unitate_pl": "ore",
        "volum_in_ore": true,
        "volume": [
          {
            "lo": 1,
            "hi": 2,
            "eticheta": "1-2"
          },
          {
            "lo": 3,
            "hi": 5,
            "eticheta": "3-5"
          },
          {
            "lo": 6,
            "hi": 10,
            "eticheta": "6-10"
          },
          {
            "lo": 11,
            "hi": 15,
            "eticheta": "11-15"
          },
          {
            "lo": 16,
            "hi": 20,
            "eticheta": "16-20"
          },
          {
            "lo": 21,
            "hi": 30,
            "eticheta": "Peste 20"
          }
        ],
        "reper_min": null,
        "durate": [],
        "nume_automatizare": "Distribuirea sarcinilor și raportul de dimineață",
        "azi": "Sarcinile se împart pe telefon, pe WhatsApp sau la birou, iar starea lor se află când întrebi. Ce se blochează se vede târziu.",
        "dupa": "Fiecare sarcină are responsabil, termen și stare într-un loc comun. Dimineața primești o pagină cu ce s-a făcut, ce s-a blocat și ce așteaptă decizia ta.",
        "face_ai": [
          "împarte obiectivele în sarcini cu responsabil și termen",
          "urmărește starea sarcinilor",
          "semnalează blocajele și restanțele",
          "pregătește raportul de dimineață"
        ],
        "ramane_om": [
          "prioritățile și deciziile",
          "orice conversație care ține de oameni (motivare, conflicte)"
        ],
        "resurse": "Un loc comun pentru sarcini (chiar și o foaie de calcul) și acordul echipei să-l folosească.",
        "instrumente": "O foaie de calcul sau o aplicație de sarcini, un asistent AI.",
        "dependente": "Echipa trece starea sarcinilor în locul comun. Fără asta, nimic nu se poate urmări.",
        "riscuri": "Echipa nu folosește locul comun și raportul arată o imagine incompletă. Se acoperă prin reguli simple și prin începutul cu o singură echipă sau un singur proiect.",
        "control": "Departamentul nu are autonomie pe care nu i-ai dat-o. Tu stabilești ce rulează singur și ce cere aprobare.",
        "primul_pas": "Scrie într-o foaie sarcinile din această săptămână, cu responsabil și termen, și arată-o echipei luni dimineață.",
        "exemplu": null
      }
    },
    "oportunitati": {
      "serviciu_nou": {
        "dep": "strategie",
        "nume": "Un serviciu sau o ofertă nouă",
        "ce_face_departamentul": "Compară două-trei variante de ofertă și calculează scenarii prudente. Pregătește apoi planul de lansare, cu pași și termene.",
        "ce_ramane_la_tine": "Alegerea variantei, prețul și ce promiți clienților.",
        "primul_pas": "Scrie într-o pagină serviciul nou: pentru cine e și ce problemă are omul căruia i-l vinzi.",
        "livrabil": "O comparație de variante de ofertă, cu scenarii. Vine cu un plan de lansare pe 30 de zile, pe care îl poți aproba sau schimba."
      },
      "produs_digital": {
        "dep": "produse",
        "nume": "Un produs digital (curs, ghid, șablon)",
        "ce_face_departamentul": "Structurează materialul, scrie prima versiune a lecțiilor sau a ghidului și pregătește o pagină de test.",
        "ce_ramane_la_tine": "Experiența ta reală pusă în material, prețul și hotărârea de a lansa.",
        "primul_pas": "Notează cele zece întrebări pe care ți le pun cel mai des clienții. Din ele pornește structura.",
        "livrabil": "Un plan de produs cu structură pe module, o primă versiune a textelor și o pagină de test."
      },
      "piata_noua": {
        "dep": "research",
        "nume": "O piață sau un oraș nou",
        "ce_face_departamentul": "Adună din surse publice concurenții, prețurile și cererea din piața nouă. Le compară cu ce ai azi, cu sursă la fiecare informație.",
        "ce_ramane_la_tine": "Decizia de a intra pe piață și verificarea cifrelor care țin de bani.",
        "primul_pas": "Alege o singură piață sau un singur oraș și scrie ce vrei să afli despre el în trei întrebări.",
        "livrabil": "Un raport comparativ cu surse, cu faptele separate de ipoteze, și o listă de întrebări rămase deschise."
      },
      "site": {
        "dep": "design",
        "nume": "Un site nou sau refăcut",
        "ce_face_departamentul": "Pregătește structura paginilor, textele și imaginile în brandul tău, cu o versiune de verificare pe care o poți apăsa.",
        "ce_ramane_la_tine": "Direcția creativă, alegerea variantei și publicarea.",
        "primul_pas": "Strânge trei site-uri care îți plac și notează ce anume îți place la fiecare.",
        "livrabil": "O structură de site cu texte și imagini, într-o versiune de test pregătită pentru verificare."
      },
      "campanii": {
        "dep": "marketing",
        "nume": "O campanie de promovare",
        "ce_face_departamentul": "Pregătește mesajul, calendarul, textele și variantele de test, apoi le adaptează pentru fiecare canal.",
        "ce_ramane_la_tine": "Oferta, bugetul și pornirea campaniei.",
        "primul_pas": "Scrie într-o frază ce vrei să se întâmple după campanie, de exemplu câte cereri noi vrei.",
        "livrabil": "Un brief de campanie cu mesaj, calendar și texte, gata de aprobat."
      },
      "video": {
        "dep": "video",
        "nume": "Clipuri video",
        "ce_face_departamentul": "Transcrie filmarea, propune tăieturile și subtitrările și poate scoate clipuri scurte din cele lungi, pentru verificare.",
        "ce_ramane_la_tine": "Filmarea, verificarea subtitrărilor și aprobarea clipului.",
        "primul_pas": "Filmează cu telefonul un singur răspuns de un minut la o întrebare des întâlnită, într-un loc fără zgomot.",
        "livrabil": "Un clip montat, cu subtitrări și o listă a tăieturilor, pentru aprobare."
      },
      "concurenta": {
        "dep": "research",
        "nume": "O analiză a concurenței",
        "ce_face_departamentul": "Urmărește site-urile, prețurile și mesajele concurenților și îți arată ce s-a schimbat, cu link și dată.",
        "ce_ramane_la_tine": "Judecata: ce faci cu ce ai aflat.",
        "primul_pas": "Alege trei concurenți și notează ofertele lor de azi, cu data.",
        "livrabil": "Un raport comparativ cu surse și o listă de schimbări de urmărit."
      },
      "preturi": {
        "dep": "strategie",
        "nume": "O revizuire a prețurilor",
        "ce_face_departamentul": "Calculează marja pe fiecare serviciu, compară cu piața (din Research) și propune variante cu scenarii.",
        "ce_ramane_la_tine": "Prețul final și orice discuție cu clienții existenți.",
        "primul_pas": "Scrie, pentru cele mai vândute trei servicii, ce costă efectiv firma să le facă.",
        "livrabil": "Un tabel cu marje și trei variante de preț, fiecare cu scenariu prudent și realist."
      },
      "proceduri": {
        "dep": "admin",
        "nume": "Proceduri scrise pentru echipă",
        "ce_face_departamentul": "Transformă ce îți spui tu sau ce arată echipa în proceduri pe pași. Pregătește liste de verificare și un pachet de primire pentru un angajat nou.",
        "ce_ramane_la_tine": "Regulile de fond și validarea fiecărei proceduri.",
        "primul_pas": "Alege o activitate pe care o faci des și spune-o cu voce tare, pas cu pas. Poate fi înregistrată pe telefon.",
        "livrabil": "Proceduri scrise pe pași și liste de verificare, pe care echipa le poate folosi de a doua zi."
      },
      "recrutare": {
        "dep": "admin",
        "nume": "Angajarea unui om nou",
        "ce_face_departamentul": "Pregătește fișa postului și anunțul, ține evidența candidaturilor și programează interviurile. Nu triază și nu punctează candidații.",
        "ce_ramane_la_tine": "Citirea CV-urilor, interviul și decizia de angajare.",
        "primul_pas": "Scrie ce ar trebui să facă omul nou în primele trei luni, în cinci rânduri.",
        "livrabil": "O fișă de post, un anunț și un calendar de interviuri, cu mesajele către candidați."
      }
    },
    "departamente": {
      "strategie": {
        "nume": "Strategie",
        "rol": "Compară direcțiile de creștere, le calculează în scenarii și le transformă în planuri cu pași, termene și responsabili.",
        "instrument": "Violoncel: sunet adânc și calm, care ține direcția.",
        "analiza": {
          "tu": "Direcția firmei o gândești tu, de obicei între urgențe, așa că multe variante rămân necomparate.",
          "echipa": "Planurile le pregătește cineva din echipă, iar tu alegi. Un departament poate pregăti mai multe variante în același timp.",
          "impartit": "Planificarea e împărțită între tine și echipă, fără un loc unde se adună variantele.",
          "nimeni": "Nimeni nu face planificare azi, iar ideile rămân fără comparație.",
          "neanalizat": "Din răspunsuri nu reiese cum se face planificarea. Putem discuta asta la întâlnirea 1:1."
        },
        "ce_ar_prelua": [
          "compară direcții de creștere în paralel",
          "calculează scenarii și praguri de rentabilitate",
          "scrie planuri de implementare cu pași și termene",
          "pregătește fișa de contestare a unei decizii înainte de execuție",
          "ordonează prioritățile după impact, efort și risc"
        ],
        "ramane_om": "Direcția, prioritățile, prețurile și cât risc accepți. Calculele fiscale și juridice trec prin contabil sau avocat."
      },
      "research": {
        "nume": "Research",
        "rol": "Adună informații despre piață, concurență și clienți, cu sursa la vedere și cu faptele separate de ipoteze.",
        "instrument": "Oboi: sunet clar, cel care dă nota de acord.",
        "analiza": {
          "tu": "Cercetezi tu concurența și piața, când ai un moment, iar ce afli se pierde ușor.",
          "echipa": "Cineva din echipă mai caută informații, dar fără un loc comun în care să se adune.",
          "impartit": "Informațiile despre piață vin din mai multe părți, fără o sursă comună.",
          "nimeni": "Nimeni nu urmărește piața, așa că schimbările se află târziu.",
          "neanalizat": "Din răspunsuri nu reiese cum urmărești piața. O putem discuta la întâlnirea 1:1."
        },
        "ce_ar_prelua": [
          "urmărește concurenții și prețurile lor",
          "adună ce spun clienții în recenzii și mesaje",
          "construiește avataruri de client cu surse",
          "caută oportunități comerciale publice",
          "urmărește știri și schimbări din domeniu"
        ],
        "ramane_om": "Ce vrei să afli, ce piețe urmărești și orice contact cu persoane sau firme. Cifrele care intră în decizii le verifici la sursă."
      },
      "vanzari": {
        "nume": "Vânzări",
        "rol": "Duce cererile până la ofertă, ține oportunitățile deschise și reia conversațiile care s-au răcit.",
        "instrument": "Trompetă: sunet deschis, care se aude primul.",
        "analiza": {
          "tu": "Vânzările trec prin tine, de la primul răspuns până la ofertă, între toate celelalte.",
          "echipa": "Vânzările le face echipa, iar tu intri la prețuri și negocieri.",
          "impartit": "Vânzările sunt împărțite între tine și echipă, de obicei fără o listă comună a ofertelor.",
          "nimeni": "Nimeni nu urmărește sistematic cererile și ofertele, așa că unele rămân fără revenire.",
          "neanalizat": "Din răspunsuri nu reiese cum merg vânzările. Putem discuta asta la întâlnirea 1:1."
        },
        "ce_ar_prelua": [
          "preia cererile și pregătește primul răspuns",
          "scrie ofertele și devizele din prețurile tale",
          "ține lista ofertelor trimise și pregătește reluările",
          "pregătește fișa clientului înainte de apel",
          "scrie raportul săptămânal pe oportunități"
        ],
        "ramane_om": "Prețurile, negocierile, reducerile și apelurile cu clienții importanți. Mesajele comerciale respectă GDPR și Legea 506/2004."
      },
      "marketing": {
        "nume": "Marketing",
        "rol": "Pregătește mesajele, calendarul și variantele de test pentru promovare, în vocea și regulile brandului tău.",
        "instrument": "Flaut: sunet ușor, care ajunge departe.",
        "analiza": {
          "tu": "Promovarea o faci tu, când apuci, între alte treburi, iar postările ies neregulat.",
          "echipa": "Promovarea o face cineva din echipă, iar tu aprobi. Un departament poate pregăti mai multe variante.",
          "impartit": "Promovarea e împărțită între tine, echipă și poate un freelancer, fără un calendar comun.",
          "nimeni": "Nu se face promovare constantă, așa că firma apare doar ocazional.",
          "neanalizat": "Din răspunsuri nu reiese cum faci promovarea. O putem discuta la întâlnirea 1:1."
        },
        "ce_ar_prelua": [
          "propune subiecte și scrie ciorne pentru postări",
          "scrie articole și buletine pe baza ideilor tale",
          "adaptează aceeași idee pentru mai multe canale",
          "pregătește variante de reclame și teste",
          "ține calendarul de conținut"
        ],
        "ramane_om": "Poziționarea, oferta, bugetul și aprobarea fiecărui text. Nu se garantează vânzări, vizualizări sau poziții în Google."
      },
      "design": {
        "nume": "Design și producție",
        "rol": "Transformă ideile în imagini, prezentări, pagini și PDF-uri în identitatea brandului tău.",
        "instrument": "Harpă: sunet fin, atent la detaliu.",
        "analiza": {
          "tu": "Materialele grafice le faci tu sau le ceri pe rând, iar fiecare modificare ia timp.",
          "echipa": "Materialele grafice le face cineva din echipă, în programele pe care le știe.",
          "impartit": "Grafica e împărțită între tine, echipă și un designer extern, uneori fără un ghid comun.",
          "nimeni": "Nu se produc materiale grafice constant, așa că imaginea firmei variază.",
          "neanalizat": "Din răspunsuri nu reiese cum faci materialele grafice. Putem discuta asta la întâlnirea 1:1."
        },
        "ce_ar_prelua": [
          "produce imagini pentru postări și bannere",
          "pregătește prezentări și PDF-uri în brandul tău",
          "adaptează formatele pentru fiecare canal",
          "verifică culorile și fonturile față de ghid",
          "pregătește variante între care alegi"
        ],
        "ramane_om": "Direcția creativă, alegerea variantei și imaginile cu oameni sau produse reale. Imaginile generate se verifică una câte una."
      },
      "video": {
        "nume": "Video",
        "rol": "Pregătește montajul, subtitrările și clipurile scurte din filmările tale, pentru verificare.",
        "instrument": "Timpane: ritm și puls, care ține pasul clipului.",
        "analiza": {
          "tu": "Clipurile le montezi tu sau rămân pe telefon, nemontate.",
          "echipa": "Clipurile le montează cineva din echipă, între alte sarcini.",
          "impartit": "Videoul e împărțit între tine, echipă și un editor extern, de obicei fără un calendar.",
          "nimeni": "Nu se montează clipuri constant, deci filmările stau nefolosite.",
          "neanalizat": "Din răspunsuri nu reiese cum faci video. Putem discuta asta la întâlnirea 1:1."
        },
        "ce_ar_prelua": [
          "transcrie filmările în română",
          "propune tăieturile și curăță pauzele",
          "pregătește subtitrările",
          "propune clipuri scurte din video lung",
          "adaptează formatele pentru fiecare platformă"
        ],
        "ramane_om": "Filmarea, verificarea subtitrărilor și aprobarea fiecărui clip. Transcrierea în română poate greși."
      },
      "clienti": {
        "nume": "Relații cu clienții",
        "rol": "Adună mesajele într-un loc, pregătește răspunsurile, ține programările și îți semnalează ce are nevoie de tine.",
        "instrument": "Clarinet: sunet cald, apropiat de ascultător.",
        "analiza": {
          "tu": "Mesajele și programările trec prin tine, deci răspunsul vine când ai o clipă liberă.",
          "echipa": "Mesajele și programările le duce echipa, iar tu intri la reclamații.",
          "impartit": "Mesajele sunt împărțite între tine și echipă, uneori fără să știe fiecare ce a răspuns celălalt.",
          "nimeni": "Nimeni nu are în grijă mesajele, deci unele rămân fără răspuns.",
          "neanalizat": "Din răspunsuri nu reiese cum se tratează mesajele. O putem discuta la întâlnirea 1:1."
        },
        "ce_ar_prelua": [
          "adună mesajele de pe toate canalele",
          "pregătește răspunsurile din întrebările frecvente",
          "ține programările, confirmările și reamintirile",
          "trimite cereri de recenzie și pregătește răspunsuri",
          "îți arată imediat reclamațiile"
        ],
        "ramane_om": "Reclamațiile serioase, rambursările și orice mesaj care angajează firma. Clientul trebuie să știe când vorbește cu un asistent AI."
      },
      "produse": {
        "nume": "Produse",
        "rol": "Pornește de la ideile tale amânate și pregătește structura, textele și materialele unui produs sau serviciu nou.",
        "instrument": "Vioară: sunet limpede, care duce o melodie nouă.",
        "analiza": {
          "tu": "Ideile noi le gândești tu, la sfârșit de zi, iar multe rămân notate.",
          "echipa": "Cineva din echipă lucrează la produse noi, pe lângă activitatea de zi cu zi.",
          "impartit": "Dezvoltarea de produse e împărțită între tine și echipă, fără un plan comun.",
          "nimeni": "Nimeni nu lucrează la produse sau servicii noi, ideile rămân pe listă.",
          "neanalizat": "Din răspunsuri nu reiese cum lucrezi la produse noi. Putem discuta asta la întâlnirea 1:1."
        },
        "ce_ar_prelua": [
          "cercetează cererea și ce oferă alții",
          "structurează oferta sau cursul",
          "scrie prima versiune a materialelor",
          "pregătește prototipuri pe care le poți încerca",
          "strânge feedbackul primilor utilizatori"
        ],
        "ramane_om": "Ce lansezi, pentru cine și la ce preț, plus experiența ta reală pusă în produs. Nu se garantează că un produs se vinde."
      },
      "admin": {
        "nume": "Administrativ",
        "rol": "Citește și clasează documentele, pregătește facturile, compară plățile cu comenzile și îți arată ce nu se leagă.",
        "instrument": "Contrabas: sunet grav și constant, pe care se sprijină restul.",
        "analiza": {
          "tu": "Hârtiile, facturile și rapoartele trec prin tine, de obicei seara sau la sfârșit de lună.",
          "echipa": "Partea administrativă o face echipa sau contabilul, iar tu aprobi și semnezi.",
          "impartit": "Partea administrativă e împărțită între tine, echipă și contabil, cu informații în mai multe locuri.",
          "nimeni": "Nimeni nu urmărește constant partea administrativă, deci verificările se fac la nevoie.",
          "neanalizat": "Din răspunsuri nu reiese cum merge partea administrativă. O putem discuta la întâlnirea 1:1."
        },
        "ce_ar_prelua": [
          "citește și clasează facturile și documentele",
          "pregătește facturile emise pentru aprobare",
          "compară plățile cu comenzile și facturile",
          "strânge cifrele pentru rapoarte",
          "ține registrul de contracte și termene"
        ],
        "ramane_om": "Aprobarea plăților și a facturilor, semnăturile, declarațiile și răspunsurile către ANAF, care rămân la tine și la contabil."
      },
      "calitate": {
        "nume": "Controlul calității",
        "rol": "Aplică regulile tale fiecărui material înainte să iasă din firmă și oprește ce nu respectă standardul.",
        "instrument": "Triunghi: sunet scurt și precis, care se aude când ceva nu e în ton.",
        "analiza": {
          "tu": "Verifici tu ce iese din firmă, când apuci, iar unele lucruri pleacă nevăzute.",
          "echipa": "Verificarea o face echipa, de obicei cine a făcut activitatea, ceea ce prinde mai puține greșeli.",
          "impartit": "Verificarea e împărțită între tine și echipă, fără o listă comună de verificare.",
          "nimeni": "Nimeni nu verifică sistematic ce iese din firmă.",
          "neanalizat": "Din răspunsuri nu reiese cum verifici ce iese din firmă. Putem discuta asta la întâlnirea 1:1."
        },
        "ce_ar_prelua": [
          "aplică regulile tale fiecărui material",
          "caută contradicții între ofertă, factură și mesaj",
          "verifică dacă cifrele au sursă",
          "oprește materialele care nu respectă standardul",
          "pregătește raportul zilnic despre ce s-a oprit"
        ],
        "ramane_om": "Regulile, excepțiile și verdictele nesigure. Conformitatea juridică, medicală sau fiscală o confirmă un specialist autorizat."
      },
      "coordonare": {
        "nume": "Coordonare",
        "rol": "Împarte sarcinile între departamente, urmărește blocajele și îți aduce dimineața o pagină cu ce s-a făcut și ce așteaptă o decizie.",
        "instrument": "Pian: acompaniază toate celelalte instrumente.",
        "analiza": {
          "tu": "Tu împarți sarcinile și întrebi unde au ajuns, deci coordonarea trece prin tine.",
          "echipa": "Echipa se coordonează între ea, iar tu primești informații când le ceri.",
          "impartit": "Coordonarea e împărțită între tine și echipă, cu sarcini în mai multe locuri.",
          "nimeni": "Nimeni nu coordonează sistematic, așa că blocajele se văd târziu.",
          "neanalizat": "Din răspunsuri nu reiese cum se coordonează activitatea. O putem discuta la întâlnirea 1:1."
        },
        "ce_ar_prelua": [
          "împarte obiectivele în sarcini cu responsabil și termen",
          "urmărește starea sarcinilor",
          "semnalează blocajele și restanțele",
          "pregătește raportul de dimineață",
          "ține minte regulile firmei într-un loc comun"
        ],
        "ramane_om": "Prioritățile, deciziile și cât de multă autonomie dai fiecărui departament. Banii, contractele și mesajele către persoane reale rămân ale tale."
      }
    },
    "variante": {
      "ascunde": {
        "opriri": { "salon": ["oferte", "productie"], "cabinete": ["oferte", "productie"], "sanatate": ["oferte", "productie"] },
        "incidente": { "cabinete": ["comanda_gresita"] }
      },
      "etichete": {
        "opriri": {
          "salon": { "raspunsuri": "Clienții și programările rămân fără răspuns" },
          "sanatate": { "raspunsuri": "Pacienții și programările rămân fără răspuns" },
          "cabinete": { "raspunsuri": "Clienții rămân fără răspuns", "verificari": "Documentele pleacă neverificate" }
        },
        "incidente": {
          "salon": { "cerere_uitata": "Un mesaj sau o programare a rămas fără răspuns", "oferta_gresita": "Un preț a fost spus greșit unui client", "termen_ratat": "O programare s-a ratat sau s-a suprapus", "material_gresit": "O lucrare a ieșit cu o greșeală", "comanda_gresita": "O comandă de produse a fost transmisă greșit" },
          "sanatate": { "cerere_uitata": "Un pacient a rămas fără răspuns", "oferta_gresita": "Un preț sau o programare a fost comunicat greșit", "termen_ratat": "O programare s-a ratat sau s-a suprapus", "material_gresit": "Un document a ieșit cu o greșeală" },
          "cabinete": { "cerere_uitata": "O cerere de la un client a rămas fără răspuns", "oferta_gresita": "O ofertă de onorariu a plecat greșită", "termen_ratat": "Un termen legal sau o declarație s-a depășit", "material_gresit": "Un document a plecat cu o greșeală" }
        }
      },
      "titluri": {
        "raspuns_cereri": {
          "salon": "Cât durează de obicei până răspunzi unui client nou?",
          "sanatate": "Cât durează de obicei până răspunzi unui pacient nou?",
          "cabinete": "Cât durează de obicei până răspunzi unui client nou?"
        },
        "pierdute10": {
          "salon": "Din ultimii 10 clienți noi care ți-au scris, câți n-au primit niciun răspuns?",
          "sanatate": "Din ultimii 10 pacienți noi care ți-au scris, câți n-au primit niciun răspuns?",
          "cabinete": "Din ultimii 10 clienți noi care ți-au scris, câți n-au primit niciun răspuns?"
        }
      }
    },
    "intrebari": {
      "sector": {
        "tip": "unic",
        "apare": "Prima întrebare, mereu.",
        "titlu": "În ce domeniu lucrează firma ta?",
        "ajutor": "Alegem cea mai apropiată variantă, iar lista de activități se potrivește după ea.",
        "de_ce": "Fiecare domeniu are activități și reguli diferite, iar întrebările următoare pornesc de aici.",
        "optiuni": [
          {
            "v": "servicii",
            "eticheta": "Servicii la client sau în atelier",
            "detaliu": "instalatori, service, curățenie, transport"
          },
          {
            "v": "comert_online",
            "eticheta": "Comerț online",
            "detaliu": "magazin propriu, marketplace, curier"
          },
          {
            "v": "comert_fizic",
            "eticheta": "Comerț fizic",
            "detaliu": "magazin, băcănie, feronerie, haine, auto"
          },
          {
            "v": "productie",
            "eticheta": "Producție",
            "detaliu": "atelier, panificație, mobilă, mică fabrică"
          },
          {
            "v": "constructii",
            "eticheta": "Construcții și instalații",
            "detaliu": "șantiere, finisaje, instalații"
          },
          {
            "v": "horeca",
            "eticheta": "HoReCa",
            "detaliu": "restaurant, cafenea, pensiune, catering"
          },
          {
            "v": "educatie",
            "eticheta": "Educație",
            "detaliu": "cursuri, grădiniță, afterschool, academie online"
          },
          {
            "v": "sanatate",
            "eticheta": "Sănătate",
            "detaliu": "cabinet, clinică, stomatologie, laborator"
          },
          {
            "v": "imobiliare",
            "eticheta": "Imobiliare",
            "detaliu": "agenție, dezvoltator, administrare"
          },
          {
            "v": "agentii",
            "eticheta": "Agenție sau consultanță",
            "detaliu": "marketing, IT, training"
          },
          {
            "v": "cabinete",
            "eticheta": "Contabilitate, avocatură, cabinete",
            "detaliu": "dosare, documente și termene pentru clienți"
          },
          {
            "v": "salon",
            "eticheta": "Salon sau frizerie",
            "detaliu": "coafor, cosmetică, manichiură, masaj"
          },
          {
            "v": "altele",
            "eticheta": "Altceva",
            "detaliu": "ONG, transport, agricol, veterinar, turism, autoservice"
          }
        ]
      },
      "marime": {
        "tip": "unic",
        "apare": "După domeniu.",
        "titlu": "Câți oameni lucrează în firmă, cu tine cu tot?",
        "ajutor": "Numără și colaboratorii care lucrează constant cu tine.",
        "de_ce": "Mărimea echipei arată dacă activitatea se împarte sau stă pe unul-doi oameni.",
        "optiuni": [
          {
            "v": "1",
            "eticheta": "Doar eu",
            "detaliu": "lucrez singur sau singură"
          },
          {
            "v": "2-5",
            "eticheta": "2-5 oameni"
          },
          {
            "v": "6-10",
            "eticheta": "6-10 oameni"
          },
          {
            "v": "11-20",
            "eticheta": "11-20 de oameni"
          },
          {
            "v": "21-50",
            "eticheta": "21-50 de oameni"
          },
          {
            "v": "51-250",
            "eticheta": "51-250 de oameni"
          },
          {
            "v": "250+",
            "eticheta": "Peste 250 de oameni"
          }
        ]
      },
      "procese": {
        "tip": "multiplu",
        "apare": "După mărime. Lista vine din domeniul ales.",
        "titlu": "Ce activități se repetă în firma ta?",
        "ajutor": "Bifează tot, chiar și ce se face rar.",
        "de_ce": "Dacă bifezi mai mult de patru, alegi apoi cele patru care îți iau cel mai mult timp, iar restul rămân în rezultat ca bifate, dar nemăsurate.",
        "optiuni_din": "sectoare.<sector>.procese",
        "nu_e_cazul": {
          "v": "niciunul",
          "eticheta": "Niciuna dintre ele nu se face la noi",
          "detaliu": "Dacă lista nu se potrivește, spune-ne și te ajutăm la discuția 1:1."
        },
        "alte_munci": {
          "eticheta": "Alte activități",
          "optiuni_din": "procese selectabile care nu apar în lista domeniului",
          "max": 8
        }
      },
      "det": {
        "volum": {
          "tip": "unic",
          "apare": "Pentru fiecare activitate bifată, o singură dată.",
          "titlu": "Câte {unitate_pl} pe {perioada}?",
          "ajutor": "Alege intervalul cel mai apropiat, nu trebuie să fie exact.",
          "de_ce": "Numărul de repetări spune cât se adună activitatea.",
          "optiuni_din": "procese.<id>.volume",
          "nu_e_cazul": {
            "v": "0",
            "eticheta": "Deloc, nu se întâmplă la noi"
          },
          "nu_stiu": {
            "v": "nustiu",
            "eticheta": "Nu știu"
          }
        },
        "durata": {
          "tip": "unic",
          "apare": "După volum, dacă volumul nu e zero.",
          "titlu": "Cât durează de obicei o {unitate_sg}, cu tot cu pregătire?",
          "ajutor": "Ia timpul de la început până la sfârșit.",
          "de_ce": "Durata unei repetări, înmulțită cu numărul lor, dă timpul total.",
          "optiuni_din": "procese.<id>.durate",
          "nu_stiu": {
            "v": "nustiu",
            "eticheta": "Nu știu",
            "detaliu": "Folosim un reper de lucru, marcat ca atare în raport."
          }
        },
        "cine": {
          "tip": "unic",
          "apare": "După durată.",
          "titlu": "Cine face de obicei această activitate?",
          "ajutor": "Alege varianta care se potrivește cel mai des.",
          "de_ce": "Timpul tău și timpul echipei au valori diferite, iar raportul le ține separat.",
          "optiuni": [
            {
              "v": "eu",
              "eticheta": "Eu",
              "detaliu": "o faci tu, de cele mai multe ori"
            },
            {
              "v": "echipa",
              "eticheta": "Echipa",
              "detaliu": "o face cineva din echipă"
            },
            {
              "v": "impartit",
              "eticheta": "Împărțit",
              "detaliu": "o facem și eu, și echipa"
            }
          ]
        },
        "mod": {
          "tip": "unic",
          "apare": "După „cine”.",
          "titlu": "Cum se face această activitate azi?",
          "ajutor": "Alege varianta cea mai apropiată de felul cum merge în practică.",
          "de_ce": "Ce merge deja pe un program are mai puțin de câștigat decât ce se face de mână.",
          "optiuni": [
            {
              "v": "manual",
              "eticheta": "De mână",
              "detaliu": "pe hârtie, în Excel, prin copiat și lipit"
            },
            {
              "v": "partial",
              "eticheta": "Pe jumătate",
              "detaliu": "o parte într-un program, o parte de mână"
            },
            {
              "v": "auto",
              "eticheta": "Merge deja automat",
              "detaliu": "un program sau o legătură face cea mai mare parte"
            }
          ]
        }
      },
      "coord": {
        "tip": "unic",
        "apare": "Dacă firma are cel puțin doi oameni.",
        "titlu": "Câte ore pe săptămână îți iau întrebările echipei și împărțitul sarcinilor?",
        "ajutor": "Adună tot ce faci pentru echipă: împarți sarcini, întrebi unde a ajuns ceva, răspunzi la «cum facem?».",
        "de_ce": "Coordonarea ia timp care nu apare în nicio altă listă și arată dacă sarcinile trec prin tine.",
        "optiuni": [
          {
            "v": "0",
            "eticheta": "Aproape deloc",
            "ore": 0
          },
          {
            "v": "1-2",
            "eticheta": "1-2 ore",
            "ore": 1.5
          },
          {
            "v": "3-5",
            "eticheta": "3-5 ore",
            "ore": 4
          },
          {
            "v": "6-10",
            "eticheta": "6-10 ore",
            "ore": 8
          },
          {
            "v": "11-20",
            "eticheta": "11-20 de ore",
            "ore": 15
          },
          {
            "v": "peste20",
            "eticheta": "Peste 20 de ore",
            "ore": 24
          }
        ]
      },
      "opriri": {
        "tip": "multiplu",
        "apare": "După lista de activități.",
        "titlu": "Ce se întâmplă în firma ta dacă lipsești o săptămână?",
        "ajutor": "Bifează tot ce s-ar întâmpla până te întorci.",
        "de_ce": "Arată ce depinde de tine și ce merge fără tine.",
        "optiuni": [
          {
            "v": "oferte",
            "eticheta": "Ofertele nu mai pleacă",
            "nume": "Ofertele și devizele"
          },
          {
            "v": "raspunsuri",
            "eticheta": "Clienții rămân fără răspuns",
            "nume": "Răspunsurile către clienți"
          },
          {
            "v": "facturi",
            "eticheta": "Banii de încasat stau pe loc",
            "nume": "Facturile și încasările"
          },
          {
            "v": "promovare",
            "eticheta": "Postările și promovarea se opresc",
            "nume": "Postările și promovarea"
          },
          {
            "v": "decizii",
            "eticheta": "Deciziile urgente rămân neluate",
            "nume": "Deciziile care nu pot aștepta"
          },
          {
            "v": "verificari",
            "eticheta": "Lucrurile pleacă din firmă neverificate",
            "nume": "Verificarea a ce iese din firmă"
          },
          {
            "v": "productie",
            "eticheta": "Producția sau livrarea se blochează",
            "nume": "Producția sau livrarea"
          },
          {
            "v": "nimic",
            "eticheta": "Merge totul și fără mine"
          }
        ]
      },
      "incidente": {
        "tip": "multiplu",
        "apare": "După „opriri”.",
        "titlu": "Ce din lista asta s-a întâmplat în firmă în ultimul an?",
        "ajutor": "Bifează ce ți-a trecut prin față, chiar dacă a fost doar o dată.",
        "de_ce": "Întâmplările din ultimul an arată unde ar ajuta o a doua verificare.",
        "optiuni": [
          {
            "v": "cerere_uitata",
            "eticheta": "O cerere de la un client a rămas fără răspuns"
          },
          {
            "v": "oferta_gresita",
            "eticheta": "O ofertă a plecat cu un preț greșit"
          },
          {
            "v": "termen_ratat",
            "eticheta": "Un termen sau o programare s-a ratat"
          },
          {
            "v": "factura_neincasata",
            "eticheta": "O factură a rămas neîncasată mult timp"
          },
          {
            "v": "material_gresit",
            "eticheta": "Un material a ieșit cu o greșeală"
          },
          {
            "v": "comanda_gresita",
            "eticheta": "O comandă a fost transmisă greșit"
          },
          {
            "v": "informatie_negasita",
            "eticheta": "O informație n-a fost găsită când era nevoie de ea"
          },
          {
            "v": "nimic",
            "eticheta": "Nimic din toate acestea"
          }
        ]
      },
      "raspuns_cereri": {
        "tip": "unic",
        "apare": "Dacă există activitatea „Cererile noi” sau „Mesajele de la clienți”.",
        "titlu": "Cât durează de obicei până răspunzi la o cerere nouă?",
        "ajutor": "Spune cât durează de obicei, nu în cel mai bun caz.",
        "de_ce": "Viteza răspunsului se corelează cu șansa de a transforma cererea în comandă, în studii din alte țări.",
        "optiuni": [
          {
            "v": "ora",
            "eticheta": "În cel mult o oră"
          },
          {
            "v": "zi",
            "eticheta": "În aceeași zi"
          },
          {
            "v": "maine",
            "eticheta": "A doua zi sau mai târziu"
          },
          {
            "v": "nustiu",
            "eticheta": "Nu știu, nu am măsurat"
          }
        ],
        "nu_e_cazul": {
          "v": "nu_e_cazul",
          "eticheta": "Nu primesc cereri noi"
        }
      },
      "pierdute10": {
        "tip": "unic",
        "apare": "Dacă la „raspuns_cereri” nu s-a ales „nu e cazul”.",
        "titlu": "Din ultimii 10 oameni care ți-au scris prima oară, câți n-au primit niciun răspuns?",
        "ajutor": "O estimare din memorie e de ajuns.",
        "de_ce": "Numărul ne ajută să estimăm ce valoare ar avea un răspuns mai constant.",
        "optiuni": [
          {
            "v": "0",
            "eticheta": "Niciunul",
            "valoare": 0
          },
          {
            "v": "1",
            "eticheta": "Unul",
            "valoare": 1
          },
          {
            "v": "2",
            "eticheta": "Doi",
            "valoare": 2
          },
          {
            "v": "3",
            "eticheta": "Trei",
            "valoare": 3
          },
          {
            "v": "4",
            "eticheta": "Patru",
            "valoare": 4
          },
          {
            "v": "5+",
            "eticheta": "Cinci sau mai mulți",
            "valoare": 5
          },
          {
            "v": "nustiu",
            "eticheta": "Nu știu"
          }
        ],
        "nu_e_cazul": {
          "v": "nu_e_cazul",
          "eticheta": "Nu primesc cereri noi"
        }
      },
      "val_client": {
        "tip": "unic",
        "apare": "Dacă „pierdute10” nu e zero și nici „nu e cazul”.",
        "titlu": "Cât aduce, în medie, un client nou în primul lui an?",
        "ajutor": "Ia valoarea totală a comenzilor, nu profitul.",
        "de_ce": "Fără valoarea unui client nu putem spune cât contează cererile fără răspuns.",
        "optiuni": [
          {
            "v": "sub300",
            "eticheta": "Sub 300 de lei",
            "valoare": 150
          },
          {
            "v": "300-1500",
            "eticheta": "300-1.500 de lei",
            "valoare": 800
          },
          {
            "v": "1500-5000",
            "eticheta": "1.500-5.000 de lei",
            "valoare": 3000
          },
          {
            "v": "5000-20000",
            "eticheta": "5.000-20.000 de lei",
            "valoare": 12000
          },
          {
            "v": "peste20000",
            "eticheta": "Peste 20.000 de lei",
            "valoare": 30000
          },
          {
            "v": "nustiu",
            "eticheta": "Nu știu"
          }
        ],
        "nu_e_cazul": {
          "v": "nu_e_cazul",
          "eticheta": "Nu vând așa, la clienți noi"
        }
      },
      "directie": {
        "tip": "unic",
        "apare": "După blocul despre cereri.",
        "titlu": "Când ai avut ultima oară o jumătate de zi doar pentru direcția firmei?",
        "ajutor": "Contează timpul rezervat pentru gândit, nu ședințele de zi cu zi.",
        "de_ce": "Arată cât loc are firma pentru decizii pe termen mai lung.",
        "optiuni": [
          {
            "v": "saptamana",
            "eticheta": "În ultima săptămână"
          },
          {
            "v": "luna",
            "eticheta": "În ultima lună"
          },
          {
            "v": "luni",
            "eticheta": "Acum câteva luni sau mai demult"
          },
          {
            "v": "nu_tin_minte",
            "eticheta": "Nu țin minte"
          }
        ]
      },
      "idei": {
        "tip": "multiplu",
        "apare": "După „direcție”.",
        "titlu": "Ce ai vrut să faci pentru firmă și tot amâni?",
        "ajutor": "Bifează tot ce te-a atras, chiar dacă nu e pe prima listă.",
        "de_ce": "Ideile amânate arată ce capacitate nouă ai putea avea, nu timpul care se câștigă.",
        "optiuni": [
          {
            "v": "serviciu_nou",
            "eticheta": "Un serviciu sau o ofertă nouă"
          },
          {
            "v": "produs_digital",
            "eticheta": "Un produs digital (curs, ghid, șablon)"
          },
          {
            "v": "piata_noua",
            "eticheta": "O piață sau un oraș nou"
          },
          {
            "v": "site",
            "eticheta": "Un site nou sau refăcut"
          },
          {
            "v": "campanii",
            "eticheta": "O campanie de promovare"
          },
          {
            "v": "video",
            "eticheta": "Clipuri video"
          },
          {
            "v": "concurenta",
            "eticheta": "O analiză a concurenței"
          },
          {
            "v": "preturi",
            "eticheta": "O revizuire a prețurilor"
          },
          {
            "v": "proceduri",
            "eticheta": "Proceduri scrise pentru echipă"
          },
          {
            "v": "recrutare",
            "eticheta": "Angajarea unui om nou"
          },
          {
            "v": "nimic",
            "eticheta": "Niciuna, nu am idei amânate"
          }
        ]
      },
      "frane": {
        "tip": "multiplu",
        "apare": "Dacă la „idei” s-a ales altceva decât „nimic”.",
        "titlu": "Ce te oprește să le pornești?",
        "ajutor": "Bifează toate motivele care se potrivesc.",
        "de_ce": "Motivul arată dacă ai nevoie de timp, de know-how, de un om sau de o validare.",
        "optiuni": [
          {
            "v": "timp",
            "eticheta": "Nu am timp"
          },
          {
            "v": "cum",
            "eticheta": "Nu știu cum să încep"
          },
          {
            "v": "om",
            "eticheta": "Nu am omul potrivit"
          },
          {
            "v": "cost",
            "eticheta": "Mi se pare prea costisitor"
          },
          {
            "v": "valideaza",
            "eticheta": "Vreau să verific întâi că merită"
          },
          {
            "v": "neterminat",
            "eticheta": "Le-am început și nu le-am terminat"
          }
        ],
        "nu_e_cazul": {
          "v": "nimic",
          "eticheta": "Nu mă oprește nimic"
        }
      },
      "extern": {
        "tip": "multiplu",
        "apare": "După „frâne”.",
        "titlu": "Ce plătești azi în afara firmei pentru promovare și imagine?",
        "ajutor": "Bifează ce plătești unui freelancer sau unei agenții.",
        "de_ce": "Arată cât din creație și promovare e deja externalizat.",
        "optiuni": [
          {
            "v": "design",
            "eticheta": "Design și grafică"
          },
          {
            "v": "video",
            "eticheta": "Montaj video"
          },
          {
            "v": "social",
            "eticheta": "Social media"
          },
          {
            "v": "texte",
            "eticheta": "Texte și articole"
          },
          {
            "v": "site",
            "eticheta": "Site"
          },
          {
            "v": "reclame",
            "eticheta": "Reclame plătite"
          },
          {
            "v": "nimic",
            "eticheta": "Nimic, nu dau nimic din toate acestea altora"
          }
        ]
      },
      "extern_suma": {
        "tip": "unic",
        "apare": "Dacă la „extern” s-a ales altceva decât „nimic”.",
        "titlu": "Cât plătești lunar, în total, pentru ele?",
        "ajutor": "Adună tot ce plătești pe lună, cu TVA dacă îl plătești.",
        "de_ce": "Cifra apare în raport doar ca sumă declarată de tine, pentru comparație.",
        "optiuni": [
          {
            "v": "0",
            "eticheta": "Nu plătesc nimic",
            "detaliu": "se face în echipă sau gratuit",
            "valoare": 0
          },
          {
            "v": "sub500",
            "eticheta": "Sub 500 de lei pe lună",
            "valoare": 250
          },
          {
            "v": "500-1500",
            "eticheta": "500-1.500 de lei pe lună",
            "valoare": 1000
          },
          {
            "v": "1500-3000",
            "eticheta": "1.500-3.000 de lei pe lună",
            "valoare": 2250
          },
          {
            "v": "3000-6000",
            "eticheta": "3.000-6.000 de lei pe lună",
            "valoare": 4500
          },
          {
            "v": "peste6000",
            "eticheta": "Peste 6.000 de lei pe lună",
            "valoare": 8000
          },
          {
            "v": "nustiu",
            "eticheta": "Nu știu"
          }
        ]
      },
      "info_loc": {
        "tip": "unic",
        "apare": "După blocul despre extern.",
        "titlu": "Unde cauți de obicei prețurile, clienții și procedurile?",
        "ajutor": "Alege locul în care cauți cel mai des.",
        "de_ce": "Informația răspândită face fiecare căutare mai lentă și fiecare automatizare mai grea.",
        "optiuni": [
          {
            "v": "cap",
            "eticheta": "În capul meu sau al unui coleg"
          },
          {
            "v": "hartii",
            "eticheta": "Pe hârtie, în carnete și dosare"
          },
          {
            "v": "foldere",
            "eticheta": "În foldere și fișiere răspândite"
          },
          {
            "v": "program",
            "eticheta": "Într-un program care le ține la un loc"
          },
          {
            "v": "programe_nelegate",
            "eticheta": "În mai multe programe care nu comunică între ele"
          }
        ]
      },
      "proceduri": {
        "tip": "unic",
        "apare": "După „informații”.",
        "titlu": "Ai pașii scriși pentru lucrurile care se repetă în firmă?",
        "ajutor": "Contează ca pașii să fie scriși și să-i folosească cineva.",
        "de_ce": "Un departament AI lucrează după pași scriși, deci procedurile sunt primul material.",
        "optiuni": [
          {
            "v": "da",
            "eticheta": "Da, scrise și folosite"
          },
          {
            "v": "cateva",
            "eticheta": "Câteva, pentru o parte din lucruri"
          },
          {
            "v": "nu",
            "eticheta": "Nu, le știu eu sau oamenii din echipă"
          }
        ]
      },
      "ai": {
        "tip": "unic",
        "apare": "După „proceduri”.",
        "titlu": "Cum folosești AI în firmă până acum?",
        "ajutor": "Alege varianta cea mai apropiată de ce faci azi.",
        "de_ce": "Punctul de plecare schimbă primul pas recomandat.",
        "optiuni": [
          {
            "v": "nu",
            "eticheta": "Nu l-am folosit încă"
          },
          {
            "v": "uneori",
            "eticheta": "Din când în când, pentru texte sau întrebări"
          },
          {
            "v": "constant",
            "eticheta": "Zilnic, ca ajutor la lucru"
          },
          {
            "v": "automatizari",
            "eticheta": "Am procese care rulează singure, cu AI"
          }
        ]
      },
      "scop": {
        "tip": "unic",
        "apare": "Aproape de final.",
        "titlu": "Dacă ai avea o zi liberă pe săptămână, ce ai face cu ea?",
        "ajutor": "Alege ce ți-ar plăcea cel mai mult, nu ce ți se pare corect.",
        "de_ce": "Scopul tău decide ce pui primul în raport.",
        "optiuni": [
          {
            "v": "clienti",
            "eticheta": "Aș căuta clienți noi"
          },
          {
            "v": "serviciu",
            "eticheta": "Aș dezvolta serviciul sau produsul"
          },
          {
            "v": "acasa",
            "eticheta": "Aș sta acasă, cu familia"
          },
          {
            "v": "calitate",
            "eticheta": "Aș verifica mai atent ce iese din firmă"
          },
          {
            "v": "echipa",
            "eticheta": "Aș lucra cu echipa"
          },
          {
            "v": "nu_stiu",
            "eticheta": "Nu știu"
          }
        ]
      },
      "cost_om": {
        "tip": "unic",
        "apare": "Dacă măcar o activitate are „cine” = echipa sau împărțit.",
        "titlu": "Cât costă lunar, cu taxe, omul care face cele mai multe dintre ele?",
        "ajutor": "Ia salariul brut plus contribuțiile plătite de firmă.",
        "de_ce": "Valoarea orei unui om din echipă depinde de cât costă firma lunar.",
        "optiuni": [
          {
            "v": "sub5000",
            "eticheta": "Sub 5.000 de lei pe lună",
            "valoare": 4500
          },
          {
            "v": "5000-8000",
            "eticheta": "5.000-8.000 de lei pe lună",
            "valoare": 6500
          },
          {
            "v": "8000-12000",
            "eticheta": "8.000-12.000 de lei pe lună",
            "valoare": 10000
          },
          {
            "v": "12000-18000",
            "eticheta": "12.000-18.000 de lei pe lună",
            "valoare": 15000
          },
          {
            "v": "peste18000",
            "eticheta": "Peste 18.000 de lei pe lună",
            "valoare": 21000
          },
          {
            "v": "nustiu",
            "eticheta": "Nu știu",
            "detaliu": "Folosim un reper de lucru pe treaptă, marcat ca atare."
          }
        ]
      },
      "cost_eu": {
        "tip": "unic",
        "apare": "Dacă măcar o activitate are „cine” = eu sau împărțit.",
        "titlu": "Cât ai plăti lunar, cu taxe, pe cineva care să facă ce faci tu?",
        "ajutor": "Gândește-te la un om cu experiența necesară, nu la un începător.",
        "de_ce": "Timpul tău se evaluează la un cost orar estimat, nu la un salariu pe care ți-l plătești.",
        "optiuni": [
          {
            "v": "sub5000",
            "eticheta": "Sub 5.000 de lei pe lună",
            "valoare": 4500
          },
          {
            "v": "5000-9000",
            "eticheta": "5.000-9.000 de lei pe lună",
            "valoare": 7000
          },
          {
            "v": "9000-14000",
            "eticheta": "9.000-14.000 de lei pe lună",
            "valoare": 11500
          },
          {
            "v": "14000-20000",
            "eticheta": "14.000-20.000 de lei pe lună",
            "valoare": 17000
          },
          {
            "v": "peste20000",
            "eticheta": "Peste 20.000 de lei pe lună",
            "valoare": 24000
          },
          {
            "v": "nustiu",
            "eticheta": "Nu știu",
            "detaliu": "Folosim un reper de lucru pentru poziții de conducere, marcat ca atare."
          }
        ],
        "nu_e_cazul": {
          "v": "nu_e_cazul",
          "eticheta": "Nu aș angaja pe nimeni pentru asta"
        }
      }
    },
    "blocaje": {
      "dependenta_de_tine": {
        "titlu": "Firma merge cât ești tu acolo",
        "explicatie": "Sunt activități care se opresc sau așteaptă dacă tu lipsești, pentru că doar tu le știi sau doar tu le aprobi.",
        "ce_inseamna": "O săptămână de concediu sau de boală se simte direct în firmă. E felul în care arată multe firme care au crescut în jurul unui om.",
        "ce_poti_face": "Alege o activitate din listă și scrie-i pașii pe o pagină. Odată scrisă, o poate prelua un coleg sau un departament, iar tu rămâi cu aprobarea.",
        "locuri": [
          "ore_tu",
          "ore_luna",
          "lista_opriri"
        ],
        "dovada": {
          "cu_cifre": "Ai răspuns că {ore_tu} din cele {ore_luna} ore pe lună sunt ale tale.",
          "din_raspuns": "Ai răspuns că, dacă lipsești o săptămână, s-ar opri sau ar aștepta: {lista_opriri}.",
          "fara_dovada": "Din răspunsuri nu reiese că firma s-ar opri fără tine."
        }
      },
      "munca_repetata": {
        "titlu": "Aceeași activitate, de la capăt, în fiecare săptămână",
        "explicatie": "Anumite activități se repetă la fel, de zeci de ori pe lună, după aceiași pași.",
        "ce_inseamna": "Minutele se adună. La unele firme e o oră pe zi, la altele o zi pe săptămână. Cifra ta din raport e o estimare pe răspunsurile tale.",
        "ce_poti_face": "Începe cu activitatea la care pașii sunt mereu aceiași și o greșeală se vede ușor. Acolo un departament poate prelua prima parte, iar tu verifici.",
        "locuri": [
          "proces_top",
          "ore_proces"
        ],
        "dovada": {
          "cu_cifre": "Ai răspuns că «{proces_top}» ia circa {ore_proces} ore pe lună, mai mult decât oricare altă activitate. E o estimare pe cifrele tale.",
          "din_raspuns": "Ai răspuns că «{proces_top}» se face de mână și se repetă des.",
          "fara_dovada": "Din răspunsuri nu reiese o activitate repetitivă mare."
        }
      },
      "cereri_care_se_racesc": {
        "titlu": "Clienți care au întrebat și n-au mai aflat",
        "explicatie": "Unele cereri de la oameni noi rămân fără răspuns sau fără o revenire după ofertă.",
        "ce_inseamna": "Studii din alte țări arată că șansa de a transforma o cerere scade pe măsură ce răspunsul întârzie. Nu avem cifre pentru firme românești, deci valoarea ta e o estimare.",
        "ce_poti_face": "Fixează un interval în care răspunzi, de exemplu în aceeași zi, și notează fiecare cerere într-un loc comun. Un departament poate pregăti răspunsul, iar tu îl aprobi.",
        "locuri": [
          "pierdute",
          "cereri_pierdute_luna",
          "cereri_motiv"
        ],
        "dovada": {
          "cu_cifre": "Ai răspuns că din 10 cereri, {pierdute} rămân fără răspuns sau fără revenire. La câte cereri primești, asta înseamnă circa {cereri_pierdute_luna} cereri pe lună.",
          "din_raspuns": "Ai răspuns că {cereri_motiv}.",
          "fara_dovada": "Din răspunsuri nu reiese că cererile rămân fără răspuns."
        }
      },
      "bani_blocati": {
        "titlu": "Bani câștigați, dar neîncasați",
        "explicatie": "Facturi emise care nu s-au încasat la termen sau facturi emise mai târziu decât se putea.",
        "ce_inseamna": "Banii ajung mai târziu decât ai nevoie de ei, iar urmărirea lor ia timp. Restanțele sunt frecvente în România, deci nu ești singurul.",
        "ce_poti_face": "Notează facturile scadente într-o singură listă și stabilește când pleacă prima reamintire. Un departament poate ține lista și pregăti mesajele, iar tu decizi cu cine insiști.",
        "locuri": [
          "nr_facturi",
          "minute",
          "bani_motiv"
        ],
        "dovada": {
          "cu_cifre": "Ai răspuns că urmărești circa {nr_facturi} clienți restanți pe lună și că unul îți ia în jur de {minute} minute.",
          "din_raspuns": "Ai răspuns că {bani_motiv}.",
          "fara_dovada": "Din răspunsuri nu reiese că încasările sunt o greutate."
        }
      },
      "informatie_imprastiata": {
        "titlu": "Firma ține minte prin tine",
        "explicatie": "Prețurile, clienții, procedurile sau istoricul unei comenzi stau în capul cuiva, pe hârtie sau în fișiere diferite.",
        "ce_inseamna": "Fiecare căutare ia timp, iar un departament AI nu poate lucra din informații pe care nu le poate citi. Nu avem cifre pentru firme mici din România despre cât timp se pierde.",
        "ce_poti_face": "Alege un singur loc pentru prețuri și proceduri și treci acolo primele zece lucruri pe care le cauți cel mai des. Departamentul poate răspunde apoi din acel loc.",
        "locuri": [
          "loc_informatii",
          "lista_incidente"
        ],
        "dovada": {
          "cu_cifre": "Ai răspuns că informațiile stau {loc_informatii} și că o informație n-a fost găsită când era nevoie de ea.",
          "din_raspuns": "Ai răspuns că informațiile stau {loc_informatii}.",
          "fara_dovada": "Din răspunsuri nu reiese că informațiile sunt greu de găsit."
        }
      },
      "greseli_care_scapa": {
        "titlu": "Greșeli găsite de client înaintea ta",
        "explicatie": "O ofertă cu un preț greșit, o comandă transmisă greșit, un termen ratat sau un material cu o eroare.",
        "ce_inseamna": "Cine a făcut activitatea prinde mai greu propriile greșeli, iar a doua pereche de ochi ajută. Verificarea cere timp, pe care nu-l are mereu nimeni.",
        "ce_poti_face": "Scrie o listă de verificare cu cinci puncte pentru activitatea la care s-a greșit și cere ca altcineva să o parcurgă. Un departament de verificare poate aplica lista automat, iar tu primești ce s-a oprit.",
        "locuri": [
          "lista_incidente"
        ],
        "dovada": {
          "cu_cifre": "Ai răspuns că în ultimul an s-a întâmplat: {lista_incidente}.",
          "din_raspuns": "Ai răspuns că, dacă lipsești, ar rămâne neverificat ce iese din firmă.",
          "fara_dovada": "Din răspunsuri nu reiese că au scăpat greșeli în ultimul an."
        },
        "titlu_alt": "Greșeli care ies pe ușă",
        "titlu_conditie": "Titlul tare apare doar dacă a bifat o greșeală care a ajuns la client: ofertă, material sau comandă. Altfel apare titlu_alt."
      },
      "idei_amanate": {
        "titlu": "Ideile pe care le tot amâni",
        "explicatie": "Un serviciu nou, un curs, un site refăcut, o analiză a concurenței: lucruri pe care le-ai început sau doar le-ai gândit.",
        "ce_inseamna": "Ideile amânate se măsoară în capacitate nouă: lucruri pe care firma nu le face azi pentru că nu are cine. Ele nu intră în orele din raport.",
        "ce_poti_face": "Alege o singură idee și scrie ce ar trebui să existe la sfârșit. Un departament poate pregăti prima versiune, iar tu o completezi cu experiența ta.",
        "locuri": [
          "lista_idei",
          "lista_frane"
        ],
        "dovada": {
          "cu_cifre": "Ai răspuns că ai de făcut: {lista_idei}. Ce te oprește: {lista_frane}.",
          "din_raspuns": "Ai răspuns că ai de făcut: {lista_idei}.",
          "fara_dovada": "Din răspunsuri nu reiese că ai idei amânate."
        }
      },
      "competente_lipsa": {
        "titlu": "Știi ce vrei, lipsește cine să facă",
        "explicatie": "Pentru unele idei nu ai încă pașii sau omul care să le ducă mai departe.",
        "ce_inseamna": "Idei bune rămân pe listă dacă primul pas nu e clar. Un departament AI poate pregăti o primă versiune, dar nu înlocuiește un specialist acolo unde calitatea fină contează.",
        "ce_poti_face": "Alege o idee și scrie doar primul pas, cel mai mic. Dacă îți vine, încearcă să ceri o primă versiune de la un asistent AI și vezi ce poți folosi din ea.",
        "locuri": [
          "lista_frane",
          "lista_idei"
        ],
        "dovada": {
          "cu_cifre": "Ai răspuns că te oprește: {lista_frane}, pentru: {lista_idei}.",
          "din_raspuns": "Ai răspuns că te oprește: {lista_frane}.",
          "fara_dovada": "Din răspunsuri nu reiese că ți-ar lipsi pașii sau omul potrivit."
        }
      },
      "fara_directie": {
        "titlu": "N-ai mai avut timp să te uiți înainte",
        "explicatie": "Zilele merg pe urgențe, iar întrebarea «încotro mergem» nu apucă o jumătate de zi liberă.",
        "ce_inseamna": "Multe firme mici funcționează așa o vreme. Costul apare treptat: nu vezi ce ar merita lăsat, schimbat sau început.",
        "ce_poti_face": "Blochează în calendar o jumătate de zi pe lună numai pentru direcție. Pregătește-o cu o foaie: ce merge, ce nu, ce vrei în următoarele trei luni. Un departament de strategie poate compara variantele.",
        "locuri": [
          "directie_cand"
        ],
        "dovada": {
          "cu_cifre": "Ai răspuns că ultima jumătate de zi pentru direcția firmei a fost {directie_cand}.",
          "din_raspuns": "Ai răspuns că nu știi ce ai face cu o zi liberă pe săptămână.",
          "fara_dovada": "Din răspunsuri nu reiese că ți-ar lipsi timpul pentru direcție."
        }
      },
      "coordonare_prin_tine": {
        "titlu": "Fiecare sarcină trece pe la tine",
        "explicatie": "Tu împarți sarcinile, întrebi unde au ajuns și aduni răspunsurile.",
        "ce_inseamna": "Coordonarea ia o parte din săptămână, iar fiecare întrerupere costă mai mult decât minutele ei. Cifra din raport e doar timpul declarat de tine.",
        "ce_poti_face": "Pune toate sarcinile într-o singură listă cu responsabil și termen și cere echipei să treacă acolo starea. Un departament de coordonare o poate citi și îți poate aduce dimineața o pagină cu ce s-a blocat.",
        "locuri": [
          "ore_coordonare",
          "coord"
        ],
        "dovada": {
          "cu_cifre": "Ai răspuns că împarți sarcinile și răspunzi echipei circa {ore_coordonare} ore pe săptămână.",
          "din_raspuns": "Ai răspuns că sarcinile trec prin tine.",
          "fara_dovada": "Din răspunsuri nu reiese că sarcinile trec toate prin tine."
        }
      },
      "cheltuiala_externa": {
        "titlu": "Plătești un furnizor din afară",
        "explicatie": "Freelanceri sau agenții pentru design, video, social media, texte, site sau reclame.",
        "ce_inseamna": "Poate fi alegerea potrivită. Merită să vezi cifra o dată, într-un singur loc, ca să poți judeca ce primești pentru ea.",
        "ce_poti_face": "Scrie o listă: ce plătești, cui, cât pe lună și ce primești. Pentru fiecare, decide dacă păstrezi, schimbi sau încerci mai întâi o primă versiune pregătită de un departament, verificată de un om.",
        "locuri": [
          "lista_extern",
          "suma_extern"
        ],
        "dovada": {
          "cu_cifre": "Ai răspuns că dai altora {lista_extern}, în jur de {suma_extern} lei pe lună.",
          "din_raspuns": "Ai răspuns că dai altora {lista_extern}.",
          "fara_dovada": "Din răspunsuri nu reiese că dai activitate de creație altora."
        }
      }
    },
    "conectori": {
      "locuri_comune": {
        "sector_nume": "numele domeniului ales",
        "marime": "mărimea firmei, textul opțiunii",
        "nr_procese": "câte activități a bifat omul",
        "ore_luna": "ore pe lună, estimate din răspunsuri",
        "ore_saptamana": "ore pe săptămână, estimate",
        "proces_nume": "numele unei activități",
        "proces_top": "activitatea cu cele mai multe ore pe lună",
        "ore_proces": "ore pe lună pentru o activitate",
        "cine": "cine face activitatea (eu, echipa, împărțit)",
        "lista_opriri": "lista a ce s-ar opri, separată prin virgulă",
        "nr_opriri": "câte lucruri s-ar opri",
        "pierdute": "din 10 cereri, câte rămân fără răspuns",
        "valoare_client": "valoarea medie a unui client, în lei",
        "suma_estimata": "ordin de mărime, în lei pe lună",
        "lista_incidente": "incidentele bifate",
        "lista_idei": "ideile bifate",
        "lista_frane": "frânele bifate",
        "lista_extern": "ce se dă altora",
        "suma_extern": "suma lunară declarată, în lei",
        "loc_informatii": "unde stau informațiile, pe înțelesul omului",
        "directie_cand": "când a fost ultima jumătate de zi pentru direcție",
        "ore_coordonare": "ore pe săptămână de coordonare",
        "nr_facturi": "număr de facturi urmărite pe lună",
        "minute": "minute pe unitate",
        "nr_blocaje": "câte blocaje a găsit raportul",
        "ore_om": "ore de lucru ale unui om pe lună",
        "ore_tu": "ore pe lună care stau pe patron",
        "alt_pas": "primul pas recomandat în locul automatizării",
        "cereri_pierdute_luna": "câte cereri pe lună rămân fără răspuns, din volumul declarat și din răspuns",
        "cereri_motiv": "ce a spus omul despre cereri, într-o expresie scurtă",
        "bani_motiv": "ce a spus omul despre încasări, într-o expresie scurtă",
        "ore_echipa": "ore pe lună ale echipei"
      },
      "feedback_intermediar": {
        "dupa_sector": "Bun. Pentru {sector_nume} avem o listă de {nr_procese} activități frecvente.",
        "dupa_procese": "Ai ales {nr_procese} activități. Urmează câteva întrebări scurte despre fiecare.",
        "dupa_fiecare_proces": "«{proces_nume}»: circa {ore_luna} ore pe lună, după răspunsurile tale.",
        "la_jumatate": "Ai trecut de jumătate. Până acum se adună circa {ore_luna} ore pe lună, ca estimare din ce ai spus.",
        "dupa_detalii": "Cele {nr_procese} activități se adună la circa {ore_luna} ore pe lună. Cea mai mare parte e la «{proces_top}».",
        "inainte_de_blocaje": "Mai avem câteva întrebări despre cum merge firma în general.",
        "inainte_de_formular": "Rezultatul e gata. Raportul complet se deschide cu nume și email; telefonul e opțional."
      },
      "rezumat_executiv": {
        "sablon": "{deschidere} {cine} {blocaj} {scop} {inchidere}",
        "deschidere": "Pentru o firmă din {sector_nume} ({marime}), ai trecut {nr_procese} activități care ocupă în jur de {ore_luna} ore pe lună. Cifra e o estimare din răspunsurile tale.",
        "cine": {
          "eu": "Cea mai mare parte din ele o duci tu.",
          "echipa": "Cea mai mare parte din ele o duce echipa.",
          "peste_jumatate": "Mai mult de jumătate din activitate stă pe tine.",
          "impartit": "Activitatea e împărțită între tine și echipă."
        },
        "blocaj": {
          "dependenta_de_tine": "Din cele {ore_luna} ore pe lună, {ore_tu} stau pe tine, iar de tine depinde ce se oprește când lipsești.",
          "dependenta_de_tine_majoritar": "Mai mult de jumătate din activitate stă pe tine: {ore_tu} din cele {ore_luna} ore pe lună. De tine depinde ce se oprește când lipsești.",
          "dependenta_de_tine_simplu": "Mare parte din ce se întâmplă în firmă depinde de tine.",
          "munca_repetata": "Cel mai mult timp merge pe «{proces_top}», circa {ore_proces} ore pe lună.",
          "cereri_care_se_racesc": "Din 10 cereri, {pierdute} rămân fără răspuns sau fără revenire.",
          "cereri_care_se_racesc_simplu": "Unele cereri așteaptă prea mult un răspuns sau o revenire.",
          "bani_blocati": "Urmărirea banilor de încasat ia timp și poate fi mai ordonată.",
          "informatie_imprastiata": "Informațiile firmei stau {loc_informatii}.",
          "informatie_imprastiata_simplu": "Informațiile firmei stau în mai multe locuri.",
          "greseli_care_scapa": "Au scăpat greșeli care s-ar fi putut opri printr-o a doua verificare.",
          "idei_amanate": "Ai idei pentru firmă pe care nu a avut cine să le pornească.",
          "competente_lipsa": "Pentru unele idei nu ai încă pașii sau omul potrivit.",
          "fara_directie": "Rămâne puțin timp pentru direcția firmei: ultima jumătate de zi a fost {directie_cand}.",
          "fara_directie_simplu": "Rămâne puțin timp pentru direcția firmei.",
          "coordonare_prin_tine": "Sarcinile trec prin tine, iar coordonarea ia circa {ore_coordonare} ore pe săptămână.",
          "cheltuiala_externa": "Dai altora, lunar, {suma_extern} lei pe creație și promovare, fără să vezi totalul într-un loc.",
          "cheltuiala_externa_simplu": "Plătești altora creație și promovare, fără să vezi totalul într-un loc.",
          "niciun_blocaj": "Din răspunsuri nu iese un blocaj mare. Raportul arată mai ales unde poți câștiga ordine."
        },
        "scop": {
          "clienti": "Ai spus că ți-ai petrece o zi liberă căutând clienți noi, deci raportul pune în față activitatea de vânzări și de răspuns.",
          "serviciu": "Ai spus că ai lucra la serviciu sau la produs. Raportul pune în față ce ar putea prelua un departament, ca să rămână loc pentru asta.",
          "acasa": "Ai spus că ai petrece ziua acasă. Raportul caută activitatea pe care o poți preda fără să rămâi tu singurul care o știe.",
          "calitate": "Ai spus că ai verifica mai atent ce iese din firmă, deci raportul pune în față verificarea și regulile scrise.",
          "echipa": "Ai spus că ai lucra cu echipa, deci raportul pune în față coordonarea și procedurile.",
          "nu_stiu": "Nu ai ales încă un scop pentru ziua liberă. Raportul listează activitatea pe care ar putea-o prelua un departament, în ordinea timpului ocupat."
        },
        "inchidere": "Nimic din raport nu e o promisiune de rezultat. E o hartă a ce ar putea merge la departamente și a ce rămâne la tine."
      },
      "castig_mic": {
        "titlu": "Din ce ai spus, automatizarea nu e urgența ta acum",
        "text": "Automatizarea ar prelua acum puțin din cele {ore_luna} ore pe lună: mai puțin de 1,5 ore pe săptămână, după ce scazi verificarea și întreținerea. Primul câștig vine din ce poți face gratuit, fără program nou: {alt_pas}. Dacă situația se schimbă, cu mai mulți clienți, mai mulți oameni sau mai multe canale, poți reface diagnosticul oricând.",
        "text_putine": "Activitatea repetitivă pe care ai trecut-o se adună la circa {ore_luna} ore pe lună. Automatizarea ar prelua puțin din ele, iar un pas fără program te ajută mai mult acum: {alt_pas}. Dacă situația se schimbă, cu mai mulți clienți, mai mulți oameni sau mai multe canale, poți reface diagnosticul oricând.",
        "ore_putine_luna_sub": 40,
        "variante": {
          "fara_munca": "Din ce ai bifat, nu ai activități repetitive care să ocupe mult timp. Asta e o veste bună.",
          "sub_prag": "Cifrele tale sunt mici: circa {ore_luna} ore pe lună, prea puține ca să justifice acum un program nou.",
          "multe_pe_tine": "{ore_tu} din cele {ore_luna} ore pe lună stau pe tine.",
          "toate_pe_tine": "Toate cele {ore_luna} ore pe lună stau pe tine.",
          "multe_pe_echipa": "{ore_echipa} din cele {ore_luna} ore pe lună stau pe echipă.",
          "deja_automat": "Din ce ai spus, cea mai mare parte merge deja pe programe. Aici raportul n-are mult de adăugat."
        },
        "modest": "Câștigul estimat e modest: circa {ore_saptamana} pe săptămână eliberate, după ce scazi verificarea și întreținerea. Îl spunem direct, ca să nu aștepți mai mult de la automatizare. Merită doar ce se recuperează repede, iar restul poate aștepta.",
        "masurare": {
          "titlu": "Ce să măsori și când să refaci diagnosticul",
          "puncte": [
            "Notează două săptămâni cât durează de fapt activitatea pe care ai trecut-o. Cifrele tale reale înlocuiesc reperele noastre.",
            "Numără de câte ori pe lună se oprește o activitate pentru că lipsești sau pentru că nu găsești o informație.",
            "Refă diagnosticul când volumul se dublează, când adaugi un om sau un canal nou, sau peste șase luni."
          ]
        },
        "pasi_alternativi": [
          "să scrii pașii pentru activitatea care depinde de tine",
          "să aduni informațiile firmei într-un singur loc",
          "să rezervi o jumătate de zi pe lună pentru direcția firmei",
          "să stabilești o regulă simplă de verificare înainte să plece o ofertă"
        ]
      },
      "avertisment_ore_nerealiste": {
        "titlu": "Cifrele par prea mari",
        "prag_ore_om_luna": 160,
        "prag_ore_proces_luna": 100,
        "total": "Cifrele pe care le-ai dat se adună la {ore_luna} ore pe lună. Un om lucrează în jur de {ore_om} ore pe lună. Poate lucrează mai mulți oameni la aceleași activități, sau unele durate sunt rotunjite în sus. Verifică înainte să trimiți.",
        "pe_proces": "Pentru «{proces_nume}» ai ajuns la {ore_proces} ore pe lună. Merită verificat: volumul sau durata unei repetări pot fi trecute prea mari.",
        "pe_persoana": "Din răspunsurile tale, {ore_tu} ore pe lună ar sta pe tine. Dacă nu ți se pare real, poți corecta volumele.",
        "buton_corectez": "Corectez cifrele",
        "buton_las": "Așa e, las cifrele"
      },
      "note_metoda": [
        "Cifrele din raport sunt estimări pe răspunsurile tale. Nu sunt măsurători și nu sunt promisiuni de rezultat.",
        "Raportul e calculat din răspunsurile tale, cu reguli fixe pe care le poți vedea. Nu l-a scris un model AI și, cu aceleași răspunsuri, iese mereu la fel.",
        "Duratele de referință pentru fiecare activitate sunt valori de lucru, marcate ca atare. Nu există date publice pe minute pe proces pentru firme mici din România.",
        "Studiile independente arată câștiguri de până la circa 40% din timpul unei sarcini scurte de scris, în laborator, și câștiguri de câteva procente pe orele totale ale oamenilor din firme. Raportul folosește partea prudentă.",
        "Procesele nu se adună simplu. Timpul eliberat la o activitate nu devine automat bani sau ore în plus.",
        "Orice sarcină făcută cu AI cere verificare umană. Timpul de verificare se scade din câștig.",
        "Valoarea orei vine din costul lunar al unui om, cu taxe, împărțit la orele efectiv lucrate într-un an, circa 1.800. Pentru tine e o valoare a timpului, fără legătură cu vreun salariu plătit sau economisit.",
        "Exemplele vin din proiectele noastre proprii, cu clasificarea lor.",
        "Reglementările apar ca informare. Le confirmi cu contabilul sau cu avocatul înainte să le aplici.",
        "Dirijor nu are încă clienți plătitori, deci exemplele de mai sus nu sunt rezultate ale unor clienți."
      ]
    },
    "hero": {
      "variante_titlu": [
        {
          "id": "h1",
          "text": "Ce din firma ta ar putea merge și fără tine?",
          "scor": {
            "relevanta": 5,
            "tensiune": 3,
            "curiozitate": 4,
            "naturalete": 5,
            "originalitate": 4,
            "credibilitate": 5
          },
          "total": 26,
          "trece": true,
          "nota": "Se aude firesc, nu promite nimic și are răspuns onest: «mai nimic»."
        },
        {
          "id": "h2",
          "text": "Ce se întâmplă în firma ta dacă lipsești o săptămână?",
          "scor": {
            "relevanta": 5,
            "tensiune": 4,
            "curiozitate": 4,
            "naturalete": 5,
            "originalitate": 3,
            "credibilitate": 5
          },
          "total": 26,
          "trece": true,
          "nota": "Tensiune mai mare, dar pornește de la o imagine cu risc. Folosită ca întrebare în formular."
        },
        {
          "id": "h3",
          "text": "Câte ore din săptămâna ta merg pe activități pe care le-ar putea face altcineva?",
          "scor": {
            "relevanta": 5,
            "tensiune": 4,
            "curiozitate": 4,
            "naturalete": 3,
            "originalitate": 3,
            "credibilitate": 4
          },
          "total": 23,
          "trece": true,
          "nota": "Promite o cifră. Raportul dă o estimare, deci e la limita credibilității."
        },
        {
          "id": "h4",
          "text": "Câte lucruri ai făcut azi doar pentru că nu le face altcineva?",
          "scor": {
            "relevanta": 5,
            "tensiune": 4,
            "curiozitate": 5,
            "naturalete": 5,
            "originalitate": 2,
            "credibilitate": 5
          },
          "total": 26,
          "trece": false,
          "nota": "Oprit de regulă: originalitatea e sub 3, formularea apare deja în postările și pe site-ul Dirijor."
        },
        {
          "id": "h5",
          "text": "Afli în câteva minute cât din activitatea ta poate fi preluată de AI.",
          "scor": {
            "relevanta": 4,
            "tensiune": 2,
            "curiozitate": 3,
            "naturalete": 3,
            "originalitate": 2,
            "credibilitate": 2
          },
          "total": 16,
          "trece": false,
          "nota": "Sub prag: promite o certitudine pe care raportul nu o are, iar «preluată de AI» sună a promisiune."
        }
      ],
      "alegere": "h1",
      "alternativa": "h2",
      "motiv_alegere": "Are cel mai bun scor fără risc de credibilitate și nu induce frică. h2 rămâne ca întrebare în formular.",
      "titlu": "Ce din firma ta ar putea merge și fără tine?",
      "subtitlu": "Descoperă cât timp și câte resurse consumă procesele din firma ta, ce ai putea automatiza și de unde merită să începi. Dirijor te învață și te ghidează să construiești tu, fără programare, departamente AI care preiau din munca repetată, iar tu aprobi. Nu e un program pe care îl cumperi și nu face treaba în locul tău.",
      "nota": "Estimările diferă de la firmă la firmă și nu sunt promisiuni de rezultat.",
      "buton": "Începe diagnosticul gratuit",
      "sub_buton": "Fără cont. Primul rezultat apare pe ecran, fără date de contact. Planul complet e gratuit și îți cere nume și email; telefonul e opțional.",
      "durata_text": "De obicei {minute} minute.",
      "nota_raport": "Raportul complet e gratuit și cere nume și email; telefonul e opțional."
    },
    "final": {
      "formular": {
        "titlu": "Primește raportul complet",
        "ce_primeste": "Raportul complet e gratuit și se deschide pe loc, pe această pagină. Are automatizările descrise pas cu pas, departamentele, planul pe 30, 60 și 90 de zile și costurile. Cifrele sunt estimări calculate din răspunsurile tale.",
        "campuri": [
          {
            "id": "nume",
            "eticheta": "Nume",
            "obligatoriu": true,
            "de_ce": "Ca să-ți scriem pe nume în raport."
          },
          {
            "id": "email",
            "eticheta": "Email",
            "obligatoriu": true,
            "de_ce": "Aici îți trimitem diagnosticul complet și planul, ca să le poți reciti."
          },
          {
            "id": "telefon",
            "eticheta": "Telefon (opțional)",
            "obligatoriu": false,
            "de_ce": "Marian sau Raluca te poate suna sau îți poate scrie o dată despre raport. Dacă nu vrei, răspunde «stop» la email."
          }
        ],
        "cine_poate_contacta": "Marian sau Raluca te poate suna sau îți poate scrie o dată despre raport. Dacă nu vrei, răspunde «stop» la email.",
        "marketing": {
          "eticheta": "Vreau să primesc și alte mesaje de la Dirijor pe email: idei, materiale și noutăți despre Academie. Mă pot dezabona oricând.",
          "implicit": false,
          "de_ce": "Raportul complet îl primești oricum. Bifează doar dacă vrei și mesaje în plus.",
          "nota": "Nebifat implicit și separat de primirea raportului. Se păstrează data, ora și textul exact al bifei."
        },
        "informare": "Folosim numele, emailul, telefonul (dacă îl dai) și răspunsurile tale ca să-ți deschidem raportul și să te contactăm despre el. Răspunsurile se salvează în browserul tău cel mult 14 zile, iar «Șterge răspunsurile» le scoate oricând. Marian sau Raluca te poate suna sau îți poate scrie o dată despre raport. Dacă nu vrei, răspunde «stop» la email. Detalii în rezumatul de mai jos și în politica de confidențialitate.",
        "buton": "Vreau raportul complet",
        "multumire": "Raportul complet s-a deschis mai jos. Linkul lui, fără date personale, îl găsești la început, ca să-l poți redeschide.",
        "nota_calcul": "Raportul e calculat din răspunsurile tale, cu reguli fixe pe care le poți vedea."
      },
      "invitatie_1la1": {
        "titlu": "Vrei să parcurgem raportul împreună?",
        "text": "Poți cere o discuție 1:1 despre raport. Verificăm împreună cifrele, vedem ce merită făcut primul, vorbim despre direcția firmei și despre dacă Academia de Dirijori ți se potrivește. Dacă nu ți se potrivește, îți spunem asta. Te poate contacta cineva din echipa Dirijor, Marian sau Raluca.",
        "se_potriveste_cand": "Ai câteva activități repetitive mari, ești dispus să scrii pași și vrei să construiești tu, cu ghidaj.",
        "nu_se_potriveste_cand": "Cifrele tale sunt mici sau cauți pe cineva care să facă lucrul în locul tău. Academia te învață să construiești tu, cu ghidaj.",
        "buton": "Vreau discuția 1:1",
        "buton_nu": "Nu acum, doar raportul"
      },
      "email_raport": {
        "subiect": "{nume}, raportul tău de diagnostic",
        "corp": "Bună, {nume},\n\nMai jos e raportul pe care l-ai cerut pe dirijorai.com: {link_raport}\n\nPe scurt: pentru o firmă din {sector_nume} ai trecut {nr_procese} activități, care ocupă în jur de {ore_luna} ore pe lună. Cifra e o estimare pe răspunsurile tale. Rezultatul real depinde de firma ta.\n\nRaportul e calculat din răspunsurile tale, cu reguli fixe pe care le poți vedea. Cifrele merită verificate împreună cu cineva care cunoaște firma, adică tu.\n\nDacă vrei să parcurgem raportul într-o discuție 1:1, răspunde la acest email cu un «da». Dacă nu vrei, nu trebuie să faci nimic.\n\nEchipa Dirijor",
        "nota_marketing_da": "Ai bifat că vrei și alte mesaje de la Dirijor. Te poți dezabona oricând, cu un clic, din orice mesaj.",
        "nota_marketing_nu": "Nu ți-am trimis nimic în plus și nu o vom face fără acordul tău."
      }
    },
    "ui": {
      "marca": "Dirijor",
      "banda_test": "Versiune de test: datele nu pleacă nicăieri.",
      "sari": "Sari la conținut",
      "progres": "Pasul {n} din circa {total}",
      "scurt": {
        "progres": "{n} din {total}",
        "q_domenii": "În ce domeniu lucrează firma ta?",
        "aj_domenii": "Dacă ai mai multe, alege-o pe cea care îți ia cel mai mult timp.",
        "q_activitati": "Ce activități îți consumă cel mai mult timp?",
        "aj_activitati": "Alege cel mult 3.",
        "de_ce_activitate": "De la ele pornește prima automatizare recomandată.",
        "alta": "Altă activitate",
        "q_greseli": "Unde apar greșeli sau întârzieri?",
        "aj_greseli": "Bifează ce s-a întâmplat anul ăsta.",
        "q_ore": "Cât timp pe săptămână ia fiecare activitate?",
        "aj_ore": "Adună timpul tuturor din firmă.",
        "de_ce_ore": "Din aceste răspunsuri estimăm orele pe lună.",
        "ore": { "1": "Sub 2 ore", "2-5": "2-5 ore", "5-10": "5-10 ore", "10-20": "10-20 de ore", "20+": "Peste 20 de ore" },
        "prima": "Prima automatizare recomandată",
        "prima_alta": "O săptămână de măsurat activitatea, ca să alegem ce merită automatizat",
        "preia": "Ce ar prelua Dirijor: un departament AI {unu} și {doi}, iar tu aprobi.",
        "preia_dupa": "Ce ar prelua Dirijor: un departament AI {unu} și {doi}.",
        "preia_final": "Ce ar prelua Dirijor: un departament AI {unu} și {doi}, iar ultimul cuvânt e al tău.",
        "preia_alta": "Ce ar prelua Dirijor: pașii care se repetă din activitatea ta, iar tu aprobi.",
        "poveste": {
          "domenii": { "servicii": "servicii", "comert_online": "comerț online", "comert_fizic": "comerț cu magazin", "productie": "producție", "constructii": "construcții", "horeca": "HoReCa", "educatie": "educație", "sanatate": "sănătate", "imobiliare": "imobiliare", "agentii": "activități de agenție", "cabinete": "servicii de cabinet", "salon": "înfrumusețare", "altele": "un alt domeniu" },
          "echipa": { "2-5": "2-5 oameni", "6-10": "6-10 oameni", "11-20": "11-20 de oameni", "21-50": "21-50 de oameni", "51-250": "51-250 de oameni", "250+": "peste 250 de oameni" },
          "alta": "o altă activitate",
          "oglinda_echipa": "Conduci o firmă din {domenii}, cu {echipa}.",
          "oglinda_solo": "Lucrezi pe cont propriu, în {domenii}.",
          "hartie": "Pe hârtie, treaba ta e să o crești.",
          "hartie_solo": "Pe hârtie, treaba ta e să îți crești afacerea.",
          "realitate": "În realitate, săptămâna se duce pe {activitati}.",
          "circa": "circa",
          "cel_putin": "cel puțin",
          "luna_titlu": "Într-o lună, asta înseamnă",
          "ore_luna": "{cirea} {h} ore pe lună",
          "zile": "Adică vreo {z} zile de lucru de 8 ore.",
          "putin": "E un volum mic. E bine că îl știi.",
          "bara": "{h} ore",
          "bara_plus": "cel puțin {h} ore",
          "verifica": "Cifra trece de 160 de ore pe om într-o lună. Verifică orele alese.",
          "corectez": "Corectez orele",
          "cost_titlu_solo": "Timpul tău, în lei",
          "cost_titlu_echipa": "Timpul echipei, în lei",
          "lei_luna": "{cirea} {lei} lei pe lună",
          "lei_an": "{cirea} {lei} lei pe an",
          "tarif_et": "Tarif pe oră",
          "tarif_um": "lei",
          "cost_nota_solo": "Este echivalentul timpului tău, la un tarif de reper. Poți pune tariful tău. Banii aceștia nu apar pe nicio factură, de aceea se văd greu.",
          "cost_nota_echipa": "Este echivalentul timpului, la un tarif de reper. Poți pune tariful vostru. Banii aceștia nu apar pe nicio factură, de aceea se văd greu.",
          "incidente_titlu": "Ai mai bifat ceva, iar asta nu e în calcul",
          "incidente": {
            "cerere_uitata": "O cerere de la un client a rămas fără răspuns. Unde s-a dus clientul?",
            "oferta_gresita": "O ofertă a plecat cu un preț greșit. Cine a suportat diferența?",
            "termen_ratat": "Un termen sau o programare s-a ratat. Cine a aflat primul, tu sau clientul?",
            "factura_neincasata": "O factură a rămas neîncasată mult timp. Cine a urmărit-o?",
            "material_gresit": "Un material a ieșit cu o greșeală. Cine a observat-o?",
            "comanda_gresita": "O comandă a fost transmisă greșit. Cât a durat reparația?",
            "informatie_negasita": "O informație n-a fost găsită când era nevoie de ea. La cine era?"
          },
          "opriri_titlu": "Dacă lipsești o săptămână, {lista}.",
          "opriri_intrebare": "Ai o firmă sau un loc de muncă din care nu poți lipsi?",
          "opriri_nimic": "Ai răspuns că, dacă lipsești o săptămână, merge totul și fără tine.",
          "opriri_nimic_intrebare": "E un punct de plecare bun. Ai încercat deja?",
          "luni": ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"],
          "an": "Dacă nu schimbi nimic, până în {luna} se mai duc {h} ore.",
          "an_cel_putin": "Dacă nu schimbi nimic, până în {luna} se mai duc cel puțin {h} ore.",
          "an_intrebare": "Ce ai fi construit cu ele?",
          "prima_titlu": "Nu trebuie să le rezolvi pe toate. Se începe cu una.",
          "trecere_titlu": "Vrei pașii, pe hârtie?",
          "trecere_text": "Raportul complet îți arată automatizările, planul și costurile. Lasă numele și emailul mai jos.",
          "estimare": "Estimare din răspunsurile tale, nu o măsurare."
        },
        "salvat_titlu": "Am salvat datele",
        "salvat_text": "Mai sunt câteva întrebări detaliate, opționale, care completează raportul complet. Dacă te oprești aici, cererea ta rămâne înregistrată.",
        "detalii": "Completează raportul",
        "raport_acum": "Vezi raportul acum",
        "gata_titlu": "Raportul tău complet e gata",
        "gata_text": "Include și răspunsurile detaliate pe care le-ai dat.",
        "raport_deschide": "Deschide raportul"
      },
      "progres_scurt": "Ai parcurs {n} din circa {total}",
      "inapoi": "Înapoi",
      "continua": "Continuă",
      "de_ce": "De ce întrebăm?",
      "taste": "Tastele 1-9 aleg un răspuns, Enter continuă.",
      "harta_titlu": "Harta firmei tale",
      "top": {
        "titlu": "Care patru îți iau cel mai mult timp?",
        "ajutor": "Pe celelalte le poți adăuga după rezultat.",
        "de_ce": "Patru activități măsurate bine dau o cifră mai bună decât zece luate pe ghicite. Celelalte rămân în rezultat ca bifate, dar nemăsurate, și le poți măsura după rezultat.",
        "contor": "{n} din {max} alese",
        "maxim": "Ai ajuns la {max}. Debifează una ca să alegi alta."
      },
      "precis": {
        "titlu": "Fă cifrele mai precise",
        "sub": "Opțional. Fiecare răspuns recalculează rezultatul pe loc, iar raportul se deschide oricum.",
        "buton": "Răspunde la câteva întrebări",
        "nemasurate": "Activitățile bifate, dar nemăsurate",
        "nemasurate_sub": "Nu intră în ore și nu sunt în totaluri. Le poți măsura acum.",
        "nemasurate_scurt": "Bifate, dar nemăsurate, deci fără ore în totaluri: {lista}.",
        "masoara": "Măsoară",
        "gata": "Răspuns salvat. Rezultatul s-a recalculat.",
        "nimic_de_adaugat": "Nu mai avem întrebări opționale."
      },
      "harta_sub": "Se completează pe măsură ce răspunzi.",
      "harta_exemplu": "Exemplu",
      "harta_sub_exemplu": "Așa arată harta unei firme de zece oameni. Se golește la prima întrebare și se umple cu firma ta.",
      "harta_exemplu_nota": "Firmă inventată, cifre inventate. Ale tale apar pe măsură ce răspunzi.",
      "harta_exemplu_alt": "Exemplu cu o firmă inventată, nu a ta.",
      "harta_alt_intro": "Harta firmei tale, văzută de sus ca o orchestră.",
      "start": {
        "harta_nota": "Fiecare loc din orchestră e un departament. Vezi cine îl ține azi.",
        "pasi": [
          "Spui cum lucrează firma ta, alegând din variante.",
          "Vezi pe loc orele pe activități și prima automatizare.",
          "Ceri, dacă vrei, planul complet: ce poți automatiza, în ce ordine și cum începi."
        ]
      },
      "sector": {
        "de_ce_extra": ""
      },
      "procese": {
        "alte": "Alte activități din firmă",
        "alte_ajutor": "Activități care nu apar în lista domeniului tău.",
        "alta_et": "Altă activitate, dacă nu o găsești în listă (opțional)",
        "alta_ajutor": "O scrii pe scurt. Rămâne doar în acest browser și nu se trimite nicăieri.",
        "alta_ph": "de exemplu: reclamații la garanție",
        "alta_nemasurata": "Rămâne nemăsurată: nu intră în ore.",
        "alte_inchide": "Ascunde celelalte activități",
        "contor": "{n} alese",
        "maxim": "Ai ajuns la {max}. Debifează una ca să alegi alta.",
        "niciuna_alege": "Alege cel puțin o activitate, sau spune că niciuna nu se potrivește."
      },
      "proces": {
        "volum_et": "Cât de des?",
        "durata_et": "Cât durează?",
        "cine_et": "Cine o face?",
        "mod_et": "Cum se face azi?",
        "volum_exact": "Scriu cifra exactă",
        "volum_exact_et": "Cifra exactă pe {perioada}",
        "volum_deloc": "Deloc",
        "nu_stiu": "Nu știu",
        "durata_exact": "Scriu minutele",
        "durata_exact_et": "Minute pentru o {unitate_sg}",
        "durata_nu_stiu": "Nu știu, folosiți reperul",
        "durata_reper": "Reper de lucru: {minute} de minute pentru o {unitate_sg}.",
        "min": "min",
        "chip_numar": "{n}",
        "linie": "circa {ore} ore pe {perioada}",
        "linie_luna": "circa {ore} ore pe lună",
        "linie_lipsa": "Alege cât de des și vezi cât se adună.",
        "linie_reper": "cu reperul nostru de {minute} minute",
        "de_la_tine": "durata ta",
        "ora_unitate": "ore",
        "perioada_saptamana": "săptămână",
        "perioada_luna_scurt": "pe lună",
        "perioada_saptamana_scurt": "pe săptămână",
        "schimba": "Schimbă",
        "perioada_luna": "lună",
        "la_perioada": {
          "saptamana": "pe săptămână",
          "luna": "pe lună"
        },
        "pas": "Activitatea {n} din {total}",
        "ultim_et": "Numărul exact, dacă îl știi",
        "ultim_ajutor": "Fără el, cifra poate ieși mai mică decât în realitate.",
        "ns_nota": "Fără cifră, activitatea rămâne în listă, dar nu intră în ore."
      },
      "interludiu": {
        "titlu": "Harta începe să se vadă",
        "text": "Cele {nr_procese} activități se adună la circa {ore_luna} ore pe lună. {impartire}",
        "impartire_solo": "Toate sunt ale tale.",
        "impartire": "{ore_tu} stau pe tine, {ore_echipa} pe echipă.",
        "mai_sus": "Cea mai mare parte e la «{proces_top}».",
        "buton": "Mai avem câteva întrebări",
        "cifre": "{k} din {n} activități au cifre.",
        "fara_cifre": "Fără cifre: {lista}.",
        "insuficient": "Cu atât nu putem judeca încă. Poți continua, dar rezultatul va spune asta.",
        "fara_ore": "Încă nu avem destule ore ca să desenăm harta. Mai avem câteva întrebări despre firmă."
      },
      "verificare": {
        "titlu_ore": "Cifrele par prea mari",
        "titlu_suprapunere": "Se poate să numeri aceeași activitate de două ori",
        "suprapunere": "Ai trecut «{a}» și «{b}». Cele două se ating, așa că o parte din ore ar putea fi în ambele.",
        "suprapunere_buton_corect": "Corectez cifrele",
        "suprapunere_buton_las": "Sunt activități diferite, las cifrele",
        "ore_luna_om": "Un om lucrează în jur de {ore_om} ore pe lună.",
        "cele_mari": "Cele mai mari: {lista}.",
        "buton_continua": "Continuă cu rezultatul"
      },
      "rezultat": {
        "titlu_pagina": "Rezultatul tău",
        "ore_luna": "ore pe lună",
        "zile": "adică circa {zile} zile de lucru",
        "zile_1": "adică circa o zi de lucru",
        "impartire_tu": "ale tale",
        "impartire_echipa": "ale echipei",
        "impartire_solo": "toate ale tale",
        "rezumat_parte": "Activitatea pe care ai trecut-o ocupă",
        "prima_titlu": "Prima ta mișcare",
        "prima_ore": "Circa {lo}-{hi} ore de lucru la început.",
        "prima_ore_diy": "Circa {lo}-{hi} ore de lucru la început, dacă o construiești tu.",
        "prima_ore_specialist": "Circa {lo}-{hi} ore de lucru la început, ale unui specialist sau ale unui om desemnat. Ție îți rămân deciziile și aprobările.",
        "prima_elib": "După ce scazi verificarea și întreținerea, poate elibera circa {ore} ore pe săptămână.",
        "prima_elib_fara": "Nu e o automatizare, deci nu e o cifră de ore eliberate aici.",
        "prima_deblocheaza": "Deschide drumul pentru: {lista}.",
        "prima_automatizare": {
          "titlu": "Automatizezi «{proces_nume}»",
          "text": "Din ce ai spus, aici se adună multe ore care se pot prelua, iar efortul se recuperează repede. Tu decizi ce pleacă și ce rămâne la tine."
        },
        "prima_reorganizare": {
          "titlu": "Pui în ordine «{proces_nume}»",
          "text": "Pașii nu sunt scriși, iar informațiile stau în mai multe locuri. O automatizare ar copia dezordinea, deci scrii întâi pașii și abia apoi automatizezi.",
          "incident": "La «{proces_nume}» ai bifat o greșeală din ultimul an, iar pașii nu sunt scriși. Scrii întâi pașii și un control simplu, apoi automatizezi."
        },
        "prima_fundatie": {
          "titlu": "Pui bazele",
          "titlu_informatie": "Completezi și ordonezi informațiile",
          "informatie": "Din ce ai spus, informația nu se găsește când ai nevoie de ea. Întâi completezi ce lipsește și o pui în ordine, într-un singur loc: prețuri, clienți, pași scriși. Orice automatizare sau delegare se sprijină pe ea.",
          "general": "Înainte de orice automatizare, strângi într-un loc prețurile, clienții și pașii scriși. Fără ele, un departament AI lucrează pe ghicite.",
          "baza_raspunsuri": "Scrii baza de răspunsuri: întrebările primite des și răspunsurile tale. De ea depind răspunsurile automate către clienți.",
          "surse_date": "Aduci datele din care se fac rapoartele într-un singur loc. Fără ele, raportul automat nu are din ce să se hrănească."
        },
        "prima_delegare": {
          "titlu": "Predai ceva din ce ții acum tu",
          "text": "Alegi o activitate pe care o ții tu azi, îi scrii pașii pe o pagină și o dai unui coleg sau unui departament. Tu rămâi cu aprobarea.",
          "cu_proces": "Alegi «{proces_nume}», îi scrii pașii pe o pagină și o dai unui coleg sau unui departament. Tu rămâi cu aprobarea.",
          "cu_urmeaza": "Duci peste jumătate din orele firmei, iar «{urmeaza_nume}» ți-ar elibera singură doar circa {ore} ore pe săptămână din ale tale. Predai întâi o activitate ce stă pe tine: îi scrii pașii pe o pagină și o dai unui coleg sau unui departament. Imediat după, sau în paralel, pornești «{urmeaza_nume}»."
        },
        "prima_directie": {
          "titlu": "Îți faci timp pentru direcție",
          "text": "Blochezi în calendar o jumătate de zi, numai pentru ce vrei să faci în următoarele trei luni. Restul vine din ea."
        },
        "banda_titlu": "Banda lunii",
        "banda_valoare_titlu": "Unde se duce timpul și cât valorează",
        "mai_mult_banda": "Pe fiecare activitate, cu orele care se pot elibera",
        "mai_mult_idei": "Cele {n} {idei_cuvant}, cu cât cere fiecare",
        "invitatie_cuprins_titlu": "Cuprinsul raportului tău",
        "mai_mult_dep": "Ce preia și ce rămâne la tine",
        "mai_mult_blocaj": "Ce înseamnă și ce poți face",
        "mai_mult_aut": "Cum arată azi și după, ce rămâne la tine",
        "banda_sub": "Activitatea din firmă, pe luna obișnuită, și partea care s-ar putea elibera.",
        "banda_leg_consumat": "Ore consumate",
        "banda_leg_prudent": "Poate fi eliberat, estimare prudentă",
        "banda_leg_interm": "Până la, estimare intermediară",
        "banda_total": "Prudent {p} pe lună, până la {i}.",
        "banda_elib": "{t} se pot elibera",
        "banda_fara": {
          "auto": "Deja automatizată, nu mai are ce elibera.",
          "nerecomandata": "Prea rară sau prea scurtă ca să merite automatizată acum.",
          "reorganizeaza": "Mai întâi o pui în ordine, abia apoi poate elibera timp.",
          "dupa_fundatie": "Elibera timp abia după ce pui bazele, deci nu o numărăm încă.",
          "mai_tarziu": "Vine după primele automatizări, deci nu o numărăm încă.",
          "putin": "Elibera mai puțin de o oră pe lună."
        },
        "blocaj_info_titlu_fara": "Informația nu se găsește când ai nevoie de ea",
        "blocaj_info_poti_fara": "Notează ce informație n-a fost găsită și de ce, apoi completează ce lipsea în locul unde ții informațiile.",
        "blocaj_info_poti_program": "Notează ce informație n-a fost găsită și de ce (nu era în program, nu era actuală sau nu știai unde s-o cauți), apoi completează acolo ce lipsea. Un departament poate căuta apoi în program în locul tău.",
        "blocaj_cereri_titlu_opriri": "Răspunsurile către clienți se opresc dacă lipsești",
        "blocaj_cereri_inseamna_opriri": "Cât timp răspunsul către client depinde de tine, fiecare zi în care lipsești întârzie răspunsul.",
        "prima_blocaj_ramas": "Blocajul 1, «{titlu}», rămâne cel mai mare și ține de oameni și decizii, nu de un program. Pașii lui sunt mai jos, la blocaje, și îi poți începe în paralel, fără să aștepți prima mișcare.",
        "prima_blocaj_atacat": "Blocajul 1, «{titlu}», e chiar cel pe care îl atacă prima mișcare. Pașii lui, pe care îi poți începe și singur, sunt mai jos, la blocaje.",
        "banda_nimic": "La activitatea ta, estimarea nu arată ore care să merite eliberate acum.",
        "valoare_titlu": "Cât valorează timpul",
        "valoare_consumat": "Valoarea timpului consumat",
        "valoare_luna": "pe lună",
        "valoare_eliberat": "Echivalent în valoarea timpului",
        "valoare_timp_eliberat": "Timp net eliberat",
        "ordin_nota": "Firma ta are peste 50 de oameni, așa că toate cifrele sunt ordine de mărime. Înainte de orice decizie, măsoară două săptămâni cât ocupă de fapt aceste activități.",
        "valoare_interval": "{a} - {b} lei pe lună",
        "valoare_ore_interval": "{a} - {b} ore pe lună",
        "valoare_nota": "Valoarea timpului, nu bani economisiți. Timpul eliberat nu se transformă singur în venit sau în salarii nefăcute.",
        "valoare_impartire": "{eu} lei din timpul tău, {echipa} lei din timpul echipei",
        "valoare_ale_tale": "din care ale tale: {t}",
        "valoare_zero": "Din ce ai spus, automatizarea nu eliberează ore care să conteze acum, deci nu punem nicio cifră aici.",
        "harta_titlu": "Harta firmei tale",
        "harta_azi": "Azi",
        "harta_cu": "Cu departamente AI",
        "harta_intro_azi": "Așa arată azi: cine ține fiecare loc din orchestră. Liniile groase arată cât execuți tu direct.",
        "harta_intro_cu": "Cu departamente AI, locurile marcate trec la un departament care execută. Tu rămâi cu aprobarea, deci liniile devin subțiri.",
        "harta_comutator": "Vezi harta",
        "blocaje_titlu": "Cele {n} blocaje din răspunsurile tale",
        "blocaje_titlu_unul": "Blocajul din răspunsurile tale",
        "blocaj_ce_inseamna": "Ce înseamnă",
        "blocaj_ce_poti": "Ce poți face singur",
        "blocaje_niciunul": "Din răspunsuri nu iese un blocaj mare. Asta e o veste bună.",
        "dep_fara_titlu": "Fără ore calculate, dar cu semnale din răspunsurile tale",
        "dep_fara_sub": "Aici nu ai ales nicio activitate repetitivă, deci nu avem ore. Le arătăm pentru că ai menționat altceva.",
        "dep_fara_text": "Ai menționat aici {lista}.",
        "dep_semnal": {
          "idee": "o idee amânată ({x})",
          "extern": "o cheltuială cu cineva din afară ({x})",
          "incident": "o greșeală sau o întârziere ({x})",
          "directie": "direcția firmei ({x})",
          "scop": "scopul firmei ({x})",
          "frana": "o frână ({x})"
        },
        "dep_titlu": "Departamentele cu cel mai mare potențial",
        "dep_sub": "Un departament AI pregătește, tu aprobi. Cifrele sunt orele pe lună care se pot elibera, în estimarea intermediară.",
        "dep_ore": "circa {ore} pe lună",
        "dep_ramane": "Rămâne la tine",
        "dep_motive": {
          "ore_eliberate_mari": "Aici se poate elibera cel mai mult timp.",
          "pondere_eliberata_buna": "O parte mare din activitatea de aici se poate prelua.",
          "ore_consumate_mari": "Aici se consumă multe ore.",
          "semnal_declarat": "Ai menționat aici și o idee, o greșeală sau o cheltuială.",
          "gol_declarat": "Ai idei sau cheltuieli aici, dar nu are cine să le țină.",
          "directie_recenta": "Ai rezervat recent timp pentru direcție."
        },
        "aut_titlu": "Trei automatizări concrete",
        "aut_sub": "Alese din activitatea ta, în ordinea în care merită începute.",
        "aut_azi": "Azi",
        "aut_dupa": "După",
        "aut_ore": "{t} pe lună eliberate",
        "aut_ore_zero": "Aproape nicio oră",
        "aut_ramane": "Rămâne la tine",
        "aut_pas": "Primul pas gratuit",
        "aut_clase": {
          "incepe": "Poți începe acum",
          "reorganizeaza": "Întâi o pui în ordine, apoi o automatizezi",
          "dupa_fundatie": "Merge după ce pui bazele",
          "mai_tarziu": "Mai târziu, după primele"
        },
        "aut_fara": "Din ce ai spus, nu iese încă nicio automatizare care să merite începută.",
        "idei_titlu": "Ce ai putea construi cu orele astea",
        "idei_sub": "Ai ales {n} {idei_cuvant}. În primele 90 de zile, timpul tău eliberat e de {t}, în estimarea prudentă și în cea intermediară.",
        "idei_ajung_toate": "Orele eliberate ajung pentru toate ideile alese.",
        "idei_ajung_unele": "Ajung pentru {k} din {n}: {lista}.",
        "idei_aproape": "Aproape ajung pentru cea mai mică idee, «{nume}», care cere {lo}-{hi} ore. {dupa}",
        "idei_lipsesc": "Nu ajung încă pentru nicio idee întreagă. Pentru cea mai mică, «{nume}», care cere {lo}-{hi} ore, îți lipsesc încă circa {lipsesc} ore. {dupa}",
        "idei_dupa_automat": "Restul vine după ce primele automatizări merg.",
        "idei_dupa_delegare": "Restul vine după ce predai prima activitate și scrii pașii, ca să-ți rămână ore libere.",
        "idei_sub_zero": "Ai ales {n} {idei_cuvant}, cu orele de lucru de care ar avea nevoie.",
        "idei_zero": "Din ce ai trecut, în primele 90 de zile nu rămân ore libere pentru tine, deci nu ajung încă pentru nicio idee. Cea mai mică, «{nume}», cere {lo}-{hi} ore. {dupa_ideile}",
        "idei_dupa_automat_zero": "Ideile vin după ce primele automatizări merg.",
        "idei_dupa_delegare_zero": "Ideile vin după ce predai prima activitate și scrii pașii, ca să-ți rămână ore libere.",
        "idei_neincape": "Nu încape în primele 90 de zile",
        "idei_nevoie": "Cere {lo}-{hi} ore de lucru",
        "idei_prudent": "Încape și în estimarea prudentă",
        "idei_interm": "Încape doar în estimarea intermediară",
        "idei_ore": "{lo}-{hi} ore de lucru",
        "idei_niciuna": "În primele 90 de zile orele eliberate nu ajung pentru ideile tale. După ce primele automatizări merg, le reiei.",
        "idei_fara": "N-ai bifat idei amânate, deci aici nu avem ce așeza.",
        "idei_primul": "Primul pas",
        "precizie_titlu": "Cât de precise sunt cifrele",
        "precizie_niveluri": {
          "cifrele_tale": "Cifrele sunt în mare parte ale tale",
          "mixt": "Cifrele sunt pe jumătate ale tale, pe jumătate repere de lucru",
          "orientativ": "Cifrele sunt orientative"
        },
        "precizie_text": {
          "cifrele_tale": "Ai dat volume și durate, așa că rezultatul stă mai ales pe ce ai spus tu.",
          "mixt": "O parte din cifre sunt ale tale, o parte sunt repere de lucru pe care le-am pus noi.",
          "orientativ": "Multe cifre sunt repere de lucru, așa că rezultatul arată un ordin de mărime."
        },
        "precizie_ridica": "Ce ar ridica precizia",
        "precizie_cresc": {
          "durata_proceselor": "Durata exactă pentru: {lista}.",
          "volum_exact": "Numărul exact, nu intervalul, pentru: {lista}.",
          "cost_eu": "Cât ai plăti pe cineva care să facă activitatea ta.",
          "cost_om": "Cât costă omul care face cele mai multe dintre activități.",
          "campuri_lipsa": "Răspunsurile la întrebările opționale din «Fă cifrele mai precise».",
          "alege_procese": "Alege activitatea din firmă, ca să avem cu ce calcula.",
          "verifica_orele_declarate": "Verifică orele care păreau prea mari."
        },
        "calcul_titlu": "Cum am calculat",
        "calcul_intro": "Calculul e făcut cu reguli fixe, din răspunsurile tale. Nu l-a scris un model AI și nu iese altfel la o a doua rulare. Aici sunt formulele, cu cifrele tale.",
        "calcul_formula": "ore pe lună = număr de repetări × minute pe repetare ÷ 60 × 4,33 (dacă activitatea e pe săptămână)",
        "calcul_valoare": "valoare = ore × cost orar. Costul orar vine din costul lunar al unui om, împărțit la circa 150 de ore pe lună.",
        "calcul_liber": "timp eliberat = ore × procent care se poate prelua × cât din activitate e încă de mână × pregătirea firmei",
        "calcul_cost_orar": "Costul orar folosit: {eu} lei pentru tine, {om} lei pentru echipă{implicit}.",
        "calcul_implicit": " (cel puțin una e valoare de lucru, nu răspunsul tău)",
        "calcul_pregatire": "Pregătirea firmei: {scor} din 100, factor {factor}.",
        "calcul_col": {
          "activitatea": "Activitatea",
          "volum": "Repetări",
          "durata": "Durata",
          "ore": "Ore pe lună",
          "valoare": "Valoare pe lună",
          "prudent": "Preluabil, prudent",
          "interm": "Preluabil, intermediar"
        },
        "calcul_min": "{n} min",
        "calcul_reper": "{n} min (reper)",
        "calcul_pe_sapt": "pe săptămână",
        "calcul_pe_luna": "pe lună",
        "calcul_total": "Total",
        "calcul_notele": "Note despre metodă",
        "invitatie_titlu": "Raportul complet, gratuit",
        "invitatie_sub": "Cu numele și emailul tău îl deschizi chiar aici, pe loc.",
        "invitatie_are": "Ce mai are raportul complet",
        "invitatie_lista": {
          "automatizari": "{n} automatizări descrise pas cu pas: ce face departamentul, ce rămâne la tine, ce ai de pregătit.",
          "departamente": "Toate cele {n} departamente: cele cu potențial detaliate, restul pe scurt, ca să vezi că toate au fost privite.",
          "plan": "Planul pe 30, 60 și 90 de zile, cu ordinea și orele fiecărui pas.",
          "costuri": "Costurile: instrumente pe lună, ore de implementare, în ce interval se recuperează.",
          "simulator": "Simulatorul cererilor care se pierd, ca ordin de mărime.",
          "sector": "Reglementările și ce nu se automatizează în {sector}.",
          "mic_blocaje": "Cele {n} blocaje din răspunsurile tale, fiecare cu dovada ei și cu ce poți face singur, gratuit.",
          "mic_economie": "Unde se duce timpul și cât valorează, cu formulele la vedere.",
          "mic_plan": "Un plan pe 30, 60 și 90 de zile fără program nou: predai o activitate, pui informațiile într-un loc, rezervi timp pentru direcție.",
          "mic_masurare": "Ce să măsori în următoarele luni și când merită refăcut diagnosticul."
        },
        "invitatie_previzualizare": "Cuprinsul raportului tău",
        "invitatie_cuprins": {
          "rezumat": "Rezumat executiv",
          "harta": "Harta departamentelor",
          "automatizari": "Automatizările tale",
          "plan": "Planul pe 30, 60 și 90 de zile",
          "plan_mic": "Planul pe 30, 60 și 90 de zile, fără program nou",
          "costuri": "Costuri și instrumente",
          "sector": "Ce știi despre {sector}"
        },
        "formular_titlu_nou": "Deschide raportul complet",
        "formular_gratuit": "Gratuit. Îl vezi pe loc, pe această pagină.",
        "insuf_titlu": "Din ce ai putut spune, nu putem judeca încă",
        "insuf_text": "Pentru {fara} din {toate} activități nu avem cifre, așa că nu putem spune cât timp se duce și ce merită automatizat. Notează două zile cât durează fiecare, apoi revino și refă diagnosticul: cu cifrele tale, rezultatul iese în câteva minute.",
        "insuf_fara": "Fără cifre: {lista}.",
        "insuf_cu": "Cu cifre: {lista}.",
        "subestimate": "La {lista} ai ales cel mai mare interval, fără numărul exact. Cifra de aici poate fi mai mică decât în realitate.",
        "ora_reper": "cu {lei} lei pe oră ca reper, nu salariul tău",
        "ora_reper_doi": "cu {eu} lei pe oră pentru tine și {om} lei pe oră pentru echipă, ca reper, nu salariul tău",
        "mic_firma": "Cea mai mare activitate e «{nume}»: circa {ore} pe lună. Un program nou ar costa mai mult timp decât eliberează la volumul de azi. Timpul scade mai repede dacă o predai: îi scrii pașii pe o pagină și o dai unui coleg.",
        "mic_firma_deleg": "Cea mai mare activitate e «{nume}»: circa {ore} pe lună, iar o parte din ea stă pe tine. Un program nou ar costa mai mult timp decât eliberează la volumul de azi. Timpul scade mai repede dacă predai o parte din ea unui coleg.",
        "mic_provizoriu": "Concluzia e provizorie: o mare parte din timp se duce pe coordonare sau pe activități fără cifre. Dacă le măsori și pe ele, rezultatul se poate schimba.",
        "mic_titlu_provizoriu": "Din ce ai măsurat, câștigul e mic, dar nu avem toată imaginea",
        "rasp_titlu": "Răspunsurile tale",
        "rasp_sub": "Schimbă un răspuns și rezultatul se recalculează, fără să o iei de la capăt.",
        "rasp_schimba": "Schimbă",
        "rasp_nerasp": "fără răspuns",
        "prima_nu_cel_mare": "Nu începem cu «{mare}», deși ocupă cel mai mult timp, pentru că {motiv}.",
        "prima_motiv_gol": "pașii nu sunt scriși, iar o automatizare ar copia dezordinea",
        "prima_motiv_recuperare": "«{nume}» se recuperează mai repede și deschide drumul spre restul",
        "prima_motiv_om": "mai întâi trebuie predată o parte din ce stă pe tine",
        "prima_motiv_mic": "o automatizare acolo ar elibera prea puține ore față de efortul ei",
        "prima_automatizarea": "Automatizarea: {nume}",
        "primesti_titlu": "Ce primești în raportul complet",
        "primesti_aut": "Automatizarea pentru «{nume}»: azi, după, ce rămâne la tine și primul pas, pe cifra ta de circa {ore} pe lună.",
        "primesti_dep": "Harta departamentelor: {lista}.",
        "primesti_plan": "Planul pe 30, 60 și 90 de zile, cu costurile pe automatizare.",
        "primesti_blocaj": "Blocajul «{titlu}», cu pașii lui.",
        "primesti_mic": "Pașii fără program nou, pe cifra ta de circa {ore} pe lună.",
        "sticky": "Deschide raportul",
        "scurt_operator": "Operator: Entertain Show Events SRL.",
        "castig_mic_alt": "Pasul care te ajută mai mult acum",
        "castig_mic_raport": "Dacă vrei totuși raportul complet, tot îl poți deschide.",
        "fara_procese_titlu": "Fără ore, dar cu ce ai spus despre firmă",
        "fara_procese_text": "Nu ai ales activități repetitive, deci nu calculăm ore. Ai răspuns însă la întrebări despre dependența de tine, idei și direcție, iar blocajele de mai jos pornesc din ele.",
        "reia": "Ia de la capăt",
        "reia_titlu": "Refă diagnosticul",
        "link_titlu": "Linkul raportului tău",
        "link_text": "Fără date personale în el. Cine îl deschide vede raportul, nu numele tău.",
        "link_copiaza": "Copiază linkul",
        "link_copiat": "Link copiat",
        "discutie_titlu": "Vrei să parcurgem raportul împreună?",
        "discutie_ok": "Am notat că vrei discuția 1:1. Te poate contacta cineva din echipa Dirijor, Marian sau Raluca.",
        "test_notificare": "Versiune de test: nu am trimis nimic nicăieri."
      },
      "formular": {
        "nume": "Nume",
        "email": "Email",
        "telefon": "Telefon (opțional)",
        "marketing_titlu": "Mesaje în plus",
        "erori": {
          "nume": "Scrie numele tău, cel puțin două litere.",
          "email": "Scrie un email valid, de forma nume@domeniu.ro.",
          "telefon": "Scrie un telefon valid, de exemplu 0722 123 456.",
          "spam": "Ceva nu s-a potrivit. Mai verifică o dată și încearcă din nou.",
          "repede": "Citește informarea de mai jos, apoi apasă din nou.",
          "productie": "Trimiterea nu e pornită în această versiune.",
          "retea": "Nu s-a putut trimite. Încearcă din nou în câteva minute."
        },
        "informare_buton": "Cum folosim datele tale",
        "privacy_link": "Politica de confidențialitate completă",
        "informare": {
          "operator": "Operator: Entertain Show Events SRL.",
          "scop": "Scop: pregătirea și deschiderea raportului tău și contactarea ta despre raport, prin telefon, SMS, WhatsApp sau email.",
          "temei": "Temei: art. 6 alin. (1) lit. b) GDPR pentru raportul cerut de tine, interesul legitim (art. 6 alin. (1) lit. f)) pentru contactul despre raport. Mesajele în plus doar cu acordul tău, art. 6 alin. (1) lit. a).",
          "durata": "Durată: 2 ani de la ultima ta acțiune, apoi ștergem datele.",
          "drepturi": "Drepturi: acces, rectificare, ștergere, restricționare, opoziție, portabilitate și retragerea acordului, oricând, scriind la adresa din politica de confidențialitate. Poți depune plângere la ANSPDCP, www.dataprotection.ro."
        },
        "loading": "Se deschide raportul...",
        "gata": "Raportul s-a deschis mai jos.",
        "capcana": "Nu completa acest câmp"
      },
      "progres_salvat": {
        "titlu": "Ai un diagnostic început",
        "text": "Răspunsurile tale sunt salvate în acest browser. Datele de contact nu se salvează niciodată.",
        "continua": "Continuă de unde ai rămas",
        "capat": "Ia de la capăt",
        "sterge": "Șterge răspunsurile",
        "sters": "Răspunsurile salvate au fost șterse.",
        "nota_footer": "Răspunsurile se salvează în acest browser cel mult 14 zile."
      },
      "raport_lipsa": "Raportul complet nu s-a încărcat. Reîncarcă pagina.",
      "link_invalid": "Linkul raportului nu e valid. Poți face diagnosticul de la început.",
      "subsol": {
        "drepturi": "Dirijor, un proiect Entertain Show Events SRL",
        "privacy": "Confidențialitate",
        "termeni": "Termeni",
        "estimare": "Cifrele sunt estimări pe răspunsurile tale, nu promisiuni de rezultat."
      },
      "harta": {
        "stari": {
          "tu": "ține tu",
          "echipa": "ține echipa",
          "impartit": "împărțit între tine și echipă",
          "nimeni": "nu îl ține nimeni",
          "neanalizat": "neanalizat încă",
          "ai": "poate fi preluat de un departament AI"
        },
        "legenda": {
          "tu": "Tu",
          "echipa": "Echipa",
          "impartit": "Împărțit",
          "nimeni": "Nimeni",
          "neanalizat": "Nu ne-ai spus despre el",
          "ai": "Departament AI"
        },
        "legenda_linii": "Linia de la «Tu» arată cât execuți direct. Cu departamente AI devine linie de aprobare.",
        "podium": "Tu",
        "nume": {
          "strategie": "Strategie",
          "research": "Research",
          "vanzari": "Vânzări",
          "marketing": "Marketing",
          "design": "Design",
          "video": "Video",
          "clienti": "Clienți",
          "produse": "Produse",
          "admin": "Admin",
          "calitate": "Calitate",
          "coordonare": "Coordonare"
        },
        "ore": "circa {ore} ore pe lună"
      }
    }
  };

  // Înlocuiește {loc} cu valori. Locurile fără valoare rămân vizibile, ca să se vadă ce lipsește.
  continut.umple = function (sablon, valori) {
    return continut.acorda(String(sablon).replace(/\{([a-z0-9_]+)\}/gi, function (m, k) {
      return valori && valori[k] !== undefined && valori[k] !== null ? String(valori[k]) : m;
    }));
  };

  // Ce a ales la «vreau», la persoana a doua, plus locul de unde isi poate face timp. null = intrebare nepusa.
  // `mic`: castigul din automatizare e prea mic ca sa numim un proces.
  continut.vreauFraze = function (S, mic) {
    var X = continut.ui.v3.vreau_rezultat;
    if (!S.vreau || !(S.vreau === 'altceva' || X[S.vreau])) return null;
    var ales = S.vreau !== 'altceva' ? X.ales.replace('{x}', function () { return X[S.vreau]; })
      : (S.vreau_alt ? X.scris.replace('{x}', function () { return S.vreau_alt; }) : X.altceva);
    var R = S.recomandare, id = R.activitate;
    if (R.tip === 'departament') id = (R.candidati.filter(function (c) { return c.etaj === R.departament.nivel; })[0] || { activitati: [] }).activitati[0];
    // fara departament ales: locul cu cele mai multe ore de castigat (e despre timp, nu despre alegere)
    if (!id) id = (S.activitati.filter(function (x) { return x.net; }).sort(function (i, j) { return j.net.mid - i.net.mid; })[0] || {}).id;
    var p = !mic ? S.activitati.filter(function (x) { return x.id === id; })[0] : null;
    var nume = p ? String(p.nume) : '';
    if (nume && !/[A-ZĂÂÎȘȚ]/.test(nume.split(' ')[0].slice(1))) nume = nume.charAt(0).toLowerCase() + nume.slice(1);
    return { ales: ales, timp: nume ? X.cu.replace('{proces}', function () { return nume; }) : X.fara };
  };

  // Acordul numeralului cu substantivul: «1 ore» -> «o oră», «20 ore» -> «20 de ore», «2 de ore» -> «2 ore».
  // La interval (3-20 ore) conteaza ultimul numar. Locurile {x} nefilate raman neatinse.
  var UNITATI = { ore: ['ore', 'o oră', 'f'], 'oră': ['ore', 'o oră', 'f'], zile: ['zile', 'o zi', 'f'], zi: ['zile', 'o zi', 'f'],
    minute: ['minute', 'un minut', 'n'], minut: ['minute', 'un minut', 'n'], 'pași': ['pași', 'un pas', 'n'], pas: ['pași', 'un pas', 'n'],
    lei: ['lei', 'un leu', 'n'], leu: ['lei', 'un leu', 'n'], 'săptămâni': ['săptămâni', 'o săptămână', 'f'], 'săptămână': ['săptămâni', 'o săptămână', 'f'] };
  var RE_ACORD = /((?:\d[\d.]*(?:,\d+)?\s*[-–]\s*)?)(?<![\d.,])(\d[\d.]*(?:,\d+)?)(\s+de)?\s+(ore|oră|zile|zi|minute|minut|pași|pas|lei|leu|săptămâni|săptămână)(?![\p{L}\d])/gu;
  // Doar cuvantul acordat, pentru cifre afisate separat: unitate(1,'ore') = «oră», unitate(20,'ore') = «de ore».
  continut.unitate = function (n, cuv) {
    return continut.acorda(Math.round(n) + ' ' + cuv).replace(/^\S+\s+/, '');
  };
  continut.acorda = function (t) {
    t = String(t);
    return t.replace(RE_ACORD, function (m, pre, nr, de, un, pos, intreg) {
      var u = UNITATI[un];
      if (!u) return m;
      if (nr.indexOf(',') >= 0) return pre + nr + ' ' + u[0];
      var n = parseInt(nr.replace(/\./g, ''), 10);
      if (!isFinite(n)) return m;
      if (n === 1 && !pre) {
        var inceput = pos === 0 || /[.!?:]\s*$/.test(intreg.slice(0, pos));
        return inceput ? u[1].charAt(0).toUpperCase() + u[1].slice(1) : u[1];
      }
      var m100 = n % 100;
      var cuDe = n > 0 && (m100 === 0 || m100 >= 20);
      return pre + nr + (cuDe ? ' de ' : ' ') + u[0];
    });
  };

  /* ---- texte pe domeniu (doar text: fara coeficienti, fara valori «v»). Verificate cu teste/domenii.test.js ---- */
  (function () {
    var magazin = {};
    ['ajutor', 'intrebare_volum', 'azi', 'dupa', 'face_ai', 'ramane_om', 'resurse', 'instrumente', 'dependente', 'riscuri', 'control', 'primul_pas', 'exemplu'].forEach(function (k) { magazin[k] = continut.procese.a_comenzi[k]; });
    function pune(sectoare, id, texte) {
      sectoare.forEach(function (s) {
        var sec = continut.sectoare[s];
        sec.suprascrieri = sec.suprascrieri || {};
        var o = sec.suprascrieri[id] = sec.suprascrieri[id] || {};
        Object.keys(texte).forEach(function (k) { o[k] = texte[k]; });
      });
    }
    function baza(id, texte) { Object.keys(texte).forEach(function (k) { continut.procese[id][k] = texte[k]; }); }

    // Comenzile: baza e neutra (nu presupune magazin sau depozit); magazinul online pastreaza textele lui.
    baza('a_comenzi', {
      ajutor: 'Preluarea comenzilor, trimiterea lor mai departe și confirmările. Ce spui clientului despre starea comenzii e la «Starea comenzii sau a lucrării».',
      azi: 'Comenzile vin pe email, pe mesaj sau prin telefon și se copiază de mână dintr-un loc în altul. Greșelile apar, de obicei, la copiat.',
      dupa: 'Comenzile ajung într-o singură listă și pleacă mai departe în formatul cerut, după regulile tale. Departamentul îți arată comenzile neconfirmate sau cu date lipsă.',
      face_ai: ['strânge comenzile din sursele tale într-o singură listă', 'le trimite mai departe în formatul cerut', 'urmărește confirmările', 'semnalează comenzile blocate sau cu date lipsă'],
      ramane_om: ['comenzile neobișnuite sau foarte mari', 'aprobarea comenzilor care presupun o plată'],
      resurse: 'Cineva care cunoaște fluxul comenzii și o zi pentru a stabili de unde vin comenzile și unde pleacă.',
      instrumente: 'Căsuța de email, o foaie de calcul sau programul de gestiune și un asistent AI.',
      dependente: 'Acces la evidența comenzilor și un format clar pentru datele trimise.',
      primul_pas: 'Desenează pe o foaie drumul unei comenzi, de la primire până la confirmare. Marchează unde se copiază de mână.'
    });
    pune(['comert_online'], 'a_comenzi', magazin);
    pune(['comert_fizic', 'horeca', 'productie', 'constructii', 'sanatate', 'salon'], 'a_comenzi', {
      nume_automatizare: 'Pregătirea și trimiterea comenzilor către furnizori',
      ajutor: 'Necesarul, comenzile trimise furnizorilor și confirmările lor.',
      intrebare_volum: 'Câte comenzi dai furnizorilor într-o săptămână obișnuită?',
      azi: 'Necesarul se notează din mers, iar comenzile se dau pe telefon, pe mesaj sau pe email. Se comandă uneori prea târziu sau de două ori.',
      dupa: 'Departamentul pregătește comanda din lista de necesar și din pragurile stabilite de tine. După ce o aprobi, o trimite furnizorului și urmărește confirmarea.',
      face_ai: ['pregătește comanda către furnizor din lista de necesar', 'o trimite furnizorului după ce o aprobi', 'urmărește confirmarea și termenul de livrare', 'semnalează comenzile neconfirmate sau cu diferențe'],
      ramane_om: ['alegerea furnizorului și negocierea prețului', 'aprobarea comenzii și recepția mărfii'],
      resurse: 'Cineva care face comenzile azi și o zi pentru a strânge furnizorii, produsele și pragurile într-un singur loc.',
      instrumente: 'O foaie de calcul sau programul de gestiune, email sau WhatsApp pentru furnizori, un asistent AI.',
      dependente: 'Lista de furnizori și produse, pragurile de comandă și un necesar notat la zi.',
      riscuri: 'O cantitate greșită sau o comandă trimisă de două ori. Se acoperă prin aprobarea ta înainte de trimitere și printr-o singură listă de comenzi.',
      control: 'Tu stabilești pragurile și aprobi fiecare comandă până decizi altfel.',
      primul_pas: 'Scrie într-o foaie furnizorii, ce comanzi de la fiecare și în ce zi.',
      exemplu: null
    });

    baza('a_facturi_emise', {
      azi: 'Datele se iau din mai multe locuri și se trec de mână în programul de facturare. Apoi factura se trimite pe email, iar în e-Factura se transmite în termenul legal.',
      dupa: 'Departamentul pregătește factura din datele vânzării sau ale serviciului, cu seria corectă și datele clientului. Tu sau contabilul o aprobați, iar trimiterea către client și către SPV se face după regulile firmei.',
      face_ai: ['pregătește factura din datele vânzării sau ale serviciului', 'verifică datele clientului (CUI, adresă, serie)', 'trimite factura clientului pe email, după aprobare', 'îți arată facturile care așteaptă a fi emise'],
      resurse: 'Contabilul sau omul care emite facturile azi, plus o zi pentru a lega programul de facturare de evidența vânzărilor.',
      instrumente: 'Programul de facturare pe care îl folosești (de exemplu SmartBill, Oblio, FGO sau Keez), evidența vânzărilor sau a serviciilor, un asistent AI.',
      dependente: 'Un program de facturare cu e-Factura și datele vânzărilor într-un format clar.',
      primul_pas: 'Verifică în programul de facturare dacă poți emite o factură din date deja salvate. Multe programe au funcția deja.'
    });

    baza('c_stadiu', { instrumente: 'Programul sau foaia de calcul în care ții starea, email sau WhatsApp.' });
    pune(['comert_online'], 'c_stadiu', { instrumente: 'Programul de comenzi sau o foaie de calcul, curierul (AWB), email sau WhatsApp.' });
    pune(['servicii', 'constructii'], 'c_stadiu', {
      nume_automatizare: 'Informarea clienților despre stadiul lucrării',
      face_ai: ['citește stadiul lucrării din evidența firmei', 'răspunde la întrebarea clientului din datele reale', 'pregătește mesajul către client când apare o întârziere', 'îți arată lucrările blocate']
    });

    pune(['educatie'], 'v_cereri', { face_ai: ['adună cererile de pe toate canalele într-o listă', 'notează ce curs îl interesează și pentru cine', 'pregătește primul răspuns și întrebările de clarificare', 'marchează cererile care par urgente'] });
    pune(['imobiliare'], 'v_cereri', { face_ai: ['adună cererile de pe toate canalele într-o listă', 'notează ce proprietate caută, în ce zonă și cu ce buget', 'pregătește primul răspuns și întrebările de clarificare', 'marchează cererile care par urgente'] });
    pune(['agentii', 'cabinete', 'salon', 'altele'], 'v_cereri', { face_ai: ['adună cererile de pe toate canalele într-o listă', 'notează ce serviciu vrea omul și până când', 'pregătește primul răspuns și întrebările de clarificare', 'marchează cererile care par urgente'] });

    pune(['horeca'], 'c_programari', {
      nume_automatizare: 'Rezervări, confirmări și reamintiri',
      azi: 'Rezervările se iau pe telefon sau pe mesaj, iar evidența se ține fie pe hârtie, fie într-o aplicație. Confirmările și reamintirile se trimit când ai timp.',
      dupa: 'Clientul alege singur o oră liberă din evidența rezervărilor. Departamentul trimite confirmarea și reamintirea și te anunță de mutări. Tu vezi lista zilei.',
      ramane_om: ['excepțiile (grupuri mari, evenimente, clienți importanți)', 'decizia despre câte locuri ții libere pe fiecare interval'],
      resurse: 'O evidență digitală a rezervărilor ținută la zi și o jumătate de oră pentru a stabili intervalele și numărul de locuri.',
      riscuri: 'Rezervare dublă sau una notată doar pe hârtie. Se acoperă prin evidența digitală ca singură sursă.',
      primul_pas: 'Treci toate rezervările din săptămâna viitoare într-o singură evidență digitală, chiar dacă azi le ții pe hârtie.',
      face_ai: ['oferă orele libere din evidența rezervărilor', 'trimite confirmarea imediat', 'trimite reamintirea înainte de ora rezervată', 'mută rezervarea când clientul cere și te anunță']
    });
    pune(['imobiliare'], 'c_programari', {
      nume_automatizare: 'Vizionări, confirmări și reamintiri',
      face_ai: ['oferă intervalele libere pentru vizionare', 'trimite confirmarea imediat', 'trimite reamintirea înainte de vizionare', 'mută vizionarea când clientul cere și te anunță']
    });
    pune(['educatie'], 'c_programari', {
      nume_automatizare: 'Orar, confirmări și reamintiri',
      face_ai: ['trimite orarul și confirmările fiecărei grupe', 'trimite reamintirile înainte de lecție', 'primește cererile de mutare și te anunță', 'anunță grupa de schimbările aprobate de tine']
    });

    pune(['imobiliare'], 'v_oferte', {
      nume_automatizare: 'Pregătirea propunerilor de proprietăți',
      azi: 'Proprietățile potrivite se caută de mână în liste și portaluri, iar mesajul către client se scrie de fiecare dată de la zero.',
      dupa: 'Din cererea clientului și din portofoliul tău, departamentul pregătește lista de proprietăți potrivite și mesajul de însoțire. Tu alegi ce pleacă.',
      face_ai: ['alege din portofoliul tău proprietățile potrivite cu cererea', 'pregătește propunerea pentru client', 'scrie descrierea fiecărei proprietăți pe înțelesul clientului', 'îți arată ce date lipsesc'],
      ramane_om: ['alegerea finală a proprietăților', 'prețul, negocierea și orice promisiune'],
      resurse: 'Portofoliul de proprietăți într-un singur tabel și cam o zi pentru a-l pune la punct.',
      instrumente: 'Tabelul cu proprietăți, email sau WhatsApp, un asistent AI.',
      dependente: 'Portofoliu la zi și cererea clientului notată clar.',
      riscuri: 'O proprietate deja vândută sau un preț vechi în propunere. Se acoperă prin portofoliul ținut la zi și prin verificarea ta.',
      control: 'Nicio propunere nu pleacă fără aprobarea ta.',
      primul_pas: 'Treci proprietățile active într-un tabel, cu zonă, preț, suprafață și stare.'
    });
    pune(['imobiliare'], 'v_reveniri', {
      nume_automatizare: 'Reluarea propunerilor trimise',
      face_ai: ['ține lista propunerilor trimise și a datei fiecăreia', 'pregătește mesajul de reluare în vocea ta', 'oprește reluările când omul a răspuns', 'îți arată dimineața ce propuneri așteaptă un semn']
    });

    pune(['imobiliare'], 'a_documente', {
      nume_automatizare: 'Clasarea actelor din dosarul proprietății',
      ajutor: 'Actele proprietății și ale părților, strânse pe fiecare dosar.',
      azi: 'Actele vin pe email, pe mesaj sau pe hârtie și se caută de fiecare dată prin foldere. Ce lipsește se vede târziu.',
      dupa: 'Departamentul clasează actele pe proprietate și îți arată ce lipsește din fiecare dosar. Verificarea juridică rămâne la specialist.',
      face_ai: ['clasează actele pe proprietate și client', 'semnalează ce lipsește din dosar', 'urmărește termenele de valabilitate ale actelor', 'pregătește mesajul prin care ceri actele lipsă'],
      ramane_om: ['verificarea juridică a actelor', 'trimiterea dosarului către notar sau bancă'],
      resurse: 'Lista actelor cerute pentru fiecare tip de tranzacție.',
      instrumente: 'Un folder partajat, o listă de verificare, un asistent AI care citește documentele.',
      dependente: 'Un singur loc unde ajung actele.',
      riscuri: 'Un act pus în dosarul greșit sau expirat. Se acoperă prin verificarea ta. Datele personale se păstrează în regim GDPR.',
      control: 'Tu validezi dosarul înainte să plece.',
      primul_pas: 'Scrie lista actelor cerute pentru o vânzare și pentru o închiriere.',
      exemplu: null
    });

    pune(['sanatate'], 'a_contracte', { face_ai: ['completează șablonul cu datele partenerului', 'trimite contractul spre semnare, după aprobare', 'urmărește semnarea', 'ține registrul de contracte și termenele de reînnoire'],
      dupa: 'Departamentul completează șablonul aprobat cu datele partenerului, urmărește semnarea și pune termenele de reînnoire în calendar. Clauzele noi merg la avocat.',
      azi: 'Contractele și actele adiționale se pregătesc de mână, iar termenele de reînnoire se țin minte sau stau într-un calendar.',
      dependente: 'Un șablon aprobat și datele partenerului completate.',
      primul_pas: 'Treci într-o foaie contractele active, cu asigurătorul sau furnizorul și data la care expiră.' });

    pune(['horeca'], 'a_teren', {
      nume_automatizare: 'Programul personalului și pontajul',
      azi: 'Turele se aranjează pe mesaje, iar pontajul se ține pe hârtie și se trece apoi în calculator.',
      dupa: 'Turele și pontajul stau într-un singur loc. Departamentul adună orele și semnalează ce lipsește, iar tu aprobi.',
      face_ai: ['adună turele și pontajul într-un singur tabel', 'semnalează turele neacoperite și pontajele lipsă', 'trimite echipei programul aprobat de tine', 'totalizează orele pentru fiecare om'],
      ramane_om: ['cine lucrează în fiecare tură', 'aprobarea pontajului pentru salarii'],
      resurse: 'Șeful de tură și o jumătate de zi pentru a stabili modelul de program.',
      instrumente: 'Un formular pe telefon, o foaie de calcul, un asistent AI.',
      dependente: 'Echipa e de acord să ponteze pe telefon.',
      riscuri: 'Ore trecute greșit. Se acoperă prin verificarea ta înainte de salarii. Datele angajaților se păstrează în regim GDPR.',
      primul_pas: 'Ține o săptămână programul și pontajul într-un singur tabel.'
    });
    pune(['productie'], 'a_teren', {
      nume_automatizare: 'Fișele de producție și pontajul',
      face_ai: ['pregătește fișa de producție cu câmpurile cerute', 'verifică dacă fișa e completă', 'o clasează pe comandă și dată', 'adună pontajele într-un tabel']
    });

    pune(['horeca'], 'q_verificare', {
      nume_automatizare: 'Urmărirea fișelor HACCP și de igienă',
      azi: 'Fișele de temperaturi, igienă și recepție se completează pe hârtie, iar golurile se văd abia la control.',
      dupa: 'Fișele se completează pe telefon, iar departamentul semnalează ce lipsește sau iese din limitele scrise de tine.',
      face_ai: ['amintește echipei ce fișe HACCP are de completat', 'semnalează fișele lipsă și valorile ieșite din limite', 'clasează fișele pe zi', 'pregătește dosarul pentru control'],
      ramane_om: ['verificarea fizică și măsurătorile', 'deciziile HACCP și măsurile luate'],
      resurse: 'Responsabilul de igienă și o jumătate de zi pentru a trece fișele și limitele.',
      instrumente: 'Un formular pe telefon, o foaie de calcul, un asistent AI.',
      dependente: 'Echipa completează fișele pe telefon, iar limitele sunt scrise.',
      riscuri: 'O valoare trecută greșit sau din memorie. Se acoperă prin verificarea responsabilului. Departamentul nu măsoară nimic singur.',
      control: 'Tu primești lista a ce lipsește și decizi măsura.',
      primul_pas: 'Fă lista fișelor care se completează azi și cine răspunde de fiecare.',
      exemplu: null
    });
    pune(['productie'], 'q_verificare', {
      nume_automatizare: 'Urmărirea fișelor de calitate și a neconformităților',
      azi: 'Verificările se notează pe hârtie, iar neconformitățile se urmăresc din memorie.',
      dupa: 'Fișele de control ajung într-un singur loc. Departamentul semnalează ce lipsește și ține registrul neconformităților.',
      face_ai: ['verifică dacă fișele de control sunt complete', 'semnalează valorile ieșite din limitele scrise de tine', 'ține registrul neconformităților și termenele', 'pregătește raportul de calitate'],
      ramane_om: ['controlul fizic al produsului', 'hotărârea ce se face cu o neconformitate'],
      resurse: 'Responsabilul de calitate și o jumătate de zi pentru a scrie limitele și câmpurile fișei.',
      instrumente: 'Un formular pe telefon sau tabletă, o foaie de calcul, un asistent AI.',
      dependente: 'Fișele completate și limitele de acceptare scrise.',
      riscuri: 'O valoare trecută greșit. Se acoperă prin controlul fizic făcut de om, pe care departamentul nu îl înlocuiește.',
      control: 'Tu primești lista neconformităților și decizi ce se întâmplă.',
      primul_pas: 'Alege cele mai dese cinci neconformități și scrie cum le recunoști.',
      exemplu: null
    });
    pune(['educatie', 'sanatate', 'cabinete'], 'q_verificare', {
      face_ai: ['aplică regulile tale fiecărui document și mesaj', 'caută contradicții între documente, facturi și mesaje', 'verifică dacă fiecare cifră are sursă', 'oprește materialul și spune motivul'],
      azi: 'Cineva citește un document, o factură sau un mesaj înainte de trimitere, de obicei tu, când ai timp. Greșelile se văd uneori abia după ce au plecat.'
    });

    pune(['comert_fizic'], 'm_anunturi', { face_ai: ['scrie descrierea din datele produsului', 'o adaptează pentru fiecare platformă', 'actualizează prețurile după lista ta', 'semnalează câmpurile lipsă'],
      ajutor: 'Anunțurile și descrierile de produs. Postările de pe rețele sunt la «Postările».' });
    pune(['comert_online'], 'm_anunturi', { face_ai: ['scrie descrierea din datele produsului', 'o adaptează pentru fiecare platformă', 'actualizează prețurile după lista ta', 'semnalează câmpurile lipsă'] });
    baza('m_anunturi', { ajutor: 'Anunțurile și descrierile de produs sau de ofertă. Postările de pe rețele sunt la «Postările».',
      face_ai: ['scrie descrierea din datele pe care i le dai', 'o adaptează pentru fiecare platformă', 'actualizează prețurile după lista ta', 'semnalează câmpurile lipsă'],
      instrumente: 'Un tabel cu produsele sau serviciile, platformele de publicare, un asistent AI.',
      dependente: 'Date corecte și complete despre ce anunți.',
      primul_pas: 'Alege un produs sau un serviciu și scrie într-un tabel toate datele reale care apar în anunț.' });
    pune(['imobiliare'], 'm_anunturi', { instrumente: 'Tabelul cu proprietăți, portalurile de publicare, un asistent AI.', dependente: 'Date corecte și complete despre proprietăți.', primul_pas: 'Alege o proprietate și scrie într-un tabel toate datele reale care apar în anunț.' });
    pune(['imobiliare'], 'm_anunturi', { nume_automatizare: 'Scrierea anunțurilor pentru portaluri', face_ai: ['scrie anunțul din datele proprietății', 'îl adaptează pentru fiecare portal', 'actualizează prețurile după lista ta', 'semnalează câmpurile lipsă'] });
    pune(['horeca'], 'm_anunturi', {
      nume: 'Anunțurile și descrierile de meniu',
      nume_automatizare: 'Scrierea anunțurilor și a descrierilor de meniu',
      ajutor: 'Descrierile din meniu și anunțurile despre oferte și evenimente. Postările de pe rețele sunt la «Postările».',
      face_ai: ['scrie descrierea din datele preparatului sau ale ofertei', 'o adaptează pentru fiecare platformă', 'actualizează prețurile după lista ta', 'semnalează câmpurile lipsă'],
      azi: 'Descrierile și anunțurile se scriu pe rând, cu prețuri copiate din alte locuri.',
      dupa: 'Departamentul scrie textul din datele tale și îl adaptează pentru fiecare platformă. Tu verifici prețurile și alergenii înainte de publicare.',
      ramane_om: ['verificarea ingredientelor și a alergenilor', 'prețul și poza de prezentare'],
      resurse: 'Lista de preparate cu ingrediente și prețuri.',
      instrumente: 'Un tabel cu preparatele, platformele de publicare, un asistent AI.',
      dependente: 'Date corecte despre preparate, ingrediente și prețuri.',
      riscuri: 'Un ingredient sau un alergen trecut greșit. Se acoperă prin lucru doar din datele tale și prin verificarea ta.',
      primul_pas: 'Treci într-un tabel cinci preparate, cu ingrediente, alergeni și preț.'
    });

    /* incidente si opriri: aceleasi valori «v», alte cuvinte pe domeniu */
    var V = continut.variante;
    function et(cheie, s, texte) { var m = V.etichete[cheie]; m[s] = m[s] || {}; Object.keys(texte).forEach(function (k) { m[s][k] = texte[k]; }); }
    et('incidente', 'horeca', { cerere_uitata: 'O rezervare sau un mesaj a rămas fără răspuns', oferta_gresita: 'O ofertă pentru un eveniment a plecat cu un preț greșit', termen_ratat: 'O rezervare s-a ratat sau s-a suprapus', material_gresit: 'Un meniu sau un anunț a ieșit cu o greșeală', comanda_gresita: 'O comandă către furnizor a fost transmisă greșit' });
    et('incidente', 'comert_online', { cerere_uitata: 'Un mesaj de la un client a rămas fără răspuns', oferta_gresita: 'Un preț a apărut greșit pe site', termen_ratat: 'Un termen de livrare s-a ratat', material_gresit: 'O fișă de produs sau o reclamă a ieșit cu o greșeală' });
    et('incidente', 'comert_fizic', { oferta_gresita: 'Un preț a fost afișat sau spus greșit', termen_ratat: 'Un termen de plată sau de livrare s-a ratat', comanda_gresita: 'O comandă către furnizor a fost transmisă greșit' });
    et('incidente', 'constructii', { oferta_gresita: 'Un deviz a plecat cu un preț greșit', termen_ratat: 'Un termen de lucrare sau o vizită s-a ratat', material_gresit: 'Un document a ieșit cu o greșeală', comanda_gresita: 'O comandă de materiale a fost transmisă greșit' });
    et('incidente', 'productie', { comanda_gresita: 'O comandă de materiale sau de producție a fost transmisă greșit' });
    et('incidente', 'educatie', { cerere_uitata: 'O cerere de înscriere sau un mesaj a rămas fără răspuns', oferta_gresita: 'Un preț de curs a fost comunicat greșit', termen_ratat: 'O lecție sau o programare s-a ratat' });
    et('incidente', 'imobiliare', { oferta_gresita: 'O proprietate a fost prezentată cu un preț greșit', termen_ratat: 'O vizionare sau un termen s-a ratat' });
    et('incidente', 'sanatate', { comanda_gresita: 'O comandă de consumabile a fost transmisă greșit' });
    V.ascunde.incidente.educatie = ['comanda_gresita'];
    V.ascunde.incidente.imobiliare = ['comanda_gresita'];

    et('opriri', 'servicii', { productie: 'Lucrările pentru clienți se blochează' });
    et('opriri', 'comert_online', { productie: 'Livrarea comenzilor se blochează', verificari: 'Comenzi și materiale pleacă neverificate' });
    et('opriri', 'comert_fizic', { productie: 'Aprovizionarea sau vânzarea se blochează', verificari: 'Marfa și documentele trec neverificate' });
    et('opriri', 'productie', { verificari: 'Produsele pleacă neverificate' });
    et('opriri', 'constructii', { oferte: 'Devizele nu mai pleacă', productie: 'Lucrările pe șantier se blochează', verificari: 'Lucrări și documente se predau neverificate' });
    et('opriri', 'horeca', { oferte: 'Ofertele pentru evenimente nu mai pleacă', raspunsuri: 'Clienții și rezervările rămân fără răspuns', productie: 'Bucătăria sau servirea se blochează', verificari: 'Verificările de calitate și igienă nu se mai fac' });
    et('opriri', 'educatie', { raspunsuri: 'Părinții și cursanții rămân fără răspuns', productie: 'Cursurile se blochează', verificari: 'Materialele ajung la cursanți neverificate' });
    et('opriri', 'sanatate', { verificari: 'Documentele pleacă neverificate' });
    et('opriri', 'imobiliare', { oferte: 'Propunerile de proprietăți nu mai pleacă', productie: 'Vizionările și tranzacțiile se blochează', verificari: 'Anunțuri și acte pleacă neverificate' });
    et('opriri', 'agentii', { productie: 'Livrarea către clienți se blochează', verificari: 'Materiale pleacă la clienți neverificate' });
    et('opriri', 'salon', { verificari: 'Nimeni nu mai verifică ce iese din salon' });

    // numele scurt folosit in raport, unde difera de cel general
    V.nume = { opriri: {
      horeca: { productie: 'Bucătăria sau servirea', raspunsuri: 'Răspunsurile către clienți și rezervările' },
      constructii: { productie: 'Lucrările pe șantier', oferte: 'Devizele și ofertele' },
      servicii: { productie: 'Lucrările pentru clienți' },
      comert_online: { productie: 'Livrarea comenzilor' },
      comert_fizic: { productie: 'Aprovizionarea sau vânzarea' },
      educatie: { productie: 'Cursurile', raspunsuri: 'Răspunsurile către părinți și cursanți' },
      sanatate: { raspunsuri: 'Răspunsurile către pacienți' },
      imobiliare: { productie: 'Vizionările și tranzacțiile', oferte: 'Propunerile de proprietăți' },
      agentii: { productie: 'Livrarea către clienți' }
    } };

    var inc = {
      horeca: { cerere_uitata: 'O rezervare sau un mesaj a rămas fără răspuns. Unde s-a dus clientul?', oferta_gresita: 'O ofertă pentru un eveniment a plecat cu un preț greșit. Cine a suportat diferența?', termen_ratat: 'O rezervare s-a ratat sau s-a suprapus. Cine a aflat primul, tu sau clientul?', material_gresit: 'Un meniu sau un anunț a ieșit cu o greșeală. Cine a observat-o?', comanda_gresita: 'O comandă către furnizor a fost transmisă greșit. Cât a durat reparația?' },
      comert_online: { oferta_gresita: 'Un preț a apărut greșit pe site. Cine a suportat diferența?', termen_ratat: 'Un termen de livrare s-a ratat. Cine a aflat primul, tu sau clientul?' },
      comert_fizic: { oferta_gresita: 'Un preț a fost afișat sau spus greșit. Cine a suportat diferența?', termen_ratat: 'Un termen de plată sau de livrare s-a ratat. Cine a observat primul?', comanda_gresita: 'O comandă către furnizor a fost transmisă greșit. Cât a durat reparația?' },
      constructii: { oferta_gresita: 'Un deviz a plecat cu un preț greșit. Cine a suportat diferența?', comanda_gresita: 'O comandă de materiale a fost transmisă greșit. Cât a durat reparația?' },
      educatie: { cerere_uitata: 'O cerere de înscriere a rămas fără răspuns. Unde s-a dus omul?', oferta_gresita: 'Un preț de curs a fost comunicat greșit. Cine a suportat diferența?', termen_ratat: 'O lecție sau o programare s-a ratat. Cine a aflat primul?' },
      imobiliare: { oferta_gresita: 'O proprietate a fost prezentată cu un preț greșit. Cine a lămurit situația?', termen_ratat: 'O vizionare sau un termen s-a ratat. Cine a aflat primul, tu sau clientul?' },
      sanatate: { cerere_uitata: 'Un pacient a rămas fără răspuns. Unde s-a dus?', oferta_gresita: 'Un preț sau o programare a fost comunicat greșit. Cine a reparat?', termen_ratat: 'O programare s-a ratat sau s-a suprapus. Cine a aflat primul, tu sau pacientul?', comanda_gresita: 'O comandă de consumabile a fost transmisă greșit. Cât a durat reparația?' },
      salon: { cerere_uitata: 'Un mesaj sau o programare a rămas fără răspuns. Unde s-a dus clientul?', oferta_gresita: 'Un preț a fost spus greșit unui client. Cine a suportat diferența?', termen_ratat: 'O programare s-a ratat sau s-a suprapus. Cine a aflat primul, tu sau clientul?', material_gresit: 'O lucrare a ieșit cu o greșeală. Cine a observat-o?' },
      cabinete: { oferta_gresita: 'O ofertă de onorariu a plecat greșită. Cine a suportat diferența?', termen_ratat: 'Un termen legal s-a depășit. Cine a aflat primul, tu sau clientul?' }
    };
    V.poveste_incidente = inc;
  })();

  /* ---- la sanatate, oamenii serviti sunt pacienti. Declinarea e identica (client/pacient, clienți/pacienți), deci se schimba doar radacina.
     Raman «client» locurile despre clientii Dirijor sau despre sursele citate. Verificat cu teste/scapari.test.js ---- */
  var RAMAN = /(client(?:ul|ului)? plătitor|clienți(?:i|lor)? plătitori|rezultate ale unor clienți|măsurată pe clienți|suportul(?:ui)? pentru clienți)/i;
  function pacienti(s) {
    return String(s).split(RAMAN).map(function (t, i) {
      return i % 2 ? t : t.replace(/(^|[^A-Za-z0-9_\-])([Cc])lien(?=[tț])/g, function (m, inainte, c) { return inainte + (c === 'C' ? 'P' : 'p') + 'acien'; });
    }).join('');
  }
  // doar textul vizibil: etichetele HTML raman, cu exceptia atributelor citite de om
  continut.pacientiHtml = function (html) {
    return String(html).split(/(<[^>]*>)/).map(function (t, i) {
      return i % 2 ? t.replace(/(aria-label|title|alt|data-label)="([^"]*)"/g, function (m, n, v) { return n + '="' + pacienti(v) + '"'; }) : pacienti(t);
    }).join('');
  };
  // copie cu toate textele schimbate; identificatorii (v, id, cheie) raman
  function pacientiTot(x) {
    if (typeof x === 'string') return /^[a-z0-9_]+$/.test(x) ? x : pacienti(x);
    if (Array.isArray(x)) return x.map(pacientiTot);
    if (!x || typeof x !== 'object') return x;
    var o = {};
    Object.keys(x).forEach(function (k) { o[k] = k === 'v' || k === 'id' || k === 'cheie' ? x[k] : pacientiTot(x[k]); });
    return o;
  }
  continut.pacienti = pacienti;
  continut.pacientiTot = pacientiTot;

  // Procesul așa cum arată într-un domeniu: definiția de bază peste care se pun suprascrierile domeniului.
  continut.proces_in_sector = function (procesId, sectorId) {
    var baza = continut.procese[procesId];
    if (!baza) return null;
    // activitate dintr-al doilea sau al treilea domeniu bifat: se foloseste varianta domeniului din care vine
    var sec = continut.sectoare[sectorId];
    if (sectorId && !(sec && sec.procese.indexOf(procesId) >= 0)) {
      var al = (continut.domenii_alese || []).filter(function (s) { return continut.sectoare[s] && continut.sectoare[s].procese.indexOf(procesId) >= 0; })[0];
      if (al) sec = continut.sectoare[al];
    }
    var sup = sec && sec.suprascrieri && sec.suprascrieri[procesId];
    var rez = {};
    Object.keys(baza).forEach(function (k) { rez[k] = baza[k]; });
    if (sup) Object.keys(sup).forEach(function (k) { rez[k] = sup[k]; });
    return sec && sec === continut.sectoare.sanatate ? pacientiTot(rez) : rez;
  };

  // grupurile de dupa rezultat (rafinare.js): [titlu, de ce] si etichetele campurilor
  continut.ui.raf = {
    "inapoi": "Închide",
    "gata": "Gata, recalculează",
    "nu_stiu": "Nu știu",
    "optional": "Vrei și profitul? (opțional)",
    "eroare_numar": "Scrie un număr între 0 și {max} sau bifează «Nu știu».",
    "nota_gol": "Ce lași gol rămâne necunoscut. Nu completăm noi nimic.",
    "ipoteza": "ipoteza noastră: {v}",
    "cerere": "Câte lucrări în plus pe lună ai putea chiar să vinzi?",
    "client": "Cine primește munca pe care o faci la această activitate?",
    "client_da": "Un client care plătește pentru ea",
    "client_nu": "Firma mea, pentru uz intern",
    "plati": { "externalizari": "Lucru dat în afară, pe lună (lei)", "ore_suplimentare": "Ore suplimentare plătite, pe lună (lei)", "erori": "Costul greșelilor, pe lună (lei)", "alte": "Alte plăți care ar putea scădea, pe lună (lei)" },
    "plati_pct": { "externalizari": "Cât din lucrul dat în afară poate dispărea (%)", "ore_suplimentare": "Cât din orele suplimentare poate dispărea (%)", "erori": "Cât din costul greșelilor poate dispărea (%)", "alte": "Cât din celelalte plăți poate dispărea (%)" },
    "implementare": "Cât ar costa construcția (lei), dacă știi",
    "optional_plati": "Alte plăți și costul sistemului (opțional)",
    "grupuri": {
      "marja": ["Marja și costul sistemului", "Cu ele vedem cât rămâne la tine din vânzările din scenariu."],
      "cerere": ["Cererea pe care o poți vinde", "Capacitatea în plus aduce bani doar cât există cerere."],
      "client": ["Cine primește munca", "Schimbă exemplul arătat: lucru pentru client sau pentru firmă."],
      "cheltuieli": ["Plăți care pot dispărea", "Doar o plată care se oprește înseamnă bani economisiți."],
      "sim_oferte": [
        "Cererile și ofertele fără răspuns",
        "Cu patru cifre vedem cât ar putea însemna revenirea la ele."
      ],
      "sim_retentie": [
        "Clienții care pot reveni",
        "Arată cât ar putea aduce clienții pe care îi ai deja."
      ],
      "sim_rezervari": [
        "Programările și rezervările ratate",
        "Arată cât ar putea însemna cele pe care le poți recupera."
      ],
      "sim_capacitate": [
        "Volum în plus cu orele eliberate",
        "Arată câți clienți sau câte comenzi în plus ar încăpea."
      ],
      "ore": [
        "Orele care lipsesc",
        "Fără ele nu putem compara cinstit departamentele."
      ],
      "prefera": [
        "Ce vrei să vezi prima dată",
        "Cele două variante sunt apropiate, deci alegerea ta decide."
      ],
      "scene_1": [
        "Restul drumului unui client",
        "Arată unde se mai poate opri un client după ce a ajuns la tine."
      ],
      "scene_2": [
        "Ce tragi la sfârșit",
        "Arată dacă vezi ce aduce bani și ce te-a ținut pe loc."
      ],
      "scene_3": [
        "Primele uși ale clientului",
        "Lipsesc din răspunsurile de până acum."
      ],
      "greseli": [
        "Ce a mers prost",
        "Incidentele arată unde se pierd lucruri și schimbă ordinea."
      ],
      "pregatire": [
        "Cât de pregătită e informația",
        "Schimbă cât de sigură e estimarea și cât durează construcția."
      ],
      "tarife": [
        "Cât valorează o oră",
        "Schimbă valoarea în lei a timpului."
      ],
      "sursa": ["De unde vin clienții", "Arată dacă creșterea depinde de un singur drum."],
      "dorinta": [
        "Ce vrei să faci cu timpul",
        "Planul pune în față ce te apropie de asta."
      ]
    },
    "campuri": {
      "oferte": {
        "cereri": "Câte cereri primești într-o lună?",
        "fara_pct": "Din 100 de cereri, câte rămân fără revenire?",
        "valoare": "Cât valorează o vânzare, în lei?",
        "conversie_pct": "Dacă ați reveni la ele, din 100, câte crezi că ar cumpăra?"
      },
      "retentie": {
        "clienti": "Câți clienți vechi ai putea contacta într-o lună?",
        "revin_pct": "Din 100 contactați, câți crezi că ar reveni?",
        "valoare": "Cât valorează o revenire, în lei?"
      },
      "rezervari": {
        "ratate": "Câte programări sau rezervări ratezi într-o lună?",
        "recuperate_pct": "Din 100 ratate, câte crezi că ai putea recupera?",
        "valoare": "Cât valorează una, în lei?"
      },
      "capacitate": {
        "ore_unitate": "Câte ore de lucru cere un client sau o comandă în plus?",
        "valoare": "Cât valorează unul în plus, în lei?"
      },
      "comun": {
        "marja_pct": "Marja ta, în procente",
        "cost": "Cost în plus pe lună, în lei"
      }
    },
    "tarif_eu": "O oră de-a ta, în lei",
    "tarif_om": "O oră din echipă, în lei",
    "prefera": "Care să fie prima?"
  };
  continut.ui.v3 = {
    "progres": "Pasul {n} din {total}",
    "q_activitati": "Ce activități îți consumă cel mai mult timp?",
    "alte": "Alte activități",
    "alte_inchide": "Ascunde celelalte activități",
    "alta": "Altă activitate, scrisă de tine",
    "ore_solo": "Timpul tău, într-o săptămână obișnuită.",
    "ore_exact": "Scriu cifra exactă",
    "ore_exact_et": "Ore pe săptămână (cel mult {max})",
    "nu_stiu": "Nu știu",
    "act_eticheta": "Activitatea {n} din {total}",
    "act_cine": "Cine o face?",
    "q_act": "Cine face fiecare activitate și cum?",
    "q_act_solo": "Cum se face azi fiecare activitate?",
    "cine": {
      "eu": "Eu",
      "echipa": "Echipa",
      "amandoi": "Și eu, și echipa"
    },
    "act_pondere": "Cât faci tu din ea?",
    "pondere": {
      "0.25": "Cam un sfert",
      "0.5": "Cam jumătate",
      "0.75": "Cam trei sferturi",
      "nustiu": "Nu știu"
    },
    "act_mod": "Cum se face azi?",
    "mod": {
      "manual": "De mână",
      "partial": "O parte merge în program",
      "auto": "Merge aproape singură",
      "nustiu": "Nu știu"
    },
    "memento": "La final, răspunsurile tale se adună într-un plan pentru firma ta.",
    "q_vreau": "Ce ai vrea să faci pentru afacerea ta, dar nu ai timp?",
    "aj_vreau": "Alege ce contează cel mai mult acum.",
    "vreau": {
      "promovare": "Să mă promovez mai mult",
      "calitate": "Să cresc calitatea produsului sau a serviciului meu",
      "furnizori": "Să găsesc alți furnizori",
      "extindere": "Să mă extind",
      "fonduri": "Să atrag fonduri",
      "lansare": "Să lansez un produs sau un serviciu nou",
      "clienti": "Să mă ocup mai bine de clienții pe care îi am",
      "oameni": "Să găsesc și să formez oameni buni",
      "altceva": "Altceva: scriu eu"
    },
    "vreau_nota": "Ajunge la noi doar dacă ceri planul.",
    "vreau_rezultat": {
      "promovare": "să te promovezi mai mult",
      "calitate": "să crești calitatea produsului sau a serviciului tău",
      "furnizori": "să găsești alți furnizori",
      "extindere": "să te extinzi",
      "fonduri": "să atragi fonduri",
      "lansare": "să lansezi un produs sau un serviciu nou",
      "clienti": "să te ocupi mai bine de clienții pe care îi ai",
      "oameni": "să găsești și să formezi oameni buni",
      "ales": "Pentru afacerea ta ai vrea {x}.",
      "scris": "Pentru afacerea ta ai scris: „{x}”.",
      "altceva": "Pentru afacerea ta ai ales altceva decât variantele din listă.",
      "cu": "Primul loc de unde îți poți face timp: {proces}.",
      "fara": "Întâi aflăm ce îți ocupă timpul de care ai nevoie."
    },
    "q_dorinta": "Dacă ai putea recupera 10 ore în fiecare săptămână, ce ai face cu ele?",
    "aj_dorinta": "Alege ce contează cel mai mult acum.",
    "dorinta": {
      "familie": "Aș petrece mai mult timp cu familia",
      "dezvoltare": "Aș dezvolta afacerea",
      "clienti": "Aș atrage mai mulți clienți",
      "presiune": "Aș reduce presiunea asupra mea și a echipei",
      "vacanta": "Aș pleca în vacanță fără să depindă totul de mine",
      "venit_nou": "Aș construi o nouă sursă de venit"
    },
    "cladire": "Clădirea firmei tale",
    "cladire_vezi": "Clădirea",
    "etaj": "Etajul {n}",
    "parter": "Parter",
    "fara_ore": "ales, încă fără ore",
    "fara_date": "Încă fără date",
    "un_blocaj": "1 blocaj",
    "blocaje": "{n} blocaje",
    "nume_noi": "Etajele au primit numele firmei tale",
    "total": "total {h} h",
    "h_luna": "{h} h/lună",
    "link_vechi": "Link mai vechi: unele răspunsuri lipsesc.",
    "cladire_ascunde": "Închide"
  };

  root.DG = root.DG || {};
  root.DG.continut = continut;
  if (typeof module !== 'undefined' && module.exports) module.exports = continut;
})(typeof window !== 'undefined' ? window : globalThis);
