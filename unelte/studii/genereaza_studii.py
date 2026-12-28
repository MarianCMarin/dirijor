"""Genereaza studii-de-caz.html in clona site-ului, din antetul si subsolul index.html."""
import re
import sys

SITE = sys.argv[1]
idx = open(f"{SITE}/index.html", encoding="utf-8").read()

head_end = idx.index("</head>")
head = idx[:head_end]
TITLU = "Studii de caz - Dirijor"
DESC = "Trei sisteme construite și folosite în afaceri reale: ce problemă rezolvă, ce face AI-ul, ce rămâne la om și ce rezultate au, spuse deschis."
head = re.sub(r"<title>.*?</title>", f"<title>{TITLU}</title>", head)
head = re.sub(r'(name="description" content=")[^"]*', r"\g<1>" + DESC, head)
head = re.sub(r'(property="og:title" content=")[^"]*', r"\g<1>" + TITLU, head)
head = re.sub(r'(property="og:description" content=")[^"]*', r"\g<1>" + DESC, head)
head = head.replace('content="https://dirijorai.com/"', 'content="https://dirijorai.com/studii-de-caz.html"')
head = head.replace('href="https://dirijorai.com/"', 'href="https://dirijorai.com/studii-de-caz.html"')
head = re.sub(r'<script src="https://cdn.jsdelivr.net/npm/@emailjs.*?</script>\n<script>.*?</script>\n', "", head, flags=re.S)
assert "emailjs" not in head

CSS = """<style>
.sc-art{padding:72px 0;border-top:1px solid var(--line)}
.sc-art:first-of-type{border-top:0}
.sc-meta{font-size:17px;line-height:27px;color:var(--ink-muted);margin:16px 0 0;max-width:760px}
.sc-g{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:40px}
.sc-b{background:#fff;border:1px solid var(--line);border-radius:var(--r-lg);padding:28px}
.v4-alb .sc-b{background:var(--mist)}
.sc-b h3{font-family:var(--font-display);font-size:20px;line-height:28px;font-weight:800;color:var(--ink);margin:0 0 12px}
.sc-b p,.sc-b li{font-size:16px;line-height:26px;color:var(--ink);margin:0}
.sc-b p+p{margin-top:12px}
.sc-b ul{margin:0;padding-left:20px}.sc-b li+li{margin-top:8px}
.sc-lat{grid-column:1/-1}
.sc-nr{display:flex;flex-wrap:wrap;gap:16px 40px}
.sc-nr div{min-width:180px;flex:1}
.sc-nr b{display:block;font-family:var(--font-display);font-weight:800;font-size:44px;line-height:50px;color:var(--petrol)}
.sc-nr span{display:block;font-size:15px;line-height:23px;color:var(--ink-muted);margin-top:4px}
.sc-des{border-left:4px solid var(--coral);background:var(--coral-soft)!important;border-color:var(--coral-soft);border-left-color:var(--coral)}
.sc-alb{color:#fff!important;border-color:#fff!important;background:transparent!important}
.sc-cta{display:flex;flex-wrap:wrap;gap:16px;margin-top:32px}
@media (max-width:760px){.sc-g{grid-template-columns:1fr}.sc-b{padding:22px}.sc-nr b{font-size:36px;line-height:42px}.sc-art{padding:56px 0}}
</style>
"""
head = head + CSS

top = idx[head_end:idx.index("<main>") + len("<main>")]
top = top.replace('href="#"', 'href="index.html"')
top = re.sub(r'href="#([a-z-]+)"', r'href="index.html#\1"', top)
foot = idx[idx.index("</main>"):]
foot = re.sub(r'href="#([a-z-]+)"', r'href="index.html#\1"', foot)
foot = re.sub(r'<script src="lista.js[^"]*"></script>\n', "", foot)
foot = foot.replace('<a href="servicii.html">Automatizări făcute pentru firma ta</a>',
                    '<a href="servicii.html">Automatizări făcute pentru firma ta</a><a href="studii-de-caz.html">Studii de caz</a>')


def lista(xs):
    return "<ul>" + "".join(f"<li>{x}</li>" for x in xs) + "</ul>"


def nr(xs):
    return '<div class="sc-nr">' + "".join(f"<div><b>{a}</b><span>{b}</span></div>" for a, b in xs) + "</div>"


def studiu(i, fundal, eticheta, titlu, meta, problema, construit, om, rezultat, deschis, aplicatii=None):
    lat = f'<div class="sc-b sc-lat"><h3>Aplicații legate</h3><p>{aplicatii}</p></div>' if aplicatii else ""
    return f"""<section class="v4 {fundal} sc-art" id="studiul-{i}" aria-labelledby="t-s{i}">
  <div class="wrap">
    <span class="v4-lbl">{eticheta}</span>
    <h2 id="t-s{i}" class="v4-h2">{titlu}</h2>
    <p class="sc-meta">{meta}</p>
    <div class="sc-g">
      <div class="sc-b"><h3>Problema</h3>{problema}</div>
      <div class="sc-b"><h3>Ce am construit</h3>{construit}</div>
      <div class="sc-b sc-lat"><h3>Rezultatul</h3>{rezultat}</div>
      <div class="sc-b"><h3>Ce rămâne la om</h3><p>{om}</p></div>
      <div class="sc-b sc-des"><h3>Ce spunem deschis</h3>{deschis}</div>
      {lat}
    </div>
  </div>
</section>
"""


intro = """<section class="v4 v4-ink" id="studii" aria-labelledby="t-studii">
  <div class="wrap">
    <span class="v4-lbl">Studii de caz</span>
    <h1 id="t-studii" class="v4-h2">Trei sisteme care lucrează în afaceri reale. Cu tot ce merge și tot ce nu merge încă.</h1>
    <p class="v4-sub">Pentru fiecare: problema, ce face sistemul, ce rămâne la om și ce cifre putem dovedi. Numele clienților și datele lor nu sunt afișate.</p>
  </div>
</section>
"""

s1 = studiu(
    1, "v4-mist", "Studiul 1 · Magazin online",
    "Comanda ajunge singură la depozit și la factură",
    "Un magazin online de suplimente alimentare, cu depozit extern și program de facturare separat.",
    "<p>Fiecare comandă trebuia mutată de mână: din magazin la depozit, apoi urmărită până la expediere, apoi facturată.</p>"
    "<p>În septembrie 2026 a apărut și o problemă mai gravă: unele plăți cu cardul nu ajungeau în magazin. Clientul plătise, dar comanda rămânea „neplătită”, deci nu pleca nicăieri.</p>",
    lista([
        "Comanda plătită pleacă automat la depozit, în formatul cerut de depozit.",
        "Când depozitul confirmă expedierea, comanda se marchează ca trimisă, cu lotul și termenul de valabilitate.",
        "Factura intră singură în programul de facturare.",
        "La fiecare 5 minute, sistemul compară plățile primite de procesator cu comenzile din magazin. Cazurile clare se închid singure. Cele ciudate ajung la om, cu explicația scrisă în română.",
        "Alertele merg la oamenii potriviți și revin până când cineva le rezolvă.",
    ]),
    "Confirmarea plăților prin ordin de plată, după verificarea în bancă. Deciziile pe cazurile ciudate: sumă diferită, plată dublă, plată pe o comandă anulată. Extrasul bancar.",
    nr([("9", "comenzi reale au trecut prin tot drumul, de la plată la depozit și la facturare, în octombrie și noiembrie 2026"),
        ("5 min", "intervalul la care plățile sunt comparate cu comenzile")]),
    "<p>Aici lucrează în principal automatizare clasică: reguli și legături între aplicații. AI-ul intră doar la cazurile neclare de plată, iar regulile sunt scrise astfel încât modelul să nu poată închide singur o comandă refuzată. Nu am măsurat ore economisite.</p>",
    "Magazinul online, depozitul, programul de facturare, procesatorul de plăți, emailul pentru alerte.",
)

s2 = studiu(
    2, "v4-alb", "Studiul 2 · Program online",
    "Plata, factura și accesul se verifică singure în fiecare dimineață",
    "O afacere din familie: un program online pentru femei cu epuizare, construit în jurul unei singure experte, cu 8 canale de comunicare.",
    "<p>Fiecare cumpărare cerea pași manuali: verifici plata, emiți factura, dai acces la program.</p>"
    "<p>Conținutul zilnic pe mai multe rețele depindea de o singură persoană, care nu mai avea timp să filmeze și nici să citească tabele.</p>",
    lista([
        "Plată, factură, acces: după plată, cursanta primește automat contul și factura. În fiecare dimineață la 07:10 sistemul verifică dacă numărul de plăți, de facturi și de accese este același.",
        "Conținut zilnic cu verificare: agenții AI scriu ciornele, o verificare automată oprește textele care încalcă regulile, apoi programarea și publicarea merg singure.",
        "O coadă unică de sarcini pentru toată afacerea, împărțită pe departamente, cu reguli clare despre ce face sistemul singur și ce ajunge la om.",
        "Vocea expertei, învățată din 404 clipuri ale ei, aproape 300 de ore, transcrise și analizate.",
        "Un panou de aprobare pe telefon, unde experta aprobă postările cu o notă vocală (prototip).",
    ]),
    "Banii, conturile, contractele, comentariile publice și aprobarea conținutului.",
    nr([("2.661", "sarcini închise între 11 noiembrie și 15 decembrie 2026"),
        ("78%", "făcute de scripturi clasice; 21% de agenți AI, 1% de oameni"),
        ("5 = 5 = 5", "plăți, facturi și accese, cu zero diferențe la verificarea de dimineață")]),
    "<p>Cele 5 vânzări sunt din august 2026, dinaintea sistemului. Până acum sistemul a pus ordine și a dus volumul de lucru. Vânzări noi nu a adus încă.</p>"
    "<p>Am aflat și de ce: doar 4 din 173 de postări trimiteau spre pagina de înscriere. Asta am corectat primul.</p>",
    "Procesatorul de plăți, programul de facturare, site-ul cu zona clientei, rețelele sociale, Google Sheets, emailul.",
)

s3 = studiu(
    3, "v4-mist", "Studiul 3 · Dirijor",
    "Propriul meu sistem: AI care se oprește singur când ceva nu e în regulă",
    "Dirijor, agenția mea. Sistemul pe care îl folosesc zilnic și pe care îl testez înainte să-l instalez la altcineva.",
    "<p>Agenții AI pot trimite, publica sau modifica lucruri fără să știi. Un antreprenor are nevoie de un sistem care pregătește tot, dar nu iese în lume fără acordul lui.</p>",
    lista([
        "5 niveluri de permisiune, de la „doar citește” până la „preț, contract, plată”, care rămân doar la mine.",
        "11 departamente cu sarcini clare: direcțiune, research, conținut, social, vânzări, livrare, calitate, tehnic, video.",
        "Un plan al zilei pe care directorul AI îl face singur: sarcini pe departamente, în ordinea corectă, cu deciziile care îmi revin mie puse separat.",
        "O verificare automată a textelor, după regulile mele de scris.",
        "O pază care oprește totul dacă cineva schimbă regulile sau codul fără semnătura mea.",
    ]),
    "Prețurile, contractele, plățile, orice trimitere sau publicare nouă și semnătura pe regulile sistemului.",
    nr([("13", "opriri ale publicării făcute de pază, între 28 noiembrie și 8 decembrie 2026, fiecare cu motivul exact"),
        ("294", "teste automate care trec"),
        ("29", "sarcini într-un plan al zilei generat la cerere, cu 3 decizii pregătite pentru mine")]),
    "<p>Dirijor nu are încă clienți. Pe LinkedIn a publicat singur doar 2 postări.</p>"
    "<p>Opririle au scos la iveală și un defect al meu: un timp, alertele nu ajungeau la mine. L-am reparat. Asta arăt aici: un sistem care se oprește și spune de ce.</p>",
)

final = """<section class="v4 v4-petrol" id="pasul-urmator" aria-labelledby="t-urm">
  <div class="wrap">
    <span class="v4-lbl">Pasul următor</span>
    <h2 id="t-urm" class="v4-h2">Vrei să vezi ce ar putea prelua un sistem ca acestea în afacerea ta?</h2>
    <p class="v4-sub">Diagnosticul durează cam 3 minute și îți arată de unde ai începe.</p>
    <div class="sc-cta"><a class="btn btn-coral" href="diagnostic/" data-ev="studii_diagnostic">Fă diagnosticul gratuit</a><a class="btn btn-line sc-alb" href="index.html#lista" data-ev="studii_lista">Intră pe lista Academiei</a></div>
    <p class="v4p-nota">Cifrele numără activități executate și verificate. Nu sunt ore economisite sau vânzări, cu excepția celor spuse explicit. Datele clienților nu sunt afișate.</p>
  </div>
</section>
"""

out = head + top + "\n" + intro + s1 + s2 + s3 + final + foot
open(f"{SITE}/studii-de-caz.html", "w", encoding="utf-8", newline="\n").write(out)
print("ok", len(out))
