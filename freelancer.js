// Landing freelancer (30.12.2026): programare, video, calculator, ziua de lucru, clădirea cu scenarii, demonstrații, cerere de evaluare.
var CONFIG = {
  PROGRAMARE_URL: '',   // linkul calendarului real; gol = CTA-urile duc la caseta formularului (#evaluare-caseta)
  VSL_MP4: '',          // adresa fișierului video (https sau cale pe site); are prioritate
  VSL_YOUTUBE_ID: ''    // ID YouTube nelistat; folosit doar dacă VSL_MP4 e gol
};

(function () {
  'use strict';
  var local = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  var toate = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  var unu = function (sel, el) { return (el || document).querySelector(sel); };
  var ev = function (n, d) { if (window.masurare) window.masurare(n, d); };
  var redus = function () { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var traseuActiv = function () { return false; }, actualizeazaBara = function () {};

  /* ---------- eticheta campaniei ---------- */
  function etichete() {
    var curat = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 30); };
    var p = new URLSearchParams(location.search), salvat = {}, sursa = [];
    try {
      salvat = JSON.parse(sessionStorage.getItem('mao_utm') || '{}') || {};
      sursa = (sessionStorage.getItem('mao_sursa') || '').split('/');   // sursa/campanie/continut/mediu
    } catch (_) { /* fara sessionStorage ramane doar adresa */ }
    var dinAdresa = !!p.get('utm_source');
    var ia = function (n, rezerva) { return curat(dinAdresa ? p.get(n) : rezerva); };
    return {
      utm_source: ia('utm_source', salvat.utm_source),
      utm_medium: ia('utm_medium', salvat.utm_medium),
      utm_campaign: ia('utm_campaign', salvat.utm_campaign),
      utm_content: ia('utm_content', sursa[2])
    };
  }

  /* ---------- programarea ---------- */
  function adresaCalendar() {
    if (!CONFIG.PROGRAMARE_URL) return '';
    var u;
    try { u = new URL(CONFIG.PROGRAMARE_URL); } catch (_) { return ''; }
    var gazde = ['calendar.app.google', 'calendar.google.com', 'calendly.com', 'cal.com'];
    if (u.protocol !== 'https:' || gazde.indexOf(u.hostname.replace(/^www\./, '')) < 0) return '';
    var t = etichete();
    Object.keys(t).forEach(function (n) { if (t[n]) u.searchParams.set(n, t[n]); });
    return u.href;
  }

  var calendar = adresaCalendar();
  toate('[data-programare]').forEach(function (a) {
    if (calendar) { a.href = calendar; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Programează evaluarea gratuită'; }
    a.addEventListener('click', function () { ev('programare_click', {loc: a.getAttribute('data-ev') || 'link'}); });
  });

  /* ---------- video ---------- */
  (function () {
    var vsl = unu('#vsl'), cadru = unu('.vsl-cadru', vsl), buton = unu('.vsl-play', vsl), lipsa = unu('.vsl-lipsa', vsl);
    var mp4 = String(CONFIG.VSL_MP4 || '').trim();
    var id = /^[A-Za-z0-9_-]{6,20}$/.test(CONFIG.VSL_YOUTUBE_ID) ? CONFIG.VSL_YOUTUBE_ID : '';
    if (!mp4 && !id) return;   // fără sursă rămân posterul și mesajul din pagină
    lipsa.hidden = true; buton.hidden = false;
    function indisponibil() {
      vsl.classList.remove('porneste');
      var v = unu('video', cadru); if (v) v.remove();
      if (buton) buton.remove();
      lipsa.hidden = false;
    }
    buton.addEventListener('click', function () {
      var media;
      if (mp4) {
        media = document.createElement('video');
        media.controls = true; media.autoplay = true; media.playsInline = true;
        media.setAttribute('playsinline', '');
        media.poster = 'freelancer/vsl-poster.webp';
        media.src = mp4;
        var praguri = [25, 50, 75, 90];
        var progres = function () {
          if (!media.duration) return;
          var p = media.ended ? 100 : 100 * media.currentTime / media.duration;
          while (praguri.length && p >= praguri[0]) ev('vsl_progres', {procent: praguri.shift()});
        };
        media.addEventListener('timeupdate', progres);
        media.addEventListener('ended', progres);
        media.addEventListener('error', indisponibil);
      } else {
        media = document.createElement('iframe');
        media.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
        media.title = 'Prezentarea video';
        media.allow = 'autoplay; encrypted-media; picture-in-picture';
        media.allowFullscreen = true;
      }
      vsl.classList.add('porneste');
      cadru.appendChild(media);
      buton.remove(); buton = null;
      media.focus();
      ev('vsl_pornit');
    });
  })();

  /* ---------- demonstrații: taburi pe categorii ---------- */
  (function () {
    var butoane = toate('.taburi [role=tab]');
    function alege(b) {
      butoane.forEach(function (x) {
        var ales = x === b;
        x.setAttribute('aria-selected', String(ales));
        unu('#' + x.getAttribute('aria-controls')).classList.toggle('activ', ales);
      });
      toate('#demonstratii video').forEach(function (v) { v.pause(); });
    }
    butoane.forEach(function (b, i) {
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-selected') === 'true') return;
        alege(b); ev('demo_categorie', {categorie: b.getAttribute('data-cat')});
      });
      b.addEventListener('keydown', function (e) {
        var n = butoane.length;
        var k = {ArrowRight: (i + 1) % n, ArrowDown: (i + 1) % n, ArrowLeft: (i + n - 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1}[e.key];
        if (k === undefined) return;
        e.preventDefault(); butoane[k].focus(); butoane[k].click();
      });
    });
    if (butoane.length) alege(butoane[0]);
  })();

  /* ---------- demonstrații: un singur video pornit odată ---------- */
  (function () {
    var numarate = {};
    document.addEventListener('play', function (e) {
      var v = e.target;
      toate('video').forEach(function (o) { if (o !== v) o.pause(); });
      var demo = v.getAttribute && v.getAttribute('data-demo');
      if (demo && !numarate[demo]) { numarate[demo] = true; ev('demo_pornit', {demo: demo}); }
    }, true);
  })();

  /* ---------- o zi de lucru ---------- */
  (function () {
    var zi = unu('.zi'), butoane = toate('.zi-alege button', zi);
    butoane.forEach(function (b) {
      b.addEventListener('click', function () {
        var n = b.getAttribute('data-n');
        butoane.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        toate('[data-zi]', zi).forEach(function (el) { el.hidden = el.getAttribute('data-zi') !== n; });
        ev('zi_clienti', {n: Number(n)});
      });
    });
  })();

  /* ---------- calculatorul ---------- */
  (function () {
    var cutie = unu('#calculator'), folosit = false;
    var camp = {clienti: unu('#c-clienti'), valoare: unu('#c-valoare'), plus: unu('#c-plus')};
    var iesire = {actual: unu('#r-actual'), luna: unu('#r-luna'), an: unu('#r-an')};
    /* sume scrise românește: punct sau spațiu la mii, virgulă la zecimale („4,5” nu devine 45) */
    function numar(text) {
      var s = String(text).replace(/[^\d.,-]/g, '').replace(/[.,]+$/, '');
      if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
      return parseFloat(s.replace(',', '.'));
    }
    function citeste(i, adaos) {
      var x = numar(i.value);
      if (!isFinite(x)) x = 0;
      return Math.min(Number(i.max), Math.max(Number(i.min), Math.round(x + (adaos || 0))));
    }
    function lei(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' lei'; }
    function calculeaza() {
      var c = citeste(camp.clienti), v = citeste(camp.valoare), p = citeste(camp.plus);
      iesire.actual.textContent = lei(c * v);
      iesire.luna.textContent = '+' + lei(p * v) + '/lună';
      iesire.an.textContent = lei(p * v * 12);
      iesire.luna.style.setProperty('--n', Math.max(13, iesire.luna.textContent.length));
    }
    /* un singur eveniment, fără sumele introduse */
    function atins() { if (!folosit) { folosit = true; ev('calculator_folosit'); } }
    toate('input', cutie).forEach(function (i) {
      i.addEventListener('input', function () { atins(); calculeaza(); });
      var aseaza = function () { i.value = citeste(i); calculeaza(); };
      i.addEventListener('change', aseaza);
      i.addEventListener('blur', aseaza);
    });
    toate('button[data-pas]', cutie).forEach(function (b) {
      b.addEventListener('click', function () {
        var i = document.getElementById(b.getAttribute('data-pt'));
        i.value = citeste(i, Number(b.getAttribute('data-pas')));
        atins(); calculeaza();
      });
    });
    calculeaza();
  })();

  /* ---------- lista pașilor: stă închisă, sub „Vezi toți pașii” ---------- */
  (function () {
    toate('.toti-pasii').forEach(function (d) { d.open = false; });
  })();

  /* ---------- bara de pe mobil ---------- */
  (function () {
    var bara = unu('#bara-mobil'), primul = unu('.hero-cta a'), asteapta = false;
    actualizeazaBara = function () {
      asteapta = false;
      var h = window.innerHeight, a = document.activeElement;
      var peEcran = toate('[data-cta], #programare').some(function (el) {
        var r = el.getBoundingClientRect();
        return r.height > 0 && r.top < h && r.bottom > 0;
      });
      var scrie = !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
      bara.hidden = !(window.matchMedia('(max-width: 720px)').matches && primul.getBoundingClientRect().bottom < 0 && !peEcran && !scrie && !traseuActiv());
    };
    var cere = function () { if (!asteapta) { asteapta = true; window.requestAnimationFrame(actualizeazaBara); } };
    window.addEventListener('scroll', cere, {passive: true});
    window.addEventListener('resize', cere);
    document.addEventListener('focusin', cere);
    document.addEventListener('focusout', cere);
    cere();
  })();

  /* ---------- clădirea ---------- */
  (function () {
    var sectiune = unu('#cladirea'), turn = unu('#turn'), camere = toate('.camera', turn), panouri = toate('.panou', sectiune);
    var bara = unu('#comanda'), corp = unu('.comanda-corp', bara), panouriBox = unu('.panouri', sectiune), trasee = unu('#trasee');
    var start = unu('.comanda-start', bara), bare = unu('.comanda-bare', bara), segmente = [];
    var panouTu = unu('#panou-tu', sectiune), urma = unu('.urma', turn), retur = unu('.retur', turn), returVarf = unu('.retur-varf', turn);
    var cabina = unu('.cabina', turn), punct = unu('.mesaj-punct', turn), ph = unu('.ph-camera', turn);
    var alegeri = toate('#alege button'), but = {};
    toate('.comanda-butoane button', bara).forEach(function (b) { but[b.getAttribute('data-actiune')] = b; });

    var camera = function (dp) { return unu('.camera[data-dp="' + dp + '"]', turn); };
    var spatiu = function (nod) { return nod === 'tu' ? ph : camera(nod); };

    /* scenariile se citesc din listele din pagină */
    var scenarii = {};
    toate('.scenariu', trasee).forEach(function (s) {
      var cheie = s.getAttribute('data-scenariu');
      scenarii[cheie] = {
        cheie: cheie, el: s, rezultat: unu('.rezultatul', s),
        pasi: toate('.traseu-lista li', s).map(function (li, k) {
          var pas = {
            li: li, nod: li.getAttribute('data-nod'), nume: li.getAttribute('data-nume'),
            text: unu('.t', li).textContent, preda: unu('.p', li).textContent,
            oprit: li.getAttribute('data-oprit'), intors: li.hasAttribute('data-intors')
          };
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'pas-b';
          while (li.firstChild) b.appendChild(li.firstChild);
          li.appendChild(b);
          b.addEventListener('click', function () { sari(k); });
          return pas;
        })
      };
    });
    var scenariu = null, pasi = [], idx = -1, merge = false, ceas = null;

    traseuActiv = function () {
      if (merge) return true;
      if (idx < 0) return false;
      var r = sectiune.getBoundingClientRect();
      return r.top < window.innerHeight && r.bottom > 0;
    };

    /* panoul departamentului ia locul traseului */
    function parteneri(dp) {
      var leg = dp && idx < 0 ? camera(dp).getAttribute('data-leg').split(' ') : [];
      camere.forEach(function (c) { c.classList.toggle('partener', leg.indexOf(c.getAttribute('data-dp')) >= 0); });
    }
    function deschide(dp) {
      camere.forEach(function (c) {
        var e = c.getAttribute('data-dp') === dp;
        c.classList.toggle('ales', e); c.setAttribute('aria-pressed', String(e));
        c.classList.toggle('consultat', e && idx >= 0);
      });
      panouTu.hidden = true;
      panouri.forEach(function (p) { p.classList.toggle('activ', p.getAttribute('data-dp') === dp); });
      trasee.hidden = true; panouriBox.hidden = false;
      parteneri(dp);
    }
    function inchide() {
      camere.forEach(function (c) { c.classList.remove('ales', 'consultat', 'partener'); c.setAttribute('aria-pressed', 'false'); });
      panouriBox.hidden = true; trasee.hidden = false;
    }

    camere.forEach(function (c) {
      c.addEventListener('click', function () {
        var dp = c.getAttribute('data-dp');
        if (merge) pauza();
        deschide(dp);
        ev('cladire_departament', {dp: dp});
        if (window.matchMedia('(max-width: 1060px)').matches) {
          unu('#panou-' + dp).scrollIntoView({block: 'nearest', behavior: redus() ? 'auto' : 'smooth'});
        }
      });
    });
    toate('.inapoi-traseu', sectiune).forEach(function (b) {
      b.addEventListener('click', function () {
        var ales = unu('.camera.ales', turn);
        inchide();
        if (ales) ales.focus();
      });
    });

    /* geometria, masurata din pagina */
    function loc(el) {
      var a = turn.getBoundingClientRect(), b = el.getBoundingClientRect();
      return {x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height};
    }
    function liftX() { var l = loc(unu('.etaj .lift', turn)); return l.x + l.w * 0.66; }
    function ancora(nod) {
      if (nod === 'tu') { var t = loc(unu('.punct-tu', ph)); return [t.x + t.w / 2, t.y + t.h / 2]; }
      var r = loc(camera(nod));
      return [r.x + 18, r.y + r.h - 13];
    }
    function drum(de, la) {
      var a = ancora(de), b = ancora(la), x = liftX();
      return [a, [x, a[1]], [x, b[1]], b];
    }
    function drumIntors(de, la) {
      var a = ancora(de), b = ancora(la), l = loc(unu('.etaj .lift', turn));
      var afara = Math.max(5, l.x - (window.matchMedia('(max-width: 720px)').matches ? 11 : 30));
      return [a, [afara, a[1]], [afara, b[1]], b];
    }
    var d = function (p) { return 'M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L'); };

    function misca(puncte, animat) {
      var muta = function (q) { return 'translate(' + q[0].toFixed(1) + 'px,' + q[1].toFixed(1) + 'px)'; };
      var sfarsit = puncte[puncte.length - 1];
      if (punct.getAnimations) punct.getAnimations().forEach(function (a) { a.cancel(); });
      punct.style.transform = muta(sfarsit);
      if (!animat || !punct.animate || puncte.length < 2) return;
      var lung = [0], total = 0, i;
      for (i = 1; i < puncte.length; i++) {
        total += Math.abs(puncte[i][0] - puncte[i - 1][0]) + Math.abs(puncte[i][1] - puncte[i - 1][1]);
        lung.push(total);
      }
      if (!total) return;
      punct.animate(puncte.map(function (q, k) { return {transform: muta(q), offset: lung[k] / total}; }),
        {duration: 1100, easing: 'ease-in-out'});
    }

    function pozitieCabina(nod) {
      var r = loc(spatiu(nod));
      cabina.style.transform = 'translateY(' + (r.y + r.h - cabina.offsetHeight - 2).toFixed(1) + 'px)';
    }

    function deseneazaDrum(animat) {
      urma.setAttribute('d', ''); retur.setAttribute('d', ''); returVarf.setAttribute('d', '');
      if (idx < 0) { pozitieCabina('tu'); return; }
      var p = pasi[idx], inainte = idx > 0 ? pasi[idx - 1] : null;
      var intoarcere = p.oprit ? drumIntors(p.nod, p.oprit) : p.intors ? drumIntors(inainte.nod, p.nod) : null;
      var parcurs = p.intors ? intoarcere : inainte ? drum(inainte.nod, p.nod) : [ancora(p.nod)];
      if (intoarcere) {
        var b = intoarcere[3];
        retur.setAttribute('d', d(intoarcere));
        returVarf.setAttribute('d', d([[b[0] - 1, b[1] - 8], [b[0] + 11, b[1]], [b[0] - 1, b[1] + 8]]) + 'Z');
      }
      if (!intoarcere && inainte) urma.setAttribute('d', d(parcurs));
      /* cand textul e oprit, punctul sta la Calitate, iar intoarcerea e desenata; o parcurge la pasul urmator */
      misca(p.intors ? [intoarcere[0], intoarcere[1], intoarcere[2], [intoarcere[3][0] + 16, intoarcere[3][1]]] : parcurs, animat);
      pozitieCabina(p.nod);
    }

    /* camera in care se lucreaza ramane pe ecran, sub bara comenzii; nu tragem pagina daca vizitatorul a plecat */
    function urmareste(elemente) {
      var t = turn.getBoundingClientRect(), jos = window.innerHeight - 10, sus = bara.getBoundingClientRect().height + 16;
      if (t.bottom < sus || t.top > jos) return;
      var cutii = elemente.map(function (e) { return e.getBoundingClientRect(); });
      var primul = Math.min.apply(null, cutii.map(function (r) { return r.top; }));
      var ultimul = Math.max.apply(null, cutii.map(function (r) { return r.bottom; }));
      var dy = ultimul > jos ? ultimul - jos : primul < sus ? primul - sus : 0;
      if (dy) window.scrollBy({top: dy, behavior: redus() ? 'auto' : 'smooth'});
    }

    function curata() {
      camere.concat([ph]).forEach(function (c) { c.classList.remove('activa', 'trecut', 'oprit', 'destinatie'); });
      pasi.forEach(function (q) { q.li.classList.remove('acum'); });
      if (scenariu) scenariu.rezultat.classList.remove('acum');
    }

    /* camerele implicate primesc numărul pasului, celelalte se estompează */
    function marcheaza() {
      var numere = {};
      pasi.forEach(function (p, k) { (numere[p.nod] = numere[p.nod] || []).push(k + 1); });
      toate('.nr-pas', turn).forEach(function (n) { n.remove(); });
      camere.forEach(function (c) {
        var e = !!numere[c.getAttribute('data-dp')];
        c.classList.toggle('implicata', e); c.classList.toggle('afara', !e);
      });
      Object.keys(numere).forEach(function (nod) {
        var n = document.createElement('span');
        n.className = 'nr-pas'; n.textContent = numere[nod].join(', ');
        spatiu(nod).appendChild(n);
      });
      aseazaNumere();
    }
    /* numărul stă lângă numele camerei, departe de locul unde ajunge comanda */
    function aseazaNumere() {
      camere.forEach(function (c) {
        var n = unu('.nr-pas', c), nume = unu('.nume', c);
        if (!n) return;
        n.style.left = (nume.offsetLeft + nume.offsetWidth + 6) + 'px';
        n.style.top = nume.offsetTop + 'px';
      });
    }

    /* pe mobil, rezultatul și „Tu / Departamentele” stau între butoane și clădire */
    function rezumaScenariul(el) {
      var loc = unu('#rezumat');
      loc.textContent = '';
      ['.rezultatul', '.cine-ce'].forEach(function (s) {
        var copie = unu(s, el).cloneNode(true);
        copie.classList.remove('acum');
        loc.appendChild(copie);
      });
    }

    function alegeScenariu(cheie) {
      pauza();
      curata();
      idx = -1; scenariu = scenarii[cheie]; pasi = scenariu.pasi;
      alegeri.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-scenariu') === cheie)); });
      Object.keys(scenarii).forEach(function (k) { scenarii[k].el.classList.toggle('ales', k === cheie); });
      turn.classList.add('cu-scenariu'); turn.classList.remove('in-comanda');
      rezumaScenariul(scenariu.el);
      bara.classList.remove('ruleaza', 'oprita'); corp.hidden = true;
      bare.textContent = '';
      segmente = pasi.map(function () { return bare.appendChild(document.createElement('li')); });
      inchide();
      marcheaza();
      aseazaColoana();
      deseneazaDrum(false);
    }

    /* coloana cu clădirea stă pe loc doar dacă încape întreagă sub bara traseului */
    function aseazaColoana() {
      var col = unu('.coloana', sectiune), sus = idx >= 0 ? bara.offsetHeight + 20 : 16;
      col.classList.toggle('fixa', window.matchMedia('(min-width: 1061px)').matches && turn.offsetHeight + sus + 4 <= window.innerHeight);
      col.style.setProperty('--sus', sus + 'px');
      panouriBox.style.top = sus + 'px';
    }

    function arata(i) {
      curata();
      idx = i;
      var p = pasi[i], ultim = i === pasi.length - 1;
      inchide();
      turn.classList.add('in-comanda');
      bara.classList.add('ruleaza'); corp.hidden = false;
      pasi.slice(0, i).forEach(function (q) { spatiu(q.nod).classList.add('trecut'); });
      var aici = spatiu(p.nod);
      aici.classList.remove('trecut'); aici.classList.add('activa');
      if (p.oprit) { aici.classList.add('oprit'); camera(p.oprit).classList.add('destinatie'); }
      bara.classList.toggle('oprita', !!p.oprit);
      p.li.classList.add('acum');
      unu('.pas-nr', bara).textContent = (i + 1) + ' din ' + pasi.length;
      unu('.pas-nod', bara).textContent = p.nume + (p.nod === 'tu' ? '' : ' · ' + p.nod);
      unu('.pas-text', bara).textContent = p.text;
      unu('.pas-preda', bara).textContent = p.preda;
      var rez = unu('.pas-rezultat', bara);
      rez.textContent = ultim ? scenariu.rezultat.textContent : ''; rez.hidden = !ultim;
      if (ultim) scenariu.rezultat.classList.add('acum');
      segmente.forEach(function (s, k) { s.className = k < i ? 'facut' : k === i ? 'acum' : ''; });
      but.inapoi.disabled = i === 0;
      but.inainte.disabled = ultim;
      but.pauza.disabled = ultim;
      but.pauza.hidden = redus();
      if (ultim) pauza();
      eticheta();
      aseazaColoana();
      deseneazaDrum(!redus());
      if (i > 0) urmareste([aici].concat(p.oprit ? [camera(p.oprit)] : []));
    }

    function eticheta() { but.pauza.textContent = merge ? 'Pauză' : 'Continuă'; }
    function pauza() { merge = false; clearTimeout(ceas); eticheta(); actualizeazaBara(); }
    function programeaza() {
      clearTimeout(ceas);
      if (!merge || idx >= pasi.length - 1) return;
      ceas = setTimeout(function () { arata(idx + 1); programeaza(); }, 3000);
    }
    function inVedere() { bara.scrollIntoView({block: 'start', behavior: redus() ? 'auto' : 'smooth'}); }
    function porneste() {
      merge = !redus();
      arata(0); programeaza(); actualizeazaBara();
    }
    function sari(k) {
      pauza();
      arata(k);
      if (window.matchMedia('(max-width: 1060px)').matches) inVedere();
    }

    alegeri.forEach(function (b) {
      b.addEventListener('click', function () {
        alegeScenariu(b.getAttribute('data-scenariu'));
        ev('cladire_scenariu', {scenariu: scenariu.cheie});
      });
    });
    start.addEventListener('click', function () {
      ev('cladire_traseu', {scenariu: scenariu.cheie});
      porneste();
      inVedere();
      (redus() ? but.inainte : but.pauza).focus({preventScroll: true});
    });
    but.pauza.addEventListener('click', function () {
      if (merge) { pauza(); return; }
      merge = true; eticheta(); programeaza(); actualizeazaBara();
    });
    but.inapoi.addEventListener('click', function () { pauza(); if (idx > 0) arata(idx - 1); });
    but.inainte.addEventListener('click', function () { pauza(); if (idx < pasi.length - 1) arata(idx + 1); });
    but.iar.addEventListener('click', porneste);

    var latime = '';
    function reaseaza() {
      var w = turn.clientWidth + 'x' + turn.clientHeight;
      if (w === latime) return;
      latime = w; aseazaNumere(); aseazaColoana(); deseneazaDrum(false);
    }
    window.addEventListener('resize', aseazaColoana);
    alegeScenariu('video');
    if (document.fonts) document.fonts.ready.then(aseazaNumere);
    if (window.ResizeObserver) new ResizeObserver(reaseaza).observe(turn);
    else window.addEventListener('resize', reaseaza);
  })();

  /* ---------- cererea de evaluare ---------- */
  (function () {
    var form = unu('#evaluareForm'), reusita = unu('#reusita');
    if (calendar) { form.hidden = true; unu('#calendar').hidden = false; unu('#calendar h3').textContent = 'Programează evaluarea gratuită'; return; }
    var pornit = Date.now(), inceput = false;
    var camp = function (id) { return document.getElementById(id); };
    var v = function (id) { return camp(id).value.trim(); };
    var buton = unu('button[type=submit]', form), eticheta = buton.textContent;

    /* „Alte servicii” deschide câmpul opțional; fără JS tot formularul e ascuns */
    var alte = camp('serviciu-alte'), alteCamp = camp('alte-camp');
    var arataAlte = function () { alteCamp.hidden = !alte.checked; };
    alte.addEventListener('change', arataAlte);
    arataAlte();
    function servicii() {
      return toate('input[name=serviciu]:checked', form).map(function (i) {
        return i === alte && v('alte') ? i.value + ' (' + v('alte') + ')' : i.value;
      }).join(', ');
    }

    form.addEventListener('input', function () { if (!inceput) { inceput = true; ev('programare_inceput'); } });

    function eroare(id, mesaj) {
      var e = camp('err-' + id), i = camp(id);
      if (e) e.textContent = mesaj;
      if (i) { if (mesaj) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); }
    }

    function valideaza() {
      var cifre = v('telefon').replace(/[^0-9]/g, ''), reguli = [
        ['nume', v('nume').length >= 2, 'Scrie-ți numele, te rog.'],
        ['email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email')), 'Adresa de email nu pare validă.'],
        ['telefon', !v('telefon') || (cifre.length >= 9 && cifre.length <= 15), 'Numărul de telefon nu pare complet.'],
        ['ocupatie', !!servicii(), 'Alege cel puțin un serviciu.'],
        ['acord', camp('acord').checked, 'Am nevoie de acordul tău ca să te pot contacta.']
      ];
      var primul = null;
      reguli.forEach(function (r) {
        eroare(r[0], r[1] ? '' : r[2]);
        if (!r[1] && !primul) primul = r[0] === 'ocupatie' ? unu('input[name=serviciu]', form) : camp(r[0]);
      });
      if (primul) primul.focus();
      return !primul;
    }

    function cerere() {
      var t = etichete(), sursa = '';
      try { sursa = sessionStorage.getItem('mao_sursa') || sessionStorage.getItem('mao_ref') || ''; } catch (_) { /* fara sessionStorage */ }
      var preferinte = toate('input[name=interval]:checked', form).map(function (i) { return i.value; }).join(', ') || 'fără preferință';
      var utm = [t.utm_source, t.utm_medium, t.utm_campaign, t.utm_content].map(function (x) { return x || '-'; }).join('/');
      return {
        nume: v('nume'), email: v('email'), telefon: v('telefon'),
        firma: 'Evaluare gratuită, pagina freelancer',
        domeniu: servicii(), angajati: '-',
        mesaj: 'Cerere de evaluare gratuită 30-45 min. Preferă: ' + preferinte + '. Servicii: ' + servicii() + '. utm: ' + utm,
        programe: '', sursa: sursa || 'direct', interes: 'academie', tip: 'freelancer, cere evaluare',
        pornit: String(pornit), website: '',
        utm_source: t.utm_source, utm_medium: t.utm_medium, utm_campaign: t.utm_campaign, utm_content: t.utm_content
      };
    }

    function gata() {
      ev('programare_ceruta');
      if (local && !unu('.reusita-local', reusita)) {
        // pe calculator nu pleacă nimic: spunem asta înaintea mesajului de reușită
        var nota = document.createElement('p');
        nota.className = 'reusita-local'; nota.textContent = 'Previzualizare locală: nu s-a trimis nimic.';
        reusita.insertBefore(nota, reusita.firstChild);
      }
      form.hidden = true; reusita.hidden = false;
      reusita.focus();
    }
    function esec() {
      buton.textContent = eticheta; buton.disabled = false;
      camp('err-trimitere').textContent = 'Cererea nu s-a trimis. Încearcă din nou sau scrie-ne la contact@dirijorai.com.';
      ev('programare_eroare');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (buton.disabled) return;
      camp('err-trimitere').textContent = '';
      if (!valideaza()) return;
      if (camp('website').value.trim()) { esec(); return; }
      var date = cerere();
      buton.textContent = 'Se trimite...'; buton.disabled = true;
      setTimeout(function () {
        if (local) {
          // pe calculator nu pleaca nimic in retea
          window.__cerereTest = date;
          if (new URLSearchParams(location.search).get('eroare') === '1') esec(); else gata();
          return;
        }
        fetch('/api/formular', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(date)})
          .then(function (r) { return r.json(); })
          .then(function (j) { if (j && j.ok) gata(); else esec(); })
          .catch(esec);
      }, Math.max(0, 3000 - (Date.now() - pornit)));
    });
  })();
})();
