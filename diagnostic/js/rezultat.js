/* rezultat.js - ecranul de rezultat v5, 6 zone compacte (MISIUNE.md, secțiunea 10). Simulatorul e in simulator_ui.js.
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
  function dimensiune(S, id) { return pe(S.dimensiuni || [], function (d) { return d.id === id; }); }

  // cei trei indicatori de sus: timp, bani, crestere. Cifra vine din Sumar; unde lipseste, se spune ce lipseste
  function indicatori(S, f) {
    var H = T.hero, r = f.recuperabil, out = [];
    var t = dimensiune(S, 'timp'), b = dimensiune(S, 'bani'), c = dimensiune(S, 'crestere');
    var prod = S.simulari.productie;
    var timp = { id: 'timp', eticheta: H.timp };
    // o singură cifră de ore eliberate: S.ore_eliberate, aceeași în bară și în simulator
    var E = S.ore_eliberate;
    if (E && prod && prod.complet) {
      timp.valoare = umple(H.pe_luna, { n: oreR(E.luna) });
      if (S.comparatie && S.comparatie.sursa === 'productie') { timp.nota = umple(H.din_volum, { n: ore(S.comparatie.total) }); }
    } else if (r.motiv === null) {
      timp.valoare = umple(H.pe_luna, { n: oreR(r.mid) });
      var vol = S.comparatie && S.comparatie.sursa === 'productie';
      timp.nota = umple(vol ? H.din_volum : H.din_declarate, { n: ore(vol ? S.comparatie.total : f.ore.total.mid) });
    } else { timp.valoare = H.nestiut; timp.nota = T.motiv[r.motiv]; }
    out.push(timp);

    var bani = { id: 'bani', eticheta: H.bani };
    if (b && b.indicator) { bani.eticheta = b.indicator.eticheta; bani.valoare = b.indicator.valoare; bani.nota = /^Economie/.test(b.indicator.eticheta) ? H.economie_nota : H.nu_promisiune; }
    else if (f.lei) {
      var tf = f.lei.tarife;
      bani.eticheta = H.valoare;
      bani.valoare = umple(H.pe_luna, { n: plaja(f.lei.total, lei) });
      bani.nota = 'La ' + umple(S.firma.solo ? H.tarif_solo : H.tarif, { eu: tf.eu, om: tf.om }) + ', ' + (tf.implicit ? H.ipoteza : H.tarif_al_tau);
      bani.tarif = true;
    } else { bani.valoare = H.nestiut; bani.nota = b ? b.lipseste : null; }
    out.push(bani);

    var cr = { id: 'crestere', eticheta: H.crestere };
    if (c && c.indicator && c.indicator.valoare !== timp.valoare) { cr.eticheta = c.indicator.eticheta; cr.valoare = c.indicator.valoare; }
    else { cr.valoare = H.nestiut; cr.nota = c ? c.lipseste : null; }
    out.push(cr);
    // semnalele stau lângă cifra pe care o ating
    var X = T.semnale, toate = (S.simulari.scenarii || []).concat(prod ? [prod] : []);
    if (prod && prod.sub_optimist) { timp.semnal = umple(X.sub_optimist, { m: nr(Math.round(prod.sub_optimist.minute_optimist)), h: ore(prod.sub_optimist.ore_total) }); }
    if (b && b.indicator && !/^Economie/.test(b.indicator.eticheta) && toate.some(function (x) { return x.neverosimil; })) { bani.semnal = X.neverosimil; }
    return out;
  }

  function hero(S, f) {
    var H = T.hero, R = S.recomandare;
    var avert = S.avertismente.filter(function (k) { return k === 'ore_neplauzibile'; }).map(function (k) { return T.avertismente[k]; });
    return {
      eticheta: H.eticheta, titlu: R.titlu, concluzie: R.concluzie,
      kpi: indicatori(S, f),
      // titlul e deja prima descoperire: la ea rămâne doar motivul, fără să repete fraza
      observat: (S.descoperiri || []).slice(0, 3).map(function (d) {
        return d.titlu === R.titlu ? { id: d.id, text: H.de_ce_titlu, de_ce: d.de_ce } : d;
      }).filter(function (d) { return d.de_ce || d.text !== H.de_ce_titlu; }),
      avertismente: avert, recalculat: S.avertismente.indexOf('recalculat') >= 0 ? H.recalculat : null,
      cta: R.cta.text, nota: H.sub_cta
    };
  }

  // astazi fata de posibil cu AI: aceeasi munca, impartita cum o da Sumarul (f.componente); latimile sunt doar desen
  function azi(S, f) {
    var Z = T.azi, R = S.recomandare, r = f.recuperabil;
    var out = { titlu: Z.titlu, experiment: null, total: null, cine: null, segmente: null, explicatie: null, eliberat: null, anual: null, nota: null };
    if (R.tip === 'masoara') {
      var e = S.plan.experiment;
      out.titlu = Z.titlu_masoara;
      out.experiment = e ? { pasi: e.pasi, indicatori: e.indicatori, proces: umple(Z.proces, { proces: jos(e.proces_de_analizat) }) } : null;
      return out;
    }
    if (!f.ore) { out.nota = Z.fara_valori; return out; }
    // bara se desenează din S.comparatie (aceeași bază cu titlul); fără ea, din orele declarate
    var c5 = S.comparatie || null, K = f.componente, dinVolum = !!c5 && c5.sursa === 'productie';
    if (!c5 && K) { c5 = { total: K.total, ramane: K.neautomatizabil, verificare: K.verificare, intretinere: K.intretinere, eliberat: K.net, nota: null }; }
    var total = dinVolum ? c5.total : f.ore.total.mid;
    out.total = { n: total, text: umple(Z.ore_luna, { n: oreR(total) }) };
    if (dinVolum) { out.eticheta_total = Z.total_volum; }
    var suma_cine = (f.ore.antreprenor || 0) + (f.ore.echipa || 0) + (f.ore.necunoscut || 0);
    if (!S.firma.solo && suma_cine === total) {
      var parti = [];
      if (f.ore.antreprenor) { parti.push(umple(Z.la_tine, { n: ore(f.ore.antreprenor) })); }
      if (f.ore.echipa) { parti.push(umple(Z.la_echipa, { n: ore(f.ore.echipa) })); }
      if (f.ore.necunoscut) { parti.push(umple(Z.neimpartit_azi, { n: ore(f.ore.necunoscut) })); }
      var tot = parti.join(' · ');
      out.cine = tot.charAt(0).toUpperCase() + tot.slice(1) || null;
    }
    if (r.motiv !== null && !dinVolum) { out.nota = T.motiv[r.motiv]; return out; }
    var seg = [], baza = total || 1;
    var pune = function (id, n, cu_cifra) {
      if (n > 0) { seg.push({ id: id, parte: 100 * n / baza, eticheta: Z.segmente[id], valoare: cu_cifra ? oreR(n) : null }); }
    };
    if (c5) {
      pune('neautomatizabil', c5.ramane, true); pune('verificare', c5.verificare, true); pune('intretinere', c5.intretinere, true); pune('net', c5.eliberat, true);
      pune('fara_estimare', total - c5.total, false);
    } else { pune('neautomatizabil', total - r.mid, false); pune('net', r.mid, true); }
    out.segmente = seg;
    out.explicatie = Z.explicatie;
    out.baza_nota = c5 ? c5.nota : null;
    // cine câștigă și cât pe an: doar când cifrele sunt aceleași cu bara
    if (!dinVolum && r.mid > 0) {
      if (!S.firma.solo) {
        var c = [];
        if (r.antreprenor) { c.push(umple(Z.tu, { n: ore(r.antreprenor) })); }
        if (r.echipa) { c.push(umple(Z.echipa, { n: ore(r.echipa) })); }
        if (r.necunoscut) { c.push(umple(Z.neimpartit, { n: ore(r.necunoscut) })); }
        out.eliberat = c.length ? umple(Z.din_eliberat, { lista: c.join(', ') }) : null;
      }
      out.anual = umple(Z.anual, { luna: ore(r.mid), an: ore(r.anual), zile: zile(r.zile) });
    }
    out.nota = Z.nepierdut;
    return out;
  }

  // cele cinci dimensiuni; o cifra care e deja sus nu se mai scrie ca element principal
  function dimensiuni(S, kpi) {
    var sus = kpi.map(function (k) { return k.eticheta + '|' + k.valoare; });
    return (S.dimensiuni || []).map(function (d) {
      var ind = d.indicator && sus.indexOf(d.indicator.eticheta + '|' + d.indicator.valoare) < 0 ? d.indicator : null;
      return { id: d.id, titlu: d.titlu, concluzie: d.concluzie, indicator: ind, implicatie: d.implicatie, oportunitate: d.oportunitate, lipseste: d.lipseste };
    });
  }

  function scena(S) { return (node ? require('./demo_departament.js') : root.DG.demo).scena(S); }

  function departament(S) {
    var D = T.departament, R = S.recomandare;
    var out = { tip: R.tip, titlu: D.titlu, candidati: [], scena: scena(S), demo: R.demo, de_ce: R.de_ce, de_ce_nu: R.de_ce_nu, ce_ar_schimba: R.ce_ar_schimba, punctual: null, intrebare: R.intrebare ? R.intrebare.text : null };
    if (R.tip === 'departament') { out.candidati = [R.departament]; }
    else if (R.tip === 'de_departajat') { out.candidati = R.intre; }
    else if (R.tip === 'masoara') {
      out.titlu = D.titlu_masoara;
      if (R.exemplu) { out.candidati = [R.exemplu]; out.exemplu = D.exemplu; }
    } else {
      out.titlu = D['titlu_' + R.tip];
      var x = R.tip === 'optimizare' ? activitate(S, R.activitate) : null;
      if (x) { out.punctual = { nume: x.nume, preia: x.preia, ramane: x.ramane_om }; }
    }
    return out;
  }

  // ce primeste demonstratia: recomandarea.demo; la a doua varianta, activitatea ei
  function optDemo(S, c) {
    var d = S.recomandare.demo || {}, R = S.recomandare;
    var prim = R.tip === 'de_departajat' && R.intre[0].nivel !== c.nivel;
    var cand = prim ? pe(R.candidati || [], function (x) { return x.etaj === c.nivel; }) : null;
    return { activitate: prim ? (cand && cand.activitate_demo) : d.activitate, categorie: d.categorie, pentru_client: d.pentru_client };
  }

  function final(S) {
    var X = T.final, R = S.recomandare;
    return {
      titlu: X.titlu, intro: X.intro, cta: R.cta.text,
      // planul apare o singura data, aici; la masurare pasii sunt deja in experiment
      etape: S.plan.etape.map(function (e) { return { zile: umple(T.departament.zile, { zile: e.zile }), titlu: e.titlu, pasi: R.tip === 'masoara' ? [] : e.pasi }; }),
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
    var sus = hero(S, f);
    return { afisare: f, hero: sus, azi: azi(S, f), dimensiuni: dimensiuni(S, sus.kpi), departament: departament(S),
      final: final(S), metoda: metoda(S, f), vreau: CT.vreauFraze(S, !!(f.recuperabil && f.recuperabil.mic)) };
  }

  // pentru anunt: ce se numeste «recomandarea»
  function cheie(S) {
    var R = S.recomandare;
    return [R.tip, R.departament ? R.departament.nume : '', (R.intre || []).map(function (x) { return x.nume; }).join('+'), R.activitate || ''].join('|');
  }
  function anunt(vechi, nou) {
    if (cheie(vechi) === cheie(nou)) { return null; }
    var R = nou.recomandare, X = T.schimbare;
    var nume = R.departament ? R.departament.nume : (R.intre ? R.intre.map(function (x) { return x.nume; }).join(' sau ') : R.cta.text);
    return umple(X.anunt, { nume: nume, motiv: R.de_ce[0] || R.concluzie });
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

  /* ---------- zonele ----------
     Fiecare zona are containerul ei. randeaza() le face o data; actualizeaza() le reumple cand omul misca simulatorul,
     fara sa atinga simulatorul, deci focusul ramane unde e. */
  function randeaza(el) {
    var st = MEMORIE.get(el);
    if (st.raport) { st.raport.distruge(); st.raport = null; }
    el.textContent = '';
    var pagina = h('div', { class: 'rzv rzv5' });
    el.appendChild(pagina);
    st.locSus = h('div', { class: 'rzv-loc' });
    st.locJos = h('div', { class: 'rzv-loc' });
    var z = st.zone = {
      sus: h('div', { class: 'rzv-z' }), azi: h('div', { class: 'rzv-z' }), dim: h('div', { class: 'rzv-z' }), sim: h('div', { class: 'rzv-z' }),
      dep: h('div', { class: 'rzv-z' }), plan: h('div', { class: 'rzv-z' }), detalii: h('div', { class: 'rzv-z' }), raport: h('div', { class: 'rzv-z' })
    };
    Object.keys(z).forEach(function (k) { pagina.appendChild(z[k]); });
    st.demoCheie = null;
    st.sim = null;
    umpleZone(st);
    if (root.DG.simulator_ui) {
      st.sim = root.DG.simulator_ui.deseneaza(z.sim, {
        a: st.ctx.a, S: st.ctx.S, eveniment: st.ctx.eveniment,
        onSchimbare: function () { actualizeaza(st); return st.ctx.S; }
      });
    }
    raport(st);
  }

  function umpleZone(st) {
    var ctx = st.ctx, m = model(ctx.S, ctx.a), deblocat = !!ctx.deblocat || !!st.trimis;
    var grupe = [];
    try { if (root.DG.rafinare) { grupe = root.DG.rafinare.grupuri(ctx.S, ctx.a) || []; } } catch (e) { grupe = []; }
    // grupurile de scenarii au campurile in simulator; nu se intreaba de doua ori
    if (root.DG.simulator_ui) {
      var insim = root.DG.simulator_ui.tipuri(ctx.S, ctx.a);
      grupe = grupe.filter(function (g) { return !/^sim_/.test(g.id) || insim.indexOf(g.id.slice(4)) < 0; });
    }
    zonaSus(st, m, deblocat);
    zonaAzi(st, m);
    zonaDimensiuni(st, m, grupe);
    zonaDepartament(st, m);
    zonaPlan(st, m, deblocat);
    zonaDetalii(st, m);
  }

  function actualizeaza(st) {
    var vechi = st.ctx.S;
    st.modificat = true;
    st.ctx.S = SU.construieste(st.ctx.a);
    if (st.ctx.onSchimbare) { st.ctx.onSchimbare(st.ctx.S); }
    var text = anunt(vechi, st.ctx.S);
    if (text) { st.anunt = text; st.schimbare = schimbare(model(vechi, st.ctx.a), model(st.ctx.S, st.ctx.a)); }
    umpleZone(st);
    if (st.sim) { st.sim.actualizeaza(st.ctx.S, text); }
    // planul complet se reface dupa ce omul s-a oprit din scris
    root.clearTimeout(st.tRaport);
    st.tRaport = root.setTimeout(function () { raport(st); }, 700);
  }

  function raport(st) {
    var ctx = st.ctx, loc = st.zone.raport;
    var deblocat = !!ctx.deblocat || !!st.trimis;
    if (st.raport) { st.raport.distruge(); st.raport = null; }
    loc.textContent = '';
    if (!deblocat || !root.DG.raport) { return; }
    var d = h('div', { class: 'rzv-raport', id: 'rzv-raport' });
    loc.appendChild(d);
    st.raport = root.DG.raport.deseneaza(d, { a: ctx.a, S: ctx.S, nume: ctx.nume || (st.lead && st.lead.nume) || '', eveniment: ctx.eveniment, onCerere: function (x) { return cererea(st, x); } });
  }

  // un singur formular in pagina; se muta sub butonul apasat, fara fereastra peste continut
  function deschideFormular(st, loc, slot) {
    ev(st.ctx, 'diag_cta_raport', { loc: loc });
    if (!st.form) { st.form = formular(st); }
    if (st.form.parentNode !== slot) { slot.appendChild(st.form); }
    if (!st.vazut) { st.vazut = true; st.afisatLa = Date.now(); ev(st.ctx, 'diag_formular_vazut'); }
    st.slot = loc;
    duLa(st.form);
    var f = st.form.querySelector('#rzv-f-nume');
    if (f) { f.focus({ preventScroll: true }); }
  }
  function cta(st, loc, slot, text) {
    return h('button', { type: 'button', class: 'btn btn-coral rzv-btn', 'data-cta': loc, text: text, onclick: function () { deschideFormular(st, loc, slot); } });
  }
  function sariLa(st, id) {
    var d = st.el.querySelector(id);
    if (!d) { return; }
    if (d.tagName === 'DETAILS') { d.setAttribute('open', ''); }
    duLa(d, 'start');
    var x = d.querySelector('summary, h2');
    if (x) { x.setAttribute('tabindex', x.tagName === 'H2' ? '-1' : '0'); x.focus({ preventScroll: true }); }
  }

  /* 1. revelatia, cei trei indicatori, butonul */
  function zonaSus(st, m, deblocat) {
    var H = m.hero, z = st.zone.sus;
    var vechi_obs = {};
    z.querySelectorAll('details[data-obs]').forEach(function (d) { vechi_obs[d.getAttribute('data-obs')] = d.open; });
    z.textContent = '';
    if (st.schimbare) {
      var sch = st.schimbare;
      z.appendChild(h('div', { class: 'rzv-schimbare', id: 'rzv-schimbare', tabindex: '-1', role: 'status' },
        h('h2', { text: sch.titlu }), p(null, st.anunt || sch.text),
        sch.randuri.length ? h('details', null, h('summary', { text: T.schimbare.detalii }), h('dl', null, sch.randuri.map(function (r) { return h('div', null, h('dt', { text: r.eticheta }), h('dd', { text: r.text })); }))) : null));
    }
    var cap = h('div', { class: 'rzv-h-cap' }, p('rzv-eticheta', H.eticheta), h('h1', { 'data-titlu': '', text: H.titlu }),
      p('rzv-concluzie', H.concluzie), p('rzv-mic', H.recalculat));
    H.avertismente.forEach(function (t) { cap.appendChild(p('rzv-atentie', t)); });
    var mijloc = h('dl', { class: 'rzv-h-kpi rzv-kpi' }, H.kpi.map(function (k) {
      var nota = k.nota ? h('dd', { class: 'rzv-mic' }, k.nota) : null;
      if (nota && k.tarif) { nota.appendChild(h('button', { type: 'button', class: 'rzv-link', 'data-tarif': '', text: T.hero.schimba, onclick: function () { sariLa(st, '#rzv-tarife'); } })); }
      return h('div', { class: 'rzv-k rzv-k-' + k.id }, h('dt', { text: k.eticheta }), h('dd', { class: 'rzv-val' + (k.valoare === T.hero.nestiut ? ' rzv-gol' : ''), text: k.valoare }), nota, k.semnal ? h('dd', { class: 'rzv-semnal', text: k.semnal }) : null);
    }));
    var act = h('div', { class: 'rzv-h-act' });
    if (!deblocat) { act.appendChild(cta(st, 'sus', st.locSus, H.cta)); act.appendChild(p('rzv-mic', H.nota)); act.appendChild(st.locSus); }
    else { act.appendChild(deschis(st)); }
    var obs = null;
    if (H.observat.length) {
      obs = h('div', { class: 'rzv-obs' }, h('h2', { text: T.hero.observat }), h('ul', null, H.observat.map(function (o) {
        if (!o.de_ce) { return h('li', null, h('span', { text: o.text })); }
        var d = h('details', { 'data-obs': o.id }, h('summary', { text: o.text }), p(null, o.de_ce));
        if (vechi_obs[o.id]) { d.open = true; }
        return h('li', null, d);
      })));
    }
    z.appendChild(h('header', { class: 'rzv-hero' }, cap, mijloc, act, obs));
    // formularul deschis ramane deschis, cu ce a scris omul
    if (!deblocat && st.form && st.slot === 'sus') { st.locSus.appendChild(st.form); }
  }

  /* 2. astazi fata de posibil cu AI */
  function zonaAzi(st, m) {
    var x = m.azi, z = st.zone.azi, s = sectiune('azi', x.titlu);
    z.textContent = '';
    if (x.experiment) {
      s.appendChild(h('ol', { class: 'rzv-pasi' }, x.experiment.pasi.map(function (t) { return h('li', { text: t }); })));
      s.appendChild(h('details', null, h('summary', { text: T.azi.indicatori }), lista(null, x.experiment.indicatori), p('rzv-mic', x.experiment.proces)));
    } else if (x.total) {
      s.appendChild(h('div', { class: 'rzv-bar rzv-bar-azi' }, h('span', { class: 'rzv-bar-e', text: x.eticheta_total || T.azi.total }), h('span', { class: 'rzv-bar-t rzv-cifra', text: x.total.text }),
        h('span', { class: 'rzv-bar-l', 'aria-hidden': 'true' }, h('i', { class: 'rzv-seg-azi', style: 'width:100%' }))));
      s.appendChild(p('rzv-mic', x.cine));
      if (x.segmente) {
        s.appendChild(h('div', { class: 'rzv-bar rzv-bar-posibil' }, h('span', { class: 'rzv-bar-e', text: T.azi.posibil }),
          h('span', { class: 'rzv-bar-l', 'aria-hidden': 'true' }, x.segmente.map(function (g) { return h('i', { class: 'rzv-seg-' + g.id, style: 'width:' + g.parte + '%' }); }))));
        s.appendChild(h('ul', { class: 'rzv-legenda5' }, x.segmente.map(function (g) {
          return h('li', null, h('i', { class: 'rzv-seg-' + g.id, 'aria-hidden': 'true' }), h('span', { text: g.eticheta }), g.valoare ? h('b', { text: g.valoare }) : null);
        })));
        s.appendChild(p('rzv-atentie rzv-baza', x.baza_nota));
        s.appendChild(p('rzv-text', x.explicatie));
        if (x.anual) { s.appendChild(h('details', null, h('summary', { text: T.azi.an }), p(null, x.eliberat), p(null, x.anual), p('rzv-mic', x.nota))); }
      } else { s.appendChild(p('rzv-mic', x.nota)); }
    } else { s.appendChild(p(null, x.nota)); }
    z.appendChild(s);
  }

  /* 3. cele cinci dimensiuni, plus intrebarile care pot schimba rezultatul */
  function zonaDimensiuni(st, m, grupe) {
    var X = T.dimensiuni, z = st.zone.dim, s = sectiune('dim', X.titlu);
    var deschise = {};
    z.querySelectorAll('details[data-dim]').forEach(function (d) { deschise[d.getAttribute('data-dim')] = d.open; });
    var prima = !z.firstChild;
    z.textContent = '';
    m.dimensiuni.forEach(function (d, i) {
      var cap = [h('span', { class: 'rzv-dim-t', text: d.titlu }),
        d.indicator ? h('span', { class: 'rzv-dim-ind' }, h('b', { text: d.indicator.valoare }), h('span', { text: d.indicator.eticheta })) : null,
        h('span', { class: 'rzv-dim-c' + (d.concluzie ? '' : ' rzv-gol'), text: d.concluzie || d.lipseste })];
      var buton = d.lipseste ? catre(st, d.id, grupe) : null;
      var corp = [p(null, d.implicatie), d.oportunitate ? h('p', null, h('b', { text: X.oportunitate + ' ' }), d.oportunitate) : null,
        d.concluzie && d.lipseste ? p('rzv-mic', d.lipseste) : null, buton].filter(function (c) { return c && c.textContent; });
      if (!d.concluzie && !d.implicatie && !d.oportunitate) { s.appendChild(h('div', { class: 'rzv-dim rzv-dim-fix', 'data-dim-fix': d.id }, cap, buton)); return; }
      var det = h('details', { class: 'rzv-dim', 'data-dim': d.id }, h('summary', null, cap), corp);
      if (prima ? i === 0 : deschise[d.id]) { det.open = true; }
      s.appendChild(det);
    });
    if (grupe.length) { s.appendChild(rafinare(st, grupe, function (n, d) { ev(st.ctx, n, d); })); }
    z.appendChild(s);
  }

  // butonul unei dimensiuni fara date: grupul de intrebari, simulatorul sau pasul din diagnostic
  var CATRE = { timp: ['ore'], bani: ['cheltuieli', 'marja', 'simulator'], crestere: ['simulator', 'cerere', 'sim_capacitate'], independenta: ['opriri'], control: ['greseli', 'pregatire'] };
  function catre(st, dim, grupe) {
    var ctx = st.ctx, UI = root.DG.simulator_ui, pasi = { ore: 'ore', opriri: 'opriri', greseli: 'greseli' };
    var are = function (id) { return grupe.some(function (g) { return g.id === id; }); };
    var sim = !!(UI && UI.tipPrincipal(ctx.S, ctx.a));
    if (dim === 'timp' && ctx.S.ore && !(ctx.S.nemasurate || []).length) { return null; }
    var id = pe(CATRE[dim] || [], function (x) { return x === 'simulator' ? sim : are(x); }) || pe(CATRE[dim] || [], function (x) { return pasi[x] && ctx.schimba; });
    if (!id) { return null; }
    return h('button', { type: 'button', class: 'btn btn-line rzv-catre', 'data-catre': id, text: T.dimensiuni.intreaba[id], onclick: function () {
      if (id === 'simulator') {
        var s = st.el.querySelector('#rzv-sim5');
        if (!s) { return; }
        duLa(s);
        var i = s.querySelector('input[type=text]');
        if (i) { i.focus({ preventScroll: true }); }
      } else if (are(id)) {
        var b = st.el.querySelector('[data-grup="' + id + '"]');
        if (!b) { return; }
        var d = b.closest('details');
        if (d) { d.open = true; }
        b.click();
        duLa(st.el.querySelector('.rzv-rafinare-panou'));
      } else { ctx.schimba(pasi[id]); }
    } });
  }

  // «Departament: motiv» -> «Motiv»; numele e deja pe butonul cardului
  function motivScurt(t) { var m = String(t || '').replace(/^[^:]{3,60}:\s*/, ''); return m.charAt(0).toUpperCase() + m.slice(1); }

  /* 5. departamentul recomandat si demonstratia; demonstratia se reface doar cand se schimba ce primeste */
  function zonaDepartament(st, m) {
    var D = T.departament, x = m.departament, ctx = st.ctx, S = ctx.S, z = st.zone.dep;
    var k = JSON.stringify([x.tip, x.titlu, x.candidati, x.scena, x.demo, x.punctual, S.firma.sector]);
    if (st.demoCheie !== k) {
      st.demoCheie = k;
      z.textContent = '';
      var s = sectiune('dep', x.titlu);
      st.motive = h('div', { class: 'rzv-motive' });
      s.appendChild(st.motive);
      if (x.candidati.length && root.DG.demo) {
        // la egalitate nu pornește niciunul ales
        var egal = x.tip === 'de_departajat';
        var ales = pe(x.candidati, function (c) { return c.nivel === st.candidat; }) || (egal ? null : x.candidati[0]);
        var cutie = h('div', { class: 'rzv-demo' }), nume = h('h3', { class: 'rzv-demo-nume' }), butoane = [];
        var arata = function (c) {
          st.candidat = c.nivel;
          nume.textContent = c.nume;
          nume.hidden = cutie.hidden = false;
          var indemn = s.querySelector('.rzv-egal-indemn');
          if (indemn) { indemn.hidden = true; }
          butoane.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-nivel') === String(c.nivel))); });
          var o = optDemo(st.ctx.S, c);
          o.nivel = c.nivel; o.sector = S.firma.sector; o.scena = c.nivel === 6 ? x.scena : null; o.eveniment = ctx.eveniment;
          root.DG.demo.deseneaza(cutie, o);
        };
        if (egal) {
          butoane = [];
          s.appendChild(h('div', { class: 'rzv-comutator rzv-egal', role: 'group', 'aria-label': D.alege }, x.candidati.map(function (c, i) {
            var b = h('button', { type: 'button', class: 'btn btn-line', 'data-nivel': c.nivel, 'aria-pressed': 'false', text: c.nume, onclick: function () { arata(c); } });
            butoane.push(b);
            return h('div', { class: 'rzv-card' }, p(null, motivScurt(x.de_ce[i])), b);
          })));
          s.appendChild(p('rzv-mic rzv-egal-indemn', D.egal_demo));
          nume.hidden = cutie.hidden = true;
        } else if (x.candidati.length > 1) {
          butoane = x.candidati.map(function (c) { return h('button', { type: 'button', 'data-nivel': c.nivel, text: c.nume, onclick: function () { arata(c); } }); });
          s.appendChild(h('div', { class: 'rzv-comutator', role: 'group', 'aria-label': D.alege }, butoane));
        }
        if (x.exemplu) { s.appendChild(p('rzv-atentie rzv-exemplu', x.exemplu)); }
        s.appendChild(nume);
        s.appendChild(cutie);
        if (ales) { arata(ales); }
      } else if (x.punctual) {
        s.appendChild(h('div', { class: 'rzv-grid' },
          h('div', { class: 'rzv-card' }, h('h3', { text: D.preia }), lista(null, x.punctual.preia)),
          h('div', { class: 'rzv-card' }, h('h3', { text: D.ramane }), lista(null, x.punctual.ramane))));
      }
      z.appendChild(s);
    }
    var deschis_ = st.motive.querySelector('details');
    var era = deschis_ && deschis_.open;
    st.motive.textContent = '';
    var egalitate = x.tip === 'de_departajat'; // motivele stau pe carduri
    if (x.de_ce.length && !egalitate) { st.motive.appendChild(h('p', null, h('b', { text: D.de_ce + ': ' }), x.de_ce[0])); }
    var rest = h('details', null, h('summary', { text: D.restul }));
    function bloc(titlu, l) { if (l && l.length) { rest.appendChild(h('h3', { text: titlu })); rest.appendChild(lista(null, l)); } }
    bloc(D.de_ce, egalitate ? [] : x.de_ce.slice(1));
    bloc(D.de_ce_nu, x.de_ce_nu);
    bloc(D.schimba, x.ce_ar_schimba ? [x.ce_ar_schimba] : []);
    if (era) { rest.open = true; }
    if (rest.childNodes.length > 1) { st.motive.appendChild(rest); }
  }

  /* 6. planul, apoi raportul si discutia */
  function zonaPlan(st, m, deblocat) {
    var fn = m.final, z = st.zone.plan, s = sectiune('final', fn.titlu), f1 = h('div'), f2 = h('div', { class: 'rzv-discutie' });
    z.textContent = '';
    s.appendChild(h('div', { class: 'rzv-doua' }, f1, f2));
    f1.appendChild(p(null, fn.intro));
    f1.appendChild(h('ol', { class: 'rzv-etape' }, fn.etape.map(function (e) {
      return h('li', null, h('b', { text: e.zile }), h('span', { text: e.titlu }), e.pasi.length ? h('details', null, h('summary', { text: T.final.pasi }), lista(null, e.pasi)) : null);
    })));
    if (!deblocat) { f1.appendChild(cta(st, 'jos', st.locJos, fn.cta)); f1.appendChild(st.locJos); }
    f2.appendChild(h('h3', { text: fn.discutie_titlu }));
    fn.discutie.forEach(function (x) { f2.appendChild(p(null, x)); });
    var locDisc = h('div', { class: 'rzv-loc' });
    // cererea se face din plan (doua intervale); fara plan deschis, intai formularul
    f2.appendChild(h('button', { type: 'button', class: 'btn btn-petrol rzv-btn', 'data-cta': 'discutie', text: fn.discutie_buton, onclick: function () {
      ev(st.ctx, 'diag_cta_programare', { loc: 'jos' });
      if (!deblocat) { deschideFormular(st, 'jos', locDisc); return; }
      var d = st.el.querySelector('#rg-discutie') || st.el.querySelector('#rzv-raport');
      if (d) { duLa(d); }
    } }));
    f2.appendChild(locDisc);
    z.appendChild(s);
    if (!deblocat && st.form && st.slot === 'jos') { st.locJos.appendChild(st.form); }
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
    return h('div', { class: 'rzv-rafinare', id: 'rzv-precizie' }, h('h3', { text: X.titlu }), p('rzv-mic', X.intro), h('div', { class: 'rzv-rand' }, butoane.slice(0, 3)),
      butoane.length > 3 ? h('details', { class: 'rzv-mai-intrebari' }, h('summary', { text: X.mai_multe }), h('div', { class: 'rzv-rand' }, butoane.slice(3))) : null, panou);
  }

  function dupaRafinare(st) {
    var ctx = st.ctx, vechi = model(ctx.S, ctx.a);
    st.modificat = true;
    if (root.DG.flux && root.DG.flux.salveaza) { root.DG.flux.salveaza(ctx.a); }
    ctx.S = SU.construieste(ctx.a);
    st.schimbare = schimbare(vechi, model(ctx.S, ctx.a));
    st.anunt = null;
    if (ctx.onSchimbare) { ctx.onSchimbare(ctx.S); }
    randeaza(st.el);
    var x = st.el.querySelector('#rzv-schimbare');
    if (x) { x.focus({ preventScroll: true }); duLa(x); }
  }

  /* metoda, tarifele, limitele si editarea raspunsurilor: expandabile */
  function zonaDetalii(st, m) {
    var ctx = st.ctx, el = st.el, M = m.metoda, X = T.metoda, z = st.zone.detalii, deschise = {};
    z.querySelectorAll('details[id]').forEach(function (d) { deschise[d.id] = d.open; });
    z.textContent = '';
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
    unelte.querySelectorAll('details[id]').forEach(function (d) { if (deschise[d.id]) { d.open = true; } });
    z.appendChild(unelte);
  }

  function deseneaza(el, ctx) {
    var st = MEMORIE.get(el);
    // diagnostic nou (alt obiect de raspunsuri): se uita formularul si trimiterea
    if (!st || st.a !== ctx.a) {
      st = { el: el, a: ctx.a };
      MEMORIE.set(el, st);
    }
    st.ctx = ctx;
    st.schimbare = st.a === ctx.a ? st.schimbare : null;
    // aplicatia poate trimite un Sumar calculat inainte de schimbarea facuta aici
    if (st.modificat) { ctx.S = SU.construieste(ctx.a); }
    st.emailActiv = !!(ctx.emailActiv !== undefined ? ctx.emailActiv : (root.DG.config && root.DG.config.EMAIL_ACTIV));
    randeaza(el);
  }

  var api = { VERSIUNE: 5, deseneaza: deseneaza, model: model, schimbare: schimbare, anunt: anunt, optDemo: optDemo };
  root.DG = root.DG || {};
  root.DG.rezultat = api;
  if (node) { module.exports = api; }
})(typeof window !== 'undefined' ? window : globalThis);
