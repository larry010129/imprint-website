// Deterministic timeline: window.seek(t) paints any moment. 90 BPM, one bar = B seconds.
const B = 8 / 3, DUR = 8.5 * B, W = 1080, H = 1920, CX = 540, CY = 760;
const PAPER = '#FBFAF8', INK = '#2b2320', DARK = '#211a17', MINT = '#8eedf0';
const S4 = 3 * B, S5 = 4 * B, S6 = 6 * B, S7 = 7 * B, BEAT = B / 4;
const c = document.getElementById('c'), g = c.getContext('2d');
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const sm = x => (x = cl(x), x * x * (3 - 2 * x)), out = x => 1 - Math.pow(1 - cl(x), 4), io = x => (x = cl(x), x < .5 ? 8 * x ** 4 : 1 - 8 * (1 - x) ** 4);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd());

// ---------- text ----------
const LINES = [
  // text, y, class, in, out
  ['一縷髮絲，', 1290, 'big', -.6, 2.5], ['可以留住多久？', 1425, 'big', .35, 2.5],
  ['萃取髮絲裡的元素', 1330, 'big', 2.85, 5.05],
  ['在台灣，', 1290, 'big lt', 5.5, 7.75], ['慢慢長成晶體', 1425, 'big lt', 5.8, 7.75],
  ['成為一顆真鑽石', 1330, 'big lt', S4 + .1, 10.2],
  ['滿月鑽石', 1300, 'name', S5 + .12, S5 + 2 * BEAT - .22], ['寶寶的第一束胎髮', 1480, 'sub', S5 + .22, S5 + 2 * BEAT - .22],
  ['寵物鑽石', 1300, 'name', S5 + 2 * BEAT + .12, S5 + 4 * BEAT - .22], ['毛孩陪你的每一天', 1480, 'sub', S5 + 2 * BEAT + .22, S5 + 4 * BEAT - .22],
  ['結髮鑽石', 1300, 'name', S5 + 4 * BEAT + .12, S5 + 6 * BEAT - .22], ['兩個人的髮絲，結成一顆', 1480, 'sub', S5 + 4 * BEAT + .22, S5 + 6 * BEAT - .22],
  ['生命鑽石', 1300, 'name lt', S5 + 6 * BEAT + .12, S6 - .22], ['想念的人，一直在身邊', 1480, 'sub lt', S5 + 6 * BEAT + .22, S6 - .22],
  ['NT$24,000 起', 1130, 'name price', S6 + .15, S7 - .08],
  ['0.10 克拉白鑽，金工另計', 1310, 'sub', S6 + .4, S7 - .08], ['選款式、配規格，線上即時試算', 1390, 'sub', S6 + .7, S7 - .08],
  ['銘印鑽石', 850, 'name lt', S7 + .95, 99],
  ['把最深的情感，銘印成永恆', 1110, 'sub lt end', S7 + 1.35, 99],
].map(([s, y, k, a, b]) => {
  const el = document.createElement('div'); el.className = 'l ' + k; el.style.top = y + 'px';
  if (k.includes('end')) el.style.cssText += 'font-family:Serif;font-size:66px;font-weight:500;letter-spacing:.03em';
  const sp = [...s].map(ch => { const e = document.createElement('span'); e.textContent = ch === ' ' ? '\u00a0' : ch; el.append(e); return e; });
  document.getElementById('txt').append(el); return { el, sp, a, b, step: k.includes('sub') ? .022 : .045 };
});
function text(t) {
  for (const l of LINES) {
    const on = t >= l.a && t < l.b + .3; l.el.style.display = on ? '' : 'none'; if (!on) continue;
    const q = sm((t - l.b) / .28);
    l.sp.forEach((e, i) => {
      const p = out((t - l.a - i * l.step) / .7);
      e.style.opacity = p * (1 - q); e.style.transform = `translateY(${(1 - p) * 46 - q * 26}px)`;
    });
  }
}

// ---------- lock of hair ----------
const PTS = [[-160, 330], [250, 250], [900, 420], [830, 760], [560, 900], [230, 790], [300, 560], [620, 560], [880, 800], [1000, 1080], [1260, 1120]];
function spine(u) {  // Catmull-Rom through PTS
  const x = cl(u, 0, .99999) * (PTS.length - 1), i = Math.floor(x), f = x - i, P = k => PTS[cl(k, 0, PTS.length - 1)];
  return [0, 1].map(d => { const [a, b, e, h] = [P(i - 1)[d], P(i)[d], P(i + 1)[d], P(i + 2)[d]];
    return .5 * (2 * b + (e - a) * f + (2 * a - 5 * b + 4 * e - h) * f * f + (3 * b - a - 3 * e + h) * f ** 3); });
}
const HAIRS = Array.from({ length: 58 }, () => ({ o: cl(gauss(), -1.9, 1.9), p: rnd() * 6.28, w: 1.3 + rnd() * 1.7, e: rnd(), tone: rnd() }));
const NU = 130, SP = [], NR = [];
for (let i = 0; i <= NU; i++) { const u = i / NU, a = spine(u), b = spine(Math.min(1, u + .002)), z = spine(Math.max(0, u - .002));
  const dx = b[0] - z[0], dy = b[1] - z[1], m = Math.hypot(dx, dy) || 1; SP.push(a); NR.push([-dy / m, dx / m]); }
function hair(h, u, t) {
  const x = cl(u) * NU, i = Math.min(NU - 1, Math.floor(x)), f = x - i, spread = 11 + 20 * Math.pow(Math.abs(u - .5) * 2, 1.6);
  const o = h.o * spread + Math.sin(u * 9 + h.p + t * .9) * 6 + Math.sin(u * 4 - t * 1.1) * 9;
  return [mix(SP[i][0], SP[i + 1][0], f) + mix(NR[i][0], NR[i + 1][0], f) * o, mix(SP[i][1], SP[i + 1][1], f) + mix(NR[i][1], NR[i + 1][1], f) * o];
}
const gone = u => 2.75 + u * 1.25;             // when position u on the lock breaks into particles
function drawHair(t) {
  const head = mix(.42, 1.12, io((t + .35) / 2.1)), tail = cl((t - 2.75) / 1.25);
  if (tail >= 1) return;
  g.lineCap = 'round';
  for (const h of HAIRS) {
    const u1 = Math.min(1, head - h.e * .07); if (u1 <= tail) continue;
    g.strokeStyle = h.tone > .8 ? 'rgba(122,92,70,.75)' : `rgba(43,35,32,${.55 + .4 * h.tone})`; g.lineWidth = h.w; g.beginPath();
    for (let i = 0; i <= 110; i++) { const p = hair(h, mix(tail, u1, i / 110), t); i ? g.lineTo(...p) : g.moveTo(...p); }
    g.stroke();
  }
}

// ---------- diamond-cubic lattice, clipped to the brilliant's silhouette ----------
const yaw = t => .42 * (t - 8) - 2.6 * Math.exp(-(t - 5) / .9), EL = .40, R = 1.12, SZ = 900;  // = diamond.cpp
const rad = d => d * Math.PI / 180;
function inside(x, y, z) {
  const r = Math.hypot(x, y), zt = .31;
  return z <= zt && r <= 1 && z <= .02 + (1 - r) * Math.tan(rad(34.5)) && -z <= .02 + (1 - r) * Math.tan(rad(41));
}
const ATOMS = [], BONDS = [];
{ const a = .235, base = [[0, 0, 0], [0, .5, .5], [.5, 0, .5], [.5, .5, 0]], key = new Map(), A = [];
  for (let i = -6; i < 6; i++) for (let j = -6; j < 6; j++) for (let k = -6; k < 4; k++) for (const b of base) for (const s of [0, .25]) {
    const p = [(i + b[0] + s) * a, (j + b[1] + s) * a, (k + b[2] + s) * a]; if (inside(...p)) A.push([p, s]); }
  A.forEach(([p, s], i) => { ATOMS.push(p); if (!s) key.set(p.map(v => Math.round(v / a * 4)).join(), i); });
  A.forEach(([p, s], i) => { if (!s) return; for (const d of [[-1, -1, -1], [-1, 1, 1], [1, -1, 1], [1, 1, -1]]) {
    const j = key.get(p.map((v, q) => Math.round(v / a * 4) + d[q]).join()); if (j !== undefined) BONDS.push([i, j]); } });
}
function proj(p, t, s = 1) {
  const y = yaw(t), X = Math.cos(y) * p[0] - Math.sin(y) * p[1], Y = Math.sin(y) * p[0] + Math.cos(y) * p[1], z = p[2] + .24;
  const k = SZ / 2 / R * s; return [CX + X * k, CY - (Y * Math.sin(EL) + z * Math.cos(EL)) * k, -Y * Math.cos(EL) + z * Math.sin(EL)];
}
const DUST = Array.from({ length: 3400 }, (_, i) => ({ h: HAIRS[i % HAIRS.length], u: rnd(), a: i % ATOMS.length, r: 1 + rnd() * 1.6, d: rnd(), s: gauss(), v: gauss() }));
const darkR = t => 1500 * io((t - 4.75) / 1.25);
function drawDust(t) {
  if (t < 2.7 || t > S4 + .35) return;
  const fade = 1 - sm((t - 7.55) / .7), Rk = darkR(t), P = ATOMS.map(p => proj(p, t));
  const grow = i => sm((t - 5.7 - 1.3 * (Math.hypot(...ATOMS[i]) / 1.05)) / .35);
  g.globalAlpha = fade; g.lineWidth = 1.6;
  if (t > 5.6) for (const [i, j] of BONDS) { const k = Math.min(grow(i), grow(j)); if (k <= 0) continue;
    const dep = cl((P[i][2] + 1.1) / 2.2); g.strokeStyle = `rgba(142,237,240,${k * (.16 + .7 * dep)})`; g.beginPath(); g.moveTo(P[i][0], P[i][1]);
    g.lineTo(mix(P[i][0], P[j][0], k), mix(P[i][1], P[j][1], k)); g.stroke(); }
  for (const q of DUST) {
    const t0 = gone(q.u); if (t < t0) continue;
    const k = io((t - t0 - .15) / (2.0 + q.d * .8)), [hx, hy] = hair(q.h, q.u, t0), e = P[q.a], drift = t - t0;
    const sw = Math.sin(Math.PI * k), ang = sw * 1.5 + q.d, bx = hx + q.s * 34 * drift + Math.sin(drift * 2 + q.d * 9) * 14, by = hy + q.v * 34 * drift - drift * 26;
    const x = mix(bx, e[0], k) + Math.cos(ang * 2.2) * sw * 150 * (q.d - .3), y = mix(by, e[1], k) + Math.sin(ang * 2.2) * sw * 150 * (q.d - .3);
    const dep = k > .98 ? cl((e[2] + 1.1) / 2.2) : .7, lit = Math.hypot(x - CX, y - CY) < Rk, r = q.r * mix(1.15, 1 + dep * 1.1, k);
    g.fillStyle = lit ? (q.d > .6 ? `rgba(142,237,240,${.35 + .6 * dep})` : `rgba(251,240,222,${.35 + .6 * dep})`) : 'rgba(43,35,32,.85)';
    g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
  }
  g.globalAlpha = 1;
}

// ---------- ray-traced diamond frames ----------
const IM = {}, frame = (k, t, t0, n) => IM[k + String(cl(Math.round((t - t0) * 30), 0, n - 1) + 1).padStart(3, '0')];
function gem(im, x, y, s, al = 1, glow = .5) {
  if (!im) return; g.save(); g.globalAlpha = al; g.drawImage(im, x - s / 2, y - s / 2, s, s);
  if (glow) { g.globalCompositeOperation = 'lighter'; g.filter = `brightness(.55) contrast(2.6) blur(${s * .02}px)`; g.globalAlpha = al * glow; g.drawImage(im, x - s / 2, y - s / 2, s, s); }
  g.restore();
}
function glint(x, y, r, a) {
  if (a <= 0) return; g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter';
  const f = g.createRadialGradient(0, 0, 0, 0, 0, r * .5); f.addColorStop(0, `rgba(255,250,240,${a * .8})`); f.addColorStop(1, 'rgba(255,250,240,0)'); g.fillStyle = f; g.fillRect(-r, -r, 2 * r, 2 * r);
  g.fillStyle = `rgba(255,252,245,${a})`;
  for (const [L, w] of [[r, r * .016], [r * .016, r * .75]]) { g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, 0, 0, -w); g.quadraticCurveTo(0, 0, L, 0); g.quadraticCurveTo(0, 0, 0, w); g.quadraticCurveTo(0, 0, -L, 0); g.fill(); }
  g.restore();
}
const GL = [[8.02, 372, 690, 230], [8.75, 742, 640, 170], [9.4, 470, 850, 150], [S6 + .62, 640, 560, 150], [S6 + 1.5, 420, 690, 130]];
const glints = t => GL.forEach(([a, x, y, r]) => { const p = (t - a) / .6; if (p > 0 && p < 1) glint(x, y, r * (.6 + .4 * p), Math.sin(Math.PI * Math.sqrt(p))); });

// ---------- facet-burst transition: the brilliant's crown seen from above ----------
const FAC = []; { const at = (r, d) => [r * Math.sin(rad(d)), -r * Math.cos(rad(d))], T = .5, St = .74, G = 1.35;
  FAC.push([...Array(8)].map((_, i) => at(T, i * 45)));
  for (let i = 0; i < 8; i++) { const a = i * 45;
    FAC.push([at(T, a), at(T, a + 45), at(St, a + 22.5)], [at(T, a), at(St, a + 22.5), at(G, a), at(St, a - 22.5)],
      [at(St, a + 22.5), at(G, a), at(G, a + 22.5)], [at(St, a + 22.5), at(G, a + 22.5), at(G, a + 45)]); } }
function burst(t, t0, paint, cx = CX, cy = CY) {
  const p = (t - t0) / .62; if (p <= 0) return; if (p >= 1) return paint();
  const M = 1250, all = [];
  for (const f of FAC) { const mx = f.reduce((s, q) => s + q[0], 0) / f.length, my = f.reduce((s, q) => s + q[1], 0) / f.length;
    const k = out((p - Math.hypot(mx, my) * .42) / .5); if (k <= 0) continue;
    all.push(f.map(q => [cx + mix(mx, q[0] * 1.004, k) * M, cy + mix(my, q[1] * 1.004, k) * M])); }
  const trace = f => { f.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); };
  g.save(); g.beginPath(); all.forEach(trace); g.clip(); paint(); g.restore();
  g.save(); g.strokeStyle = `rgba(255,255,255,${.95 * (1 - p)})`; g.lineWidth = 3; all.forEach(f => { g.beginPath(); trace(f); g.stroke(); }); g.restore();
}

// ---------- four occasions ----------
const PH = 1235, SL = [
  ['baby', '../../public/images/hero/imprint-diamond-newborn-baby-necklace.jpg', .755, PAPER],
  ['pet', '../../public/images/hero/imprint-diamond-pet-memorial-cat.jpg', .655, PAPER],
  ['wed', '../../public/images/hero/imprint-diamond-wedding-couple-ring.jpg', .285, PAPER],
  ['life', '../../public/images/learn-cards/stories.jpg', .5, '#22150c']];
function slide(i, t) {
  const [k, , fx, bg] = SL[i], im = IM[k], t0 = S5 + i * 2 * BEAT, z = mix(1.10, 1.02, out((t - t0) / 2)), s = PH / im.height * z;
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const w = im.width * s, x = cl(CX - fx * w, W - w, 0); g.drawImage(im, x, (PH - im.height * s) / 2, w, im.height * s);
  g.fillStyle = bg; g.fillRect(0, PH, W, H - PH);
  const gr = g.createLinearGradient(0, PH - 150, 0, PH + 1); gr.addColorStop(0, bg + '00'); gr.addColorStop(1, bg); g.fillStyle = gr; g.fillRect(0, PH - 150, W, 152);
}

function paper() { g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  const r = g.createRadialGradient(CX, CY, 100, CX, CY, 1200); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(233,221,205,.75)'); g.fillStyle = r; g.fillRect(0, 0, W, H); }
function dark(R0) { g.save(); g.beginPath(); g.arc(CX, CY, R0, 0, 6.2832); g.clip(); g.fillStyle = DARK; g.fillRect(0, 0, W, H);
  const r = g.createRadialGradient(CX, CY, 60, CX, CY, 900); r.addColorStop(0, '#4a3a31'); r.addColorStop(1, 'rgba(33,26,23,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); g.restore(); }

window.seek = t => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (t < S5 + .62) {
    paper(); const dr = darkR(t); if (dr > 0) dark(dr);
    if (dr > 0 && dr < 1400) { g.strokeStyle = `rgba(142,237,240,${.8 * (1 - dr / 1400)})`; g.lineWidth = 5; g.beginPath(); g.arc(CX, CY, dr, 0, 6.2832); g.stroke(); }
    drawHair(t); drawDust(t);
    if (t > 7.4) { const push = Math.pow(cl((t - 9.95) / .9), 2.4), pop = 1 + .05 * Math.exp(-Math.max(0, t - S4) * 5) * (t > S4);
      gem(frame('a', t, 7.3, 102), CX, CY, SZ * pop * (1 + push * 2.2), sm((t - 7.45) / .55), .45 * (1 - push)); }
    const fl = t > 7.7 ? Math.exp(-Math.abs(t - S4) * (t < S4 ? 9 : 4)) * .55 : 0;
    if (fl > .01) { const r = g.createRadialGradient(CX, CY, 0, CX, CY, 900); r.addColorStop(0, `rgba(255,248,236,${fl})`); r.addColorStop(1, 'rgba(255,248,236,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); }
    glints(t);
  }
  if (t >= S5 && t < S6 + .62) for (let i = 0; i < 4; i++) { const t0 = S5 + i * 2 * BEAT; if (t >= t0 && t < t0 + 2 * BEAT + .62) burst(t, t0, () => slide(i, t)); }
  if (t >= S6 && t < S7 + 1) {
    const go = io((t - S7 + .1) / .75), x = mix(CX, 772, go), y = mix(690, 632, go), s = mix(760, 60, go) * mix(.8, 1, out((t - S6) / .9));
    const sc = () => { paper(); g.save(); g.translate(CX, 940); g.scale(1, .13); const r = g.createRadialGradient(0, 0, 0, 0, 0, 300); r.addColorStop(0, `rgba(90,66,48,${.3 * (1 - go)})`); r.addColorStop(1, 'rgba(90,66,48,0)'); g.fillStyle = r; g.fillRect(-300, -300, 600, 600); g.restore(); };
    burst(t, S6, sc);
    const r = 1700 * io((t - S7 + .05) / .8); if (r > 0) { g.save(); g.beginPath(); g.arc(772, 632, r, 0, 6.2832); g.clip(); g.fillStyle = DARK; g.fillRect(0, 0, W, H); g.restore(); }
    gem(frame('b', t, 15.9, 96), x, y, s, sm((t - S6 - .1) / .3) * (1 - sm((t - S7 - .5) / .2)), .12); glints(t);
  }
  if (t >= S7 + 1) { g.fillStyle = DARK; g.fillRect(0, 0, W, H); }
  if (t >= S7 + .4) { const k = sm((t - S7 - .4) / 1.2), r = g.createRadialGradient(CX, 640, 40, CX, 640, 760); r.addColorStop(0, `rgba(96,74,60,${.6 * k})`); r.addColorStop(1, 'rgba(33,26,23,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H);
    const p = (t - S7 - .4) / .5; if (p > 0 && p < 1) glint(772, 632, 260, Math.sin(Math.PI * p));
    const q = (t - S7 - 2.35) / .8; if (q > 0 && q < 1) glint(784, 520, 170, Math.sin(Math.PI * q)); }
  document.getElementById('mark').style.display = t > S7 ? '' : 'none';
  document.getElementById('mp').setAttribute('stroke-dashoffset', 1 - io((t - S7 - .3) / 1.25));
  const b = out((t - S7 - 1.9) / .6), el = document.getElementById('cta');
  el.style.opacity = b; el.style.transform = `translateY(${(1 - b) * 40}px) scale(${1 + .025 * Math.sin(Math.max(0, t - S7 - 2.6) * 4.2) * (t > S7 + 2.6)})`;
  text(t);
};
const load = (k, src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IM[k] = i; ok(); }; i.onerror = () => no(new Error(src)); i.src = src; });
window.ready = (async () => {
  const seq = [['a', 102], ['b', 96]].flatMap(([k, n]) => [...Array(n)].map((_, i) => k + String(i + 1).padStart(3, '0')));
  await Promise.all([...SL.map(s => load(s[0], s[1])), ...seq.map(k => load(k, `assets/diamond/${k}.webp`).catch(e => { if (!window.PREVIEW) throw e; }))]);
  await Promise.all(['600 100px Serif', '400 50px Sans'].map(f => document.fonts.load(f, '銘印'))); await document.fonts.ready; seek(0);
})();
// Open index.html through a local server to watch it loop.
if (!navigator.webdriver) ready.then(() => { const s = performance.now(); (function f() { seek(((performance.now() - s) / 1000) % DUR); requestAnimationFrame(f); })(); });
