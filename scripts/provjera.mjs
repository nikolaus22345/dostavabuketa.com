// Što još treba prije objave.
import { SITE, DELIVERY } from '../src/config.mjs';
const t = [];
for (const [k, n] of Object.entries({ company: 'naziv tvrtke ili obrta', oib: 'OIB', address: 'sjedište', iban: 'IBAN', register: 'registar', email: 'e-mail', gtag: 'oznaka Google Adsa', adsPurchase: 'oznaka konverzije kupnje', searchConsole: 'kod za Search Console' })) if (!SITE[k]) t.push(`config.mjs: nedostaje ${n}`);
if (SITE.photos !== true) t.push('fotografije: na webu su tuđi primjeri (CC BY). Prave slike buketa idu u public/foto/<slug>.jpg, zatim photos: true. Bez toga web ne može uživo');
if (DELIVERY.sunday) t.push('nedjelja: potvrdi s knjigovođom');
t.push('Vercel: postavi STRIPE_SECRET_KEY i napravi jednu probnu narudžbu'); if (!SITE.live) t.push('zadnji korak: SITE.live = true, tek tada Google indeksira web');
console.log(t.map(x => '○ ' + x).join('\n'));
