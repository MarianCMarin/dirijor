/* rezultat.js - ecranul de rezultat v6: o coloană, o idee pe capitol (MISIUNE.md 1, 5, 6). Simulatorul e in simulator_ui.js.
   DG.rezultat.deseneaza(el, {a, S, deblocat, nume, eveniment, onLead(lead), onDiscutie(), schimba(pas), reia()}).
   Leadul il trimite ecranul (DG.trimitere.trimite); onLead(lead) se cheama dupa reusita, onDiscutie() dupa
   ce cererea de discutie (intervalele din raport) a plecat. Raportul se deseneaza aici, cu DG.raport.
   Povestea (texte si cifre) vine din DG.interpretare, care le ia din Sumar; aici nu se calculează nimic financiar.
   model() e pur (fără DOM), testabil în node. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var T = node ? require('./texte_rezultat.js') : root.DG.texte_rezultat;
  var SU = node ? require('./sumar.js') : root.DG.sumar;
  var MEMORIE = typeof WeakMap === 'function' ? new WeakMap() : null;
  var ORE_LUNA = 160;

  // textele proprii ecranului; restul vin din interpretare si din texte_rezultat
  var X = {
    eticheta: 'Diagnosticul tău',
    ore_luna: 'ore pe lună', ora_luna: 'oră pe lună', norma: 'cu normă întreagă',
    zile_munca: 'zile de lucru', zi_munca: 'zi de lucru', lei_timp: '· cât costă acest timp, pe lună',
    oameni_alt: 'Cât înseamnă în oameni cu normă întreagă: {n}',
    recupera: 'Uite cât ai putea recupera', azi: 'Astăzi', ramane: 'Rămâne la voi', ramane_solo: 'Rămâne la tine', recastigi: 'Recâștigi',
    zile_luna: 'zile de lucru pe lună', pe_luna: 'pe lună', pe_an: 'pe an',
    capacitate: 'Este capacitate de lucru câștigată, nu bani economisiți.',
    fara_castig: 'Din ce ai declarat, câștigul de timp ar fi sub o oră pe lună.',
    pune_orele: 'Spune-ne orele și vezi cât ai putea recupera',
    tu: 'Tu:', ai: 'AI:',
    inainte: 'Azi', maine: 'Cu AI',
    completeaza: 'Completează cifrele simulării', pune_cifre: 'Pune 3 cifre și vezi cât ai putea încasa', schimba_cifre: 'Schimbă cifrele simulării',
    manager: 'Managerul AI', agenti: 'Agenții, pe rând', primesti: 'Ce primești', ramane_tine: 'Ce rămâne la tine', preia: 'Ce poate prelua AI',
    demo: 'Vezi demonstrația', demo_ascunde: 'Ascunde demonstrația',
    calcul: 'Cum am calculat', activitati: 'Ce am luat în calcul',
    cost: 'Costul pe lună', cost_explicatie: 'Ora se socotește ca suma pe lună împărțită la 160 de ore.',
    cost_eu: 'Costul tău (lei pe lună)', cost_om: 'Costul unui om din echipă (lei pe lună)',
    precizie: 'Întrebări pentru o estimare mai precisă'
  };

  /* ---------- formatare (doar scriere) ---------- */
  function umple(t, v) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return v[k] === undefined ? m : v[k]; }); }
  function nr(n) { return Number(n).toLocaleString('ro-RO'); }
  function cuDe(n) { var r = n % 100; return n % 1 === 0 && n >= 20 && (r === 0 || r >= 20); }
  function ore(n) { return n === 1 ? 'o oră' : nr(n) + (cuDe(n) ? ' de ore' : ' ore'); }
  function unit(n, unu, multe) { return n === 1 ? unu : (cuDe(n) ? 'de ' : '') + multe; }
  function pe(a, fn) { return a.filter(fn)[0] || null; }
  function activitate(S, id) { return pe(S.activitati, function (x) { return x.id === id; }); }
  function interpretare() { return node ? require('./interpretare_model.js') : root.DG.interpretare; }

  /* ---------- modelul ---------- */
  // suma vine gata formatata din interpretare: numarul mare, «lei» langa eticheta
  function suma(id, text, coada) {
    var i = text.indexOf(' ');
    return { id: id, valoare: text.slice(0, i), unitate: text.slice(i + 1) + ' ' + coada };
  }

  function scena(S) { return (node ? require('./demo_departament.js') : root.DG.demo).scena(S); }

  // ce primeste demonstratia; textele departamentului vin din interpretare
  function departament(S) {
    var R = S.recomandare;
    var out = { tip: R.tip, candidati: [], scena: scena(S), demo: R.demo, punctual: null };
    // un singur departament pe ecran, acelasi cu cel din interpretare
    var unu = R.departament || (R.intre || [])[0] || (R.tip === 'masoara' ? R.exemplu : null);
    if (unu) { out.candidati = [unu]; }
    else if (R.tip === 'optimizare') {
      var x = activitate(S, R.activitate);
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

  // cifrele mari de pe primul ecran: ore, angajati sau zile, lei
  function cifre(c) {
    var out = [];
    if (c.principal) { return [{ id: 'principal', valoare: c.principal.text, unitate: c.principal.eticheta }]; }
    if (c.ore === null) { return out; }
    out.push({ id: 'ore', valoare: nr(c.ore), unitate: unit(c.ore, X.ora_luna, X.ore_luna) });
    if (c.angajati !== null) { out.push({ id: 'angajati', valoare: c.angajati_text, unitate: X.norma }); }
    else { out.push({ id: 'zile', valoare: nr(c.zile), unitate: unit(c.zile, X.zi_munca, X.zile_munca) }); }
    if (c.lei_text) { out.push(suma('lei', c.lei_text, X.lei_timp)); }
    return out;
  }

  function metoda(S, f, p) {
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
    return { calcul: p.calcul, randuri: randuri, vreau: v ? v.ales : null, limite_titlu: M.limite, limite: limite,
      tarife: f.lei ? { eu: f.lei.tarife.eu, om: f.lei.tarife.om, solo: S.firma.solo } : null };
  }

  function model(S, a) {
    var f = SU.afiseaza(S), p = interpretare().construieste(S, a, f);
    var CT = node ? require('./continut.js') : root.DG.continut;
    return {
      afisare: f, poveste: p, cifre: cifre(p.consum),
      avertismente: S.avertismente.filter(function (k) { return k === 'ore_neplauzibile'; }).map(function (k) { return T.avertismente[k]; }),
      recalculat: S.avertismente.indexOf('recalculat') >= 0 ? T.hero.recalculat : null,
      departament: departament(S), metoda: metoda(S, f, p), vreau: CT.vreauFraze(S, !!(f.recuperabil && f.recuperabil.mic))
    };
  }

  // pentru anunt: ce se numeste «recomandarea»
  function cheie(S) {
    var R = S.recomandare;
    return [R.tip, R.departament ? R.departament.nume : '', (R.intre || []).map(function (x) { return x.nume; }).join('+'), R.activitate || ''].join('|');
  }
  function anunt(vechi, nou) {
    if (cheie(vechi) === cheie(nou)) { return null; }
    var R = nou.recomandare;
    var nume = R.departament ? R.departament.nume : (R.intre ? R.intre[0].nume : R.cta.text);
    return umple(T.schimbare.anunt, { nume: nume, motiv: R.de_ce[0] || R.concluzie });
  }

  // ce s-a schimbat după o rafinare: se compară doar ce era pe ecran înainte și după
  function schimbare(vechi, nou) {
    var Z = T.schimbare, v = vechi.poveste, n = nou.poveste, randuri = [];
    if (v.consum.titlu !== n.consum.titlu) { randuri.push({ eticheta: Z.inainte, text: v.consum.titlu }, { eticheta: Z.acum, text: n.consum.titlu }); }
    function pune(eticheta, x, y) { if (x !== y && x !== null && y !== null) { randuri.push({ eticheta: eticheta, text: nr(x) + ' → ' + nr(y) }); } }
    pune(X.ore_luna, v.consum.ore, n.consum.ore);
    pune(X.recastigi + ', ' + X.ore_luna, v.recuperat && v.recuperat.ore, n.recuperat && n.recuperat.ore);
    pune(X.lei_timp, v.consum.lei, n.consum.lei);
    if (v.consum.principal && n.consum.principal) { pune(n.consum.principal.eticheta, v.consum.principal.lei, n.consum.principal.lei); }
    return { titlu: Z.titlu, text: randuri.length ? null : Z.aceeasi, randuri: randuri };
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
     Fiecare capitol are containerul lui. randeaza() le face o data; umpleZone() le reumple cand omul misca simulatorul,
     fara sa atinga simulatorul, deci focusul ramane unde e. */
  function randeaza(el) {
    var st = MEMORIE.get(el);
    if (st.raport) { st.raport.distruge(); st.raport = null; }
    el.textContent = '';
    var pagina = h('div', { class: 'rzv rzv5 rzv6' });
    el.appendChild(pagina);
    st.locSus = h('div', { class: 'rzv-loc' });
    st.locJos = h('div', { class: 'rzv-loc' });
    var z = st.zone = {};
    ['sus', 'azi', 'timp', 'crestere', 'dep', 'final', 'detalii', 'raport'].forEach(function (k) { z[k] = h('div', { class: 'rzv-z' }); pagina.appendChild(z[k]); });
    st.demoCheie = null;
    st.sim = null;
    // capitolul «crestere»: continutul se reumple, simulatorul (inchis) ramane pe loc
    var UI = root.DG.simulator_ui;
    var sec = sectiune('crestere', '');
    st.cr = { sec: sec, text: h('div'), buton: null, cutie: h('div', { class: 'rzv-simcutie', id: 'rzv-simcutie' }) };
    st.cr.cutie.hidden = !st.simDeschis;
    sec.appendChild(st.cr.text);
    if (UI && UI.tipPrincipal(st.ctx.S, st.ctx.a)) {
      st.cr.buton = h('button', { type: 'button', class: 'btn btn-line rzv-simbuton', id: 'rzv-simbuton', 'aria-controls': 'rzv-simcutie', 'aria-expanded': String(!!st.simDeschis), onclick: function () {
        deschideSim(st, st.cr.cutie.hidden);
      } });
      sec.appendChild(st.cr.buton);
    }
    sec.appendChild(st.cr.cutie);
    z.crestere.appendChild(sec);
    umpleZone(st);
    if (st.cr.buton) {
      st.sim = UI.deseneaza(st.cr.cutie, {
        a: st.ctx.a, S: st.ctx.S, eveniment: st.ctx.eveniment,
        onSchimbare: function () { actualizeaza(st); return st.ctx.S; }
      });
    }
    raport(st);
    aparitii(pagina);
  }

  function deschideSim(st, da) {
    st.simDeschis = da;
    st.cr.cutie.hidden = !da;
    st.cr.buton.setAttribute('aria-expanded', String(da));
    if (da) {
      var i = st.cr.cutie.querySelector('input[type=text]');
      if (i) { i.focus({ preventScroll: true }); }
      duLa(st.cr.cutie);
    }
  }

  // aparitie blanda la scroll; fara JS de animatie sau cu miscare redusa totul e vizibil
  function aparitii(pagina) {
    if (redus() || !root.IntersectionObserver) { return; }
    var o = new root.IntersectionObserver(function (l) {
      l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('rzv-asteapta'); o.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    pagina.querySelectorAll('.rzv-s').forEach(function (s) {
      if (s.getBoundingClientRect().top < root.innerHeight) { return; }
      s.classList.add('rzv-asteapta');
      s.addEventListener('focusin', function () { s.classList.remove('rzv-asteapta'); });
      o.observe(s);
    });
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
    zonaAzi(st, m, deblocat);
    zonaTimp(st, m);
    zonaCrestere(st, m);
    zonaDepartament(st, m);
    zonaFinal(st, m, deblocat);
    zonaDetalii(st, m, grupe);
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

  // h2 + continut, intr-un singur capitol
  function capitol(z, id, titlu) {
    var s = sectiune(id, titlu);
    z.textContent = '';
    z.appendChild(s);
    return s;
  }

  // v oameni cu norma intreaga, ca siluete; ultima e umpluta cat fractia
  function oameni(v) {
    var MAX = 10, n = Math.min(MAX, Math.ceil(v - 1e-9));
    var cutie = h('div', { class: 'rzv-oameni', role: 'img', 'aria-label': umple(X.oameni_alt, { n: nr(Math.round(v * 100) / 100) }) });
    for (var i = 0; i < n; i++) {
      var parte = Math.max(0, Math.min(1, v - i)), id = 'rzv-om-' + i;
      var s = svg('svg', { viewBox: '0 0 24 40', width: '48', height: '80', 'aria-hidden': 'true', 'data-parte': String(Math.round(parte * 100) / 100) }, cutie);
      var cp = svg('clipPath', { id: id }, svg('defs', {}, s));
      svg('rect', { x: '0', y: '0', width: String(24 * parte), height: '40' }, cp);
      var forma = 'M12 1.500a6.500 6.500 0 1 1 0 13a6.500 6.500 0 0 1 0-13zM12 17c6 0 10 4 10 10v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V27c0-6 4-10 10-10z';
      svg('path', { d: forma, class: 'rzv-om-gol' }, s);
      svg('path', { d: forma, class: 'rzv-om-plin', 'clip-path': 'url(#' + id + ')' }, s);
    }
    if (v > MAX) { cutie.appendChild(h('span', { text: '+' })); }
    return cutie;
  }

  // pictograme: {id cifra: nod desenat langa ea}
  function figuri(cls, l, pictograme) {
    return h('dl', { class: cls }, l.map(function (k) {
      var poza = pictograme && pictograme[k.id];
      var dd = h('dd', { class: 'rzv-val' + (k.id === 'ore' ? ' rzv-cifra' : ''), text: k.valoare });
      return h('div', { class: 'rzv-f-' + k.id }, h('dt', { text: k.unitate }), dd, poza || null);
    }));
  }

  /* 1. unde se consuma */
  function zonaSus(st, m, deblocat) {
    var c = m.poveste.consum, z = st.zone.sus;
    z.textContent = '';
    if (st.schimbare) {
      var sch = st.schimbare;
      z.appendChild(h('div', { class: 'rzv-schimbare', id: 'rzv-schimbare', tabindex: '-1', role: 'status' },
        h('h2', { text: sch.titlu }), p(null, st.anunt || sch.text),
        sch.randuri.length ? h('details', null, h('summary', { text: T.schimbare.detalii }), h('dl', null, sch.randuri.map(function (r) { return h('div', null, h('dt', { text: r.eticheta }), h('dd', { text: r.text })); }))) : null));
    }
    var cap = h('header', { class: 'rzv-cap' }, p('rzv-eticheta', X.eticheta), h('h1', { 'data-titlu': '', text: c.titlu }),
      p('rzv-lead', c.text), p('rzv-mic', m.recalculat));
    var om = c.ore !== null && c.angajati !== null ? { angajati: oameni(c.ore / ORE_LUNA) } : null;
    if (m.cifre.length) { cap.appendChild(figuri('rzv-kpi rzv-figuri', m.cifre, om)); }
    m.avertismente.forEach(function (t) { cap.appendChild(p('rzv-atentie', t)); });
    z.appendChild(cap);
    // fara capitolul de timp, butonul coral vine imediat sub primul ecran
    // (la firma automatizata nu exista buton sus, dar dupa trimitere confirmarea si linkul apar aici)
    if (!m.poveste.recuperat && (m.poveste.tip !== 'automatizat' || deblocat)) {
      var ctx = st.ctx;
      if (m.poveste.tip === 'fara_ore' && ctx.schimba) { cap.appendChild(h('button', { type: 'button', class: 'btn btn-line rzv-catre', 'data-catre': 'ore', text: X.pune_orele, onclick: function () { ctx.schimba('ore'); } })); }
      indemn(st, m, cap, deblocat);
    }
  }

  // butonul coral; dupa trimitere, locul lui il iau linkul si planul
  function indemn(st, m, s, deblocat) {
    if (deblocat) { s.appendChild(deschis(st)); return; }
    var c = m.poveste.cta;
    s.appendChild(h('div', { class: 'rzv-indemn' }, p('rzv-intrebare', c.intrebare), cta(st, 'sus', st.locSus, c.buton), p('rzv-mic', T.hero.sub_cta), st.locSus));
    // formularul deschis ramane deschis, cu ce a scris omul
    if (st.form && st.slot === 'sus') { st.locSus.appendChild(st.form); }
  }

  function bara(parti) {
    return h('div', { class: 'rzv-bara6', 'aria-hidden': 'true' }, parti.map(function (g) { return h('i', { class: g.cls, style: 'flex-grow:' + g.n }); }));
  }

  /* 2. cat se poate recupera */
  function zonaAzi(st, m, deblocat) {
    var P = m.poveste, r = P.recuperat, c = P.consum, ctx = st.ctx;
    if (!r) { st.zone.azi.textContent = ''; return; }
    var s = capitol(st.zone.azi, 'azi', P.tip === 'complet' ? X.recupera : r.titlu);
    s.classList.add('rzv-banda');
    s.appendChild(h('p', { class: 'rzv-mare' }, h('b', { text: nr(r.ore) }), h('span', { text: unit(r.ore, X.ora_luna, X.ore_luna) })));
    s.appendChild(h('p', { class: 'rzv-bara-cap' }, h('span', { text: X.azi }), h('b', { text: ore(c.ore) })));
    s.appendChild(bara([{ cls: 'rzv-seg-ramane', n: r.raman }, { cls: 'rzv-seg-net', n: r.ore }].filter(function (g) { return g.n > 0; })));
    s.appendChild(h('ul', { class: 'rzv-impart' },
      h('li', { class: 'rzv-i-ramane' }, h('span', { text: ctx.S.firma.solo ? X.ramane_solo : X.ramane }), h('b', { text: ore(r.raman) })),
      h('li', { class: 'rzv-i-net' }, h('span', { text: X.recastigi }), h('b', { text: ore(r.ore) }))));
    var l = r.zile === null ? [] : [{ id: 'zile', valoare: nr(r.zile), unitate: unit(r.zile, X.zi_munca + ' pe lună', X.zile_luna) }];
    if (r.lei_luna_text) { l.push(suma('lei', r.lei_luna_text, X.pe_luna), suma('an', r.lei_an_text, X.pe_an)); }
    if (l.length) { s.appendChild(figuri('rzv-figuri rzv-figuri-mici', l)); }
    s.appendChild(p('rzv-mic', X.capacitate));
    indemn(st, m, s, deblocat);
  }

  /* 3. ce poate face cu timpul */
  function zonaTimp(st, m) {
    var v = m.poveste.reinvestire;
    if (!v.actiuni.length && !m.poveste.recuperat) { st.zone.timp.textContent = ''; return; }
    var s = capitol(st.zone.timp, 'timp', v.titlu);
    s.appendChild(p('rzv-lead', v.intro));
    var cuOre = v.actiuni.filter(function (a) { return a.ore !== null; });
    if (cuOre.length) { s.appendChild(bara(cuOre.map(function (a, i) { return { cls: 'rzv-t' + i, n: a.ore }; }))); }
    if (!v.actiuni.length) { return; }
    s.appendChild(h('ol', { class: 'rzv-actiuni' }, v.actiuni.map(function (a, i) {
      return h('li', { class: 'rzv-a' + i + (a.ore === null ? ' rzv-fara-ore' : '') },
        a.ore === null ? null : h('p', { class: 'rzv-a-ore' }, h('b', { text: nr(a.ore) }), h('span', { text: unit(a.ore, 'oră', 'ore') })),
        h('div', null, h('h3', { text: a.titlu }),
          h('p', null, h('b', { text: X.tu + ' ' }), a.faci),
          a.ai ? h('p', null, h('b', { text: X.ai + ' ' }), a.ai) : null));
    })));
  }

  // diferenta azi / cu AI: patratele pentru numere mici (2 fata de 8), altfel doua bare
  function desen(r) {
    var max = Math.max(r.azi_n, r.maine_n);
    function rand(cls, eticheta, n, text) {
      var forme = [];
      if (max <= 12 && r.azi_n % 1 === 0 && r.maine_n % 1 === 0) {
        for (var i = 0; i < max; i++) { forme.push(h('i', { class: i < n ? 'rzv-plin' : 'rzv-gol' })); }
      } else {
        forme.push(h('i', { class: 'rzv-plin', style: 'flex:0 0 ' + Math.round(100 * n / max) + '%' }));
      }
      return h('div', { class: 'rzv-d-rand ' + cls }, h('span', { class: 'rzv-d-et', text: eticheta }), h('b', { text: text }),
        h('div', { class: 'rzv-d-forme', 'aria-hidden': 'true' }, forme));
    }
    return h('div', { class: 'rzv-dif', role: 'group', 'aria-label': r.eticheta + '. ' + X.inainte + ': ' + r.azi + '. ' + X.maine + ': ' + r.maine + '.' },
      h('h3', { text: r.eticheta }), rand('rzv-d-azi', X.inainte, r.azi_n, r.azi), rand('rzv-d-maine', X.maine, r.maine_n, r.maine));
  }

  /* 4. azi fata de cu AI; venitul separat, cu conditia lui */
  function zonaCrestere(st, m) {
    var c = m.poveste.crestere, t = st.cr.text;
    st.cr.sec.querySelector('h2').textContent = c.titlu;
    t.textContent = '';
    var desenate = c.randuri.filter(function (r) { return r.azi_n !== null; }), scrise = c.randuri.filter(function (r) { return r.azi_n === null; });
    desenate.forEach(function (r) { t.appendChild(desen(r)); });
    if (scrise.length) {
      t.appendChild(h('table', { class: 'rzv-comparatie' },
        h('thead', { class: desenate.length ? 'rzv-ascuns' : '' }, h('tr', null, h('th', { scope: 'col', text: X.inainte }), h('th', { scope: 'col', text: X.maine }))),
        scrise.map(function (r) {
          return h('tbody', null, h('tr', null, h('th', { scope: 'rowgroup', colspan: '2', text: r.eticheta })),
            h('tr', null, h('td', { text: r.azi }), h('td', { text: r.maine })));
        })));
    }
    if (c.venit) {
      t.appendChild(h('div', { class: 'rzv-venit' }, p('rzv-venit-et', c.venit.eticheta),
        h('p', { class: 'rzv-venit-n', text: c.venit.text }), p('rzv-mic', c.venit.conditie)));
    } else if (c.lipsa && (!c.lipsa_cifre || st.cr.buton)) { t.appendChild(p('rzv-lead', c.lipsa)); }
    // fara nimic de aratat, capitolul dispare
    st.zone.crestere.hidden = c.ascunde || (!c.randuri.length && !c.venit && !t.firstChild && !st.cr.buton);
    if (st.cr.buton) { st.cr.buton.textContent = c.venit || (c.lipsa && !c.lipsa_cifre) ? X.schimba_cifre : ((st.ctx.a.sim || {}).productie ? X.completeaza : X.pune_cifre); }
  }

  /* 5. un departament; demonstratia se deschide la buton si se reface doar cand se schimba ce primeste */
  function zonaDepartament(st, m) {
    var P = m.poveste.departament, x = m.departament, S = st.ctx.S, z = st.zone.dep;
    z.hidden = !!P.ascunde;
    var k = JSON.stringify([P, x.scena, x.demo, x.punctual, S.firma.sector]);
    if (st.demoCheie === k) { return; }
    st.demoCheie = k;
    var s = capitol(z, 'dep', P.titlu);
    var corp = h('div', { class: 'rzv-dcorp' });
    s.appendChild(corp);
    if (x.candidati.length && P.nivel !== null) { unDepartament(st, corp, x, x.candidati[0], P); }
    else {
      corp.appendChild(p('rzv-lead', P.problema));
      if (x.punctual) {
        corp.appendChild(h('h3', { text: X.preia })); corp.appendChild(lista(null, x.punctual.preia));
        corp.appendChild(h('h3', { text: X.ramane_tine })); corp.appendChild(lista(null, x.punctual.ramane));
      }
    }
    s.appendChild(p('rzv-aproape', P.aproape));
  }

  function unDepartament(st, corp, x, c, d) {
    var ctx = st.ctx;
    corp.appendChild(h('h3', { class: 'rzv-demo-nume rzv-ascuns', text: d.nume }));
    corp.appendChild(p('rzv-lead', d.problema));
    corp.appendChild(h('p', { class: 'rzv-manager' }, h('span', { text: X.manager }), h('b', { text: d.manager })));
    corp.appendChild(h('h4', { text: X.agenti }));
    corp.appendChild(h('ol', { class: 'rzv-linie' }, d.agenti.map(function (g) { return h('li', null, h('b', { text: g.rol }), h('span', { text: g.activitate })); })));
    corp.appendChild(h('div', { class: 'rzv-doua' },
      h('div', null, h('h4', { text: X.primesti }), lista('rzv-lista', d.primesti)),
      h('div', null, h('h4', { text: X.ramane_tine }), lista('rzv-lista', d.ramane))));
    if (!root.DG.demo) { return; }
    var cutie = h('div', { class: 'rzv-demo', id: 'rzv-demo' });
    cutie.hidden = true;
    var buton = h('button', { type: 'button', class: 'btn btn-petrol rzv-demo-buton', 'aria-expanded': 'false', 'aria-controls': 'rzv-demo', text: X.demo, onclick: function () {
      var da = cutie.hidden;
      cutie.hidden = !da;
      buton.setAttribute('aria-expanded', String(da));
      buton.textContent = da ? X.demo_ascunde : X.demo;
      if (da && !cutie.firstChild) {
        var o = optDemo(st.ctx.S, c);
        o.nivel = c.nivel; o.sector = st.ctx.S.firma.sector; o.scena = c.nivel === 6 ? x.scena : null; o.eveniment = ctx.eveniment;
        root.DG.demo.deseneaza(cutie, o);
      }
    } });
    corp.appendChild(buton);
    corp.appendChild(cutie);
  }

  /* 6. butonul din nou; cererea de discutie ramane ca legatura discreta */
  function zonaFinal(st, m, deblocat) {
    var F = T.final, z = st.zone.final;
    var s = capitol(z, 'final', deblocat ? F.discutie_titlu : m.poveste.cta.final);
    if (!deblocat) {
      s.appendChild(cta(st, 'jos', st.locJos, m.poveste.cta.buton));
    }
    var locDisc = h('div', { class: 'rzv-loc' });
    // cererea se face din plan (doua intervale); fara plan deschis, intai formularul
    s.appendChild(h('button', { type: 'button', class: 'rzv-link', 'data-cta': 'discutie', text: F.discutie_buton, onclick: function () {
      ev(st.ctx, 'diag_cta_programare', { loc: 'jos' });
      if (!deblocat) { deschideFormular(st, 'jos', locDisc); return; }
      var d = st.el.querySelector('#rg-discutie') || st.el.querySelector('#rzv-raport');
      if (d) { duLa(d); }
    } }));
    s.appendChild(st.locJos);
    s.appendChild(locDisc);
    if (!deblocat && st.form && st.slot === 'jos') { st.locJos.appendChild(st.form); }
  }

  function rafinare(st, grupe, anunta) {
    var Z = T.rafinare, ctx = st.ctx;
    var panou = h('div', { class: 'rzv-rafinare-panou' });
    var butoane = grupe.map(function (g, i) {
      var id = g.id, nume = g.titlu || g.nume || umple(Z.grup, { n: i + 1 });
      return h('button', { type: 'button', class: 'btn btn-line', 'data-grup': id, text: nume, 'aria-expanded': 'false', onclick: function () {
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
    return h('div', { class: 'rzv-rafinare', id: 'rzv-precizie' }, p('rzv-mic', Z.intro), h('div', { class: 'rzv-rand' }, butoane), panou);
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

  /* jos, inchise: cum am calculat, raspunsurile, intrebarile de precizie */
  function zonaDetalii(st, m, grupe) {
    var ctx = st.ctx, el = st.el, M = m.metoda, Z = T.metoda, z = st.zone.detalii, deschise = {};
    z.querySelectorAll('details[id]').forEach(function (d) { deschise[d.id] = d.open; });
    z.textContent = '';
    var unelte = h('div', { class: 'rzv-unelte' });
    var calc = h('details', { id: 'rzv-metoda' }, h('summary', { text: X.calcul }),
      h('dl', { class: 'rzv-calcul' }, M.calcul.map(function (r) { return h('div', null, h('dt', { text: r.ce }), h('dd', null, h('b', { text: r.rezultat }), h('span', { text: r.formula }))); })),
      h('h3', { text: X.activitati }), lista(null, M.randuri), p('rzv-mic', M.vreau));
    if (M.tarife) {
      var V = M.tarife, er = h('p', { class: 'rzv-eroare', role: 'alert' });
      er.hidden = true;
      var camp = function (id, et, v) { return h('div', { class: 'rzv-camp' }, h('label', { for: id, text: et }), h('input', { type: 'number', id: id, min: '1', inputmode: 'numeric', value: String(Math.round(v * ORE_LUNA)) })); };
      var ce = camp('rzv-tarif-eu', X.cost_eu, V.eu), co = V.solo ? null : camp('rzv-tarif-om', X.cost_om, V.om);
      calc.appendChild(h('div', { class: 'rzv-tarife', id: 'rzv-tarife' }, h('h3', { text: X.cost }), p('rzv-mic', Z.tarife_explicatie + ' ' + X.cost_explicatie),
        h('form', { novalidate: 'novalidate', onsubmit: function (e) {
          e.preventDefault();
          var eu = Number(ce.querySelector('input').value), om = co ? Number(co.querySelector('input').value) : null;
          var bun = function (v) { return v > 0 && v / ORE_LUNA <= 100000; };
          if (!bun(eu) || (co && !bun(om))) { er.textContent = Z.tarif_eroare; er.hidden = false; return; }
          // doar ce a schimbat omul devine «tariful tau»; restul ramane ipoteza
          if (eu !== Math.round(V.eu * ORE_LUNA)) { ctx.a.tarif_eu = Math.round(eu / ORE_LUNA * 100) / 100; }
          if (co && om !== Math.round(V.om * ORE_LUNA)) { ctx.a.tarif_om = Math.round(om / ORE_LUNA * 100) / 100; }
          st.calculDeschis = true;
          refa(st);
          var x = el.querySelector('#rzv-tarif-eu');
          if (x) { x.focus(); }
        } }, ce, co, er, h('button', { type: 'submit', class: 'btn btn-line', text: Z.tarife_aplica })),
        h('details', null, h('summary', { text: Z.tarife }), h('ul', { class: 'rzv-mic rzv-sursa' }, Z.tarife_sursa.map(function (t) { return h('li', { text: t }); })))));
    }
    calc.appendChild(h('details', { id: 'rzv-limite' }, h('summary', { text: M.limite_titlu }), lista(null, M.limite)));
    if (st.calculDeschis) { calc.open = true; }
    unelte.appendChild(calc);
    if (ctx.schimba) {
      var R = T.raspunsuri, pasi = (root.DG.flux && root.DG.flux.PASI) || Object.keys(R.pas);
      unelte.appendChild(h('details', { id: 'rzv-raspunsuri' }, h('summary', { text: R.titlu }),
        h('div', { class: 'rzv-rand' }, pasi.filter(function (k) { return R.pas[k]; }).map(function (k) {
          return h('button', { type: 'button', class: 'btn btn-line', 'data-pas': k, text: R.pas[k], onclick: function () { ctx.schimba(k); } });
        })),
        ctx.reia ? h('button', { type: 'button', class: 'btn btn-line', id: 'rzv-reia', text: R.reia, onclick: function () { ctx.reia(); } }) : null));
    }
    if (grupe.length) {
      unelte.appendChild(h('details', { id: 'rzv-intrebari' }, h('summary', { text: X.precizie }), rafinare(st, grupe, function (n, d) { ev(st.ctx, n, d); })));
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

  var api = { VERSIUNE: 6, deseneaza: deseneaza, model: model, schimbare: schimbare, anunt: anunt, optDemo: optDemo, TEXTE: X };
  root.DG = root.DG || {};
  root.DG.rezultat = api;
  if (node) { module.exports = api; }
})(typeof window !== 'undefined' ? window : globalThis);
