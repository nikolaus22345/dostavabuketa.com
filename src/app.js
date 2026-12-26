/* Ovaj dio ide iza pravila iz rules.mjs i podataka window.DB (vidi build.mjs). */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const DAN = ['ned', 'pon', 'uto', 'sri', 'čet', 'pet', 'sub'];
const fmt = iso => `${+iso.slice(8)}. ${+iso.slice(5, 7)}.`;
const dayName = (iso, now = zgNow()) => iso === now.iso ? 'Danas' : iso === addDays(now.iso, 1) ? 'Sutra' : DAN[dow(iso)];
const eur = n => n.toLocaleString('hr-HR') + ' €';
const store = { get() { try { return JSON.parse(localStorage.getItem('buket')) || {}; } catch { return {}; } }, set(o) { const n = { ...store.get(), ...o }; mem = { ...mem, ...n }; try { localStorage.setItem('buket', JSON.stringify(n)); } catch {} return n; } };
let mem = {};
const state = () => ({ ...mem, ...store.get() });
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
const findPlace = v => { const n = norm(v || ''); return n ? DB.places.find(p => norm(p[0]) === n) || null : null; };
const track = (name, data = {}) => { if (window.gtag) gtag('event', name, data); };
const goto = path => (window.__go ? window.__go(path) : location.assign(path));

/* Blok "gdje i kada": isti na naslovnici, stranicama kvartova i u prozoru */
function initWhere(box) {
  const inp = $('[name=mjesto]', box), days = $('.dani', box), rok = $('.rok', box), form = box.closest('form') || box, key = 'd' + Math.random().toString(36).slice(2, 7);
  const s = state(); let place = findPlace(box.dataset.mjesto || s.mjesto), date = s.datum; if (place) inp.value = place[0];
  const draw = () => {
    const now = zgNow(), dist = place?.[1] || 'donji-grad'; const first = firstDay(dist, now, DB.D);
    if (!date || !slotsFor(date, dist, now, DB.D).length) date = first;
    const list = [0, 1, 2, 3].map(i => addDays(now.iso, i)); if (!list.includes(date)) list[3] = date;
    days.innerHTML = list.map(d => `<label><input type="radio" name="${key}" value="${d}" ${d === date ? 'checked' : ''} ${slotsFor(d, dist, now, DB.D).length ? '' : 'disabled'}><span>${dayName(d, now)}<small>${fmt(d)}</small></span></label>`).join('') + `<label class="drugi"><input type="radio" name="${key}" value="x"><span>Drugi<small>datum</small></span></label>`;
    const today = slotsFor(now.iso, dist, now, DB.D), cut = Math.min(DB.D.cutoffBy[dist] ?? DB.D.cutoff, dow(now.iso) === 0 ? DB.D.cutoffSunday : 24);
    rok.className = 'rok' + (today.length ? '' : ' ne');
    rok.textContent = today.length ? `Naručite do ${cut} h, stiže danas${place ? ' u kvart ' + place[0] : ''}.` : `Prva slobodna dostava: ${dayName(first, now).toLowerCase()}, ${fmt(first)}`;
  };
  const other = $('[name=drugi]', box), n0 = zgNow(); other.min = n0.iso; other.max = addDays(n0.iso, DB.D.maxDays);
  const err = $('.err', box);
  // na 'input', ne na 'change': promjena visine pri izlasku iz polja pomaknula bi gumb ispod prsta
  inp.addEventListener('input', () => { const x = findPlace(inp.value); err.textContent = ''; if (x !== place) { place = x; draw(); } });
  days.addEventListener('change', e => { if (e.target.value === 'x') { other.hidden = false; other.focus(); try { other.showPicker(); } catch {} } else { date = e.target.value; other.hidden = true; } });
  other.addEventListener('change', () => { const d = place?.[1] || 'donji-grad'; if (slotsFor(other.value, d, zgNow(), DB.D).length) { date = other.value; err.textContent = ''; draw(); other.hidden = true; } else if (other.value) err.textContent = `Tog dana ne dostavljamo. Najbliži slobodan dan je ${fmt(firstDay(d, zgNow(), DB.D))}`; });
  form.addEventListener('submit', e => { e.preventDefault(); place = findPlace(inp.value); if (!place) { err.textContent = inp.value.trim() ? 'Odaberite kvart s popisa. Ako ga nema, upišite gradsku četvrt.' : 'Upišite kvart primatelja, npr. Jarun ili Sesvete.'; inp.focus(); return; }
    store.set({ mjesto: place[0], datum: date, termin: null }); track('odabir_dostave', { kvart: place[0] }); const d = box.closest('dialog'); if (d) { d.close(); boot(); } else goto(box.dataset.cilj || '/buketi'); });
  draw(); if (box.dataset.mjesto && place && !s.mjesto) store.set({ mjesto: place[0], datum: date });
}
function openWhere() { let d = $('#gdje-dlg'); d.showModal(); }

function initBars() {
  const s = state(), p = findPlace(s.mjesto), now = zgNow(); let date = s.datum;
  if (p && date && !slotsFor(date, p[1], now, DB.D).length) { date = firstDay(p[1], now, DB.D); store.set({ datum: date, termin: null }); }
  $$('.dbar').forEach(b => { b.innerHTML = p ? `<span>Dostava: <b>${p[0]}</b>, ${dayName(date).toLowerCase()} ${fmt(date)}</span><button type="button">Promijeni</button>` : '<span>Kamo i kada šaljete buket?</span><button type="button">Odaberite kvart i datum</button>'; $('button', b).onclick = openWhere; });
  $$('.pr[data-p]').forEach(a => { const q = DB.p[a.dataset.p], t = $('.tag', a), d = p ? date : now.iso; const okS = inSeason(q, d); const okD = !q.lead || d > now.iso; a.classList.toggle('off', p ? !okS : false);
    t.textContent = !okS ? (p ? 'Nije u sezoni' : 'Sezonski') : !okD ? 'Naručite dan ranije' : slotsFor(d, p?.[1] || 'donji-grad', now, DB.D).length && d === now.iso ? 'Stiže danas' : ''; t.hidden = !t.textContent; });
}

function initProduct(root) {
  const f = $('#pf', root); if (!f) return; const q = DB.p[f.dataset.p], sizes = $$('[name=velicina]', f), qs = $('.kol-cvj', root);
  const show = () => { const i = +(sizes.find(x => x.checked)?.value || 0); $('.cij', f).textContent = eur(q.s[i][1]); const im = $('.pd .f img', root); if (im) im.src = im.src.replace(/[^/]+$/, q.i[i] + '.svg'); if (qs) qs.textContent = q.c[i]; $('.sid', f).textContent = eur(q.s[i][1]); };
  sizes.forEach(x => x.onchange = show); if (sizes.length) show();
  const s = state(), p = findPlace(s.mjesto), note = $('.napo', f), btn = $('button[type=submit]', f); const now = zgNow(), dist = p?.[1] || 'donji-grad';
  const bad = d => !inSeason(q, d) || (q.lead && d === now.iso); if (p && bad(s.datum)) { const nx = firstOk(q, dist, now); note.textContent = nx ? `Ovaj buket možemo dostaviti najranije ${fmt(nx)}` : 'Ovaj buket trenutno nije u sezoni.'; note.hidden = false; btn.disabled = !nx; }
  f.onsubmit = e => { e.preventDefault(); const i = +(sizes.find(x => x.checked)?.value || 0); const o = { slug: f.dataset.p, size: i, addons: [], termin: null }; if (bad(s.datum || now.iso)) o.datum = firstOk(q, dist, now); store.set(o); track('add_to_cart', { currency: 'EUR', value: q.s[i][1], items: [{ item_id: f.dataset.p, item_name: q.n, price: q.s[i][1], quantity: 1 }] }); goto('/narudzba'); };
}
const firstOk = (q, dist, now) => { for (let i = q.lead ? 1 : 0; i <= DB.D.maxDays; i++) { const d = addDays(now.iso, i); if (inSeason(q, d) && slotsFor(d, dist, now, DB.D).length) return d; } return null; };

function initOrder(root) {
  const f = $('#nf', root); if (!f) return; const s = state(), q = DB.p[s.slug]; $('.prazno', root).hidden = !!q; $('.ord', root).hidden = !q; if (!q) return;
  const E = f.elements, sum = $('.sum', root), now = zgNow(); let adds = new Set(s.addons || []);
  const pl = findPlace(s.mjesto); if (pl) E.mjesto.value = pl[0];
  const place = () => findPlace(E.mjesto.value);
  const okDay = d => inSeason(q, d) && !(q.lead && d === now.iso);
  E.datum.min = now.iso; E.datum.max = addDays(now.iso, DB.D.maxDays); E.datum.value = s.datum && s.datum >= now.iso ? s.datum : firstOk(q, pl?.[1], now) || '';
  $$('[name=dodatak]', f).forEach(x => x.checked = adds.has(x.value)); for (const k of ['ime', 'tel', 'adresa', 'kartica', 'mojtel', 'mail', 'napomena']) if (mem[k]) E[k].value = mem[k];
  const slots = () => { const d = E.datum.value, p = place(), a = okDay(d) ? slotsFor(d, p?.[1], zgNow(), DB.D) : [], cur = f.querySelector('[name=termin]:checked')?.value || s.termin; $('.termini', f).innerHTML = DB.D.slots.map(t => { const v = t.join('–'), on = a.some(x => x[0] === t[0]); return `<label><input type="radio" name="termin" value="${v}" ${on ? '' : 'disabled'} ${on && v === cur ? 'checked' : ''}><span>${v} h</span></label>`; }).join(''); if (!f.querySelector('[name=termin]:checked')) { const x = f.querySelector('[name=termin]:not(:disabled)'); if (x) x.checked = true; } $('#e-datum').textContent = d && !a.length ? (okDay(d) ? 'Taj dan više nema slobodnih termina. Odaberite drugi datum.' : 'Ovaj buket taj dan nije dostupan. Odaberite drugi datum.') : ''; };
  const total = () => q.s[s.size || 0][1] + DB.a.filter(a => adds.has(a.id)).reduce((t, a) => t + a.price, 0);
  const draw = () => { const z = q.s[s.size || 0], d = E.datum.value, p = place(); sum.innerHTML = `<div class="it"><img src="${DB.img}${q.i[s.size || 0]}.svg" alt="" width="92" height="115"><div><h3>${q.n}${z[0] ? ', ' + z[0] : ''}</h3><a href="/buket/${s.slug}">Promijeni buket</a></div></div><dl><div><dt>Buket</dt><dd>${eur(z[1])}</dd></div>${DB.a.filter(a => adds.has(a.id)).map(a => `<div><dt>${a.name}</dt><dd>${eur(a.price)}</dd></div>`).join('')}<div><dt>Dostava${p ? ', ' + p[0] : ''}</dt><dd>uključena</dd></div>${d ? `<div><dt>Stiže</dt><dd>${dayName(d).toLowerCase()} ${fmt(d)}${f.querySelector('[name=termin]:checked') ? ', ' + f.querySelector('[name=termin]:checked').value + ' h' : ''}</dd></div>` : ''}<div class="uk"><dt>Ukupno</dt><dd>${eur(total())}</dd></div></dl><p class="mut" style="margin:0">PDV je uključen. Nema dodatnih troškova.</p>`; $('.plati', f).textContent = `Plati ${eur(total())}`; };
  slots(); draw(); track('begin_checkout', { currency: 'EUR', value: total() });
  f.addEventListener('input', e => { if (e.target.name === 'dodatak') adds = new Set($$('[name=dodatak]:checked', f).map(x => x.value)); if (e.target.name === 'datum' || e.target.name === 'mjesto') slots(); if (e.target.name === 'kartica') $('.cnt', f).textContent = `${e.target.value.length}/200`; if (e.target.name) { const er = $('#e-' + e.target.name); if (er && e.target.name !== 'datum') er.textContent = ''; e.target.removeAttribute('aria-invalid'); }
    for (const k of ['ime', 'tel', 'adresa', 'kartica', 'mojtel', 'mail', 'napomena']) mem[k] = E[k].value; store.set({ addons: [...adds], datum: E.datum.value, ...(place() ? { mjesto: place()[0] } : {}), termin: f.querySelector('[name=termin]:checked')?.value }); stripPersonal(); draw(); });
  const phone = v => v.replace(/[^\d+]/g, '').length >= 8;
  const rules = { mjesto: () => place() ? '' : 'Odaberite kvart s popisa.', ime: v => v.trim().length > 1 ? '' : 'Upišite ime primatelja.', adresa: v => /\d/.test(v) && v.trim().length > 4 ? '' : 'Upišite ulicu i kućni broj.', tel: v => phone(v) ? '' : 'Upišite broj na koji dostavljač može nazvati.', mojtel: v => phone(v) ? '' : 'Upišite svoj broj telefona.', mail: v => /^\S+@\S+\.\S+$/.test(v) ? '' : 'Upišite ispravnu e-mail adresu.' };
  f.onsubmit = async e => { e.preventDefault(); slots(); let first = null; for (const [k, fn] of Object.entries(rules)) { const m = fn(E[k].value); $('#e-' + k).textContent = m; E[k].toggleAttribute('aria-invalid', !!m); if (m) { E[k].setAttribute('aria-invalid', 'true'); first ??= E[k]; } } if (!f.querySelector('[name=termin]:checked')) first ??= E.datum; if (first) { first.focus(); return; }
    const o = { slug: s.slug, size: s.size || 0, addons: [...adds], mjesto: place()[0], datum: E.datum.value, termin: f.querySelector('[name=termin]:checked').value, ime: E.ime.value.trim(), tel: E.tel.value.trim(), adresa: E.adresa.value.trim(), kartica: E.kartica.value.trim(), mojtel: E.mojtel.value.trim(), mail: E.mail.value.trim(), napomena: E.napomena.value.trim() };
    const b = $('.plati', f), old = b.textContent; b.disabled = true; b.textContent = 'Otvaramo plaćanje…'; $('#e-slanje').textContent = '';
    if (window.__pregled) { showDone(root, o, true); return; }
    try { const r = await fetch('/api/narudzba', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o) }), j = await r.json().catch(() => ({})); if (r.ok && j.url) { store.set({ zadnja: { total: total(), slug: o.slug } }); location.assign(j.url); return; } if (r.status === 400) { $('#e-slanje').textContent = j.greska || 'Provjerite podatke.'; b.disabled = false; b.textContent = old; return; } } catch {}
    showDone(root, o, false); };
  function showDone(root, o, demo) { const t = `Narudžba s weba\nBuket: ${q.n}${q.s[o.size][0] ? ' ' + q.s[o.size][0] : ''}${o.addons.length ? '\nDodaci: ' + DB.a.filter(a => adds.has(a.id)).map(a => a.name).join(', ') : ''}\nUkupno: ${eur(total())}\nDostava: ${fmt(o.datum)} ${o.termin} h, ${o.mjesto}\nPrima: ${o.ime}, ${o.adresa}, ${o.tel}\nKartica: ${o.kartica || '(prazna)'}\nNaručuje: ${o.mojtel}, ${o.mail}${o.napomena ? '\nNapomena: ' + o.napomena : ''}`;
    const el = $('.gotovo', root); $('.ord', root).hidden = true; el.hidden = false; $('h1', el).textContent = demo ? 'Ovdje kupac plaća' : 'Kartično plaćanje trenutno ne radi'; $('.opis', el).textContent = demo ? 'Ovo je pregled weba, pa narudžba nije poslana. Na pravom webu otvara se kartično plaćanje, a ovako izgleda poruka koju ti dobivaš:' : 'Vaša narudžba još nije poslana. Pošaljite je jednim dodirom preko WhatsAppa, a mi ćemo potvrditi termin i način plaćanja.'; $('pre', el).textContent = t; $('a.btn', el).href = `https://wa.me/${DB.wa}?text=${encodeURIComponent(t)}`; scrollTo(0, 0); }
}
/* Osobni podaci primatelja ostaju samo u memoriji stranice, ne u localStorageu. */
function stripPersonal() { try { const o = JSON.parse(localStorage.getItem('buket')) || {}; for (const k of ['ime', 'tel', 'adresa', 'kartica', 'mojtel', 'mail', 'napomena']) delete o[k]; localStorage.setItem('buket', JSON.stringify(o)); } catch {} }

function initThanks(root) { if (!$('[data-hvala]', root)) return; const z = state().zadnja, id = new URLSearchParams(location.search).get('id'); if (z && id) { track('purchase', { transaction_id: id, currency: 'EUR', value: z.total, items: [{ item_id: z.slug, quantity: 1 }] }); if (window.gtag && DB.ads) gtag('event', 'conversion', { send_to: DB.ads, value: z.total, currency: 'EUR', transaction_id: id }); store.set({ zadnja: null, slug: null, addons: [] }); } }

function initConsent() { const k = $('.kol'); if (!k) return; let v; try { v = localStorage.getItem('kolacici'); } catch {} if (v) return; k.hidden = false; $$('button', k).forEach(b => b.onclick = () => { try { localStorage.setItem('kolacici', b.value); } catch {} if (b.value === 'da') gtag('consent', 'update', { ad_storage: 'granted', analytics_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' }); k.hidden = true; }); }

function boot() { const m = $('main'); $$('.gdje', document).forEach(b => { if (!b.dataset.on) { b.dataset.on = 1; initWhere(b); } }); initBars(); initProduct(m); initOrder(m); initThanks(m); const mt = $('#mt'); if (mt) mt.checked = false; }
document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a) return; if (a.href.includes('wa.me')) track('klik_whatsapp'); if (a.href.startsWith('tel:')) track('klik_telefon'); });
boot(); initConsent();
