// Pravila dostave: isti kod rade preglednik i poslužitelj.
export function zgNow(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zagreb', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value]));
  return { iso: `${p.year}-${p.month}-${p.day}`, h: +p.hour + p.minute / 60 };
}
export const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const dow = iso => new Date(iso + 'T12:00:00Z').getUTCDay();
/** Dostavljamo li tog dana, s obzirom na sadašnje vrijeme u Zagrebu. */
export function dostavlja(iso, now, D) {
  if (!/^\d{4}-\d\d-\d\d$/.test(iso || '') || iso < now.iso || iso > addDays(now.iso, D.maxDays) || D.closed.includes(iso)) return false;
  const sun = dow(iso) === 0;
  if (sun && !D.sunday) return false;
  return iso > now.iso || (!D.preorderOnly.includes(iso) && now.h < (sun ? Math.min(D.cutoff, D.cutoffSunday) : D.cutoff));
}
export const inSeason = (p, iso) => !p.season || (iso.slice(5) >= p.season[0] && iso.slice(5) <= p.season[1]);
export function firstDay(now, D, p) {
  for (let i = 0; i <= D.maxDays; i++) { const d = addDays(now.iso, i); if (dostavlja(d, now, D) && (!p || inSeason(p, d))) return d; }
  return null;
}
/** Mjesta oko Zagreba u koja ne dostavljamo. Cijela riječ, da Samoborska cesta i slične ulice prođu. */
export const izvanZagreba = a => /(^|[\s,])(velika gorica|samobor|zaprešić|zapresic|sveta nedelja|dugo selo|karlovac|jastrebarsko|vrbovec|sisak)([\s,.]|$)/i.test(a);
/** Neispravna polja jedne osobe: { ulica, broj, kat, kuca, ime, tel }. Prazan niz = sve je u redu. */
export const neispravno = o => [
  (o.ulica.length < 3 || !/\p{L}{2}/u.test(o.ulica)) && 'ulica', izvanZagreba(o.ulica) && 'izvan', !/\d/.test(o.broj) && !/^b\.?\s?b\.?$/i.test(o.broj) && 'broj',
  !o.kat && !o.kuca && 'kat', !/\p{L}+\S*\s+\S*\p{L}/u.test(o.ime) && 'ime', o.tel.replace(/\D/g, '').length < 8 && 'tel'].filter(Boolean);
