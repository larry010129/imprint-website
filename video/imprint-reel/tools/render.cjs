// node tools/render.cjs OUTDIR            all frames
// node tools/render.cjs OUTDIR 1.2 5 8.3  stills at those seconds
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../../..'), [out, ...at] = process.argv.slice(2), FPS = 30, N = 680;
const type = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, path.normalize(decodeURI(q.url.split('?')[0])));
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': type[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
srv.listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), jobs = at.length ? at.map(t => [+t, `t${(+t).toFixed(2).padStart(5, '0')}`]) : [...Array(N)].map((_, i) => [i / FPS, `f${String(i).padStart(4, '0')}`]);
  const work = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
    await p.addInitScript(v => { window.PREVIEW = v; }, at.length > 0);
    await p.goto(`http://127.0.0.1:${srv.address().port}/video/imprint-reel/index.html`); await p.evaluate(() => ready);
    for (let j; (j = jobs.shift());) { await p.evaluate(t => seek(t), j[0]); await p.screenshot({ path: `${out}/${j[1]}.jpg`, type: 'jpeg', quality: 96 }); } };
  await Promise.all([...Array(at.length ? 1 : 4)].map(work)); await b.close(); srv.close();
});
