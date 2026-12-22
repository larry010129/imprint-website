// node tools/shot.cjs OUT.jpg name[@t] ...   renders demo stills
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.error(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.evaluate(() => ready.catch(() => 0));
  for (const a of process.argv.slice(3)) { const [n, t = 1] = a.split('@'); await p.evaluate(([n, t]) => demo[n](+t), [n, t]); await p.screenshot({ path: `${process.argv[2]}/${n}.jpg`, type: 'jpeg', quality: 94 }); } await b.close(); })();
