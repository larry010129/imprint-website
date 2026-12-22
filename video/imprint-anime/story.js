// The ad, shot by shot. 90 BPM, bar = B seconds; window.seek(t) paints any moment.
const B = 8 / 3, DUR = 15 * B, out = x => 1 - Math.pow(1 - cl(x), 4), io = x => (x = cl(x), x < .5 ? 8 * x ** 4 : 1 - 8 * (1 - x) ** 4);
const cam = (x, y, z, fn, rot = 0) => { g.save(); g.translate(540, 960); g.scale(z, z); g.rotate(rot); g.translate(-x, -y); fn(); g.restore(); };
const blink = (t, ...at) => at.reduce((k, a) => Math.min(k, cl(Math.abs(t - a) / .09)), 1);
const wash = (col, a) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); };
function petals(t, n = 26, k = 1) { const r = rng(91); for (let i = 0; i < n; i++) { const a = r(), b = r(), q = r(), s = 9 + 15 * q, x = ((a * 1300 - t * (90 + 120 * q) * k) % 1300 + 1300) % 1300 - 110, y = ((b * 2000 + t * (110 + 90 * a)) % 2000) - 40; g.save(); g.translate(x + 22 * Math.sin(t * 2 + q * 9), y); g.rotate(t * (1 + q) + a * 6); g.scale(1, .35 + .6 * Math.abs(Math.sin(t * 1.6 + b * 8))); fill(`M0 ${-s} C${s} ${-s * .7} ${s * .8} ${s * .7} 0 ${s} C${-s * .8} ${s * .7} ${-s} ${-s * .7} 0 ${-s}Z`, q > .5 ? '#ffd3da' : '#ffb9c8'); g.restore(); } }

// ---------- the box ----------
function silverLock(t, lift = 0) {
  for (let i = 0; i < 34; i++) { const o = (i - 16.5) / 16.5, y = 1112 + o * 26; ink([[372, y + 14 + o * 14], [460, y - 34], [610, y + 34], [712, y - 12 + o * 22]], 5, i % 4 == 0 ? '#ffffff' : i % 3 ? '#d5cddb' : '#a79db4', .7, .2); }
  const rb = '#8fdcd8', dk = '#4f9ea3'; el(543, 1112, 15, 36, rb); for (const d of [-1, 1]) { const f = `M543 1108 C${543 + d * 34} 1062 ${543 + d * 84} 1066 ${543 + d * 74} 1102 C${543 + d * 68} 1128 ${543 + d * 30} 1124 543 1112Z`; fill(f, rb); g.strokeStyle = dk; g.lineWidth = 3; g.stroke(P(f)); fill(`M543 1114 L${543 + d * 26} 1176 L${543 + d * 44} 1164Z`, rb); } el(543, 1111, 11, 13, dk);
}
function box(t, a, glow) {  // a: lid angle in radians
  const q = (x0, y0, w0, y1, w1, col) => { fill(`M${x0 - w0} ${y0} H${x0 + w0} L${x0 + w1} ${y1} H${x0 - w1}Z`, col); g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(); };
  const ly = 1010 + 200 * Math.cos(a) - 330 * Math.sin(a), lw = 260 + 55 * Math.cos(a) + 24 * Math.sin(a);
  const path = (w0, y0, w1, y1) => `M${540 - w0} ${y0} H${540 + w0} L${540 + w1} ${y1} H${540 - w1}Z`, quad = (w0, y0, w1, y1, col) => { const d = path(w0, y0, w1, y1); fill(d, col); g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(P(d)); };
  el(540, 1455, 420, 46, 'rgba(50,20,40,.4)');
  if (a > .55) { quad(260, 1010, lw, ly, lin(0, ly, 0, 1010, [0, '#8a4f49'], [1, '#6b3a40'])); quad(228, 994, lw - 34, ly + 26, lin(0, ly, 0, 1010, [0, '#f7d7cb'], [1, '#d59a98'])); }
  quad(260, 1010, 315, 1210, '#5b2f3c'); quad(238, 1024, 290, 1196, lin(0, 1020, 0, 1200, [0, '#b9737f'], [1, '#e8aeb0'])); 
  for (let i = 0; i < 5; i++) ink([[320 + i * 100, 1034], [310 + i * 108, 1080], [330 + i * 100, 1140], [300 + i * 114, 1190]], 5, 'rgba(150,70,90,.35)');
  if (glow) { g.save(); g.globalCompositeOperation = 'screen'; el(540, 1110, 420, 170, rad(540, 1110, 0, 420, [0, `rgba(255,236,190,${glow})`], [1, 'rgba(255,220,170,0)'])); g.restore(); }
  return () => { quad(315, 1210, 300, 1430, lin(0, 1210, 0, 1430, [0, '#a5605a'], [1, '#74403f'])); for (let i = 0; i < 6; i++) ink([[236, 1240 + i * 32], [420, 1232 + i * 34], [660, 1250 + i * 30], [842, 1240 + i * 32]], 3, 'rgba(70,30,40,.35)'); fill('M225 1210 H855 L852 1224 H228Z', '#d8957c'); el(540, 1290, 27, 31, '#f0c987'); el(540, 1290, 15, 18, '#a8763f');
    if (a <= .55) quad(260, 1010, lw, ly, lin(0, 1010, 0, ly, [0, '#a5605a'], [1, '#bd776a'])); };
}
function table() { fill('M-300 1180 H1380 V2300 H-300Z', lin(0, 1180, 0, 1900, [0, '#c98a72'], [.4, '#a4646a'], [1, '#5e3a58'])); for (let i = 0; i < 12; i++) { const y = 1200 + i * i * 6 + i * 14; ink([[-300, y], [200, y + 10], [800, y - 8], [1380, y + 4]], 3 + i * .5, 'rgba(80,34,52,.3)', 1, 1); } g.fillStyle = 'rgba(255,214,170,.7)'; g.fillRect(-300, 1178, 1680, 5); }
// ---------- her hands open the box ----------
function boxShot(t) { const op = [[.35, 0], [1.75, 2]], a = key(t, op), k = sm((t - 1.0) / 1.2), ly = 1010 + 200 * Math.cos(a) - 330 * Math.sin(a), lw = 260 + 55 * Math.cos(a) + 24 * Math.sin(a);
  const reach = [[0, 0], [.35, 1], [1.45, 1], [2.1, 0], [2.7, 0], [3.4, 1]], q = key(t, reach), late = t > 2.1, hx = late ? mix(1010, 742, q) : mix(1000, 540 + lw * .55, q), hy = late ? mix(1700, 1150 - 6 * Math.sin(t * 5) * q, q) : mix(1760, ly + 34, q);
  cam(mix(540, 560, sm(t / 4)), mix(960, 1080, sm(t / 4)), mix(1.02, 1.5, sm((t - .4) / 3.4)), () => { room(t, SKY.dusk); table(); const front = box(t, a, .7 * k); if (a > .5) silverLock(t); front();
    arm([[-60, 2160], [60, 1900], [90, 1600], [168, 1400]], 128, CREAM, '#e7bfb0', '#e6b3a8'); hand(180, 1372, -.62, .98, { curl: [.35, .3, .3, .4], thumb: .8 });
    arm([[1300, 2200], [1210, mix(1960, 1700, q)], [hx + 260, hy + 270], [hx + 104, hy + 86]], 128, CREAM, '#e7bfb0', '#e6b3a8'); hand(hx + 84, hy + 66, -.62 - Math.PI * 0 + .04 * Math.sin(t * 3), -.98, { curl: late ? [.1, .15, .3, .45] : [.55, .5, .5, .55], thumb: late ? .7 : 1 }); });
  wash('#ffe9c0', .2 * k * (1 - sm((t - 2) / 1))); beams(.16); motes(t); finish(undefined, .26, .5); }

// ---------- she looks up from it ----------
function faceShot(t, T) { const nod = [[0, 1.1], [.55, 1.0], [1.05, -.1], [2, -.25], [2.67, .15]], turn = [[0, -.35], [.6, -.3], [1.2, .3], [2.67, .55]], w = sm((t - .7) / .45), tk = talk('girl', T);
  const o = { t, open: mix(.5, 1.08, w) * blink(t, .72, 1.9), lx: key(t, [[0, -.3], [1, .3]]), ly: key(t, [[0, 1], [.9, .1], [2, -.25]]), mouth: .15, talk: tk, wet: sm((t - .8) / .7), sway: .3 + 1.6 * lag(t, turn), brow: mix(.3, 1.15, w), nod: key(t, nod), turn: key(t, turn), tilt: key(t, [[0, -.05], [1.2, .06], [2.67, .1]]),
    arm() { const y = key(t, [[0, 560], [1.1, 470], [2.67, 455]]) + 4 * Math.sin(t * 2.4), x = key(t, [[0, 70], [1.1, 34]]); for (let i = 0; i < 16; i++) ink([[x + 12 + i * 2.4, y - 96 - 5 * Math.sin(i)], [x + 6 + i * 3, y - 40], [x + 4 + i * 3, y + 70], [x - 30 + i * 5, y + 170 + 9 * Math.sin(i + t * 2)]], 6, i % 3 ? '#f1ecf4' : '#9a8fa8', .5, .1);
      arm([[330, 860], [330, 700], [250, y + 90], [x + 108, y + 26]], 104, CREAM, '#e7bfb0', '#e6b3a8'); hand(x + 92, y + 18, .22, -.86, { curl: [.62, .6, .62, .7], thumb: .7 }); for (const d of [-1, 1]) { const f = `M${x + 32} ${y - 62} C${x + 32 + d * 22} ${y - 96} ${x + 32 + d * 54} ${y - 88} ${x + 32 + d * 46} ${y - 62} C${x + 32 + d * 40} ${y - 42} ${x + 32 + d * 18} ${y - 46} ${x + 32} ${y - 62}Z`; fill(f, '#6fc9c6'); g.strokeStyle = '#3b7f88'; g.lineWidth = 3; g.stroke(P(f)); } el(x + 32, y - 62, 9, 10, '#3b7f88'); } };
  cam(540, 960, mix(1.0, 1.12, sm(t / B)), () => { room(t + 3, SKY.dusk); at(530, 930 + 6 * Math.sin(t * 2.2), key(t, turn) * .02, 1.6, () => girlBust(o)); });
  g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = rad(540, 2050, 0, 1100, [0, 'rgba(255,214,150,.4)'], [1, 'rgba(255,200,140,0)']); g.fillRect(0, 0, W, H); g.restore(); beams(.12); motes(t + 2); finish(undefined, .24, .5); }

// ---------- memory: she runs to grandma ----------
function granny() { fill('M-60 160 C-56 260 -80 300 -130 326 L0 420 L130 326 C80 300 56 260 60 160Z', SK.shade); fill('M-130 322 L0 420 L130 322 L40 540 H-40Z', '#6d5583'); fill('M-110 306 C-270 346 -370 430 -390 1500 H390 C370 430 270 346 110 306 L0 470Z', lin(0, 300, 0, 900, [0, '#b98fb4'], [1, '#7f6594'])); fill('M-112 300 L-150 356 L-10 520 L0 470Z M112 300 L150 356 L10 520 L0 470Z', '#f6e7ea'); for (const d of [-1, 1]) { ink([[d * 112, 304], [d * 260, 340], [d * 370, 430], [d * 390, 1500]], 6, INK, .4, 1); ink([[d * 150, 356], [d * 110, 420], [d * 50, 480], [d * 8, 520]], 4); } ink([[0, 520], [4, 640], [-2, 900], [0, 1500]], 4, INK, 1, 1); for (const y of [620, 760, 900]) el(18, y, 11, 11, '#f3d9a4'); }
const st = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
function runner(ph, hug, C) { const leg = (p, col) => { const a = Math.sin(p) * .95 * (1 - hug), kn = Math.max(0, -Math.cos(p)) * 1.25 * (1 - hug), hx = 0, hy = -128, kx = hx + Math.sin(a) * 62, ky = hy + Math.cos(a) * 62, fx = kx + Math.sin(a - kn) * 62, fy = ky + Math.cos(a - kn) * 62; st([[hx, hy], [kx, ky], [fx, fy]], 25, col); st([[fx - 4, fy], [fx + 20, fy + 2 - 8 * kn]], 24, C.shoe); };
  leg(ph + Math.PI, C.skin2); const ar = Math.sin(ph) * (1 - hug); st([[6, -238], [mix(-34 * ar, 52, .3 + .7 * hug), -206 - 30 * hug], [mix(-50 * ar + 30, 104, .3 + .7 * hug), -214 - 44 * hug]], 21, C.skin2); leg(ph, C.skin);
  for (let i = 0; i < 7; i++) { const w = Math.sin(ph + i) * 9; ink([[0, -345 + i * 9], [-46, -350 + i * 14], [-96 - i * 4, -330 + i * 15 + w], [-142 + i * 14, -290 + i * 14 + w * 2]], 30, C.hair, .9, 0); }
  fill(`M-24 -258 C-34 -200 -62 -140 ${-76 - 12 * Math.sin(ph)} -108 C-30 -92 40 -92 ${66 + 10 * Math.sin(ph)} -112 C44 -160 34 -210 28 -258Z`, C.dress); fill(`M-24 -258 C-34 -200 -62 -140 ${-76 - 12 * Math.sin(ph)} -108 L-34 -98 C-24 -160 -6 -210 2 -258Z`, C.dressD); el(4, -258, 30, 11, C.white);
  el(10, -318, 60, 62, C.skin); fill('M-54 -318 C-62 -396 66 -408 70 -334 C54 -352 40 -352 26 -346 C18 -330 -6 -320 -12 -290 C-22 -262 -50 -280 -54 -318Z', C.hair); el(48, -308, 6, 11, C.eye); el(30, -290, 13, 7, C.blush); ink([[44, -282], [50, -274], [58, -276], [62, -284]], 5, C.eye); fill('M-26 -384 C-48 -414 -64 -388 -44 -376 C-56 -356 -30 -352 -22 -372 C-4 -352 14 -368 -2 -382 C10 -404 -14 -410 -26 -384Z', C.bow);
  st([[2, -236], [mix(34 * ar, 60, .3 + .7 * hug), -204 - 20 * hug], [mix(58 * ar + 30, 118, .3 + .7 * hug), -218 - 30 * hug]], 22, C.skin); }
function kneeler(t, hug, C) { fill('M70 0 C104 -40 100 -190 60 -262 C40 -290 -14 -292 -30 -262 C-54 -200 -60 -120 -70 -72 C-104 -60 -112 -20 -104 0Z', C.dress); fill('M70 0 C104 -40 100 -190 60 -262 C46 -180 30 -90 -20 0Z', C.dressD); const s = Math.sin(t * 4) * 6 * (1 - hug); st([[10, -236], [-58, -206 + s], [mix(-136, -96, hug), mix(-236, -196, hug) + s]], 34, C.dressD); st([[mix(-136, -96, hug), mix(-236, -196, hug) + s], [mix(-158, -122, hug), mix(-244, -194, hug) + s]], 22, C.skin);
  at(-4, -286, -.12 - .1 * hug, 1, () => { el(38, -96, 32, 29, C.hair); el(0, -40, 58, 60, C.skin); fill('M-40 -78 C-20 -118 64 -114 62 -36 C60 -4 36 8 30 -10 C28 -44 0 -60 -40 -78Z', C.hair); ink([[-46, -40], [-40, -50], [-30, -50], [-24, -42]], 5, C.eye, .5, .5); g.strokeStyle = C.gold; g.lineWidth = 4; g.beginPath(); g.arc(-34, -40, 19, 0, TAU); g.stroke(); el(-22, -18, 13, 7, C.blush); ink([[-50, -12], [-44, -4], [-34, -4], [-28, -12]], 5, C.eye); }); st([[-6, -232], [-70, -186 + s], [mix(-146, -112, hug), mix(-204, -158, hug) + s]], 36, C.dress); st([[mix(-146, -112, hug), mix(-204, -158, hug) + s], [mix(-170, -140, hug), mix(-210, -156, hug) + s]], 23, C.skin); }
const CK = { skin: '#ffdcc6', skin2: '#e8b09c', shoe: '#c9606f', hair: '#4f3342', dress: '#ffd97c', dressD: '#e9ac5a', white: '#fffaf0', eye: '#3b2230', blush: 'rgba(240,120,110,.55)', bow: '#ee8f9c' }, CG = { skin: '#ffdcc6', hair: '#d6cdd8', dress: '#b48dbb', dressD: '#8d6a9c', eye: '#3b2230', blush: 'rgba(240,120,110,.5)', gold: '#a8763f' };
const flat = c => new Proxy({}, { get: () => c });
function runShot(t) { const x = key(t, [[-.6, -80], [2.0, 598]]) , hug = sm((t - 1.75) / .4), ph = t * 15.5, hop = (Math.abs(Math.sin(ph)) * 26) * (1 - hug), gy = u => 1330 - 50 * Math.sin(u / 1080 * 2.4 + .2);
  cam(mix(440, 620, sm(t / 2.3)), 1090, mix(1.18, 1.5, sm(t / 2.6)), () => { g.save(); g.translate(-(t * 18), 0); sky(t, SKY.gold); g.restore(); fill(`M-300 1290 C100 1230 500 1300 1400 1220 V2300 H-300Z`, '#d9b86f'); fill(`M-300 ${gy(-300)} C100 1250 600 1270 1400 ${gy(1080)} V2300 H-300Z`, lin(0, 1270, 0, 1900, [0, '#c9b45e'], [.5, '#8f9150'], [1, '#5f6d4b']));
    const kx = 800; el(kx - 10, 1290, 130, 16, 'rgba(70,60,40,.3)'); el(x, 1296, 80, 13, 'rgba(70,60,40,.3)');
    const G = (c, d) => at(kx + d, 1290 - d, 0, 1.12, () => kneeler(t, hug, c)), R = (c, d) => at(x + d, 1292 - hop - d, .12 * (1 - hug) + .05 * hug, 1, () => runner(ph, hug, c)); G(flat('#fff2c0'), 7); G(CG, 0); R(flat('#fff2c0'), 6); R(CK, 0);
    const r = rng(12); for (let i = 0; i < 170; i++) { const a = -200 + r() * 1500, d = r(), b = 1300 + d * 420, h = 40 + 90 * r() + 60 * d, w = Math.sin(t * 2.4 + a * .01) * 24 + 14; ink([[a, b + 30], [a + 3, b - h * .3], [a + w * .5, b - h * .7], [a + w, b - h]], 7 + 6 * d, ['#e9cf7a', '#a9a657', '#77824c', '#f4e3a0'][i % 4], 1, 0); } });
  petals(t, 30, 1.5); beams(.24); motes(t + 5); finish('rgba(255,205,130,.32)', .3, .3); cream(); }
const cream = () => { g.save(); g.fillStyle = rad(540, 960, 620, 1150, [0, 'rgba(255,246,224,0)'], [1, 'rgba(255,246,224,.75)']); g.fillRect(0, 0, W, H); g.restore(); };

// ---------- memory: the comb, the promise, the pat ----------
function combHand(x, y, r) { at(x, y, r, 1, () => { fill('M-150 -14 H40 V14 H-150Z', '#b9814f'); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(-150, -14, 190, 28); g.fillStyle = '#8a5a35'; for (let i = 0; i < 14; i++) g.fillRect(-146 + i * 10, 14, 5, 40); }); hand(x + 92, y + 6, r + Math.PI * 0, -.92, { curl: [.72, .7, .72, .78], thumb: 1 }); }
function memoryShot(t, T) { const P1 = 1.25 * B, P2 = 2.25 * B, u = t < P1 ? t : t < P2 ? t - P1 : t - P2, part = t < P1 ? 0 : t < P2 ? 1 : 2, gt = talk('granny', T), ct = talk('child', T);
  const c = (t / 1.35 + .15) % 1, k = sm(c / .7) - sm((c - .7) / .3), up = sm((c - .7) / .3), pat = Math.sin(t * 7);
  const kt = part == 0 ? [[0, -.4], [1.1, .35], [2.2, -.2], [3.3, .3]] : part == 1 ? [[0, .2], [.5, .75], [2.67, .6]] : [[0, .5], [.8, .1], [3.3, -.15]], gtn = part == 0 ? [[0, -.35], [1.4, -.6], [2.6, -.2], [3.3, -.5]] : part == 1 ? [[0, -.5], [2.67, -.4]] : [[0, -.5], [1, -.75], [3.3, -.6]];
  const kidO = { t, turn: key(u, kt), nod: part == 1 ? key(u, [[0, 0], [.5, -.7], [2.6, -.5]]) : part == 2 ? .35 + .3 * pat : key(u, [[0, .2], [1.2, -.2], [2.2, .3], [3.3, 0]]) + .25 * k, tilt: part == 1 ? key(u, [[0, 0], [.5, .1], [1.6, .04], [2.6, .12]]) : part == 2 ? .07 + .04 * pat : .05 * Math.sin(t * 2.6), open: part == 2 ? 0 : blink(t, 1.1, 2.6, 4.2, 5.4) * (part == 0 && u > 2.2 ? 0 : 1), lx: part == 1 ? .7 : .2, ly: part == 1 ? -.7 : -.2, mouth: part == 0 ? .55 : .9, talk: ct, sway: .12 + .15 * k + 1.8 * lag(u, kt) };
  const pr = part == 1 ? out((u - .35) / .5) : 0; if (pr > 0) kidO.arm = () => { const w = Math.sin(t * 6) * .12 * pr, y = mix(620, 246, pr); arm([[190, 420], [310, 600], [330, y + 240], [276, y + 92]], 92, '#ffd97c', '#fffaf0', '#e9ac5a'); hand(272, y + 72, -Math.PI / 2 - .1 + w, .92, { curl: [.8, .82, .8, 0], thumb: .9, spread: 7 }); };
  const kx = 480 + (part == 0 ? 14 * Math.sin(t * 2.6) : 0), ky = 1330 - (part == 1 ? 14 * Math.abs(Math.sin(t * 5)) * (1 - sm((u - 1.6) / .4)) : 0) + (part == 2 ? 5 * pat : 0);
  const [cx, cy, z] = part == 0 ? [540, mix(1000, 970, u / P1), mix(1, 1.07, u / P1)] : part == 1 ? [mix(525, 560, sm(u / 2)), 1330, mix(1.5, 1.58, sm(u / 2.6))] : [mix(560, 550, u / 3), mix(1010, 1060, sm(u / 3)), mix(1.34, 1.2, sm(u / 3))];
  cam(cx, cy, z, () => { room(t, SKY.gold);
    at(590, mix(800, 830, part == 2 ? sm(u) : 0), .05 + .025 * Math.sin(t * 1.4), 1.12, () => grandma({ t, turn: key(u, gtn), nod: part == 2 ? .7 + .15 * Math.sin(t * 3) : .45 + .25 * Math.sin(t * 1.9), tilt: part == 2 ? -.1 - .04 * Math.sin(t * 2) : -.03 + .05 * Math.sin(t * 1.4), talk: gt, open: part == 0 && u > 1.0 && u < 2.0 ? .55 * blink(u, 1.0, 2.0) : 0, ly: .8, lx: -.5, mouth: .6 }));
    at(kx, ky, -.03 + .02 * Math.sin(t * 2), 1.08, () => kid(kidO));
    if (part == 0) { const hx = 806 + 30 * Math.sin(Math.PI * up) * (up < 1), hy = mix(1200, 1540, k); tube([[850, 1262], [1030, mix(1330, 1420, k)], [1080, hy + 50], [hx + 190, hy + 16]], 124, LILAC); el(832, 1266, 76, 74, LILAC); tube(seg(hx + 166, hy + 14, hx + 196, hy + 17), 104, '#f6e7ea'); combHand(hx, hy, .1 - .12 * k); }
    if (part == 2) { const hx = 560 + 34 * pat, hy = 1052 - 8 * pat; tube([[866, 1296], [1080, 1290], [1050, 1060], [hx + 190, hy - 8]], 124, LILAC); el(836, 1296, 76, 74, LILAC); tube(seg(hx + 164, hy - 6, hx + 196, hy - 9), 104, '#f6e7ea'); hand(hx + 120, hy, -.12, -1.12, { curl: [.05, 0, .05, .15], thumb: .4, spread: 9 }); } });
  petals(t); beams(.2); motes(t + 5); finish('rgba(255,205,130,.32)', .3, .3); cream(); }

// ---------- strands become a diamond ----------
const GX = 540, GY = 900, GR = 330, SP = .5, r0 = rng(17), EDGE = 150;
const STR = Array.from({ length: EDGE }, () => ({ o: r0() * 2 - 1, s: r0(), d: r0(), a: r0() * TAU, f: r0(), e: r0(), v: r0() }));
function nightSky(t) { g.fillStyle = lin(0, 0, 0, H, [0, '#1b1c4d'], [.55, '#4a3b86'], [1, '#a9689b']); g.fillRect(0, 0, W, H); const r = rng(44); for (let i = 0; i < 130; i++) { const x = r() * W, y = r() * H, k = r(); el(x, y, 1 + 2.6 * k, 1 + 2.6 * k, `rgba(255,250,235,${.25 + .6 * Math.abs(Math.sin(t * (1 + k) + i))})`); } }
function weaveShot(t) { const T = 2 * B, dark = sm((t - .7) / 1.4), tilt = 720 * io((t - .5) / 2.3);
  g.save(); cam(540, 1060 - tilt * .35, 1.25, () => room(t + 8, SKY.dusk)); g.restore(); if (dark > 0) { g.save(); g.globalAlpha = dark; nightSky(t); g.restore(); }
  cam(540, 1060 - tilt, 1.42, () => { if (tilt < 700) { table(); const f = box(t, 2, .5 + .4 * Math.sin(t * 3) ** 2); g.save(); g.globalAlpha = 1 - sm((t - .5) / 1.1); silverLock(t); g.restore(); f(); } });
  const by = 960 + (1112 - 1060 + tilt) * 1.42, F = gemFaces(GX, GY, GR, T * SP);
  g.save(); g.globalCompositeOperation = 'screen'; g.lineCap = 'round';
  const pos = (q, u) => { const f = F[Math.floor(q.f * F.length)].q, i = Math.floor(q.e * f.length), A = f[i], Z = f[(i + 1) % f.length], ex = mix(A[0], Z[0], q.v), ey = mix(A[1], Z[1], q.v), x0 = 540 + (q.s - .5) * 480, y0 = by + q.o * 40, e = sm(u), an = q.a + u * 9 + t * .5, R = Math.sin(Math.PI * Math.min(1, u)) * (220 + 190 * q.d);
    return [mix(x0, ex, e) + Math.cos(an) * R, mix(y0, ey, e) + Math.sin(an) * R * .42]; };
  for (const q of STR) { const u1 = cl((t - .35 - q.d * 1.5) / 3.1, 0, 1.0), u0 = Math.max(0, u1 - .24 * (1 - .75 * sm((u1 - .8) / .2))); if (u1 <= 0) continue; const col = q.f > .55 ? '#fff0cf' : q.f > .25 ? '#dfe8ff' : '#9ff0f2';
    for (const [w, a] of [[11, .13], [2.6, .95]]) { g.strokeStyle = col; g.lineWidth = w; for (let i = 0; i < 12; i++) { const a0 = pos(q, mix(u0, u1, i / 12)), a1 = pos(q, mix(u0, u1, (i + 1) / 12)); g.globalAlpha = a * (i + 1) / 12; g.beginPath(); g.moveTo(...a0); g.lineTo(...a1); g.stroke(); } } g.globalAlpha = 1; const p = pos(q, u1); el(p[0], p[1], 4, 4, '#fff'); }
  const wire = sm((t - 3.3) / 1.4); if (wire) { g.globalAlpha = wire; g.strokeStyle = '#c9f7ff'; g.lineWidth = 4; for (const f of F) { poly(f.q); g.stroke(); } g.globalAlpha = wire * .5; for (const f of F) if (f.front) { poly(f.q); g.fillStyle = 'rgba(160,230,255,.25)'; g.fill(); } }
  g.restore(); const c = sm((t - 3.5) / 1.8); if (c) star(GX, GY, 700 * c, c * .8); motes(t + 9, 50); finish('rgba(160,140,255,.12)', .5, .3); wash('#fff', Math.pow(cl((t - T + .55) / .55), 2)); }

function rays(x, y, t, n, col) { g.save(); g.translate(x, y); g.rotate(t * .12); g.fillStyle = col; const r = rng(3); for (let i = 0; i < n; i++) { const a = i / n * TAU, w = (.25 + .5 * r()) * TAU / n * .5; g.beginPath(); g.moveTo(Math.cos(a) * 200, Math.sin(a) * 200); g.lineTo(Math.cos(a - w) * 1700, Math.sin(a - w) * 1700); g.lineTo(Math.cos(a + w) * 1700, Math.sin(a + w) * 1700); g.fill(); } g.restore(); }
function gemShot(t) { const pop = 1 + .28 * Math.exp(-t * 6), y = GY + 14 * Math.sin(t * 1.6);
  nightSky(t + 5); g.fillStyle = rad(GX, GY, 0, 1100, [0, 'rgba(190,245,255,.85)'], [.4, 'rgba(150,170,255,.4)'], [1, 'rgba(120,110,220,0)']); g.fillRect(0, 0, W, H); rays(GX, GY, t, 26, 'rgba(255,255,255,.16)');
  const p = out(t / 1.1); g.strokeStyle = `rgba(255,255,255,${.8 * (1 - p)})`; g.lineWidth = 30 * (1 - p) + 1; g.beginPath(); g.arc(GX, GY, 300 + 900 * p, 0, TAU); g.stroke();
  gem(GX, y, GR * pop, t + 2 * B, { spin: SP }); const r = rng(8); for (let i = 0; i < 9; i++) { const a = r() * TAU, d = 120 + 420 * r(), k = Math.sin(t * 3.4 + i * 1.9); star(GX + Math.cos(a) * d, y + Math.sin(a) * d * .8 - 40, 60 + 110 * r(), k); }
  motes(t, 50, 12); finish('rgba(170,220,255,.12)', .4, .35); wash('#fff', 1 - sm(t / .5)); }

// ---------- she wears it, and grandma answers ----------
function wearShot(t, T) { const tk = talk('girl', T); g.save();
  if (t < 1.25 * B) { const k = io((t - .5) / 1.3), l = key(t, [[0, 0], [.5, 1], [2.6, 1], [3.3, .6]]), tn = [[0, -.2], [1.6, -.25], [2.4, .35], [3.3, .1]];
    cam(540, mix(1600, 1000, k), mix(1.5, 1.06, k), () => { room(t, SKY.morn, 1.5); at(530, 900 + 5 * Math.sin(t * 2), .01, 1.6, () => girlBust({ t, gem: 1, lift: l, open: key(t, [[0, .35], [1.6, .5], [1.95, 1.02]]) * blink(t, 1.75, 2.9), ly: key(t, [[0, 1], [1.7, .9], [2.1, -.1]]), lx: .1, mouth: .6, talk: tk, sway: .7 + 1.6 * lag(t, tn), brow: .7, nod: key(t, [[0, .9], [1.5, .8], [2.1, -.2], [3.3, -.35]]), turn: key(t, tn), tilt: key(t, [[0, -.05], [2.2, .07], [3.3, .03]]), wet: sm((t - 2) / 1),
      arm() { const y = mix(690, 522, l) + 3 * Math.sin(t * 3); arm([[330, 930], [320, 800], [230, y + 130], [102, y + 66]], 104, CREAM, '#e7bfb0', '#e6b3a8'); hand(86, y + 52, .62, -.82, { curl: [.3, .4, .5, .6], thumb: .55, under: 1 }); } })); }); petals(t, 18, 1.4); }
  else { const u = t - 1.25 * B, tn = [[0, .1], [1.0, 0], [1.7, .95], [3.1, .9], [3.7, .35]], gh = sm((u - .35) / 1.0), joy = u > 3.15, lean = sm((u - 2.9) / .7), gk = talk('granny', T);
    cam(mix(540, 580, sm(u / 4)), 960, mix(1.0, 1.1, sm(u / 4.6)), () => { room(t, SKY.morn, 2);
      g.save(); g.globalCompositeOperation = 'screen'; el(800, 840, 640, 760, rad(800, 840, 60, 640, [0, `rgba(255,240,200,${.65 * gh})`], [1, 'rgba(255,240,200,0)'])); g.restore();
      ghost(.86 * gh, () => at(mix(840, 790, lean), mix(860, 800, gh), .04 - .05 * lean, 1.12, () => grandma({ t, turn: -.75, nod: .3 + .2 * Math.sin(t * 2.2), tilt: -.05 - .1 * lean + .03 * Math.sin(t * 2), talk: gk, mouth: .7, open: u > 1.5 && u < 2.6 ? .55 * blink(u, 1.5, 2.6) : 0, lx: -.6, ly: .4 })));
      at(mix(390, 410, lean), 1060 + 5 * Math.sin(t * 2), .05 * lean - .02, 1.36, () => girlBust({ t, gem: 1, open: joy ? 0 : key(u, [[0, 1], [1.4, .95], [1.9, 1.12]]) * blink(u, .5, 1.45, 3.15), happy: 1, lx: key(u, [[0, 0], [1.3, .7], [1.8, .8]]), ly: -.25, mouth: joy ? .9 : .5, talk: 0, wet: sm((u - 1.6) / .5), tear: joy ? 0 : (u - 1.9) / 1.2, sway: 1.0 + 1.5 * lag(u, tn), brow: joy ? .4 : 1, turn: key(u, tn), nod: key(u, [[0, -.2], [1.7, -.3], [3.5, .3]]), tilt: key(u, [[0, .02], [1.7, -.04], [3.6, .13]]) }));
      ghost(.86 * gh, () => { const y = mix(1560, 1452, gh) + 4 * Math.sin(t * 2); tube([[1090, 1500], [1040, 1640], [900, y + 80], [806, y + 22]], 118, LILAC); tube(seg(818, y + 28, 790, y + 12), 100, '#f6e7ea'); hand(772, y, .28, -1.05, { curl: [.1, .05, .1, .2], thumb: .4, spread: 8 }); }); });
    petals(t, 36, 1.8); }
  g.restore(); beams(.16); motes(t); finish('rgba(255,235,200,.14)', .22, .28); wash('#fff', 1 - sm(t / .5)); }

function endShot(t) { nightSky(t + 11); for (const [x, y, s, n] of [[150, 1800, 1.5, 7], [900, 1840, 1.7, 21], [520, 1930, 1.6, 33]]) cloud(x + t * 8, y, s, n, '#c9a6d8', '#5a4590', '#8d6db5'); petals(t + 3, 14, .8); motes(t, 40); finish('rgba(160,140,255,.1)', .3, .4); const k = (t - 1.5) / .8; if (k > 0 && k < 1) star(742, 420, 170, Math.sin(Math.PI * k)); wash('#fff', .9 * (1 - sm(t / .5))); }

const SHOTS = [[0, boxShot], [1.5 * B, faceShot], [2.5 * B, runShot], [3.5 * B, memoryShot], [7 * B, weaveShot], [9 * B, gemShot], [10 * B, wearShot], [13 * B, endShot]];
const E = 13 * B, TINT = { girl: '#ffffff', child: '#ffe0e8', granny: '#ffeac2', narr: '#e2fbff' };
const LINES = [...SUBS.filter(s => s[3]).map(([a, b, who, s]) => [s, 1625, s.length > 14 ? 'say long' : 'say', a - .08, b + .3, TINT[who]]),
  ['銘印鑽石', 740, 'name', E + .7, 99], ['把最深的情感，銘印成永恆', 925, 'tag', E + 1.9, 99], ['NT$24,000 起', 1085, 'price', E + 2.5, 99], ['生命鑽石 0.10 克拉白鑽，金工另計', 1220, 'sub', E + 2.7, 99],
].map(([s, y, k, a, b, col]) => { const e = document.createElement('div'); e.className = 'l ' + k; e.style.top = y + 'px'; if (col) e.style.color = col; e.textContent = s; document.getElementById('txt').append(e); return { e, a, b }; });
window.seek = t => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; const [t0, f] = SHOTS.filter(s => t >= s[0] - 1e-6).pop(); f(Math.max(0, t - t0), t);
  wash('#1c1022', 1 - sm(t / .4)); for (const a of [2.5 * B, 7 * B]) wash('#fff6dc', Math.max(0, 1 - Math.abs(t - a) / .28)); wash('#fff6dc', .8 * Math.max(0, 1 - Math.abs(t - 3.5 * B) / .2));
  for (const l of LINES) { const p = out((t - l.a) / .35); l.e.style.opacity = p * (1 - sm((t - l.b) / .12)); l.e.style.transform = `translateY(${(1 - p) * 20}px)`; }
  document.getElementById('mark').style.display = t > E ? '' : 'none'; document.getElementById('mp').setAttribute('stroke-dashoffset', 1 - io((t - E - .1) / 1.2));
  const b = out((t - E - 3.1) / .6), q = document.getElementById('cta'); q.style.opacity = b; q.style.transform = `translateY(${(1 - b) * 40}px)`;
};
window.ready = Promise.all(['700 84px Serif', '500 42px Sans', '600 44px Sans'].map(f => document.fonts.load(f, '銘印'))).then(() => document.fonts.ready);
if (!navigator.webdriver) ready.then(() => { const s = performance.now(); (function f() { seek(((performance.now() - s) / 1000) % DUR); requestAnimationFrame(f); })(); });
