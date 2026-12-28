// Măsurarea conversiilor: evenimente în window.dataLayer și, dacă UMAMI.id e completat, trimise și la Umami Cloud.
// Umami nu pune cookie-uri și nu colectează date personale. Cât timp UMAMI.id e gol, nu pleacă nimic nicăieri.
// Pe 127.0.0.1/localhost Umami nu se încarcă niciodată; evenimentele stau în sessionStorage, pentru teste.
// Singurul loc in care se completeaza ID-ul: UMAMI.id de mai jos.
// Etapele comerciale: academie_vizita, diagnostic_start, diagnostic_rezultat, contact_trimis, programare_click, whatsapp_click.
// Evenimente: vizualizare_pagina, cta_click (cta), simulare_deschisa (prin cta_click), formular_inceput,
// formular_invalid, formular_trimis, formular_eroare, formular_spam.
(function () {
  // ID-ul site-ului din dashboard-ul Umami (Settings > Websites > Tracking code). Domeniile: cele pe care rulează site-ul.
  var UMAMI = {
    id: '6fb35aa8-ce71-4d2b-a6b8-e99dde6b8008',
    src: 'https://cloud.umami.is/script.js',
    domenii: 'dirijorai.com'
  };

  window.dataLayer = window.dataLayer || [];
  var local = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  var activ = !!UMAMI.id && !local;
  var coada = [];

  function laUmami(nume, date) {
    if (!activ || nume === 'vizualizare_pagina') return; // vizitele le numără Umami singur
    if (window.umami && typeof window.umami.track === 'function') window.umami.track(nume, date);
    else coada.push([nume, date]);
  }

  if (activ) {
    var s = document.createElement('script');
    s.defer = true;
    s.src = UMAMI.src;
    s.setAttribute('data-website-id', UMAMI.id);
    s.setAttribute('data-domains', UMAMI.domenii);
    s.setAttribute('data-exclude-hash', 'true'); // #r=... din diagnostic contine raspunsurile: nu pleaca la Umami
    s.onload = function () {
      while (coada.length && window.umami) { var c = coada.shift(); window.umami.track(c[0], c[1]); }
    };
    document.head.appendChild(s);
  }

  function trimite(nume, date) {
    var e = {event: nume, pagina: location.pathname, la: new Date().toISOString()};
    var trimis = {};
    for (var k in (date || {})) { e[k] = date[k]; trimis[k] = String(date[k]).slice(0, 400); }
    window.dataLayer.push(e);
    laUmami(nume, trimis);
    if (local) {
      try {
        var l = JSON.parse(sessionStorage.getItem('masurare_test') || '[]');
        l.push(e);
        sessionStorage.setItem('masurare_test', JSON.stringify(l));
      } catch (_) { /* fara sessionStorage, doar dataLayer */ }
    }
  };
  // Etapele diagnosticului complet (diagnostic/), sub numele comune.
  var ETAPE = {diag_start: 'diagnostic_start', diag_rezultat: 'diagnostic_rezultat', diag_discutie_ceruta: 'programare_click'};
  window.masurare = function (nume, date) {
    trimite(nume, date);
    if (ETAPE[nume]) trimite(ETAPE[nume], {});
    if (nume === 'diag_deblocat') trimite('contact_trimis', {formular: 'diagnostic'});
    // Ambele formulare (lista Academiei si cererea de discutie) se numara in aceeasi etapa.
    if (nume === 'lista_trimisa' || nume === 'formular_trimis') trimite('contact_trimis', {formular: nume === 'lista_trimisa' ? 'academie' : 'discutie'});
  };
  document.addEventListener('click', function (ev) {
    var w = ev.target.closest && ev.target.closest('a[href^="https://wa.me/"]');
    if (w) window.masurare('whatsapp_click', {loc: w.getAttribute('data-ev') || 'link'});
    var a = ev.target.closest && ev.target.closest('[data-ev]');
    if (a) window.masurare('cta_click', {cta: a.getAttribute('data-ev')});
  });
  var sursa = 'direct';
  try { if (document.referrer) sursa = new URL(document.referrer).hostname; } catch (_) { /* referrer invalid */ }
  // Referrerul extern din prima pagina a sesiunii (sau „direct”): sursa formularului cand nu exista mao_sursa.
  try {
    if (!sessionStorage.getItem('mao_ref')) {
      var fw = function (h) { return h.replace(/^www\./, ''); };
      sessionStorage.setItem('mao_ref', fw(sursa) === fw(location.hostname) ? 'direct' : sursa);
    }
  } catch (_) { /* fara sessionStorage */ }
  var p = new URLSearchParams(location.search);
  // Eticheta campaniei (ex. linkedin/dec2026/l1) stă doar în sesiunea browserului și pleacă împreună cu formularul,
  // ca să știm ce postare a adus cererea. Prima etichetă din sesiune rămâne; fără date personale.
  if (p.get('utm_source')) {
    var curat = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 30); };
    try {
      if (!sessionStorage.getItem('mao_sursa')) {
        sessionStorage.setItem('mao_sursa', [curat(p.get('utm_source')), curat(p.get('utm_campaign')), curat(p.get('utm_content')), curat(p.get('utm_medium'))].join('/'));
        sessionStorage.setItem('mao_utm', JSON.stringify({utm_source: curat(p.get('utm_source')), utm_medium: curat(p.get('utm_medium')), utm_campaign: curat(p.get('utm_campaign'))}));
      }
    } catch (_) { /* fara sessionStorage: formularul pleaca fara eticheta */ }
  }
  // Aceeasi eticheta, pusa si in campuri ascunse in formularele de pe pagina.
  var utm = {};
  try { utm = JSON.parse(sessionStorage.getItem('mao_utm') || '{}'); } catch (_) { /* fara sessionStorage */ }
  Array.prototype.forEach.call(document.querySelectorAll('#listaForm, #contactForm'), function (f) {
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (n) {
      var i = document.createElement('input');
      i.type = 'hidden'; i.name = n; i.value = utm[n] || '';
      f.appendChild(i);
    });
  });
  window.masurare('vizualizare_pagina', {sursa: sursa, utm_source: p.get('utm_source') || '', utm_campaign: p.get('utm_campaign') || ''});
  var academie = /\/(index|antreprenor|freelancer)(\.html)?$|^\/$/.exec(location.pathname);
  if (academie) window.masurare('academie_vizita', {varianta: academie[1] || 'index'});
})();
