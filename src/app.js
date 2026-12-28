/* Ovaj dio ide iza pravila iz rules.mjs i podataka DB (vidi build.mjs). */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const J = DB.t[document.documentElement.lang] ? document.documentElement.lang : 'hr', T = DB.t[J], EN = J === 'en';
const fmt = iso => EN ? `${+iso.slice(8)} ${T.mj[+iso.slice(5, 7) - 1]}` : `${+iso.slice(8)}. ${+iso.slice(5, 7)}.`;
const dayName = (iso, now = zgNow()) => iso === now.iso ? T.danas : iso === addDays(now.iso, 1) ? T.sutra : T.dani[dow(iso)];
const low = s => EN ? s : s.toLowerCase();
const sat = h => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;
const slotTxt = ([a, b]) => EN ? `${sat(a)}–${sat(b)}` : `${a}–${b} h`;
const eur = n => EN ? '€' + n : n.toLocaleString('hr-HR') + ' €';
const store = { get() { try { return JSON.parse(localStorage.getItem('buket')) || {}; } catch { return {}; } }, set(o) { const n = { ...store.get(), ...o }; try { localStorage.setItem('buket', JSON.stringify(n)); } catch {} return n; } };
const track = (name, data = {}) => { if (window.gtag) gtag('event', name, data); };
const okDay = (q, size, d, now) => inSeason(q, d) && !(q.lead[size] && d === now.iso) && slotsFor(d, now, DB.D).length > 0;
const firstOk = (q, size, now) => { for (let i = 0; i <= DB.D.maxDays; i++) { const d = addDays(now.iso, i); if (okDay(q, size, d, now)) return d; } return null; };

function initTags() { const now = zgNow(); $$('.pr[data-p]').forEach(a => { const q = DB.p[a.dataset.p], t = $('.tag', a); if (q && !inSeason(q, now.iso)) { t.textContent = T.sezona; t.hidden = false; } }); }

function initProduct() {
  const f = $('#pf'); if (!f) return; const q = DB.p[f.dataset.p], sizes = $$('[name=velicina]', f), img = $('.pd figure img'), btn = $('button[type=submit]', f), napo = $('.napo', f);
  const cur = () => +(sizes.find(x => x.checked)?.value || 0);
  const show = () => { const i = cur(), now = zgNow(), d = firstOk(q, i, now); $('.cij', f).textContent = eur(q.s[i][1]); $('.kol-cvj').textContent = q.c[J][i]; const sid = $('.sid'); if (sid) sid.textContent = eur(q.s[i][1]);
    if (!img.src.endsWith(q.f[i][1])) { if (img.srcset) img.srcset = `${q.f[i][0]} 480w, ${q.f[i][1]} 960w`; img.src = q.f[i][1]; }
    btn.disabled = !d; napo.classList.toggle('ne', !d); napo.textContent = d ? `${T.najranije}: ${low(dayName(d, now))}, ${fmt(d)}, ${slotTxt(slotsFor(d, now, DB.D)[0])}` : T.nemaSez; };
  sizes.forEach(x => x.onchange = show); show(); addEventListener('pageshow', show);
  f.onsubmit = e => { e.preventDefault(); const i = cur(); store.set({ slug: f.dataset.p, size: i, addons: [] }); track('add_to_cart', { currency: 'EUR', value: q.s[i][1], items: [{ item_id: f.dataset.p, item_name: q.n.hr, price: q.s[i][1], quantity: 1 }] }); location.assign(T.narudzba); };
}

function initOrder() {
  const f = $('#nf'); if (!f) return; const s = store.get(), q = DB.p[s.slug], size = q?.s[s.size] ? s.size : 0; $('.prazno').hidden = !!q; $('.ord').hidden = !q; if (!q) return;
  const E = f.elements, sum = $('.sum'), days = $('.dani', f), other = E.drugi, errD = $('#e-datum'); let adds = new Set((s.addons || []).filter(a => DB.a.some(x => x.id === a))), date = s.datum, slot = s.termin;
  $$('[name=dodatak]', f).forEach(x => x.checked = adds.has(x.value));
  const now0 = zgNow(); other.min = now0.iso; other.max = addDays(now0.iso, DB.D.maxDays);
  const free = () => date ? (okDay(q, size, date, zgNow()) ? slotsFor(date, zgNow(), DB.D) : []) : [];
  const when = () => { const now = zgNow(); if (!date || !okDay(q, size, date, now)) date = firstOk(q, size, now);
    const list = [0, 1, 2, 3].map(i => addDays(now.iso, i)); if (date && !list.includes(date)) list[3] = date;
    days.innerHTML = list.map(d => `<label><input type="radio" name="dan" value="${d}" ${d === date ? 'checked' : ''} ${okDay(q, size, d, now) ? '' : 'disabled'}><span>${dayName(d, now)}<small>${fmt(d)}</small></span></label>`).join('') + `<label class="drugi"><input type="radio" name="dan" value="x"><span>${T.drugi}<small>${T.datum}</small></span></label>`;
    times(); };
  const times = () => { const a = free().map(x => x.join('–')); if (!a.includes(slot)) slot = a[0]; $('.termini', f).innerHTML = DB.D.slots.map(t => { const v = t.join('–'); return `<label><input type="radio" name="termin" value="${v}" ${a.includes(v) ? '' : 'disabled'} ${v === slot ? 'checked' : ''}><span>${slotTxt(t)}</span></label>`; }).join(''); };
  const total = () => q.s[size][1] + DB.a.filter(a => adds.has(a.id)).reduce((t, a) => t + a.price, 0);
  const sizeTxt = q.s[size][0];
  const draw = () => { const row = (a, b, c = '') => `<div${c}><dt>${a}</dt><dd>${b}</dd></div>`; sum.innerHTML = `<div class="it"><img src="${q.f[size][0]}" alt="" width="88" height="110"><div><h3>${q.n[J]}, ${sizeTxt}</h3><a href="${q.u[J]}">${T.promijeni}</a></div></div><dl>${row(T.buket, eur(q.s[size][1]))}${DB.a.filter(a => adds.has(a.id)).map(a => row(a.n[J], eur(a.price))).join('')}${row(T.dostava, T.ukljucena)}${date && slot ? row(T.stize, `${low(dayName(date))} ${fmt(date)}, ${slotTxt(slot.split('–').map(Number))}`) : ''}${row(T.ukupno, eur(total()), ' class="uk"')}</dl><p class="mut">${T.pdv}</p>`; $('.plati', f).textContent = `${T.plati} ${eur(total())}`; };
  const save = () => store.set({ addons: [...adds], datum: date, termin: slot });
  when(); draw(); track('begin_checkout', { currency: 'EUR', value: total() });
  other.addEventListener('change', () => { if (!other.value) return; if (okDay(q, size, other.value, zgNow())) { date = other.value; errD.textContent = ''; other.hidden = true; when(); draw(); save(); } else { const n = firstOk(q, size, zgNow()); errD.textContent = `${T.nemaDana} ${fmt(n)}`; } });
  f.addEventListener('input', e => { const x = e.target; if (x.name === 'dan') { if (x.value === 'x') { other.hidden = false; other.focus(); try { other.showPicker(); } catch {} return; } date = x.value; other.hidden = true; errD.textContent = ''; times(); }
    if (x.name === 'termin') slot = x.value; if (x.name === 'dodatak') adds = new Set($$('[name=dodatak]:checked', f).map(y => y.value)); if (x.name === 'kartica') $('.cnt', f).textContent = `${x.value.length}/200`;
    const er = x.name && x !== other && $('#e-' + x.name); if (er) { er.textContent = ''; x.removeAttribute('aria-invalid'); } save(); draw(); });
  const phone = v => v.replace(/[^\d]/g, '').length >= 8;
  const rules = { adresa: v => !/\d/.test(v) || v.trim().length < 5 ? T.e.adresa : izvanZagreba(v) ? T.e.izvan : '', ime: v => v.trim().length > 1 ? '' : T.e.ime, tel: v => phone(v) ? '' : T.e.tel, mojtel: v => phone(v) && (!EN || /^\s*(\+|00)/.test(v)) ? '' : T.e.mojtel, mail: v => /^\S+@\S+\.\S+$/.test(v.trim()) ? '' : T.e.mail };
  f.onsubmit = async e => { e.preventDefault(); let first = null; if (!free().some(x => x.join('–') === slot)) { when(); draw(); first = $('.dani input:checked', f); errD.textContent = `${T.nemaDana} ${date ? fmt(date) : ''}`; }
    for (const [k, fn] of Object.entries(rules)) { const m = fn(E[k].value); $('#e-' + k).textContent = m; if (m) { E[k].setAttribute('aria-invalid', 'true'); first ??= E[k]; } else E[k].removeAttribute('aria-invalid'); } if (first) { first.focus(); return; }
    const o = { jezik: J, slug: s.slug, size, addons: [...adds], datum: date, termin: slot }; for (const k of ['ime', 'tel', 'adresa', 'kartica', 'mojtel', 'mail', 'napomena']) o[k] = E[k].value.trim();
    const b = $('.plati', f), old = b.textContent; b.disabled = true; b.textContent = T.otvaramo; $('#e-slanje').textContent = '';
    try { const r = await fetch('/api/narudzba', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o) }), j = await r.json().catch(() => ({})); if (r.ok && j.url) { store.set({ zadnja: { total: total(), slug: o.slug } }); location.assign(j.url); return; } if (r.status === 400) { $('#e-slanje').textContent = j.greska || T.provjeri; b.disabled = false; b.textContent = old; return; } } catch {}
    done(o); };
  // Bez Stripea narudžbu preuzima WhatsApp, a poruka uvijek stiže na hrvatskom nazivu buketa.
  function done(o) { const w = T.w, t = [w[0], `${T.buket}: ${q.n[J]}${EN ? ` (${q.n.hr})` : ''}, ${sizeTxt}`, o.addons.length && `${w[1]}: ${DB.a.filter(a => adds.has(a.id)).map(a => a.n[J]).join(', ')}`, `${T.ukupno}: ${eur(total())}`, `${T.dostava}: ${fmt(o.datum)}, ${slotTxt(o.termin.split('–').map(Number))}`, `${w[2]}: ${o.ime}, ${o.adresa}, ${o.tel}`, `${w[3]}: ${o.kartica || `(${w[4]})`}`, `${w[5]}: ${o.mojtel}, ${o.mail}`, o.napomena && `${w[6]}: ${o.napomena}`].filter(Boolean).join('\n');
    const el = $('.gotovo'); $('.ord').hidden = true; el.hidden = false; $('h1', el).textContent = T.neradi; $('.opis', el).textContent = T.neradi2; $('pre', el).textContent = t; $('a.btn', el).href = `https://wa.me/${DB.wa}?text=${encodeURIComponent(t)}`; scrollTo(0, 0); }
}

function initThanks() { if (!$('[data-hvala]')) return; const z = store.get().zadnja, id = new URLSearchParams(location.search).get('id'); if (z && id) { track('purchase', { transaction_id: id, currency: 'EUR', value: z.total, items: [{ item_id: z.slug, quantity: 1 }] }); if (window.gtag && DB.ads) gtag('event', 'conversion', { send_to: DB.ads, value: z.total, currency: 'EUR', transaction_id: id }); store.set({ zadnja: null, slug: null, addons: [] }); } }

/* Kolačići: Googleova oznaka se uopće ne učitava dok je posjetitelj ne dopusti. */
const izbor = { get() { try { const x = JSON.parse(localStorage.getItem('kolacici')); return x && x.v === 1 && Date.now() - x.kada < 182 * 864e5 ? x : null; } catch { return null; } }, set(stat, mark) { const x = { v: 1, kada: Date.now(), stat, mark }; try { localStorage.setItem('kolacici', JSON.stringify(x)); } catch {} return x; } };
function primijeni(x) {
  const g = b => b ? 'granted' : 'denied', c = { analytics_storage: g(x?.stat), ad_storage: g(x?.mark), ad_user_data: g(x?.mark), ad_personalization: g(x?.mark) };
  if (!DB.tag) return;
  if (window.gtag) gtag('consent', 'update', c);
  else if (x?.stat || x?.mark) { window.dataLayer = []; window.gtag = function () { dataLayer.push(arguments); }; gtag('consent', 'default', c); gtag('js', new Date()); gtag('config', DB.tag); const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + DB.tag; document.head.append(s); }
  if (!x?.stat || !x?.mark) document.cookie.split(';').map(k => k.split('=')[0].trim()).filter(k => (!x?.stat && /^_ga/.test(k)) || (!x?.mark && /^_gcl/.test(k))).forEach(k => { for (const d of ['', `;domain=.${location.hostname}`]) document.cookie = `${k}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/${d}`; });
}
function initConsent() {
  const k = $('.kol'), stat = $('#k-stat'), mark = $('#k-mark'), tabs = $$('[role=tab]', k), x = $('.kx', k);
  const tab = i => tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; $('#kp' + j).hidden = i !== j; });
  tabs.forEach((t, i) => { t.onclick = () => tab(i); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + 3) % 3; tab(n); tabs[n].focus(); } }; });
  const open = (i, again) => { const c = izbor.get(); stat.checked = !!c?.stat; mark.checked = !!c?.mark; x.hidden = !c; tab(i); k.hidden = false; if (again) k.focus(); };
  const close = () => { k.hidden = true; };
  $$('.kn button', k).forEach(b => b.onclick = () => { const v = b.value; primijeni(izbor.set(v === 'sve' || (v === 'neke' && stat.checked), v === 'sve' || (v === 'neke' && mark.checked))); close(); });
  x.onclick = close; k.addEventListener('keydown', e => { if (e.key === 'Escape' && izbor.get()) close(); });
  document.addEventListener('click', e => { if (e.target.closest('[data-kolacici]')) open(1, true); });
  const c = izbor.get(); if (c) primijeni(c); else open(0);
}

document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a) return; if (a.href.includes('wa.me')) track('klik_whatsapp'); if (a.href.startsWith('tel:')) track('klik_telefon'); });
initConsent(); initTags(); initProduct(); initOrder(); initThanks();
// WhatsApp gumb: oznaka nestaje nakon prvog klika, a na mobitelu se gumb skloni dok se bira veličina
const wa = $('.wa');
if (wa) {
  try { if (sessionStorage.getItem('wa')) wa.classList.add('bio'); } catch {}
  wa.addEventListener('click', () => { wa.classList.add('bio'); try { sessionStorage.setItem('wa', '1'); } catch {} });
  const forma = $('.pd form'); if (forma) new IntersectionObserver(e => wa.classList.toggle('skrij', e.at(-1).isIntersecting)).observe(forma);
}
