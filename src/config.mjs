// SVE poslovne postavke na jednom mjestu. null = još nije upisano; `npm run provjera` ispisuje što nedostaje.
export const SITE = {
  live: true,                        // true = index, follow. false = cijeli web na noindex.
  domain: 'https://dostavabuketa.com',
  name: 'Dostava buketa',
  phone: '097 601 9558', phoneHref: '+385976019558', whatsapp: '385976019558', // broj s dostavaborova.com.hr
  email: null,
  company: null, oib: null, address: null, iban: null, register: null, // podaci tvrtke ili obrta
  hours: 'svaki dan od 8 do 20 h',
  gtag: 'G-6V0DX45G6J',                // ID mjerenja iz Google Analyticsa, 'G-...'. Google Ads konverzije uvozi iz Analyticsa.
  adsPurchase: null,                 // ostaje null dok se kupnja uvozi iz Analyticsa, inače se broji dvaput
  searchConsole: null,
  introduced: '2027-01-18',          // datum uvođenja cijena, uz sidrenu cijenu
  photos: 'primjer',                 // slike iz public/foto/studio (izrađene AI-jem, označene na webu). true kad u public/foto/<slug>.jpg stoje vaše fotografije
};
export const DELIVERY = {
  sunday: true,                      // potvrditi s knjigovođom prije objave
  hours: [8, 20],                    // dostava tijekom dana, bez izbora sata
  cutoff: 14, cutoffSunday: 12,      // rok za isti dan, jednak u cijelom Zagrebu
  closed: ['2026-12-25', '2026-12-26', '2027-01-01', '2027-03-28', '2027-12-25'],
  preorderOnly: ['2027-02-14', '2027-03-08', '2027-05-09'], // bez narudžbe isti dan
  maxDays: 90,
  kartica: 5,                        // doplata u eurima za poruku na kartici, neobavezno
};
export const WAVE = +(process.env?.VAL ?? 0); // 0 = samo stranice 17 gradskih četvrti; 1 i 2 grade i stranice manjih kvartova
export const CETVRTI = true;                  // false miče i stranice četvrti i poveznicu u podnožju
