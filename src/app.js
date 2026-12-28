/* Ovaj dio ide iza pravila iz rules.mjs i podataka DB (vidi build.mjs). */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const J = DB.t[document.documentElement.lang] ? document.documentElement.lang : 'hr', T = DB.t[J], EN = J === 'en';
const fmt = iso => EN ? `${+iso.slice(8)} ${T.mj[+iso.slice(5, 7) - 1]}` : `${+iso.slice(8)}. ${+iso.slice(5, 7)}.`;
const dayName = (iso, now = zgNow()) => iso === now.iso ? T.danas : iso === addDays(now.iso, 1) ? T.sutra : T.dani[dow(iso)];
const low = s => EN ? s : s.toLowerCase();
const eur = n => EN ? '€' + n : n.toLocaleString('hr-HR') + ' €';
const store = { get() { try { return JSON.parse(localStorage.getItem('buket')) || {}; } catch { return {}; } }, set(o) { const n = { ...store.get(), ...o }; try { localStorage.setItem('buket', JSON.stringify(n)); } catch {} return n; } };
const track = (name, data = {}) => { if (window.gtag) gtag('event', name, data); };
const okDay = (q, size, d, now) => inSeason(q, d) && !(q.lead[size] && d === now.iso) && dostavlja(d, now, DB.D);
const firstOk = (q, size, now) => { for (let i = 0; i <= DB.D.maxDays; i++) { const d = addDays(now.iso, i); if (okDay(q, size, d, now)) return d; } return null; };

function initTags() { const now = zgNow(); $$('.pr[data-p]').forEach(a => { const q = DB.p[a.dataset.p], t = $('.tag', a); if (q && !inSeason(q, now.iso)) { t.textContent = T.sezona; t.hidden = false; } }); }

function initProduct() {
  const f = $('#pf'); if (!f) return; const q = DB.p[f.dataset.p], sizes = $$('[name=velicina]', f), img = $('.pd figure img'), btn = $('button[type=submit]', f), napo = $('.napo', f);
  const cur = () => +(sizes.find(x => x.checked)?.value || 0);
  const show = () => { const i = cur(), now = zgNow(), d = firstOk(q, i, now); $('.cij', f).textContent = eur(q.s[i][1]); $('.kol-cvj').textContent = q.c[J][i]; const sid = $('.sid'); if (sid) sid.textContent = eur(q.s[i][1]);
    if (!img.src.endsWith(q.f[i][1])) { if (img.srcset) img.srcset = `${q.f[i][0]} 480w, ${q.f[i][1]} 960w`; img.src = q.f[i][1]; }
    btn.disabled = !d; napo.classList.toggle('ne', !d); napo.textContent = d ? `${T.najranije}: ${low(dayName(d, now))}, ${fmt(d)}` : T.nemaSez; };
  sizes.forEach(x => x.onchange = show); show(); addEventListener('pageshow', show);
  track('view_item', { currency: 'EUR', value: q.s[cur()][1], items: [{ item_id: f.dataset.p, item_name: q.n.hr, price: q.s[cur()][1], quantity: 1 }] });
  f.onsubmit = e => { e.preventDefault(); const i = cur(); store.set({ slug: f.dataset.p, size: i }); track('add_to_cart', { currency: 'EUR', value: q.s[i][1], items: [{ item_id: f.dataset.p, item_name: q.n.hr, price: q.s[i][1], quantity: 1 }] }); location.assign(T.narudzba); };
}

function initOrder() {
  const f = $('#nf'); if (!f) return; const s = store.get(), q = DB.p[s.slug], size = q?.s[s.size] ? s.size : 0; $('.prazno').hidden = !!q; $('.ord').hidden = !q; if (!q) return;
  const E = f.elements, sum = $('.sum'), days = $('.dani', f), other = E.drugi, errD = $('#e-datum'), naslov = $('.komu', f), kome = naslov.textContent, cijenaB = q.s[size][1], sizeTxt = q.s[size][0]; let date = s.datum;
  const cijena = () => cijenaB + (E.zelikart.checked ? DB.D.kartica : 0);
  const now0 = zgNow(); other.min = now0.iso; other.max = addDays(now0.iso, DB.D.maxDays);
  const when = () => { const now = zgNow(); if (!date || !okDay(q, size, date, now)) date = firstOk(q, size, now);
    const list = [0, 1, 2, 3].map(i => addDays(now.iso, i)); if (date && !list.includes(date)) list[3] = date;
    days.innerHTML = list.map(d => `<label><input type="radio" name="dan" value="${d}" ${d === date ? 'checked' : ''} ${okDay(q, size, d, now) ? '' : 'disabled'}><span>${dayName(d, now)}<small>${fmt(d)}</small></span></label>`).join('') + `<label class="drugi"><input type="radio" name="dan" value="x"><span>${T.drugi}<small>${T.datum}</small></span></label>`; };
  const draw = () => { const row = (a, b, c = '') => `<div${c}><dt>${a}</dt><dd>${b}</dd></div>`; sum.innerHTML = `<div class="it"><img src="${q.f[size][0]}" alt="" width="88" height="110"><div><h3>${q.n[J]}, ${sizeTxt}</h3><a href="${q.u[J]}">${T.promijeni}</a></div></div><dl>${row(T.dostava, T.ukljucena)}${date ? row(T.stize, `${low(dayName(date))} ${fmt(date)}`) : ''}${E.zelikart.checked ? row(T.karticaS, `+ ${eur(DB.D.kartica)}`) : ''}${row(T.placanje, T.gotovina)}${row(T.ukupno, eur(cijena()), ' class="uk"')}</dl><p class="mut">${T.pdv}</p>`; $('.plati', f).textContent = `${T.plati}, ${eur(cijena())}`; };
  const sebi = () => E.kome.value === 'ja';
  const tko = () => { $('.vi', f).hidden = sebi(); naslov.textContent = sebi() ? naslov.dataset.ja : kome; };
  const kuca = x => { const k = E[x + 'kat'], je = E[x + 'kuca'].checked; k.disabled = je; if (je) { k.value = ''; ocisti(k); } };
  const ocisti = x => { const er = $('#e-' + x.name); if (er) er.textContent = ''; x.removeAttribute('aria-invalid'); };
  const kart = () => { $('.kart', f).hidden = !E.zelikart.checked; if (!E.zelikart.checked) ocisti(E.kartica); };
  when(); kart(); draw(); tko(); kuca('p'); kuca('n'); track('begin_checkout', { currency: 'EUR', value: cijena(), items: [{ item_id: s.slug, item_name: q.n.hr, price: cijenaB, quantity: 1 }] });
  other.addEventListener('change', () => { if (!other.value) return; if (okDay(q, size, other.value, zgNow())) { date = other.value; errD.textContent = ''; other.hidden = true; when(); draw(); store.set({ datum: date }); } else { const n = firstOk(q, size, zgNow()); errD.textContent = n ? `${T.nemaDana} ${T.najblizi} ${fmt(n)}` : T.nemaDana; } });
  f.addEventListener('input', e => { const x = e.target; if (x === other) return;
    if (x.name === 'dan') { if (x.value === 'x') { other.hidden = false; other.focus(); try { other.showPicker(); } catch {} return; } date = x.value; other.hidden = true; errD.textContent = ''; store.set({ datum: date }); draw(); }
    else if (x.name === 'kome') tko(); else if (/^[pn]kuca$/.test(x.name)) kuca(x.name[0]); else if (x.name === 'zelikart') { kart(); draw(); if (x.checked) E.kartica.focus(); } else if (x.name === 'kartica') { $('.cnt', f).textContent = `${x.value.length}/200`; ocisti(x); } else ocisti(x); });
  const osoba = x => ({ ...Object.fromEntries(['ulica', 'broj', 'kat', 'ime', 'tel'].map(k => [k, E[x + k].value.trim()])), kuca: E[x + 'kuca'].checked });
  const id = crypto.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2);
  f.onsubmit = async e => { e.preventDefault(); let first = null; const izabran = date;
    if (!date || !okDay(q, size, date, zgNow())) { when(); draw(); first = $('.dani input:checked', f) || other; errD.textContent = izabran && date ? `${T.nemaDana} ${T.najblizi} ${fmt(date)}` : T.nemaDana; }
    for (const x of sebi() ? ['p'] : ['p', 'n']) { const lose = neispravno(osoba(x)); for (const k of ['ulica', 'broj', 'kat', 'ime', 'tel']) { const el = E[x + k], m = lose.includes(k) ? T.e[k] : k === 'ulica' && lose.includes('izvan') ? (x === 'n' ? T.e.izvanN : T.e.izvan) : ''; $('#e-' + x + k).textContent = m; if (m) { el.setAttribute('aria-invalid', 'true'); first ??= el; } else el.removeAttribute('aria-invalid'); } }
    if (E.zelikart.checked && !E.kartica.value.trim()) { $('#e-kartica').textContent = T.e.kartica; E.kartica.setAttribute('aria-invalid', 'true'); first ??= E.kartica; }
    if (first) { first.focus(); return; }
    const o = { id, jezik: J, slug: s.slug, size, datum: date, kome: E.kome.value, p: osoba('p'), n: sebi() ? null : osoba('n'), anon: !sebi() && E.anon.checked, kartica: E.zelikart.checked ? E.kartica.value.trim() : '', web: E.web.value }, b = $('.plati', f); b.disabled = true; b.textContent = T.saljemo; let ishod = 'nije';
    // Ako odgovor ne stigne, ne tvrdimo ni da je narudžba poslana ni da nije.
    addEventListener('beforeunload', cuvaj); salje();
    try { const r = await fetch('/api/narudzba', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o), keepalive: true, signal: AbortSignal.timeout?.(35000) }); ishod = r.ok && (await r.json()).ok === true ? 'da' : r.status === 504 ? 'mozda' : 'nije'; } catch { ishod = 'mozda'; }
    removeEventListener('beforeunload', cuvaj); ishod === 'da' ? zaprimljeno(o) : rezerva(o, ishod === 'mozda'); };
  const cuvaj = e => e.preventDefault(), br = id.slice(0, 6).toUpperCase();
  function salje() { const el = kraj(T.saljemo, T.saljemo2); el.classList.add('salje'); for (const x of ['pre', '.cta', '.hitno']) $(x, el).hidden = true; }
  const kraj = (h, p) => { const el = $('.gotovo'); el.classList.remove('salje'); for (const x of ['pre', '.cta', '.hitno']) $(x, el).hidden = false; $('.ord').hidden = true; el.hidden = false; $('h1', el).textContent = h; $('.opis', el).textContent = p; scrollTo(0, 0); $('h1', el).focus(); return el; };
  function zaprimljeno(o) { const el = kraj(T.primljeno, T.primljeno2.replace('#', (o.n || o.p).tel).replace('%', br)); $('pre', el).hidden = true; $('.cta', el).hidden = true;
    track('purchase', { transaction_id: id, currency: 'EUR', value: cijena(), items: [{ item_id: s.slug, item_name: q.n.hr, price: cijenaB, quantity: 1 }] }); if (window.gtag && DB.ads) gtag('event', 'conversion', { send_to: DB.ads, value: cijena(), currency: 'EUR', transaction_id: id }); store.set({ slug: null }); }
  // Ako e-mail ne prođe, kupac to vidi i istu narudžbu može poslati preko WhatsAppa.
  function rezerva(o, nejasno) { const w = T.w, tkoJe = x => `${x.ime}, ${x.ulica} ${x.broj}, ${x.kat || w.kuca}, ${x.tel}`;
    const t = [`${w.nova} ${br}`, o.anon && w.anon, `${T.buket}: ${q.n[J]}${EN ? ` (${q.n.hr})` : ''}, ${sizeTxt}`, `${T.dostava}: ${low(dayName(date))} ${fmt(date)}`, `${T.ukupno}: ${eur(cijena())}, ${T.gotovina}`, `${o.n ? w.prima : w.sebi}: ${tkoJe(o.p)}`, o.n && `${w.novac}: ${tkoJe(o.n)}`, `${w.kartica}: ${o.kartica || `(${w.prazna})`}`].filter(Boolean).join('\n');
    const el = kraj(nejasno ? T.nejasno : T.nije, nejasno ? T.nejasno2 : T.nije2); $('.hitno', el).hidden = true; $('pre', el).textContent = t; // Tekst s osobnim podacima nije u href-u, jer Analytics bilježi adrese kliknutih vanjskih poveznica.
    const g = $('.cta .btn', el); g.href = `https://wa.me/${DB.wa}`; g.onclick = e => { e.preventDefault(); const u = `https://wa.me/${DB.wa}?text=${encodeURIComponent(t)}`; const n = window.open(u, '_blank'); if (n) n.opener = null; else location.assign(u); }; }
}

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
initConsent(); initTags(); initProduct(); initOrder();
// WhatsApp gumb: oznaka nestaje nakon prvog klika, a na mobitelu se gumb skloni dok se bira veličina
const wa = $('.wa');
if (wa) {
  try { if (sessionStorage.getItem('wa')) wa.classList.add('bio'); } catch {}
  wa.addEventListener('click', () => { wa.classList.add('bio'); try { sessionStorage.setItem('wa', '1'); } catch {} });
  const forma = $('.pd form'); if (forma) new IntersectionObserver(e => wa.classList.toggle('skrij', e.at(-1).isIntersecting)).observe(forma);
}
