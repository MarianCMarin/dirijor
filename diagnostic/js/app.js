/* app.js - diagnostic.html: fluxul intrebarilor, harta vie, progresul salvat si trecerea la rezultat.
   Un ecran = o intrebare. Alegerea unica avanseaza singura, alegerea multipla are buton. Tastele 1-9 aleg, Enter continua.
   Raspunsurile brute sunt in `a` (valorile `v` din continut); flux.js le converteste pentru motor. */
(function () {
  'use strict';
  var C = DG.continut, U = C.ui, K = DG.config, F = DG.flux, M = DG.motor, Hm = DG.harta;
  var Q = C.intrebari;
  var reduse = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var a = {};
  var st = { ecran: 'start', rez: null, r: null, deblocat: false, hartaPanou: null, hartaMini: null, timer: null, istoric: true, deLaLink: false, rezultatVazut: false, inapoiLaRezultat: false, precis: { deschis: false }, barMax: 0, totalMax: 0 };
  var $ = function (id) { return document.getElementById(id); };

  /* ---------------------------------------------------------------- utilitare DOM */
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
      if (Array.isArray(c)) c.forEach(function (x) { if (x != null && x !== false) e.appendChild(typeof x === 'string' ? document.createTextNode(C.acorda(x)) : x); });
      else e.appendChild(typeof c === 'string' ? document.createTextNode(C.acorda(c)) : c);
    }
    return e;
  }
  function umple(t, v) { return C.umple(t, v); }
  function fmt(n, zec) {
    zec = zec == null ? 0 : zec;
    var s = Number(n).toLocaleString('ro-RO', { minimumFractionDigits: zec, maximumFractionDigits: zec });
    return s;
  }
  function ore1(n) { // 6,5 | 12 | 0,4
    var x = Math.round(n * 10) / 10;
    return fmt(x, x % 1 === 0 ? 0 : 1);
  }
  function eveniment(nume, date) {
    // doar pasul si marcaje de stare: niciun raspuns financiar, nicio dată personală
    try { if (typeof window.masurare === 'function') window.masurare(nume, date || {}); } catch (e) { /* masurare indisponibila */ }
  }
  function esteVal(x) { return x !== undefined && x !== null; }
  // aceeasi rotunjire ca pe pagina de rezultat
  function rot(x) { return DG.rezultat && DG.rezultat.rotOre ? DG.rezultat.rotOre(x) : Math.round(x); }

  /* ---------------------------------------------------------------- stare */
  function rezultatCurent() { return M.calculeaza(F.catreR(a)); }
  function necesitaVerificare(rez) {
    if (a._ok) return false;
    if (!(a.procese && a.procese.some(function (x) { return x !== 'niciunul'; }))) return false;
    return verificari(rez).length > 0;
  }
  function verificari(rez) {
    var out = [];
    var P = C.conectori.avertisment_ore_nerealiste;
    if (rez.plafon && rez.plafon.avertisment) out.push({ tip: 'ore', procese: rez.plafon.procese_mari || [] });
    (rez.avertismente || []).forEach(function (w) {
      if (w.cheie === 'posibila_suprapunere' && w.perechea) out.push({ tip: 'suprapunere', perechea: w.perechea });
    });
    if (!out.some(function (x) { return x.tip === 'ore'; })) {
      var mari = (rez.procese || []).filter(function (p) { return p.ore_declarate_sapt && p.ore_declarate_sapt.mid * F.SAPT_LUNA > P.prag_ore_proces_luna && p.id !== 'k_coordonare'; });
      if (mari.length) out.push({ tip: 'ore', procese: mari.map(function (p) { return p.id; }) });
    }
    return out;
  }
  var lista = function () {
    if (!a._p2) return F.ecraneScurt(a);
    var rez = null;
    var cu = a.procese && a.procese.some(function (x) { return x !== 'niciunul'; });
    var ver = false;
    if (cu && !a._ok && (st.ecran === 'verificare' || st.ecran === 'rezultat' || raspunsuriGata())) { rez = rezultatCurent(); ver = verificari(rez).length > 0; }
    if (st.ecran === 'verificare') ver = true;
    return F.ecraneDetalii(a, { verificare: ver });
  };
  function raspunsuriGata() { return esteVal(a.scop); }

  function raspuns(e) {
    if (e.tip === 'ore') return (a.activitati || []).length > 0 && a.activitati.every(function (id) { return !!(a.ore_act && a.ore_act[id]); });
    if (e.tip === 'q' || e.tip === 'domenii' || e.tip === 'activitati' || e.tip === 'opriri' || e.tip === 'greseli') {
      var v = a[e.cheie];
      if (Array.isArray(v)) return v.length > 0;
      return esteVal(v);
    }
    if (e.tip === 'proces') {
      var d = a.det && a.det[e.proces];
      return !!(d && d.vol && d.mod && (a.marime === '1' || d.cine));
    }
    if (e.tip === 'top') return Array.isArray(a.top) && a.top.length >= 1 && a.top.length <= F.MAX_MASURATE;
    if (e.tip === 'combo') {
      return e.cheii.every(function (ch, k) {
        if (!F.conditieBloc(e, k, a)) return true;
        var v = a[ch];
        return Array.isArray(v) ? v.length > 0 : esteVal(v);
      });
    }
    return true;
  }
  function primulNeraspuns() {
    if (a._salvat && !a._p2) return 'salvat';
    var l = lista();
    for (var i = 1; i < l.length; i++) {
      var e = l[i];
      if (F.INTREBARE[e.tip] && !raspuns(e)) return e.id;
    }
    return a._p2 ? 'rezultat' : (a._salvat ? 'salvat' : 'scurt');
  }

  /* ---------------------------------------------------------------- navigare */
  function indexDe(l, id) { for (var i = 0; i < l.length; i++) if (l[i].id === id) return i; return -1; }
  function mergi(id, optiuni) {
    optiuni = optiuni || {};
    clearTimeout(st.timer);
    var l = lista();
    var i = indexDe(l, id);
    if (i < 0) { id = 'start'; i = 0; }
    if (id === 'scurt' && st.deblocat) { id = 'salvat'; i = indexDe(l, id); }
    var anterior = st.ecran;
    st.ecran = id;
    if (optiuni.istoric !== false) {
      try { history.pushState({ id: id }, '', location.pathname + location.search + (id === 'rezultat' && st.deblocat && st.r ? '#r=' + M.codeaza(st.r) : '')); } catch (e) { /* fara history */ }
    }
    deseneaza(l[i], l, i);
    if (anterior !== id) {
      if (F.INTREBARE[l[i].tip] || id === 'interludiu' || id === 'verificare') eveniment('diag_pas', { pas: etapa(id) });
    }
    window.scrollTo(0, 0);
    var t = document.querySelector('#ecran [data-titlu]') || (id === 'rezultat' ? $('rezultat-zona').querySelector('[data-titlu]') : null);
    if (t && optiuni.focus !== false) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
    // dupa avansarea automata, cititorul de ecran afla intrebarea noua si pasul
    if (t && id !== 'start') {
      var live = $('stare-live');
      if (live) {
        var pasTxt = (!$('progres').hidden && $('progres-text')) ? ($('progres-text').textContent + '. ') : '';
        live.textContent = '';
        setTimeout(function () { live.textContent = pasTxt + t.textContent; }, 40);
      }
    }
  }
  // numele etapelor in masurare: p1_* sunt cele 6 intrebari, p2_* intrebarile optionale
  var ETAPE_P1 = { sector: 'p1_domeniu', marime: 'p1_echipa', activitati: 'p1_activitate', greseli: 'p1_greseli', opriri: 'p1_opriri', ore: 'p1_ore' };
  function etapa(id) { return a._p2 ? 'p2_' + id : (ETAPE_P1[id] || id); }
  function urmator() {
    if (st.inapoiLaRezultat && st.ecran !== 'rezultat') { st.inapoiLaRezultat = false; mergi('rezultat'); return; }
    var l = lista();
    var i = indexDe(l, st.ecran);
    var n = l[Math.min(l.length - 1, i + 1)];
    if (n) mergi(n.id);
  }
  function inapoi() {
    if (st.inapoiLaRezultat) { st.inapoiLaRezultat = false; mergi('rezultat'); return; }
    var l = lista();
    var i = indexDe(l, st.ecran);
    if (i <= 0) return;
    mergi(l[i - 1].id);
  }

  /* ---------------------------------------------------------------- cadru: bara, progres, panou, banda */
  function cadru(l, i) {
    var e = l[i];
    var intrebare = !!F.INTREBARE[e.tip];
    var lat = e.tip === 'rezultat' || e.tip === 'scurt' || e.tip === 'salvat';
    document.body.className = 'dg-' + (e.tip === 'start' ? 'start' : (lat ? 'rezultat' : 'flux')) + (e.tip === 'interludiu' ? ' dg-interludiu' : '');
    var p = F.pozitie(l, e.id);
    if (F.bifate(a).length > F.MAX_MASURATE && !F.masurate(a).length) p.total += F.MAX_MASURATE; // activitati inca nealese: socotim 4 ecrane
    // totalul ramane stabil («circa 15»), iar bara nu se intoarce niciodata
    if (e.tip === 'start') { st.barMax = 0; st.totalMax = 0; }
    st.totalMax = Math.max(st.totalMax || 0, F.TOTAL_ESTIMAT, p.total);
    function bara(n) { st.barMax = Math.max(st.barMax || 0, Math.round(100 * n / st.totalMax)); $('progres-bara').style.width = st.barMax + '%'; }
    var progres = $('progres');
    if (intrebare && !a._p2) {
      progres.hidden = false;
      $('progres-text').textContent = umple(U.scurt.progres, { n: i, total: 6 });
      $('progres-bara').style.width = Math.round(100 * i / 6) + '%';
    } else if (intrebare) {
      progres.hidden = false;
      $('progres-text').textContent = umple(U.progres, { n: p.n, total: st.totalMax });
      bara(p.n);
    } else if (e.tip === 'interludiu' || e.tip === 'verificare') {
      progres.hidden = false;
      var n = F.numaraIntrebari(l.slice(0, i));
      $('progres-text').textContent = umple(U.progres_scurt, { n: n, total: st.totalMax });
      bara(n);
    } else progres.hidden = true;
    $('panou').hidden = lat;
    $('scena').hidden = lat;
    $('rezultat-zona').hidden = !lat;
    $('banda-mobil').hidden = (e.tip === 'start' || lat || e.tip === 'interludiu');
    actualizeazaHarta(e);
  }
  function actualizeazaHarta(e) {
    var rez = rezultatCurent();
    var stare = Hm.dinRezultat(rez);
    var exemplu = !!(e && e.tip === 'start');
    $('panou-exemplu').hidden = !exemplu;
    $('panou-exemplu').textContent = U.harta_exemplu;
    $('panou-sub').textContent = exemplu ? U.harta_sub_exemplu : U.harta_sub;
    if (exemplu) {
      stare = Hm.exemplu();
      st.hartaPanou.actualizeaza(stare, 'azi');
      var dsc = $('panou-harta').querySelector('desc');
      if (dsc) dsc.textContent = U.harta_exemplu_alt + ' ' + dsc.textContent;
      $('panou-ore').textContent = '';
      $('panou-ore').appendChild(h('p', { class: 'panou-det', text: U.harta_exemplu_nota }));
      $('panou-ore').parentNode.setAttribute('data-ore', '1');
      if (st.hartaMini) st.hartaMini.actualizeaza(Hm.dinRezultat(rez));
      return;
    }
    if (st.hartaPanou) st.hartaPanou.actualizeaza(stare, 'azi');
    if (st.hartaMini) st.hartaMini.actualizeaza(stare);
    var tot = rez.totaluri.consumat.ore_luna.mid;
    var eu = rez.totaluri.consumat.ore_luna.eu;
    var ech = rez.totaluri.consumat.ore_luna.echipa;
    var $o = $('panou-ore');
    $o.textContent = '';
    if (tot > 0.5) {
      $o.appendChild(h('p', { class: 'panou-cifra' }, h('span', { class: 'panou-nr', text: '≈ ' + fmt(rot(tot)) }), h('span', { class: 'panou-un', text: ' ' + C.unitate(tot, 'ore') + ' pe lună' })));
      if (a.marime !== '1' && ech > 0.5) {
        $o.appendChild(h('div', { class: 'panou-impartire', 'aria-hidden': 'true' }, h('span', { class: 'imp-eu', style: 'flex:' + eu.toFixed(2) }), h('span', { class: 'imp-ech', style: 'flex:' + ech.toFixed(2) })));
        $o.appendChild(h('p', { class: 'panou-det', text: fmt(rot(eu)) + ' ' + U.rezultat.impartire_tu + ' · ' + fmt(rot(ech)) + ' ' + U.rezultat.impartire_echipa }));
      }
      $('banda-ore').textContent = '≈ ' + fmt(rot(tot)) + ' ' + C.unitate(tot, 'ore') + ' pe lună';
    } else {
      $('banda-ore').textContent = U.harta_titlu;
    }
    $o.parentNode.setAttribute('data-ore', tot > 0.5 ? '1' : '0');
  }

  /* ---------------------------------------------------------------- desenare ecrane */
  function deseneaza(e, l, i) {
    cadru(l, i);
    var zona = $('ecran');
    if (e.tip === 'rezultat') { zona.textContent = ''; desenezaRezultat(); return; }
    if (e.tip === 'scurt') { zona.textContent = ''; desenezaScurt(); return; }
    if (e.tip === 'salvat') { zona.textContent = ''; desenezaSalvat(); return; }
    zona.textContent = '';
    var el;
    if (e.tip === 'start') el = ecranStart();
    else if (e.tip === 'proces') el = ecranProces(e, l, i);
    else if (e.tip === 'interludiu') el = ecranInterludiu(l, i);
    else if (e.tip === 'verificare') el = ecranVerificare(l, i);
    else if (e.tip === 'ore') el = ecranOre(e, F.descriere(e, a), l, i);
    else if (e.tip === 'top') el = ecranTop(e, F.descriere(e, a), l, i);
    else if (e.tip === 'combo') el = ecranCombo(e, F.descriere(e, a), l, i);
    else {
      var d = F.descriere(e, a);
      el = d.tip === 'multiplu' ? ecranMultiplu(e, d, l, i) : ecranUnic(e, d, l, i);
    }
    zona.appendChild(el);
  }

  function butonInapoi(l, i) {
    if (i <= 0) return null;
    return h('button', { type: 'button', class: 'inapoi', onclick: inapoi }, h('span', { 'aria-hidden': 'true', text: '←' }), ' ' + U.inapoi);
  }
  function deCe(text) {
    return h('details', { class: 'de-ce' }, h('summary', { text: U.de_ce }), h('p', { text: text }));
  }
  function antet(titlu, ajutor, l, i) {
    return [butonInapoi(l, i),
      h('h1', { class: 'q-titlu', 'data-titlu': '', id: 'q-titlu', text: titlu }),
      ajutor ? h('p', { class: 'q-ajutor', text: ajutor }) : null];
  }

  /* ---- start */
  function ecranStart() {
    var H = C.hero;
    var salvat = F.incarca();
    var are = salvat && (salvat.sector || (salvat.procese && salvat.procese.length));
    var sec = h('section', { class: 'ecran ecran-start', 'aria-labelledby': 'q-titlu' },
      h('h1', { class: 'start-titlu', id: 'q-titlu', 'data-titlu': '', text: H.titlu }),
      h('p', { class: 'start-sub', text: H.subtitlu }),
      h('div', { class: 'start-actiune' },
        h('button', { type: 'button', class: 'btn btn-coral btn-mare', id: 'btn-start', onclick: pornire }, H.buton, h('span', { 'aria-hidden': 'true', text: ' →' })),
        h('p', { class: 'start-durata', text: K.DURATA_TEXT })),
      h('p', { class: 'start-nota', text: H.sub_buton }),
      h('ol', { class: 'start-pasi' }, U.start.pasi.map(function (p, n) { return h('li', null, h('span', { class: 'pas-nr', 'aria-hidden': 'true', text: String(n + 1) }), h('span', { text: p })); })),
      h('p', { class: 'start-estimare', text: H.nota }));
    if (are) {
      var casuta = h('div', { class: 'salvat', role: 'region', 'aria-label': U.progres_salvat.titlu },
        h('p', { class: 'salvat-titlu', text: U.progres_salvat.titlu }),
        h('p', { class: 'salvat-text', text: U.progres_salvat.text }),
        h('div', { class: 'salvat-butoane' },
          h('button', { type: 'button', class: 'btn btn-petrol', id: 'btn-continua-salvat', onclick: function () { a = salvat; st.deblocat = !!(a._salvat || a._p2); mergi(primulNeraspuns()); } }, U.progres_salvat.continua),
          h('button', { type: 'button', class: 'btn btn-line', id: 'btn-capat', onclick: function () { F.sterge(); a = {}; mergi('start', { istoric: false, focus: false }); } }, U.progres_salvat.capat),
          h('button', { type: 'button', class: 'text-buton', id: 'btn-sterge', onclick: function () { F.sterge(); a = {}; mergi('start', { istoric: false, focus: false }); $('subsol-salvat').textContent = U.progres_salvat.sters; } }, U.progres_salvat.sterge)));
      sec.insertBefore(casuta, sec.querySelector('.start-actiune'));
    }
    return sec;
  }
  function pornire() {
    eveniment('diag_start', {});
    mergi('sector');
  }

  /* ---- alegere unica */
  function cheieTasta(n) { return n < 9 ? String(n + 1) : (n === 9 ? '0' : ''); }
  function optiune(tip, nume, o, n, bifat, onChange, extra) {
    var id = 'o-' + nume + '-' + n;
    var inp = h('input', { type: tip, name: nume, id: id, value: o.v, class: 'opt-in', checked: bifat ? 'checked' : null });
    if (extra && extra.dezactivat) inp.disabled = true;
    inp.addEventListener('change', function () { onChange(o.v, inp.checked); });
    if (tip === 'radio') inp.addEventListener('click', function () { if (bifat && inp.checked) onChange(o.v, true, true); });
    var lab = h('label', { class: 'opt' + (bifat ? ' opt-sel' : '') + (tip === 'checkbox' ? ' opt-multi' : '') + (extra && extra.dezactivat ? ' opt-dez' : ''), for: id },
      inp,
      h('span', { class: 'opt-tasta', 'aria-hidden': 'true', text: cheieTasta(n) }),
      h('span', { class: 'opt-text' }, h('span', { class: 'opt-et', text: o.eticheta }), o.detaliu ? h('span', { class: 'opt-det', text: o.detaliu }) : null),
      h('span', { class: 'opt-bifa', 'aria-hidden': 'true' }));
    return lab;
  }
  function ecranUnic(e, d, l, i) {
    var cur = a[e.cheie];
    var nume = 'q-' + e.cheie;
    var grup = h('div', { class: 'opt-lista' + (d.optiuni.length > 7 ? ' opt-2col' : ''), role: 'radiogroup', 'aria-labelledby': 'q-titlu' });
    d.optiuni.forEach(function (o, n) {
      grup.appendChild(optiune('radio', nume, o, n, cur === o.v, function (v) { alege(e, v); }));
    });
    var inainte = raspuns(e) && indexDe(l, 'rezultat') > i ? h('button', { type: 'button', class: 'btn btn-line inainte', onclick: urmator }, 'Înainte ', h('span', { 'aria-hidden': 'true', text: '→' })) : null;
    return h('section', { class: 'ecran ecran-q', 'aria-labelledby': 'q-titlu', 'data-cheie': e.cheie },
      antet(d.titlu, d.ajutor, l, i), grup, deCe(d.de_ce),
      h('div', { class: 'q-nav' }, h('p', { class: 'taste', text: U.taste }), inainte));
  }
  function alege(e, v) {
    a[e.cheie] = v;
    if (!a._p2) F.aplicaScurt(a);
    if (e.cheie === 'sector') { a.procese = a.procese ? a.procese.filter(function (x) { return x === 'niciunul' || procesValid(x); }) : a.procese; }
    if (e.cheie === 'marime' && v === '1') delete a.coord;
    schimbat();
    clearTimeout(st.timer);
    st.timer = setTimeout(urmator, reduse ? 80 : 260);
    // actualizeaza vizual selectia imediat
    var lista_ = document.querySelectorAll('#ecran .opt');
    lista_.forEach(function (lb) { lb.classList.toggle('opt-sel', lb.querySelector('input').value === v); });
  }
  function procesValid(id) {
    var d = F.procesDisponibile(F.domenii(a));
    return d.din_sector.indexOf(id) >= 0 || d.alte.indexOf(id) >= 0;
  }

  // partea 1: ce se schimba in restul raspunsurilor cand se bifeaza ceva
  function dupaMultiplu(cheie) {
    if (a._p2) return;
    if (cheie === 'sectoare') {
      if (a.sectoare && a.sectoare.length) a.sector = a.sectoare[0]; else delete a.sector;
      if (a.activitati) a.activitati = a.activitati.filter(function (x) { return x === 'alta' || procesValid(x); });
    }
    if (a.activitati && a.ore_act) Object.keys(a.ore_act).forEach(function (k) { if (a.activitati.indexOf(k) < 0) delete a.ore_act[k]; });
    F.aplicaScurt(a);
  }

  /* ---- ore pe fiecare activitate, un singur ecran */
  function ecranOre(e, d, l, i) {
    var buton;
    function gata() { buton.disabled = !raspuns(e); }
    var blocuri = d.blocuri.map(function (b, k) {
      var grup = h('div', { class: 'opt-lista opt-compact ore-optiuni', role: 'radiogroup', 'aria-labelledby': 'ore-' + k });
      b.optiuni.forEach(function (o, n) {
        grup.appendChild(optiune('radio', 'q-ore-' + b.id, o, n, !!a.ore_act && a.ore_act[b.id] === o.v, function (v) {
          a.ore_act = a.ore_act || {};
          a.ore_act[b.id] = v;
          dupaMultiplu('ore_act');
          schimbat();
          grup.querySelectorAll('.opt').forEach(function (lb) { var inp = lb.querySelector('input'); inp.checked = inp.value === v; lb.classList.toggle('opt-sel', inp.value === v); });
          gata();
        }));
      });
      return h('div', { class: 'combo-bloc ore-bloc', 'data-activitate': b.id }, h('h2', { class: 'combo-et', id: 'ore-' + k, text: b.eticheta }), grup);
    });
    buton = h('button', { type: 'button', class: 'btn btn-petrol', id: 'btn-continua', onclick: urmator }, U.continua, h('span', { 'aria-hidden': 'true', text: ' →' }));
    var s = h('section', { class: 'ecran ecran-q ecran-ore', 'aria-labelledby': 'q-titlu', 'data-cheie': e.id },
      antet(d.titlu, d.ajutor, l, i), blocuri, deCe(d.de_ce),
      h('div', { class: 'q-nav q-nav-lipit' }, h('p', { class: 'taste', text: U.taste }), buton));
    gata();
    return s;
  }

  /* ---- alegere multipla */
  function ecranMultiplu(e, d, l, i) {
    if (e.cheie === 'procese') return ecranProcese(e, d, l, i);
    var cur = a[e.cheie] ? a[e.cheie].slice() : [];
    var nume = 'q-' + e.cheie;
    var grup = h('div', { class: 'opt-lista' + (d.optiuni.length > 7 ? ' opt-2col' : ''), role: 'group', 'aria-labelledby': 'q-titlu' });
    var buton;
    var contor = d.max ? h('p', { class: 'q-contor', 'aria-live': 'polite' }) : null;
    function reface() {
      var plin = !!d.max && cur.length >= d.max;
      grup.querySelectorAll('.opt').forEach(function (lb) {
        var inp = lb.querySelector('input'), sel = cur.indexOf(inp.value) >= 0;
        lb.classList.toggle('opt-sel', sel); inp.checked = sel; inp.disabled = plin && !sel;
      });
      if (contor) contor.textContent = plin ? umple(U.procese.maxim, { max: d.max }) : umple(U.procese.contor, { n: cur.length });
      buton.disabled = cur.length === 0;
    }
    d.optiuni.forEach(function (o, n) {
      grup.appendChild(optiune('checkbox', nume, o, n, cur.indexOf(o.v) >= 0, function (v, bif) {
        if (bif) {
          if (v === d.exclusiva) cur = [v];
          else cur = cur.filter(function (x) { return x !== d.exclusiva; }).concat([v]);
        } else cur = cur.filter(function (x) { return x !== v; });
        a[e.cheie] = cur.slice();
        if (!cur.length) delete a[e.cheie];
        dupaMultiplu(e.cheie);
        schimbat();
        reface();
      }));
    });
    buton = h('button', { type: 'button', class: 'btn btn-petrol', id: 'btn-continua', onclick: urmator }, U.continua, h('span', { 'aria-hidden': 'true', text: ' →' }));
    var s = h('section', { class: 'ecran ecran-q', 'aria-labelledby': 'q-titlu', 'data-cheie': e.cheie },
      antet(d.titlu, d.ajutor, l, i), grup, contor, deCe(d.de_ce),
      h('div', { class: 'q-nav q-nav-lipit' }, h('p', { class: 'taste', text: U.taste }), buton));
    reface();
    return s;
  }

  function ecranProcese(e, d, l, i) {
    var cur = (a.procese || []).filter(function (x) { return x !== 'niciunul'; });
    var niciunul = (a.procese || []).indexOf('niciunul') >= 0;
    var max = 1000;
    var grup = h('div', { class: 'opt-lista opt-2col', role: 'group', 'aria-labelledby': 'q-titlu' });
    var alteWrap = h('div', { class: 'opt-lista opt-2col alte', id: 'alte-munci', hidden: true });
    var contor = h('p', { class: 'contor', 'aria-live': 'polite' });
    var buton;
    var deschise = cur.some(function (x) { return d.alte.some(function (o) { return o.v === x; }); });
    var nimic;
    function reface() {
      var plin = cur.length >= max;
      document.querySelectorAll('#ecran .opt').forEach(function (lb) {
        var inp = lb.querySelector('input');
        var sel = inp.value === 'niciunul' ? niciunul : cur.indexOf(inp.value) >= 0;
        inp.checked = sel;
        lb.classList.toggle('opt-sel', sel);
        var dez = plin && !sel && inp.value !== 'niciunul';
        inp.disabled = dez;
        lb.classList.toggle('opt-dez', dez);
      });
      contor.textContent = niciunul || !cur.length ? '' : umple(U.procese.contor, { n: cur.length });
      buton.disabled = !(cur.length > 0 || niciunul);
    }
    function schimba(v, bif) {
      if (v === 'niciunul') { niciunul = bif; if (bif) cur = []; }
      else {
        niciunul = false;
        if (bif) { if (cur.length < max && cur.indexOf(v) < 0) cur.push(v); }
        else cur = cur.filter(function (x) { return x !== v; });
      }
      a.procese = niciunul ? ['niciunul'] : cur.slice();
      if (!a.procese.length) delete a.procese;
      // curata detaliile pentru munci debifate
      if (a.det) Object.keys(a.det).forEach(function (k) { if (cur.indexOf(k) < 0) delete a.det[k]; });
      if (a.top) { a.top = a.top.filter(function (k) { return cur.indexOf(k) >= 0; }); if (!a.top.length) delete a.top; }
      schimbat();
      reface();
    }
    d.optiuni.forEach(function (o, n) {
      grup.appendChild(optiune('checkbox', 'q-procese', o, n, cur.indexOf(o.v) >= 0, schimba));
    });
    d.alte.forEach(function (o, n) {
      alteWrap.appendChild(optiune('checkbox', 'q-procese', o, d.optiuni.length + n, cur.indexOf(o.v) >= 0, schimba));
    });
    var butonAlte = h('button', { type: 'button', class: 'text-buton alte-buton', id: 'btn-alte', 'aria-expanded': 'false', 'aria-controls': 'alte-munci', onclick: function () {
      var deschis = alteWrap.hidden;
      alteWrap.hidden = !deschis;
      butonAlte.setAttribute('aria-expanded', String(deschis));
      butonAlte.firstChild.textContent = deschis ? U.procese.alte_inchide : U.procese.alte;
    } }, deschise ? U.procese.alte_inchide : U.procese.alte);
    if (deschise) { alteWrap.hidden = false; butonAlte.setAttribute('aria-expanded', 'true'); }
    var altaInp = h('input', { type: 'text', id: 'f-alta', class: 'camp-in', maxlength: '60', autocomplete: 'off', placeholder: U.procese.alta_ph, value: a.alta || null, 'aria-describedby': 'd-alta' });
    altaInp.addEventListener('input', function () {
      var t = altaInp.value.replace(/\s+/g, ' ').trim().slice(0, 60);
      if (t) a.alta = t; else delete a.alta;
      delete a._ok; schimbat(true);
    });
    var altaBloc = h('div', { class: 'alta-bloc' }, h('label', { for: 'f-alta', class: 'alta-et', text: U.procese.alta_et }), altaInp,
      h('p', { class: 'alta-ajutor', id: 'd-alta', text: U.procese.alta_ajutor + ' ' + U.procese.alta_nemasurata }));
    nimic = optiune('checkbox', 'q-procese', d.nimic, d.optiuni.length + d.alte.length, niciunul, schimba);
    nimic.classList.add('opt-nimic');
    buton = h('button', { type: 'button', class: 'btn btn-petrol', id: 'btn-continua', onclick: urmator }, U.continua, h('span', { 'aria-hidden': 'true', text: ' →' }));
    var s = h('section', { class: 'ecran ecran-q ecran-procese', 'aria-labelledby': 'q-titlu', 'data-cheie': 'procese' },
      antet(d.titlu, d.ajutor, l, i), grup,
      h('div', { class: 'alte-bloc' }, butonAlte, h('p', { class: 'alte-ajutor', text: U.procese.alte_ajutor }), alteWrap),
      altaBloc,
      nimic, deCe(d.de_ce),
      h('div', { class: 'q-nav q-nav-lipit' }, contor, h('p', { class: 'taste', text: U.taste }), buton));
    reface();
    return s;
  }

  /* ---- «Care patru iti iau cel mai mult timp?» */
  function ecranTop(e, d, l, i) {
    var cur = (a.top || []).slice();
    var max = d.max;
    var grup = h('div', { class: 'opt-lista opt-2col', role: 'group', 'aria-labelledby': 'q-titlu' });
    var contor = h('p', { class: 'contor', 'aria-live': 'polite' });
    var buton;
    function reface() {
      var plin = cur.length >= max;
      grup.querySelectorAll('.opt').forEach(function (lb) {
        var inp = lb.querySelector('input');
        var sel = cur.indexOf(inp.value) >= 0;
        inp.checked = sel; lb.classList.toggle('opt-sel', sel);
        var dez = plin && !sel; inp.disabled = dez; lb.classList.toggle('opt-dez', dez);
      });
      contor.textContent = umple(U.top.contor, { n: cur.length, max: max }) + (plin ? '. ' + umple(U.top.maxim, { max: max }) : '');
      buton.disabled = cur.length < 1;
    }
    d.optiuni.forEach(function (o, n) {
      grup.appendChild(optiune('checkbox', 'q-top', o, n, cur.indexOf(o.v) >= 0, function (v, bif) {
        if (bif) { if (cur.length < max && cur.indexOf(v) < 0) cur.push(v); } else cur = cur.filter(function (x) { return x !== v; });
        a.top = cur.slice();
        if (!a.top.length) delete a.top;
        schimbat(); reface();
      }));
    });
    buton = h('button', { type: 'button', class: 'btn btn-petrol', id: 'btn-continua', onclick: urmator }, U.continua, h('span', { 'aria-hidden': 'true', text: ' →' }));
    var s = h('section', { class: 'ecran ecran-q ecran-top', 'aria-labelledby': 'q-titlu', 'data-cheie': 'top' },
      antet(d.titlu, d.ajutor, l, i), grup, deCe(d.de_ce),
      h('div', { class: 'q-nav q-nav-lipit' }, contor, h('p', { class: 'taste', text: U.taste }), buton));
    reface();
    return s;
  }

  /* ---- ecran cu doua intrebari legate (de ex. cereri + cate se pierd) */
  function ecranCombo(e, d, l, i) {
    var buton;
    var sectiuni = [];
    function valBloc(ch) { var v = a[ch]; return Array.isArray(v) ? v.length > 0 : esteVal(v); }
    function reface() {
      sectiuni.forEach(function (sx, k) {
        var vizibil = F.conditieBloc(e, k, a);
        sx.el.hidden = !vizibil;
        sx.el.querySelectorAll('.opt').forEach(function (lb) {
          var inp = lb.querySelector('input');
          var v = a[sx.cheie];
          var sel = Array.isArray(v) ? v.indexOf(inp.value) >= 0 : v === inp.value;
          inp.checked = sel; lb.classList.toggle('opt-sel', sel);
        });
      });
      var gata = e.cheii.every(function (ch, k) { return !F.conditieBloc(e, k, a) || valBloc(ch); });
      buton.disabled = !gata;
    }
    d.blocuri.forEach(function (b, k) {
      var multi = b.tip === 'multiplu';
      var nume = 'q-' + b.cheie;
      var grup = h('div', { class: 'opt-lista opt-compact' + (b.optiuni.length > 6 ? ' opt-2col' : ''), role: multi ? 'group' : 'radiogroup', 'aria-labelledby': 'cq-' + b.cheie });
      b.optiuni.forEach(function (o, n) {
        if (multi) {
          grup.appendChild(optiune('checkbox', nume, o, n, (a[b.cheie] || []).indexOf(o.v) >= 0, function (v, bif) {
            var cur = (a[b.cheie] || []).slice();
            if (bif) { cur = v === b.exclusiva ? [v] : cur.filter(function (x) { return x !== b.exclusiva; }).concat([v]); } else cur = cur.filter(function (x) { return x !== v; });
            if (cur.length) a[b.cheie] = cur; else delete a[b.cheie];
            if (b.cheie === 'idei' && !cur.some(function (x) { return x !== 'nimic'; })) delete a.frane;
            schimbat(); reface();
          }));
        } else {
          grup.appendChild(optiune('radio', nume, o, n, a[b.cheie] === o.v, function (v) {
            a[b.cheie] = v;
            if (b.cheie === 'raspuns_cereri' && v === 'nu_e_cazul') { delete a.pierdute10; delete a.val_client; }
            schimbat(); reface();
          }));
        }
      });
      var cap = k === 0 ? null : h('h2', { class: 'combo-et', id: 'cq-' + b.cheie, text: b.titlu });
      var sx = h('div', { class: 'combo-bloc', 'data-bloc-cheie': b.cheie }, cap, k === 0 ? null : (b.ajutor ? h('p', { class: 'q-ajutor combo-aj', text: b.ajutor }) : null), grup);
      if (k === 0) grup.setAttribute('aria-labelledby', 'q-titlu');
      sectiuni.push({ el: sx, cheie: b.cheie });
    });
    buton = h('button', { type: 'button', class: 'btn btn-petrol', id: 'btn-continua', onclick: urmator }, U.continua, h('span', { 'aria-hidden': 'true', text: ' →' }));
    var s = h('section', { class: 'ecran ecran-q ecran-combo', 'aria-labelledby': 'q-titlu', 'data-cheie': e.id },
      antet(d.titlu, d.ajutor, l, i), sectiuni.map(function (x) { return x.el; }), deCe(d.de_ce),
      h('div', { class: 'q-nav q-nav-lipit' }, h('p', { class: 'taste', text: U.taste }), buton));
    reface();
    return s;
  }

  /* ---- un ecran per munca */
  function ecranProces(e, l, i) {
    var id = e.proces;
    var d = F.descriere(e, a);
    var P = d.p;
    var solo = a.marime === '1';
    a.det = a.det || {};
    var x = a.det[id] = a.det[id] || {};
    var buton;
    var linie = h('div', { class: 'linie-vie', 'aria-live': 'polite' });
    function actLinie() {
      var o = F.oreProces(a, id);
      linie.textContent = '';
      if (!o) { linie.appendChild(h('p', { class: 'linie-gol', text: U.proces.linie_lipsa })); return; }
      var perioada = P.perioada === 'luna' ? U.proces.perioada_luna : U.proces.perioada_saptamana;
      var val = P.perioada === 'luna' ? o.ore_luna : o.ore_sapt;
      linie.appendChild(h('p', { class: 'linie-cifra' }, h('span', { class: 'linie-nr', text: '≈ ' + ore1(val) }), h('span', { class: 'linie-un', text: ' ore pe ' + perioada })));
      var det = [];
      if (P.perioada !== 'luna') det.push(umple(U.proces.linie_luna, { ore: ore1(o.ore_luna) }));
      if (o.reper) det.push(umple(U.proces.linie_reper, { minute: o.minute }));
      if (det.length) linie.appendChild(h('p', { class: 'linie-det', text: det.join(', ') }));
    }
    function valid() {
      return !!(x.vol && x.dur && x.mod && (solo || x.cine));
    }
    function sync(dinAlegere) { delete a._ok; buton.disabled = !valid(); actLinie(); schimbat(true); if (typeof reafiseaza === 'function') reafiseaza(dinAlegere !== false); }

    function chips(bloc, sel, onSel, extra) {
      var nume = 'p-' + id + '-' + bloc.id;
      var g = h('div', { class: 'chips', role: 'radiogroup', 'aria-labelledby': 'lbl-' + id + '-' + bloc.id });
      bloc.optiuni.forEach(function (o, n) {
        var cid = nume + '-' + n;
        var inp = h('input', { type: 'radio', name: nume, id: cid, value: o.v, class: 'chip-in', checked: sel === o.v ? 'checked' : null });
        inp.addEventListener('change', function () { onSel(o.v); });
        inp.addEventListener('click', function () { onSel(o.v); });
        g.appendChild(h('label', { class: 'chip' + (o.detaliu ? ' chip-det' : ''), for: cid }, inp,
          h('span', { class: 'chip-et', text: o.eticheta }), o.detaliu ? h('span', { class: 'chip-d', text: o.detaliu }) : null));
      });
      var alte = h('div', { class: 'chips-alte' });
      (extra || []).forEach(function (o) {
        var cid = nume + '-' + o.v;
        var inp = h('input', { type: 'radio', name: nume, id: cid, value: o.v, class: 'chip-in', checked: o.sel ? 'checked' : null });
        inp.addEventListener('change', function () { o.act(); });
        inp.addEventListener('click', function () { o.act(); });
        alte.appendChild(h('label', { class: 'chip chip-sec', for: cid }, inp, h('span', { class: 'chip-et', text: o.eticheta })));
      });
      if (alte.childNodes.length) g.appendChild(alte);
      return g;
    }
    function selVol() { return x.vol ? (x.vol.k === 'i' ? String(x.vol.i) : (x.vol.k === 'x' ? 'x' : x.vol.k)) : null; }
    function selDur() { return !x.dur || x.dur.k === 'ns' ? 'ns' : (x.dur.k === 'i' ? String(x.dur.i) : 'x'); }

    // --- volum
    var exactVol = h('div', { class: 'exact', hidden: !(x.vol && x.vol.k === 'x') },
      h('label', { for: 'exact-vol', text: umple(U.proces.volum_exact_et, { perioada: P.perioada === 'luna' ? U.proces.perioada_luna : U.proces.perioada_saptamana }) }),
      h('input', { type: 'number', id: 'exact-vol', inputmode: 'numeric', min: '0', max: '100000', step: '1', value: x.vol && x.vol.k === 'x' ? String(x.vol.n) : null }));
    var blocVol = d.blocuri[0], blocDur = d.blocuri[1];
    var ULTIM = P.volume.length - 1;
    var ultimInp = h('input', { type: 'number', id: 'ultim-vol', inputmode: 'numeric', min: '1', max: '100000', step: '1', value: x.vol && x.vol.k === 'i' && x.vol.n ? String(x.vol.n) : null, 'aria-describedby': 'ultim-aj' });
    var ultimBloc = h('div', { class: 'exact ultim', hidden: !(x.vol && x.vol.k === 'i' && Number(x.vol.i) === ULTIM) },
      h('label', { for: 'ultim-vol', text: U.proces.ultim_et }), ultimInp, h('p', { class: 'camp-ajutor', id: 'ultim-aj', text: U.proces.ultim_ajutor }));
    var nsNota = h('p', { class: 'camp-ajutor ns-nota', hidden: !(x.vol && x.vol.k === 'ns'), text: U.proces.ns_nota });
    ultimInp.addEventListener('input', function () {
      var n = parseFloat(this.value);
      x.vol = { k: 'i', i: ULTIM };
      if (isFinite(n) && n > 0 && n <= 100000) x.vol.n = n;
      sync(false);
    });
    var chipVol = chips(blocVol, selVol(), function (v) {
      var nou = Number(v) === ULTIM;
      if (!(x.vol && x.vol.k === 'i' && Number(x.vol.i) === Number(v))) x.vol = { k: 'i', i: Number(v) };
      exactVol.hidden = true; nsNota.hidden = true; ultimBloc.hidden = !nou;
      if (nou) { fortat = 'vol'; sync(false); } else sync();
    }, [
      { v: 'x', eticheta: U.proces.volum_exact, sel: selVol() === 'x', act: function () { exactVol.hidden = false; ultimBloc.hidden = true; nsNota.hidden = true; var inp = exactVol.querySelector('input'); inp.focus(); var n = parseFloat(inp.value); x.vol = isFinite(n) && n >= 0 ? { k: 'x', n: n } : null; sync(); } },
      { v: '0', eticheta: U.proces.volum_deloc, sel: selVol() === '0', act: function () { x.vol = { k: '0' }; exactVol.hidden = true; ultimBloc.hidden = true; nsNota.hidden = true; sync(); } },
      { v: 'ns', eticheta: U.proces.nu_stiu, sel: selVol() === 'ns', act: function () { x.vol = { k: 'ns' }; exactVol.hidden = true; ultimBloc.hidden = true; nsNota.hidden = false; sync(); } }
    ]);
    exactVol.querySelector('input').addEventListener('input', function () {
      var n = parseFloat(this.value);
      x.vol = isFinite(n) && n >= 0 && n <= 100000 ? { k: 'x', n: n } : null; sync();
    });
    // --- durata
    var exactDur = h('div', { class: 'exact', hidden: !(x.dur && x.dur.k === 'x') },
      h('label', { for: 'exact-dur', text: umple(U.proces.durata_exact_et, { unitate_sg: P.unitate_sg }) }),
      h('input', { type: 'number', id: 'exact-dur', inputmode: 'numeric', min: '1', max: '1440', step: '1', value: x.dur && x.dur.k === 'x' ? String(x.dur.n) : null }), h('span', { class: 'exact-un', text: ' ' + U.proces.min }));
    var reperTxt = h('p', { class: 'reper', text: umple(U.proces.durata_reper, { minute: P.reper_min, unitate_sg: P.unitate_sg }) });
    function actReper() { reperTxt.hidden = selDur() !== 'ns'; }
    var chipDur = chips(blocDur, selDur(), function (v) {
      x.dur = { k: 'i', i: Number(v) }; exactDur.hidden = true; actReper(); sync();
    }, [
      { v: 'x', eticheta: U.proces.durata_exact, sel: selDur() === 'x', act: function () { exactDur.hidden = false; var inp = exactDur.querySelector('input'); inp.focus(); var n = parseFloat(inp.value); x.dur = isFinite(n) && n > 0 ? { k: 'x', n: n } : null; actReper(); sync(); } },
      { v: 'ns', eticheta: U.proces.durata_nu_stiu, sel: selDur() === 'ns', act: function () { x.dur = { k: 'ns' }; exactDur.hidden = true; actReper(); sync(); } }
    ]);
    exactDur.querySelector('input').addEventListener('input', function () {
      var n = parseFloat(this.value);
      x.dur = isFinite(n) && n > 0 && n <= 1440 ? { k: 'x', n: n } : null; actReper(); sync();
    });
    actReper();

    var blocuri = [
      bloc(id, 'vol', blocVol.eticheta, chipVol, exactVol, ultimBloc, nsNota),
      bloc(id, 'dur', blocDur.eticheta, chipDur, exactDur, reperTxt)
    ];
    if (!solo) blocuri.push(bloc(id, 'cine', d.blocuri[2].eticheta, chips(d.blocuri[2], x.cine || null, function (v) { x.cine = v; sync(); })));
    var blocMod = d.blocuri[d.blocuri.length - 1];
    blocuri.push(bloc(id, 'mod', blocMod.eticheta, chips(blocMod, x.mod || null, function (v) { x.mod = v; sync(); })));

    // intrebarile apar pe rand: raspunsul se strange intr-un rand cu valoarea aleasa, care se poate redeschide
    var fortat = null;
    function raspuns(k) { return k === 'vol' ? !!x.vol : (k === 'dur' ? !!x.dur : !!x[k]); }
    function textRaspuns(el, k) {
      if (k === 'vol' && x.vol && x.vol.k === 'x') return String(x.vol.n) + ' ' + (P.perioada === 'luna' ? U.proces.perioada_luna_scurt : U.proces.perioada_saptamana_scurt);
      if (k === 'dur' && x.dur && x.dur.k === 'x') return String(x.dur.n) + ' ' + U.proces.min;
      var c = el.querySelector('.chip-in:checked');
      var et = c ? c.parentNode.querySelector('.chip-et').textContent : '';
      if (k === 'vol' && x.vol && x.vol.k === 'i' && x.vol.n) et += ' (' + x.vol.n + ')';
      return et;
    }
    function reafiseaza(dinAlegere) {
      var ordine = blocuri.map(function (b) { return b.getAttribute('data-bloc'); });
      var primul = ordine.filter(function (k) { return !raspuns(k); })[0] || null;
      if (dinAlegere) fortat = null;
      var deschise = {};
      if (primul) deschise[primul] = true;
      if (fortat) deschise[fortat] = true;
      blocuri.forEach(function (b) {
        var k = b.getAttribute('data-bloc');
        var ex = b.querySelector('.exact');
        var scrie = ex && !ex.hidden && ex.contains(document.activeElement);
        var deschis = !!deschise[k] || scrie;
        b.classList.toggle('bloc-inchis', !deschis);
        b.style.display = (!deschis && !raspuns(k)) ? 'none' : ''; // fara randuri goale intre intrebari
        b.querySelector('.bloc-corp').hidden = !deschis;
        var r = b.querySelector('.bloc-rezumat');
        r.hidden = deschis || !raspuns(k);
        if (!r.hidden) {
          r.querySelector('.rez-val').textContent = textRaspuns(b, k);
          r.setAttribute('aria-expanded', 'false');
        }
      });
      if (dinAlegere && primul && st.ecran === 'p:' + id) {
        var urm = blocuri.filter(function (b) { return b.getAttribute('data-bloc') === primul; })[0];
        var et = urm && urm.querySelector('.bloc-et');
        if (et) { et.setAttribute('tabindex', '-1'); et.focus({ preventScroll: false }); }
      }
    }
    blocuri.forEach(function (b) {
      var k = b.getAttribute('data-bloc');
      b.querySelector('.bloc-rezumat').addEventListener('click', function () {
        fortat = k; reafiseaza(false);
        var et = b.querySelector('.bloc-et'); et.setAttribute('tabindex', '-1'); et.focus();
      });
    });
    function focusActual() { /* la intrare, focusul ramane pe titlu */ }

    var nProc = (a.procese || []).filter(function (z) { return z !== 'niciunul'; });
    buton = h('button', { type: 'button', class: 'btn btn-petrol', id: 'btn-continua', onclick: urmator }, U.continua, h('span', { 'aria-hidden': 'true', text: ' →' }));
    var s = h('section', { class: 'ecran ecran-q ecran-proces', 'aria-labelledby': 'q-titlu', 'data-cheie': 'proces', 'data-proces': id },
      antet(d.titlu, d.ajutor, l, i), blocuri, linie, deCe(d.de_ce),
      h('div', { class: 'q-nav q-nav-lipit' }, h('p', { class: 'taste', text: U.taste }), buton));
    buton.disabled = !valid();
    actLinie();
    reafiseaza(false);
    return s;
  }
  function bloc(id, k, eticheta, ...rest) {
    var rez = h('button', { type: 'button', class: 'bloc-rezumat', hidden: true, 'aria-expanded': 'false', 'aria-label': eticheta + ' ' + U.proces.schimba },
      h('span', { class: 'rez-q', text: eticheta }), h('span', { class: 'rez-val' }), h('span', { class: 'rez-sch', 'aria-hidden': 'true', text: U.proces.schimba }));
    return h('div', { class: 'bloc', 'data-bloc': k }, rez, h('div', { class: 'bloc-corp' }, h('p', { class: 'bloc-et', id: 'lbl-' + id + '-' + k, text: eticheta }), rest));
  }

  /* ---- interludiu */
  function ecranInterludiu(l, i) {
    var rez = rezultatCurent();
    var tot = rez.totaluri.consumat.ore_luna.mid;
    var I = U.interludiu;
    var el = h('section', { class: 'ecran ecran-interludiu', 'aria-labelledby': 'q-titlu' }, butonInapoi(l, i));
    el.appendChild(h('h1', { class: 'q-titlu', id: 'q-titlu', 'data-titlu': '', text: I.titlu }));
    if (tot < 0.5) {
      el.appendChild(h('p', { class: 'q-ajutor', text: I.fara_ore }));
    } else {
      var eu = rez.totaluri.consumat.ore_luna.eu, ech = rez.totaluri.consumat.ore_luna.echipa;
      var top = (rez.procese || []).filter(function (p) { return p.id !== 'k_coordonare'; }).sort(function (x, y) { return y.ore_sapt.mid - x.ore_sapt.mid; })[0];
      var imp = a.marime === '1' ? I.impartire_solo : umple(I.impartire, { ore_tu: fmt(rot(eu)), ore_echipa: fmt(rot(ech)) });
      var text = umple(I.text, { nr_procese: F.masurate(a).length, ore_luna: fmt(rot(tot)), impartire: imp });
      el.appendChild(h('p', { class: 'interludiu-cifra', 'aria-hidden': 'true' }, h('span', { class: 'interludiu-nr', text: fmt(rot(tot)) }), h('span', { class: 'interludiu-un', text: ' ' + C.unitate(tot, 'ore') + ' pe lună' })));
      el.appendChild(h('p', { class: 'q-ajutor interludiu-text', text: text }));
      if (top) el.appendChild(h('p', { class: 'q-ajutor', text: umple(I.mai_sus, { proces_top: F.procesIn(top.id, a.sector).nume }) }));
    }
    var fara = F.nemasurate(a).filter(function (id) { return F.masurate(a).indexOf(id) >= 0; });
    var toateN = F.bifate(a).length;
    if (toateN && F.cuCifre(a).length < toateN && F.masurate(a).length === toateN) {
      var lf = fara.map(function (id) { return F.procesIn(id, a.sector).nume.toLowerCase(); });
      el.appendChild(h('p', { class: 'q-ajutor interludiu-cifre', text: umple(I.cifre, { k: F.cuCifre(a).length, n: toateN }) + (lf.length ? ' ' + umple(I.fara_cifre, { lista: lf.join(', ') }) : '') + (F.dateInsuficiente(a) ? ' ' + I.insuficient : '') }));
    }
    // harta mare pentru telefon (pe desktop e in panoul lateral)
    var hm = h('div', { class: 'interludiu-harta' });
    el.appendChild(hm);
    var mare = Hm.creeaza(hm, { id: 'i', stare: Hm.dinRezultat(rez), fara_animatie: true });
    el.appendChild(h('div', { class: 'q-nav' }, h('button', { type: 'button', class: 'btn btn-petrol', id: 'btn-continua', onclick: urmator }, I.buton, h('span', { 'aria-hidden': 'true', text: ' →' }))));
    return el;
  }

  /* ---- verificare */
  function ecranVerificare(l, i) {
    var rez = rezultatCurent();
    var V = C.conectori.avertisment_ore_nerealiste;
    var lista_ = verificari(rez);
    var el = h('section', { class: 'ecran ecran-verificare', 'aria-labelledby': 'q-titlu' }, butonInapoi(l, i));
    var arataOre = lista_.some(function (v) { return v.tip === 'ore'; });
    el.appendChild(h('h1', { class: 'q-titlu', id: 'q-titlu', 'data-titlu': '', text: arataOre ? V.titlu : U.verificare.titlu_suprapunere }));
    var primul = null;
    lista_.forEach(function (v) {
      if (v.tip === 'ore') {
        var tot = rez.plafon.ore_declarate * F.SAPT_LUNA;
        var oreLuna = fmt(Math.round(Math.max(tot, rez.totaluri.consumat.ore_luna.mid)));
        el.appendChild(h('p', { class: 'q-ajutor', text: umple(V.total, { ore_luna: oreLuna, ore_om: V.prag_ore_om_luna }) }));
        var nume = (v.procese || []).map(function (id) { return F.procesIn(id, a.sector).nume; });
        if (nume.length) el.appendChild(h('p', { class: 'q-ajutor', text: umple(U.verificare.cele_mari, { lista: nume.join(', ') }) }));
        if (!primul && v.procese && v.procese[0]) primul = v.procese[0];
      } else {
        var n1 = F.procesIn(v.perechea[0], a.sector).nume, n2 = F.procesIn(v.perechea[1], a.sector).nume;
        el.appendChild(h('p', { class: 'q-ajutor', text: umple(U.verificare.suprapunere, { a: n1, b: n2 }) }));
        if (!primul) primul = v.perechea[0];
      }
    });
    el.appendChild(h('div', { class: 'q-nav q-nav-dublu' },
      h('button', { type: 'button', class: 'btn btn-petrol', id: 'btn-corectez', onclick: function () { mergi(primul ? 'p:' + primul : 'procese'); } }, V.buton_corectez),
      h('button', { type: 'button', class: 'btn btn-line', id: 'btn-las', onclick: function () { a._ok = true; schimbat(true); mergi('rezultat'); } }, V.buton_las)));
    return el;
  }

  /* ---- rezultatul gratuit cu formularul, apoi ecranul de dupa trimitere */
  function desenezaScurt() {
    F.aplicaScurt(a);
    var r = F.catreR(a);
    st.r = r;
    var rez = M.calculeaza(r);
    st.rez = rez;
    if (!st.rezultatVazut) { st.rezultatVazut = true; eveniment('diag_rezultat', { parte: '1' }); }
    DG.rezultat.scurt($('rezultat-zona'), {
      a: a, r: r, rez: rez, eveniment: eveniment,
      inapoi: function () { mergi('ore'); },
      laDeblocat: function (lead) {
        st.deblocat = true; st.nume = lead.nume;
        a._salvat = true; schimbat(true);
        eveniment('diag_deblocat', {});
        mergi('salvat');
      }
    });
  }
  function desenezaSalvat() {
    DG.rezultat.salvat($('rezultat-zona'), {
      nume: st.nume || '',
      detalii: function () { a._p2 = true; schimbat(true); eveniment('diag_detalii_start', {}); mergi('procese'); },
      raport: function () { mergi('rezultat'); }
    });
  }

  /* ---- rezultat */
  function desenezaRezultat() {
    var zona = $('rezultat-zona');
    zona.textContent = '';
    var r = st.r && st.deLaLink ? st.r : F.catreR(a);
    st.r = r;
    var rez = M.calculeaza(r);
    st.rez = rez;
    if (!st.raportVazut) { st.raportVazut = true; eveniment('diag_raport_complet', { detalii: a._p2 ? 'da' : 'nu', castig_mic: rez.castig_mic ? 'da' : 'nu' }); }
    // dupa partea 2 trimitem o singura data linkul raportului completat
    var lead = window.DG.lead;
    if (a._p2 && lead && !lead.completat) {
      lead.completat = true; lead.raport = M.codeaza(r); lead.castig_mic = !!rez.castig_mic;
      DG.trimitere.trimite(lead).catch(function () { lead.completat = false; });
    }
    var ctx = {
      a: a, r: r, rez: rez, deblocat: st.deblocat, nume: st.nume || '', detaliat: !!a._p2 && !st.deLaLink && !st.raportDeschis,
      deschideRaport: function () { st.raportDeschis = true; desenezaRezultat(); window.scrollTo(0, 0); var t = $('rezultat-zona').querySelector('[data-raport-titlu]'); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); } },
      laDeblocat: function (lead) {
        st.deblocat = true; st.nume = lead.nume;
        eveniment('diag_deblocat', {});
        try { history.replaceState({ id: 'rezultat' }, '', location.pathname + location.search + '#r=' + M.codeaza(r)); } catch (e) { /* fara history */ }
        desenezaRezultat();
        var t = $('rezultat-zona').querySelector('[data-raport-titlu]') || $('rezultat-zona').querySelector('[data-titlu]');
        if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: false }); }
      },
      eveniment: eveniment,
      reia: function () { reincepe(); },
      rezumat: rezumatRaspunsuri,
      schimba: function (id) { if (!a._p2 && indexDe(lista(), id) < 0) a._p2 = true; st.deLaLink = false; st.raportDeschis = false; st.inapoiLaRezultat = true; delete a._ok; mergi(id); },
      precis: st.precis,
      // un raspuns optional dupa rezultat: recalculeaza pe loc, pastrand pozitia si focusul
      recalculeaza: function (chei, focusId) {
        var rNou = F.catreR(a);
        if (st.deLaLink && st.r) {
          (chei || []).forEach(function (k) {
            if (k === 'det') { var d = {}; Object.keys(rNou.det || {}).forEach(function (x) { d[x] = (st.r.det && st.r.det[x]) || rNou.det[x]; }); st.r.det = d; }
            else st.r[k] = rNou[k];
          });
        } else st.r = rNou;
        schimbat(true);
        var cheie = document.getElementById('precis');
        var sus = cheie ? cheie.getBoundingClientRect().top : null;
        desenezaRezultat();
        var nou = document.getElementById('precis');
        if (nou && sus !== null) window.scrollBy(0, nou.getBoundingClientRect().top - sus);
        var f = focusId && document.getElementById(focusId);
        if (f) f.focus({ preventScroll: true });
        var live = $('stare-live');
        if (live) { live.textContent = ''; setTimeout(function () { live.textContent = U.precis.gata; }, 30); }
        eveniment('diag_precizie', { chei: (chei || []).join(',') });
      },
      masoara: function (id) {
        a.top = (a.top || []).filter(function (x) { return x !== id; }).concat([id]);
        schimbat(true);
        st.inapoiLaRezultat = true;
        mergi('p:' + id);
      }
    };
    DG.rezultat.deseneaza(zona, ctx);
  }
  // «Raspunsurile tale»: o linie pe intrebare, cu valoarea aleasa; «Schimba» duce direct la acel ecran si inapoi la rezultat
  function rezumatRaspunsuri() {
    var rows = [];
    function etichete(ch) {
      var v = a[ch];
      if (!esteVal(v)) return '';
      var d = F.descriere({ tip: 'q', cheie: ch }, a);
      var lista_ = Array.isArray(v) ? v : [v];
      return lista_.map(function (x) {
        var o = (d.optiuni || []).filter(function (y) { return y.v === x; })[0];
        return o ? o.eticheta : String(x);
      }).join(', ');
    }
    F.ecrane(a, {}).forEach(function (e, idx, arr) {
      if (!F.INTREBARE[e.tip] || (a._p2 && (e.id === 'sector' || e.id === 'marime' || e.id === 'incidente' || e.id === 'opriri'))) return;
      if (e.tip === 'proces') {
        var o = F.oreProces(a, e.proces);
        var P = F.procesIn(e.proces, a.sector);
        rows.push({ id: e.id, titlu: P.nume, valoare: o ? ('≈ ' + ore1(o.ore_luna) + ' ' + C.unitate(o.ore_luna, 'ore') + ' pe lună') : '' });
      } else if (e.tip === 'top') {
        rows.push({ id: e.id, titlu: U.top.titlu, valoare: (a.top || []).map(function (id) { return F.procesIn(id, a.sector).nume; }).join(', ') });
      } else if (e.tip === 'combo') {
        e.cheii.forEach(function (ch, k) { if (F.conditieBloc(e, k, a)) rows.push({ id: e.id, titlu: F.descriere({ tip: 'q', cheie: ch }, a).titlu, valoare: etichete(ch) }); });
      } else if (e.cheie === 'procese') {
        var ids = F.bifate(a).map(function (id) { return F.procesIn(id, a.sector).nume; });
        if (F.alta(a)) ids.push(F.alta(a));
        rows.push({ id: e.id, titlu: F.descriere(e, a).titlu, valoare: ids.join(', ') });
      } else if (e.cheie === 'coord') {
        rows.push({ id: e.id, titlu: F.descriere(e, a).titlu, valoare: etichete('coord') });
      } else rows.push({ id: e.id, titlu: F.descriere(e, a).titlu, valoare: etichete(e.cheie) });
    });
    return rows;
  }
  function reincepe() {
    F.sterge(); a = {}; st.deblocat = false; st.r = null; st.rez = null; st.deLaLink = false; st.rezultatVazut = false; st.raportVazut = false; st.raportDeschis = false; window.DG.lead = null; st.nume = ''; st.inapoiLaRezultat = false; st.precis = { deschis: false };
    try { history.replaceState({}, '', location.pathname + location.search); } catch (e) { /* fara history */ }
    mergi('start');
  }

  /* ---------------------------------------------------------------- schimbari, salvare */
  var tSalvare = null, salvareInAsteptare = null;
  function schimbat(tacut) {
    clearTimeout(tSalvare);
    salvareInAsteptare = function () {
      salvareInAsteptare = null;
      var cheiePrezenta = Object.keys(a).some(function (k) { return k.charAt(0) !== '_' || k === '_ok'; });
      if (cheiePrezenta) {
        var ok = F.salveaza(a);
        $('subsol-salvat').textContent = ok ? U.progres_salvat.nota_footer : '';
      }
    };
    tSalvare = setTimeout(function () { if (salvareInAsteptare) salvareInAsteptare(); }, 150);
    // harta se actualizeaza live
    if (!document.body.classList.contains('dg-start')) actualizeazaHarta({});
  }

  /* ---------------------------------------------------------------- tastatura */
  document.addEventListener('keydown', function (ev) {
    if (ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    var t = ev.target;
    var inCamp = t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && /text|number|email|tel/.test(t.type)) || t.isContentEditable);
    if (st.ecran === 'rezultat' || st.ecran === 'start' || st.ecran === 'scurt' || st.ecran === 'salvat') return;
    if (inCamp) { if (ev.key === 'Enter') { var b = document.getElementById('btn-continua'); if (b && !b.disabled) { ev.preventDefault(); urmator(); } } return; }
    if (/^[0-9]$/.test(ev.key)) {
      var n = ev.key === '0' ? 9 : Number(ev.key) - 1;
      var sec = document.querySelector('#ecran .ecran-q');
      if (!sec) return;
      var tinta;
      if (sec.classList.contains('ecran-ore')) {
        var gr = [].slice.call(sec.querySelectorAll('.ore-bloc'));
        var liber = gr.filter(function (x) { return !x.querySelector('input:checked'); })[0] || gr[0];
        tinta = liber ? liber.querySelectorAll('.opt-in')[n] : null;
      } else if (sec.classList.contains('ecran-combo')) {
        var blk = [].slice.call(sec.querySelectorAll('.combo-bloc')).filter(function (x) { return !x.hidden; });
        var prim = blk.filter(function (x) { var v = a[x.getAttribute('data-bloc-cheie')]; return Array.isArray(v) ? !v.length : !esteVal(v); })[0] || blk[0];
        tinta = prim ? prim.querySelectorAll('.opt-in')[n] : null;
      } else if (sec.classList.contains('ecran-proces')) {
        // primul bloc deschis (cel fara raspuns)
        var bl = sec.querySelector('.bloc:not(.bloc-inchis)');
        var inps = bl ? bl.querySelectorAll('.chip-in') : [];
        tinta = inps[n];
      } else {
        var oi = sec.querySelectorAll('.opt-in');
        tinta = oi[n];
      }
      if (tinta && !tinta.disabled) { ev.preventDefault(); tinta.click(); }
      return;
    }
    if (ev.key === 'Enter') {
      if (t && (t.tagName === 'BUTTON' || t.tagName === 'A' || t.tagName === 'SUMMARY')) return;
      var bt = document.getElementById('btn-continua');
      if (bt && !bt.disabled) { ev.preventDefault(); urmator(); }
    }
  });

  /* ---------------------------------------------------------------- abandon, istoric */
  window.addEventListener('pagehide', function () {
    if (salvareInAsteptare) salvareInAsteptare(); // raspunsul dat chiar inainte de inchidere nu se pierde
    if (st.ecran !== 'rezultat' && st.ecran !== 'start') eveniment('diag_abandon_punct', { pas: st.ecran });
  });
  window.addEventListener('popstate', function (ev) {
    var id = ev.state && ev.state.id;
    if (!id) return;
    var l = lista();
    if (indexDe(l, id) < 0) id = 'start';
    mergi(id, { istoric: false });
  });

  /* ---------------------------------------------------------------- pornire */
  function init() {
    var bt = $('banda-test');
    if (K.MOD === 'test') bt.textContent = U.banda_test; else bt.hidden = true;
    document.title = 'Diagnostic gratuit pentru firma ta - ' + U.marca;
    $('panou-titlu').textContent = U.harta_titlu;
    $('panou-sub').textContent = U.harta_sub;
    $('subsol-text').textContent = U.subsol.estimare;
    st.hartaPanou = Hm.creeaza($('panou-harta'), { id: 'p' });
    Hm.legenda($('panou-legenda'), false);
    st.hartaMini = Hm.mini($('banda-mini'));
    document.querySelector('.skip, .sari').textContent = U.sari;
    // link de raport: #r=...
    var m = /^#r=([A-Za-z0-9_-]+)$/.exec(location.hash || '');
    if (m) {
      var dec = M.decodeaza(m[1]);
      if (dec.ok) {
        st.r = dec.r; st.deLaLink = true; st.deblocat = true;
        a = F.dinR(dec.r);
        history.replaceState({ id: 'rezultat' }, '', location.pathname + location.search + location.hash);
        st.ecran = 'rezultat';
        var l0 = lista();
        deseneaza(l0[indexDe(l0, 'rezultat')], l0, indexDe(l0, 'rezultat'));
        return;
      }
      history.replaceState({ id: 'start' }, '', location.pathname + location.search);
      st.linkInvalid = true;
    }
    history.replaceState({ id: 'start' }, '', location.pathname + location.search);
    deseneaza(lista()[0], lista(), 0);
    if (st.linkInvalid) $('ecran').insertBefore(h('p', { class: 'avertizare', role: 'alert', text: U.link_invalid }), $('ecran').firstChild);
  }
  window.DG.app = {
    stare: function () { return { ecran: st.ecran, a: JSON.parse(JSON.stringify(a)), r: F.catreR(a), deblocat: st.deblocat }; },
    seteaza: function (nou) { a = nou; }
  };
  // la sanatate, textele de pe ecran spun «pacienți» (ecranul de domenii ramane cum e)
  function pacientiPeEcran() {
    if (!a || a.sector !== 'sanatate' || st.ecran === 'sector') return;
    var K = window.DG.continut, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) continue;
      var t = K.pacienti(n.nodeValue);
      if (t !== n.nodeValue) n.nodeValue = t;
    }
  }
  new MutationObserver(pacientiPeEcran).observe(document.body, { childList: true, subtree: true, characterData: true });
  init();
})();
