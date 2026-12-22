function cloud(x, y, s, seed, top = '#fff3e2', low = '#e9a3a0', mid = '#ffcfb4') { const r = rng(seed), B = Array.from({ length: 16 }, (_, i) => { const q = i / 15; return [(q - .5) * 520, -Math.sin(Math.PI * q) * 190 * (.6 + .5 * r()), 62 + 70 * Math.sin(Math.PI * q) * (.6 + .6 * r())]; });
  at(x, y, 0, s, () => { for (const [dx, dy, k, col] of [[0, 16, 1, low], [-8, -4, .95, mid], [-18, -26, .78, top]]) { g.fillStyle = col; g.beginPath(); for (const [a, b, R] of B) { g.moveTo(a + dx + R * k, b + dy); g.arc(a + dx, b + dy, R * k, 0, TAU); } g.fill(); } g.fillStyle = low; g.fillRect(-300, 30, 0, 0); }); }
const SKY = {
  dusk: { sky: [[0, '#5d6fb0'], [.3, '#b78ab6'], [.55, '#f7a78e'], [.8, '#ffd08f']], sun: '255,232,160', c: [['#fff3e2', '#e9a3a0', '#ffcfb4'], ['#ffe6d8', '#b27fae', '#eba5a8']], hill: ['#8c6a93', '#5f4c78'], cur: [255, 238, 222] },
  gold: { sky: [[0, '#f3c98f'], [.4, '#ffe0a8'], [.8, '#fff3cf']], sun: '255,250,215', c: [['#fffaf0', '#f0c795', '#ffe6c0'], ['#fff3dc', '#e8b98a', '#fbd9ac']], hill: ['#d8b27a', '#b98f5e'], cur: [255, 247, 226] },
  morn: { sky: [[0, '#3f8fdc'], [.45, '#8fcbf2'], [.8, '#dff4fb']], sun: '255,255,240', c: [['#ffffff', '#a9c6e6', '#dcebf8'], ['#ffffff', '#9dbfe4', '#d3e6f6']], hill: ['#79b58c', '#4f8f77'], cur: [255, 255, 255] },
};
function sky(t, P) {
  g.fillStyle = lin(0, 0, 0, 1500, ...P.sky); g.fillRect(-300, -300, W + 600, H + 600);
  g.fillStyle = rad(800, 1000, 0, 700, [0, `rgba(${P.sun},1)`], [.12, `rgba(${P.sun},.85)`], [1, `rgba(${P.sun},0)`]); g.fillRect(0, 0, W, H);
  const [a, b] = P.c; cloud(250 + t * 9, 560, 1.25, 7, ...a); cloud(860 + t * 6, 390, .85, 21, ...b); cloud(960 + t * 11, 1010, 1.0, 33, ...a); cloud(60 + t * 12, 1080, .9, 13, ...a);
  fill('M-300 1300 C200 1160 330 1230 520 1190 C760 1130 900 1210 1380 1150 V2220 H-300Z', P.hill[0]); fill('M-300 1400 C260 1290 520 1370 760 1300 C900 1270 1000 1290 1380 1270 V2220 H-300Z', P.hill[1]);
}
function room(t, P, wind = 1) {
  sky(t, P); const wd = lin(0, 0, 60, 0, [0, '#4a2c3c'], [1, '#7a4a4c']), [r, gg, b] = P.cur;
  g.fillStyle = wd; g.fillRect(-300, -300, 346, H + 600); g.fillRect(596, -300, 26, H + 600); g.fillRect(-300, 230, W + 600, 24); g.fillStyle = 'rgba(255,224,180,.8)'; g.fillRect(619, -300, 5, H + 600); g.fillRect(-300, 229, W + 600, 4);
  for (let i = 0; i < 7; i++) { const x = 1130 - i * 46, s = 26 * wind * Math.sin(t * (1 + .3 * wind) + i * .6) - (wind - 1) * 60; fill(`M${x} -300 C${x - 30 + s * .3} 500 ${x - 10 + s} 1100 ${x - 40 + s * 2} 2220 H${x + 260} V-300Z`, `rgba(${r},${gg - i * 5},${b - i * 6},.5)`); ink([[x, -300], [x - 30 + s * .3, 500], [x - 10 + s, 1100], [x - 40 + s * 2, 2220]], 5, 'rgba(160,110,130,.35)', 1, 1); }
}
function motes(t, n = 40, seed = 5) { const r = rng(seed); g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const a = r(), b = r(), k = r(), q = r(), x = (a * 1180 + t * 20 * k + 20 * Math.sin(t + q * 9)) % 1120, y = ((b * H - t * 30 * (k + .3)) % H + H) % H, R = 4 + k * k * 26; el(x, y, R, R, `rgba(255,214,150,${(.12 + .3 * q) * (.6 + .4 * Math.sin(t * 2 + q * 20))})`); } g.restore(); }
function beams(a = .3) { g.save(); g.globalCompositeOperation = 'screen'; for (const [x, w] of [[760, 120], [930, 70], [560, 60]]) fill(`M${x} 0 L${x + w} 0 L${x + w - 700} 1920 L${x - 860} 1920Z`, lin(x, 0, x - 600, 1700, [0, `rgba(255,216,160,${a})`], [1, 'rgba(255,190,130,0)'])); g.restore(); }
// cel-shaded brilliant cut: real 3D facets, flat colours that switch as it turns
const GEM = (() => { const p = (r, d, z) => [r * Math.cos(d * Math.PI / 180), r * Math.sin(d * Math.PI / 180), z], F = [[...Array(8)].map((_, i) => p(.56, i * 45, .34))];
  for (let i = 0; i < 8; i++) { const a = i * 45, st = d => p(.78, d, .2); F.push([p(.56, a, .34), st(a + 22.5), p(.56, a + 45, .34)], [p(.56, a, .34), st(a - 22.5), p(1, a, 0), st(a + 22.5)], [st(a + 22.5), p(1, a, 0), p(1, a + 22.5, 0)], [st(a + 22.5), p(1, a + 22.5, 0), p(1, a + 45, 0)], [p(0, 0, -.88), p(1, a + 22.5, 0), p(1, a, 0)], [p(0, 0, -.88), p(1, a + 45, 0), p(1, a + 22.5, 0)]); } return F; })();
function gemFaces(x, y, R, yaw, el = .42) { const c1 = Math.cos(yaw), s1 = Math.sin(yaw), ce = Math.cos(el), se = Math.sin(el);
  return GEM.map((f, id) => { const v = f.map(([a, b, z]) => { const X = c1 * a - s1 * b, Y = s1 * a + c1 * b, Z = z + .22; return [X, Y * se + Z * ce, -Y * ce + Z * se]; });
    const u = v[1].map((q, i) => q - v[0][i]), w = v[2].map((q, i) => q - v[0][i]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const m = Math.hypot(...n), mid = v.reduce((q, k) => q.map((e, i) => e + k[i] / v.length), [0, 0, 0]); n = n.map(q => q / m); if (n[0] * mid[0] + n[1] * (mid[1] + .05) + n[2] * mid[2] < 0) n = n.map(q => -q);
    return { id, n, front: n[2] > 0, q: v.map(k => [x + k[0] * R, y - k[1] * R]) }; }); }
const GC = ['#ffffff', '#e6fbff', '#b9eef6', '#8eddec', '#ffffff', '#a8c8f0', '#d9d2f8', '#ffdfe8', '#6fb3dc'];
function star(x, y, r, a = 1) { if (a <= 0) return; g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; el(x, y, r, r, rad(x, y, 0, r, [0, 'rgba(255,255,255,.7)'], [.3, 'rgba(200,245,255,.25)'], [1, 'rgba(200,245,255,0)'])); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, k = i % 2 ? r * .05 : r * (i % 4 ? 1.1 : .8); g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.fill(); g.restore(); }
function gem(x, y, R, t, o = {}) { const F = gemFaces(x, y, R, t * (o.spin || .5));
  for (const pass of [0, 1]) for (const f of F) { if (f.front != pass) continue; const k = Math.floor((f.n[0] * 2.3 + f.n[1] * 3.1 + f.id * 1.37 + t * .5 + 40) * 1.6) % GC.length; poly(f.q); g.globalAlpha = pass ? .8 : 1; g.fillStyle = GC[k]; g.fill(); g.globalAlpha = 1; g.strokeStyle = pass ? '#4a86ad' : 'rgba(90,150,190,.5)'; g.lineWidth = Math.max(.8, R * .009); g.lineJoin = 'round'; g.stroke(); } }
function girlBust(o) {
  at(0, 170, (o.tilt || 0) * .6, 1, () => { g.translate(0, -170 + 26); girlBack(o); });
  fill('M-62 150 C-58 260 -70 300 -120 326 L0 430 L120 326 C70 300 60 260 62 150Z', SK.base); fill('M-62 170 C-20 236 34 236 62 170 V268 C30 306 -20 286 -60 240Z', SK.shade);
  ink([[-61, 200], [-58, 262], [-76, 304], [-128, 328]], 4.5); ink([[61, 200], [58, 262], [76, 304], [128, 328]], 4.5);
  fill('M-120 322 C-250 356 -330 420 -350 900 H350 C330 420 250 356 120 322 C70 420 -70 420 -120 322Z', lin(0, 320, 0, 900, [0, '#fff4e6'], [1, '#eec9b6'])); // cardigan
  fill('M120 322 C250 356 330 420 350 900 H210 C240 640 230 460 120 322Z', 'rgba(214,132,136,.42)'); fill('M-124 322 C-90 520 -80 700 -84 900 H84 C80 700 92 520 124 322 C70 424 -70 424 -124 322Z', '#a9ded8'); fill('M20 400 C70 392 100 360 124 322 C92 520 80 700 84 900 H20Z', 'rgba(74,130,160,.35)');
  for (const d of [-1, 1]) { fill(`M${d * 122} 322 C${d * 92} 500 ${d * 80} 700 ${d * 86} 900 H${d * 122} C${d * 116} 700 ${d * 126} 500 ${d * 152} 338Z`, d > 0 ? '#e3b3ab' : '#fbe6d6'); for (let y = 350; y < 900; y += 17) ink([[d * mix(120, 90, (y - 330) / 300), y], [d * 118, y + 3], [d * 122, y + 3], [d * mix(148, 122, (y - 330) / 300), y]], 2.2, 'rgba(150,84,96,.4)', 1, 1);
    fill(`M${d * 250} 520 C${d * 214} 620 ${d * 238} 760 ${d * 206} 900 H${d * 262} C${d * 268} 760 ${d * 250} 640 ${d * 250} 520Z`, 'rgba(196,112,124,.32)'); ink([[d * 122, 322], [d * 92, 500], [d * 80, 700], [d * 86, 900]], 5, INK, .5, 1); ink([[d * 126, 322], [d * 250, 356], [d * 330, 440], [d * 350, 900]], 6, INK, .3, 1); ink([[d * 246, 540], [d * 236, 640], [d * 244, 740], [d * 236, 880]], 4); ink([[d * 150, 350], [d * 170, 420], [d * 164, 480], [d * 172, 540]], 3); }
  ink([[-122, 324], [-66, 420], [66, 420], [122, 324]], 5, INK, .6, .6);
  if (o.gem) { ink([[-84, 306], [-60, 400], [-24, 470], [0, 488 - 16 * (o.lift || 0)]], 3.4, '#c79a5a', 1, 1); ink([[84, 306], [60, 400], [24, 470], [0, 488 - 16 * (o.lift || 0)]], 3.4, '#c79a5a', 1, 1); gem(0, 516 - 16 * (o.lift || 0), 40, o.t); star(-10, 505 - 16 * (o.lift || 0), 46 + 40 * Math.abs(Math.sin(o.t * 1.7)), .9); }
  if (o.arm) o.arm();
  at(0, 170, o.tilt || 0, 1, () => { g.translate(0, -170 + 26); head(o); girlFront(o); });
}
