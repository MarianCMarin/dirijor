/* plan.js - planul 30/60/90 si experimentul de 7 zile, din recomandare (docs/13, sectiunea 2).
 * Functii pure, fara DOM. Script clasic: window.DG.plan si module.exports. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';

  function mic(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function etapa(zile, titlu, pasi) { return { zile: zile, titlu: titlu, pasi: pasi }; }

  function nr(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  function orePlan(n) { return n === 1 ? 'o oră' : nr(n) + (n >= 20 && (n % 100 === 0 || n % 100 >= 20) ? ' de ore' : ' ore'); }

  // primul pas comercial spune aceeasi problema ca demonstratia recomandata
  function pasComercial(act, info) {
    if (act === 'c_programari' || act === 'c_mesaje' || act === 'v_cereri' || (!act && info.scena === 'raspuns')) {
      return 'Notează zilnic cererile rămase fără răspuns: ora, canalul și ce voiau. De mâine răspunde-le în aceeași zi.';
    }
    if (act === 'v_reveniri' || (!act && info.scena === 'revenire')) {
      return 'Fă lista clienților cu lucrări încheiate în ultimul an. Scrie mâine primilor cinci.';
    }
    if (act === 'v_oferte' || (!act && info.scena === 'oferta')) {
      return 'Fă lista ' + (info.sector === 'constructii' ? 'devizelor' : 'ofertelor') + ' din ultimele 60 de zile fără răspuns: client, sumă, ultimul mesaj. Revino mâine la primele trei.';
    }
    return null;
  }

  // tinte si prag de oprire din cifrele omului, marcate ca propunere
  function tinte(info) {
    var x = info.scenariu, p = info.productie;
    if (x && x.conversii >= 2) {
      var sus = Math.round(x.conversii), d = x.intrari;
      var prag = d.marja_pct > 0 && d.valoare > 0 && info.cost > 0 ? Math.ceil(info.cost / (d.valoare * d.marja_pct / 100) - 1e-9) : null;
      var jos = prag !== null && prag <= sus ? prag : Math.max(1, Math.floor(sus / 2));
      return ['Numără săptămânal câte revin și câte cumpără.', (jos <= 1 ? 'Propunere: o lună fără nicio vânzare recuperată înseamnă oprire' : 'Propunere: sub ' + nr(jos) + ' recuperate pe lună oprești') + '; la ' + nr(sus) + ' adaugi al doilea proces.'];
    }
    if (p && p.minute_dupa < p.intrari.minute_acum) {
      var mij = Math.round((p.intrari.minute_acum + p.minute_dupa) / 2);
      return ['Cronometrează zece ' + p.unitate[1] + ' făcute cu sistemul, cu tot cu verificarea.',
        'Propunere: ținta e ' + nr(p.minute_dupa) + ' minute pe ' + p.unitate[0] + '; dacă după o lună ești peste ' + nr(mij) + ', oprești și refaci regulile.'];
    }
    var net = info.net === null || info.net === undefined ? 0 : Math.round(info.net);
    if (net >= 2) {
      return ['Notează săptămânal timpul rămas la om și greșelile găsite.',
        'Propunere: ținta e de ' + orePlan(net) + ' eliberate pe lună; sub ' + orePlan(Math.ceil(net / 2)) + ' oprești.'];
    }
    return ['Notează săptămânal timpul rămas la om și greșelile găsite.', 'Propunere: dacă după o lună nu vezi timp câștigat, oprești.'];
  }

  // info: { nume(id), la(id), primul_pas(id), activitati: [id], sector, scena, scenariu, productie, cost, net }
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
    // la departament, pasii vin doar din departamentul ales
    var lead = R.tip === 'departament' ? (cand && cand.activitate_demo) || null : R.activitate || info.activitati[0] || null;
    if (R.tip === 'departament') {
      var d = mic(R.departament.nume), t = tinte(info);
      var comercial = R.cta && R.cta.categorie === 'comercial' ? pasComercial(R.demo && R.demo.activitate, info) : null;
      out.etape = [
        etapa('1-30', 'Pregătire pentru ' + d, [comercial || pas(lead), 'Notează o săptămână cifrele de pornire, ca să ai cu ce compara.']),
        etapa('31-60', 'Primul proces în probă', ['Sistemul pregătește, un om aprobă fiecare rezultat.', t[0]]),
        etapa('61-90', 'Ținta și pragul de oprire', [t[1]])
      ];
      if (R.pregatire) {
        out.etape[0] = etapa('1-30', 'Pregătire pentru ' + d, ['Scrie într-un singur loc informația de care are nevoie procesul.', 'Notează o săptămână cifrele de pornire, ca să ai cu ce compara.']);
      }
    } else if (R.tip === 'de_departajat') {
      var unde = R.intre.map(function (x) {
        var c = R.candidati.filter(function (y) { return y.etaj === x.nivel; })[0];
        return c && c.activitate_demo ? info.la(c.activitate_demo) : mic(x.nume);
      });
      var masoara = ['Notează două săptămâni timpul pe zi la ' + unde[0] + ' și la ' + unde[1] + '.'];
      if (R.intrebare.id !== 'prefera') { masoara.push('Caută răspunsul la întrebarea: ' + R.intrebare.text); }
      out.etape = [
        etapa('1-30', 'Măsurarea orelor', masoara),
        etapa('31-60', 'Probă într-un singur loc', ['Începem cu cea unde iese mai mult timp: ' + mic(R.intre[0].nume) + ' sau ' + mic(R.intre[1].nume) + '.', 'Pornește un singur proces, cu aprobare de om.']),
        etapa('61-90', 'Ținta și pragul de oprire', ['Propunere: dacă timpul la procesul ales nu a scăzut cu un sfert, oprești. Dacă a scăzut, decizi și al doilea loc.'])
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
