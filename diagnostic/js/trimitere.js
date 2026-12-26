/* trimitere.js - validarea formularului si trimiterea leadului.
   MOD 'test' (implicit): nicio cerere de retea. Leadul sta doar in memorie (DG.trimitere.leaduri) si in consola,
   cu date mascate. Cu ?mao=1 pe localhost/127.0.0.1 se trimite la DG.config.URL_TEST (serverul local MAO).
   MOD 'productie': DEZACTIVAT pana la aprobarea lui Marian (vezi config.js). Refuza fara nicio cerere.
   Script clasic: window.DG.trimitere si module.exports. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var K = node ? require('./config.js') : root.DG.config;

  var leaduri = []; // doar in memorie, pierdute la reincarcarea paginii

  function curat(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function telefonCurat(t) {
    var s = curat(t).replace(/[\s().\-]/g, '');
    if (!s) return { gol: true, ok: false, valoare: '' };
    var plus = s.charAt(0) === '+';
    var cifre = s.replace(/\D/g, '');
    if (!plus && cifre.indexOf('0040') === 0) { cifre = cifre.slice(2); plus = true; }
    if (!/^\+?\d+$/.test(s.replace(/^00/, '+')) && !/^\d+$/.test(s)) return { gol: false, ok: false, valoare: s };
    if (plus) {
      if (cifre.indexOf('40') === 0) {
        var rest = cifre.slice(2).replace(/^0/, '');
        return { gol: false, ok: /^7\d{8}$/.test(rest) || /^[23]\d{8}$/.test(rest), valoare: '+40' + rest };
      }
      return { gol: false, ok: cifre.length >= 8 && cifre.length <= 15, valoare: '+' + cifre };
    }
    return { gol: false, ok: /^0[237]\d{8}$/.test(cifre), valoare: cifre };
  }

  function valideaza(c, ctx) {
    ctx = ctx || {};
    var erori = {};
    var nume = curat(c.nume);
    if (nume.length < 2 || nume.length > 80 || !/[A-Za-zĂÂÎȘȚăâîșțŞŢşţ]{2}/.test(nume) || /[<>@{}\\\/]/.test(nume)) erori.nume = true;
    var email = curat(c.email).toLowerCase();
    if (email.length > 254 || !/^[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}$/.test(email)) erori.email = true;
    var tel = telefonCurat(c.telefon);
    if (tel.gol) { if (K.TELEFON_OBLIGATORIU) erori.telefon = true; }
    else if (!tel.ok) erori.telefon = true;
    var out = { ok: false, erori: erori, valori: { nume: nume, email: email, telefon: tel.ok ? tel.valoare : '' } };
    if (Object.keys(erori).length) return out;
    if (curat(c.web) !== '') { out.spam = true; out.motiv = 'spam'; return out; }
    var acum = ctx.acum != null ? ctx.acum : Date.now();
    if (ctx.afisat_la != null && acum - ctx.afisat_la < K.TIMP_MINIM_FORMULAR_MS) { out.spam = true; out.motiv = 'repede'; return out; }
    out.ok = true;
    return out;
  }

  function mascheaza(l) {
    function m(s, pastreaza) { s = String(s || ''); return s ? s.slice(0, pastreaza) + '***' : ''; }
    var email = String(l.email || '');
    var at = email.indexOf('@');
    var tel = String(l.telefon || '');
    return {
      nume: curat(l.nume).split(' ').map(function (p) { return m(p, 1); }).join(' '),
      email: at > 0 ? m(email.slice(0, at), 1) + '@' + m(email.slice(at + 1), 1) + email.slice(email.lastIndexOf('.')) : '***',
      telefon: tel ? tel.slice(0, 2) + '** *** *' + tel.slice(-2) : '',
      marketing: !!(l.marketing && l.marketing.acord),
      discutie: !!l.discutie
    };
  }

  function esteLocal() {
    var h = root.location && root.location.hostname;
    return h === 'localhost' || h === '127.0.0.1';
  }
  function cuMao() {
    try { return new URLSearchParams(root.location.search).get('mao') === '1'; } catch (e) { return false; }
  }

  // Forma ceruta de Worker-ul /api/formular (dirijor-formular): campuri text, fiecare taiat la 2000 de caractere.
  // Linkul raportului sta primul in mesaj, ca sa nu fie taiat niciodata.
  function pentruWorker(l) {
    var utm = {};
    try { utm = JSON.parse(root.sessionStorage.getItem('mao_utm') || '{}'); } catch (e) { /* fara sessionStorage */ }
    var baza = root.location ? root.location.origin + root.location.pathname : 'https://dirijorai.com/diagnostic/';
    var mk = l.marketing || {};
    var parti = ['Raport: ' + baza + '#r=' + (l.raport || ''),
      'Mesaje in plus: ' + (mk.acord ? 'DA, bifat la ' + mk.la + ' («' + mk.text + '»)' : 'nu')];
    if (l.discutie) parti.push('CERE DISCUTIE 1:1. Intervale: ' + (l.intervale || []).map(function (i) { return i.zi + ' ' + i.parte; }).join('; '));
    var out = {
      nume: l.nume, email: l.email, telefon: l.telefon || '',
      tip: l.discutie ? 'diagnostic, cere discutie' : (l.completat ? 'diagnostic, raport completat' : 'diagnostic'), interes: 'diagnostic',
      firma: 'Diagnostic dirijorai.com', domeniu: l.sector || '', angajati: l.marime || '',
      sursa: l.sursa || 'direct', mesaj: parti.join(' | '), website: ''
    };
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (n) { out[n] = utm[n] || ''; });
    return out;
  }

  function trimite(lead) {
    var l = JSON.parse(JSON.stringify(lead));
    l.la = new Date().toISOString();
    if (K.MOD === 'productie') {
      if (!K.PRODUCTIE_ACTIVA || !K.URL_PRODUCTIE) return Promise.reject(new Error('productie_dezactivata'));
      return post(K.URL_PRODUCTIE, pentruWorker(l)).then(function () { return { ok: true, mod: 'productie', trimis: true }; });
    }
    leaduri.push(l);
    try { console.info('[diagnostic:test] lead pastrat doar in memorie', mascheaza(l)); } catch (e) { /* fara consola */ }
    if (esteLocal() && cuMao()) {
      return post(K.URL_TEST, l).then(function () { return { ok: true, mod: 'test', trimis: true }; });
    }
    return Promise.resolve({ ok: true, mod: 'test', trimis: false });
  }

  function post(url, corp) {
    if (typeof fetch !== 'function') return Promise.reject(new Error('fara_fetch'));
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corp), mode: 'cors', credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw new Error('http_' + r.status); return r; });
  }

  var trimitere = { valideaza: valideaza, mascheaza: mascheaza, trimite: trimite, telefonCurat: telefonCurat, pentruWorker: pentruWorker, leaduri: leaduri };
  root.DG = root.DG || {};
  root.DG.trimitere = trimitere;
  if (node) module.exports = trimitere;
})(typeof window !== 'undefined' ? window : globalThis);
