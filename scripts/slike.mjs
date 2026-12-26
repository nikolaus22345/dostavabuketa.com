// Crteže pretvara u JPG 960x1200 (Google Merchant, društvene mreže) i radi ikona.png. Treba Playwright i Chrome.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const R = path.resolve(import.meta.dirname, '..'), src = path.join(R, 'dist/img'), out = path.join(R, 'public/jpg'); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME }); const files = fs.readdirSync(src);
const work = async list => { const p = await b.newPage({ viewport: { width: 960, height: 1200 } }); for (const f of list) { await p.setContent(`<body style="margin:0;background:#fbf1ec;display:grid;place-items:center;height:100vh">${fs.readFileSync(path.join(src, f), 'utf8').replace('width="480" height="600"', 'width="864" height="1080"')}`); await p.screenshot({ path: path.join(out, f.replace('.svg', '.jpg')), type: 'jpeg', quality: 80 }); } };
await Promise.all([0, 1, 2].map(k => work(files.filter((_, i) => i % 3 === k))));
const p = await b.newPage({ viewport: { width: 512, height: 512 } }); await p.setContent(`<body style="margin:0;background:#fffaf5;display:grid;place-items:center;height:100vh">${fs.readFileSync(path.join(R, 'dist/ikona.svg'), 'utf8').replace('<svg ', '<svg width="380" height="380" ')}`); await p.screenshot({ path: path.join(R, 'public/ikona.png') });
await b.close(); console.log(files.length + ' slika');
