// Naslovi i opisi za rezultate pretrage. Naslov je velikim slovima i mora stati u oko 580 px (Arial 20 px), inače ga Google reže.
const SIR = { ' ': 278, '|': 260, '-': 333, '–': 556, ',': 278, '.': 278, ':': 278, '?': 611, '’': 222, '€': 556, '&': 667, I: 278, J: 500, L: 556, M: 833, W: 944, G: 778, O: 778, Q: 778, T: 611, F: 611, Z: 611, Ž: 611, C: 722, Č: 722, Ć: 722, D: 722, Đ: 722, H: 722, N: 722, R: 722, U: 722 };
export const sirina = s => [...s].reduce((t, c) => t + (SIR[c] ?? (/\d/.test(c) ? 556 : 667)), 0) * .02;
export const MAX = 580;
/** Prvi prijedlog koji stane, velikim slovima. */
export const naslov = (...n) => { const v = n.map(x => x.toLocaleUpperCase('hr-HR')); return v.find(x => sirina(x) <= MAX) || v.at(-1); };
/** Opis dopuni najduljom rečenicom koja stane u 155 znakova. */
export const opis = (d, dodaci) => { const m = dodaci.map(x => d + ' ' + x).filter(x => x.length <= 155).sort((a, b) => b.length - a.length)[0]; return d.length >= 120 ? d : m || d; };

export const DODACI = {
  hr: ['Brza dostava danas uz narudžbu do 14 h, povoljna cijena i dostava u cijeni.', 'Brza dostava danas uz narudžbu do 14 h, povoljna cijena.', 'Brza dostava danas i povoljna cijena.', 'Brza dostava danas.'],
  en: ['Fast same-day delivery when you order by 2 pm, delivery included.', 'Fast same-day delivery when you order by 2 pm.', 'Fast same-day delivery, fair price.'],
  hrUnaprijed: ['Povoljna cijena s dostavom u Zagrebu, a datum birate sami.', 'Povoljna cijena s dostavom.'],
  enUnaprijed: ['Delivery in Zagreb is included and you choose the day.', 'Delivery is included.'],
  hrInfo: ['Dostava buketa Zagreb: od 49 € s dostavom, isti dan i nedjeljom, uz narudžbu do 14 h.', 'Dostava buketa Zagreb, od 49 € s dostavom.'],
  enInfo: ['Dostava buketa: flower delivery in Zagreb from €49, same day and on Sundays, order by 2 pm.', 'Flower delivery in Zagreb from €49, same day and Sundays.'],
};
// Ručno pisani naslovi po adresi. Stranice buketa, četvrti i bolnica dobivaju ih po obrascu u build.mjs.
export const NASLOVI = {
  '/': 'Dostava buketa Zagreb danas | Od 49 €',
  '/buketi': 'Buketi s dostavom Zagreb | Od 49 €',
  '/buketi/rozi-buketi': 'Rozi buketi Zagreb | Dostava od 49 €',
  '/buketi/do-50-eura': 'Buketi do 50 € | Brza dostava Zagreb',
  '/prigode/ljubav': 'Buket za godišnjicu | Dostava od 49 €',
  '/prigode/valentinovo': 'Buket za Valentinovo 2027 | Zagreb',
  '/prigode/rodendan': 'Rođendanski buket | Dostava danas',
  '/prigode/majcin-dan': 'Buket za Majčin dan | Zagreb od 49 €',
  '/prigode/dan-zena': 'Cvijeće za Dan žena | Dostava Zagreb',
  '/prigode/rodenje-djeteta': 'Buket za rođenje djeteta | Zagreb',
  '/prigode/promocija': 'Buket za promociju | Dostava Zagreb',
  '/prigode/hvala': 'Buket za zahvalu | Dostava od 49 €',
  '/prigode/za-tvrtke': 'Buketi za tvrtke Zagreb | račun na tvrtku',
  '/dostava-cvijeca-zagreb': 'Dostava cvijeća Zagreb | Od 49 €',
  '/dostava-ruza-zagreb': 'Dostava ruža Zagreb danas | 69 €',
  '/dostava-buketa-isti-dan': 'Brza dostava cvijeća Zagreb | Danas',
  '/anonimna-dostava-cvijeca': 'Anonimna dostava cvjetnih buketa',
  '/dostava-buketa-nedjeljom': 'Dostava cvijeća nedjeljom Zagreb',
  '/dostava-buketa': 'Gdje dostavljamo bukete | Cijeli Zagreb',
  '/dostava-buketa/bolnice': 'Dostava cvijeća u bolnicu | Zagreb',
  '/savjeti': 'Savjeti o cvijeću i buketima',
  '/savjeti/koliko-ruza-pokloniti': 'Koliko ruža pokloniti? Značenje broja',
  '/savjeti/kako-produziti-trajanje-buketa': 'Kako da buket traje dulje? 3 koraka',
  '/savjeti/sto-napisati-na-karticu': 'Poruke uz cvijeće: 24 primjera',
  '/savjeti/cvijece-u-bolnici': 'Smije li se cvijeće nositi u bolnicu?',
  '/savjeti/cvijece-za-prvi-spoj': 'Koje cvijeće za prvi spoj?',
  '/savjeti/znacenje-boja-cvijeca': 'Značenje boja cvijeća i ruža',
  '/savjeti/buket-za-valentinovo-kad-naruciti': 'Kad naručiti cvijeće za Valentinovo?',
  '/savjeti/cvijece-sigurno-za-macke': 'Koje je cvijeće sigurno za mačke?',
  '/savjeti/kako-poslati-cvijece-iz-inozemstva': 'Slanje cvijeća u Hrvatsku | Zagreb',
  '/savjeti/cvijece-u-ured': 'Kako poslati cvijeće u ured?',
  '/dostava-i-placanje': 'Dostava i plaćanje | Buketi Zagreb',
  '/cesta-pitanja': 'Dostava buketa: česta pitanja',
  '/o-nama': 'O nama | Dostava buketa Zagreb',
  '/kontakt': 'Kontakt | Dostava buketa Zagreb',
  '/reklamacije': 'Reklamacije | Dostava buketa Zagreb',
  '/cjenik': 'Cjenik buketa s dostavom | Zagreb',
  '/opci-uvjeti': 'Opći uvjeti | Dostava buketa Zagreb',
  '/privatnost': 'Privatnost | Dostava buketa Zagreb',
  '/kolacici': 'Kolačići | Dostava buketa Zagreb',
  '/en': 'Flower Delivery Zagreb Today | €49',
  '/en/bouquets': 'Bouquets Delivered in Zagreb | €49',
  '/en/send-flowers-to-zagreb': 'Send Flowers to Zagreb | From €49',
  '/en/same-day-flower-delivery-zagreb': 'Same-Day Flower Delivery Zagreb',
  '/en/anonymous-flower-delivery-zagreb': 'Anonymous Flower Delivery Zagreb',
  '/en/sunday-flower-delivery-zagreb': 'Sunday Flower Delivery Zagreb | €49',
  '/en/red-roses-delivery-zagreb': 'Red Roses Delivery Zagreb | €69',
  '/en/birthday-flowers-zagreb': 'Birthday Flowers Zagreb | From €49',
  '/en/valentines-day-flowers-zagreb': 'Valentine’s Day Flowers Zagreb 2027',
  '/en/new-baby-flowers-zagreb': 'New Baby Flowers Zagreb | From €49',
  '/en/hotel-flower-delivery-zagreb': 'Hotel Flower Delivery Zagreb | €49',
  '/en/delivery': 'Delivery and Payment | Zagreb Flowers',
  '/en/faq': 'Flower Delivery Zagreb | FAQ',
  '/en/contact': 'Contact | Flower Delivery Zagreb',
  '/en/complaints': 'Complaints | Flower Delivery Zagreb',
  '/en/terms': 'Terms | Flower Delivery Zagreb',
  '/en/privacy': 'Privacy | Flower Delivery Zagreb',
  '/en/cookies': 'Cookies | Flower Delivery Zagreb',
};
export const UNAPRIJED = ['/prigode/valentinovo', '/prigode/majcin-dan', '/prigode/dan-zena', '/en/valentines-day-flowers-zagreb', '/buket/tulipani', '/en/bouquet/tulips'];

/* Ručno napisani opisi: 51 ruža se naručuje dan ranije, a nedjeljom je rok 12 h */
export const OPISI = {
  '/buket/crvene-ruze': '15, 25 ili 51 crvena ruža od 69 € s uključenom dostavom u Zagrebu. Do 25 ruža stiže danas uz narudžbu do 14 h, 51 ruža dan ranije.',
  '/dostava-ruza-zagreb': 'Crvene, roze i bijele ruže s dostavom u Zagrebu: 15 ruža 69 €, 25 ruža 109 €, 51 ruža 199 €. Brza dostava danas do 25 ruža, uz narudžbu do 14 h.',
  '/en/red-roses-delivery-zagreb': 'Red roses delivered in Zagreb: 15 for €69, 25 for €109, 51 for €199, delivery included. Up to 25 roses arrive today if you order by 2 pm.',
  '/en/bouquet/red-roses': '15, 25 or 51 red roses from €69 with delivery in Zagreb included. Up to 25 roses arrive today if you order by 2 pm, 51 need a day’s notice.',
  '/dostava-buketa-nedjeljom': 'Buket nedjeljom na zagrebačku adresu, od 8 do 20 h. Naručite unaprijed ili do 12 h za isti dan. Od 49 €, dostava uključena, bez nedjeljne doplate.',
  '/en/sunday-flower-delivery-zagreb': 'Flowers delivered in Zagreb on Sundays from 8 am to 8 pm, at the same price, from €49. Order ahead, or by noon for delivery the same day.',
};
