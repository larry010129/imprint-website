// Drawing kit: tapered ink lines, cel-shaded hair locks, painted light. All shapes are functions of time.
const c = document.getElementById('c'); let g = c.getContext('2d');
const W = 1080, H = 1920, TAU = Math.PI * 2, INK = '#3b2230';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const sm = x => (x = cl(x), x * x * (3 - 2 * x));
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const at = (x, y, r, s, fn) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, Math.abs(s)); fn(); g.restore(); };
const P = d => new Path2D(d), fill = (d, col) => { g.fillStyle = col; g.fill(typeof d === 'string' ? P(d) : d); };
const el = (x, y, rx, ry, col, r = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, TAU); g.fill(); };
const lin = (x0, y0, x1, y1, ...st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, k]) => q.addColorStop(o, k)); return q; };
const rad = (x, y, r0, r1, ...st) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([o, k]) => q.addColorStop(o, k)); return q; };
const clip = (d, fn) => { g.save(); g.clip(typeof d === 'string' ? P(d) : d); fn(); g.restore(); };
const cub = (p, q) => { const m = 1 - q; return [0, 1].map(d => m ** 3 * p[0][d] + 3 * m * m * q * p[1][d] + 3 * m * q * q * p[2][d] + q ** 3 * p[3][d]); };
function spine(p, n = 26) { const o = []; for (let i = 0; i <= n; i++) { const q = i / n, a = cub(p, q), b = cub(p, Math.min(1, q + .01)), z = cub(p, Math.max(0, q - .01)), dx = b[0] - z[0], dy = b[1] - z[1], m = Math.hypot(dx, dy) || 1; o.push([a[0], a[1], -dy / m, dx / m, q]); } return o; }
const poly = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
// pen stroke, thick in the middle and thin at both ends
function ink(p, w = 4, col = INK, a = .15, b = 0) {
  const s = spine(p), wd = q => w / 2 * (q < .5 ? mix(a, 1, Math.sin(q * Math.PI)) : mix(b, 1, Math.sin(q * Math.PI)));
  poly([...s.map(k => [k[0] + k[2] * wd(k[4]), k[1] + k[3] * wd(k[4])]), ...s.slice().reverse().map(k => [k[0] - k[2] * wd(k[4]), k[1] - k[3] * wd(k[4])])]); g.fillStyle = col; g.fill();
}
// one lock of hair: base, shadow side, highlight band, strand lines, outline
function lock(p, w, h, o = {}) {
  const s = spine(p), f = o.f || (q => Math.min(1, .12 + q * 7) * Math.pow(1 - q, .55) * (.62 + .62 * Math.sin(Math.PI * Math.min(1, q * .9 + .08)))), side = o.side || 1;
  const off = (k, u) => [k[0] + k[2] * w * f(k[4]) * u, k[1] + k[3] * w * f(k[4]) * u];
  const band = (u0, u1, a = 0, b = 1) => { const t = s.filter(k => k[4] >= a && k[4] <= b); poly([...t.map(k => off(k, u0)), ...t.reverse().map(k => off(k, u1))]); };
  band(-1, 1); g.fillStyle = lin(p[0][0], p[0][1], p[3][0], p[3][1], [0, h.dark], [.35, h.base], [1, h.tip]); g.fill();
  band(side * .25, side); g.fillStyle = h.shade; g.fill();
  if (o.hi) { const [a, b] = o.hi, n = 5; g.fillStyle = h.hi; for (let i = 0; i < n; i++) { const u = mix(-.8, .55, (i + .5) / n) , j = .03 * Math.sin(i * 5 + w), t = spine(p, 60).filter(k => k[4] >= a + j && k[4] <= b + j * 2); if (t.length < 3) continue;
    const m = t.length - 1; poly([...t.map((k, q) => off(k, u - .12 * Math.sin(Math.PI * q / m))), ...t.map((k, q) => off(k, u + .12 * Math.sin(Math.PI * q / m))).reverse()]); g.fill(); } }
  g.strokeStyle = h.line; g.lineJoin = 'round'; const run = (u, lw, a, b) => { const t = s.filter(k => k[4] >= a && k[4] <= b).map(k => off(k, u)); g.lineWidth = lw; g.beginPath(); t.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); };
  g.globalAlpha *= .45; run(-.35, 1.6, .25, .95); run(.3, 1.6, .15, .9); g.globalAlpha /= .45;
  run(-1, 3, .04, 1); run(1, 3, .04, 1);
}
// screen-space finish: bloom, warm grade, vignette
const buf = document.createElement('canvas'); buf.width = 270; buf.height = 480;
function finish(tint = 'rgba(255,170,110,.10)', bloom = .38, vig = .4) {
  const b = buf.getContext('2d'); b.filter = 'brightness(.8) contrast(1.8) blur(7px)'; b.drawImage(c, 0, 0, 270, 480); b.filter = 'none';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'screen'; g.globalAlpha = bloom; g.imageSmoothingQuality = 'high'; g.drawImage(buf, 0, 0, W, H);
  g.globalAlpha = 1; g.globalCompositeOperation = 'soft-light'; g.fillStyle = tint; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = rad(540, 860, 620, 1320, [0, '#fff'], [1, `rgba(120,80,110,${vig})`]); g.fillRect(0, 0, W, H); g.restore();
}
