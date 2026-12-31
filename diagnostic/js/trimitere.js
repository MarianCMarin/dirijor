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

  // modulele de calcul se cer la nevoie: formularul merge si fara ele (mod test)
  function modul(nume, fisier) { return node ? require(fisier) : (root.DG && root.DG[nume]); }

  // raspunsurile, Sumarul si codul unui lead. Textul «alta» nu intra in cod si nu pleaca.
  function date(l) {
    var M = modul('motor', './motor.js'), SM = modul('sumar', './sumar.js');
    var cod = l.raport || '';
    var a = l.a || null;
    if (!a && cod && M) { var d = M.decodeaza(cod); if (d.ok) a = d.a; }
    if (!cod && a && M) cod = M.codeaza(a);
    var S = l.S || (a && SM ? SM.construieste(a) : null);
    return { cod: cod, S: S, SM: SM, a: a };
  }

  // Forma ceruta de Worker-ul /api/formular (dirijor-formular): campuri text, fiecare taiat la 2000 de caractere.
  // Linkul raportului sta primul in mesaj, ca sa nu fie taiat niciodata.
  function pentruWorker(l) {
    var utm = {};
    try { utm = JSON.parse(root.sessionStorage.getItem('mao_utm') || '{}'); } catch (e) { /* fara sessionStorage */ }
    var baza = root.location ? root.location.origin + root.location.pathname : 'https://dirijorai.com/diagnostic/';
    var mk = l.marketing || {};
    var d = date(l);
    var url = baza + '#r=' + d.cod;
    var intervale = (l.intervale || []).map(function (i) { return i.zi + ' ' + i.parte; });
    var RG = modul('raport', './raport.js');
    var c = d.S && d.a && RG ? RG.concluzieScurta(d.S, d.a) : null; // aceeasi concluzie ca pe ecran
    var mesaj = d.S ? d.SM.rezumatLead(d.S, { url: url, cere: !!l.discutie, intervale: intervale, marketing: !!mk.acord, concluzie: c })
      : 'Raport: ' + url + ' | 1:1: ' + (l.discutie ? 'da, ' + intervale.join(', ') : 'nu') + ' | Marketing: ' + (mk.acord ? 'da' : 'nu');
    // dovada acordului (momentul bifei), doar daca incape
    var dovada = mk.acord && mk.la ? ' (bifat la ' + mk.la + ')' : '';
    if (mesaj.length + dovada.length < 2000) mesaj += dovada;
    var out = {
      nume: l.nume, email: l.email, telefon: l.telefon || '',
      tip: l.discutie ? 'diagnostic, cere discutie' : (l.completat ? 'diagnostic, raport completat' : 'diagnostic'), interes: 'diagnostic',
      firma: 'Diagnostic dirijorai.com',
      domeniu: l.sector || (d.S && d.S.firma.sector) || '', angajati: l.marime || (d.S && d.S.firma.marime) || '',
      sursa: l.sursa || 'direct', mesaj: mesaj, website: ''
    };
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (n) { out[n] = utm[n] || ''; });
    return out;
  }

  function trimite(lead) {
    var l = JSON.parse(JSON.stringify(lead));
    l.la = new Date().toISOString();
    if (K.MOD === 'productie') {
      if (!K.PRODUCTIE_ACTIVA || !K.URL_PRODUCTIE) return Promise.reject(new Error('productie_dezactivata'));
      return post(K.URL_PRODUCTIE, pentruWorker(l)).then(function (email) { return { ok: true, mod: 'productie', trimis: true, email: email }; });
    }
    var cod = date(l).cod;
    if (cod) l.raport = cod;
    delete l.a; delete l.S;
    leaduri.push(l);
    try { console.info('[diagnostic:test] lead pastrat doar in memorie', mascheaza(l)); } catch (e) { /* fara consola */ }
    if (esteLocal() && cuMao()) {
      return post(K.URL_TEST, l).then(function (email) { return { ok: true, mod: 'test', trimis: true, email: email }; });
    }
    return Promise.resolve({ ok: true, mod: 'test', trimis: false });
  }

  // Intoarce starea emailului spusa de server: 'trimis', 'eroare' sau undefined (serverul nu trimite email).
  function post(url, corp) {
    if (typeof fetch !== 'function') return Promise.reject(new Error('fara_fetch'));
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corp), mode: 'cors', credentials: 'omit' })
      
      .then(function (r) {
        if (!r.ok) throw new Error('http_' + r.status);
        var corpRaspuns;
        try { corpRaspuns = r.json(); } catch (e) { return undefined; }
        return Promise.resolve(corpRaspuns).then(function (j) {
          return j && typeof j.email_trimis === 'boolean' ? (j.email_trimis ? 'trimis' : 'eroare') : undefined;
        }, function () { return undefined; }); // raspuns fara JSON: leadul a ajuns, despre email nu stim
      });
  }

  var trimitere = { valideaza: valideaza, mascheaza: mascheaza, trimite: trimite, telefonCurat: telefonCurat, pentruWorker: pentruWorker, leaduri: leaduri };
  root.DG = root.DG || {};
  root.DG.trimitere = trimitere;
  if (node) module.exports = trimitere;
})(typeof window !== 'undefined' ? window : globalThis);
