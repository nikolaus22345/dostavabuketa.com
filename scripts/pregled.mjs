// Pregled cijelog weba u jednoj ljusci, bez poslužitelja: PREGLED=1 node src/build.mjs dist && node scripts/pregled.mjs <mapa>
import fs from 'node:fs'; import path from 'node:path';
const D = path.resolve('dist'), O = path.resolve(process.argv[2]); fs.mkdirSync(O, { recursive: true });
const rel = s => s.replaceAll('/foto/', 'foto/');
const h = fs.readFileSync(D + '/index.html', 'utf8'), body = h.slice(h.indexOf('<body>') + 6, h.indexOf('</body>'));
const router = `<script>{let P;const key=p=>p==='/'?'':p.slice(1).replace(/\\//g,'--'),un=h=>'/'+h.replace(/^#/,'').replace(/--/g,'/');
const show=async(p,push)=>{P??=await(await fetch('stranice.json')).json();const x=P[p]||P['/404'];const m=document.querySelector('main');m.innerHTML=x[1];document.title=x[0];if(push)history.pushState(null,'','#'+key(p));scrollTo(0,0);window.__boot()};
window.__pregled=true;window.__go=p=>show(p,true);
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="/"]');if(!a)return;e.preventDefault();const p=a.getAttribute('href');if(!/\\.\\w+$/.test(p))show(p,true)});
addEventListener('popstate',()=>{if(location.hash!=='#sadrzaj')show(un(location.hash))});if(location.hash.length>1&&location.hash!=='#sadrzaj')addEventListener('load',()=>show(un(location.hash)))}</script>`;
fs.writeFileSync(O + '/index.html', `<!DOCTYPE html><html lang="hr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dostava buketa web</title><meta name="claude:search" content="Pregled web trgovine za dostavu buketa u Zagrebu. Posjetitelj odabire kvart i datum, bira buket s fotografijom i prolazi kroz narudžbu. Bijela podloga, velike fotografije, cjenik, stranice kvartova, prigoda i savjeta."><link rel="stylesheet" href="style.css"></head><body><p style="margin:0;max-width:none;background:#231a1c;color:#fff;text-align:center;font-size:16px;padding:5px 12px">Pregled weba: narudžbe se ne šalju, a fotografije su privremeni primjeri</p>${rel(body)}${router}<script src="app.js"></script></body></html>`);
fs.writeFileSync(O + '/style.css', fs.readFileSync(D + '/style.css', 'utf8').replaceAll('url(/fonts/', 'url(fonts/'));
fs.writeFileSync(O + '/app.js', rel(fs.readFileSync(D + '/app.js', 'utf8')));
fs.writeFileSync(O + '/stranice.json', rel(fs.readFileSync(D + '/stranice.json', 'utf8')));
for (const d of ['foto', 'fonts']) fs.cpSync(`${D}/${d}`, `${O}/${d}`, { recursive: true });
