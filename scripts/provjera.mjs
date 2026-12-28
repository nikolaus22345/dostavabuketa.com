// Što još treba prije objave.
import { SITE, DELIVERY } from '../src/config.mjs';
const t = [];
for (const [k, n] of Object.entries({ company: 'naziv tvrtke ili obrta', oib: 'OIB', address: 'sjedište', iban: 'IBAN', register: 'registar', email: 'e-mail', gtag: 'oznaka Google Adsa', adsPurchase: 'oznaka konverzije kupnje', searchConsole: 'kod za Search Console' })) if (!SITE[k]) t.push(`config.mjs: nedostaje ${n}`);
if (SITE.photos !== true) t.push('fotografije: na webu su AI ilustracije (public/foto/studio). Prave slike buketa idu u public/foto/<slug>.jpg, zatim photos: true');
if (DELIVERY.sunday) t.push('nedjelja: potvrdi s knjigovođom');
t.push('Vercel: potvrdi FormSubmit i postavi FORMSUBMIT_ALIAS pa napravi probnu narudžbu'); if (!SITE.live) t.push('zadnji korak: SITE.live = true, tek tada Google indeksira web');
console.log(t.map(x => '○ ' + x).join('\n'));
