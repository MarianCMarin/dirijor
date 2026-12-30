/* rezultat.js - ecranul de rezultat v4, un dashboard în 5 zone (docs/13, secțiunea 6).
   DG.rezultat.deseneaza(el, {a, S, deblocat, nume, eveniment, onLead(lead), onDiscutie(), schimba(pas), reia()}).
   Leadul il trimite ecranul (DG.trimitere.trimite); onLead(lead) se cheama dupa reusita, onDiscutie() dupa
   ce cererea de discutie (intervalele din raport) a plecat. Raportul se deseneaza aici, cu DG.raport.
   Totul vine din Sumar: cifrele din S si DG.sumar.afiseaza(S), concluziile și motivele din S.recomandare și
   S.oportunitati. Aici nu se calculează și nu se rescriu motive. model() e pur (fără DOM), testabil în node. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var T = node ? require('./texte_rezultat.js') : root.DG.texte_rezultat;
  var SU = node ? require('./sumar.js') : root.DG.sumar;
  var MEMORIE = typeof WeakMap === 'function' ? new WeakMap() : null;
  var CATEGORII = ['comercial', 'resurse', 'capacitate', 'autonomie'];

  /* ---------- formatare (doar scriere) ---------- */
  function umple(t, v) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return v[k] === undefined ? m : v[k]; }); }
  function nr(n) { return Number(n).toLocaleString('ro-RO'); }
  function cuDe(n) { var r = n % 100; return n >= 20 && (r === 0 || r >= 20); }
  function ore(n) { return n === 1 ? 'o oră' : nr(n) + (cuDe(n) ? ' de ore' : ' ore'); }
  function oreR(n) { return n === 0 ? T.hero.sub_ora : ore(n); }
  function lei(n) { return nr(n) + (cuDe(n) ? ' de lei' : ' lei'); }
  function zile(n) { return n === 1 ? 'o zi' : nr(n) + (cuDe(n) ? ' de zile' : ' zile'); }
  function plaja(l, fmt) { return l.lo === l.hi ? fmt(l.lo) : umple(T.hero.intre, { lo: nr(l.lo), hi: fmt(l.hi) }); }
  function intre(l, fmt) { return l.lo === l.hi ? null : plaja(l, fmt); }
  function jos(t) { var w = String(t).split(' ')[0]; return /[A-ZĂÂÎȘȚ]/.test(w.slice(1)) ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  function pe(a, fn) { return a.filter(fn)[0] || null; }
  function activitate(S, id) { return pe(S.activitati, function (x) { return x.id === id; }); }

  /* ---------- modelul: tot textul ecranului ---------- */
  function textCta(S, a) {
    var C = T.cta, R = S.recomandare, vreau = a && a.vreau;
    if (R.tip === 'departament') {
      var c = pe(R.candidati || [], function (x) { return x.etaj === R.departament.nivel; });
      var ob = c && c.criterii.obiectiv.nivel;
      return C.scop[vreau] && (ob === 'mare' || ob === 'mediu') ? umple(C.departament_scop, { scop: C.scop[vreau] }) : umple(C.departament, { dep: R.departament.nume });
    }
    if (R.tip === 'pastreaza') { return R.cu_capacitate ? C.pastreaza_volum : C.pastreaza; }
    if (R.tip === 'masoara') { return vreau === 'clienti' ? C.masoara_clienti : C.masoara; }
    return C[R.tip];
  }

  function principala(S) {
    var R = S.recomandare, H = T.hero;
    if (R.tip === 'departament') { return R.departament.nume; }
    if (R.tip === 'de_departajat') { return R.intre.map(function (x) { return x.nume; }).join(' sau '); }
    if (R.tip === 'optimizare') { var x = activitate(S, R.activitate); return x ? x.nume : H.pastreaza; }
    return R.tip === 'masoara' ? H.masoara : H.pastreaza;
  }

  function indicatori(S, f) {
    var H = T.hero, out = [], r = f.recuperabil;
    if (f.ore) { out.push({ id: 'ore', eticheta: f.ore.minim ? H.ore_minim : H.ore, valoare: ore(f.ore.total.mid), nota: intre(f.ore.total, ore) }); }
    if (f.lei) {
      var t = f.lei.tarife;
      out.push({ id: 'valoare', eticheta: H.valoare, valoare: lei(f.lei.total.mid), nota: (f.lei.total.lo === f.lei.total.hi ? '' : intre(f.lei.total, lei) + ', ') + 'la ' + umple(S.firma.solo ? H.tarif_solo : H.tarif, { eu: t.eu, om: t.om }) + ', ' + (t.implicit ? H.ipoteza : H.tarif_al_tau), tarif: true });
    }
    if (f.ore && r) {
      var k = { id: 'recuperabil', eticheta: H.recuperabil };
      if (r.motiv) { k.valoare = H.recup_nestiut; k.nota = T.motiv[r.motiv]; }
      else {
        var h_ = function (n) { return n === 0 ? H.sub_ora : nr(n) + ' h'; };
        var parti = r.mid === 0 ? [H.sub_ora] : [H.tu + ' ' + h_(r.antreprenor)];
        if (!S.firma.solo && r.mid > 0) { parti.push(H.echipa + ' ' + h_(r.echipa)); }
        if (r.necunoscut > 0) { parti.push(H.necunoscut + ' ' + nr(r.necunoscut) + ' h'); }
        k.valoare = parti.join(' · ');
        if (r.mic) { k.nota = H.recup_mic; }
      }
      out.push(k);
    }
    out.push({ id: 'oportunitate', eticheta: H.oportunitate, valoare: principala(S), text: true });
    return out.slice(0, 4);
  }

  function hero(S, f, a) {
    var H = T.hero, R = S.recomandare;
    var avert = S.avertismente.filter(function (k) { return k === 'ore_neplauzibile'; }).map(function (k) { return T.avertismente[k]; });
    return {
      eticheta: H.eticheta, titlu: R.titlu, concluzie: R.concluzie,
      kpi: indicatori(S, f),
      avertismente: avert, recalculat: S.avertismente.indexOf('recalculat') >= 0 ? H.recalculat : null,
      cta: textCta(S, a), nota: H.sub_cta
    };
  }

  // micul grafic al unui card, doar din Sumar: cota de ore, tu fata de echipa, usile
  function grafic(categorie, S) {
    var O = T.oportunitati, f = SU.afiseaza(S), acts = f.ore ? f.ore.activitati : {};
    if (categorie === 'resurse' && f.ore && f.ore.total.mid > 0) {
      var top = S.activitati.filter(function (x) { return acts[x.id] > 0; }).sort(function (i, j) { return acts[j.id] - acts[i.id]; })[0];
      if (!top) { return null; }
      var pct = Math.min(100, Math.round(100 * acts[top.id] / f.ore.total.mid));
      return { tip: 'bara', parti: [pct, 100 - pct], text: umple(O.cota, { pct: pct, nume: jos(top.nume) }) };
    }
    if (categorie === 'capacitate' && f.ore && !S.firma.solo) {
      var eu = f.ore.antreprenor, om = f.ore.echipa;
      if (eu + om <= 0) { return null; }
      var p = Math.round(100 * eu / (eu + om));
      return { tip: 'bara', parti: [p, 100 - p], text: umple(O.cine, { eu: nr(eu), om: nr(om) }) };
    }
    if (categorie === 'comercial') {
      var u = (S.usi || []).filter(function (x) { return x.stare; });
      var n = u.filter(function (x) { return x.stare === 'scapa'; }).length;
      return n ? { tip: 'usi', stari: u.map(function (x) { return x.stare; }), text: umple(O.usi_cota, { n: n, total: u.length }) } : null;
    }
    return null;
  }

  function oportunitati(S) {
    var O = T.oportunitati;
    return CATEGORII.map(function (c) {
      return { id: c, titlu: O.categorii[c], grafic: grafic(c, S), lista: S.oportunitati.filter(function (o) { return o.categorie === c; }).map(function (o) {
        return { departament: o.departament, concluzie: o.concluzie, incredere: O.incredere[o.incredere] || '', ramane: o.ramane_la_tine ? O.ramane : null };
      }) };
    }).filter(function (g) { return g.lista.length; });
  }

  function usi(S) {
    var CL = node ? require('./client.js') : root.DG.client;
    return (S.usi || []).filter(function (u) { return u.stare === 'scapa'; }).map(function (u) {
      return { id: u.id, nume: u.nume, text: umple(T.oportunitati.usa, { nume: u.nume, stare: CL.STARE.scapa }) };
    });
  }

  function scenariiAfisate(S) {
    var SIM = node ? require('./simulatoare.js') : root.DG.simulatoare;
    return ((S.simulari && S.simulari.scenarii) || []).map(SIM.detaliu).filter(Boolean);
  }

  function azi(S, f) {
    var Z = T.azi, R = S.recomandare, r = f.recuperabil;
    if (R.tip === 'masoara') {
      var e = S.plan.experiment;
      return { titlu: Z.titlu_masoara, experiment: e ? { pasi: e.pasi, indicatori: e.indicatori, proces: umple(Z.proces, { proces: jos(e.proces_de_analizat) }) } : null, randuri: [], scenarii: scenariiAfisate(S), notiuni: notiuni(S, f) };
    }
    var out = { titlu: Z.titlu, experiment: null, randuri: [], anual: null, neimpartit: null, nepierdut: Z.nepierdut, scenarii: scenariiAfisate(S), notiuni: notiuni(S, f) };
    if (!f.ore) { return out; }
    var arata = r && !r.motiv;
    var rand = function (cine, azi, poate) {
      var bare = [{ eticheta: Z.total, n: azi, text: umple(Z.ore_luna, { n: oreR(azi) }), cls: 'azi' }];
      if (arata) { bare.push({ eticheta: Z.posibil, n: poate, text: umple(Z.ore_luna, { n: oreR(poate) }), cls: 'posibil' }); }
      out.randuri.push({ cine: cine, bare: bare });
    };
    if (f.ore.antreprenor > 0) { rand(Z.tu, f.ore.antreprenor, arata ? r.antreprenor : 0); }
    if (!S.firma.solo && f.ore.echipa > 0) { rand(Z.echipa, f.ore.echipa, arata ? r.echipa : 0); }
    if (f.ore.necunoscut > 0) { rand(T.hero.necunoscut, f.ore.necunoscut, arata ? r.necunoscut : 0); }
    if (arata && r.mid > 0) { out.anual = umple(Z.anual, { luna: ore(r.mid), an: ore(r.anual), zile: zile(r.zile) }); }
    if (arata && r.necunoscut > 0) { out.neimpartit = umple(Z.neimpartit, { n: ore(r.necunoscut) }); }
    return out;
  }

  // cele cinci noțiuni rămân separate (docs/13, secțiunea 5)
  function notiuni(S, f) {
    var Z = T.azi, r = f.recuperabil, sc = (S.simulari && S.simulari.scenarii) || [];
    var bani = function (camp) {
      return sc.filter(function (x) { return x.complet && x[camp] !== null; }).map(function (x) {
        return umple(Z.scenariu, { suma: lei(Math.round(x[camp])), nume: jos(x.nume) });
      }).join('; ');
    };
    var venit = bani('venit'), profit = bani('profit');
    return [
      { nume: Z.valoare, are: !!f.lei, text: f.lei ? umple(Z.pe_luna, { suma: plaja(f.lei.total, lei) }) : Z.necunoscut },
      { nume: Z.recuperabil, are: !!(r && !r.motiv), text: r && !r.motiv ? umple(Z.ore_luna, { n: oreR(r.mid) }) : Z.necunoscut },
      { nume: Z.cheltuieli, are: false, text: Z.cheltuieli_text },
      { nume: Z.venit, are: !!venit, text: venit || Z.venit_gol },
      { nume: Z.profit, are: !!profit, text: profit || Z.profit_gol }
    ];
  }

  function scena(S) { return (node ? require('./demo_departament.js') : root.DG.demo).scena(S); }

  function departament(S) {
    var D = T.departament, R = S.recomandare;
    var out = { tip: R.tip, titlu: D.titlu, candidati: [], scena: scena(S), de_ce: R.de_ce, de_ce_nu: R.de_ce_nu, ce_ar_schimba: R.ce_ar_schimba, punctual: null, etape: [] };
    if (R.tip === 'departament') { out.candidati = [R.departament]; }
    else if (R.tip === 'de_departajat') { out.candidati = R.intre; }
    else if (R.tip === 'masoara') {
      // experimentul si etapele sunt deja in pagina, o singura data; aici doar exemplul
      out.titlu = D.titlu_masoara;
      if (R.exemplu) { out.candidati = [R.exemplu]; out.exemplu = D.exemplu; }
    } else {
      out.titlu = D['titlu_' + R.tip];
      var x = R.tip === 'optimizare' ? activitate(S, R.activitate) : null;
      if (x) { out.punctual = { nume: x.nume, preia: x.preia, ramane: x.ramane_om }; }
      out.etape = S.plan.etape.map(function (e) { return { zile: umple(D.zile, { zile: e.zile }), titlu: e.titlu, pasi: e.pasi }; });
    }
    return out;
  }

  function final(S) {
    var X = T.final, R = S.recomandare;
    return {
      titlu: X.titlu, intro: X.intro, cta: null,
      // etapele apar o singura data: in cronologia de la departament sau, altfel, aici
      etape: R.tip === 'optimizare' || R.tip === 'pastreaza' ? [] : S.plan.etape.map(function (e) { return { zile: umple(T.departament.zile, { zile: e.zile }), titlu: e.titlu }; }),
      discutie_titlu: X.discutie_titlu, discutie: [umple(X['discutie_' + R.tip], { dep: R.departament ? R.departament.nume : '' }), X.discutie], discutie_buton: X.discutie_buton
    };
  }

  function metoda(S, f) {
    var M = T.metoda, nuStim = [];
    S.oportunitati.forEach(function (o) { o.nu_stim.forEach(function (x) { if (nuStim.indexOf(x) < 0) { nuStim.push(x); } }); });
    var randuri = S.activitati.map(function (x) {
      var o = f.ore && Object.prototype.hasOwnProperty.call(f.ore.activitati, x.id) ? umple(M.ore, { n: ore(f.ore.activitati[x.id]) }) : M.fara_ore;
      return umple(M.rand, { nume: x.nume, ore: o, cine: M.cine[x.cine] || M.cine_lipsa });
    });
    var limite = S.ipoteze.concat(S.avertismente.filter(function (k) { return T.avertismente[k]; }).map(function (k) { return T.avertismente[k]; }));
    if (nuStim.length) { limite.push(umple(M.nu_stim, { lista: nuStim.join(', ') })); }
    var CT = node ? require('./continut.js') : root.DG.continut;
    var v = CT.vreauFraze(S, !!(f.recuperabil && f.recuperabil.mic));
    return { titlu: M.titlu, intro: M.intro, randuri: randuri, vreau: v ? v.ales : null, limite_titlu: M.limite, limite: limite,
      tarife: f.lei ? { eu: f.lei.tarife.eu, om: f.lei.tarife.om, solo: S.firma.solo } : null };
  }

  function model(S, a) {
    var f = SU.afiseaza(S);
    var CT = node ? require('./continut.js') : root.DG.continut;
    var fin = final(S);
    fin.cta = textCta(S, a);
    return { afisare: f, hero: hero(S, f, a), oportunitati: oportunitati(S), usi: usi(S), azi: azi(S, f), departament: departament(S),
      final: fin, metoda: metoda(S, f), vreau: CT.vreauFraze(S, !!(f.recuperabil && f.recuperabil.mic)) };
  }

  // ce s-a schimbat după o rafinare: se compară doar ce a spus Sumarul înainte și după
  function schimbare(vechi, nou) {
    var X = T.schimbare, v = vechi.hero, n = nou.hero, randuri = [];
    if (v.concluzie !== n.concluzie) { randuri.push({ eticheta: X.inainte, text: v.concluzie }, { eticheta: X.acum, text: n.concluzie }); }
    var diferite = n.kpi.filter(function (k) { var o = pe(v.kpi, function (y) { return y.id === k.id; }); return o && o.valoare !== k.valoare; })
      .map(function (k) { return { eticheta: k.eticheta, text: pe(v.kpi, function (y) { return y.id === k.id; }).valoare + ' → ' + k.valoare }; });
    return { titlu: X.titlu, text: randuri.length ? null : X.aceeasi, randuri: randuri.concat(diferite) };
  }

  /* ---------- DOM ---------- */
  function svg(tag, atr, parinte) {
    var e = root.document.createElementNS('http://www.w3.org/2000/svg', tag), k;
    for (k in atr) { e.setAttribute(k, atr[k]); }
    if (parinte) { parinte.appendChild(e); }
    return e;
  }
  function h(tag, atr) {
    var e = root.document.createElement(tag), k;
    for (k in atr || {}) {
      if (atr[k] == null) { continue; }
      if (k === 'text') { e.textContent = atr[k]; }
      else if (k.slice(0, 2) === 'on') { e.addEventListener(k.slice(2), atr[k]); }
      else { e.setAttribute(k, atr[k]); }
    }
    for (var i = 2; i < arguments.length; i++) {
      [].concat(arguments[i]).forEach(function (c) { if (c != null && c !== false) { e.appendChild(typeof c === 'string' ? root.document.createTextNode(c) : c); } });
    }
    return e;
  }
  function p(cls, text) { return text ? h('p', { class: cls, text: text }) : root.document.createTextNode(''); }
  function sectiune(id, titlu) {
    var s = h('section', { class: 'rzv-s rzv-' + id, id: 'rzv-' + id, 'aria-labelledby': 'rzv-' + id + '-t' }, h('h2', { id: 'rzv-' + id + '-t', text: titlu }));
    return s;
  }
  function lista(cls, l) { return h('ul', { class: cls }, l.map(function (t) { return h('li', { text: t }); })); }
  function redus() { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function duLa(e, bloc) { if (e.scrollIntoView) { e.scrollIntoView({ block: bloc || 'start', behavior: redus() ? 'auto' : 'smooth' }); } }

  /* ---------- trimitere, link, raport ---------- */
  function ev(ctx, n, d) { if (ctx.eveniment) { ctx.eveniment(n, d || {}); } }
  function trimite(st, lead) {
    try { return Promise.resolve(root.DG.trimitere.trimite(lead)); } catch (e) { return Promise.reject(e); }
  }
  function sursa() { try { return root.sessionStorage.getItem('mao_sursa') || 'direct'; } catch (e) { return 'direct'; } }
  function cod(a) {
    var M = root.DG.motor;
    try { var c = M.codeaza(a), d = M.decodeaza(c); return d.ok && d.a ? c : ''; } catch (e) { return ''; }
  }
  function linkul(a) {
    var c = cod(a);
    return c && root.location ? String(root.location.href).split('#')[0] + '#r=' + c : null;
  }
  // cererea de discutie 1:1 vine din raport (doua intervale)
  function cererea(st, detaliu) {
    if (!st.lead) { return Promise.reject(new Error('fara_date')); }
    var lead = {}, k;
    for (k in st.lead) { lead[k] = st.lead[k]; }
    lead.discutie = true;
    lead.intervale = detaliu.intervale;
    lead.a = st.ctx.a;
    lead.S = st.ctx.S;
    lead.raport = cod(st.ctx.a);
    return trimite(st, lead).then(function (r) { if (st.ctx.onDiscutie) { st.ctx.onDiscutie(); } return r; });
  }
  // un raspuns schimbat de aici (tarife, intrebarile optionale): se salveaza si se reface Sumarul
  function refa(st) {
    st.modificat = true;
    if (root.DG.flux && root.DG.flux.salveaza) { root.DG.flux.salveaza(st.ctx.a); }
    st.ctx.S = SU.construieste(st.ctx.a);
    if (st.ctx.onSchimbare) { st.ctx.onSchimbare(st.ctx.S); }
    randeaza(st.el);
  }

  /* ---------- formularul ---------- */
  function formular(st) {
    var F = T.formular, activ = st.emailActiv;
    var erori = {};
    function camp(id, eticheta, tip, auto, nota, obligatoriu) {
      var er = h('p', { class: 'rzv-eroare', id: 'rzv-e-' + id, role: 'alert' });
      er.hidden = true;
      var inp = h('input', { type: tip, id: 'rzv-f-' + id, name: id, autocomplete: auto, maxlength: id === 'nume' ? '80' : '120', 'aria-required': obligatoriu ? 'true' : null, 'aria-describedby': 'rzv-e-' + id + (nota ? ' rzv-n-' + id : '') });
      erori[id] = { er: er, inp: inp };
      return h('div', { class: 'rzv-camp' }, h('label', { for: 'rzv-f-' + id, text: eticheta }), inp, nota ? h('p', { class: 'rzv-mic', id: 'rzv-n-' + id, text: nota }) : null, er);
    }
    var mesaj = h('p', { class: 'rzv-eroare rzv-mesaj', role: 'alert' });
    mesaj.hidden = true;
    var buton = h('button', { type: 'submit', class: 'btn btn-coral rzv-btn', id: 'rzv-trimite', text: activ ? F.buton_email : F.buton });
    var mk = h('input', { type: 'checkbox', id: 'rzv-f-marketing', name: 'marketing' });
    var web = h('input', { type: 'text', id: 'rzv-f-web', name: 'web', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true', class: 'rzv-capcana' });
    var form = h('form', { class: 'rzv-form', id: 'rzv-form', novalidate: 'novalidate', 'aria-labelledby': 'rzv-form-t' },
      h('h2', { id: 'rzv-form-t', text: activ ? F.titlu_email : F.titlu }),
      p('rzv-intro', activ ? F.intro_email : F.intro),
      camp('nume', F.nume, 'text', 'name', null, true),
      camp('email', F.email, 'email', 'email', null, true),
      camp('telefon', F.telefon, 'tel', 'tel', F.telefon_nota, false),
      web,
      h('div', { class: 'rzv-acord' }, mk, h('label', { for: 'rzv-f-marketing', text: F.marketing })),
      mesaj, buton,
      h('p', { class: 'rzv-mic' }, F.informare + ' ', h('a', { href: '../privacy.html', text: F.privacy })));
    var ocupat = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (ocupat) { return; }
      mesaj.hidden = true;
      var c = { nume: erori.nume.inp.value, email: erori.email.inp.value, telefon: erori.telefon.inp.value, web: web.value };
      var v = root.DG.trimitere.valideaza(c, { afisat_la: st.afisatLa });
      var prim = null;
      ['nume', 'email', 'telefon'].forEach(function (k) {
        var rau = !!v.erori[k];
        erori[k].er.hidden = !rau;
        erori[k].er.textContent = rau ? F.erori[k] : '';
        erori[k].inp.setAttribute('aria-invalid', rau ? 'true' : 'false');
        if (rau && !prim) { prim = erori[k].inp; }
      });
      if (prim) { prim.focus(); return; }
      if (!v.ok) { mesaj.textContent = v.motiv === 'repede' ? F.erori.repede : F.erori.spam; mesaj.hidden = false; return; }
      var S = st.ctx.S;
      var lead = {
        tip: 'diagnostic_v3', nume: v.valori.nume, email: v.valori.email, telefon: v.valori.telefon,
        marketing: { acord: !!mk.checked, text: F.marketing, la: new Date().toISOString() },
        a: st.ctx.a, S: S, raport: cod(st.ctx.a), sursa: sursa(),
        sector: S.firma.sector || '', marime: S.firma.marime || '', discutie: false
      };
      ocupat = true;
      buton.disabled = true;
      buton.textContent = F.incarca;
      form.setAttribute('aria-busy', 'true');
      trimite(st, lead).then(function (rasp) {
        st.lead = lead;
        st.trimis = { email: (rasp && rasp.email) || 'inactiv' };
        var ctx = st.ctx;
        ev(ctx, 'diag_raport_deschis', { din: 'formular' });
        if (st.emailActiv && st.trimis.email === 'trimis') { ev(ctx, 'diag_raport_livrat'); }
        if (ctx.onLead) { ctx.onLead(lead); }
        if (st.ctx === ctx) { randeaza(st.el); } // aplicatia n-a redesenat singura
        var t = st.el.querySelector('#rzv-deschis-t');
        if (t) { t.focus({ preventScroll: true }); duLa(t, 'center'); }
      }, function (e) {
        ocupat = false;
        buton.disabled = false;
        buton.textContent = F.reincearca;
        form.removeAttribute('aria-busy');
        mesaj.textContent = e && e.message === 'productie_dezactivata' ? F.erori.oprit : F.erori.retea;
        mesaj.hidden = false;
      });
    });
    return form;
  }

  function deschis(st) {
    var D = T.deschis, email = st.trimis ? st.trimis.email : null;
    var link = linkul(st.ctx.a);
    var z = h('div', { class: 'rzv-deschis', role: 'status' },
      h('h2', { id: 'rzv-deschis-t', tabindex: '-1', text: D.titlu }),
      p(email === 'eroare' ? 'rzv-eroare' : null, st.emailActiv && email === 'trimis' ? D.trimis : (st.emailActiv && email === 'eroare' ? D.eroare_email : D.pe_pagina)));
    if (link) {
      var inp = h('input', { type: 'text', id: 'rzv-link', readonly: 'readonly', value: link });
      var stare = h('span', { class: 'rzv-mic', 'aria-live': 'polite' });
      var copiaza = h('button', { type: 'button', class: 'btn btn-line', text: D.copiaza, onclick: function () {
        function manual() { inp.select(); stare.textContent = D.copiat_nu; }
        if (root.navigator && root.navigator.clipboard) { root.navigator.clipboard.writeText(link).then(function () { stare.textContent = D.copiat; }, manual); } else { manual(); }
      } });
      z.appendChild(h('div', { class: 'rzv-camp' }, h('label', { for: 'rzv-link', text: D.link }), inp));
      z.appendChild(h('div', { class: 'rzv-rand' }, copiaza, stare));
      z.appendChild(p('rzv-mic', D.link_nota));
    }
    if (root.DG.raport) {
      z.appendChild(h('button', { type: 'button', class: 'btn btn-petrol rzv-btn', id: 'rzv-vezi', text: D.vezi, onclick: function () { duLa(st.el.querySelector('#rzv-raport')); } }));
    }
    return z;
  }

  /* ---------- zonele ---------- */
  function randeaza(el) {
    var st = MEMORIE.get(el), ctx = st.ctx, S = ctx.S, m = model(S, ctx.a), H = m.hero;
    var deblocat = !!ctx.deblocat || !!st.trimis;
    if (st.raport) { st.raport.distruge(); st.raport = null; }
    function anunta(n, d) { ev(ctx, n, d); }
    el.textContent = '';
    var pagina = h('div', { class: 'rzv rzv4' });
    el.appendChild(pagina);
    var locSus = h('div', { class: 'rzv-loc' }), locJos = h('div', { class: 'rzv-loc' });
    var grupe = [];
    try { if (root.DG.rafinare) { grupe = root.DG.rafinare.grupuri(S, ctx.a) || []; } } catch (e) { grupe = []; }

    // un singur formular in pagina; se muta sub butonul apasat, fara fereastra peste continut
    function deschideFormular(loc, slot) {
      anunta('diag_cta_raport', { loc: loc });
      if (!st.form) { st.form = formular(st); }
      if (st.form.parentNode !== slot) { slot.appendChild(st.form); }
      if (!st.vazut) { st.vazut = true; st.afisatLa = Date.now(); anunta('diag_formular_vazut'); }
      st.slot = loc;
      duLa(st.form);
      var f = st.form.querySelector('#rzv-f-nume');
      if (f) { f.focus({ preventScroll: true }); }
    }
    function cta(loc, slot, text) {
      return h('button', { type: 'button', class: 'btn btn-coral rzv-btn', 'data-cta': loc, text: text, onclick: function () { deschideFormular(loc, slot); } });
    }
    function sariLa(id) {
      var d = el.querySelector(id);
      if (!d) { return; }
      if (d.tagName === 'DETAILS') { d.setAttribute('open', ''); }
      duLa(d, 'start');
      var x = d.querySelector('summary, h2');
      if (x) { x.setAttribute('tabindex', x.tagName === 'H2' ? '-1' : '0'); x.focus({ preventScroll: true }); }
    }

    /* 1. concluzia, indicatorii, butonul */
    if (st.schimbare) {
      var sch = st.schimbare;
      pagina.appendChild(h('div', { class: 'rzv-schimbare', id: 'rzv-schimbare', tabindex: '-1', role: 'status' },
        h('h2', { text: sch.titlu }), p(null, sch.text),
        sch.randuri.length ? h('dl', null, sch.randuri.map(function (r) { return h('div', null, h('dt', { text: r.eticheta }), h('dd', { text: r.text })); })) : null));
    }
    var cap = h('div', { class: 'rzv-h-cap' }, p('rzv-eticheta', H.eticheta), h('h1', { 'data-titlu': '', text: H.titlu }),
      p('rzv-concluzie', H.concluzie), p('rzv-mic', H.recalculat));
    H.avertismente.forEach(function (t) { cap.appendChild(p('rzv-atentie', t)); });
    var mijloc = h('dl', { class: 'rzv-h-kpi rzv-kpi' }, H.kpi.map(function (k) {
        var nota = k.nota ? h('dd', { class: 'rzv-mic' }, k.nota) : null;
        if (nota && k.tarif) {
          nota.appendChild(h('button', { type: 'button', class: 'rzv-link', 'data-tarif': '', text: T.hero.schimba, onclick: function () { sariLa('#rzv-tarife'); } }));
        }
        return h('div', { class: 'rzv-k rzv-k-' + k.id }, h('dt', { text: k.eticheta }), h('dd', { class: 'rzv-val' + (k.id === 'ore' ? ' rzv-cifra' : ''), text: k.valoare }), nota);
      }));
    var act = h('div', { class: 'rzv-h-act' });
    if (!deblocat) { act.appendChild(cta('sus', locSus, H.cta)); act.appendChild(p('rzv-mic', H.nota)); act.appendChild(locSus); }
    else { act.appendChild(deschis(st)); }
    if (grupe.length) {
      act.appendChild(h('button', { type: 'button', class: 'rzv-link', 'data-sari': 'precizie', text: T.hero.rafineaza, onclick: function () { sariLa('#rzv-precizie'); } }));
    }
    pagina.appendChild(h('header', { class: 'rzv-hero' }, cap, mijloc, act));

    zonaOportunitati(pagina, m);
    zonaAzi(pagina, m);
    zonaDepartament(pagina, st, m, grupe, anunta);

    /* 5. planul si discutia */
    var fn = m.final, s = sectiune('final', fn.titlu), f1 = h('div'), f2 = h('div', { class: 'rzv-discutie' });
    s.appendChild(h('div', { class: 'rzv-doua' }, f1, f2));
    f1.appendChild(p(null, fn.intro));
    if (!deblocat && fn.etape.length) f1.appendChild(h('ol', { class: 'rzv-etape' }, fn.etape.map(function (e) { return h('li', null, h('b', { text: e.zile }), h('span', { text: e.titlu })); })));
    if (!deblocat) { f1.appendChild(cta('jos', locJos, fn.cta)); f1.appendChild(locJos); }
    f2.appendChild(h('h3', { text: fn.discutie_titlu }));
    fn.discutie.forEach(function (x) { f2.appendChild(p(null, x)); });
    var locDisc = h('div', { class: 'rzv-loc' });
    // cererea se face din plan (doua intervale); fara plan deschis, intai formularul
    f2.appendChild(h('button', { type: 'button', class: 'btn btn-petrol rzv-btn', 'data-cta': 'discutie', text: fn.discutie_buton, onclick: function () {
      anunta('diag_cta_programare', { loc: 'jos' });
      if (!deblocat) { deschideFormular('jos', locDisc); return; }
      var z = el.querySelector('#rg-discutie') || el.querySelector('#rzv-raport');
      if (z) { duLa(z); }
    } }));
    f2.appendChild(locDisc);
    pagina.appendChild(s);

    zonaDetalii(pagina, st, m);

    var locRaport = null;
    if (deblocat && root.DG.raport) {
      locRaport = h('div', { class: 'rzv-raport', id: 'rzv-raport' });
      pagina.appendChild(locRaport);
    }
    // formularul deschis ramane deschis (cu ce a scris omul) la redesenare
    if (!deblocat && st.form && st.slot) { (st.slot === 'sus' ? locSus : locJos).appendChild(st.form); }
    if (locRaport) {
      st.raport = root.DG.raport.deseneaza(locRaport, { a: ctx.a, S: S, nume: ctx.nume || (st.lead && st.lead.nume) || '', eveniment: ctx.eveniment, onCerere: function (d) { return cererea(st, d); } });
    }
  }

  /* 2. oportunitatile, pe categorii */
  function zonaOportunitati(pagina, m) {
    var O = T.oportunitati, s = sectiune('oport', O.titlu);
    function item(x) {
      return h('li', null, h('b', { text: x.departament }), h('span', { class: 'rzv-text', text: x.concluzie }),
        h('span', { class: 'rzv-tag', text: x.ramane ? x.incredere + ', ' + x.ramane : x.incredere }));
    }
    function mini(g) {
      if (!g) { return null; }
      var bara = g.tip === 'usi' ? h('span', { class: 'rzv-mini rzv-mini-usi', 'aria-hidden': 'true' }, g.stari.map(function (x) { return h('i', { class: 'rzv-u-' + x }); }))
        : h('span', { class: 'rzv-mini', 'aria-hidden': 'true' }, g.parti.map(function (v) { return h('i', { style: 'width:' + v + '%' }); }));
      return h('p', { class: 'rzv-graf' }, bara, h('span', { text: g.text }));
    }
    if (!m.oportunitati.length) { s.appendChild(p(null, O.nimic)); }
    s.appendChild(h('div', { class: 'rzv-grid' }, m.oportunitati.map(function (g) {
      var restul = g.lista.length > 1 ? h('details', null, h('summary', { text: umple(O.mai, { n: g.lista.length - 1 }) }), h('ul', null, g.lista.slice(1).map(item))) : null;
      if (g.id === 'comercial' && root.matchMedia && root.matchMedia('(max-width:599px)').matches) {
        var x = g.lista[0], fraze = x.concluzie.split(/(?<=[.!?])\s+/);
        return h('div', { class: 'rzv-card rzv-cat-' + g.id }, h('h3', { text: g.titlu }),
          h('ul', null, h('li', null, h('b', { text: x.departament }), h('span', { class: 'rzv-text', text: fraze.slice(0, 2).join(' ') }))),
          h('details', { class: 'rzv-mai' }, h('summary', { text: O.detalii }), fraze.length > 2 ? p('rzv-text', fraze.slice(2).join(' ')) : null,
            p('rzv-tag', x.ramane ? x.incredere + ', ' + x.ramane : x.incredere), mini(g.grafic), restul));
      }
      return h('div', { class: 'rzv-card rzv-cat-' + g.id }, h('h3', { text: g.titlu }), mini(g.grafic), h('ul', null, item(g.lista[0])), restul);
    })));
    if (m.usi.length) {
      s.appendChild(h('div', { class: 'rzv-usi' }, h('h3', { text: O.usi }), h('ul', null, m.usi.map(function (u) {
        var d = svg('svg', { viewBox: '0 0 30 40', 'aria-hidden': 'true', focusable: 'false' });
        svg('rect', { x: 3, y: 2, width: 24, height: 36, class: 'rzv-toc' }, d);
        svg('polygon', { points: '3,2 18,7 18,35 3,38', class: 'rzv-canat' }, d);
        return h('li', { 'data-scena': u.id, 'aria-label': u.text }, d, h('span', { text: u.nume }));
      }))));
    }
    pagina.appendChild(s);
  }

  /* 3. azi fata de posibil */
  function zonaAzi(pagina, m) {
    var z = m.azi, s = sectiune('azi', z.titlu);
    function randuri(l) { return h('dl', { class: 'rzv-notiuni' }, l.map(function (n) { return h('div', null, h('dt', { text: n.nume }), h('dd', { text: n.text })); })); }
    var cuValoare = z.notiuni.filter(function (n) { return n.are; });
    var st1 = h('div'), st2 = h('div', { class: 'rzv-card' }, cuValoare.length ? randuri(cuValoare) : p(null, T.azi.fara_valori),
      h('details', { class: 'rzv-cinci' }, h('summary', { text: T.azi.notiuni }), randuri(z.notiuni)));
    if (z.experiment) {
      st1.appendChild(h('ol', { class: 'rzv-pasi' }, z.experiment.pasi.map(function (t) { return h('li', { text: t }); })));
      st1.appendChild(h('h3', { text: T.azi.indicatori }));
      st1.appendChild(lista(null, z.experiment.indicatori));
      st1.appendChild(p('rzv-mic', z.experiment.proces));
    } else {
      var max = 1;
      z.randuri.forEach(function (r) { r.bare.forEach(function (b) { if (b.n > max) { max = b.n; } }); });
      z.randuri.forEach(function (r) {
        st1.appendChild(h('div', { class: 'rzv-grafic' }, h('h3', { text: r.cine }), r.bare.map(function (b) {
          return h('div', { class: 'rzv-bar rzv-bar-' + b.cls }, h('span', { class: 'rzv-bar-e', text: b.eticheta }), h('span', { class: 'rzv-bar-t', text: b.text }),
            h('span', { class: 'rzv-bar-l', 'aria-hidden': 'true' }, h('i', { style: 'width:' + Math.max(b.n ? 2 : 0, 100 * b.n / max) + '%' })));
        })));
      });
      st1.appendChild(p('rzv-anual', z.anual));
      st1.appendChild(p('rzv-mic', z.neimpartit));
      st1.appendChild(p('rzv-mic', z.nepierdut));
    }
    z.scenarii.forEach(function (x) {
      s.appendChild(h('div', { class: 'rzv-card rzv-scenariu' }, h('h3', { text: x.nume }),
        h('dl', null, x.randuri.map(function (r) { return h('div', null, h('dt', { text: r[0] }), h('dd', { text: r[1] })); })),
        p('rzv-mic', x.formula), p('rzv-mic', x.nota)));
    });
    s.appendChild(h('div', { class: 'rzv-doua' }, st1, st2));
    pagina.appendChild(s);
  }

  /* 4. departamentul: diagrama si rafinarea */
  function zonaDepartament(pagina, st, m, grupe, anunta) {
    var D = T.departament, z = m.departament, ctx = st.ctx, S = ctx.S, s = sectiune('dep', z.titlu);
    var motive = h('div', { class: 'rzv-card rzv-motive' });
    function bloc(titlu, l) { if (l && l.length) { motive.appendChild(h('h3', { text: titlu })); motive.appendChild(lista(null, l)); } }
    bloc(D.de_ce, z.de_ce);
    bloc(D.de_ce_nu, z.de_ce_nu);
    bloc(D.schimba, z.ce_ar_schimba ? [z.ce_ar_schimba] : []);
    s.appendChild(motive);
    if (grupe.length) { s.appendChild(rafinare(st, grupe, anunta)); }
    if (z.candidati.length && root.DG.demo) {
      var ales = pe(z.candidati, function (c) { return c.nivel === st.candidat; }) || z.candidati[0];
      var cutie = h('div', { class: 'rzv-demo' }), nume = h('h3', { class: 'rzv-demo-nume' });
      var butoane = [];
      var arata = function (c) {
        st.candidat = c.nivel;
        nume.textContent = c.nume;
        butoane.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-nivel') === String(c.nivel))); });
        root.DG.demo.deseneaza(cutie, { nivel: c.nivel, sector: S.firma.sector, scena: c.nivel === 6 ? z.scena : null, eveniment: ctx.eveniment });
      };
      if (z.candidati.length > 1) {
        butoane = z.candidati.map(function (c) { return h('button', { type: 'button', 'data-nivel': c.nivel, text: c.nume, onclick: function () { arata(c); } }); });
        s.appendChild(h('div', { class: 'rzv-comutator', role: 'group', 'aria-label': D.alege }, butoane));
      }
      if (z.exemplu) { s.appendChild(p('rzv-atentie rzv-exemplu', z.exemplu)); }
      s.appendChild(nume);
      s.appendChild(cutie);
      arata(ales);
    } else {
      if (z.punctual) {
        s.appendChild(h('div', { class: 'rzv-grid' },
          h('div', { class: 'rzv-card' }, h('h3', { text: D.preia }), lista(null, z.punctual.preia)),
          h('div', { class: 'rzv-card' }, h('h3', { text: D.ramane }), lista(null, z.punctual.ramane))));
      }
      s.appendChild(h('ol', { class: 'rzv-timeline' }, z.etape.map(function (e) {
        return h('li', null, h('p', { class: 'rzv-eticheta', text: e.zile }), h('h3', { text: e.titlu }), lista(null, e.pasi));
      })));
    }
    pagina.appendChild(s);
  }

  function rafinare(st, grupe, anunta) {
    var X = T.rafinare, ctx = st.ctx;
    var panou = h('div', { class: 'rzv-rafinare-panou' });
    var butoane = grupe.map(function (g, i) {
      var id = g.id, nume = g.titlu || g.nume || umple(X.grup, { n: i + 1 });
      return h('button', { type: 'button', class: 'btn ' + (i ? 'btn-line' : 'btn-petrol'), 'data-grup': id, text: nume, 'aria-expanded': 'false', onclick: function () {
        butoane.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
        this.setAttribute('aria-expanded', 'true');
        var buton = this;
        anunta('diag_rafinare_grup', { grup: id });
        panou.textContent = '';
        root.DG.rafinare.deschide(panou, id, {
          a: ctx.a,
          onGata: function () { dupaRafinare(st); }, // rafinarea a scris deja in ctx.a
          onInchide: function () { panou.textContent = ''; buton.setAttribute('aria-expanded', 'false'); buton.focus(); }
        });
      } });
    });
    return h('div', { class: 'rzv-rafinare', id: 'rzv-precizie' }, h('h2', { text: X.titlu }), p('rzv-mic', X.intro), h('div', { class: 'rzv-rand' }, butoane), panou);
  }

  function dupaRafinare(st) {
    var ctx = st.ctx, vechi = model(ctx.S, ctx.a);
    st.modificat = true;
    if (root.DG.flux && root.DG.flux.salveaza) { root.DG.flux.salveaza(ctx.a); }
    ctx.S = SU.construieste(ctx.a);
    st.schimbare = schimbare(vechi, model(ctx.S, ctx.a));
    if (ctx.onSchimbare) { ctx.onSchimbare(ctx.S); }
    randeaza(st.el);
    var x = st.el.querySelector('#rzv-schimbare');
    if (x) { x.focus({ preventScroll: true }); duLa(x); }
  }

  /* metoda, tarifele, limitele si editarea raspunsurilor: expandabile */
  function zonaDetalii(pagina, st, m) {
    var ctx = st.ctx, el = st.el, M = m.metoda, X = T.metoda;
    var unelte = h('div', { class: 'rzv-unelte' });
    unelte.appendChild(h('details', { id: 'rzv-metoda' }, h('summary', { text: M.titlu }), p(null, M.intro), lista(null, M.randuri), p('rzv-mic', M.vreau)));
    if (M.tarife) {
      var V = M.tarife, er = h('p', { class: 'rzv-eroare', role: 'alert' });
      er.hidden = true;
      var camp = function (id, et, v) { return h('div', { class: 'rzv-camp' }, h('label', { for: id, text: et }), h('input', { type: 'number', id: id, min: '1', max: '100000', inputmode: 'numeric', value: String(v) })); };
      var ce = camp('rzv-tarif-eu', X.tarif_eu, V.eu), co = V.solo ? null : camp('rzv-tarif-om', X.tarif_om, V.om);
      var det = h('details', { class: 'rzv-tarife', id: 'rzv-tarife' }, h('summary', { text: X.tarife }), p('rzv-mic', X.tarife_explicatie),
        h('ul', { class: 'rzv-mic rzv-sursa' }, X.tarife_sursa.map(function (t) { return h('li', { text: t }); })),
        h('form', { novalidate: 'novalidate', onsubmit: function (e) {
          e.preventDefault();
          var eu = Number(ce.querySelector('input').value), om = co ? Number(co.querySelector('input').value) : null;
          if (!(eu > 0 && eu <= 100000) || (co && !(om > 0 && om <= 100000))) { er.textContent = X.tarif_eroare; er.hidden = false; return; }
          ctx.a.tarif_eu = eu;
          if (co) { ctx.a.tarif_om = om; }
          st.tarifeDeschise = true;
          refa(st);
          var x = el.querySelector('#rzv-tarif-eu');
          if (x) { x.focus(); }
        } }, ce, co, er, h('button', { type: 'submit', class: 'btn btn-line', text: X.tarife_aplica })));
      if (st.tarifeDeschise) { det.setAttribute('open', ''); }
      unelte.appendChild(det);
    }
    unelte.appendChild(h('details', { id: 'rzv-limite' }, h('summary', { text: M.limite_titlu }), lista(null, M.limite)));
    if (ctx.schimba) {
      var R = T.raspunsuri, pasi = (root.DG.flux && root.DG.flux.PASI) || Object.keys(R.pas);
      unelte.appendChild(h('details', { id: 'rzv-raspunsuri' }, h('summary', { text: R.titlu }),
        h('div', { class: 'rzv-rand' }, pasi.filter(function (k) { return R.pas[k]; }).map(function (k) {
          return h('button', { type: 'button', class: 'btn btn-line', 'data-pas': k, text: R.pas[k], onclick: function () { ctx.schimba(k); } });
        })),
        ctx.reia ? h('button', { type: 'button', class: 'btn btn-line', id: 'rzv-reia', text: R.reia, onclick: function () { ctx.reia(); } }) : null));
    }
    pagina.appendChild(unelte);
  }

  function deseneaza(el, ctx) {
    var st = MEMORIE.get(el);
    // diagnostic nou (alt obiect de raspunsuri): se uita formularul si trimiterea
    if (!st || st.a !== ctx.a) {
      st = { el: el, a: ctx.a };
      MEMORIE.set(el, st);
    }
    st.ctx = ctx;
    // aplicatia poate trimite un Sumar calculat inainte de schimbarea facuta aici
    if (st.modificat) { ctx.S = SU.construieste(ctx.a); }
    st.emailActiv = !!(ctx.emailActiv !== undefined ? ctx.emailActiv : (root.DG.config && root.DG.config.EMAIL_ACTIV));
    randeaza(el);
  }

  var api = { VERSIUNE: 4, deseneaza: deseneaza, model: model, schimbare: schimbare };
  root.DG = root.DG || {};
  root.DG.rezultat = api;
  if (node) { module.exports = api; }
})(typeof window !== 'undefined' ? window : globalThis);
