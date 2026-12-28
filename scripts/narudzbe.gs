// Google Apps Script u tablici „Narudžbe dostavabuketa.com“ (Extensions > Apps Script): narudžbu s Vercela zapisuje u tablicu i šalje e-mailom.
// Dozvole su u appsscript.json: samo slanje e-maila i samo ova tablica, ne i ostale datoteke.
// Objava: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone. Adresa ide na Vercel kao NARUDZBE_URL i ne smije u javni kod.
const PRIMA = 'upiši adresu u Apps Scriptu, ne ovdje';
const STUPCI = ['Zaprimljeno', 'Broj', 'Dan dostave', 'Buket', 'Naplatiti €', 'Anonimno', 'Naručitelj', 'Telefon naručitelja', 'Adresa naručitelja', 'Primatelj', 'Telefon primatelja', 'Adresa primatelja', 'Tekst na kartici', 'Jezik'];
const PRIMATELJ = 10, PRIMATELJ_STUPACA = 4, CUVAJ_DANA = 60; // podatke primatelja brišemo 60 dana nakon dostave, kao što piše u pravilima privatnosti

function doPost(e) {
  const lock = LockService.getScriptLock();
  let zapisano = false;
  try {
    lock.waitLock(15000);
    const o = JSON.parse(e.postData.contents), cache = CacheService.getScriptCache(), id = String(o.id || '').slice(0, 60);
    if (!o.subject || !o.text) return odgovor({ ok: false });
    if (id && cache.get('mail' + id)) return odgovor({ ok: true }); // ista narudžba, već poslana
    // Tablica i mail ne ovise jedno o drugome.
    try {
      if (!(id && cache.get('red' + id))) zapisi(o.redak);
      zapisano = true;
      if (id) cache.put('red' + id, '1', 21600);
    } catch (err) { console.error('tablica: ' + err); }
    const napomena = zapisano ? '' : 'Ova narudžba NIJE zapisana u tablicu.';
    MailApp.sendEmail({ to: PRIMA, subject: String(o.subject).slice(0, 200), body: String(o.text).slice(0, 5000) + (napomena && '\n\n' + napomena), htmlBody: String(o.html || '').slice(0, 20000) + (napomena && '<p><b>' + napomena + '</b></p>'), name: 'Dostava buketa' });
    if (id) cache.put('mail' + id, '1', 21600);
    return odgovor({ ok: true });
  } catch (err) {
    console.error(err);
    return odgovor({ ok: false, zapisano });
  } finally { lock.releaseLock(); }
}
function zapisi(redak) {
  if (!Array.isArray(redak) || redak.length !== STUPCI.length - 1) throw new Error('neispravan redak');
  const s = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (!s.getLastRow()) { s.appendRow(STUPCI); s.setFrozenRows(1); }
  // Apostrof čuva početnu nulu u telefonu i sprječava da se upisani tekst izvrši kao formula.
  s.appendRow([new Date(), ...redak.map(x => typeof x === 'number' ? x : x ? "'" + String(x).slice(0, 300) : '')]);
  try { obrisiStare(s); } catch (err) { console.error('brisanje starih: ' + err); }
}
function obrisiStare(s) {
  const n = s.getLastRow() - 1; if (n < 1) return;
  const rok = Utilities.formatDate(new Date(Date.now() - CUVAJ_DANA * 864e5), 'Europe/Zagreb', 'yyyy-MM-dd'), v = s.getRange(2, 1, n, STUPCI.length).getValues();
  v.forEach((r, i) => { if (/^\d{4}-\d\d-\d\d$/.test(r[2]) && r[2] < rok && r.slice(PRIMATELJ - 1, PRIMATELJ - 1 + PRIMATELJ_STUPACA).some(String)) s.getRange(i + 2, PRIMATELJ, 1, PRIMATELJ_STUPACA).clearContent(); });
}
const odgovor = x => ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);

// Pokreni jednom iz uređivača: traži Googleove dozvole i zapisuje zaglavlje tablice.
function proba() {
  const s = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (!s.getLastRow()) { s.appendRow(STUPCI); s.setFrozenRows(1); }
  MailApp.sendEmail({ to: PRIMA, subject: 'Tablica narudžbi je uključena', body: 'Narudžbe s dostavabuketa.com zapisivat će se i u tablicu.', name: 'Dostava buketa' });
}
