/* rafinare.js - intrebarile de dupa rezultat, in grupuri de cel mult 4 (docs/13, sectiunea 1).
   DG.rafinare.grupuri(S, a) -> [{id, titlu, de_ce, intrebari:[{id, camp, titlu, tip, optional}]}], in ordinea utilitatii;
     intai grupul care raspunde la S.recomandare.intrebare. Doar grupurile cu ceva fara raspuns.
   DG.rafinare.deschide(el, grupId, {a, onGata(a, grupId), onInchide()}) deseneaza grupul in `el`.
     La «Gata» raspunsurile se scriu in `a` (acelasi obiect), se salveaza, apoi onGata(a, grupId). La «Închide», `a` ramane neatins.
     Intoarce true daca grupul exista.
   Evenimente (doar id-uri): diag_grup_deschis {grup}, diag_simulator {tip}. Script clasic si module.exports. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  function dg(nume, fisier) { return node ? require(fisier) : root.DG[nume]; }
  var C = dg('continut', './continut.js'), F = dg('flux', './flux.js'), CL = dg('client', './client.js');
  var SIM = dg('simulatoare', './simulatoare.js'), CO = dg('coef', './coeficienti.js');
  var SCENE_GRUP = { scene_1: ['gasire', 'in_plus', 'recenzie', 'oameni'], scene_2: ['castig'], scene_3: ['raspuns', 'oferta', 'revenire'] };
  var TARIF_MAX = 100000;

  function lista(x) { return Array.isArray(x) ? x : []; }
  function are(l, v) { return lista(l).indexOf(v) >= 0; }
  function copie(a) { return JSON.parse(JSON.stringify(a || {})); }
  function T() { return C.ui.raf; }

  /* ---------------------------------------------------------------- ce intrebari are fiecare grup */
  function faraOre(a) { return lista(a.activitati).filter(function (id) { var v = a.ore_act && a.ore_act[id]; return v === undefined || v === 'nustiu'; }); }
  function oprit(a) { return CL.pierderi(a).length > 0; }
  function numeAct(a, id) { return id === 'alta' ? (a.alta || C.ui.scurt.alta) : F.procesIn(id, a.sector).nume; }

  var PLATI = ['externalizari', 'ore_suplimentare', 'erori', 'alte'];
  function citeste_cale(o, camp) { return camp.split('.').reduce(function (x, k) { return x == null ? undefined : x[k]; }, o); }
  function scrie_cale(o, camp, v) {
    var p = camp.split('.'), k = p.pop();
    var parinti = [o];
    p.forEach(function (x) { var y = parinti[parinti.length - 1]; if (v !== undefined && !y[x]) y[x] = {}; parinti.push(y[x] || {}); });
    if (v === undefined) delete parinti[parinti.length - 1][k]; else parinti[parinti.length - 1][k] = v;
    for (var i = p.length; i > 0; i--) if (parinti[i - 1][p[i - 1]] && !Object.keys(parinti[i - 1][p[i - 1]]).length) delete parinti[i - 1][p[i - 1]];
  }

  // scenariul a carui marja lipseste: cel cerut de recomandare sau unul deja calculat, cu lei
  function tipFaraMarja(S) {
    var r = S && S.recomandare;
    if (r && r.intrebare && r.intrebare.id === 'marja') return r.intrebare.camp.split('.')[1];
    var l = ((S && S.simulari && S.simulari.scenarii) || []).concat(S && S.simulari && S.simulari.productie ? [S.simulari.productie] : []);
    var x = l.filter(function (y) { return y.complet && y.venit && y.intrari.marja_pct === undefined; })[0];
    return x ? x.tip : null;
  }
  function cerereUtila(S, a) {
    var r = S && S.recomandare, p = S && S.simulari && S.simulari.productie;
    if (a.sim && a.sim.productie && a.sim.productie.contractabile !== undefined) return false;
    return !!((r && r.intrebare && r.intrebare.id === 'cerere') || (p && p.complet));
  }
  // «cine primeste munca» conteaza doar daca demonstratia arata altfel pentru client fata de firma
  function clientConteaza(S, a) {
    var r = S && S.recomandare;
    if (!r || !r.demo || typeof a.pentru_client === 'boolean') return false;
    var DEMO = dg('demo', './demo_departament.js');
    var nivel = r.departament ? r.departament.nivel : (r.intre ? r.intre[0].nivel : null);
    if (!DEMO || nivel === null) return false;
    var cu = function (v) { return JSON.stringify(DEMO.date(nivel, a.sector, null, { activitate: r.demo.activitate, categorie: r.demo.categorie, pentru_client: v })); };
    return cu(true) !== cu(false);
  }
  function cheltuieliUtile(S, a) {
    var r = S && S.recomandare;
    return !!(r && r.tip !== 'masoara' && !a.economii && lista(a.activitati).length);
  }

  // toate intrebarile grupului; `gata` spune daca are deja raspuns
  function intrebari(grup, a, S) {
    var out = [], sim = /^sim_(.+)$/.exec(grup);
    function pune(id, camp, titlu, tip, gata, x) {
      var q = { id: id, camp: camp, titlu: titlu, tip: tip, gata: !!gata };
      Object.keys(x || {}).forEach(function (k) { q[k] = x[k]; });
      out.push(q);
    }
    if (sim) {
      var tip = sim[1], def = SIM.TIPURI[tip];
      if (!def) return out;
      var date = SIM.curata(tip, a.sim && a.sim[tip]);
      Object.keys(def.campuri).forEach(function (k) {
        var optional = k === 'marja_pct' || k === 'cost';
        pune(k, 'sim.' + tip + '.' + k, optional ? T().campuri.comun[k] : (tip === 'rezervari' && k === 'ratate' && a.sector === 'horeca' ? 'Câte rezervări ratezi într-o lună?' : T().campuri[tip][k]), 'numar', date[k] !== undefined,
          { optional: optional || def.obligatorii.indexOf(k) < 0, max: def.campuri[k] });
      });
    } else if (grup === 'marja') {
      var mt = tipFaraMarja(S);
      if (mt) ['marja_pct', 'cost'].forEach(function (k) {
        var camp = 'sim.' + mt + '.' + k;
        pune(k, camp, T().campuri.comun[k], 'numar', citeste_cale(a, camp) !== undefined, { max: SIM.TIPURI[mt].campuri[k], nustiu: true });
      });
    } else if (grup === 'cerere') {
      if (cerereUtila(S, a)) pune('contractabile', 'sim.productie.contractabile', T().cerere, 'numar', false, { max: SIM.TIPURI.productie.campuri.contractabile, nustiu: true });
    } else if (grup === 'client') {
      if (clientConteaza(S, a)) pune('pentru_client', 'pentru_client', T().client, 'unic', false,
        { optiuni: [['da', T().client_da], ['nu', T().client_nu], ['nustiu', T().nu_stiu]].map(function (v) { return { v: v[0], eticheta: v[1] }; }) });
    } else if (grup === 'cheltuieli') {
      if (cheltuieliUtile(S, a)) {
        PLATI.forEach(function (p, i) {
          pune(p + '_lei', 'economii.' + p + '_lei', T().plati[p], 'numar', false, { max: 10000000, nustiu: true, optional: i > 1 });
          pune(p + '_pct', 'economii.' + p + '_pct', T().plati_pct[p], 'numar', false, { max: 100, nustiu: true, optional: i > 1 });
        });
        pune('cost_lunar', 'economii.cost_lunar', T().campuri.comun.cost, 'numar', false, { max: 10000000, nustiu: true, optional: true });
        pune('implementare', 'economii.implementare', T().implementare, 'numar', false, { max: 10000000, nustiu: true, optional: true });
      }
    } else if (SCENE_GRUP[grup]) {
      var sc = CL.lista(a.sector, a.marime);
      SCENE_GRUP[grup].forEach(function (id) {
        var s = sc.filter(function (x) { return x.id === id; })[0];
        pune(id, 'poveste.' + id, s.titlu, 'unic', a.poveste && a.poveste[id], { optiuni: s.variante });
      });
      if (grup === 'scene_2') pune('oprit', 'oprit', CL.T.oprit, 'unic', a.oprit || !oprit(a),
        { optiuni: Object.keys(CL.OPRIT).map(function (v) { return { v: v, eticheta: CL.OPRIT[v] }; }) });
    } else if (grup === 'greseli') {
      var g = F.descriere({ tip: 'greseli' }, a);
      pune('incidente', 'incidente', g.titlu, 'multiplu', lista(a.incidente).length, { optiuni: g.optiuni });
    } else if (grup === 'pregatire') {
      ['info_loc', 'proceduri', 'ai'].forEach(function (k) {
        var d = F.descriere({ tip: 'q', cheie: k }, a);
        pune(k, k, d.titlu, 'unic', a[k], { optiuni: d.optiuni });
      });
    } else if (grup === 'tarife') {
      var solo = a.marime === '1';
      var eu = CO.general[solo ? 'cost_eu_solo_implicit' : 'cost_eu_implicit'].valoare;
      pune('tarif_eu', 'tarif_eu', T().tarif_eu, 'numar', a.tarif_eu, { max: TARIF_MAX, implicit: eu });
      if (!solo) pune('tarif_om', 'tarif_om', T().tarif_om, 'numar', a.tarif_om, { max: TARIF_MAX, implicit: CO.general.cost_om_implicit.valoare });
    } else if (grup === 'sursa') {
      pune('sursa_clienti', 'sursa_clienti', 'De unde vin azi cei mai mulți clienți noi?', 'unic', a.sursa_clienti,
        { optiuni: [['recomandari', 'Din recomandări'], ['cautare', 'Din căutări pe internet'], ['retele', 'Din rețele sociale'], ['reclame', 'Din reclame'], ['nu_stiu', 'Nu știu']].map(function (v) { return { v: v[0], eticheta: v[1] }; }) });
    } else if (grup === 'dorinta') {
      pune('dorinta', 'dorinta', C.ui.v3.q_dorinta, 'unic', a.dorinta,
        { optiuni: F.DORINTE.map(function (v) { return { v: v, eticheta: C.ui.v3.dorinta[v] }; }) });
    } else if (grup === 'ore') {
      var d2 = F.descriere({ tip: 'ore' }, a);
      faraOre(a).slice(0, 4).forEach(function (id) {
        var b = d2.blocuri.filter(function (x) { return x.id === id; })[0];
        pune(id, 'ore_act.' + id, numeAct(a, id), 'unic', false, { optiuni: b.optiuni.concat([{ v: 'nustiu', eticheta: C.ui.v3.nu_stiu }]), scurt: true });
      });
    } else if (grup === 'prefera') {
      var r = S && S.recomandare;
      if (r && lista(r.intre).length > 1) pune('prefera', 'prefera', T().prefera, 'unic', a.prefera !== undefined,
        { optiuni: r.intre.map(function (x) { return { v: String(x.nivel), eticheta: x.nume }; }) });
    }
    return out;
  }

  // simulatoarele care au legatura cu ce s-a vazut la firma
  function simulatoareUtile(S, a) {
    var act = lista(a.activitati), ops = lista(S && S.oportunitati);
    function scapa(id) { return CL.usi(a).some(function (u) { return u.id === id && u.stare === 'scapa'; }); }
    var out = [];
    if (ops.some(function (o) { return o.categorie === 'comercial' && o.etaj === 6 && o.incredere !== 'insuficient'; }) ||
      ['v_cereri', 'v_oferte', 'v_reveniri'].some(function (x) { return are(act, x); })) out.push('oferte');
    if (are(act, 'c_programari') || a.sector === 'horeca') out.push('rezervari');
    if (scapa('revenire') || a.vreau === 'clienti') out.push('retentie');
    if (ops.some(function (o) { return o.categorie === 'capacitate'; }) && S.recuperabil && S.recuperabil.lo !== null) out.push('capacitate');
    return out;
  }

  function grupuri(S, a) {
    a = a || {};
    var cerut = S && S.recomandare && S.recomandare.intrebare;
    var ids = [];
    if (cerut) ids.push(cerut.id);
    ['marja', 'cerere', 'client', 'cheltuieli'].forEach(function (id) { ids.push(id); });
    simulatoareUtile(S, a).forEach(function (t) { ids.push('sim_' + t); });
    var ev = a.vreau === 'clienti' ? 6 : 4;
    if (['clienti', 'promovare', 'lansare'].indexOf(a.vreau) >= 0 && !lista(S && S.oportunitati).some(function (o) { return o.categorie === 'comercial' && o.etaj === ev; })) ids.push('sursa');
    ids.push('scene_3', 'scene_1', 'scene_2', 'greseli', 'pregatire', 'tarife', 'dorinta');
    return ids.filter(function (id, i) { return ids.indexOf(id) === i; }).map(function (id) {
      if (a.raf_sarit && a.raf_sarit[id]) return null;
      var q = intrebari(id, a, S);
      var lipsa = q.filter(function (x) { return !x.gata && !x.optional; });
      if (!lipsa.length || !T().grupuri[id]) return null;
      // simulatorul se completeaza intreg; in rest se arata doar ce nu are raspuns
      var arata = /^sim_/.test(id) || id === 'tarife' || id === 'cheltuieli' ? q : lipsa;
      return { id: id, titlu: id === 'sim_rezervari' && a.sector === 'horeca' ? 'Rezervările ratate' : T().grupuri[id][0], de_ce: T().grupuri[id][1], intrebari: arata };
    }).filter(Boolean);
  }

  /* ---------------------------------------------------------------- desenare */
  function eveniment(nume, date) {
    try { if (typeof root.masurare === 'function') root.masurare(nume, date); } catch (e) { /* masurare indisponibila */ }
  }
  function h(tag, atr) {
    var e = root.document.createElement(tag);
    Object.keys(atr || {}).forEach(function (k) {
      var v = atr[k];
      if (v == null || v === false) return;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = C.acorda(v);
      else e.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      (Array.isArray(c) ? c : [c]).forEach(function (x) { if (x != null && x !== false) e.appendChild(x); });
    }
    return e;
  }

  var serie = 0;
  function deschide(el, grupId, o) {
    o = o || {};
    var a = o.a || {}, b = copie(a), n = ++serie;
    var S = root.DG.sumar.construieste(a);
    var toate = intrebari(grupId, a, S);
    if (!toate.length || !T().grupuri[grupId]) return false;
    var sim = /^sim_(.+)$/.exec(grupId), tip = sim && sim[1];
    // grupul cerut de utilitate arata ce lipseste; redeschis complet, arata tot (pentru schimbare)
    var lipsa = toate.filter(function (q) { return !q.gata && !q.optional; });
    var arata = sim || grupId === 'tarife' || grupId === 'cheltuieli' || !lipsa.length ? toate : lipsa;
    var campuri = [], blocOprit = null, ales_client;

    function aplica(q, v) {
      if (/^poveste\./.test(q.camp)) F.aplica(b, 'scena', { id: q.id, v: v });
      else if (/^ore_act\./.test(q.camp)) F.aplica(b, 'ore_act', { id: q.id, v: v });
      else if (q.camp === 'prefera') b.prefera = Number(v);
      else if (q.camp === 'sursa_clienti') b.sursa_clienti = v;
      else if (q.camp === 'pentru_client') { if (v === 'nustiu') delete b.pentru_client; else b.pentru_client = v === 'da'; ales_client = v; }
      else F.aplica(b, q.camp, v);
      if (blocOprit) blocOprit.hidden = !oprit(b);
    }
    function valoare(q) {
      if (/^poveste\./.test(q.camp)) return b.poveste && b.poveste[q.id];
      if (/^ore_act\./.test(q.camp)) return b.ore_act && b.ore_act[q.id];
      if (q.camp === 'pentru_client') return ales_client;
      if (q.camp === 'prefera') return b.prefera === undefined ? undefined : String(b.prefera);
      return b[q.camp];
    }
    function alegere(q) {
      var nume = 'raf' + n + '-' + q.id, multi = q.tip === 'multiplu';
      var chips = q.scurt || q.optiuni.every(function (x) { return x.eticheta.length <= 24; });
      var grup = h('div', { class: 'opt-lista opt-compact' + (chips ? ' raf-chips' : ''), role: multi ? 'group' : 'radiogroup', 'aria-labelledby': nume + '-et' });
      function marcheaza() {
        var v = valoare(q);
        grup.querySelectorAll('.opt').forEach(function (lb) {
          var i = lb.querySelector('input');
          i.checked = multi ? are(v, i.value) : String(v) === i.value;
          lb.classList.toggle('opt-sel', i.checked);
        });
      }
      q.optiuni.forEach(function (x) {
        var inp = h('input', { type: multi ? 'checkbox' : 'radio', name: nume, value: x.v, class: 'opt-in' });
        inp.addEventListener('change', function () {
          aplica(q, multi ? F.comuta(valoare(q), x.v, inp.checked) : x.v);
          marcheaza();
        });
        grup.appendChild(h('label', { class: 'opt' + (multi ? ' opt-multi' : '') }, inp,
          h('span', { class: 'opt-text' }, h('span', { class: 'opt-et', text: x.eticheta })), h('span', { class: 'opt-bifa', 'aria-hidden': 'true' })));
      });
      marcheaza();
      return h('div', { class: 'raf-intrebare', 'data-intrebare': q.id }, h('p', { class: 'raf-et', id: nume + '-et', text: q.titlu }), grup);
    }
    function numar(q) {
      var id = 'raf' + n + '-' + q.id;
      var are_ = tip ? SIM.curata(tip, b.sim && b.sim[tip])[q.id] : citeste_cale(b, q.camp);
      var inp = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', id: id, class: 'camp-in', 'aria-describedby': id + '-er',
        value: are_ === undefined ? null : String(are_), placeholder: q.implicit ? C.umple(T().ipoteza, { v: q.implicit }) : null });
      var ns = null;
      if (q.nustiu || (tip && !q.optional)) {
        ns = h('input', { type: 'checkbox', 'data-nustiu': q.id });
        ns.addEventListener('change', function () { inp.disabled = ns.checked; if (ns.checked) { inp.value = ''; er.hidden = true; inp.removeAttribute('aria-invalid'); } });
      }
      var er = h('p', { class: 'raf-eroare', id: id + '-er', role: 'alert', hidden: true });
      campuri.push({ q: q, inp: inp, er: er });
      return h('div', { class: 'raf-intrebare', 'data-intrebare': q.id }, h('label', { class: 'raf-et', for: id, text: q.titlu }),
        h('div', { class: 'raf-rand' }, inp, ns ? h('label', { class: 'raf-ns' }, ns, h('span', { text: T().nu_stiu })) : null), er);
    }
    function bloc(q) {
      var x = q.tip === 'numar' ? numar(q) : alegere(q);
      if (q.id === 'oprit') { blocOprit = x; x.hidden = !oprit(b); }
      return x;
    }

    // citeste campurile numerice; intoarce primul camp gresit sau null
    function citeste() {
      var gresit = null, date = {};
      campuri.forEach(function (c) {
        var t = c.inp.value.trim().replace(/\s/g, '').replace(',', '.');
        var v = t === '' ? null : Number(t);
        var rau = v !== null && !(isFinite(v) && v >= (tip || c.q.nustiu ? 0 : 1) && v <= c.q.max);
        c.er.hidden = !rau;
        c.er.textContent = rau ? C.umple(T().eroare_numar, { max: c.q.max.toLocaleString('ro-RO') }) : '';
        if (rau) { c.inp.setAttribute('aria-invalid', 'true'); gresit = gresit || c.inp; return; }
        c.inp.removeAttribute('aria-invalid');
        if (v !== null) date[c.q.id] = v;
      });
      if (gresit) return gresit;
      if (tip) {
        b.sim = b.sim || {};
        if (Object.keys(date).length) b.sim[tip] = date; else delete b.sim[tip];
        if (!Object.keys(b.sim).length) delete b.sim;
      } else campuri.forEach(function (c) { scrie_cale(b, c.q.camp, date[c.q.id]); });
      // cererea spusa aici trebuie sa ajunga la departamentul recomandat
      if (grupId === 'cerere' && date.contractabile !== undefined && !b.sim.productie.activitate && S.recomandare.demo && S.recomandare.demo.activitate) b.sim.productie.activitate = S.recomandare.demo.activitate;
      // «Nu știu» la tot: nu se mai intreaba o data
      var nimic = grupId === 'cerere' || grupId === 'marja' || grupId === 'cheltuieli' ? !Object.keys(date).length : grupId === 'client' && ales_client === 'nustiu';
      if (nimic) { b.raf_sarit = b.raf_sarit || {}; b.raf_sarit[grupId] = true; }
      return null;
    }

    var principale = arata.filter(function (q) { return !(tip && (q.id === 'marja_pct' || q.id === 'cost')); });
    var extra = arata.filter(function (q) { return principale.indexOf(q) < 0; });
    var titlu = h('h2', { class: 'raf-titlu', id: 'raf' + n + '-titlu', tabindex: '-1', text: T().grupuri[grupId][0] });
    var inchide = h('button', { type: 'button', class: 'btn btn-line', 'data-raf': 'inchide', text: T().inapoi });
    var form = h('form', { class: 'raf', 'data-grup': grupId, novalidate: true, 'aria-labelledby': 'raf' + n + '-titlu' },
      titlu, h('p', { class: 'raf-dece', text: T().grupuri[grupId][1] }),
      tip ? h('p', { class: 'raf-nota', text: T().nota_gol }) : null,
      principale.map(bloc),
      extra.length ? h('details', { class: 'raf-optional' }, h('summary', { text: grupId === 'cheltuieli' ? T().optional_plati : T().optional }), extra.map(bloc)) : null,
      h('div', { class: 'raf-nav' }, h('button', { type: 'submit', class: 'btn btn-petrol', 'data-raf': 'gata', text: T().gata }), inchide));
    inchide.addEventListener('click', function () { el.textContent = ''; if (o.onInchide) o.onInchide(); });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var gresit = citeste();
      if (gresit) { var d = gresit.closest('details'); if (d) d.open = true; gresit.focus(); return; }
      Object.keys(a).forEach(function (k) { if (!(k in b)) delete a[k]; });
      Object.keys(b).forEach(function (k) { a[k] = b[k]; });
      F.salveaza(a);
      if (tip && SIM.TIPURI[tip].obligatorii.every(function (k) { return a.sim && a.sim[tip] && a.sim[tip][k] !== undefined; })) eveniment('diag_simulator', { tip: tip });
      if (o.onGata) o.onGata(a, grupId);
    });
    el.textContent = '';
    el.appendChild(form);
    titlu.focus({ preventScroll: true });
    eveniment('diag_grup_deschis', { grup: grupId });
    return true;
  }

  var rafinare = { grupuri: grupuri, deschide: deschide, simulatoare: simulatoareUtile };
  root.DG = root.DG || {};
  root.DG.rafinare = rafinare;
  if (node) module.exports = rafinare;
})(typeof window !== 'undefined' ? window : globalThis);
