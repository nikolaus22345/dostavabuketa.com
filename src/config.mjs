// SVE poslovne postavke na jednom mjestu. null = još nije upisano; `npm run provjera` ispisuje što nedostaje.
export const SITE = {
  live: false,                       // false = tražilice ne indeksiraju web. Prebaci na true na dan objave.
  domain: 'https://dostavabuketa.com',
  name: 'Dostava buketa',
  phone: '097 601 9558', phoneHref: '+385976019558', whatsapp: '385976019558', // broj s dostavaborova.com.hr
  email: null,
  company: null, oib: null, address: null, iban: null, register: null, // podaci tvrtke ili obrta
  hours: 'svaki dan od 8 do 20 h',
  gtag: null, adsPurchase: null,     // npr. 'AW-123456789' i 'AW-123456789/AbCdEf'
  searchConsole: null,
  introduced: '2027-01-18',          // datum uvođenja cijena, uz sidrenu cijenu
  photos: 'primjer',                 // tuđe CC BY fotografije iz public/foto/primjer. true kad u public/foto/<slug>.jpg stoje slike pravih buketa (4:5)
};
export const DELIVERY = {
  sunday: true,                      // potvrditi s knjigovođom prije objave
  slots: [[8, 12], [12, 16], [16, 20]],
  cutoff: 14, cutoffSunday: 12,      // rok za isti dan
  cutoffBy: { sesvete: 12, brezovica: 12, podsljeme: 12 }, // rubne četvrti
  closed: ['2026-12-25', '2026-12-26', '2027-01-01', '2027-03-28', '2027-12-25'],
  preorderOnly: ['2027-02-14', '2027-03-08', '2027-05-09'], // bez narudžbe isti dan
  maxDays: 90,
};
export const WAVE = +(process.env?.VAL || 1); // VAL=2 gradi i ostale kvartove; prije toga im upiši vlastiti tekst
