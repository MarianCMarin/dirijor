/* Setari ale paginii diagnostic.html. Script clasic: window.DG.config si module.exports in node.
   Nimic secret aici. Modificari frecvente: MOD, TELEFON_OBLIGATORIU. */
(function (root) {
  'use strict';
  var config = {
    // 'test' (implicit): nicio cerere de retea. Leadul sta doar in memorie, iar consola il arata cu date mascate.
    //   Cu ?mao=1 pe localhost/127.0.0.1, leadul se trimite la URL_TEST (serverul local MAO).
    // 'productie': DEZACTIVAT. Se pornește doar dupa aprobarea lui Marian: setezi MOD='productie' si URL_PRODUCTIE
    //   la adresa primita de la MAO si activezi PRODUCTIE_ACTIVA. Pana atunci trimiterea refuza si nu face nicio cerere.
    MOD: 'productie',
    PRODUCTIE_ACTIVA: true,
    URL_TEST: 'http://127.0.0.1:8772/diagnostic',
    URL_PRODUCTIE: '/api/formular',
    // Emailul cu raportul. false = nu exista expeditor: formularul nu promite niciun email.
    EMAIL_ACTIV: false,
    // Link https de programare. Gol = butonul nu apare.
    LINK_PROGRAMARE: '',
    // Decizia lui Marian (26.12.2026): telefonul e optional. Pune true ca sa devina obligatoriu.
    TELEFON_OBLIGATORIU: false,
    // Timp minim intre aparitia formularului si trimitere (capcana anti-spam), in milisecunde.
    TIMP_MINIM_FORMULAR_MS: 3000,
    PROCESE_MAX: 8,
    VALABILITATE_ZILE: 14,
    STORAGE_KEY: 'dg_v2_raspunsuri',
    // Nicio durata pe pagina pana la cronometrare cu oameni; unelte/durata.js e doar un model de estimare.
    // @durata-start
    DURATA_TEXT: '' // fara durata pe pagina pana la cronometrare (docs/07, sectiunea 1)
    // @durata-sfarsit
  };
  root.DG = root.DG || {};
  root.DG.config = config;
  if (typeof module !== 'undefined' && module.exports) module.exports = config;
})(typeof window !== 'undefined' ? window : globalThis);
