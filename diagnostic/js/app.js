/* app.js - diagnostic.html v3: cele 8 intrebari, cladirea de langa ele, progresul salvat, evenimentele
   si legatura cu ecranul de rezultat (contract: docs/07_arhitectura_v3.md, sectiunile 1, 5, 8, 10).
   Raspunsurile sunt in `a` (regulile in flux.js); toate cifrele vin din S = DG.sumar.construieste(a).

   Rezultatul il deseneaza rezultat.js: DG.rezultat.deseneaza(el, {a, S, deblocat, nume, eveniment, onLead(lead),
   onDiscutie(), schimba(pas), reia()}). */
(function () {
  'use strict';
  var C = DG.continut, U = C.ui, T = U.v3, K = DG.config, F = DG.flux, M = DG.motor, CL = DG.client;
  var reduse = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mqMobil = window.matchMedia('(max-width: 1060px)');

  var a = {};
  var S = null;
  // act = indexul activitatii de la pasul «act»; editare = omul a venit din rezultat ca sa schimbe un raspuns
  var st = { ecran: 'start', act: 0, scena: 0, editare: false, deblocat: false, nume: '', timer: null, rezultatVazut: false, cladire: null, sertar: false, semne: null, nou: [], mesaj: null };
  var $ = function (id) { return document.getElementById(id); };

  /* ---------------------------------------------------------------- utilitare */
  function h(tag, atr) {
    var e = document.createElement(tag);
    if (atr) Object.keys(atr).forEach(function (k) {
      var v = atr[k];
      if (v == null || v === false) return;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = C.acorda(v);
      else if (k.indexOf('on') === 0 && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : (k === 'aria-label' || k === 'title' ? C.acorda(v) : v));
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      (Array.isArray(c) ? c : [c]).forEach(function (x) { if (x != null && x !== false) e.appendChild(typeof x === 'string' ? document.createTextNode(C.acorda(x)) : x); });
    }
    return e;
  }
  function umple(t, v) { return C.umple(t, v); }
  // doar pasul si marcaje de stare: nicio data personala, nicio ora, suma sau domeniu
  function eveniment(nume, date) {
    try { if (typeof window.masurare === 'function') window.masurare(nume, date || {}); } catch (e) { /* masurare indisponibila */ }
  }
  function sumar() { S = DG.sumar.construieste(a); return S; }
  function numeActivitate(id) { return id === 'alta' ? (a.alta || U.scurt.alta) : F.procesIn(id, a.sector).nume; }

  /* ---------------------------------------------------------------- cladirea */
  function cladireNoua() {
    if (st.cladire) { st.cladire.distruge(); st.cladire = null; }
    $('cladire-panou').textContent = ''; $('cladire-mobil').textContent = '';
    var mobil = mqMobil.matches;
    st.cladire = DG.cladire.deseneaza($(mobil ? 'cladire-mobil' : 'cladire-panou'), sumar(), {
      vedere: 'azi', compact: mobil,
      onEtaj: function (nivel) { eveniment('diag_cladire_etaj', { nivel: nivel }); }
    });
    sertar(false);
  }
  function sertar(deschis) {
    st.sertar = deschis;
    $('sertar').hidden = !deschis;
    var b = $('btn-cladire');
    b.setAttribute('aria-expanded', String(deschis));
    b.textContent = deschis ? T.cladire_ascunde : T.cladire_vezi;
  }
  // banda de pe telefon: cladirea in mic si, in cuvinte, ce s-a schimbat la ultimul raspuns (fara sa deschizi sertarul)
  var IMPLICARE = { tu: 'tu', echipa: 'echipa', impartit: 'tu și echipa' };
  function semnatura(e, f) {
    return { stare: e.stare, ore: f.ore && e.ore !== null ? f.ore.etaje[e.nivel] : null, blocaje: e.blocaje.length, cine: e.implicare || null, nume: e.nume };
  }
  function ceSaSchimbat(f) { // [{e, greutate}] pentru etajele diferite fata de ultima desenare
    var GREUTATE = { stare: 16, ore: 8, blocaje: 4, cine: 2, nume: 1 }, out = [], nou = {};
    S.etaje.forEach(function (e) {
      var s = nou[e.nivel] = semnatura(e, f), v = st.semne && st.semne[e.nivel];
      if (!v) return;
      var g = Object.keys(GREUTATE).reduce(function (t, k) { return t + (v[k] !== s[k] ? GREUTATE[k] : 0); }, 0);
      if (g) out.push({ e: e, greutate: g });
    });
    st.semne = nou;
    return out.sort(function (x, y) { return y.greutate - x.greutate || y.e.nivel - x.e.nivel; });
  }
  function numeEtaj(e) { return (e.nivel ? umple(T.etaj, { n: e.nivel }) : T.parter) + ': ' + e.nume; }
  function stareEtaj(e, f) {
    var t = [];
    if (e.stare === 'masurat') t.push(umple(T.h_luna, { h: f.ore.etaje[e.nivel] }));
    else if (e.stare === 'identificat') t.push(T.fara_ore);
    if (IMPLICARE[e.implicare]) t.push(IMPLICARE[e.implicare]);
    if (e.blocaje.length) t.push(e.blocaje.length === 1 ? T.un_blocaj : umple(T.blocaje, { n: e.blocaje.length }));
    return t.join(' · ');
  }
  function banda() {
    var f = DG.sumar.afiseaza(S), ch = ceSaSchimbat(f);
    if (ch.length) {
      // domeniul ales schimba numele si aseaza etajele, fara raspunsuri pe ele: nimic de evidentiat
      var numai = ch.every(function (x) { return x.e.stare !== 'masurat' && x.e.stare !== 'identificat' && !x.e.blocaje.length; });
      st.nou = numai ? [] : ch.map(function (x) { return x.e.nivel; });
      st.mesaj = numai ? [T.nume_noi, [7, 6].map(function (n) { return S.etaje.filter(function (e) { return e.nivel === n; })[0].nume; }).join(' · ')] : [numeEtaj(ch[0].e), stareEtaj(ch[0].e, f) || T.fara_date];
    }
    var total = f.ore ? umple(T.total, { h: f.ore.total.mid }) : '';
    var z = $('banda-etaje');
    z.textContent = '';
    z.classList.toggle('banda-usi', st.ecran === 'poveste');
    if (st.ecran === 'poveste') { bandaUsi(z); return; }
    var mesaj = st.mesaj || [T.cladire, U.harta_sub];
    $('banda-ce').textContent = C.acorda(mesaj[0]);
    $('banda-ore').textContent = C.acorda(mesaj[1] + (total ? ' · ' + total : ''));
    S.etaje.slice().sort(function (x, y) { return y.nivel - x.nivel; }).forEach(function (e) {
      z.appendChild(h('span', { class: 'et et-' + e.stare + (e.blocaje.length ? ' et-blocaj' : '') + (st.nou.indexOf(e.nivel) >= 0 ? ' et-nou' : ''), 'data-nivel': String(e.nivel) }));
    });
  }
  /* ---- usile clientului (pasul «poveste») */
  // scena de acum; la «ce te-a oprit», usa principala
  function scenaAcum(usi) {
    if (st.scena < usi.length) return st.scena;
    var p = CL.pierderi(a)[0];
    return p ? CL.IDS.indexOf(p.id) : usi.length - 1;
  }
  // starea in cuvinte, sub variante (nu le impinge): usa de acum, sau cea de dinainte cat inca nu ai raspuns
  function textUsaScena(k) {
    var usi = CL.usi(a), u = usi[k] && usi[k].stare ? usi[k] : usi[k - 1];
    return u && u.stare ? u.nume + ': ușa ' + CL.STARE[u.stare] : '';
  }
  // pe telefon banda ramane la aceeasi inaltime: in locul etajelor, cele 8 usi si clientul la usa de acum
  function bandaUsi(z) {
    var usi = CL.usi(a), k = scenaAcum(usi), u = usi[k], inainte = k > 0 ? usi[k - 1] : null;
    $('banda-ce').textContent = 'Ușa ' + (k + 1) + ' din ' + usi.length;
    $('banda-ore').textContent = u.stare ? CL.STARE[u.stare] : (inainte && inainte.stare ? 'ușa ' + k + ': ' + CL.STARE[inainte.stare] : CL.T.fara);
    usi.forEach(function (x, i) {
      z.appendChild(h('span', { class: 'usa usa-' + (x.stare || 'gol') + (i === k ? ' usa-acum' : ''), 'data-scena': x.id }, i === k ? h('span', { class: 'usa-om' }) : null));
    });
  }
  function actualizeaza() {
    sumar();
    if (st.cladire) {
      st.cladire.actualizeaza(S);
      var usi = st.ecran === 'poveste' ? CL.usi(a) : null;
      st.cladire.usi(usi, usi ? scenaAcum(usi) : null);
    }
    banda();
  }

  /* ---------------------------------------------------------------- salvare */
  var tSalvare = null, inAsteptare = false;
  function scrie() {
    clearTimeout(tSalvare);
    if (!inAsteptare) return;
    inAsteptare = false;
    if (F.salveaza(a)) $('subsol-salvat').textContent = U.progres_salvat.nota_footer;
  }
  function schimbat() {
    inAsteptare = true;
    clearTimeout(tSalvare);
    tSalvare = setTimeout(scrie, 150);
    actualizeaza();
  }
  function raspunde(cheie, v) { F.aplica(a, cheie, v); schimbat(); }

  /* ---------------------------------------------------------------- navigare */
  function indexPas(id) { return F.PASI.indexOf(id); }
  function idPas() {
    if (st.ecran === 'poveste') return st.scena < CL.IDS.length ? 'poveste_' + (st.scena + 1) : 'poveste_oprit';
    return st.ecran === 'act' ? 'act_' + (st.act + 1) : st.ecran;
  }
  function linkRaport() { // #r= doar daca motorul stie forma v3 ({ok, a}); altfel nu punem un link care nu se reface
    try { var c = M.codeaza(a), d = M.decodeaza(c); return d.ok && d.a ? '#r=' + c : ''; } catch (e) { return ''; }
  }
  function mergi(id, o) {
    o = o || {};
    clearTimeout(st.timer);
    if (id !== 'start' && id !== 'rezultat' && indexPas(id) < 0) id = 'start';
    st.ecran = id;
    if (id === 'act') {
      var n = (a.activitati || []).length;
      st.act = Math.max(0, Math.min(n - 1, o.act != null ? o.act : F.primaActivitate(a)));
    }
    if (id === 'poveste') {
      var r = a.poveste || {};
      var prima = CL.IDS.filter(function (x) { return !r[x]; })[0];
      var ultima = CL.complet(a) && CL.pierderi(a).length ? CL.IDS.length : CL.IDS.length - 1;
      st.scena = Math.max(0, Math.min(ultima, o.scena != null ? o.scena : (prima ? CL.IDS.indexOf(prima) : ultima)));
    }
    if (id === 'rezultat') { st.editare = false; a._gata = true; inAsteptare = true; scrie(); }
    if (o.istoric !== false) {
      try { history.pushState({ id: id, act: st.act, scena: st.scena }, '', location.pathname + location.search + (id === 'rezultat' && st.deblocat ? linkRaport() : '')); } catch (e) { /* fara history */ }
    }
    deseneaza();
    window.scrollTo(0, 0);
    var t = document.querySelector(id === 'rezultat' ? '#rezultat-zona [data-titlu]' : '#ecran [data-titlu]');
    if (t && o.focus !== false) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
    if (t && id !== 'start') { // cititorul de ecran afla intrebarea noua si pasul
      var live = $('stare-live');
      var txt = (indexPas(id) >= 0 ? $('progres-text').textContent + '. ' : '') + t.textContent;
      if (id === 'poveste') txt += '. ' + $('banda-ce').textContent + '. ' + $('banda-ore').textContent;
      live.textContent = '';
      setTimeout(function () { live.textContent = txt; }, 40);
    }
  }
  // Un pas (sau o activitate de la «act») este gata: eveniment, apoi urmatorul.
  function urmator() {
    var id = st.ecran;
    if (id === 'act') {
      var act = a.activitati || [];
      if (!F.actGata(a, act[st.act])) return;
      eveniment('diag_pas', { pas: idPas() });
      if (st.act + 1 < act.length) { mergi('act', { act: st.act + 1 }); return; }
    } else if (id === 'poveste') {
      if (st.scena < CL.IDS.length) {
        if (!(a.poveste && a.poveste[CL.IDS[st.scena]])) return;
        eveniment('diag_pas', { pas: idPas() });
        if (st.scena + 1 < CL.IDS.length) { mergi('poveste', { scena: st.scena + 1 }); return; }
        if (!F.valid('poveste', a)) { mergi('poveste', { scena: CL.complet(a) ? CL.IDS.length : null }); return; }
      } else {
        if (!F.valid('poveste', a)) return;
        eveniment('diag_pas', { pas: idPas() });
      }
    } else {
      if (!F.valid(id, a)) return;
      eveniment('diag_pas', { pas: id });
    }
    // dupa primul rezultat, o editare cere doar ce a ramas fara raspuns
    if (a._gata) { mergi(F.primulPas(a)); return; }
    var i = indexPas(id);
    mergi(i + 1 < F.PASI.length ? F.PASI[i + 1] : F.primulPas(a), { act: 0 });
  }
  function inapoi() {
    if (st.ecran === 'act' && st.act > 0) { mergi('act', { act: st.act - 1 }); return; }
    if (st.ecran === 'poveste' && st.scena > 0) { mergi('poveste', { scena: st.scena - 1 }); return; }
    if (st.editare && F.primulPas(a) === 'rezultat') { mergi('rezultat'); return; }
    var i = indexPas(st.ecran);
    if (i <= 0) { mergi('start'); return; }
    mergi(F.PASI[i - 1], { act: (a.activitati || []).length - 1, scena: CL.IDS.length });
  }
  function schimba(pas) { st.editare = true; mergi(pas, { act: 0 }); }

  /* ---------------------------------------------------------------- desenare */
  var ECRANE = { sector: ecranUnic, marime: ecranUnic, poveste: ecranPoveste, activitati: ecranActivitati, ore: ecranOre, act: ecranAct, greseli: ecranMultiplu, opriri: ecranMultiplu, vreau: ecranUnic, dorinta: ecranUnic };
  function deseneaza() {
    var id = st.ecran, i = indexPas(id), rez = id === 'rezultat';
    document.body.className = 'dg-' + (id === 'start' ? 'start' : (rez ? 'rezultat' : 'flux'));
    $('progres').hidden = i < 0;
    if (i >= 0) {
      $('progres-text').textContent = umple(T.progres, { n: i + 1, total: F.PASI.length });
      $('progres-bara').style.width = Math.round(100 * (i + 1) / F.PASI.length) + '%';
    }
    $('scena').hidden = rez;
    $('rezultat-zona').hidden = !rez;
    $('banda-mobil').hidden = i < 0;
    sertar(false);
    actualizeaza();
    var zona = $('ecran');
    zona.textContent = '';
    $('rezultat-zona').textContent = '';
    if (rez) desenezaRezultat();
    else zona.appendChild(i < 0 ? ecranStart() : ECRANE[id](id));
  }

  function antet(titlu, ajutor, eticheta) {
    return [
      h('button', { type: 'button', class: 'inapoi', onclick: inapoi }, h('span', { 'aria-hidden': 'true', text: '←' }), ' ' + U.inapoi),
      eticheta ? h('p', { class: 'q-eticheta', text: eticheta }) : null,
      h('h1', { class: 'q-titlu', 'data-titlu': '', id: 'q-titlu', text: titlu }),
      ajutor ? h('p', { class: 'q-ajutor', text: ajutor }) : null];
  }
  function deCe(text) { return text ? h('details', { class: 'de-ce' }, h('summary', { text: U.de_ce }), h('p', { text: text })) : null; }
  function butonContinua() {
    return h('button', { type: 'button', class: 'btn btn-petrol', id: 'btn-continua', onclick: urmator }, U.continua, h('span', { 'aria-hidden': 'true', text: ' →' }));
  }
  function sectiune(pas, clasa) {
    var copii = [].slice.call(arguments, 2);
    return h.apply(null, ['section', { class: 'ecran ecran-q ' + (clasa || ''), 'aria-labelledby': 'q-titlu', 'data-cheie': pas }].concat(copii));
  }
  function cheieTasta(n) { return n < 9 ? String(n + 1) : (n === 9 ? '0' : ''); }
  function optiune(tip, nume, o, n, bifat, onChange) {
    var id = 'o-' + nume + '-' + n;
    var inp = h('input', { type: tip, name: nume, id: id, value: o.v, class: 'opt-in', checked: bifat ? 'checked' : null });
    inp.addEventListener('change', function () { onChange(o.v, inp.checked); });
    return h('label', { class: 'opt' + (bifat ? ' opt-sel' : '') + (tip === 'checkbox' ? ' opt-multi' : ''), for: id }, inp,
      h('span', { class: 'opt-tasta', 'aria-hidden': 'true', text: cheieTasta(n) }),
      h('span', { class: 'opt-text' }, h('span', { class: 'opt-et', text: o.eticheta }), o.detaliu ? h('span', { class: 'opt-det', text: o.detaliu }) : null),
      h('span', { class: 'opt-bifa', 'aria-hidden': 'true' }));
  }
  function marcheaza(grup, ales) { // ales(valoare) -> bool
    grup.querySelectorAll('.opt').forEach(function (lb) { var inp = lb.querySelector('input'); inp.checked = ales(inp.value); lb.classList.toggle('opt-sel', inp.checked); });
  }
  // un grup cu o singura alegere, in interiorul unui ecran cu mai multe intrebari
  function grupRadio(nume, etId, optiuni, ales, onAlege) {
    var grup = h('div', { class: 'opt-lista opt-compact', role: 'radiogroup', 'aria-labelledby': etId });
    optiuni.forEach(function (o, n) {
      grup.appendChild(optiune('radio', nume, o, n, ales === o.v, function (v) {
        marcheaza(grup, function (x) { return x === v; });
        onAlege(v);
      }));
    });
    return grup;
  }

  /* ---- start */
  function ecranStart() {
    var H = C.hero;
    var salvat = F.incarca();
    var sec = h('section', { class: 'ecran ecran-start', 'aria-labelledby': 'q-titlu' },
      h('h1', { class: 'start-titlu', id: 'q-titlu', 'data-titlu': '', text: H.titlu }),
      h('p', { class: 'start-sub', text: H.subtitlu }),
      h('div', { class: 'start-actiune' },
        h('button', { type: 'button', class: 'btn btn-coral btn-mare', id: 'btn-start', onclick: pornire }, H.buton, h('span', { 'aria-hidden': 'true', text: ' →' }))),
      h('p', { class: 'start-nota', text: H.sub_buton }),
      h('ol', { class: 'start-pasi' }, U.start.pasi.map(function (p, n) { return h('li', null, h('span', { class: 'pas-nr', 'aria-hidden': 'true', text: String(n + 1) }), h('span', { text: p })); })),
      h('p', { class: 'start-estimare', text: H.nota }));
    if (salvat && salvat.sector) {
      var goleste = function () { F.sterge(); reseteaza(); mergi('start', { istoric: false, focus: false }); };
      sec.insertBefore(h('div', { class: 'salvat', role: 'region', 'aria-label': U.progres_salvat.titlu },
        h('p', { class: 'salvat-titlu', text: U.progres_salvat.titlu }),
        h('p', { class: 'salvat-text', text: U.progres_salvat.text }),
        h('div', { class: 'salvat-butoane' },
          h('button', { type: 'button', class: 'btn btn-petrol', id: 'btn-continua-salvat', onclick: function () { a = salvat; mergi(F.primulPas(a)); } }, U.progres_salvat.continua),
          h('button', { type: 'button', class: 'btn btn-line', id: 'btn-capat', onclick: goleste }, U.progres_salvat.capat),
          h('button', { type: 'button', class: 'text-buton', id: 'btn-sterge', onclick: function () { goleste(); $('subsol-salvat').textContent = U.progres_salvat.sters; } }, U.progres_salvat.sterge))),
        sec.querySelector('.start-actiune'));
    }
    return sec;
  }
  function reseteaza() { // si cladirea din banda porneste de la zero
    clearTimeout(tSalvare); inAsteptare = false;
    a = {}; st.deblocat = false; st.nume = ''; st.editare = false; st.rezultatVazut = false; st.act = 0; st.semne = null; st.nou = []; st.mesaj = null;
  }
  function pornire() {
    if (F.incarca()) { F.sterge(); }
    reseteaza();
    eveniment('diag_start', {});
    mergi('sector');
  }

  /* ---- o singura alegere: domeniu, echipa, vreau, dorinta */
  function ecranUnic(pas) {
    var d, cheie = pas;
    if (pas === 'sector') d = F.descriere({ tip: 'domenii' }, {});
    else if (pas === 'marime') d = F.descriere({ tip: 'q', cheie: 'marime' }, a);
    else if (pas === 'vreau') d = { titlu: T.q_vreau, ajutor: T.aj_vreau, optiuni: F.VREAU.map(function (v) { return { v: v, eticheta: T.vreau[v] }; }) };
    else d = { titlu: T.q_dorinta, ajutor: T.aj_dorinta, optiuni: F.DORINTE.map(function (v) { return { v: v, eticheta: T.dorinta[v] }; }) };
    var grup = h('div', { class: 'opt-lista' + (d.optiuni.length > 7 ? ' opt-2col' : ''), role: 'radiogroup', 'aria-labelledby': 'q-titlu' });
    var libBloc = null, camp = null, buton = null;
    if (pas === 'vreau') { // «altceva» nu trece singur mai departe: are un camp optional si «Continua»
      camp = h('input', { type: 'text', id: 'f-vreau', class: 'camp-in', maxlength: String(F.VREAU_MAX), autocomplete: 'off', value: a.vreau_alt || null, 'aria-describedby': 'd-vreau' });
      camp.addEventListener('input', function () { raspunde('vreau_alt', camp.value); });
      buton = butonContinua();
      libBloc = h('div', { class: 'alta-bloc' }, h('label', { for: 'f-vreau', class: 'alta-et', text: T.vreau.altceva }), camp,
        h('p', { class: 'alta-ajutor', id: 'd-vreau', text: T.vreau_nota }));
      libBloc.hidden = buton.hidden = a.vreau !== 'altceva';
    }
    var alege = function (v) {
      raspunde(cheie, v);
      marcheaza(grup, function (x) { return x === v; });
      clearTimeout(st.timer);
      if (libBloc) {
        libBloc.hidden = buton.hidden = v !== 'altceva';
        if (v === 'altceva') { camp.focus(); return; }
        camp.value = '';
      }
      st.timer = setTimeout(urmator, reduse ? 80 : 260);
    };
    d.optiuni.forEach(function (o, n) {
      var lb = optiune('radio', 'q-' + cheie, o, n, a[cheie] === o.v, alege);
      var inp = lb.querySelector('input');
      if (inp.checked) inp.addEventListener('click', function () { alege(o.v); }); // realegerea aceluiasi raspuns merge inainte
      grup.appendChild(lb);
    });
    return sectiune(pas, '', antet(d.titlu, d.ajutor), grup, libBloc, deCe(d.de_ce), h('div', { class: 'q-nav' }, buton, h('p', { class: 'taste', text: U.taste })));
  }

  /* ---- povestea clientului: o scena pe ecran, o atingere duce la urmatoarea; apoi, daca e cazul, «ce te-a oprit» */
  function ecranPoveste(pas) {
    var oprit = st.scena >= CL.IDS.length, k = st.scena;
    var s = oprit ? null : CL.lista(a.sector, a.marime)[k];
    var nume = oprit ? 'q-oprit' : 'q-scena-' + s.id;
    var ales = oprit ? a.oprit : a.poveste && a.poveste[s.id];
    var optiuni = oprit ? Object.keys(CL.OPRIT).map(function (v) { return { v: v, eticheta: CL.OPRIT[v] }; }) : s.variante;
    var grup = h('div', { class: 'opt-lista', role: 'radiogroup', 'aria-labelledby': 'q-titlu' });
    var stare = h('p', { class: 'q-usa', text: oprit ? '' : textUsaScena(k) });
    var alege = function (v) {
      if (oprit) raspunde('oprit', v); else raspunde('scena', { id: s.id, v: v });
      marcheaza(grup, function (x) { return x === v; });
      if (!oprit) stare.textContent = textUsaScena(k);
      clearTimeout(st.timer);
      st.timer = setTimeout(urmator, reduse ? 80 : 420);
    };
    optiuni.forEach(function (o, n) {
      var lb = optiune('radio', nume, o, n, ales === o.v, alege);
      var inp = lb.querySelector('input');
      if (inp.checked) inp.addEventListener('click', function () { alege(o.v); });
      grup.appendChild(lb);
    });
    var sec = sectiune(pas, 'ecran-poveste', antet(oprit ? CL.T.oprit : s.titlu, '', CL.T.serie + (oprit ? '' : ' · ' + (k + 1) + ' din ' + CL.IDS.length)),
      grup, stare, h('div', { class: 'q-nav' }, h('p', { class: 'taste', text: U.taste })));
    sec.setAttribute('data-scena', oprit ? 'oprit' : s.id);
    return sec;
  }

  /* ---- activitati: cele ale domeniului, «Alte activitati» si una scrisa liber; cel mult 4 */
  function ecranActivitati(pas) {
    var lst = F.activitatiSector(a.sector), max = F.MAX_ACTIVITATI;
    function opt(id) { return { v: id, eticheta: F.procesIn(id, a.sector).nume }; }
    var principale = lst.din_sector.map(opt).concat([{ v: 'alta', eticheta: T.alta }]);
    var alte = lst.alte.map(opt);
    var cur = function () { return a.activitati || []; };
    var buton = butonContinua(), contor = h('p', { class: 'q-contor', 'aria-live': 'polite' });
    var grup = h('div', { class: 'opt-lista opt-2col', role: 'group', 'aria-labelledby': 'q-titlu' });
    var grupAlte = h('div', { class: 'opt-lista opt-2col', role: 'group', 'aria-label': T.alte, id: 'alte-munci' });
    var camp = h('input', { type: 'text', id: 'f-alta', class: 'camp-in', maxlength: '60', autocomplete: 'off', placeholder: U.procese.alta_ph, value: a.alta || null, 'aria-describedby': 'd-alta' });
    camp.addEventListener('input', function () { raspunde('alta', camp.value); });
    var altaBloc = h('div', { class: 'alta-bloc' }, h('label', { for: 'f-alta', class: 'alta-et', text: U.procese.alta_et }), camp,
      h('p', { class: 'alta-ajutor', id: 'd-alta', text: U.procese.alta_ajutor }));
    function reface() {
      var l = cur(), plin = l.length >= max;
      [grup, grupAlte].forEach(function (g) {
        marcheaza(g, function (v) { return l.indexOf(v) >= 0; });
        g.querySelectorAll('.opt').forEach(function (lb) { var inp = lb.querySelector('input'); inp.disabled = plin && !inp.checked; lb.classList.toggle('opt-dez', inp.disabled); });
      });
      altaBloc.hidden = l.indexOf('alta') < 0;
      if (altaBloc.hidden) camp.value = '';
      contor.textContent = !l.length ? '' : umple(plin ? U.procese.maxim : U.procese.contor, { n: l.length, max: max });
      buton.disabled = !F.valid('activitati', a);
    }
    function alege(v, bifat) { raspunde('activitati', F.comuta(cur(), v, bifat, max)); reface(); }
    principale.forEach(function (o, n) { grup.appendChild(optiune('checkbox', 'q-activitati', o, n, false, alege)); });
    alte.forEach(function (o, n) { grupAlte.appendChild(optiune('checkbox', 'q-activitati', o, principale.length + n, false, alege)); });
    grupAlte.hidden = !alte.some(function (o) { return cur().indexOf(o.v) >= 0; });
    var bAlte = h('button', { type: 'button', class: 'text-buton alte-buton', id: 'btn-alte', 'aria-controls': 'alte-munci', 'aria-expanded': String(!grupAlte.hidden), onclick: function () {
      grupAlte.hidden = !grupAlte.hidden;
      bAlte.setAttribute('aria-expanded', String(!grupAlte.hidden));
      bAlte.textContent = grupAlte.hidden ? T.alte : T.alte_inchide;
    } }, grupAlte.hidden ? T.alte : T.alte_inchide);
    var s = sectiune(pas, 'ecran-procese', antet(T.q_activitati, U.scurt.aj_activitati), grup, altaBloc,
      alte.length ? h('div', { class: 'alte-bloc' }, bAlte, grupAlte) : null,
      deCe(U.scurt.de_ce_activitate), h('div', { class: 'q-nav q-nav-lipit' }, contor, h('p', { class: 'taste', text: U.taste }), buton));
    reface();
    return s;
  }

  /* ---- ore pe saptamana: interval, cifra exacta sau «Nu stiu» */
  function ecranOre(pas) {
    var d = F.descriere({ tip: 'ore' }, a), buton = butonContinua();
    function gata() { buton.disabled = !F.valid('ore', a); }
    var blocuri = d.blocuri.map(function (b, k) {
      var v = a.ore_act && a.ore_act[b.id];
      var exact = v && typeof v === 'object';
      var opts = b.optiuni.concat([{ v: 'x', eticheta: T.ore_exact }, { v: 'nustiu', eticheta: T.nu_stiu }]);
      var inp = h('input', { type: 'number', id: 'exact-' + k, class: 'camp-in camp-ore', inputmode: 'decimal', min: '0.5', max: String(F.ORE_MAX), step: 'any', value: exact ? String(v.x) : null });
      var zona = h('div', { class: 'exact', hidden: !exact }, h('label', { for: 'exact-' + k, text: umple(T.ore_exact_et, { max: F.ORE_MAX }) }), inp);
      function scrieExact() {
        var n = parseFloat(String(inp.value).replace(',', '.'));
        var val = { x: n };
        raspunde('ore_act', { id: b.id, v: F.oreValide(val) ? val : null });
        gata();
      }
      inp.addEventListener('input', scrieExact);
      var grup = grupRadio('q-ore-' + b.id, 'ore-' + k, opts, exact ? 'x' : v, function (ales) {
        zona.hidden = ales !== 'x';
        if (ales === 'x') { scrieExact(); inp.focus(); return; }
        raspunde('ore_act', { id: b.id, v: ales });
        gata();
      });
      grup.classList.add('ore-optiuni');
      return h('div', { class: 'combo-bloc ore-bloc', 'data-activitate': b.id }, h('h2', { class: 'combo-et', id: 'ore-' + k, text: numeActivitate(b.id) }), grup, zona);
    });
    gata();
    return sectiune(pas, 'ecran-ore', antet(d.titlu, a.marime === '1' ? T.ore_solo : d.ajutor), blocuri, deCe(d.de_ce),
      h('div', { class: 'q-nav q-nav-lipit' }, h('p', { class: 'taste', text: U.taste }), buton));
  }

  /* ---- «act»: activitatile pe rand, cine o face si cum se face azi (solo: doar cum) */
  function ecranAct(pas) {
    var act = a.activitati || [], id = act[st.act], solo = a.marime === '1';
    var buton = butonContinua();
    function gata() { buton.disabled = !F.actGata(a, id); }
    function lista(o) { return Object.keys(o).map(function (v) { return { v: v, eticheta: o[v] }; }); }
    function bloc(cheie, titlu, optiuni, ales, onAlege) {
      var etId = 'act-' + cheie;
      return h('div', { class: 'combo-bloc act-bloc', 'data-bloc': cheie }, h('h2', { class: 'combo-et', id: etId, text: titlu }),
        grupRadio('q-' + cheie, etId, optiuni, ales, onAlege));
    }
    var pondere = null;
    if (!solo) {
      var pv = a.pondere_act && a.pondere_act[id];
      var ordine = ['0.25', '0.5', '0.75', 'nustiu'].map(function (v) { return { v: v, eticheta: T.pondere[v] }; });
      pondere = bloc('pondere', T.act_pondere, ordine, pv == null ? null : String(pv), function (v) {
        raspunde('pondere_act', { id: id, v: v === 'nustiu' ? v : Number(v) });
        gata();
      });
      pondere.hidden = !(a.cine_act && a.cine_act[id] === 'amandoi');
    }
    var cine = solo ? null : bloc('cine', T.act_cine, lista(T.cine), a.cine_act && a.cine_act[id], function (v) {
      raspunde('cine_act', { id: id, v: v });
      pondere.hidden = v !== 'amandoi';
      if (v !== 'amandoi') marcheaza(pondere, function () { return false; });
      gata();
    });
    var mod = bloc('mod', T.act_mod, lista(T.mod), a.mod_act && a.mod_act[id], function (v) { raspunde('mod_act', { id: id, v: v }); gata(); });
    gata();
    var s = sectiune(pas, 'ecran-act', antet(numeActivitate(id), '', umple(T.act_eticheta, { n: st.act + 1, total: act.length })),
      st.act === 0 ? h('p', { class: 'q-memento', text: T.memento }) : null,
      cine, pondere, mod, h('div', { class: 'q-nav q-nav-lipit' }, h('p', { class: 'taste', text: U.taste }), buton));
    s.setAttribute('data-activitate', id);
    return s;
  }

  /* ---- alegere multipla: greseli, opriri */
  function ecranMultiplu(pas) {
    var d = F.descriere({ tip: pas }, a), cheie = d.cheie, buton = butonContinua();
    var grup = h('div', { class: 'opt-lista' + (d.optiuni.length > 7 ? ' opt-2col' : ''), role: 'group', 'aria-labelledby': 'q-titlu' });
    function reface() {
      var l = a[cheie] || [];
      marcheaza(grup, function (v) { return l.indexOf(v) >= 0; });
      buton.disabled = !F.valid(pas, a);
    }
    d.optiuni.forEach(function (o, n) {
      grup.appendChild(optiune('checkbox', 'q-' + cheie, o, n, false, function (v, bifat) { raspunde(cheie, F.comuta(a[cheie], v, bifat)); reface(); }));
    });
    reface();
    return sectiune(pas, '', antet(d.titlu, d.ajutor), grup, deCe(d.de_ce),
      h('div', { class: 'q-nav q-nav-lipit' }, h('p', { class: 'taste', text: U.taste }), buton));
  }

  /* ---------------------------------------------------------------- rezultat: legatura */
  function desenezaRezultat() {
    var zona = $('rezultat-zona');
    if (!st.rezultatVazut) { st.rezultatVazut = true; eveniment('diag_rezultat', { parte: '1' }); }
    var ctx = {
      a: a, S: S, deblocat: st.deblocat, nume: st.nume, eveniment: eveniment,
      onLead: function (lead) { // ecranul se redeseneaza singur; aici doar tinem minte si punem linkul
        st.deblocat = ctx.deblocat = true; st.nume = (lead && lead.nume) || '';
        eveniment('diag_deblocat', {});
        try { history.replaceState({ id: 'rezultat' }, '', location.pathname + location.search + linkRaport()); } catch (e) { /* fara history */ }
      },
      onDiscutie: function () { eveniment('diag_discutie_ceruta', {}); },
      schimba: schimba,
      reia: function () { F.sterge(); reseteaza(); mergi('start'); }
    };
    DG.rezultat.deseneaza(zona, ctx);
    // link v1: raspunsurile care nu existau atunci raman goale, iar omul afla asta
    if (a.link_vechi) zona.insertBefore(h('p', { class: 'avertizare link-vechi', id: 'rez-link-vechi', role: 'status', text: T.link_vechi }), zona.firstChild);
  }

  /* ---------------------------------------------------------------- tastatura */
  document.addEventListener('keydown', function (ev) {
    if (ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === 'Escape' && st.sertar) { sertar(false); $('btn-cladire').focus(); return; }
    if (indexPas(st.ecran) < 0) return;
    var t = ev.target;
    if (t && t.closest && t.closest('.banda-mobil, .panou')) return;
    var inCamp = t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && /text|number|email|tel/.test(t.type)) || t.isContentEditable);
    if (ev.key === 'Enter') {
      if (!inCamp && t && /^(BUTTON|A|SUMMARY)$/.test(t.tagName)) return;
      var b = $('btn-continua');
      if (b && !b.disabled && !b.hidden) { ev.preventDefault(); urmator(); }
      return;
    }
    if (inCamp || !/^[0-9]$/.test(ev.key)) return;
    var sec = document.querySelector('#ecran .ecran-q');
    if (!sec) return;
    var n = ev.key === '0' ? 9 : Number(ev.key) - 1;
    var blocuri = [].slice.call(sec.querySelectorAll('.combo-bloc')).filter(function (x) { return !x.hidden; });
    var tinta = (blocuri.filter(function (x) { return !x.querySelector('input:checked'); })[0] || blocuri[0] || sec).querySelectorAll('.opt-in')[n];
    if (tinta && !tinta.disabled && !tinta.closest('[hidden]')) { ev.preventDefault(); tinta.click(); }
  });

  /* ---------------------------------------------------------------- abandon, istoric, pornire */
  window.addEventListener('pagehide', function () {
    scrie(); // raspunsul dat chiar inainte de inchidere nu se pierde
    if (indexPas(st.ecran) >= 0) eveniment('diag_abandon_punct', { pas: idPas() });
  });
  window.addEventListener('popstate', function (ev) {
    var s = ev.state;
    if (!s || !s.id) return;
    var id = s.id;
    // nu sarim peste un pas fara raspuns (de exemplu dupa schimbarea domeniului)
    var p = F.primulPas(a);
    if (p !== 'rezultat' && !(id === 'rezultat' && a._gata) && (id === 'rezultat' || indexPas(id) > indexPas(p))) id = p;
    mergi(id, { istoric: false, act: s.act, scena: s.scena });
  });

  function init() {
    var bt = $('banda-test');
    if (K.MOD === 'test') bt.textContent = U.banda_test; else bt.hidden = true;
    document.title = 'Diagnostic gratuit pentru firma ta - ' + U.marca;
    $('subsol-text').textContent = U.subsol.estimare;
    $('panou').setAttribute('aria-label', T.cladire);
    document.querySelector('.sari').textContent = U.sari;
    $('btn-cladire').addEventListener('click', function () { sertar(!st.sertar); });
    cladireNoua();
    if (mqMobil.addEventListener) mqMobil.addEventListener('change', function () { cladireNoua(); });

    var m = /^#r=([A-Za-z0-9_-]+)$/.exec(location.hash || '');
    var dec = m ? M.decodeaza(m[1]) : null; // v1 si v2: motor.js da `a` fara sa completeze ce lipseste
    if (dec && dec.ok && dec.a && dec.a.sector) { // un cod fara domeniu nu reface nimic
      a = dec.a; a._gata = true; st.deblocat = true; st.ecran = 'rezultat';
      history.replaceState({ id: 'rezultat' }, '', location.pathname + location.search + location.hash);
      eveniment('diag_raport_deschis', { din: 'link' });
      deseneaza();
      return;
    }
    history.replaceState({ id: 'start' }, '', location.pathname + location.search);
    deseneaza();
    if (m) $('ecran').insertBefore(h('p', { class: 'avertizare', role: 'alert', text: U.link_invalid }), $('ecran').firstChild);
  }
  window.DG.app = {
    stare: function () { return { ecran: st.ecran, act: st.act, a: JSON.parse(JSON.stringify(a)), S: S, deblocat: st.deblocat }; },
    seteaza: function (nou) { a = nou; }
  };
  // la sanatate, textele de pe ecran spun «pacienți» (ecranul de domenii ramane cum e)
  function pacientiPeEcran() {
    if (!a || a.sector !== 'sanatate' || st.ecran === 'sector') return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) continue;
      var t = C.pacienti(n.nodeValue);
      if (t !== n.nodeValue) n.nodeValue = t;
    }
  }
  new MutationObserver(pacientiPeEcran).observe(document.body, { childList: true, subtree: true, characterData: true });
  init();
})();
