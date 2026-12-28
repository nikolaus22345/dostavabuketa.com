// Prima narudžbu s weba, provjerava je i šalje e-mailom. Adresa je u varijabli okruženja NARUDZBE_EMAIL.
// Šalje FormSubmit, koji se jednom potvrdi klikom u e-mailu. Ako je postavljen RESEND_API_KEY, šalje Resend.
import { bySlug } from '../src/products.mjs';
import { DELIVERY, SITE } from '../src/config.mjs';
import { zgNow, dow, dostavlja, inSeason, neispravno } from '../src/rules.mjs';

const cut = (v, n) => String(v ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, n);
const osoba = o => ({ ulica: cut(o?.ulica, 100), broj: cut(o?.broj, 15), kat: cut(o?.kat, 80), kuca: o?.kuca === true, ime: cut(o?.ime, 80), tel: cut(o?.tel, 30) });
const DANI = ['nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota'];

export function check(o, now = zgNow()) {
  const p = Object.hasOwn(bySlug, o.slug) ? bySlug[o.slug] : null, s = Number.isInteger(o.size) ? p?.sizes[o.size] : null;
  if (!s) return { greska: 'buket' };
  if (!dostavlja(o.datum, now, DELIVERY) || !inSeason(p, o.datum) || (s[3]?.lead && o.datum === now.iso)) return { greska: 'datum' };
  if (!['ja', 'drugi'].includes(o.kome)) return { greska: 'kome' };
  const prima = osoba(o.p), placa = o.kome === 'ja' ? null : osoba(o.n), lose = [...neispravno(prima), ...(placa ? neispravno(placa) : [])];
  if (lose.length) return { greska: lose[0] };
  return { buket: `${p.name}, ${s[0]}`, cijena: s[1], datum: o.datum, danas: o.datum === now.iso, prima, placa, kartica: String(o.kartica ?? '').trim().slice(0, 200), engleski: o.jezik === 'en' };
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function poruka(v) {
  const [, m, d] = v.datum.split('-').map(Number), dan = `${v.danas ? 'DANAS, ' : ''}${DANI[dow(v.datum)]} ${d}. ${m}.`, adresa = x => `${x.ulica} ${x.broj}, ${x.kat || 'kuća ili hotel, bez ulaza i kata'}`;
  const red = [['Buket', v.buket], ['Dostava', dan], ['Naplatiti', `${v.cijena} € gotovinom`],
    ...(v.placa ? [['1. Po novac kod', v.placa.ime], ['Adresa za novac', adresa(v.placa)], ['Telefon naručitelja', v.placa.tel], ['2. Buket prima', v.prima.ime], ['Adresa za buket', adresa(v.prima)], ['Telefon primatelja', v.prima.tel]] : [['Naručuje za sebe', v.prima.ime], ['Adresa', adresa(v.prima)], ['Telefon', v.prima.tel]]),
    ['Poruka na kartici', v.kartica || '(prazna)'], ...(v.engleski ? [['Jezik', 'naručeno na engleskoj stranici']] : [])];
  return { polja: Object.fromEntries(red), subject: `Narudžba: ${v.buket}, ${dan} ${(v.placa || v.prima).ime}`, text: red.map(([k, x]) => `${k}: ${x}`).join('\n'),
    html: `<table cellpadding="8" style="font:16px/1.5 Arial,sans-serif;border-collapse:collapse">${red.map(([k, x]) => `<tr style="border-bottom:1px solid #ddd"><td style="color:#555;vertical-align:top">${k}</td><td>${k.startsWith('Telefon') ? `<a href="tel:${x.replace(/[^\d+]/g, '')}">${esc(x)}</a>` : `<b>${esc(x).replace(/\n/g, '<br>')}</b>`}</td></tr>`).join('')}</table>` };
}
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ greska: 'metoda' });
  const o = req.body && typeof req.body === 'object' ? req.body : {};
  if (o.web) return res.status(400).json({ greska: 'robot' }); // skriveno polje popunjavaju samo roboti
  const v = check(o); if (v.greska) return res.status(400).json(v);
  const to = process.env.NARUDZBE_EMAIL; if (!to) { console.error('narudžba: nedostaje NARUDZBE_EMAIL'); return res.status(503).json({ greska: 'postavke' }); }
  try { await (process.env.RESEND_API_KEY ? resend : formSubmit)(to, poruka(v), o.id); } catch (e) { console.error('narudžba nije poslana:', e.message); return res.status(502).json({ greska: 'slanje' }); }
  res.status(200).json({ ok: true });
}
const posalji = (url, headers, body) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json', ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(9000) });
// FormSubmit vraća 200 i kad ne pošalje, pa vrijedi samo success: "true".
async function formSubmit(to, m) {
  const r = await posalji('https://formsubmit.co/ajax/' + encodeURIComponent(to), { origin: SITE.domain, referer: SITE.domain + '/narudzba' }, { ...m.polja, _subject: m.subject, _template: 'table', _captcha: 'false' });
  const j = await r.json().catch(() => null); if (!r.ok || String(j?.success) !== 'true') throw new Error(`FormSubmit ${r.status} ${String(j?.message || '').replaceAll(to, '…').slice(0, 200)}`);
}
async function resend(to, m, id) {
  const r = await posalji('https://api.resend.com/emails', { authorization: `Bearer ${process.env.RESEND_API_KEY}`, ...(/^[\w-]{8,64}$/.test(id) ? { 'Idempotency-Key': id } : {}) }, { from: process.env.NARUDZBE_OD || 'Dostava buketa <onboarding@resend.dev>', to: [to], subject: m.subject, text: m.text, html: m.html });
  if (!r.ok) throw new Error('Resend ' + r.status);
}
