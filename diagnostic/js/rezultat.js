/* rezultat.js - ecranul de rezultat v3 (contract: docs/07_arhitectura_v3.md, sectiunile 5, 7, 8).
   DG.rezultat.deseneaza(el, {a, S, deblocat, nume, eveniment, onLead(lead), onDiscutie(), schimba(pas), reia()}).
   Leadul il trimite ecranul (DG.trimitere.trimite); onLead(lead) se cheama dupa reusita, onDiscutie() dupa
   ce cererea de discutie (intervalele din raport) a plecat. Raportul se deseneaza aici, cu DG.raport.
   Cifrele vin numai din S si DG.sumar.afiseaza(S). Aici nu se aduna si nu se rotunjeste nimic.
   model() e pur (fara DOM), ca sa poata fi testat in node. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var T = node ? require('./texte_rezultat.js') : root.DG.texte_rezultat;
  var SU = node ? require('./sumar.js') : root.DG.sumar;
  var MEMORIE = typeof WeakMap === 'function' ? new WeakMap() : null;

  /* ---------- formatare (doar scriere, fara calcul) ---------- */
  function umple(t, v) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return v[k] === undefined ? m : v[k]; }); }
  function nr(n) { return Number(n).toLocaleString('ro-RO'); }
  function cuDe(n) { var r = n % 100; return n >= 20 && (r === 0 || r >= 20); }
  function ore(n) { return n === 1 ? 'o oră' : nr(n) + (cuDe(n) ? ' de ore' : ' ore'); }
  function lei(n) { return nr(n) + (cuDe(n) ? ' de lei' : ' lei'); }
  function interval(l, fmt) { return l.lo === l.hi ? fmt(l.lo) : nr(l.lo) + ' - ' + fmt(l.hi); }
  function numeAct(S, id) { var x = S.activitati.filter(function (y) { return y.id === id; })[0]; return x ? x.nume : null; }
  function jos(t) { var w = String(t).split(' ')[0]; return /[A-ZĂÂÎȘȚ]/.test(w.slice(1)) ? t : t.charAt(0).toLowerCase() + t.slice(1); }

  /* ---------- modelul: tot textul ecranului ---------- */
  function hero(S, f) {
    var H = T.hero, out = { eticheta: H.eticheta, avertismente: [], cifra: null, unitate: null, titlu: null, plaja: null, valoare: null, recup: null, motiv: null, mic: false, cta: T.cta, nota: H.sub_cta };
    ['ore_neplauzibile'].forEach(function (k) { if (S.avertismente.indexOf(k) >= 0) { out.avertismente.push(T.avertismente[k]); } });
    if (!f.ore) { out.titlu = H.fara_cifre; out.plaja = H.fara_cifre_sub; return out; }
    var t = f.ore.total;
    out.cifra = nr(t.mid);
    out.unitate = t.mid === 1 ? 'oră' : (cuDe(t.mid) ? 'de ore' : 'ore');
    out.titlu = f.ore.minim ? H.titlu_ore_minim : H.titlu_ore;
    if (t.lo !== t.hi) { out.plaja = umple(H.plaja, { lo: nr(t.lo), hi: ore(t.hi) }); }
    var v = f.lei.total, unaSingura = v.lo === v.hi;
    out.valoare = { eticheta: H.valoare, text: umple(unaSingura ? H.pe_luna : H.pe_luna_mid, { suma: lei(unaSingura ? v.lo : v.mid) }),
      interval: unaSingura ? null : umple(H.intre, { lo: nr(v.lo), hi: lei(v.hi) }) };
    var r = f.recuperabil;
    if (r.motiv) { out.motiv = { titlu: T.motiv.titlu, text: T.motiv[r.motiv] }; }
    else if (r.mic) { out.mic = true; out.motiv = { titlu: H.mic, text: null }; }
    else if (r.mid > 0) {
      out.recup = { eticheta: H.recuperabil, text: umple(H.recup_mijloc, { mid: ore(r.mid) }), interval: r.lo === r.hi ? null : (r.lo === 0 ? umple(H.recup_pana, { hi: ore(r.hi) }) : umple(H.recup_interval, { lo: nr(r.lo), hi: ore(r.hi) })), nota: H.recup_nota };
    } else { out.recup = { eticheta: H.recuperabil, text: umple(H.recup_pana_luna, { hi: ore(r.hi) }), interval: null, nota: H.recup_nota }; }
    return out;
  }

  // La o plaja mare (sus peste dublul de jos): ce raspuns ar ingusta-o.
  function ingustare(S, f, a) {
    var r = f.recuperabil, H = T.hero;
    if (!a || r.motiv || r.mic || !(r.hi > 2 * r.lo)) { return null; }
    var nestiut = S.activitati.filter(function (x) { return x.ore && x.id !== 'alta' && x.mod === 'nustiu'; })[0];
    if (nestiut) { return { pas: 'act', text: umple(H.ingust_mod, { activitate: jos(nestiut.nume) }), buton: H.ingust_mod_buton }; }
    if (!(a.info_loc && a.proceduri && a.ai)) { return { pas: 'precizie', text: H.ingust_preg, buton: H.ingust_preg_buton }; }
    if (S.activitati.some(function (x) { return x.sursa === 'interval'; })) { return { pas: 'ore', text: H.ingust_ore, buton: H.ingust_ore_buton }; }
    return null;
  }

  // Raspunsul omului despre ore, asa cum l-a dat (pe saptamana).
  function declarat(v) {
    var X = T.timp;
    if (v === '1') { return X.declarat_sub2; }
    if (v === '20+') { return X.declarat_peste; }
    if (v === '2-5' || v === '5-10' || v === '10-20') { return umple(X.declarat_interval, { i: v }); }
    if (v && v.x > 0) { return umple(X.declarat, { ore: ore(v.x) }); }
    return X.ore_lipsa;
  }

  function timp(S, f, a) {
    var X = T.timp, solo = S.firma.solo, fraze = [], out = { titlu: X.titlu, fraze: fraze, randuri: [], valoare: null };
    var o = f.ore;
    if (o) {
      if (solo) { fraze.push(X.tu_tot); }
      else {
        if (o.antreprenor > 0 && o.echipa > 0) { fraze.push(umple(X.tu, { tu: ore(o.antreprenor), echipa: ore(o.echipa) })); }
        else if (o.antreprenor === 0 && o.echipa > 0) { fraze.push(X.tu_zero); }
        else if (o.echipa === 0 && o.antreprenor > 0) { fraze.push(X.echipa_zero); }
        if (o.necunoscut > 0) { fraze.push(umple(X.neconfirmat, { nec: ore(o.necunoscut) })); }
      }
      fraze.push(X.nepierdut);
    }
    S.avertismente.forEach(function (k) { if (k !== 'ore_neplauzibile' && T.avertismente[k]) { fraze.push(T.avertismente[k]); } });
    out.randuri = S.activitati.map(function (x) {
      return { nume: x.nume, ore: declarat(a && a.ore_act ? a.ore_act[x.id] : null), cine: x.cine === 'amandoi' && x.pondere_eu === null ? X.cine_impartit : (X.cine[x.cine] || X.cine_lipsa) };
    });
    out.bara = o && !solo ? ['antreprenor', 'echipa', 'necunoscut'].filter(function (k) { return o[k] > 0; }).map(function (k) { return { cheie: k, parte: o[k], text: X.legenda[k] + ': ' + ore(o[k]) }; }) : [];
    if (f.lei) {
      var L = f.lei, v = { titlu: X.valoare_titlu, fraze: [], tarife: { eu: L.tarife.eu, om: L.tarife.om, solo: solo } };
      v.fraze.push(umple(solo ? X.valoare_solo : X.valoare, { eu: lei(L.tarife.eu), om: lei(L.tarife.om) }));
      if (!solo) {
        if (L.antreprenor > 0 && L.echipa > 0) { v.fraze.push(umple(X.impartire, { tu: lei(L.antreprenor), echipa: lei(L.echipa) })); }
        if (L.necunoscut.hi > 0) { v.fraze.push(umple(X.necunoscut_lei, { lo: lei(L.necunoscut.lo), hi: lei(L.necunoscut.hi) })); }
      }
      out.valoare = v;
    }
    return out;
  }

  function blocaje(S) {
    var B = T.blocaje, grupe = [];
    [['oprire', B.opriri], ['greseala', B.greseli]].forEach(function (g) {
      var l = S.blocaje.filter(function (b) { return b.tip === g[0]; }).map(function (b) {
        var e = S.etaje.filter(function (x) { return x.nivel === b.etaj; })[0];
        return { text: b.text, loc: e ? umple(B.etaj, { nume: e.nume }) : '' };
      });
      if (l.length) { grupe.push({ titlu: g[1], lista: l }); }
    });
    return { titlu: B.titlu, grupe: grupe, nimic: grupe.length ? null : B.nimic, nota: grupe.length ? B.nota : null };
  }

  function dependenta(S) {
    var D = T.dependenta, n = S.dependenta.nivel;
    return { titlu: D.titlu, nivel: n, text: n === 'mare' && S.firma.solo ? D.mare_solo : D[n], nota: n === 'necunoscuta' ? null : D.nota };
  }

  function simulare(S) {
    var X = T.simulare;
    if (!S.simulare) { return null; }
    return { intro: umple(X.intro, { comanda: S.simulare.comanda }), buton: X.buton, nota: X.nota, pasi: S.simulare.pasi };
  }

  function prima(S, f, a) {
    var X = T.prima, p = S.prima, mic = !!(f.recuperabil && f.recuperabil.mic);
    var act = S.activitati.filter(function (y) { return y.id === p.id; })[0];
    var out = { tip: p.tip, titlu: '', motive: p.motive.slice(), liste: [] };
    function lista(titlu, l) { if (l && l.length) { out.liste.push({ titlu: titlu, lista: l.slice() }); } }
    if (mic) { out.titlu = X.titlu_mic; return out; }
    if (p.departament) { out.departament = umple(X.departament, { nume: p.departament.nume }); }
    if (p.tip === 'automatizare' && act) {
      out.titlu = umple(X.titlu_automatizare, { nume: jos(act.nume) });
      // motivele pe intelesul omului: ce a spus, de ce asta si nu alta, ce se intampla la o greseala
      var cuOre = S.activitati.filter(function (y) { return y.ore && y.id !== 'alta'; });
      out.motive = [];
      var spus = a && a.ore_act ? declarat(a.ore_act[p.id]) : null;
      if (spus) { out.motive.push(umple(X.spus, { declarat: spus })); }
      if (act.pondere_eu > 0) { out.motive.push(act.pondere_eu === 1 ? X.o_faci : X.o_parte); }
      out.motive.push(cuOre.length > 1 ? X.de_ce_prima : X.de_ce_una);
      out.motive.push(act.risc >= 2 ? X.risc_mare : X.risc_mic);
      lista(X.preia, act.preia);
      if (p.control.length) { lista(X.control, p.control); } else { lista(X.ramane, act.ramane_om); }
      lista(X.pasi, p.pasi);
    } else if (p.tip === 'pregatire') { out.titlu = X.titlu_pregatire; lista(X.pasi, p.pasi); }
    else if (p.tip === 'delegare') { out.titlu = X.titlu_delegare; }
    else { out.titlu = X.titlu_masurare; lista(X.pasi, [X.masurare_pas]); }
    return out;
  }

  // Invitatia la 1:1 pornita din rezultatul lui.
  function discutie(S, f) {
    var X = T.final, r = f.recuperabil, l = [];
    if (r && r.mic) { l.push(X.discutie_mic); }
    else if (S.prima.tip === 'automatizare') {
      l.push(umple(X.discutie_prima, { nume: jos(numeAct(S, S.prima.id) || '') }));
      if (r && !r.motiv && r.mid > 0) { l.push(umple(X.discutie_ore, { ore: ore(r.mid) })); }
    } else { l.push(X['discutie_' + S.prima.tip] || X.discutie_masurare); }
    if (S.blocaje.length) { l.push(umple(X.discutie_blocaj, { blocaj: S.blocaje[0].text })); }
    l.push(X.discutie);
    return l;
  }

  function dorinta(S, f) {
    var X = T.dorinta, d = S.dorinta && X[S.dorinta];
    if (!d) { return null; }
    var mic = !!(f.recuperabil && f.recuperabil.mic);
    var nume = !mic && S.prima.tip === 'automatizare' ? numeAct(S, S.prima.id) : null;
    var fraza = nume ? umple(d.cu, { proces: jos(nume) }) : d.fara;
    fraza = fraza.charAt(0).toUpperCase() + fraza.slice(1);
    return { titlu: X.titlu, text: d.text, fraza: fraza, cta: mic ? null : d.cta };
  }

  function model(S, a) {
    var f = SU.afiseaza(S);
    var mic = !!(f.recuperabil && f.recuperabil.mic);
    var H = hero(S, f);
    H.ingustare = ingustare(S, f, a);
    H.sari_raspunsuri = T.hero.sari_raspunsuri;
    H.sari_precizie = T.hero.sari_precizie;
    return {
      afisare: f, hero: H, timp: timp(S, f, a), blocaje: blocaje(S), dependenta: dependenta(S), fir: T.fir,
      cladire: T.cladire, simulare: simulare(S), prima: prima(S, f, a), dorinta: dorinta(S, f), vreau: (node ? require('./continut.js') : root.DG.continut).vreauFraze(S, !!(f.recuperabil && f.recuperabil.mic)),
      final: { titlu: T.final.titlu, plan: mic || S.prima.tip !== 'automatizare' ? T.final.plan_mic : T.final.plan, cta: T.cta, discutie_titlu: T.final.discutie_titlu, discutie: discutie(S, f), discutie_buton: T.final.discutie_buton }
    };
  }

  // Cladirea primeste aceleasi numere intregi ca restul ecranului (din afiseaza), nu valorile brute.
  function pentruCladire(S, f) {
    var c = {}, k;
    for (k in S) { c[k] = S[k]; }
    function cu(o, v) { var n = {}, q; for (q in o) { n[q] = o[q]; } n.ore = v; return n; }
    var o = f.ore;
    c.etaje = S.etaje.map(function (e) { return cu(e, e.ore === null || !o ? null : o.etaje[e.nivel]); });
    c.activitati = S.activitati.map(function (x) { return cu(x, x.ore && o ? { lo: o.activitati[x.id], mid: o.activitati[x.id], hi: o.activitati[x.id] } : null); });
    return c;
  }

  /* ---------- drumul clientului: cele 8 usi si clientul la usa principala ---------- */
  function svg(tag, atr, parinte) {
    var e = root.document.createElementNS('http://www.w3.org/2000/svg', tag), k;
    for (k in atr) { e.setAttribute(k, atr[k]); }
    if (parinte) { parinte.appendChild(e); }
    return e;
  }
  // coloane: 4 pe telefon (doua randuri), 8 pe ecran lat; k = -1 cand toate usile merg
  function drumSvg(usi, k, coloane, cls) {
    var CL = root.DG.client, pas = coloane === 4 ? 88 : 118, W = coloane * pas + (coloane === 4 ? 16 : 40), rand = 148;
    var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + (Math.ceil(usi.length / coloane) * rand - 10), 'class': cls, 'aria-hidden': 'true', focusable: 'false' });
    var tinta = k < 0 ? usi.length - 1 : k, randTinta = Math.floor(tinta / coloane), w = 46, hh = 72;
    function cx(i) { return 4 + (i % coloane) * pas + pas / 2; }
    function podea(i) { return Math.floor(i / coloane) * rand + 86; }
    var omX = k < 0 ? cx(tinta) + w / 2 + 13 : cx(tinta) - w / 2 + 3;
    var tot = 'M4 ' + podea(0), mers = 'M4 ' + podea(0), r;
    for (r = 0; r * coloane < usi.length; r++) {
      var y = r * rand + 86, dr = W - 6;
      if (r) { var leg = 'V' + (y - 25 - 62) + 'H4V' + y; tot += leg; if (r <= randTinta) { mers += leg; } }
      tot += 'H' + dr;
      if (r < randTinta) { mers += 'H' + dr; }
      if (r === randTinta) { mers += 'H' + omX; }
    }
    svg('path', { d: tot, 'class': 'rzv-drum' }, s);
    svg('path', { d: mers, 'class': 'rzv-drum-mers', pathLength: '100' }, s);
    usi.forEach(function (u, i) {
      var x = cx(i) - w / 2, b = podea(i), y = b - hh, g = svg('g', { 'class': 'rzv-usa u-' + u.stare + (i === k ? ' oprit' : ''), 'data-scena': u.id }, s);
      if (i === k) { svg('rect', { x: cx(i) - pas / 2 + 2, y: y - 9, width: pas - 4, height: hh + 49, rx: 10, 'class': 'rzv-usa-aici' }, g); }
      svg('rect', { x: x, y: y, width: w, height: hh, 'class': 'rzv-toc' }, g);
      if (u.stare === 'merge') { svg('polygon', { points: [x, y, x + 13, y + 9, x + 13, b - 6, x, b].join(' '), 'class': 'rzv-canat' }, g); }
      else if (u.stare === 'scapa') {
        svg('rect', { x: x, y: y, width: w * 0.68, height: hh, 'class': 'rzv-canat' }, g);
        svg('circle', { cx: x + w * 0.56, cy: y + hh * 0.55, r: 2.4, 'class': 'rzv-maner' }, g);
      }
      svg('text', { x: cx(i), y: b + 18, 'class': 'rzv-usa-nume' }, g).textContent = u.nume;
      svg('text', { x: cx(i), y: b + 34, 'class': 'rzv-usa-stare' }, g).textContent = CL.STARE[u.stare];
    });
    var om = svg('g', { 'class': 'rzv-om' }, s), baza = podea(tinta) - 1;
    svg('circle', { cx: omX, cy: baza - 37, r: 8, 'class': 'rzv-om-forma' }, om);
    svg('path', { d: 'M' + (omX - 12) + ' ' + baza + 'v-15a12 12 0 0 1 24 0v15z', 'class': 'rzv-om-forma' }, om);
    return s;
  }
  function drumClient(usi, principala) {
    var CL = root.DG.client, k = principala ? CL.IDS.indexOf(principala.id) : -1;
    var spus = CL.T.serie + '. ' + usi.map(function (u) { return u.nume + ': ușa ' + CL.STARE[u.stare]; }).join('. ') + '. ' +
      (principala ? 'Clientul s-a oprit la: ' + principala.nume + '.' : CL.T.toate);
    var box = h('div', { class: 'rzv-traseu', role: 'img', 'aria-label': spus });
    box.appendChild(drumSvg(usi, k, 4, 'rzv-traseu-mic'));
    box.appendChild(drumSvg(usi, k, 8, 'rzv-traseu-lat'));
    // animatia porneste cand desenul ajunge pe ecran; la prefers-reduced-motion nu exista (vezi rezultat.css)
    if (root.IntersectionObserver) {
      var o = new root.IntersectionObserver(function (l) {
        if (l.some(function (x) { return x.isIntersecting; })) { box.classList.add('porneste'); o.disconnect(); }
      }, { threshold: 0.35 });
      o.observe(box);
    }
    return box;
  }

  /* ---------- DOM ---------- */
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

  function randeaza(el) {
    var st = MEMORIE.get(el), ctx = st.ctx, S = ctx.S, m = model(S, ctx.a), H = m.hero;
    var lat = !!(root.matchMedia && root.matchMedia('(min-width: 960px)').matches);
    var deblocat = !!ctx.deblocat || !!st.trimis;
    if (st.cladire) { st.cladire.distruge(); st.cladire = null; }
    if (st.cladireSus) { st.cladireSus.distruge(); st.cladireSus = null; }
    if (st.raport) { st.raport.distruge(); st.raport = null; }
    function anunta(n, d) { ev(ctx, n, d); }
    el.textContent = '';
    var pagina = h('div', { class: 'rzv' });
    el.appendChild(pagina);
    var locSus = h('div', { class: 'rzv-loc' }), locJos = h('div', { class: 'rzv-loc' });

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
    function cta(loc, slot, text, cls) {
      return h('button', { type: 'button', class: 'btn ' + cls + ' rzv-btn', 'data-cta': loc, text: text, onclick: function () { deschideFormular(loc, slot); } });
    }

    /* 1. primul ecran: cifrele si butonul; pe ecran lat, cladirea de azi alaturi */
    var hr = h('div', { class: 'rzv-hero-text' }, p('rzv-eticheta', H.eticheta));
    function sariLa(id) {
      var d = el.querySelector(id);
      if (!d) { return; }
      d.setAttribute('open', '');
      duLa(d, 'center');
      var x = d.querySelector('summary');
      if (x) { x.focus({ preventScroll: true }); }
    }
    if (H.cifra !== null) {
      hr.appendChild(h('h1', { 'data-titlu': '' }, h('span', { class: 'rzv-cifra', text: H.cifra }), ' ', h('span', { class: 'rzv-unitate', text: H.unitate }), ' ', h('span', { class: 'rzv-h1-sub', text: H.titlu })));
      hr.appendChild(p('rzv-mic', H.plaja));
      var dl = h('dl', { class: 'rzv-cifre' }, h('div', null, h('dt', { text: H.valoare.eticheta }), h('dd', null, H.valoare.text, H.valoare.interval ? h('span', { class: 'rzv-mic', text: H.valoare.interval }) : null)));
      if (H.recup) { dl.appendChild(h('div', { class: 'rzv-recup' }, h('dt', { text: H.recup.eticheta }), h('dd', null, H.recup.text, H.recup.interval ? h('span', { class: 'rzv-mic', text: H.recup.interval }) : null, h('span', { class: 'rzv-mic', text: H.recup.nota })))); }
      else { dl.appendChild(h('div', { class: 'rzv-recup' }, h('dt', { text: H.motiv.titlu }), H.motiv.text ? h('dd', { class: 'rzv-motiv', text: H.motiv.text }) : null)); }
      hr.appendChild(dl);
    } else {
      hr.appendChild(h('h1', { 'data-titlu': '', class: 'rzv-h1-gol', text: H.titlu }));
      hr.appendChild(p(null, H.plaja));
    }
    H.avertismente.forEach(function (t) { hr.appendChild(p('rzv-atentie', t)); });
    var locSusBloc = null;
    if (!deblocat) {
      hr.appendChild(cta('sus', locSus, H.cta, 'btn-coral'));
      hr.appendChild(p('rzv-mic', H.nota));
      locSusBloc = locSus;
    }
    var sari = h('p', { class: 'rzv-sari' },
      ctx.schimba ? h('button', { type: 'button', 'data-sari': 'raspunsuri', text: H.sari_raspunsuri, onclick: function () { sariLa('#rzv-raspunsuri'); } }) : null,
      h('button', { type: 'button', 'data-sari': 'precizie', text: H.sari_precizie, onclick: function () { sariLa('#rzv-precizie'); } }));
    if (H.ingustare) {
      var g = H.ingustare;
      hr.appendChild(h('div', { class: 'rzv-ingust' }, p(null, g.text), h('button', { type: 'button', 'data-ingust': g.pas, text: g.buton, onclick: function () {
        if (g.pas === 'precizie') { sariLa('#rzv-precizie'); } else if (ctx.schimba) { ctx.schimba(g.pas); }
      } })));
    }
    hr.appendChild(sari);
    if (deblocat) { hr.appendChild(deschis(st)); } else { hr.appendChild(locSusBloc); }
    var cap = h('header', { class: 'rzv-hero' }, hr), boxSus = null;
    if (lat && root.DG.cladire) { boxSus = h('div', { class: 'rzv-hero-cladire' }); cap.appendChild(boxSus); }
    pagina.appendChild(cap);

    /* 1b. povestea clientului: usa principala (restul sunt in raport si email) */
    var cl = S.client;
    if (cl) {
      var CL = root.DG.client, X0 = CL.T, sc = sectiune('client', X0.titlu);
      if (S.usi && S.usi.length === CL.IDS.length) { sc.appendChild(drumClient(S.usi, cl.principala)); }
      if (cl.toate) { sc.appendChild(p('rzv-usa-toate', X0.toate)); }
      else {
        var u = cl.principala;
        sc.appendChild(h('p', { class: 'rzv-eticheta', text: u.nume + ' · ușa ' + CL.STARE[u.stare] }));
        sc.appendChild(h('h3', { text: u.titlu }));
        sc.appendChild(p('rzv-mic', X0.raspuns + u.raspuns));
        sc.appendChild(p(null, u.usa));
        sc.appendChild(p('rzv-reparatie', X0.reparatie + u.reparatie));
      }
      pagina.appendChild(sc);
    }

    /* 2. timpul */
    var t = m.timp, s = sectiune('timp', t.titlu);
    var st1 = h('div'), st2 = h('div', { class: 'rzv-valoare' });
    s.appendChild(h('div', { class: t.valoare ? 'rzv-doua' : null }, st1, t.valoare ? st2 : null));
    if (t.bara.length) {
      st1.appendChild(h('div', { class: 'rzv-bara', 'aria-hidden': 'true' }, t.bara.map(function (x) { return h('span', { class: 'rzv-b-' + x.cheie, style: 'flex-grow:' + x.parte }); })));
      st1.appendChild(h('ul', { class: 'rzv-legenda' }, t.bara.map(function (x) { return h('li', null, h('i', { class: 'rzv-b-' + x.cheie, 'aria-hidden': 'true' }), x.text); })));
    }
    t.fraze.forEach(function (x) { st1.appendChild(p(null, x)); });
    st1.appendChild(h('ul', { class: 'rzv-act' }, t.randuri.map(function (r) { return h('li', null, h('b', { text: r.nume }), h('span', { text: r.ore }), h('em', { text: r.cine })); })));
    if (t.valoare) {
      var V = t.valoare, X = T.timp;
      st2.appendChild(h('h3', { text: V.titlu }));
      V.fraze.forEach(function (x) { st2.appendChild(p(null, x)); });
      var er = h('p', { class: 'rzv-eroare', role: 'alert' });
      er.hidden = true;
      var ie = h('input', { type: 'number', id: 'rzv-tarif-eu', min: '1', max: '100000', inputmode: 'numeric', value: String(V.tarife.eu) });
      var io = V.tarife.solo ? null : h('input', { type: 'number', id: 'rzv-tarif-om', min: '1', max: '100000', inputmode: 'numeric', value: String(V.tarife.om) });
      var det = h('details', { class: 'rzv-tarife' }, h('summary', { text: X.tarife_buton }), p('rzv-mic', X.tarife_explicatie),
        h('form', { novalidate: 'novalidate', onsubmit: function (e) {
          e.preventDefault();
          var eu = Number(ie.value), om = io ? Number(io.value) : null;
          if (!(eu > 0 && eu <= 100000) || (io && !(om > 0 && om <= 100000))) { er.textContent = X.tarif_eroare; er.hidden = false; return; }
          ctx.a.tarif_eu = eu;
          if (io) { ctx.a.tarif_om = om; }
          st.tarifeDeschise = true;
          refa(st);
          var x = el.querySelector('#rzv-tarif-eu');
          if (x) { x.focus(); }
        } },
          h('div', { class: 'rzv-camp' }, h('label', { for: 'rzv-tarif-eu', text: X.tarif_eu }), ie),
          io ? h('div', { class: 'rzv-camp' }, h('label', { for: 'rzv-tarif-om', text: X.tarif_om }), io) : null,
          er, h('button', { type: 'submit', class: 'btn btn-line', text: X.tarife_aplica })));
      if (st.tarifeDeschise) { det.setAttribute('open', ''); }
      st2.appendChild(det);
    }
    pagina.appendChild(s);

    /* 3. cladirea, cu o singura simulare */
    var C = m.cladire, sm = m.simulare;
    s = sectiune('cladire', C.titlu);
    s.appendChild(p(null, C.intro));
    var butoane = {}, box = h('div', { class: 'rzv-desen' });
    var vInit = lat && m.afisare.ore ? 'sisteme' : 'azi';
    function vedere(v) {
      if (st.cladire) { st.cladire.vedere(v); }
      Object.keys(butoane).forEach(function (k) { butoane[k].setAttribute('aria-pressed', String(k === v)); });
    }
    var comutator = h('div', { class: 'rzv-comutator', role: 'group', 'aria-label': C.grup }, ['azi', 'sisteme'].map(function (v) {
      butoane[v] = h('button', { type: 'button', 'aria-pressed': String(v === vInit), text: C[v], onclick: function () { vedere(v); } });
      return butoane[v];
    }));
    s.appendChild(comutator);
    if (sm) {
      s.appendChild(h('div', { class: 'rzv-comanda' }, p(null, sm.intro),
        h('button', { type: 'button', class: 'btn btn-petrol', id: 'rzv-sim', text: sm.buton, onclick: function () {
          vedere('sisteme');
          if (st.cladire) { st.cladire.simuleaza(); duLa(box); }
        } }), p('rzv-mic', sm.nota)));
    }
    s.appendChild(box);
    pagina.appendChild(s);

    /* 4. un singur fir: ce se opreste, ce il poate elibera, ce si-a dorit */
    var b = m.blocaje, d = m.dependenta, pr = m.prima, dr = m.dorinta, F = m.fir;
    s = sectiune('fir', F.titlu);
    function pasFir(cls, eticheta) { var li = h('li', { class: 'rzv-pas rzv-' + cls }, h('p', { class: 'rzv-eticheta', text: eticheta })); fir.appendChild(li); return li; }
    var fir = h('ol', { class: 'rzv-firul' }), li = pasFir('opreste', F.opreste);
    li.appendChild(h('h3', { text: d.text }));
    b.grupe.forEach(function (g) {
      li.appendChild(p('rzv-intro', g.titlu));
      li.appendChild(h('ul', { class: 'rzv-blocaje' }, g.lista.map(function (x) { return h('li', null, h('b', { text: x.text }), h('span', { class: 'rzv-mic', text: x.loc })); })));
    });
    li.appendChild(p(null, b.nimic));
    li.appendChild(p('rzv-mic', [d.nota, b.nota].filter(Boolean).join(' ')));
    li = pasFir('elibereaza', F.elibereaza);
    li.appendChild(h('h3', { text: pr.titlu }));
    if (pr.departament) { li.appendChild(p('rzv-dep', pr.departament)); }
    pr.motive.forEach(function (x) { li.appendChild(p(null, x)); });
    li.appendChild(h('div', { class: 'rzv-coloane' }, pr.liste.map(function (g) { return h('div', null, h('h4', { text: g.titlu }), lista(null, g.lista)); })));
    var vr = m.vreau;
    if (vr && !dr) {
      li = pasFir('dorit', F.dorit);
      li.appendChild(p('rzv-vreau', vr.ales));
      li.appendChild(p(null, vr.timp));
    }
    if (dr) {
      li = pasFir('dorit', F.dorit);
      li.appendChild(h('h3', { text: dr.text }));
      li.appendChild(p(null, dr.fraza));
      if (vr) { li.appendChild(p('rzv-vreau', vr.ales)); li.appendChild(p(null, vr.timp)); }
      if (dr.cta && !deblocat) {
        var locD = h('div', { class: 'rzv-loc' });
        li.appendChild(cta('jos', locD, dr.cta, 'btn-line'));
        li.appendChild(locD);
      }
    }
    s.appendChild(fir);
    pagina.appendChild(s);

    /* 5. pasul urmator */
    var fn = m.final;
    s = sectiune('final', fn.titlu);
    var f1 = h('div'), f2 = h('div', { class: 'rzv-discutie' });
    s.appendChild(h('div', { class: 'rzv-doua' }, f1, f2));
    if (!deblocat) {
      f1.appendChild(p('rzv-mare', fn.plan));
      f1.appendChild(cta('jos', locJos, fn.cta, 'btn-coral'));
      f1.appendChild(locJos);
    }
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

    // discret, dupa poveste: intrebarile optionale si editarea raspunsurilor
    var unelte = h('div', { class: 'rzv-unelte' }), Q = root.DG.continut.intrebari, P = T.precizie;
    var prec = h('details', { id: 'rzv-precizie', ontoggle: function () {
      if (prec.open && !st.precizieDeschisa) { st.precizieDeschisa = true; anunta('diag_detalii_start'); }
      if (!prec.open) { st.precizieDeschisa = false; }
    } }, h('summary', { text: P.titlu }), p('rzv-mic', P.intro));
    ['info_loc', 'proceduri', 'ai'].forEach(function (k) {
      var ales = [].concat(ctx.a[k] || [])[0] || '';
      var sel = h('select', { id: 'rzv-q-' + k }, h('option', { value: '', text: P.alege }), Q[k].optiuni.map(function (o) { return h('option', { value: o.v, text: o.eticheta }); }));
      sel.value = ales;
      sel.addEventListener('change', function () {
        if (sel.value) { ctx.a[k] = sel.value; } else { delete ctx.a[k]; }
        anunta('diag_precizie', { pas: k });
        st.precizieDeschisa = true;
        refa(st);
        var x = el.querySelector('#rzv-q-' + k);
        if (x) { x.focus(); }
      });
      prec.appendChild(h('div', { class: 'rzv-camp' }, h('label', { for: 'rzv-q-' + k, text: Q[k].titlu }), sel));
    });
    if (st.precizieDeschisa) { prec.setAttribute('open', ''); }
    unelte.appendChild(prec);
    if (ctx.schimba) {
      var R = T.raspunsuri;
      unelte.appendChild(h('details', { id: 'rzv-raspunsuri' }, h('summary', { text: R.titlu }),
        h('div', { class: 'rzv-rand' }, Object.keys(R.pas).map(function (k) {
          return h('button', { type: 'button', class: 'btn btn-line', 'data-pas': k, text: R.pas[k], onclick: function () { ctx.schimba(k); } });
        })),
        ctx.reia ? h('button', { type: 'button', class: 'btn btn-line', id: 'rzv-reia', text: R.reia, onclick: function () { ctx.reia(); } }) : null));
    }
    pagina.appendChild(unelte);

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
    if (root.DG.cladire) {
      var SC = pentruCladire(S, m.afisare);
      var peEtaj = function (n) { anunta('diag_cladire_etaj', { nivel: n }); };
      if (boxSus) { st.cladireSus = root.DG.cladire.deseneaza(boxSus, SC, { vedere: 'azi', controale: false, onEtaj: peEtaj }); }
      st.cladire = root.DG.cladire.deseneaza(box, SC, { vedere: vInit, controale: false, onEtaj: peEtaj });
    }
  }

  function deseneaza(el, ctx) {
    var st = MEMORIE.get(el);
    // diagnostic nou (alt obiect de raspunsuri): se uita formularul si trimiterea
    if (!st || st.a !== ctx.a) {
      if (st && st.cladire) { st.cladire.distruge(); }
      st = { el: el, a: ctx.a };
      MEMORIE.set(el, st);
      // la trecerea intre ecran ingust si lat se muta cladirea
      var mq = root.matchMedia ? root.matchMedia('(min-width: 960px)') : null, eu = st;
      if (mq && mq.addEventListener) { mq.addEventListener('change', function () { if (MEMORIE.get(el) === eu && el.querySelector('.rzv')) { randeaza(el); } }); }
    }
    st.ctx = ctx;
    // aplicatia poate trimite un Sumar calculat inainte de schimbarea facuta aici
    if (st.modificat) { ctx.S = SU.construieste(ctx.a); }
    st.emailActiv = !!(ctx.emailActiv !== undefined ? ctx.emailActiv : (root.DG.config && root.DG.config.EMAIL_ACTIV));
    randeaza(el);
  }

  var api = { VERSIUNE: 3, deseneaza: deseneaza, model: model, pentruCladire: pentruCladire };
  root.DG = root.DG || {};
  root.DG.rezultat = api;
  if (node) { module.exports = api; }
})(typeof window !== 'undefined' ? window : globalThis);
