/* costuri.js - cât costă firma o oră de muncă, pe rol și segment (docs/22_costuri_romania.md, date/costuri_romania.json).
   lei/oră = costul lunar total suportat de firmă / ORE_LUNA. Script clasic: window.DG.costuri și module.exports. Fără DOM. */
(function (root) {
  'use strict';
  var ORE_LUNA = 160; // reperul ales: 20 zile x 8 ore (168 e contractual, 154,7 efectiv)
  var FIRMA_MICA = ['1', '2-5', '6-10'];
  var SURSA_REPER = 'INS TEMPO FOM121C (oct. 2025), actualizat cu INS 317/2026; cost total al firmei';
  var SURSA_OM = 'declarat de tine';

  // cost lunar total al firmei, lei: [jos, mijloc, sus]; aceleași cifre ca în date/costuri_romania.json
  var ROLURI = {
    'Personal administrativ': [5958, 7637, 9166],
    'Personal operațional': [5374, 6911, 8147],
    'Contabilitate': [6351, 9161, 9969],
    'Marketing': [7959, 12044, 14335],
    'Vânzări': [6029, 9237, 13402],
    'Editare video și design': [6243, 8395, 10996],
    'Specialiști': [7235, 14335, 21612],
    'Manageri': [8358, 13920, 20558],
    'Antreprenor': [8358, 13920, 20558]
  };
  var SEGMENTE = ['jos', 'mijloc', 'sus'];

  var ADM = 'Personal administrativ', OPE = 'Personal operațional', CON = 'Contabilitate', MKT = 'Marketing', VAN = 'Vânzări', EDI = 'Editare video și design', SPE = 'Specialiști', MAN = 'Manageri';
  // activitate -> [rol, motiv]
  var ROL = {
    v_cereri: [VAN, 'primul contact cu un posibil client'],
    v_oferte: [VAN, 'oferta și devizul țin de vânzare'],
    v_reveniri: [VAN, 'urmărirea ofertei până la răspuns'],
    v_prospectare: [VAN, 'căutare de clienți noi'],
    c_mesaje: [ADM, 'relația curentă cu clienții, muncă de funcționar'],
    c_programari: [ADM, 'muncă de secretariat'],
    c_stadiu: [ADM, 'informare și evidență'],
    c_recenzii: [MKT, 'imaginea firmei în public'],
    c_onboarding: [ADM, 'acte și pași standard la client nou'],
    a_facturi_emise: [ADM, 'emitere de documente, nu evidență contabilă'],
    a_documente: [ADM, 'muncă de birou'],
    a_incasari: [ADM, 'urmărirea plăților, muncă de birou'],
    a_comenzi: [ADM, 'preluare și evidență de comenzi'],
    a_rapoarte: [ADM, 'adunare de date și centralizare'],
    a_stocuri: [ADM, 'evidența stocurilor, funcționar (ISCO grupa 4)'],
    a_teren: [OPE, 'se completează de echipa din teren'],
    a_contracte: [ADM, 'pregătire după model, fără consultanță juridică'],
    a_recrutare: [ADM, 'doar programări și mesaje'],
    b_documente_clienti: [CON, 'documente care intră în contabilitate'],
    b_inregistrari: [CON, 'înregistrări contabile'],
    b_declaratii: [CON, 'declarații și termene fiscale'],
    b_salarii: [CON, 'salarizare'],
    m_postari: [MKT, 'conținut de promovare'],
    m_articole: [MKT, 'conținut de promovare'],
    m_anunturi: [MKT, 'anunțuri și fișe care vând'],
    m_reclame: [MKT, 'campanii plătite'],
    d_materiale: [EDI, 'design grafic'],
    f_clipuri: [EDI, 'montaj video'],
    r_concurenta: [MKT, 'cercetare de piață'],
    p_materiale: [SPE, 'dezvoltare de produs, muncă de specialitate'],
    q_verificare: [OPE, 'controlul lucrării înainte să plece'],
    k_coordonare: [MAN, 'muncă de conducere'],
    alta: [ADM, 'activitate nespecificată: luăm reperul de birou']
  };

  function esteTarif(v) { return typeof v === 'number' && isFinite(v) && v > 0; }
  function dinLunar(lei) { return lei / ORE_LUNA; }
  function inLunar(leiOra) { return leiOra * ORE_LUNA; }
  function rol(id) { return (ROL[id] || ROL.alta)[0]; }

  function segment(r, sector, marime) {
    if (sector === 'horeca') { return 'jos'; }
    if (r === 'Antreprenor') { return 'mijloc'; }
    if (r === OPE && sector === 'constructii') { return 'sus'; }
    if ((r === MKT || r === SPE) && FIRMA_MICA.indexOf(marime) >= 0) { return 'jos'; }
    return 'mijloc';
  }

  function tarif(r, sector, marime, om) {
    if (esteTarif(om)) { return { rol: r, segment: null, cost_lunar: inLunar(om), lei_ora: om, sursa: SURSA_OM }; }
    var s = segment(r, sector, marime), c = ROLURI[r][SEGMENTE.indexOf(s)];
    return { rol: r, segment: s, cost_lunar: c, lei_ora: dinLunar(c), sursa: SURSA_REPER };
  }

  // acts: [{id, ore:{mid}|null, pondere: 0..1|null}]; o = {sector, marime, solo, tarif_eu, tarif_om} (lei/oră)
  function tabel(acts, o) {
    var peId = {}, lista = [];
    var sef = function (id) { return tarif(o.solo ? rol(id) : 'Antreprenor', o.sector, o.marime, o.tarif_eu); };
    var echipa = function (id) { return o.solo ? sef(id) : tarif(rol(id), o.sector, o.marime, o.tarif_om); };
    acts.forEach(function (x) {
      var eu = sef(x.id), om = echipa(x.id), p = x.pondere;
      peId[x.id] = { eu: eu.lei_ora, om: om.lei_ora };
      var r;
      if (p === 1) { r = Object.assign({ id: x.id }, eu); }
      else if (p === 0) { r = Object.assign({ id: x.id }, om); }
      else {
        var ora = p === null ? (eu.lei_ora + om.lei_ora) / 2 : p * eu.lei_ora + (1 - p) * om.lei_ora;
        r = { id: x.id, rol: eu.rol === om.rol ? om.rol : eu.rol + ' + ' + om.rol, segment: eu.segment === om.segment ? om.segment : null,
          cost_lunar: inLunar(ora), lei_ora: ora, sursa: eu.sursa === om.sursa ? om.sursa : SURSA_OM + ' și reper INS' };
        if (p === null) { r.lei_ora_min = Math.min(eu.lei_ora, om.lei_ora); r.lei_ora_max = Math.max(eu.lei_ora, om.lei_ora); }
      }
      lista.push(r);
    });
    // media ponderată cu orele fiecăruia; fără ore, media simplă
    function medie(cine, implicit) {
      var sus = 0, jos = 0;
      acts.forEach(function (x) {
        if (!x.ore) { return; }
        var parte = x.pondere === null ? 0.5 : (cine === 'eu' ? x.pondere : 1 - x.pondere);
        sus += x.ore.mid * parte * peId[x.id][cine];
        jos += x.ore.mid * parte;
      });
      if (!jos) {
        acts.forEach(function (x) { sus += peId[x.id][cine]; jos += 1; });
      }
      return Math.round((jos ? sus / jos : implicit) * 100) / 100;
    }
    var out = {
      eu: esteTarif(o.tarif_eu) ? o.tarif_eu : medie('eu', sef('alta').lei_ora),
      om: esteTarif(o.tarif_om) ? o.tarif_om : medie('om', echipa('alta').lei_ora),
      implicit: !esteTarif(o.tarif_eu) && !esteTarif(o.tarif_om),
      pe_activitate: lista
    };
    // neenumerabil: rezultatul rămâne date simple (comparabil și serializabil)
    Object.defineProperty(out, 'de', { value: function (id) { return peId[id] || { eu: sef(id).lei_ora, om: echipa(id).lei_ora }; } });
    return out;
  }

  // reperele medii pentru niște răspunsuri, fără ore calculate (formulare, povestea dinainte de rezultat)
  function medii(a) {
    var solo = a.marime === '1';
    var acts = (Array.isArray(a.activitati) ? a.activitati : []).map(function (id) {
      var c = (a.cine_act || {})[id];
      return { id: id, ore: null, pondere: solo || c === 'eu' ? 1 : (c === 'echipa' ? 0 : null) };
    });
    return tabel(acts, { sector: a.sector, marime: a.marime, solo: solo, tarif_eu: a.tarif_eu, tarif_om: a.tarif_om });
  }

  var costuri = { ORE_LUNA: ORE_LUNA, ROLURI: ROLURI, ROL: ROL, SURSA_REPER: SURSA_REPER, rol: rol, segment: segment, tarif: tarif, tabel: tabel, medii: medii, dinLunar: dinLunar, inLunar: inLunar };

  if (typeof module !== 'undefined' && module.exports) { module.exports = costuri; }
  root.DG = root.DG || {};
  root.DG.costuri = costuri;
})(typeof window !== 'undefined' ? window : globalThis);
