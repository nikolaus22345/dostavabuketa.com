// Prima narudžbu, provjerava je i otvara Stripe Checkout. Ključ: varijabla okruženja STRIPE_SECRET_KEY.
import { priceOrder } from '../src/products.mjs';
import { DELIVERY, SITE } from '../src/config.mjs';
import { zgNow, slotsFor, inSeason, izvanZagreba } from '../src/rules.mjs';
import { T } from '../src/jezici.mjs';
const GR = { hr: ['Buket više nije u ponudi.', 'Taj termin više nije slobodan. Odaberite drugi.', 'Nedostaju podaci primatelja ili vaš kontakt.', 'Zasad dostavljamo samo unutar Grada Zagreba.', 's dostavom'], en: ['This bouquet is no longer available.', 'That time slot is no longer free. Please choose another.', 'Recipient details or your contact are missing.', 'For now we only deliver within the City of Zagreb.', 'delivery included'] };
const cut = (v, n) => String(v ?? '').trim().slice(0, n);

export function check(o, now = zgNow()) {
  const jezik = o.jezik === 'en' ? 'en' : 'hr', G = GR[jezik];
  const pr = priceOrder({ slug: o.slug, size: Number.isInteger(o.size) ? o.size : 0, addons: Array.isArray(o.addons) ? o.addons : [] });
  if (!pr) return { greska: G[0] };
  const slot = slotsFor(o.datum, now, DELIVERY).find(s => s.join('–') === o.termin);
  if (!slot || !inSeason(pr.p, o.datum) || (pr.size[3]?.lead && o.datum === now.iso)) return { greska: G[1] };
  const d = { ime: cut(o.ime, 80), tel: cut(o.tel, 30), adresa: cut(o.adresa, 160), mojtel: cut(o.mojtel, 30), mail: cut(o.mail, 120), kartica: cut(o.kartica, 200), napomena: cut(o.napomena, 300) };
  if (d.ime.length < 2 || !/\d/.test(d.adresa) || d.tel.length < 8 || d.mojtel.length < 8 || !/^\S+@\S+\.\S+$/.test(d.mail)) return { greska: G[2] };
  if (izvanZagreba(d.adresa)) return { greska: G[3] };
  return { jezik, pr, d, datum: o.datum, termin: o.termin };
}
export function stripeBody(v, base) {
  const b = new URLSearchParams({ mode: 'payment', locale: v.jezik, customer_email: v.d.mail, success_url: `${base}${T[v.jezik].hvala}?id={CHECKOUT_SESSION_ID}`, cancel_url: `${base}${T[v.jezik].narudzba}` });
  const en = v.jezik === 'en', items = [[`${en ? v.pr.p.en.name : v.pr.p.name}, ${v.pr.size[0]}, ${GR[v.jezik][4]}`, v.pr.size[1]], ...v.pr.addons.map(a => [en ? a.en[0] : a.name, a.price])], buket = `${v.pr.p.name}, ${v.pr.size[0]}`; // u Stripeu nama uvijek hrvatski naziv
  items.forEach(([n, c], i) => { b.set(`line_items[${i}][quantity]`, 1); b.set(`line_items[${i}][price_data][currency]`, 'eur'); b.set(`line_items[${i}][price_data][unit_amount]`, Math.round(c * 100)); b.set(`line_items[${i}][price_data][product_data][name]`, n); });
  const meta = { jezik: v.jezik, buket, dodaci: v.pr.addons.map(a => a.name).join(', '), datum: v.datum, termin: v.termin + ' h', prima: v.d.ime, telefon: v.d.tel, adresa: v.d.adresa, kartica: v.d.kartica, narucitelj: v.d.mojtel, napomena: v.d.napomena };
  for (const [k, x] of Object.entries(meta)) if (x) { b.set(`metadata[${k}]`, x); b.set(`payment_intent_data[metadata][${k}]`, x); }
  b.set('payment_intent_data[description]', `${v.datum} ${v.termin} h: ${buket}`);
  return b;
}
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ greska: 'Samo POST.' });
  const v = check(req.body && typeof req.body === 'object' ? req.body : {});
  if (v.greska) return res.status(400).json(v);
  const key = process.env.STRIPE_SECRET_KEY; if (!key) return res.status(503).json({ greska: 'Plaćanje još nije uključeno.' });
  const base = process.env.VERCEL_ENV === 'production' ? SITE.domain : `https://${process.env.VERCEL_URL || 'localhost:3000'}`;
  const r = await fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/x-www-form-urlencoded' }, body: stripeBody(v, base) });
  const j = await r.json(); if (!r.ok) { console.error('stripe', r.status, j.error?.code); return res.status(502).json({ greska: 'Plaćanje trenutno ne radi.' }); }
  res.status(200).json({ url: j.url });
}
