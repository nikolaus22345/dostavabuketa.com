// Google Apps Script na računu trgovine: prima narudžbu s Vercela i šalje je e-mailom pod imenom „Dostava buketa".
// Objava: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone. Adresa ide na Vercel kao NARUDZBE_URL.
// Tko zna tu adresu može slati mailove samo na PRIMA, zato adresa ne smije u javni kod.
const PRIMA = 'upiši adresu u Apps Scriptu, ne ovdje';

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const o = JSON.parse(e.postData.contents), cache = CacheService.getScriptCache(), id = String(o.id || '').slice(0, 64);
    if (!o.subject || !o.text) return odgovor({ ok: false });
    if (id && cache.get(id)) return odgovor({ ok: true }); // ista narudžba, već poslana
    MailApp.sendEmail({ to: PRIMA, subject: String(o.subject).slice(0, 200), body: String(o.text).slice(0, 5000), htmlBody: String(o.html || '').slice(0, 20000), name: 'Dostava buketa' });
    if (id) cache.put(id, '1', 21600);
    return odgovor({ ok: true });
  } catch (err) {
    console.error(err);
    return odgovor({ ok: false });
  } finally { lock.releaseLock(); }
}
const odgovor = x => ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);

// Pokreni jednom iz uređivača: traži Googleovu dozvolu za slanje i šalje probni mail.
function proba() { MailApp.sendEmail({ to: PRIMA, subject: 'Slanje narudžbi je uključeno', body: 'Narudžbe s dostavabuketa.com stizat će na ovu adresu.', name: 'Dostava buketa' }); }
