// Illustrated, moving characters for the four occasions. cast[i](u): u = seconds since the scene opened.
const SKIN = '#f6d3b8', BLUSH = 'rgba(232,130,110,.38)', LINE = '#4a3026', TAU = Math.PI * 2;
const el = (x, y, rx, ry, col, rot = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
const pa = (d, col) => { g.fillStyle = col; g.fill(new Path2D(d)); };
const li = (d, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)); };
const at = (x, y, rot, fn, s = 1) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); fn(); g.restore(); };
const wv = (u, hz, ph = 0) => Math.sin(u * hz * TAU + ph);
function sky(a, b) { const r = g.createLinearGradient(0, 0, 0, 1300); r.addColorStop(0, a); r.addColorStop(1, b); g.fillStyle = r; g.fillRect(0, 0, W, H); }
function halo(x, y, r, rgb, a) { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${rgb},${a})`); f.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
const hill = (col, y = 1235) => pa(`M0 ${y} Q540 ${y - 90} 1080 ${y} V1920 H0Z`, col);
function jewel(x, y, s, u, a = 1) {  // the ray-traced stone, small, always turning
  const k = Math.abs(((u * 30) % 190) - 95) | 0; halo(x, y, s * 1.1, '190,250,250', .55 * a);
  gem(IM['b' + String(Math.min(96, k + 1)).padStart(3, '0')], x, y + s * .06, s, a, .25);
  const p = (u % 1.35) / .6; if (p < 1) glint(x + s * .2, y - s * .16, s * .7, .75 * a * Math.sin(Math.PI * p));
}
// open: 1 open eyes .. 0 closed happy arcs
function face(s, open, o = {}) {
  const ex = o.ex || 38, ey = o.ey || 8;
  for (const d of [-1, 1]) {
    if (open > .25) { el(d * ex * s, ey * s, 8.5 * s, 12 * s * open, LINE); el(d * ex * s + 3 * s, (ey - 4) * s, 3 * s, 3.4 * s * open, '#fff'); }
    else li(`M${(d * ex - 14) * s} ${(ey + 1) * s} q${14 * s} ${(o.down ? 12 : -13) * s} ${28 * s} 0`, LINE, 5 * s);
    el(d * (ex + 20) * s, (ey + 27) * s, 17 * s, 11 * s, BLUSH);
  }
  li(`M${-13 * s} ${(ey + 32) * s} q${13 * s} ${(o.smile || 14) * s} ${26 * s} 0`, '#b4553f', 5 * s);
}
// a glowing strand travelling along points, drawn from a to b (0..1)
function strand(fn, a, b, rgb = '255,246,225', w = 5) {
  if (b <= a) return; g.lineCap = 'round';
  for (const [ww, al] of [[w * 4, .16], [w, .95]]) { g.strokeStyle = `rgba(${rgb},${al})`; g.lineWidth = ww; g.beginPath();
    for (let i = 0; i <= 60; i++) { const p = fn(mix(a, b, i / 60)); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); }
}
const bez = (p, q) => { const m = 1 - q; return [0, 1].map(d => m ** 3 * p[0][d] + 3 * m * m * q * p[1][d] + 3 * m * q * q * p[2][d] + q ** 3 * p[3][d]); };
const FX = Array.from({ length: 46 }, () => [rnd(), rnd(), rnd(), rnd()]);
const blink = (u, a) => 1 - Math.sin(Math.PI * cl((u - a) / .22));

function baby(u) {
  sky('#f9d9c4', '#fdeee0'); halo(560, 640, 760, '255,250,235', .85);
  for (const [a, b, c1, d] of FX.slice(0, 22)) { const x = a * 1080, y = 120 + b * 900, r = 7 + c1 * 13, k = .55 + .45 * wv(u, .5 + d * .5, d * 9);
    at(x, y, u * .3 + d * 6, () => pa(`M0 ${-r} Q${r * .2} ${-r * .2} ${r} 0 Q${r * .2} ${r * .2} 0 ${r} Q${-r * .2} ${r * .2} ${-r} 0 Q${-r * .2} ${-r * .2} 0 ${-r}Z`, `rgba(235,176,110,${k})`)); }
  for (const [y, sp, sc, x0] of [[1010, 26, 1.3, 90], [330, -20, .8, 820], [1080, -30, 1.5, 800]])
    at(x0 + u * sp, y, 0, () => { el(0, 0, 90, 44, 'rgba(255,255,255,.85)'); el(-60, 16, 62, 32, 'rgba(255,255,255,.85)'); el(64, 14, 70, 34, 'rgba(255,255,255,.85)'); el(16, -30, 56, 44, 'rgba(255,255,255,.85)'); }, sc);
  at(540, -40, wv(u, .36) * .075, () => {   // the whole cradle swings from above
    li('M-250 0 L-262 620 M250 0 L285 520', '#d9b48c', 5);
    g.translate(0, 740);
    pa('M285 -225 A330 330 0 1 1 -265 -120 A290 290 0 0 0 285 -225Z', '#f3c678');
    const br = 1 + .018 * wv(u, .42);
    at(-10, 80, -.12, () => {
      pa('M-190 10 C-150 -90 120 -110 235 -10 C290 60 200 175 20 178 C-120 178 -215 110 -190 10Z', '#fffaf2');
      pa('M-40 -62 C40 -30 70 60 20 178 C90 178 180 160 225 105 C262 50 250 10 235 -10 C160 -80 40 -86 -40 -62Z', '#a5e6e4');
      for (const [x, y] of [[90, 10], [160, 60], [85, 105], [185, -5]]) el(x, y, 8, 8, '#fffaf2');
      li('M-40 -62 C40 -30 70 60 20 178', '#7fcfce', 5);
      el(38 + 6 * wv(u, .8), 0, 24, 21, SKIN); // tiny hand
    }, br);
    at(-120, -25, -.2 + .03 * wv(u, .42, 1), () => {
      el(-104, 14, 20, 24, SKIN); el(104, 14, 20, 24, SKIN); el(0, 0, 112, 104, SKIN);
      face(1.05, u > 1.05 ? cl((u - 1.05) / .25) * blink(u, 1.9) : 0, { down: 1, ey: 16, ex: 40, smile: u > 1.1 ? 24 : 12 });
      const c = wv(u, .9) * 5; li(`M-6 -98 C-30 -150 ${36 + c} -172 ${34 + c} -132 C${32 + c} -108 ${2 + c} -116 ${10 + c} -136`, '#6b4632', 10); li('M10 -99 C24 -122 44 -122 52 -108', '#6b4632', 8);
    });
    const h = io((u - .35) / 1.1); strand(q => { const p = bez([[-70, -170], [40, -420], [190, -430], [285, -190]], q); return [p[0] + Math.sin(q * 16 - u * 5) * 9 * (1 - q), p[1]]; }, io((u - .8) / 1.1), h, '122,78,52');
    li('M287 -222 V-165', '#d9b48c', 4); jewel(287, -118, 175, u, sm((u - .9) / .5));
  });
  hill('#fff8ef'); 
}

function cat(u) {
  sky('#cfeeea', '#eef7f0');
  g.fillStyle = '#fffdf6'; g.beginPath(); g.roundRect(120, 130, 560, 760, 280); g.fill();            // window
  g.save(); g.beginPath(); g.roundRect(146, 156, 508, 708, 254); g.clip(); sky('#ffe9c4', '#ffd9b0'); el(470, 380 - u * 12, 92, 92, '#fff6dc');
  pa('M100 760 Q260 600 420 730 T760 690 V900 H100Z', '#b9dcc0'); pa('M100 830 Q330 700 700 810 V900 H100Z', '#93c7a8'); g.restore();
  li('M400 156 V864 M146 560 H654', '#fffdf6', 16);
  at(905, 1130, 0, () => { for (const [r, l] of [[-.6, 260], [-.2, 340], [.2, 320], [.6, 240]]) at(0, -90, r + .035 * wv(u, .35, r * 5), () => { pa(`M0 0 C-60 ${-l * .4} -40 ${-l * .85} 0 ${-l} C40 ${-l * .85} 60 ${-l * .4} 0 0Z`, '#5fae92'); li(`M0 0 V${-l * .8}`, '#83c6ae', 4); }); pa('M-90 -110 H90 L66 80 H-66Z', '#e2a27c'); g.fillStyle = '#efb591'; g.fillRect(-100, -126, 200, 34); });
  for (const [a, b, c1, d] of FX) el((a * 700 + u * 22 * d + 100) % 1080, 250 + ((b * 900 - u * 34 * c1) % 900 + 900) % 900, 2 + c1 * 4, 2 + c1 * 4, 'rgba(255,255,255,.75)');
  hill('#f7fbf7');
  const pet = io((u - .3) / .5), rub = wv(u, .95) * pet, hap = sm((u - .75) / .2);
  at(470, 1215, 0, () => {
    const tw = wv(u, .7) * 46; li(`M150 -60 C320 -40 ${360 + tw} -190 ${268 + tw} -300`, '#6d5142', 54); li(`M150 -60 C260 -50 300 -80 ${312 + tw * .3} -130`, '#8a6a57', 54);
    pa('M-175 0 C-205 -190 -120 -390 0 -390 C120 -390 205 -190 175 0Z', '#fbf1e4'); pa('M-90 0 C-110 -170 -60 -300 0 -300 C60 -300 110 -170 90 0Z', '#fffaf3');
    for (const x of [-62, 62]) { el(x, -14, 54, 32, '#fffaf3'); li(`M${x - 14} -2 v-16 M${x + 14} -2 v-16`, '#d9c3b0', 5); }
    at(rub * 7, -455 + rub * 4 + hap * 8, rub * .05 + .03, () => {
      for (const d of [-1, 1]) at(d * 118, -100, d * (.18 + .05 * wv(u, 1.9, d)) + d * pet * .16, () => { pa('M-66 50 L0 -92 L66 50Z', '#6d5142'); pa('M-36 40 L0 -48 L36 40Z', '#e8a998'); });
      el(0, 0, 186, 154, '#fbf1e4'); pa('M-158 -72 C-120 -160 -40 -150 0 -60 C40 -150 120 -160 158 -72 C190 10 130 70 74 44 C40 24 20 -20 0 -40 C-20 -20 -40 24 -74 44 C-130 70 -190 10 -158 -72Z', '#8a6a57');
      const o = (1 - hap) * blink(u, .1);
      for (const d of [-1, 1]) { if (o > .25) { el(d * 76, 4, 29, 32 * o, '#8fd6ee'); el(d * 76, 4, 14, 26 * o, '#2b2320'); el(d * 76 + 9, -9, 7, 7 * o, '#fff'); } else li(`M${d * 76 - 30} 10 q30 -34 60 0`, '#3a261d', 8);
        el(d * 124, 58, 26, 15, BLUSH); li(`M${d * 96} 62 L${d * 214} ${46 + rub * 4} M${d * 96} 76 L${d * 210} ${88 + rub * 4}`, '#d8c2ae', 4); }
      pa('M-17 46 Q0 36 17 46 Q12 64 0 67 Q-12 64 -17 46Z', '#d9857a'); li('M0 67 V78 M-26 82 Q-12 98 0 78 Q12 98 26 82', '#6d5142', 5);
    });
    pa('M-116 -330 Q0 -262 116 -330 L112 -298 Q0 -228 -112 -298Z', '#52c4c8'); jewel(0, -215, 150, u, sm((u - .15) / .3));
  });
  at(mix(1300, 640, pet) + rub * 46, 640 + Math.abs(rub) * 8 - 0, .05 * rub, () => {  // petting arm
    pa('M120 -10 C300 -150 520 -250 760 -300 L800 -90 C560 -40 380 40 190 96Z', '#f0b9a0'); pa('M100 -6 C130 -44 176 -52 214 -60 L262 66 C210 100 170 108 140 108Z', '#fff3e6');
    pa('M160 -20 C90 -60 -20 -52 -96 -4 C-122 16 -104 44 -74 40 C-40 34 0 40 26 58 C70 92 130 96 170 86Z', SKIN); li('M-84 18 C-50 4 -16 4 14 14 M-52 40 C-24 26 8 28 34 38', '#dfae91', 5); });
  for (let i = 0; i < 4; i++) { const p = ((u - .8 - i * .42) / 1.5); if (p <= 0 || p >= 1) continue; at(300 + i * 74 - 40, 560 - p * 260, wv(u, .6, i) * .25, () => pa('M0 14 C-34 -12 -22 -40 0 -20 C22 -40 34 -12 0 14Z', `rgba(236,120,110,${Math.sin(Math.PI * p)})`), 1.3); }
}

function person(o) {  // bust, origin at chin; o.back/o.front draw hair around the head
  if (o.back) at(0, 10, o.tilt || 0, () => { g.translate(0, -110); o.back(); });
  pa(`M${-o.w} 640 V420 C${-o.w} 170 ${-o.w * .62} 96 -46 78 H46 C${o.w * .62} 96 ${o.w} 170 ${o.w} 420 V640Z`, o.cloth); if (o.dress) o.dress();
  pa('M-36 20 H36 V84 Q0 124 -36 84Z', '#ecc0a2');
  at(0, 10, o.tilt || 0, () => { g.translate(0, -110); el(-106, 12, 18, 26, SKIN); el(106, 12, 18, 26, SKIN); pa('M-108 -20 C-108 -130 108 -130 108 -20 C108 70 50 122 0 122 C-50 122 -108 70 -108 -20Z', SKIN); face(1.1, o.open || 0, { ey: 18, smile: o.smile }); if (o.front) o.front(); });
}
function couple(u) {
  sky('#f3c4bd', '#fbe5da'); halo(540, 520, 700, '255,244,228', .9);
  li('M130 1300 V520 C130 130 950 130 950 520 V1300', '#fff7ee', 26);                      // arch with flowers
  for (let i = 0; i < 25; i++) { const q = i / 24, a = Math.PI * (1 + q), x = 540 + 412 * Math.cos(a), y = 500 + 296 * Math.sin(a), s = out((u - q * .5) / .5) * (1 + .06 * wv(u, .5, i));
    at(x, y, i + .1 * wv(u, .3, i), () => { for (let k = 0; k < 5; k++) el(Math.cos(k * 1.257) * 22, Math.sin(k * 1.257) * 22, 20, 20, ['#fffaf5', '#f7a9a0', '#ffd9c9'][i % 3]); el(0, 0, 11, 11, '#f3c678'); }, s * (.78 + (i % 3) * .16)); }
  const near = io((u - .15) / .9), sw = wv(u, .4) * .012;
  at(mix(830, 672, near), 905, sw, () => person({ w: 235, cloth: '#3b3f4c', tilt: -.14 * near, smile: 18, open: 1 - near,
    dress() { pa('M-62 84 L0 250 L62 84 L30 74 H-30Z', '#fffdf8'); pa('M-62 84 L-120 150 L0 330 L0 250Z M62 84 L120 150 L0 330 L0 250Z', '#2c303b'); pa('M0 122 L-44 98 V148Z M0 122 L44 98 V148Z', '#2b2320'); },
    front() { pa('M-116 6 C-140 -160 -40 -178 20 -168 C120 -168 138 -70 116 6 C106 -30 100 -58 84 -76 C30 -50 -40 -62 -70 -92 C-92 -70 -108 -40 -116 6Z', '#33241d'); } }));
  at(mix(250, 408, near), 935, -sw, () => person({ w: 205, cloth: '#fffaf5', tilt: .15 * near, smile: 20, open: 1 - near,
    dress() { li('M-120 130 Q0 230 120 130', '#f1ddd0', 6); },
    back() { const f = wv(u, .45) * 14; pa(`M-126 -30 C-140 -190 140 -190 126 -30 C140 110 ${168 + f * .3} 230 120 330 H-120 C${-168 + f} 230 -140 110 -126 -30Z`, '#5a3a2a'); pa(`M-60 -146 C-210 -60 ${-250 + f} 240 ${-250 + f} 540 H-120 C-150 260 -130 40 -20 -140Z`, 'rgba(255,255,255,.72)'); },
    front() { pa('M-114 10 C-134 -150 134 -150 114 10 C104 -40 60 -84 6 -92 C-50 -78 -100 -40 -114 10Z', '#5a3a2a'); for (const [x, y] of [[-88, -92], [-50, -118], [-110, -58]]) { el(x, y, 21, 21, '#fff'); el(x, y, 8, 8, '#f3c678'); } } }));
  hill('#fff6f1');
  const p = io((u - .7) / 1.0), tail = io((u - 1.25) / .8);                                    // two strands braid upward into one stone
  for (const [s, col] of [[-1, '90,58,42'], [1, '43,30,26']]) strand(q => [540 + s * (Math.cos(q * 9.4) * mix(70, 6, q) + mix(60, 0, q)), mix(700, 372, q)], tail, p, col, 6);
  jewel(540, 345, mix(120, 230, out((u - 1.3) / .6)), u, sm((u - 1.3) / .35));
  for (const [a, b, c1, d] of FX.slice(0, 26)) at((a * 1180 + Math.sin(u * 1.3 + d * 9) * 40) % 1080, ((b * 1300 + u * (90 + c1 * 90)) % 1300) - 40, u * (1 + d) + d * 6, () => el(0, 0, 13 + c1 * 7, 7 + c1 * 4, `rgba(247,160,152,${.45 + .4 * d})`));
}

function memory(u) {
  sky('#33251f', '#5b3d2b'); halo(560, 560, 820, '255,196,120', .30 + .03 * wv(u, .5));
  for (const [a, b, c1, d] of FX.slice(0, 30)) el(a * 1080, b * 620, 1.5 + c1 * 3, 1.5 + c1 * 3, `rgba(255,232,196,${.3 + .5 * Math.abs(wv(u, .3, d * 9))})`);
  const come = sm((u - .55) / 1.0), hair = '#efe6da';
  g.save(); g.globalAlpha = come * .9;                                                       // grandmother, made of light
  halo(610, 560, 520, '255,226,170', .55 * come);
  at(645, 760 + (1 - come) * 60, .01 * wv(u, .35), () => person({ w: 260, cloth: '#d9a57a', tilt: -.17, smile: 20, open: 0,
    dress() { pa('M-70 84 L0 210 L70 84 L36 74 H-36Z', '#f7e3cc'); for (const y of [240, 300]) el(0, y, 9, 9, '#f7e3cc'); },
    back() { el(12, -168, 66, 58, hair); el(12, -168, 34, 28, '#ddd0c1'); },
    front() { pa('M-116 14 C-140 -158 140 -158 116 14 C108 -40 62 -92 0 -84 C-62 -92 -108 -40 -116 14Z', hair); g.strokeStyle = '#b98a4e'; g.lineWidth = 5; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 42, 20, 32, 0, TAU); g.stroke(); } li('M-10 18 Q0 10 10 18', '#b98a4e', 5); } }));
  g.restore();
  const br = 1 + .008 * wv(u, .4);
  at(430, 990, 0, () => {
    person({ w: 215, cloth: '#7fcfce', tilt: .13 * come + .02 * wv(u, .3), smile: mix(6, 22, come), open: 0,
      dress() { pa('M-56 82 Q0 146 56 82 L34 72 H-34Z', '#fffaf2'); },
      back() { pa('M-128 -20 C-146 -190 146 -190 128 -20 C140 70 140 150 112 214 H-112 C-140 150 -140 70 -128 -20Z', '#3a261d'); },
      front() { pa('M-114 22 C-134 -160 134 -160 114 22 C112 -20 104 -40 92 -54 C40 -34 -40 -34 -92 -54 C-104 -40 -112 -20 -114 22Z', '#3a261d'); } });
    li('M-46 92 Q-20 200 0 232 M46 92 Q20 200 0 232', '#f3d9a4', 4);
  }, br);
  g.save(); g.globalAlpha = come * .9; g.translate(0, 88); pa('M700 900 C640 1010 420 1090 250 1040 C214 1030 214 990 250 986 C380 996 520 940 590 850Z', '#e3b186'); el(246, 1013, 40, 31, SKIN, .2); g.restore();  // her arm around the girl
  hill('#241813', 1330);
  jewel(430, 1238 - 4, mix(120, 165, come), u);
  for (const [a, b, c1, d] of FX) { const p = ((u * (.28 + c1 * .3) + a) % 1), k = Math.sin(Math.PI * p) * (.35 + .65 * come); el(mix(430, 380 + b * 520, p) + Math.sin(p * 7 + d * 9) * 40, mix(1220, 260 + d * 300, p), 3 + c1 * 4, 3 + c1 * 4, `rgba(255,226,160,${k})`); }
}
const cast = [baby, cat, couple, memory];
