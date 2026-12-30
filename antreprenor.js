// Landing antreprenor (30.12.2026): programare, video, cerere de evaluare, cladirea si comanda care circula.
var CONFIG = {
  PROGRAMARE_URL: '',          // linkul calendarului real; gol = CTA-urile duc la formularul din #programare
  VSL_HLS: 'antreprenor/vsl/index.m3u8',           // filmul propriu (HLS); gol = YouTube sau fara video
  HLS_JS: 'antreprenor/hls-1.7.5.light.min.js',    // incarcat doar dupa clic, unde nu reda Safari nativ
  VSL_YOUTUBE_ID: ''           // ID-ul YouTube (nelistat), folosit doar daca VSL_HLS e gol
};

(function () {
  'use strict';
  var local = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  var toate = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  var unu = function (sel, el) { return (el || document).querySelector(sel); };
  var ev = function (n, d) { if (window.masurare) window.masurare(n, d); };
  var redus = function () { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; };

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
    if (calendar) { a.href = calendar; a.target = '_blank'; a.rel = 'noopener'; }
    a.addEventListener('click', function () { ev('programare_click', {loc: a.getAttribute('data-ev') || 'link'}); });
  });

  /* ---------- video ---------- */
  (function () {
    var vsl = unu('#vsl'), cadru = unu('.vsl-cadru', vsl), buton = unu('.vsl-play', vsl), lipsa = unu('.vsl-lipsa', vsl);
    var id = /^[A-Za-z0-9_-]{6,20}$/.test(CONFIG.VSL_YOUTUBE_ID) ? CONFIG.VSL_YOUTUBE_ID : '';
    var hls = null;
    function indisponibil() {
      if (hls) { hls.destroy(); hls = null; }
      vsl.classList.remove('porneste');
      var v = unu('video', cadru); if (v) v.remove();
      if (buton) buton.remove();
      lipsa.hidden = false;
    }
    var praguri = [25, 50, 75, 100];
    function progres(secunde, durata) {
      if (!durata) return;
      var p = 100 * secunde / durata;
      while (praguri.length && p >= praguri[0]) ev('vsl_progres', {procent: praguri.shift()});
    }
    // API-ul YouTube se incarca doar de aici, adica dupa clicul pe play
    function progresYouTube(cadruVideo) {
      var ceas = null;
      window.onYouTubeIframeAPIReady = function () {
        var player = new window.YT.Player(cadruVideo, {events: {onStateChange: function (e) {
          clearInterval(ceas);
          if (e.data === 0) progres(1, 1);
          if (e.data === 1) ceas = setInterval(function () { progres(player.getCurrentTime(), player.getDuration()); }, 1000);
        }}});
      };
      var s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(s);
    }
    function porneste(media) {
      var p = media.play();
      if (p && p.catch) p.catch(function () { /* raman controalele */ });
    }
    /* Safari reda HLS nativ; in rest, hls.js, incarcat abia acum */
    function leaga(media) {
      var nativ = !!media.canPlayType('application/vnd.apple.mpegurl');
      var direct = function () { media.src = CONFIG.VSL_HLS; porneste(media); };
      if (nativ && /Apple/.test(navigator.vendor)) { direct(); return; }
      var s = document.createElement('script');
      s.src = CONFIG.HLS_JS;
      s.onload = function () {
        if (!window.Hls || !window.Hls.isSupported()) { if (nativ) direct(); else indisponibil(); return; }
        var reparat = false;
        hls = new window.Hls();
        hls.on(window.Hls.Events.ERROR, function (_, e) {
          if (!e.fatal) return;
          if (e.type === window.Hls.ErrorTypes.MEDIA_ERROR && !reparat) { reparat = true; hls.recoverMediaError(); return; }
          indisponibil();
        });
        hls.on(window.Hls.Events.MANIFEST_PARSED, function () { porneste(media); });
        hls.loadSource(CONFIG.VSL_HLS);
        hls.attachMedia(media);
      };
      s.onerror = indisponibil;
      document.head.appendChild(s);
    }
    if (!CONFIG.VSL_HLS && !id) return;   // blocul ramane ascuns, ca in HTML
    vsl.hidden = false;
    buton.addEventListener('click', function () {
      var media;
      if (CONFIG.VSL_HLS) {
        media = document.createElement('video');
        media.controls = true; media.preload = 'none'; media.playsInline = true;
        media.setAttribute('playsinline', '');
        media.poster = 'antreprenor/vsl-poster.webp';
        var urmareste = function () { progres(media.ended ? media.duration : media.currentTime, media.duration); };
        media.addEventListener('timeupdate', urmareste);
        media.addEventListener('ended', urmareste);
        media.addEventListener('error', indisponibil);
      } else {
        media = document.createElement('iframe');
        media.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
        media.title = 'Prezentarea video';
        media.allow = 'autoplay; encrypted-media; picture-in-picture';
        media.allowFullscreen = true;
      }
      vsl.classList.add('porneste');
      cadru.appendChild(media);
      if (!CONFIG.VSL_HLS) progresYouTube(media);
      buton.remove(); buton = null;
      media.focus();
      if (CONFIG.VSL_HLS) leaga(media);
      ev('vsl_pornit');
    });
  })();

  /* ---------- orele din exemplu se umplu o singura data ---------- */
  (function () {
    var calcul = unu('#calcul');
    toate('.patrate', calcul).forEach(function (rand, r) {
      toate('i', rand).forEach(function (patrat, c) { patrat.style.setProperty('--i', c * 3 + r); });
    });
    if (!window.IntersectionObserver) { calcul.classList.add('umplut'); return; }
    var obs = new IntersectionObserver(function (intrari) {
      if (intrari[0].isIntersecting) { calcul.classList.add('umplut'); obs.disconnect(); }
    }, {threshold: 0.25});
    obs.observe(calcul);
  })();

  /* ---------- dovezi: detaliile RESET stau deschise pe desktop ---------- */
  if (window.matchMedia('(min-width: 1061px)').matches) unu('.caz-mare .construit').open = true;

  /* ---------- cladirea ---------- */
  (function () {
    var sectiune = unu('#cladirea'), turn = unu('#turn'), camere = toate('.camera', turn), panouri = toate('.panou', sectiune);
    var bara = unu('#comanda'), corp = unu('.comanda-corp', bara), panouriBox = unu('.panouri', sectiune);
    var start = unu('.comanda-start', bara), segmente = [], bare = unu('.comanda-bare', bara);
    var radio = toate('input[name=firma]', sectiune), pasBox = unu('.comanda-pas', bara), eticheteNod = unu('.mesaj-punct em', turn);
    var panouTu = unu('#panou-tu', sectiune), urma = unu('.urma', turn), retur = unu('.retur', turn), returVarf = unu('.retur-varf', turn);
    var cabina = unu('.cabina', turn), punct = unu('.mesaj-punct', turn), ph = unu('.ph-camera', turn);
    var but = {};
    toate('.comanda-butoane button', bara).forEach(function (b) { but[b.getAttribute('data-actiune')] = b; });
    var firma = 'servicii', pasi = [];
    function incarca(cheie) {
      firma = cheie;
      pasi = toate('.comanda-traseu[data-firma="' + cheie + '"] li', bara).map(function (li) {
        var p = unu('.p', li);
        return {
          nod: li.getAttribute('data-nod'), nume: li.getAttribute('data-nume'),
          text: unu('.t', li).textContent, preda: p ? p.textContent : '',
          oprit: li.getAttribute('data-oprit'), intors: li.hasAttribute('data-intors')
        };
      });
      bare.textContent = '';
      bare.style.gridTemplateColumns = 'repeat(' + pasi.length + ',1fr)';
      segmente = pasi.map(function () { return bare.appendChild(document.createElement('li')); });
    }
    var idx = -1, merge = false, ceas = null;
    var aleasa = radio.filter(function (r) { return r.checked; })[0];
    incarca(aleasa ? aleasa.value : 'servicii');

    var camera = function (dp) { return unu('.camera[data-dp="' + dp + '"]', turn); };
    var spatiu = function (nod) { return nod === 'tu' ? ph : camera(nod); };

    function parteneri() {
      var ales = unu('.camera.ales', turn), leg = ales && idx < 0 ? ales.getAttribute('data-leg').split(' ') : [];
      camere.forEach(function (c) { c.classList.toggle('partener', leg.indexOf(c.getAttribute('data-dp')) >= 0); });
    }

    function alege(dp, deVizitator) {
      camere.forEach(function (c) {
        var e = c.getAttribute('data-dp') === dp;
        c.classList.toggle('ales', e); c.setAttribute('aria-pressed', String(e));
        c.classList.toggle('consultat', e && !!deVizitator && idx >= 0 && pasi[idx].nod !== dp);
      });
      if (dp) {
        panouTu.hidden = true;
        panouri.forEach(function (p) { p.classList.toggle('activ', p.getAttribute('data-dp') === dp); });
      }
      parteneri();
    }

    camere.forEach(function (c) {
      c.addEventListener('click', function () {
        var dp = c.getAttribute('data-dp');
        if (merge) pauza();
        alege(dp, true);
        ev('cladire_departament', {dp: dp});
        if (window.matchMedia('(max-width: 1060px)').matches) {
          unu('#panou-' + dp).scrollIntoView({block: 'nearest', behavior: redus() ? 'auto' : 'smooth'});
        }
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
      eticheteNod.style.display = eticheteNod.textContent ? '' : 'none';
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
        {duration: 1300, easing: 'ease-in-out'});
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
      var parcurs = p.intors ? intoarcere : inainte && inainte.nod !== p.nod ? drum(inainte.nod, p.nod) : [ancora(p.nod)];
      if (intoarcere) {
        var b = intoarcere[3];
        retur.setAttribute('d', d(intoarcere));
        returVarf.setAttribute('d', d([[b[0] - 1, b[1] - 8], [b[0] + 11, b[1]], [b[0] - 1, b[1] + 8]]) + 'Z');
      }
      if (!intoarcere && parcurs.length > 1) urma.setAttribute('d', d(parcurs));
      /* ce se preda calatoreste cu punctul: textul pasului de dinainte */
      var duce = inainte ? inainte.preda.replace(/^Predă: /, '').replace(/\.$/, '') : '';
      eticheteNod.textContent = duce;
      /* cand textul e oprit, punctul sta la Calitate, iar intoarcerea e desenata; o parcurge la pasul urmator */
      misca(p.intors ? [intoarcere[0], intoarcere[1], intoarcere[2], [intoarcere[3][0] + 16, intoarcere[3][1]]] : parcurs, animat);
      pozitieCabina(p.nod);
    }

    function arata(i) {
      idx = i;
      var p = pasi[i], ultim = i === pasi.length - 1;
      turn.classList.add('in-comanda');
      turn.classList.toggle('aproba', ultim);
      bara.classList.toggle('aproba', ultim);
      camere.concat([ph]).forEach(function (c) { c.classList.remove('activa', 'trecut', 'oprit', 'destinatie'); });
      pasi.slice(0, i).forEach(function (q) { if (q.nod !== 'tu') camera(q.nod).classList.add('trecut'); });
      var aici = spatiu(p.nod);
      aici.classList.remove('trecut'); aici.classList.add('activa');
      if (p.oprit) { aici.classList.add('oprit'); camera(p.oprit).classList.add('destinatie'); }
      bara.classList.toggle('oprita', !!p.oprit);
      unu('.pas-nr', bara).textContent = (i + 1) + ' din ' + pasi.length;
      unu('.pas-nod', bara).textContent = p.nume;
      unu('.pas-text', bara).textContent = p.text;
      var preda = unu('.pas-preda', bara);
      preda.textContent = p.preda; preda.hidden = !p.preda;
      segmente.forEach(function (s, k) { s.className = k < i ? 'facut' : k === i ? 'acum' : ''; });
      but.inapoi.disabled = i === 0;
      but.inainte.disabled = ultim;
      but.pauza.disabled = ultim;
      if (ultim) pauza();
      alege(p.nod === 'tu' ? '' : p.nod);
      if (p.nod === 'tu') {
        panouri.forEach(function (x) { x.classList.remove('activ'); });
        unu('.tu-text', panouTu).textContent = p.text;
        panouTu.hidden = false;
      }
      deseneazaDrum(!redus());
      if (i > 0) urmareste([aici].concat(p.oprit ? [camera(p.oprit)] : []));
    }

    /* camera in care se lucreaza ramane pe ecran, sub bara comenzii; nu tragem pagina daca vizitatorul a plecat */
    function urmareste(elemente) {
      var t = turn.getBoundingClientRect(), jos = window.innerHeight - 10, c = bara.getBoundingClientRect(), sus = Math.max(c.bottom, c.height - ascuns()) + 8;
      if (t.bottom < sus || t.top > jos) return;
      var cutii = elemente.map(function (e) { return e.getBoundingClientRect(); });
      var primul = Math.min.apply(null, cutii.map(function (r) { return r.top; }));
      var ultimul = Math.max.apply(null, cutii.map(function (r) { return r.bottom; }));
      var dy = ultimul > jos ? ultimul - jos : primul < sus ? primul - sus : 0;
      if (dy) window.scrollBy({top: dy, behavior: redus() ? 'auto' : 'smooth'});
    }

    function eticheta() { but.pauza.textContent = merge ? 'Pauză' : 'Continuă'; }
    function pauza() { merge = false; clearTimeout(ceas); eticheta(); }
    function programeaza() {
      clearTimeout(ceas);
      if (!merge || idx >= pasi.length - 1) return;
      ceas = setTimeout(function () { arata(idx + 1); programeaza(); }, 3400);
    }
    function porneste() {
      merge = !redus(); eticheta();
      but.pauza.hidden = redus();
      arata(0); programeaza();
    }

    /* cat timp bara e lipita sus, selectorul de firma ramane deasupra ecranului; se vede la derulare in sus */
    function ascuns() {
      return bara.classList.contains('ruleaza') ? corp.offsetTop - 10 : 0;
    }
    function lipeste() {
      var a = ascuns();
      bara.style.top = a ? (4 - a) + 'px' : '';
      unu('#comanda-loc', sectiune).style.scrollMarginTop = a ? (8 - a) + 'px' : '';
    }
    function laBara() { lipeste(); unu('#comanda-loc', sectiune).scrollIntoView({block: 'start', behavior: redus() ? 'auto' : 'smooth'}); }

    start.addEventListener('click', function () {
      ev('cladire_comanda', {firma: firma});
      corp.hidden = false;
      bara.classList.add('ruleaza');
      porneste();
      panouriBox.style.top = (bara.offsetHeight + 20) + 'px';
      laBara();
      (redus() ? but.inainte : but.pauza).focus({preventScroll: true});
    });
    radio.forEach(function (r) {
      r.addEventListener('change', function () {
        pauza(); incarca(r.value);
        ev('cladire_firma', {firma: firma});
        if (idx >= 0) { porneste(); laBara(); }
      });
    });
    var control = function (actiune) { ev('cladire_control', {actiune: actiune, firma: firma}); };
    but.pauza.addEventListener('click', function () {
      if (merge) { control('pauza'); pauza(); return; }
      control('continua'); merge = true; eticheta(); programeaza();
    });
    but.inapoi.addEventListener('click', function () { control('inapoi'); pauza(); if (idx > 0) arata(idx - 1); });
    but.inainte.addEventListener('click', function () { control('inainte'); pauza(); if (idx < pasi.length - 1) arata(idx + 1); });
    but.iar.addEventListener('click', function () { control('reluare'); porneste(); laBara(); });

    var latime = 0;
    function reaseaza() {
      var w = turn.clientWidth;
      if (w === latime) return;
      latime = w; lipeste(); deseneazaDrum(false);
    }
    if (window.ResizeObserver) new ResizeObserver(reaseaza).observe(turn);
    else window.addEventListener('resize', reaseaza);
    parteneri();
  })();

  /* ---------- cererea de evaluare ---------- */
  (function () {
    var form = unu('#evaluareForm'), reusita = unu('#reusita');
    if (calendar) { form.hidden = true; unu('#calendar').hidden = false; return; }
    var pornit = Date.now(), inceput = false;
    try {
      // conteaza doar ca exista raspunsuri salvate; continutul nu se citeste
      if (Object.keys(localStorage).indexOf('dg_v2_raspunsuri') >= 0) {
        unu('#diag-facut').hidden = false; unu('#diag-general').hidden = true;
      }
    } catch (_) { /* fara localStorage */ }
    var camp = function (id) { return document.getElementById(id); };
    var v = function (id) { return camp(id).value.trim(); };
    var buton = unu('button[type=submit]', form), eticheta = buton.textContent;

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
        ['ocupatie', v('ocupatie').length >= 2, 'Scrie în câteva cuvinte cu ce se ocupă firma.'],
        ['acord', camp('acord').checked, 'Am nevoie de acordul tău ca să te pot contacta.']
      ];
      var primul = null;
      reguli.forEach(function (r) {
        eroare(r[0], r[1] ? '' : r[2]);
        if (!r[1]) ev('formular_invalid', {camp: r[0]});   // doar numele campului, fara ce s-a scris
        if (!r[1] && !primul) primul = camp(r[0]);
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
        firma: 'Evaluare gratuită, pagina antreprenor',
        domeniu: v('ocupatie'), angajati: '-',
        mesaj: 'Cerere de evaluare gratuită 30-45 min. Preferă: ' + preferinte + '. Firma: ' + v('ocupatie') + '. utm: ' + utm,
        programe: '', sursa: sursa || 'direct', interes: 'academie', tip: 'antreprenor, cere evaluare',
        pornit: String(pornit), website: '',
        utm_source: t.utm_source, utm_medium: t.utm_medium, utm_campaign: t.utm_campaign, utm_content: t.utm_content
      };
    }

    function gata() {
      ev('programare_ceruta');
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
        var oprire = window.AbortController ? new AbortController() : null;
        var limita = oprire && setTimeout(function () { oprire.abort(); }, 15000);
        fetch('/api/formular', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(date), signal: oprire ? oprire.signal : undefined})
          .then(function (r) { return r.json(); })
          .then(function (j) { clearTimeout(limita); if (j && j.ok) gata(); else esec(); })
          .catch(function () { clearTimeout(limita); esec(); });
      }, Math.max(0, 3000 - (Date.now() - pornit)));
    });
  })();

  /* ---------- bara de actiune pe mobil ---------- */
  (function () {
    var bara = unu('#bara-mobil');
    if (!window.IntersectionObserver) return;
    var zone = [unu('#sus'), unu('#cladirea'), unu('#programare'), unu('.subsol')].concat(toate('main [data-cta]'));
    var peEcran = new Set();
    var obs = new IntersectionObserver(function (intrari) {
      intrari.forEach(function (i) { if (i.isIntersecting) peEcran.add(i.target); else peEcran.delete(i.target); });
      bara.classList.toggle('vizibila', !peEcran.size);
    }, {rootMargin: '-64px 0px 0px 0px'});   // cativa pixeli ramasi din hero nu o tin ascunsa
    zone.forEach(function (z) { obs.observe(z); });
    // focusul de la tastatura nu ramane sub bara
    document.addEventListener('focusin', function (e) {
      if (!bara.classList.contains('vizibila') || !bara.offsetHeight || bara.contains(e.target)) return;   // pe desktop bara nu exista
      var sub = e.target.getBoundingClientRect().bottom - bara.getBoundingClientRect().top;
      if (sub > 0) window.scrollBy(0, sub + 8);
    });
  })();
})();
