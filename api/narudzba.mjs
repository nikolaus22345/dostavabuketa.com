// Provjerava narudžbu s weba i šalje je e-mailom preko Google Apps Scripta (scripts/narudzbe.gs), čija je adresa u varijabli okruženja NARUDZBE_URL.
import { bySlug } from '../src/products.mjs';
import { DELIVERY } from '../src/config.mjs';
import { zgNow, dow, dostavlja, inSeason, neispravno } from '../src/rules.mjs';

const cut = (v, n) => String(v ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, n);
const osoba = o => ({ ulica: cut(o?.ulica, 100), broj: cut(o?.broj, 15), kat: cut(o?.kat, 80), kuca: o?.kuca === true, ime: cut(o?.ime, 80), tel: cut(o?.tel, 30) });
// Kratki broj koji vide i kupac i trgovina, pa se ista narudžba prepozna ako stigne dvaput.
const brojNarudzbe = id => (/^[\w-]{8,64}$/.test(id) ? id.slice(0, 6).toUpperCase() : '');
const DANI = ['nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota'];

export function check(o, now = zgNow()) {
  const p = Object.hasOwn(bySlug, o.slug) ? bySlug[o.slug] : null, s = Number.isInteger(o.size) ? p?.sizes[o.size] : null;
  if (!s) return { greska: 'buket' };
  if (!dostavlja(o.datum, now, DELIVERY) || !inSeason(p, o.datum) || (s[3]?.lead && o.datum === now.iso)) return { greska: 'datum' };
  if (!['ja', 'drugi'].includes(o.kome)) return { greska: 'kome' };
  const prima = osoba(o.p), placa = o.kome === 'ja' ? null : osoba(o.n), lose = [...neispravno(prima), ...(placa ? neispravno(placa) : [])];
  if (lose.length) return { greska: lose[0] };
  const kartica = String(o.kartica ?? '').trim().slice(0, 200), doplata = kartica ? DELIVERY.kartica : 0;
  return { buket: `${p.name}, ${s[0]}`, buketCijena: s[1], doplata, cijena: s[1] + doplata, datum: o.datum, danas: o.datum === now.iso, prima, placa, kartica, anonimno: !!placa && o.anon === true, engleski: o.jezik === 'en', br: brojNarudzbe(o.id) };
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function poruka(v) {
  const [, m, d] = v.datum.split('-').map(Number), dan = `${v.danas ? 'DANAS, ' : ''}${DANI[dow(v.datum)]} ${d}. ${m}.`
  const podaci = (x, t) => [['ime i prezime', x.ime], ['telefon', x.tel], ['ulica', x.ulica], ['kućni broj', x.broj], ['ulaz ili kat', x.kat || 'nema, kuća ili hotel']].map(([k, y]) => [`${t}: ${k}`, y]);
  const red = [...(v.anonimno ? [['ANONIMNA DOSTAVA', 'Primatelju NE reći ime, broj ni adresu naručitelja, ni kad pita.']] : []), ...(v.br ? [['Broj narudžbe', v.br]] : []), ['Buket', `${v.buket}, ${v.buketCijena} €`], ['Kartica s porukom', v.doplata ? `da, + ${v.doplata} €` : 'ne'], ['Dostava', dan], ['Naplatiti gotovinom', `${v.cijena} €`], ['Gdje naplatiti', v.placa ? 'kod naručitelja, prije dostave' : 'kod kupca, pri dostavi'],
    ...(v.placa ? [...podaci(v.placa, 'NARUČITELJ (po novac)'), ...podaci(v.prima, 'PRIMATELJ (buket)')] : podaci(v.prima, 'KUPAC (naručuje za sebe)')),
    ['Tekst na kartici', v.kartica || '(bez kartice)'], ...(v.engleski ? [['Jezik', 'naručeno na engleskoj stranici']] : []), ['Stiglo s', 'dostavabuketa.com']];
  const adresa = x => `${x.ulica} ${x.broj}, ${x.kat || 'kuća ili hotel'}`, n = v.placa || v.prima;
  // Redoslijed odgovara stupcima u scripts/narudzbe.gs, bez prvog (vrijeme upisuje skripta).
  const redak = [v.br, v.datum, v.buket, v.cijena, v.anonimno ? 'DA' : '', n.ime, n.tel, adresa(n), v.prima.ime, v.prima.tel, adresa(v.prima), v.kartica, v.engleski ? 'engleski' : 'hrvatski'];
  return { redak, subject: `Dostava buketa, nova narudžba${v.br ? ' ' + v.br : ''}${v.anonimno ? ' ANONIMNO' : ''}: ${v.buket}, ${v.cijena} €, ${dan} ${(v.placa || v.prima).ime}`, text: red.map(([k, x]) => `${k}: ${x}`).join('\n'),
    html: `<table cellpadding="8" style="font:16px/1.5 Arial,sans-serif;border-collapse:collapse">${red.map(([k, x]) => `<tr style="border-bottom:1px solid #ddd${k.startsWith('ANONIMNA') ? ';background:#ffe08a' : ''}"><td style="color:#555;vertical-align:top">${k}</td><td>${k.endsWith(': telefon') ? `<a href="tel:${x.replace(/[^\d+]/g, '')}">${esc(x)}</a>` : `<b>${esc(x).replace(/\n/g, '<br>')}</b>`}</td></tr>`).join('')}</table>` };
}
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ greska: 'metoda' });
  const o = req.body && typeof req.body === 'object' ? req.body : {};
  if (o.web) return res.status(400).json({ greska: 'robot' }); // skriveno polje popunjavaju samo roboti
  const v = check(o); if (v.greska) return res.status(400).json(v);
  const url = process.env.NARUDZBE_URL, m = poruka(v);
  if (!url) { console.error('narudžba: nedostaje NARUDZBE_URL'); return res.status(503).json({ greska: 'postavke' }); }
  try { await posalji(url, { id: String(o.id ?? ''), subject: m.subject, text: m.text, html: m.html, redak: m.redak }); res.status(200).json({ ok: true }); }
  catch (e) { console.error('narudžba nije potvrđena:', e.name, e.message); e.odbijeno ? res.status(502).json({ greska: 'slanje' }) : res.status(504).json({ greska: 'nejasno' }); }
}
// Skripta istu narudžbu (isti id) šalje samo jednom.
async function posalji(url, x) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(x), signal: AbortSignal.timeout(25000) });
  const j = r.ok ? await r.json().catch(() => null) : null;
  if (j?.ok !== true) throw Object.assign(new Error(`Apps Script ${r.status}`), { odbijeno: j ? j.ok === false && !j.zapisano : r.status >= 400 });
}
