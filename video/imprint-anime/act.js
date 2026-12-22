// Acting kit: keyframes, voices, limbs and hands.
const key = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return mix(k[i - 1][1], k[i][1], sm((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))); return k[k.length - 1][1]; };
const lag = (t, k, d = .24) => key(t, k) - key(t - d, k);           // follow-through for hair
const talk = (who, T) => { const s = MOUTH[who], f = T * 30, i = Math.floor(f), v = n => (s.charCodeAt(cl(n, 0, s.length - 1)) - 48) / 9; return mix(v(i), v(i + 1), f - i); };
function tube(p, w, col, line = INK, lw = 9) { const s = spine(p, 26); g.lineJoin = g.lineCap = 'round'; for (const [k, c] of [[w + lw, line], [w, col]]) { if (!c) continue; g.strokeStyle = c; g.lineWidth = k; g.beginPath(); s.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); } }
const seg = (x0, y0, x1, y1, b = 0) => [[x0, y0], [mix(x0, x1, .35), mix(y0, y1, .35) + b], [mix(x0, x1, .7), mix(y0, y1, .7) + b], [x1, y1]];
// hand: wrist at (x, y), fingers along +x. curl per finger 0 straight .. 1 folded
function hand(x, y, r, s, o = {}) { const cu = o.curl || [.15, .1, .15, .25], th = o.thumb ?? .5, A = '#ffe6d6', D = '#f3bfae'; at(x, y, r, s, () => {
  tube(seg(-6, 0, 46, 0), 74, A); if (o.under) tube(seg(16, -26, 44 + 26 * th, -52 - 14 * th, -6), 25, A);
  for (const i of [3, 2, 1, 0]) { const L = [66, 78, 74, 56][i] * (1 - .62 * cu[i]), y0 = -30 + 20 * i, sp = (i - 1.5) * (o.spread ?? 5); tube(seg(56, y0, 58 + L, y0 + sp + cu[i] * 6, -3), 21, A, INK, 7); if (cu[i] > .6) ink([[58 + L - 8, y0 - 7], [60 + L, y0 - 3], [60 + L, y0 + 4], [58 + L - 8, y0 + 8]], 3, D); }
  tube(seg(-6, 0, 46, 0), 72, A, null); el(18, 20, 44, 14, 'rgba(240,170,155,.4)'); if (!o.under) tube(seg(12, -24, 48 + 26 * th, -46 + 8 * th, -8), 24, A, INK, 7);
}); }
// sleeve from shoulder through elbow to wrist, then cuff
function arm(p, w, col, cuff, shade) { tube(p, w, col); if (shade) { g.save(); g.globalAlpha *= .5; tube(p.map(q => [q[0] + w * .2, q[1] + w * .18]), w * .45, shade, null); g.restore(); } const s = spine(p), a = s[23], b = s[26]; tube(seg(a[0], a[1], b[0], b[1]), w * .9, cuff); }
const CREAM = '#fbe9da', LILAC = '#a883b0';
const layer = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 }), lg = layer.getContext('2d');
function ghost(a, fn) { if (a <= 0) return; const k = g, m = k.getTransform(); lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, W, H); lg.setTransform(m); g = lg; fn(); g = k; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(layer, 0, 0); g.restore(); }
function grandma(o) { const q = { old: 1, happy: 1, open: 0, mouth: .6, hair: SILVER, brow: .3, ...o }; at(0, 170, (o.tilt || 0) * .7, 1, () => { g.translate(0, -170); bun(q); }); granny(); if (o.arm) o.arm(); at(0, 170, o.tilt || 0, 1, () => { g.translate(0, -170); head(q); grandHair(q); }); }
function kid(o) { const q = { child: 1, happy: 1, len: 330, side: 300, brow: .3, ...o }, tl = o.tilt || 0; at(0, 170, tl * .7, 1, () => { g.translate(0, -170); girlBack(q); }); fill('M-46 150 V250 H46 V150Z', SK.shade);
  fill('M-70 226 C-170 246 -216 300 -236 700 H236 C216 300 170 246 70 226 C40 262 -40 262 -70 226Z', lin(0, 226, 0, 700, [0, '#ffe08a'], [1, '#eeb35e'])); fill('M70 226 C170 246 216 300 236 700 H150 C160 460 140 320 70 226Z', 'rgba(214,130,70,.28)');
  for (const d of [-1, 1]) { ink([[d * 72, 226], [d * 170, 246], [d * 216, 300], [d * 236, 700]], 5.5, INK, .4, 1); const f = `M0 262 C${d * 30} 260 ${d * 60} 246 ${d * 74} 222 C${d * 116} 252 ${d * 90} 306 ${d * 52} 316 C${d * 24} 314 ${d * 6} 290 0 262Z`; fill(f, '#fffaf0'); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(P(f)); } el(0, 276, 13, 13, '#e58a94'); if (o.arm) o.arm();
  at(0, 170, tl, 1, () => { g.translate(0, -170); head(q); girlFront(q); g.translate((q.turn || 0) * 18, (q.nod || 0) * 10); const b = 'M118 -196 C88 -236 62 -214 78 -186 C62 -160 96 -146 118 -176 C142 -146 174 -162 158 -188 C172 -218 146 -236 118 -196Z'; fill(b, '#ee8f9c'); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(P(b)); el(118, -186, 11, 12, '#c9606f'); }); }
