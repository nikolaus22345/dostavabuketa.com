// Prima narudžbu, provjerava je i otvara Stripe Checkout. Ključ: varijabla okruženja STRIPE_SECRET_KEY.
import { priceOrder } from '../src/products.mjs';
import { QUARTERS, DISTRICTS } from '../src/places.mjs';
import { DELIVERY, SITE } from '../src/config.mjs';
import { zgNow, slotsFor, inSeason } from '../src/rules.mjs';
const PLACE = Object.fromEntries([...QUARTERS.map(q => [q.name, q.district]), ...DISTRICTS.map(d => [d.name, d.slug])]);
const cut = (v, n) => String(v ?? '').trim().slice(0, n);

export function check(o, now = zgNow()) {
  const pr = priceOrder({ slug: o.slug, size: Number.isInteger(o.size) ? o.size : 0, addons: Array.isArray(o.addons) ? o.addons : [] });
  if (!pr) return { greska: 'Buket više nije u ponudi.' };
  const dist = PLACE[o.mjesto]; if (!dist) return { greska: 'Odaberite kvart s popisa.' };
  const slot = slotsFor(o.datum, dist, now, DELIVERY).find(s => s.join('–') === o.termin);
  if (!slot || !inSeason(pr.p, o.datum) || (pr.p.lead && o.datum === now.iso)) return { greska: 'Taj termin više nije slobodan. Odaberite drugi.' };
  const d = { ime: cut(o.ime, 80), tel: cut(o.tel, 30), adresa: cut(o.adresa, 160), mojtel: cut(o.mojtel, 30), mail: cut(o.mail, 120), kartica: cut(o.kartica, 200), napomena: cut(o.napomena, 300) };
  if (d.ime.length < 2 || !/\d/.test(d.adresa) || d.tel.length < 8 || d.mojtel.length < 8 || !/^\S+@\S+\.\S+$/.test(d.mail)) return { greska: 'Nedostaju podaci primatelja ili vaš kontakt.' };
  return { pr, d, mjesto: o.mjesto, datum: o.datum, termin: o.termin };
}
export function stripeBody(v, base) {
  const b = new URLSearchParams({ mode: 'payment', locale: 'hr', customer_email: v.d.mail, success_url: `${base}/hvala?id={CHECKOUT_SESSION_ID}`, cancel_url: `${base}/narudzba` });
  const items = [[`${v.pr.p.name}${v.pr.size[0] ? ' ' + v.pr.size[0] : ''}, s dostavom`, v.pr.size[1]], ...v.pr.addons.map(a => [a.name, a.price])];
  items.forEach(([n, c], i) => { b.set(`line_items[${i}][quantity]`, 1); b.set(`line_items[${i}][price_data][currency]`, 'eur'); b.set(`line_items[${i}][price_data][unit_amount]`, Math.round(c * 100)); b.set(`line_items[${i}][price_data][product_data][name]`, n); });
  const meta = { buket: items[0][0], dodaci: v.pr.addons.map(a => a.name).join(', '), kvart: v.mjesto, datum: v.datum, termin: v.termin + ' h', prima: v.d.ime, telefon: v.d.tel, adresa: v.d.adresa, kartica: v.d.kartica, narucitelj: v.d.mojtel, napomena: v.d.napomena };
  for (const [k, x] of Object.entries(meta)) if (x) { b.set(`metadata[${k}]`, x); b.set(`payment_intent_data[metadata][${k}]`, x); }
  b.set('payment_intent_data[description]', `${v.datum} ${v.termin} h, ${v.mjesto}: ${items[0][0]}`);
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
