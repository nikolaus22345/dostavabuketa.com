// Pravila dostave: isti kod rade preglednik i poslužitelj.
export function zgNow(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zagreb', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value]));
  return { iso: `${p.year}-${p.month}-${p.day}`, h: +p.hour + p.minute / 60 };
}
export const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const dow = iso => new Date(iso + 'T12:00:00Z').getUTCDay();
/** Termini slobodni za datum. Prazan niz = taj dan nema dostave. */
export function slotsFor(iso, now, D) {
  if (!/^\d{4}-\d\d-\d\d$/.test(iso || '') || iso < now.iso || iso > addDays(now.iso, D.maxDays) || D.closed.includes(iso)) return [];
  const sun = dow(iso) === 0;
  if (sun && !D.sunday) return [];
  if (iso > now.iso) return D.slots;
  if (D.preorderOnly.includes(iso)) return [];
  const cut = Math.min(D.cutoff, sun ? D.cutoffSunday : 24);
  return now.h >= cut ? [] : D.slots.filter(s => s[0] >= now.h + 2);
}
export const inSeason = (p, iso) => !p.season || (iso.slice(5) >= p.season[0] && iso.slice(5) <= p.season[1]);
export function firstDay(now, D, p) {
  for (let i = 0; i <= D.maxDays; i++) { const d = addDays(now.iso, i); if (slotsFor(d, now, D).length && (!p || inSeason(p, d))) return d; }
  return null;
}
/** Mjesta oko Zagreba u koja ne dostavljamo. Cijela riječ, da Samoborska cesta i slične ulice prođu. */
export const izvanZagreba = a => /(^|[\s,])(velika gorica|samobor|zaprešić|zapresic|sveta nedelja|dugo selo|karlovac|jastrebarsko|vrbovec|sisak)([\s,.]|$)/i.test(a);
