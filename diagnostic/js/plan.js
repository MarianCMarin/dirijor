/* plan.js - planul 30/60/90 si experimentul de 7 zile, din recomandare (docs/13, sectiunea 2).
 * Functii pure, fara DOM. Script clasic: window.DG.plan si module.exports. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';

  function mic(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function etapa(zile, titlu, pasi) { return { zile: zile, titlu: titlu, pasi: pasi }; }

  // info: { nume(id), la(id), primul_pas(id), activitati: [id], usi_nevazute: [id] }
  function experiment(R, info) {
    var proces = R.activitate || info.activitati[0] || null;
    var indicatori = info.activitati.slice(0, 3).map(function (id) { return 'Minute pe zi la ' + info.la(id) + ', și cine se ocupă'; });
    indicatori.push('Câte cereri vin și câte primesc răspuns în aceeași zi');
    indicatori.push('De câte ori ceva stă pe loc fiindcă așteaptă după tine');
    return {
      zile: 7,
      pasi: ['Ziua 1: fă o foaie cu indicatorii și spune echipei cum se completează.', 'Zilele 2-6: notează pe loc, nu din memorie seara.', 'Ziua 7: adună cifrele și vezi unde e cel mai mare număr.'],
      indicatori: indicatori,
      proces_id: proces,
      proces_de_analizat: proces ? info.nume(proces) : 'Drumul unei cereri, de la primul mesaj până la plată'
    };
  }

  function construieste(R, info) {
    var out = { tip: R.tip, etape: [], experiment: null };
    var pas = function (id) { return id && info.primul_pas(id) ? info.primul_pas(id) : 'Scrie pașii de azi ai procesului, așa cum se întâmplă.'; };
    var cand = R.departament ? R.candidati.filter(function (c) { return c.etaj === R.departament.nivel; })[0] : null;
    var lead = R.activitate || (cand && cand.activitati[0]) || info.activitati[0] || null;
    if (R.tip === 'departament') {
      var d = mic(R.departament.nume);
      out.etape = [
        etapa('1-30', 'Pregătire pentru ' + d, [pas(lead), 'Notează o săptămână cifrele de pornire, ca să ai cu ce compara.']),
        etapa('31-60', 'Primul proces în probă', ['Sistemul pregătește, un om aprobă fiecare rezultat.', 'Ține lista greșelilor și corectează regulile săptămânal.']),
        etapa('61-90', 'Comparație și extindere', ['Compară cu cifrele de pornire.', 'Adaugă al doilea proces doar dacă primul a adus ce ai vrut.'])
      ];
    } else if (R.tip === 'de_departajat') {
      out.etape = [
        etapa('1-30', 'Cifra care lipsește', [R.intrebare.text, 'Notează răspunsul din date reale timp de două săptămâni.']),
        etapa('31-60', 'Probă la departamentul ales', ['Alege între ' + mic(R.intre[0].nume) + ' și ' + mic(R.intre[1].nume) + ' după cifră.', 'Pornește un singur proces, cu aprobare de om.']),
        etapa('61-90', 'Verificarea alegerii', ['Compară cu pornirea și decide dacă intră și al doilea departament.'])
      ];
    } else if (R.tip === 'masoara') {
      out.experiment = experiment(R, info);
      out.etape = [
        etapa('1-30', 'Măsurare de 7 zile', ['Fă experimentul de o săptămână, apoi reia diagnosticul cu cifrele.']),
        etapa('31-60', 'Analiza procesului', ['Desenează pașii la ' + (out.experiment.proces_id ? info.la(out.experiment.proces_id) : mic(out.experiment.proces_de_analizat)) + ' și vezi unde se așteaptă.']),
        etapa('61-90', 'Decizia', ['Alege: departament, îmbunătățire punctuală sau lași cum e.'])
      ];
    } else if (R.tip === 'optimizare') {
      out.etape = [
        etapa('1-30', 'Îmbunătățirea punctuală', [pas(lead), 'Fă un șablon sau o listă de pași pentru partea care se repetă.']),
        etapa('31-60', 'Folosire', ['Lucrează cu șablonul și notează unde nu ajunge.']),
        etapa('61-90', 'Reevaluare', ['Dacă volumul a crescut, reia diagnosticul.'])
      ];
    } else {
      out.etape = [
        etapa('1-30', 'Păstrezi procesul', ['Nu schimba ce merge. Notează volumul o dată pe săptămână.']),
        etapa('31-60', 'Volum', ['Vezi dacă poți primi mai mult cu aceiași oameni.']),
        etapa('61-90', 'Reevaluare', ['Reia diagnosticul când apar cereri pe care nu le mai duci.'])
      ];
    }
    return out;
  }

  var plan = { construieste: construieste };
  root.DG = root.DG || {};
  root.DG.plan = plan;
  if (node) { module.exports = plan; }
})(typeof window !== 'undefined' ? window : globalThis);
