// Lista de asteptare Academia de Dirijori (9.12.2026): nume, email, tip; telefon si „cum ai aflat” optionale.
// Pe site trimite la /api/formular (Worker Cloudflare dirijor-formular, 16.12.2026), care trimite leadul pe dirijorai@gmail.com.
// Local, cu ?test=1, trimite la serverul de test MAO (127.0.0.1:8772/lead).
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var form = $('listaForm'); if (!form) return;
  var ok = $('listaOk');
  var local = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  var endpoint = local && new URLSearchParams(location.search).get('test') === '1' ? 'http://127.0.0.1:8772/lead' : null;
  var ev = function (n, d) { if (window.masurare) window.masurare(n, d); };
  var pornit = Date.now(), inceput = false;
  form.addEventListener('input', function () { if (!inceput) { inceput = true; ev('lista_inceput'); } });

  // butoanele „intra pe lista” de pe pagina preselecteaza tipul
  document.querySelectorAll('[data-tip]').forEach(function (a) {
    a.addEventListener('click', function () { var r = form.querySelector('input[name=tip][value="' + a.dataset.tip + '"]'); if (r) r.checked = true; });
  });

  var err = function (id, m) { var e = $('err-' + id); if (e) e.textContent = m; var i = $(id); if (i) i.classList.toggle('error', !!m); };
  var v = function (id) { return ($(id).value || '').trim(); };

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    ['nume', 'telefon', 'email', 'tip', 'gdpr', '_'].forEach(function (id) { err(id, ''); });
    var tipEl = form.querySelector('input[name=tip]:checked');
    var tip = tipEl ? tipEl.value : '';
    var cifre = v('telefon').replace(/[^0-9]/g, '');
    var valid = true;
    if (v('nume').length < 2) { err('nume', 'Scrie-ți numele, te rog.'); valid = false; }
    if (v('telefon') && (cifre.length < 9 || cifre.length > 15)) { err('telefon', 'Numărul de telefon nu pare complet.'); valid = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) { err('email', 'Adresa de email nu pare validă.'); valid = false; }
    if (!tip) { err('tip', 'Alege varianta care ți se potrivește.'); valid = false; }
    if (!$('gdpr').checked) { err('gdpr', 'Am nevoie de acordul tău ca să te pot anunța.'); valid = false; }
    if (!valid) { ev('lista_invalid'); return; }
    if (v('website')) { ev('lista_spam'); err('_', 'Înscrierea nu a putut fi trimisă. Scrie-mi pe email: contact@dirijorai.com'); return; }

    var btn = form.querySelector('button[type=submit]'), eticheta = btn.textContent;
    btn.textContent = 'Se trimite...'; btn.disabled = true;
    var sursa = ''; try { sursa = sessionStorage.getItem('mao_sursa') || sessionStorage.getItem('mao_ref') || ''; } catch (_) {}
    sursa = sursa || 'direct';
    var aflat = $('aflat') ? v('aflat') : '';
    var numeTip = tip === 'antreprenor' ? 'Antreprenor' : 'Freelancer';
    var date = {
      nume: v('nume'), email: v('email'), telefon: v('telefon'),
      firma: 'Lista de așteptare Academia de Dirijori',
      domeniu: numeTip, angajati: '-',
      mesaj: 'Înscriere pe lista de așteptare Academia de Dirijori. Tip: ' + numeTip + '. Pagina: ' + location.pathname + (aflat ? '. Cum ai aflat de Dirijor: ' + aflat : ''),
      programe: '', sursa: sursa, interes: 'academie', tip: tip, pornit: String(pornit), website: ''
    };
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (n) { if (form.elements[n]) date[n] = form.elements[n].value; });
    var gata = function () {
      ev('lista_trimisa', {tip: tip});
      Array.prototype.forEach.call(form.children, function (c) { if (c !== ok) c.style.display = 'none'; });
      ok.style.display = 'block';
    };
    var esec = function (m) { btn.textContent = eticheta; btn.disabled = false; err('_', m || 'Nu s-a trimis. Încearcă din nou sau scrie-mi pe email.'); ev('lista_eroare'); };
    var asteapta = Math.max(0, 3000 - (Date.now() - pornit));
    setTimeout(function () {
      if (endpoint) {
        date.gdpr = true;
        fetch(endpoint, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(date)})
          .then(function (r) { return r.json().then(function (j) { return {r: r, j: j}; }); })
          .then(function (x) { if (x.r.ok && x.j.ok) gata(); else esec((x.j.erori && (x.j.erori._ || x.j.erori._spam)) || 'Verifică câmpurile marcate.'); })
          .catch(function () { esec(); });
      } else {
        fetch('/api/formular', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(date)})
          .then(function (r) { return r.json(); })
          .then(function (j) { if (j && j.ok) gata(); else esec(); })
          .catch(function () { esec(); });
      }
    }, asteapta);
  });

})();
