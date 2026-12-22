// Characters. Head units: eyes near y=52, chin y=226, crown y=-245.
const HAIR = { base: '#4a3140', dark: '#33202f', tip: '#7a4c50', shade: 'rgba(38,18,42,.42)', hi: 'rgba(255,196,168,.75)', line: '#2a1626' };
const SILVER = { base: '#cfc7d2', dark: '#a59bb0', tip: '#efe6e6', shade: 'rgba(110,94,136,.38)', hi: 'rgba(255,255,255,.9)', line: '#6d5f7c' };
const SK = { base: '#ffe3d1', shade: '#f0b3a4', deep: '#d98f8b' };
const FACE = 'M-152 -80 C-158 10 -156 74 -138 118 C-120 160 -52 214 -4 218 C46 214 118 158 136 116 C154 72 156 10 150 -80 C140 -190 -140 -190 -152 -80Z';
const FACE_C = 'M-158 -80 C-172 30 -168 98 -144 136 C-120 172 -46 206 -2 208 C44 206 118 170 142 134 C166 96 170 30 156 -80 C140 -190 -140 -190 -158 -80Z';

function eye(x, y, d, o) {  // d: -1 screen-left, 1 screen-right
  const k = o.open, w = 50 * (o.ew || 1), h = 50 * (o.eh || 1), T = y - h * k, B = y + h * .72 * Math.min(1, k * 1.4);
  if (k < .15) {  // closed: one long lash arc
    const s = o.happy ? -1 : 1; ink([[x - w, y + 12], [x - w * .5, y + 12 + 24 * s], [x + w * .5, y + 12 + 24 * s], [x + w, y + 10]], 11, INK, .2, .2);
    return;
  }
  const shape = `M${x - d * w} ${y + 16} C${x - d * w * .9} ${T + 12} ${x - d * w * .35} ${T} ${x + d * w * .1} ${T} C${x + d * w * .7} ${T} ${x + d * w} ${T + h * .5 * k} ${x + d * w * .98} ${y + 8} C${x + d * w * .86} ${B - 6} ${x + d * w * .5} ${B} ${x} ${B} C${x - d * w * .5} ${B} ${x - d * w * .85} ${B - 8} ${x - d * w} ${y + 16}Z`;
  fill(shape, lin(0, T, 0, B, [0, '#e3cfd8'], [.45, '#fffaf6']));
  clip(shape, () => {
    const ix = x + (o.lx || 0) * 13, iy = y - 2 + (o.ly || 0) * 10, rx = 34 * (o.ew || 1), ry = 47 * (o.eh || 1), [c0, c1, c2] = o.iris;
    el(ix, iy, rx + 3, ry + 3, '#321a28'); el(ix, iy, rx, ry, lin(0, iy - ry, 0, iy + ry, [0, c0], [.48, c1], [1, c2]));
    g.save(); g.globalCompositeOperation = 'screen'; el(ix, iy + ry * .56, rx * .72, ry * .36, 'rgba(255,190,130,.55)'); g.restore();
    el(ix, iy + 1, rx * .42, ry * .48, '#26111f');
    g.strokeStyle = 'rgba(255,214,170,.28)'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = .5 + i * .195; g.beginPath(); g.moveTo(ix + Math.cos(a) * rx * .5, iy + Math.sin(a) * ry * .55); g.lineTo(ix + Math.cos(a) * rx * .88, iy + Math.sin(a) * ry * .9); g.stroke(); }
    fill(`M${x - 70} ${T - 20} H${x + 70} V${T + 20 * k} Q${x} ${T + 8} ${x - 70} ${T + 26 * k}Z`, 'rgba(70,30,60,.42)');
    const wob = (o.wet || 0) * 2.5 * Math.sin((o.t || 0) * 9);
    el(ix - 12, iy - ry * .42 + wob, 11.5, 15, '#fff', .3); el(ix + 14, iy + ry * .42 - wob, 6.5, 8, 'rgba(255,255,255,.95)', .3); el(ix + 16, iy - ry * .1, 3.4, 4.4, 'rgba(255,255,255,.85)');
    if (o.wet) { el(x, B + 2, w * .9, 13 + wob, 'rgba(225,244,255,.75)'); el(x - 12, B - 6, 15, 4.5, '#fff'); }
  });
  // upper lash: heavy, tapering, with flicks at the outer corner
  const L = spine([[x - d * (w + 1), y + 14], [x - d * w * .75, T - 8], [x + d * w * .6, T - 14], [x + d * (w + 7), y + 4]]);
  poly([...L.map(q => [q[0], q[1]]), ...L.slice().reverse().map(q => [q[0], q[1] + mix(3, 15, Math.sin(Math.PI * Math.pow(q[4], .75))) * (q[4] < .04 ? .3 : 1)])]); g.fillStyle = '#2e1523'; g.fill();
  fill(`M${x + d * w * .72} ${T + 2} C${x + d * w * .95} ${T + 12} ${x + d * (w + 4)} ${y - 14} ${x + d * (w + 20)} ${y - 20} C${x + d * (w + 14)} ${y - 4} ${x + d * (w + 6)} ${y + 6} ${x + d * (w - 4)} ${y + 10} C${x + d * w * .92} ${y - 12} ${x + d * w * .85} ${T + 22} ${x + d * w * .72} ${T + 2}Z`, '#2e1523');
  ink([[x - d * w * .62, T - 12], [x - d * w * .2, T - 25], [x + d * w * .5, T - 25], [x + d * w * .98, T - 2]], 3.4, '#a8666a');
  ink([[x - d * w * .35, B + 1], [x, B + 4], [x + d * w * .5, B + 2], [x + d * w * .86, B - 10]], 4, '#7a4350');
}

// turn/nod slide the features across the skull and the hair layers past each other, so the head reads as 3D
function head(o) { const tn = o.turn || 0, nd = o.nod || 0; g.save(); g.transform(1, 0, tn * .07, 1, tn * 5, nd * 5); headIn(o, tn, nd); g.restore(); }
function headIn(o, tn, nd) {  // o: open, lx, ly, mouth, wet, happy, child, old, t, sway, hair, blush
  const h = o.hair || HAIR, F = o.child ? FACE_C : FACE, s = o.sway || 0, ey = o.child ? 66 : 52;
  g.save(); g.translate(-tn * 15, -nd * 10);
  if (!o.old) for (const d of [-1, 1]) fill(`M${d * 146} 30 C${d * 176} 6 ${d * 184} 60 ${d * 164} 92 C${d * 156} 106 ${d * 142} 100 ${d * 140} 88Z`, SK.shade);
  else for (const d of [-1, 1]) { fill(`M${d * 146} 24 C${d * 184} -4 ${d * 192} 62 ${d * 168} 98 C${d * 156} 112 ${d * 142} 104 ${d * 140} 88Z`, SK.base); ink([[d * 150, 26], [d * 186, 0], [d * 190, 62], [d * 158, 102]], 4); }
  g.restore();
  fill(F, lin(-150, 0, 150, 0, [0, '#ffe9da'], [.6, SK.base], [1, '#fbd0bf']));
  clip(F, () => { g.translate(tn * 24, nd * 14);
    if (o.old) fill('M-170 -180 H170 V-10 C120 -50 60 -66 0 -70 C-60 -66 -120 -50 -170 -10Z', SK.shade); else fill('M-170 -180 H170 V-6 C130 10 112 -34 92 -2 C70 36 48 -24 22 4 C-4 34 -30 -26 -54 2 C-80 34 -106 -22 -130 24 C-142 44 -156 30 -170 34Z', SK.shade);  // cast shadow of the fringe
    fill('M170 -60 V240 H20 C70 200 112 150 124 100 C134 50 136 0 130 -60Z', 'rgba(236,160,150,.55)');
    for (const d of [-1, 1]) { el(d * 92, ey + 72, 42, 24, rad(d * 92, ey + 72, 0, 42, [0, `rgba(255,120,110,${.42 * (o.blush ?? 1)})`], [1, 'rgba(255,120,110,0)']));
      for (let i = 0; i < 3; i++) ink([[d * 92 - 16 + i * 15, ey + 66], [d * 92 - 18 + i * 15, ey + 72], [d * 92 - 21 + i * 15, ey + 78], [d * 92 - 23 + i * 15, ey + 82]], 3, 'rgba(226,96,96,.6)', .5, .3); }
  });
  const J = o.child ? [[-166, 20], [-166, 98], [-144, 136], [-120, 172], [-46, 206], [-2, 208], [44, 206], [118, 170], [142, 134], [166, 98], [166, 20]] : [[-155, 10], [-157, 74], [-138, 118], [-120, 160], [-52, 214], [-4, 218], [46, 214], [118, 158], [136, 116], [154, 72], [153, 10]];
  ink([J[0], J[0], J[1], J[2]], 5, INK, .2, 1); ink([J[2], J[3], J[4], J[5]], 5.5, INK, 1, .55); ink([J[5], J[6], J[7], J[8]], 5.5, INK, .55, 1); ink([J[8], J[9], J[10], J[10]], 5, INK, 1, .2);
  const e = { t: o.t, open: o.open, lx: o.lx, ly: o.ly, wet: o.wet, happy: o.happy, iris: o.iris || ['#4a2230', '#96503c', '#f0a860'], ew: o.child ? 1.14 : o.old ? .8 : 1.08, eh: o.child ? 1.2 : o.old ? .72 : 1.12 };
  g.save(); g.translate(tn * 32, nd * 20);
  for (const [x, d] of [[-74, -1], [72, 1]]) eye(x, ey, d, { ...e, ew: e.ew * (1 - .2 * Math.max(0, tn * d)) });
  const b = o.brow || 0; for (const d of [-1, 1]) ink([[d * 34 - 1, ey - 88 - b * 12], [d * 62, ey - 102 - b * 4], [d * 94, ey - 100], [d * 122, ey - 82 + b * 6]], o.old ? 8 : 6.5, o.old ? '#9b8fa6' : '#4b2b36', .5, .1);
  fill(`M-4 ${ey + 62} L9 ${ey + 74} L-5 ${ey + 77}Z`, SK.deep); el(-9, ey + 56, 3, 7, 'rgba(255,255,255,.85)', .2);
  const m = o.mouth ?? .4, my = ey + 116;
  if (o.talk > .1) { const q = Math.min(1, o.talk), rw = 21 + 9 * Math.sin(o.t * 11) * q, h = 9 + 38 * q, mo = `M${-rw - 3} ${my - 3} C${-rw * .5} ${my - 9} ${rw * .5} ${my - 9} ${rw + 3} ${my - 3} C${rw} ${my + h * .7} ${rw * .5} ${my + h} 0 ${my + h} C${-rw * .5} ${my + h} ${-rw} ${my + h * .7} ${-rw - 3} ${my - 3}Z`; fill(mo, '#a5404a'); clip(mo, () => { el(0, my + h + 3, rw * .8, h * .42, '#f38d86'); g.fillStyle = '#fffaf6'; g.fillRect(-rw, my - 10, rw * 2, 8 + 5 * q); }); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(P(mo)); }
  else if (m > .75) { const mo = `M-34 ${my - 6} C-14 ${my} 12 ${my} 32 ${my - 7} C28 ${my + 28} 8 ${my + 34} -2 ${my + 34} C-14 ${my + 34} -30 ${my + 26} -34 ${my - 6}Z`; fill(mo, '#a5404a'); clip(mo, () => { el(0, my + 36, 24, 15, '#f38d86'); fill(`M-32 ${my - 8} H32 L26 ${my + 6} H-26Z`, '#fffaf6'); }); ink([[-37, my - 9], [-14, my + 1], [12, my + 1], [35, my - 10]], 5, INK, .4, .4); }
  else { ink([[-26, my - 5 * m], [-10, my + 10 * m], [10, my + 10 * m], [25, my - 6 * m]], 5, '#7c3340', .3, .3); ink([[-9, my + 17], [-3, my + 20], [4, my + 20], [9, my + 17]], 3, SK.deep); }
  if (o.tear > 0 && o.tear < 1) { const y0 = ey + 44, y1 = y0 + 118 * o.tear, x = q => 88 - 10 * q * q; fill(`M${x(0) - 3} ${y0} L${x(0) + 3} ${y0} L${x(o.tear) + 6} ${y1} L${x(o.tear) - 6} ${y1}Z`, 'rgba(214,240,255,.6)'); el(x(o.tear), y1, 8, 11, '#e8f8ff'); el(x(o.tear) - 2, y1 - 3, 3, 4, '#fff'); ink([[x(o.tear) - 8, y1], [x(o.tear) - 7, y1 + 13], [x(o.tear) + 7, y1 + 13], [x(o.tear) + 8, y1]], 2.5, '#7fa6c4', .5, .5); }
  if (o.old) { for (const d of [-1, 1]) { ink([[d * 52, ey + 92], [d * 64, ey + 104], [d * 66, ey + 118], [d * 60, ey + 134]], 3.4, SK.deep); ink([[d * 124, ey + 6], [d * 132, ey + 2], [d * 138, ey - 2], [d * 144, ey - 8]], 3, SK.deep); ink([[d * 124, ey + 20], [d * 134, ey + 22], [d * 140, ey + 24], [d * 146, ey + 28]], 3, SK.deep); }
    g.strokeStyle = '#a8763f'; g.lineWidth = 5; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 73, ey + 10, 60, 56, 0, 0, TAU); g.stroke(); el(d * 73, ey + 10, 58, 54, 'rgba(255,250,235,.12)'); ink([[d * 73 - 34, ey - 22], [d * 73 - 26, ey - 34], [d * 73 - 14, ey - 38], [d * 73 - 6, ey - 39]], 5, 'rgba(255,255,255,.9)'); } ink([[-14, ey + 2], [-6, ey - 6], [6, ey - 6], [13, ey + 2]], 5, '#a8763f', 1, 1); }
  g.restore();
}
const w1 = (t, k, ph) => Math.sin(t * k + ph);
function girlBack(o) { g.save(); g.translate(-(o.turn || 0) * 16, -(o.nod || 0) * 8); girlBackIn(o); g.restore(); }
function girlBackIn(o) { const t = o.t, s = o.sway || 0, h = o.hair || HAIR;
  fill('M-186 -60 C-200 -300 200 -300 186 -60 C200 60 190 200 176 260 H-176 C-190 200 -200 60 -186 -60Z', h.dark);
  for (let i = 0; i < 11; i++) { const q = i / 10, x = mix(-165, 165, q), L = o.len || 560, sw = s * (60 + 20 * w1(t, 1.7, i)) + 10 * w1(t, 1.3, i * .7); lock([[x * .9, -90], [x * 1.18, 130], [x * 1.42 + sw * .5, L * .55], [x * 1.02 + sw * 1.6 + 14 * w1(i, 3, 1), L + 40 * w1(i, 2.3, 0)]], 48, h, { side: x > 0 ? 1 : -1 }); } }
function girlFront(o) { const tn = o.turn || 0, nd = o.nod || 0; g.save(); g.translate(tn * 6, nd * 4); girlFrontIn(o, tn, nd); g.restore(); }
function girlFrontIn(o, tn, nd) { const t = o.t, s = o.sway || 0, h = o.hair || HAIR, S = i => s * 16 * (1 + .4 * w1(t, 2.1, i)) + 3 * w1(t, 1.6, i);
  fill('M-176 -30 C-206 -290 196 -296 174 -30 C160 -120 90 -160 0 -164 C-90 -160 -160 -120 -176 -30Z', h.dark);
  fill('M-168 -60 C-196 -322 190 -326 168 -60 C100 -190 -100 -190 -168 -60Z', lin(0, -262, 0, -90, [0, h.dark], [1, h.base])); ink([[-172, -90], [-168, -318], [160, -322], [168, -90]], 5, h.line, .4, .4);
  const L = o.side || 420;
  for (const [d, x, w, l] of [[-1, 170, 30, L], [1, 168, 30, L * .95], [-1, 150, 21, L * .62], [1, 150, 21, L * .6]]) lock([[d * 14, -262], [d * 214, -262], [d * (x + 34), 130], [d * (x - 34) + S(l) * 2.4, l]], w, h, { side: d, hi: [.27, .37] });
  g.translate(tn * 17, nd * 9);  // fringe, back to front
  for (const [x0, x, y, w] of [[-60, -136, 34, 30], [70, 134, 30, 30], [-44, -98, 12, 31], [54, 98, 8, 31], [-24, -52, 26, 33], [34, 56, 22, 32], [6, 10, 34, 30], [-8, -24, 4, 17]])
    lock([[x0 * .22, -264], [x0 * 1.9, -262], [x * 1.42 + 10, -96], [x * .9 - 12 + S(x) * .9, y]], w, h, { side: x > 0 ? 1 : -1, hi: [.45, .6] });
  ink([[-16, -252], [-10, -284], [34, -300], [66 + S(2) * 2, -284]], 6, h.line, .8, 0); }
function grandHair(o) { g.save(); g.translate((o.turn || 0) * 13, (o.nod || 0) * 8); grandHairIn(o); g.restore(); }
function grandHairIn(o) { const h = SILVER, t = o.t;
  fill('M-172 0 C-206 -286 206 -286 172 0 C158 -60 100 -84 10 -92 C-80 -84 -154 -60 -172 0Z', h.base);
  for (let i = -5; i <= 5; i++) ink([[i * 26, -88 + Math.abs(i) * 5], [i * 27, -140], [i * 16, -190], [i * 6 + 8, -220]], 3, '#a095ad', .3, .6);
  for (const [x0, x, y, w, d] of [[-10, -168, 16, 34, -1], [-4, -142, -26, 34, -1], [10, 166, 16, 34, 1], [16, 144, -26, 34, 1], [6, 100, -66, 36, 1], [0, -92, -64, 36, -1]]) lock([[x0, -214], [x0 + d * 90, -224], [x * 1.12, -120], [x, y]], w, h, { side: d, hi: [.4, .56] });
  ink([[150, 40], [160, 70], [150, 100], [160 + 4 * w1(t, 1.5, 0), 126]], 4, '#a59bb0'); ink([[-152, 40], [-160, 66], [-154, 90], [-162 + 4 * w1(t, 1.5, 1), 112]], 4, '#a59bb0'); }
function bun(o = {}) { g.save(); g.translate(-(o.turn || 0) * 18, -(o.nod || 0) * 10); bunIn(); g.restore(); }
function bunIn() { const h = SILVER; el(10, -262, 96, 80, h.dark); for (let i = 0; i < 7; i++) lock([[-78 + i * 8, -250 + i * 4], [-60 + i * 14, -350 + i * 12], [60 + i * 6, -346 + i * 12], [96 - i * 3, -244 + i * 6]], 15, h, { hi: [.35, .55], f: q => .5 + .8 * Math.sin(Math.PI * q) }); }
