// The ad, shot by shot. 90 BPM, bar = B seconds; window.seek(t) paints any moment.
const B = 8 / 3, DUR = 10.5 * B, out = x => 1 - Math.pow(1 - cl(x), 4), io = x => (x = cl(x), x < .5 ? 8 * x ** 4 : 1 - 8 * (1 - x) ** 4);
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
function boxShot(t) { const a = 2.0 * io((t - .25) / 1.6), k = sm((t - .8) / 1.2);
  cam(540, mix(960, 1060, sm(t / B)), mix(1.02, 1.42, sm(t / B)), () => { room(t, SKY.dusk); table(); const front = box(t, a, .75 * k); if (a > .5) silverLock(t); front(); });
  wash('#ffe9c0', .22 * k * (1 - sm((t - 1.5) / 1))); beams(.16); motes(t); finish(undefined, .26, .5); }

// ---------- she sees it ----------
function faceShot(t) { const w = sm((t - .55) / .5), k = sm(t / B);
  cam(540, 960, mix(1.0, 1.13, k), () => { room(t + 3, SKY.dusk); at(530, 930, -.02, 1.72, () => girlBust({ t, open: mix(.62, 1.08, w) * blink(t, .5, 1.75), lx: mix(-.1, 0, w), ly: mix(.9, .45, w), mouth: mix(.1, .35, w), wet: sm((t - .9) / .8), sway: .35, brow: mix(.2, 1, w), tilt: .05 * k })); });
  g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = rad(540, 2050, 0, 1100, [0, 'rgba(255,214,150,.5)'], [1, 'rgba(255,200,140,0)']); g.fillRect(0, 0, W, H); g.restore(); beams(.12); motes(t + 2); finish(undefined, .24, .5); }

// ---------- memory: grandma combs her hair ----------
function sleeve(p, w, col, line = INK) { const s = spine(p, 30); for (const [k, c] of [[w + 11, line], [w, col]]) { g.strokeStyle = c; g.lineWidth = k; g.lineCap = 'round'; g.beginPath(); s.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); } }
function combHand(x, y, r) { at(x, y, r, 1, () => {
  fill('M-150 -14 H40 V14 H-150Z', '#b9814f'); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(-150, -14, 190, 28); g.fillStyle = '#8a5a35'; for (let i = 0; i < 14; i++) g.fillRect(-146 + i * 10, 14, 5, 40);
  const f = 'M96 -52 C60 -66 6 -58 -14 -34 C-30 -22 -26 -6 -8 -4 C-26 4 -22 22 -4 22 C-14 34 0 46 16 42 C40 60 80 54 104 40Z'; fill(f, lin(0, -60, 0, 56, [0, '#ffe9da'], [1, '#f3bfae'])); g.stroke(P(f)); for (const [a, b] of [[-8, -4], [-4, 22]]) ink([[a, b], [a + 18, b - 3], [a + 34, b - 2], [a + 52, b + 3]], 4); ink([[16, 42], [30, 36], [42, 32], [56, 32]], 3.5); }); }
function memoryArt(t) { const lean = .02 * Math.sin(t * 1.2), c = (t / 1.55) % 1, dn = sm(c / .72), up = sm((c - .72) / .28), k = dn - up;
  at(590, 800, .06 + lean, 1.12, () => { const o = { t, open: 0, happy: 1, old: 1, mouth: .55 + .4 * Math.sin(t * 1.4) ** 2, hair: SILVER, brow: .3 }; bun(); granny(); head(o); grandHair(o); });
  at(480, 1330, -.03 + .025 * Math.sin(t * 2), 1.08, () => { const happy = t > 3 && t < 4.6, o = { t, child: 1, open: happy ? 0 : blink(t, 1.2, 2.8, 4.9), happy: 1, lx: .3, ly: -.35, mouth: happy ? .9 : .5, sway: .1 + .12 * k, brow: .3, len: 330, side: 300 };
    girlBack(o); fill('M-46 150 V250 H46 V150Z', SK.shade); fill('M-70 226 C-170 246 -216 300 -236 700 H236 C216 300 170 246 70 226 C40 262 -40 262 -70 226Z', lin(0, 226, 0, 700, [0, '#ffe08a'], [1, '#eeb35e'])); for (const d of [-1, 1]) { ink([[d * 72, 226], [d * 170, 246], [d * 216, 300], [d * 236, 700]], 5.5, INK, .4, 1); fill(`M0 262 C${d * 30} 260 ${d * 60} 246 ${d * 74} 222 C${d * 116} 252 ${d * 90} 306 ${d * 52} 316 C${d * 24} 314 ${d * 6} 290 0 262Z`, '#fffaf0'); ink([[d * 74, 222], [d * 122, 256], [d * 92, 312], [d * 50, 316]], 4, INK, .6, .6); } el(0, 276, 13, 13, '#e58a94');
    head(o); girlFront(o); fill('M118 -196 C88 -236 62 -214 78 -186 C62 -160 96 -146 118 -176 C142 -146 174 -162 158 -188 C172 -218 146 -236 118 -196Z', '#ee8f9c'); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(P('M118 -196 C88 -236 62 -214 78 -186 C62 -160 96 -146 118 -176 C142 -146 174 -162 158 -188 C172 -218 146 -236 118 -196Z')); el(118, -186, 11, 12, '#c9606f'); });
  const hx = mix(806, 800, k) + 34 * up * Math.sin(Math.PI * up), hy = mix(1230, 1560, k);
  sleeve([[850, 1262], [1030, mix(1330, 1420, k)], [1060, hy + 40], [hx + 130, hy + 6]], 124, '#a883b0'); el(832, 1266, 76, 74, '#a883b0'); sleeve([[hx + 122, hy + 4], [hx + 124, hy + 5], [hx + 128, hy + 6], [hx + 132, hy + 7]], 104, '#f6e7ea'); combHand(hx, hy, .12 - .1 * k); }
function granny() { fill('M-60 160 C-56 260 -80 300 -130 326 L0 420 L130 326 C80 300 56 260 60 160Z', SK.shade); fill('M-110 306 C-270 346 -370 430 -390 1500 H390 C370 430 270 346 110 306 L0 470Z', lin(0, 300, 0, 900, [0, '#b98fb4'], [1, '#7f6594'])); fill('M-112 300 L-150 356 L-10 520 L0 470Z M112 300 L150 356 L10 520 L0 470Z', '#f6e7ea'); for (const d of [-1, 1]) { ink([[d * 112, 304], [d * 260, 340], [d * 370, 430], [d * 390, 1500]], 6, INK, .4, 1); ink([[d * 150, 356], [d * 110, 420], [d * 50, 480], [d * 8, 520]], 4); } ink([[0, 520], [4, 640], [-2, 900], [0, 1500]], 4, INK, 1, 1); }
function memoryShot(t) { const close = t >= B, u = t - B, k = sm((u - .2) / 1.7);
  const [x, y, z] = close ? [mix(590, 500, k), mix(850, 1340, k), 1.62] : [540, mix(985, 960, t / B), mix(1.0, 1.05, t / B)];
  cam(x, y, z, () => { room(t, SKY.gold); memoryArt(t); });
  petals(t); beams(.2); motes(t + 5); finish('rgba(255,205,130,.32)', .3, .3); g.save(); g.fillStyle = rad(540, 960, 620, 1150, [0, 'rgba(255,246,224,0)'], [1, 'rgba(255,246,224,.75)']); g.fillRect(0, 0, W, H); g.restore(); }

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

// ---------- she wears it ----------
function wearShot(t) { const wide = t >= B, u = t - B;
  if (!wide) { const k = io((t - .55) / 1.7); cam(540, mix(1690, 960, k), mix(1.55, 1.12, k), () => { room(t, SKY.morn, 1.5); at(530, 900, .02, 1.6, () => girlBust({ t, gem: 1, open: 0, happy: 0, mouth: .45, sway: .8, brow: .6, tilt: -.03 })); }); petals(t, 16, 1.4); }
  else { const o = sm((u - .35) / .4), gh = sm((u - .5) / 1.1); cam(540, 960, mix(1.1, 1.0, sm(u / B)), () => { room(t, SKY.morn, 2);
      g.save(); g.globalAlpha = .72 * gh; at(800, 780, .1, 1.0, () => { const q = { t, open: 0, happy: 1, old: 1, mouth: .6, hair: SILVER, brow: .3 }; bun(); granny(); head(q); grandHair(q); }); g.restore();
      g.save(); g.globalCompositeOperation = 'screen'; el(800, 840, 620, 720, rad(800, 840, 60, 620, [0, `rgba(255,240,200,${.5 * gh})`], [1, 'rgba(255,240,200,0)'])); g.restore();
      at(420, 1010, -.03, 1.42, () => girlBust({ t, gem: 1, open: o * blink(u, 1.75), lx: .15, ly: -.15, mouth: u > 1.2 ? .62 : .5, wet: 1, tear: (u - .75) / 1.35, sway: 1.15, brow: .7, tilt: .05 })); }); petals(t, 34, 1.8); }
  beams(.16); motes(t); finish('rgba(255,235,200,.14)', .22, .28); wash('#fff', 1 - sm(t / .5)); }

function endShot(t) { nightSky(t + 11); for (const [x, y, s, n] of [[150, 1800, 1.5, 7], [900, 1840, 1.7, 21], [520, 1930, 1.6, 33]]) cloud(x + t * 8, y, s, n, '#c9a6d8', '#5a4590', '#8d6db5'); petals(t + 3, 14, .8); motes(t, 40); finish('rgba(160,140,255,.1)', .3, .4); const k = (t - 1.5) / .8; if (k > 0 && k < 1) star(742, 420, 170, Math.sin(Math.PI * k)); wash('#fff', .9 * (1 - sm(t / .5))); }

const SHOTS = [[0, boxShot], [B, faceShot], [2 * B, memoryShot], [4 * B, weaveShot], [6 * B, gemShot], [7 * B, wearShot], [9 * B, endShot]];
const E = 9 * B, LINES = [['阿嬤留下的一縷髮絲', 290, '', .7, B - .1], ['可以留住多久？', 290, '', B + .5, 2 * B - .1], ['那些她替妳梳頭的早晨', 290, '', 2 * B + .3, 3 * B - .1], ['髮絲裡的元素，在台灣', 290, '', 4 * B + .9, 6 * B - .7], ['慢慢長成晶體', 410, '', 4 * B + 1.5, 6 * B - .7], ['成為一顆真鑽石', 290, '', 6 * B + .35, 7 * B - .1], ['想念的人，', 290, '', 7 * B + 1.6, 9 * B - .15], ['一直在身邊', 410, '', 8 * B + .3, 9 * B - .15],
  ['銘印鑽石', 740, 'name', E + .7, 99], ['把最深的情感，銘印成永恆', 925, 'tag', E + 1.05, 99], ['NT$24,000 起', 1085, 'price', E + 1.45, 99], ['生命鑽石 0.10 克拉白鑽，金工另計', 1220, 'sub', E + 1.6, 99],
].map(([s, y, k, a, b]) => { const e = document.createElement('div'); e.className = 'l ' + k; e.style.top = y + 'px'; e.textContent = s; document.getElementById('txt').append(e); return { e, a, b }; });
window.seek = t => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; const [t0, f] = SHOTS.filter(s => t >= s[0] - 1e-6).pop(); f(Math.max(0, t - t0));
  wash('#1c1022', 1 - sm(t / .4)); wash('#fff6dc', Math.max(0, 1 - Math.abs(t - 2 * B) / .28)); wash('#fff6dc', Math.max(0, 1 - Math.abs(t - 4 * B) / .28));
  for (const l of LINES) { const a = out((t - l.a) / .6) * (1 - sm((t - l.b) / .1)); l.e.style.opacity = a; l.e.style.transform = `translateY(${(1 - out((t - l.a) / .6)) * 30}px)`; }
  document.getElementById('mark').style.display = t > E ? '' : 'none'; document.getElementById('mp').setAttribute('stroke-dashoffset', 1 - io((t - E - .1) / 1.2));
  const b = out((t - E - 1.9) / .6), q = document.getElementById('cta'); q.style.opacity = b; q.style.transform = `translateY(${(1 - b) * 40}px)`;
};
window.ready = Promise.all(['700 84px Serif', '500 42px Sans', '600 44px Sans'].map(f => document.fonts.load(f, '銘印'))).then(() => document.fonts.ready);
if (!navigator.webdriver) ready.then(() => { const s = performance.now(); (function f() { seek(((performance.now() - s) / 1000) % DUR); requestAnimationFrame(f); })(); });
