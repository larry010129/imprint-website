// Shared shots and effects: camera, petals, the box, strands into diamond, sky.
// The ad, shot by shot. 90 BPM, bar = B seconds; window.seek(t) paints any moment.
const B = 8 / 3, out = x => 1 - Math.pow(1 - cl(x), 4), io = x => (x = cl(x), x < .5 ? 8 * x ** 4 : 1 - 8 * (1 - x) ** 4);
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

