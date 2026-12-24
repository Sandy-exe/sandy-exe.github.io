/* Every room along the belt: the drawing on the wall, the machines in front of it, and the parts it gives the robot. */
import { T, V, add, bake, ball, board, clamp, cyl, ease, flat, group, INK, mix, newLook, paint, rbox, REAL, ring, WHITE } from './kit.js';
import { STOPS, ITEMS } from './content.js';

export const SP = 9;
const O = '#ff6b1a', Y = '#ffc928', B = '#2448c9', M = '#8fe0cb', P = '#ff8fab', W = '#ffffff', CREAM = '#fffdf4';

/* ---------- a small pen for flat drawings ---------- */
function pen(g, ink = INK, w = 6) {
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = ink; g.lineWidth = w;
  const end = f => { if (f) { g.fillStyle = f; g.fill(); } if (g.lineWidth) g.stroke(); };
  return { g,
    r: (x, y, a, b, f, q = 8) => { g.beginPath(); g.roundRect(x, y, a, b, q); end(f); }, c: (x, y, r, f) => { g.beginPath(); g.arc(x, y, r, 0, 7); end(f); },
    l: (p, f) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); if (f) g.closePath(); end(f); },
    a: (x, y, r, a, b) => { g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); }, q: (x, y, cx, cy, x2, y2) => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(cx, cy, x2, y2); g.stroke(); },
    t: (s, x, y, z, f = ink, al = 'left', font = '900') => { g.fillStyle = f; g.font = `${font} ${z}px "Zen Maru Gothic",sans-serif`; g.textAlign = al; g.fillText(s, x, y); },
    gear: (x, y, r, n, f, rot = 0) => { g.beginPath(); for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * 6.2832 + rot, q = i % 4 < 2 ? r : r * 1.18; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); end(f); g.beginPath(); g.arc(x, y, r * .38, 0, 7); end(f && INK); } };
}

/* ---------- icons on crates, certificates and articles (200 by 200) ---------- */
const ICONS = {
  mic: p => { p.r(72, 25, 56, 95, O, 28); p.a(100, 92, 52, 0, 3.14); p.l([100, 145, 100, 172]); p.l([66, 174, 134, 174]); },
  eye: p => { p.g.beginPath(); p.g.moveTo(18, 100); p.g.quadraticCurveTo(100, 15, 182, 100); p.g.quadraticCurveTo(100, 185, 18, 100); p.g.fillStyle = W; p.g.fill(); p.g.stroke(); p.c(100, 100, 34, B); p.c(100, 100, 12, INK); },
  ticket: p => { p.r(22, 58, 156, 86, Y); p.l([128, 58, 128, 144]); p.l([46, 88, 104, 88]); p.l([46, 114, 88, 114]); },
  bag: p => { p.l([42, 70, 158, 70, 172, 176, 28, 176], O); p.a(100, 74, 34, 3.14, 6.28); }, chart: p => { p.r(28, 110, 34, 66, B, 3); p.r(82, 70, 34, 106, O, 3); p.r(136, 30, 34, 146, M, 3); },
  sync: p => { p.a(100, 100, 62, .5, 2.9); p.a(100, 100, 62, 3.6, 6); p.l([28, 128, 40, 90, 70, 116], O); p.l([172, 72, 160, 110, 130, 84], O); }, coin: p => { p.c(100, 100, 74, Y); p.c(100, 100, 52); p.t('₹', 100, 128, 76, INK, 'center'); },
  battery: p => { p.r(24, 62, 136, 82, W); p.r(160, 86, 18, 34, INK, 4); p.r(38, 76, 66, 54, M, 4); }, check: p => { p.r(30, 30, 140, 140, W); p.l([62, 102, 92, 134, 146, 62]); },
  ruler: p => { p.r(16, 72, 168, 60, Y); for (let i = 0; i < 6; i++) p.l([40 + i * 24, 72, 40 + i * 24, i % 2 ? 92 : 104]); }, net: p => { const a = [[40, 60], [40, 140], [100, 40], [100, 100], [100, 160], [164, 100]]; for (const i of [0, 1]) for (const j of [2, 3, 4]) p.l([...a[i], ...a[j]]); for (const j of [2, 3, 4]) p.l([...a[j], ...a[5]]); a.forEach((q, i) => p.c(...q, 15, i > 4 ? O : W)); },
  cloud: p => { p.g.beginPath(); p.g.arc(65, 118, 34, 1.57, 4.5); p.g.arc(105, 86, 42, 3.6, 6); p.g.arc(148, 118, 34, 4.9, 7.85); p.g.closePath(); p.g.fillStyle = W; p.g.fill(); p.g.stroke(); p.l([100, 168, 100, 116]); p.l([82, 134, 100, 114, 118, 134]); },
  fist: p => { p.r(48, 70, 108, 80, Y, 22); for (let i = 0; i < 4; i++) p.r(48 + i * 27, 48, 27, 58, Y, 12); p.r(34, 92, 62, 28, Y, 14); p.l([14, 40, 30, 56]); p.l([100, 14, 100, 32]); p.l([186, 40, 170, 56]); },
  wing: p => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const f = i % 2 ? W : s > 0 ? B : W; p.l([100, 160 - i * 16, 100 + s * (84 - i * 12), 60 + i * 26 - 20, 100 + s * (70 - i * 14), 92 + i * 22 - 16], f); } }, heart: p => { p.g.beginPath(); p.g.moveTo(100, 172); p.g.bezierCurveTo(-20, 90, 50, 10, 100, 66); p.g.bezierCurveTo(150, 10, 220, 90, 100, 172); p.g.fillStyle = P; p.g.fill(); p.g.stroke(); p.l([80, 88, 64, 104, 80, 120]); p.l([120, 88, 136, 104, 120, 120]); },
  pen: p => { p.r(26, 40, 110, 136, W, 4); for (const y of [74, 100, 126]) p.l([44, y, 112, y]); p.l([172, 24, 190, 42, 122, 128, 98, 140, 104, 112], O); }, saw: p => { p.r(16, 92, 70, 62, O); p.l([86, 104, 176, 104, 190, 122, 176, 140, 86, 140], W); for (let i = 0; i < 5; i++) { p.l([94 + i * 18, 104, 103 + i * 18, 90, 112 + i * 18, 104]); p.l([94 + i * 18, 140, 103 + i * 18, 154, 112 + i * 18, 140]); } },
  flower: p => { p.l([100, 108, 100, 184]); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; p.c(100 + Math.cos(a) * 38, 84 + Math.sin(a) * 38, 24, '#dfe6ff'); } p.c(100, 84, 20, Y); }, claw: p => { for (let i = 0; i < 4; i++) p.l([36 + i * 38, 30 + (i % 2) * 12, 58 + i * 34, 100, 40 + i * 34, 176, 30 + i * 36, 100], O); },
};
const iconBoard = (name, w, bg = W) => board(w, w, 220, (g, c) => { g.fillStyle = bg; g.fillRect(0, 0, c, c); g.scale(c / 200, c / 200); ICONS[name](pen(g, INK, 8)); });

/* ---------- one wall drawing per room, on a 1000 by 667 sheet ---------- */
const floor = p => p.l([0, 655, 1000, 655]);
const WALLS = {
  zerobugs(p) { floor(p); p.r(60, 190, 880, 465, W); for (let i = 0; i < 8; i++) p.l([40 + i * 115, 130, 155 + i * 115, 130, 150 + i * 116 + (i - 3.5) * 4, 215, 35 + i * 116 + (i - 3.5) * 4, 215], i % 2 ? O : W); p.r(330, 40, 340, 82, INK); p.t('ZB MART', 500, 102, 58, Y, 'center');
    for (const y of [420, 610]) p.l([90, y, 910, y]); const tee = (x, y, f) => p.l([x, y, x + 28, y - 14, x + 72, y - 14, x + 100, y, x + 120, y + 42, x + 92, y + 52, x + 88, y + 112, x + 12, y + 112, x + 8, y + 52, x - 20, y + 42], f); [B, P, M, O].forEach((f, i) => tee(130 + i * 205, 290, f)); for (let i = 0; i < 7; i++) p.r(110 + i * 116, 500 + (i % 3) * 22, 82, 110 - (i % 3) * 22, [Y, W, P, W, M, W, O][i]); },
  dreadnought(p) { p.c(170, 120, 62, Y); for (const [x, y] of [[420, 100], [760, 150]]) { p.g.beginPath(); p.g.arc(x, y, 34, 1.57, 4.71); p.g.arc(x + 45, y - 26, 44, 3.6, 6); p.g.arc(x + 100, y, 34, 4.71, 7.85); p.g.closePath(); p.g.fillStyle = W; p.g.fill(); p.g.stroke(); } },
  armsoftech(p) { floor(p); p.r(70, 70, 860, 500, INK, 20); p.g.strokeStyle = W; p.g.lineWidth = 4; for (let i = 0; i < 4; i++) p.l([110, 180 + i * 90, 560, 180 + i * 90]); p.g.lineWidth = 6; [180, 260, 140, 330, 240, 390].forEach((h, i) => p.r(125 + i * 74, 500 - h, 50, h, [M, Y, P, O, M, Y][i], 6)); p.g.strokeStyle = P; p.g.lineWidth = 9; p.l([150, 260, 224, 210, 298, 300, 372, 150, 446, 190, 530, 110]); p.g.strokeStyle = INK; p.g.lineWidth = 6; const s = (a, b, f) => { p.g.beginPath(); p.g.moveTo(760, 220); p.g.arc(760, 220, 105, a, b); p.g.closePath(); p.g.fillStyle = f; p.g.fill(); p.g.stroke(); }; s(0, 2.4, O); s(2.4, 4.4, M); s(4.4, 6.283, Y); p.c(760, 220, 45, INK); for (const [y, w] of [[380, 210], [425, 150], [470, 190]]) p.r(660, y, w, 22, W, 11); },
  nus(p) { floor(p); [[60, 250, 90], [170, 150, 80], [270, 330, 70], [640, 200, 100], [760, 290, 80], [860, 120, 80]].forEach(([x, y, w], i) => { p.r(x, y, w, 655 - y, i % 2 ? W : '#dff5c8', 4); for (let k = y + 30; k < 600; k += 46) p.l([x + 18, k, x + w - 18, k]); }); for (const x of [370, 460, 550]) p.r(x, 260, 34, 395, W, 4); p.g.beginPath(); p.g.moveTo(330, 262); p.g.quadraticCurveTo(480, 200, 640, 245); p.g.lineTo(600, 275); p.g.lineTo(345, 285); p.g.closePath(); p.g.fillStyle = O; p.g.fill(); p.g.stroke(); p.l([140, 90, 165, 70, 190, 90]); p.l([190, 90, 215, 70, 240, 90]);
    p.g.strokeStyle = O; const box = (x, y, w, h, s) => { p.g.lineWidth = 7; p.g.setLineDash([22, 12]); p.r(x, y, w, h, null, 2); p.g.setLineDash([]); p.g.fillStyle = O; p.g.fillRect(x - 3, y - 40, 24 + s.length * 17, 40); p.t(s, x + 10, y - 11, 27, W); }; box(118, 56, 142, 54, 'birds'); box(312, 190, 345, 110, 'rooftop garden'); box(848, 100, 106, 552, 'tower'); },
  zoho(p) { p.g.strokeStyle = '#7f8cff'; p.g.lineWidth = 5; const n = [[150, 170, 'Orders', M], [150, 470, 'Stock', Y], [500, 90, 'Shipping', P], [500, 540, 'Payments', O], [850, 170, 'Invoices', Y], [850, 470, 'Shops', M]]; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) p.l([n[i][0], n[i][1], n[j][0], n[j][1]]); n.forEach(([x, y, s, f]) => { p.g.strokeStyle = W; p.r(x - 95, y - 42, 190, 84, '#2b3170', 18); p.c(x - 62, y, 11, f); p.t(s, x - 38, y + 10, 29, W); }); for (let i = 0; i < 40; i++) { p.g.fillStyle = W; p.g.fillRect((i * 397) % 1000, (i * 211) % 640, 4, 4); } },
  kakikata(p) { floor(p); p.c(720, 190, 100, O); p.l([0, 655, 200, 300, 330, 450, 470, 240, 760, 655], W); p.l([470, 240, 420, 310, 460, 330, 490, 300, 530, 330], M); p.l([120, 655, 120, 330]); p.g.lineWidth = 6; const t = (x, y, s) => { p.r(x - 70 * s, y, 18 * s, 230 * s, O, 3); p.r(x + 52 * s, y, 18 * s, 230 * s, O, 3); p.r(x - 110 * s, y - 34 * s, 220 * s, 26 * s, O, 6); p.r(x - 88 * s, y + 24 * s, 176 * s, 18 * s, O, 3); }; t(850, 425, 1); t(600, 555, .43); for (let i = 0; i < 9; i++) p.c(300 + (i * 173) % 680, 60 + (i * 97) % 340, 9, P); },
  gym(p) { floor(p); p.r(60, 110, 300, 545, W); p.l([90, 600, 260, 140]); p.l([150, 620, 330, 200]); for (const y of [330, 470, 610]) { p.r(430, y, 500, 20, INK, 4); for (let i = 0; i < 4; i++) { const x = 460 + i * 122; p.r(x + 16, y - 42, 50, 14, W, 4); p.r(x, y - 66, 22, 62, [O, Y, P, B][(i + y) % 4], 6); p.r(x + 60, y - 66, 22, 62, [O, Y, P, B][(i + y) % 4], 6); } } p.r(500, 90, 360, 130, Y); p.t('ONE MORE', 680, 176, 62, INK, 'center'); },
  guard(p) { floor(p); [[40, B], [360, O], [680, P]].forEach(([x, f], i) => { p.r(x, 120, 285, 535, W); p.r(x, 120, 285, 74, f); p.r(x + 24, 225, 237, 200, '#e9fbf6'); p.r(x + 90, 460, 105, 195, f); p.t(['90% OFF', 'LAST ONE', 'FREE*'][i], x + 142, 338, 46, INK, 'center'); }); p.g.strokeStyle = '#e02d1b'; p.g.lineWidth = 12; p.l([66, 390, 292, 250]); p.a(502, 324, 108, 0, 6.283); p.l([706, 390, 936, 250]); },
  shelf(p) { floor(p); p.r(30, 50, 940, 605, '#e0a15a', 4); for (const y of [240, 440]) p.r(30, y, 940, 18, W, 0); for (const x of [340, 655]) p.r(x, 50, 16, 605, W, 0); for (let i = 0; i < 15; i++) { const x = 60 + (i % 5) * 185, y = [240, 440, 655][i / 5 | 0], h = 60 + (i * 37) % 70; p.r(x, y - h, 78 + (i * 29) % 40, h, [W, P, M, W, Y, O, W][i % 7], 5); } },
  bench(p) { floor(p); p.r(40, 60, 920, 440, W); for (let y = 95; y < 490; y += 42) for (let x = 75; x < 940; x += 42) { p.g.fillStyle = '#f7c7d2'; p.g.fillRect(x, y, 7, 7); } p.r(110, 120, 26, 190, O); p.r(78, 110, 90, 48, INK); p.l([240, 110, 268, 110, 262, 300, 246, 300], Y); p.r(236, 230, 36, 110, B, 12); p.a(360, 150, 34, .9, 5.4); p.l([378, 178, 400, 330]); p.g.lineWidth = 16; p.l([500, 120, 500, 250]); p.g.lineWidth = 6; p.gear(640, 200, 60, 10, M); p.gear(735, 255, 36, 8, Y); p.a(850, 200, 60, 0, 6.28); p.a(850, 200, 42, 0, 6.28); p.r(90, 380, 300, 90, '#fff2a8'); p.t('buy more M3 screws', 108, 434, 28); },
  break(p) { floor(p); p.r(40, 70, 330, 380, '#1d2152'); p.c(250, 170, 46, Y); p.c(272, 156, 42, '#1d2152'); for (let i = 0; i < 9; i++) { p.g.fillStyle = W; p.g.fillRect(70 + (i * 83) % 280, 95 + (i * 47) % 190, 6, 6); } p.l([40, 450, 110, 340, 170, 400, 240, 310, 370, 450], '#39418c'); p.l([205, 70, 205, 450]); p.r(440, 70, 190, 260, W); p.c(535, 180, 62, O); for (let i = 0; i < 5; i++) p.c(535 + Math.cos(i * 1.257) * 34, 180 + Math.sin(i * 1.257) * 34, 13, W); p.l([470, 290, 600, 290]); p.r(690, 60, 250, 160, INK); p.t('NOW', 815, 122, 44, Y, 'center'); p.t('SHOWING', 815, 176, 44, Y, 'center'); for (let i = 0; i < 9; i++) p.c(700 + i * 29, 232, 7, i % 2 ? W : Y); },
  notes(p) { floor(p); p.r(30, 40, 940, 560, '#e6b27a', 14); p.r(52, 62, 896, 516, '#f0c791', 6); for (let i = 0; i < 60; i++) { p.g.fillStyle = '#d9a468'; p.g.fillRect(70 + (i * 379) % 860, 80 + (i * 167) % 480, 8, 5); } p.g.strokeStyle = O; p.g.lineWidth = 4; p.l([120, 130, 420, 330, 700, 120, 880, 420]); p.l([200, 480, 420, 330, 640, 520]); p.g.strokeStyle = INK; },
  end(p) { p.g.strokeStyle = W; p.c(500, 330, 230); p.c(500, 330, 180); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; p.l([500 + Math.cos(a) * 250, 330 + Math.sin(a) * 250, 500 + Math.cos(a) * (i % 2 ? 275 : 300), 330 + Math.sin(a) * (i % 2 ? 275 : 300)]); } for (const [x, y, s] of [[110, 140, 1], [860, 110, .8], [840, 520, 1.1], [150, 500, .7]]) p.l([x, y, x + 90 * s, y - 34 * s, x + 40 * s, y + 40 * s, x + 32 * s, y + 10 * s, x, y], '#3d61e8'); },
};
/* the opening blueprint, drawn stroke by stroke as the page opens */
function blueprint(g, w, h, k, low) { /* `low` keeps the note clear of the menu on a phone */
  g.clearRect(0, 0, w, h); const s = w / 1500; g.save(); g.scale(s, s);
  const p = pen(g, 'rgba(255,255,255,.62)', 3), D = 1700, X = 750, Y0 = 572; g.setLineDash([D * k, D]);
  /* the robot as a study in proportion: a circle, a square, and a second pair of arms and legs */
  p.c(X, Y0, 206); p.c(X, Y0, 214); p.r(X - 182, Y0 - 178, 364, 322, null, 0);
  const limb = (x, y, a, parts) => { g.save(); g.translate(x, y); g.rotate(a); let at = 0; for (const [len, wide] of parts) { p.c(0, at, wide * .42); p.r(-wide / 2, at + 8, wide, len - 14, null, 9); at += len; } p.c(0, at + 3, 11); g.restore(); };
  for (const d of [-1, 1]) { for (const a of [1.95, 1.42]) limb(X + d * 60, 548, -d * a, [[78, 30], [92, 36]]); limb(X + d * 24, 640, -d * .55, [[62, 32], [74, 38]]); }
  for (const a of [.35, 2.75]) { p.a(X, Y0, 232, a - .3, a + .3); }
  /* the vehicle it will borrow from, and the parts waiting for it */
  g.save(); g.translate(975, 560); g.scale(.46, .46); g.translate(-1016, -510); g.lineWidth = 6; p.a(1330, 606, 46, -1.57, 1.57); p.l([1090, 560, 1120, 515, 1170, 515, 1180, 560]); p.r(1060, 560, 300, 92, null, 46); p.r(1120, 660, 90, 34, null, 12); p.l([1060, 606, 1020, 570, 1020, 642, 1060, 606]); g.restore();
  p.gear(1240, 330, 88, 14); p.gear(1378, 430, 54, 9); p.r(1210, 560, 150, 110, null, 16); p.r(1196, 590, 178, 18, null, 5); p.c(1290, 770, 44); p.c(1290, 770, 27);
  g.strokeStyle = '#ff8a4a'; g.lineWidth = 4; g.setLineDash(k < 1 ? [D * k, D] : [13, 9]); p.q(1000, 640, 930, 735, 802, 672); p.q(612, 312 + low, 640, 322 + low, 664, 372 + low);
  g.setLineDash([]); p.l([818, 688, 802, 672, 826, 672]); p.l([669, 350 + low, 664, 372 + low, 644, 361 + low]);
  if (k > .75) { g.globalAlpha = clamp((k - .75) * 4); const f = '#ffb48a', n = 'rgba(255,255,255,.8)'; p.t('borrow these', 1002, 690, 19, f); p.t('do not touch', low ? 536 : 584, 300 + low, 19, f); p.t('spare parts', 1226, 702, 19, n); p.t('1 : 1', 904, 742, 17, n); }
  g.restore(); g.globalAlpha = 1;
}

export function makePlaces(scene, { phone, still }) {
  const rooms = STOPS.map((s, i) => { const g = group(scene, i * SP); return { g, i, key: s.key, ticks: [], fold: group(scene, i * SP, -.02, -6.6) }; }), room = k => rooms.find(r => r.key === k), px = phone ? 760 : 1300;
  /* walls are drawn only when the visitor gets near them */
  rooms.forEach(r => { r.wall = () => { if (r.done) return; r.done = true; if (r.key === 'start') return;
    const m = board(9.4, 6.27, px, (g, w) => { g.scale(w / 1000, w / 1000); WALLS[r.key](pen(g)); }, true); m.position.set(r.key === 'dreadnought' ? .5 : 1.2, 3.14, 0); r.fold.add(m); };
    /* rooms open and fold away like a pop-up book */
    r.open = d => { const q = r.i && !still ? clamp((.93 - d) / .36) - 1 : 0, p = 1 + 2.1 * q * q * q + 1.1 * q * q; r.up = Math.max(.001, p); r.g.scale.y = r.up; r.fold.rotation.x = (p - 1) * 1.5; r.fold.visible = r.g.visible; }; });
  const S = phone ? .72 : 1, rx = v => phone ? v * .56 : v; /* rooms are narrower on a phone */
  const src = {};

  /* 0: blueprint */
  const sheet = board(18, 12, phone ? 1000 : 1700, null, true); sheet.position.set(0, 2.6, -1.6); room('start').g.add(sheet); let drawn = -1;
  const grid = board(42, 12, phone ? 1400 : 3000, (c, a) => { c.scale(a / 3500, a / 3500); for (let i = 0; i <= 140; i++) { c.lineWidth = i % 4 ? 1.5 : 2.5; c.strokeStyle = i % 4 ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.24)'; c.beginPath(); c.moveTo(i * 25, 0); c.lineTo(i * 25, 1000); c.moveTo(0, i * 25); c.lineTo(3500, i * 25); c.stroke(); } }, true); grid.position.set(0, 2.6, -1.62); room('start').g.add(grid); sheet.grid = grid;
  const drawSheet = k => { k = Math.round(k * 50) / 50; if (k !== drawn) { drawn = k; sheet.redraw((g, w, h) => blueprint(g, w, h, k, phone ? 52 : 0)); } };

  /* 1: shop counter with the cargo pack on it */
  { const g = group(room('zerobugs').g, rx(3), 0, -2.3); g.scale.setScalar(S); add(g, rbox(2.1, 1.1, 1, .1), W, [0, .55, 0]); add(g, rbox(2.3, .16, 1.15, .06), O, [0, 1.15, 0]); add(g, rbox(.5, .42, .5, .08), INK, [-.7, 1.45, 0]); add(g, rbox(.4, .22, .05, .03), M, [-.7, 1.5, .27], [0, 0, 0], REAL, 0); src.pack = group(g, .4, 1.75, 0); src.teach1 = group(g, -.7, 1.7, 0); bake(g); }

  /* 2: the tank and the underwater vehicle */
  const tank = room('dreadnought'), auv = group(tank.g), props = [], bubbles = [], pings = [], path = [];
  { const g = tank.g, w = 11, h = 4.4, back = board(w, h, px, (c, a, b) => { const q = c.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#3fb7e8'); q.addColorStop(1, '#134a9c'); c.fillStyle = q; c.fillRect(0, 0, a, b); c.scale(a / 1000, a / 1000); c.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(60 + i * 170, 0); c.lineTo(130 + i * 170, 0); c.lineTo(40 + i * 170, 400); c.lineTo(-60 + i * 170, 400); c.fill(); }
      const p = pen(c, INK, 5); p.l([0, 400, 0, 340, 90, 310, 180, 350, 300, 330, 420, 360, 560, 325, 700, 355, 830, 315, 1000, 350, 1000, 400], '#0f3a7d'); for (const [x, y, s, f] of [[180, 120, 1, O], [250, 165, .7, O], [690, 90, .9, Y], [860, 210, .8, P], [420, 230, .6, M]]) { p.l([x - 52 * s, y - 20 * s, x - 26 * s, y, x - 52 * s, y + 20 * s], f); p.g.beginPath(); p.g.ellipse(x, y, 34 * s, 20 * s, 0, 0, 7); p.g.fillStyle = f; p.g.fill(); p.g.stroke(); p.c(x + 16 * s, y - 4 * s, 3); } p.g.strokeStyle = '#2fbf8f'; p.g.lineWidth = 9; for (const x of [70, 340, 620, 900]) for (const d of [-14, 6, 24]) p.q(x + d, 370, x + d * 3 - 20, 310, x + d * 2, 250 + Math.abs(d)); });
    back.position.set(1, h / 2 - .35, -4.6); g.add(back);
    const front = new T.Mesh(new T.PlaneGeometry(w, h), flat('#5fd0f5', .2)); front.position.set(1, h / 2 - .35, -1.75); front.renderOrder = 3; g.add(front); const shine = new T.Mesh(new T.PlaneGeometry(.35, h * 1.05), flat('#ffffff', .16)); shine.position.set(-2.6, h / 2 - .3, -1.7); shine.rotation.z = -.35; shine.renderOrder = 4; g.add(shine);
    for (const x of [1 - w / 2, 1 + w / 2]) add(g, rbox(.2, h + .3, 3.1, .06), W, [x, h / 2 - .35, -3.2]); add(g, rbox(w + .3, .3, .22, .06), W, [1, -.35, -1.72]);
    const wg = new T.PlaneGeometry(w, .34, 60, 1), wave = new T.Mesh(wg, flat('#dff7ff')); wave.position.set(1, h - .42, -1.8); g.add(wave); const base = wg.attributes.position.array.slice();
    const rocks = [[5.6, 1.5], [3.9, 2.4]].map(([x, ht], i) => { const y = i ? 2.55 : ht / 2 - .3; add(g, rbox(.62, i ? 2.2 : 2.6, .8, .26), '#ff8fab', [rx(x), i ? 3.1 : .75, -3.1]); return x; });
    for (let i = 0; i < 26; i++) { const b = add(g, ball(.05 + (i % 4) * .025, 10), '#dff7ff', [0, 0, 0], [0, 0, 0], REAL, .015); bubbles.push([b, (i * 1.37) % 10 - 4, i * .618 % 1, i]); }
    /* the vehicle */
    auv.scale.setScalar(phone ? .66 : .98); const Z = add(auv, rbox(1.7, .72, .72, .35), Y); Z.name = 'hull'; add(auv, ball(.34), '#1d3fae', [-.78, 0, 0]); add(auv, ball(.1), W, [-1.02, .1, .14], [0, 0, 0], REAL, 0); add(auv, rbox(.5, .3, .24, .08), O, [.1, .44, 0]); add(auv, rbox(.42, .7, .1, .04), O, [.86, .1, 0]); add(auv, rbox(.38, .08, 1.15, .04), O, [.82, 0, 0]); add(auv, rbox(.62, .1, .05, .02), INK, [.15, .02, .36], [0, 0, 0], REAL, 0); add(auv, cyl(.2, .1), INK, [.2, 0, .48], [Math.PI / 2, 0, 0]); add(auv, cyl(.2, .1), INK, [.2, 0, -.48], [Math.PI / 2, 0, 0]);
    const tail = group(auv, 1.12, 0, 0); for (let i = 0; i < 3; i++) add(tail, rbox(.05, .56, .16, .02), W, [0, 0, 0], [i * 2.094, 0, 0], REAL, .015); props.push(tail);
    const beam = new T.Mesh(new T.ConeGeometry(.85, 2.6, 24, 1, true), flat('#fff6b8', .28, { side: T.DoubleSide })); beam.rotation.z = -Math.PI / 2; beam.position.set(-2.2, 0, 0); auv.add(beam);
    src.podL = group(auv, .2, 0, -.62); src.podR = group(auv, .2, 0, .62); src.sonar = group(auv, .1, .78, 0); src.teach2 = group(auv, -.6, .5, 0); bake(auv);
    for (let i = 0; i < 3; i++) { const m = new T.Mesh(ring(1, .025), flat('#ffffff', .8)); m.rotation.y = Math.PI / 2; g.add(m); pings.push(m); }
    const route = q => { const x = mix(8.4, 2.0, q), y = 1.95 + Math.exp(-((x - 5.6) ** 2) / .7) * .95 - Math.exp(-((x - 3.9) ** 2) / .6) * .95; return [rx(x), y]; };
    for (let i = 0; i < 26; i++) { const [x, y] = route(i / 25), d = add(g, ball(.045, 8), W, [x, y, -2.95], [0, 0, 0], REAL, 0); path.push([d, i / 25]); }
    tank.ticks.push((t, u) => { const q = ease(u, 1.42, 1.79), [x, y] = route(q), [x2, y2] = route(Math.min(1, q + .02)), gone = ease(u, 1.8, 2.1), up = ease(u, 1.72, 1.82);
      auv.position.set(x, y + up * .45 + (still ? 0 : Math.sin(t * 1.6) * .06) - ease(u, 2.4, 2.75) * .8, -3.1 + up * .7); auv.rotation.z = q < 1 ? clamp((y2 - y) * -2.2, -.5, .5) : 0; auv.rotation.z += gone * .1 * Math.sin(t * 1.1); auv.rotation.x = gone * .12; auv.rotation.y = -.16;
      props.forEach(p => p.rotation.x = u * 60 + t * 5); beam.visible = u < 2.4; path.forEach(([d, k]) => d.visible = k > q && u > 1.2);
      pings.forEach((m, i) => { const k = (t * .55 + i / 3) % 1; m.visible = u > 1.3 && u < 1.82 && !still; m.position.set(x - 1 - k * 1.4, y, -3); m.scale.setScalar(.2 + k * .8); m.material.opacity = (1 - k) * .8; });
      bubbles.forEach(([b, bx, o, i]) => { const k = (t * (.1 + (i % 5) * .02) + o) % 1; b.position.set(i < 9 ? x + 1.2 * S + (i % 3) * .1 + k * .7 : 1 + bx, i < 9 ? y + k * (3.6 - y) : -.2 + k * 3.9, -3.3 + (i % 3) * .6); });
      const a = wg.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, base[i * 3 + 1] * (i < a.count / 2 ? .6 : 1) + Math.sin(base[i * 3] * 2.1 + t * 2) * .06 + Math.sin(base[i * 3] * 3.7 - t * 1.4) * .03); a.needsUpdate = true; }); }

  /* 3: console with one dial missing */
  { const g = group(room('armsoftech').g, rx(3), 0, -2.2); g.scale.setScalar(S); add(g, rbox(2.1, 1.3, .9, .14), B, [0, .65, 0]); add(g, rbox(2.1, 1.3, .3, .1), B, [0, 1.85, -.25], [-.12, 0, 0]); for (const x of [-.68, .02]) { add(g, cyl(.27, .1), W, [x, 1.95, -.04], [Math.PI / 2 - .12, 0, 0]); const n = group(g, x, 1.9, .06); add(n, rbox(.05, .24, .03, .01), O, [0, .1, 0], [0, 0, 0], REAL, 0); room('armsoftech').ticks.push(t => n.rotation.z = Math.sin(t * (1.3 + x)) * 1.1); } src.gauge = group(g, .7, 1.95, .02); add(g, cyl(.24, .05), INK, [.7, 1.95, -.06], [Math.PI / 2 - .12, 0, 0]); for (let i = 0; i < 5; i++) { const b = add(g, ball(.08, 12), [O, Y, M, P, W][i], [-.7 + i * .34, 1.0, .46]); room('armsoftech').ticks.push(t => b.scale.setScalar(Math.sin(t * 3 + i * 1.7) > .2 ? 1.25 : .85)); } src.teach3 = group(g, 0, 2.5, 0); }

  /* 4: camera on a tripod */
  { const g = group(room('nus').g, rx(2.9), 0, -2); g.scale.setScalar(S); for (const a of [0, 2.1, 4.2]) add(g, rbox(.09, 1.9, .09, .03), INK, [Math.sin(a) * .34, .9, Math.cos(a) * .34], [-Math.cos(a) * .36, 0, Math.sin(a) * .36]); const c = group(g, 0, 2.1, 0); add(c, rbox(1.05, .72, .6, .12), O); add(c, rbox(.4, .2, .4, .06), INK, [-.15, .45, 0]); add(c, cyl(.3, .1), INK, [.1, 0, .32], [Math.PI / 2, 0, 0]); add(c, ball(.07, 12), '#e02d1b', [-.38, .2, .3], [0, 0, 0], REAL, 0); src.lens = group(c, .1, 0, .46); src.teach4 = group(c, 0, .6, 0); room('nus').ticks.push(t => c.rotation.y = -.35 + (still ? 0 : Math.sin(t * .8) * .18)); }

  /* 5: suit bay, with data running between the systems on the wall */
  { const g = room('zoho').g, dots = []; const pad = group(g, phone ? -.62 : -1, 0, 0); add(pad, cyl(1.5, .14), '#3a3d5c', [0, -.02, 0]); for (let i = 0; i < 16; i++) add(pad, rbox(.34, .05, .17, .02), i % 2 ? Y : INK, [Math.cos(i * .3927) * 1.32, .06, Math.sin(i * .3927) * 1.32], [0, -i * .3927 + 1.571, 0], REAL, 0); add(pad, ring(.72, .035), W, [0, .06, 0], [Math.PI / 2, 0, 0], REAL, 0); bake(pad); for (let i = 0; i < 14; i++) { const d = add(g, ball(.08, 10), [M, Y, P, O][i % 4], [0, 0, -6.4], [0, 0, 0], REAL, 0); dots.push(d); } const n = [[-2.2, 4.65], [-2.2, 1.85], [1.1, 5.4], [1.1, 1.2], [4.4, 4.65], [4.4, 1.85]];
    room('zoho').ticks.push((t, u) => { const on = ease(u, 4.7, 5.05); dots.forEach((d, i) => { const a = n[i % 6], b = n[(i * 5 + 1 + (i / 6 | 0)) % 6], k = (t * .3 + i * .31) % 1; d.position.set(mix(a[0], b[0], k), mix(a[1], b[1], k), -6.4); d.visible = on > i / 14 && a !== b; }); }); }

  /* finished projects, crates, certificates and articles: anything the arm can hand over */
  const things = ITEMS.map(it => { const g = group(scene), bits = [], bit = (o, fn) => { const b = group(g); fn(b); bits.push({ b, o: V(...o) }); }, th = { it, g, bits, home: V(), size: 1.3, big: 1.15, yaw: -.25, grip: V(0, 1, 0), lane: true, tick() {} };
    const peers = ITEMS.filter(x => x.stop === it.stop && x.kind === it.kind), n = peers.indexOf(it), at = it.stop * SP;
    if (it.kind === 'star') { th.home.set(at + rx(2.1), .55, -2.9); star(it.id, th, bit, still); }
    if (it.kind === 'crate') { const c = [O, B, P, M, W][n % 5], s = phone ? .4 : .58; th.lane = false; th.size = s; th.yaw = -.12; th.home.set(at + (phone ? .1 : .62) + (n % 5) * (phone ? .56 : .84), n < 5 ? 2.42 : 1.02, -3.4); th.grip.set(0, .5, 0);
      bit([0, -.42, 0], b => { add(b, rbox(1.24, 1.0, 1, .08), c, [0, .5, 0]); const f = iconBoard(it.icon, .74, CREAM); f.position.set(0, .5, .512); b.add(f); }); bit([0, .62, .3], b => { const q = group(b, 0, .5, 0); add(q, rbox(1, 1, .08, .04), W); const f = iconBoard(it.icon, .88); f.position.z = .046; q.add(f); q.scale.setScalar(.86); b.userData.grow = q; }); bit([1.0, .5, -.5], b => { add(b, rbox(1.36, .2, 1.1, .06), W, [0, 1.06, 0]); add(b, rbox(.4, .1, .1, .04), INK, [0, 1.19, 0]); }); }
    if (it.kind === 'cert') { th.lane = false; th.size = phone ? .46 : .66; th.big = 1.2; th.yaw = 0; th.home.set(at + (phone ? .25 : .95) + n * (phone ? .85 : 1.35), 3.75, -3.4); th.grip.set(0, .55, 0); bit([0, 0, -.1], b => add(b, rbox(1.6, 1.2, .1, .05), O, [0, .6, 0])); bit([0, 0, .15], b => { add(b, rbox(1.4, 1, .1, .03), CREAM, [0, .6, .02]); const f = iconBoard(it.icon, .62, CREAM); f.position.set(-.3, .62, .08); b.add(f); for (const [y, w] of [[.84, .5], [.68, .4], [.52, .46]]) add(b, rbox(w, .05, .02, .01), INK, [.36, y, .08], [0, 0, 0], REAL, 0); }); bit([.3, -.2, .3], b => { add(b, cyl(.17, .08), Y, [.5, .22, .12], [Math.PI / 2, 0, 0]); }); }
    if (it.kind === 'sheet') { const c = [Y, M, P, W, O, '#c9b8ff', '#bff0a0'][n], s = phone ? .5 : .74; th.lane = false; th.size = s; th.big = 1.5; th.yaw = 0; th.wob = (n % 2 ? 1 : -1) * (.03 + n % 3 * .025); const row = n < 4 ? 0 : 1; th.home.set(at + (phone ? -.02 : .42) + (row ? .5 + (n - 4) : n) * (phone ? .72 : 1.08), row ? 1.85 : 3.3, -4); th.grip.set(0, 1.42, 0);
      bit([0, 0, 0], () => {}); bit([0, 0, 0], b => { add(b, rbox(1.2, 1.55, .05, .02), CREAM, [0, .78, 0]); const f = iconBoard(it.icon, 1.0, c); f.position.set(0, .94, .03); b.add(f); for (const [y, w] of [[.32, .9], [.2, .62]]) add(b, rbox(w, .06, .02, .01), INK, [(w - 1) / 2, y, .035], [0, 0, 0], REAL, 0); }); bit([0, 0, 0], b => add(b, ball(.09, 12), '#e02d1b', [0, 1.46, .08])); }
    bake(g); g.traverse(o => o.userData.id = it.id); return th; });

  /* 10: the bench, one body shown at any stage */
  const bench = group(room('bench').g, rx(2.3), 0, -1.9), BL = newLook(), PAPER = new T.Color(B), NOTE = new T.Color('#ffe27a'), PENCIL = new T.Color('#4a4d6b'); BL.paper = { value: PAPER.clone() }; bench.scale.setScalar(phone ? .78 : 1.06);
  const note = add(bench, rbox(3.1, 3.7, .06, .03), B, [0, 1.8, -.75]); note.material = paint(B, REAL, 0, true); const big = group(bench), k2 = (g, c, pos, rot, p = big) => add(p, g, c, pos, rot, BL);
  for (const s of [-1, 1]) { k2(rbox(.36, .5, .4, .12), '#5c6184', [s * .36, .82, 0]); k2(ball(.17), Y, [s * .36, .55, 0]); k2(rbox(.42, .42, .46, .12), '#8fa3ff', [s * .37, .36, 0]); k2(rbox(.52, .2, .74, .09), INK, [s * .38, .1, .08]); k2(ball(.26), Y, [s * .88, 2.08, 0]); k2(rbox(.28, .5, .3, .1), '#5c6184', [s * .98, 1.72, 0]); k2(ball(.15), Y, [s * 1.0, 1.44, 0]); k2(rbox(.34, .46, .36, .12), '#8fa3ff', [s * 1.02, 1.17, 0]); k2(rbox(.26, .22, .28, .08), INK, [s * 1.02, .86, .03]); k2(rbox(.09, .66, .1, .03), O, [s * .42, 3.42, 0], [0, 0, -s * .3]); }
  k2(rbox(1.42, .95, .86, .22), '#8fa3ff', [0, 1.8, 0]); k2(rbox(.9, .4, .66, .12), '#5c6184', [0, 1.2, 0]); k2(rbox(.72, .42, .1, .05), W, [0, 1.92, .44]); k2(cyl(.16, .2), INK, [0, 2.36, 0]); k2(rbox(.92, .64, .78, .18), '#8fa3ff', [0, 2.76, 0]); k2(rbox(.72, .22, .12, .05), INK, [0, 2.8, .38]);
  bake(bench, note);
  const st = { z: 1, cut: 1.95, paint: 1, note: 0 };
  function showStage(stage, dt, t) { const q = still ? 1 : 1 - Math.exp(-dt * 6); st.z = mix(st.z, stage < 2 ? .03 : 1, q); st.cut = mix(st.cut, stage < 2 ? -.4 : stage === 2 ? (phone ? 1.5 : 2) : 4.8, q); st.paint = mix(st.paint, stage === 3 ? 0 : 1, q); st.note = mix(st.note, stage === 0 ? 1 : 0, q);
    big.scale.z = st.z; big.position.z = mix(-.6, .1, st.z); big.rotation.y = st.z * (-.3 + (stage === 4 && !still ? Math.sin(t * 1.2) * .3 : 0)); big.rotation.z = (1 - st.z) * st.note * .06; BL.cut.value = st.cut > 4.6 ? 99 : st.cut; BL.paint.value = st.paint; BL.paper.value.copy(PAPER).lerp(NOTE, st.note); BL.line.value.copy(WHITE).lerp(PENCIL, st.note); note.material.uniforms.uColor.value.copy(BL.paper.value); note.rotation.z = st.note * -.05; note.visible = stage < 3; }

  /* 11: break room shelf */
  const toys = {}; { const g = room('break').g, base = group(g, rx(2.7), 0, -2.6); base.scale.setScalar(S); add(base, rbox(3.5, .16, .9, .05), CREAM, [0, 1.55, 0]); add(base, rbox(3.5, .16, .9, .05), CREAM, [0, .3, 0]); for (const x of [-1.62, 1.62]) add(base, rbox(.16, 1.7, .8, .05), CREAM, [x, .75, 0]);
    const toy = (id, x, y, fn) => { const q = group(base, x, y, 0); fn(q); toys[id] = q; };
    toy('tamil', -1.15, 1.64, q => { add(q, rbox(.72, .32, .6, .06), '#a8551f', [0, .17, 0]); const d = add(q, cyl(.27, .05), INK, [0, .36, 0]); add(d, cyl(.09, .06), O, [0, .01, 0], [0, 0, 0], REAL, 0); add(q, cyl(.1, .75, .46), Y, [.12, .86, -.05], [.45, 0, -.5]); q.userData.spin = d; });
    toy('marvel', -.3, 1.64, q => { add(q, cyl(.3, .14), INK, [0, .07, 0]); add(q, ring(.27, .07), W, [0, .5, 0]); const c = new T.Mesh(ball(.17), flat('#c8f7ff')); c.position.set(0, .5, 0); q.add(c); for (let i = 0; i < 6; i++) add(q, rbox(.09, .12, .12, .02), Y, [Math.cos(i * 1.047) * .27, .5 + Math.sin(i * 1.047) * .27, .03], [0, 0, i * 1.047], REAL, .015); });
    toy('english', .52, 1.64, q => { add(q, rbox(.66, .5, .4, .08), INK, [0, .3, 0]); add(q, cyl(.12, .2), W, [-.42, .32, 0], [0, 0, Math.PI / 2]); q.userData.reels = [-.2, .22].map(x => { const e = group(q, x, .8, 0); add(e, cyl(.23, .08), W, [0, 0, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 3; i++) add(e, cyl(.055, .1), INK, [Math.cos(i * 2.094) * .12, Math.sin(i * 2.094) * .12, 0], [Math.PI / 2, 0, 0], REAL, 0); return e; }); });
    toy('rewind', 1.22, 1.64, q => { add(q, cyl(.2, .12), B, [0, .06, 0]); const e = group(q, 0, .5, 0); add(e, ring(.27, .05), M); add(e, ring(.15, .035, 4.4), P); add(e, rbox(.05, .24, .05, .02), W, [0, .08, 0]); q.userData.ring = e; });
    toy('anime', -.95, .38, q => { [[B, .7], [P, .62], [Y, .68], [M, .58]].forEach(([c, w], i) => add(q, rbox(w, .15, .5, .03), c, [(i % 2) * .05, .09 + i * .16, 0], [0, (i % 2) * .15, 0])); });
    const pen_ = group(base, .35, .38, 0); add(pen_, rbox(.44, .6, .4, .19), INK, [0, .3, 0]); add(pen_, rbox(.3, .42, .1, .1), W, [0, .26, .17], [0, 0, 0], REAL, 0); add(pen_, ball(.07, 10), O, [0, .43, .22]); for (const s of [-1, 1]) add(pen_, ball(.035, 8), W, [s * .09, .51, .2], [0, 0, 0], REAL, 0);
    add(base, cyl(.13, .3), W, [1.05, .53, 0]); add(base, ring(.09, .025), W, [1.22, .53, 0]);
    bake(base); toys.seat = group(g, phone ? -.55 : -.9, 0, -.12); add(toys.seat, rbox(1.5, .5, 1.0, .2), B, [0, .25, -.1]); add(toys.seat, rbox(1.6, 1.15, .34, .16), B, [0, .75, -.62]);
    let mood = null; toys.set = m => mood = m;
    room('break').ticks.push(t => { for (const k of ['anime', 'marvel', 'tamil', 'english', 'rewind']) { const on = mood === k && !still; toys[k].rotation.z = on ? Math.sin(t * 9) * .07 : 0; toys[k].scale.setScalar(on ? 1.14 + Math.sin(t * 9) * .03 : 1); } toys.tamil.userData.spin.rotation.y = t * 2; toys.english.userData.reels.forEach(e => e.rotation.z = t * 1.6); toys.rewind.userData.ring.rotation.z = -t * 1.2; }); }

  /* 12: the press */
  { const g = group(room('notes').g, rx(2.5), 0, -2.5); g.scale.setScalar(S); add(g, rbox(2.6, 1.0, 1, .14), B, [0, .5, 0]); add(g, rbox(2.2, .24, .7, .1), O, [0, 1.1, 0]); add(g, rbox(1.5, .1, .1, .03), INK, [0, .5, .52]); const roll = [-1, 1].map(s => add(g, cyl(.14, .1), W, [s * 1.05, .72, .52], [Math.PI / 2, 0, 0])); const marks = roll.map(r => add(r, rbox(.05, .11, .2, .01), O, [0, 0, 0], [0, 0, 0], REAL, 0)); const paper = group(g, 0, .47, .6), strip = add(paper, rbox(1.3, 1, .03, .01), CREAM, [0, -.5, 0]); const lines = []; for (let i = 0; i < 4; i++) lines.push(add(paper, rbox(i % 2 ? .7 : 1, .05, .02, .01), INK, [i % 2 ? -.15 : 0, 0, .02], [0, 0, 0], REAL, 0));
    room('notes').ticks.push((t, u) => { const L = .15 + ((u * 3.1 + (still ? 0 : t * .12)) % 1 + 1) % 1 * .75; strip.scale.y = L; strip.position.y = -L / 2; lines.forEach((l, i) => { l.position.y = -L + .12 + i * .15; l.visible = l.position.y < -.06; }); roll.forEach((r, i) => r.rotation.y = u * 9 + t * .5); }); }

  return { rooms, src, things, sheet, drawSheet, bench, showStage, toys, auv };
}

/* the three featured projects, each a machine doing the project's own job */
function star(id, th, bit, still) {
  const base = c => bit([0, -.45, 0], b => { add(b, rbox(1.7, .3, 1.1, .1), c, [0, .15, 0]); add(b, rbox(.3, .12, .06, .02), INK, [-.5, .16, .56], [0, 0, 0], REAL, 0); add(b, ball(.07, 12), W, [.55, .16, .56]); });
  if (id === 'kakikata') {
    base(P); th.grip.set(0, 2.1, -.12); let brush, paper, last = -1;
    const strokes = [[[.2, .36], [.8, .36], [.74, .8], [.6, .74]], [[.47, .12], [.46, .45], [.2, .86]]], all = strokes.flatMap(s => { const o = []; for (let k = 0; k < s.length - 1; k++) for (let j = 0; j < 22; j++) o.push([mix(s[k][0], s[k + 1][0], j / 22), mix(s[k][1], s[k + 1][1], j / 22), !o.length]); return o; });
    const clean = (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f3b7c4'; g.lineWidth = 3; g.setLineDash([10, 10]); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); g.setLineDash([]); };
    bit([-.15, .25, -.35], b => { add(b, rbox(1.55, 1.55, .16, .07), B, [0, 1.2, -.12]); paper = board(1.32, 1.32, 300, clean); paper.position.set(0, 1.2, -.03); b.add(paper); });
    bit([.35, .35, .5], b => { brush = group(b); add(brush, cyl(.05, .8), '#e0a15a', [.2, .42, .2], [.45, 0, -.45]); add(brush, cyl(.02, .22, .08), INK, [0, .06, .03], [.45, 0, -.45]); });
    th.tick = t => { const n = Math.floor(still ? all.length - 1 : (t * 26) % (all.length + 50)); if (n === last) return; last = n; const k = Math.min(n, all.length - 1);
      paper.redraw((g, w, h) => { clean(g, w, h); g.strokeStyle = INK; g.lineWidth = w * .085; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let j = 0; j <= k; j++) all[j][2] ? g.moveTo(all[j][0] * w, all[j][1] * h) : g.lineTo(all[j][0] * w, all[j][1] * h); g.stroke(); });
      brush.position.set((all[k][0] - .5) * 1.32, 1.2 + (.5 - all[k][1]) * 1.32, n > k ? .25 : .02); };
  } else if (id === 'gym-pose') {
    base(O); th.grip.set(-.55, 1.72, 0); let fore, dial, trunk, last;
    bit([-.35, .1, 0], b => { trunk = group(b, -.2, .42, 0); add(b, rbox(.5, .3, .4, .1), '#2b2e4a', [-.2, .42, 0]); add(trunk, rbox(.62, .62, .42, .18), CREAM, [0, .46, 0]); add(trunk, rbox(.55, .45, .42, .16), O, [0, 1.06, 0]); add(trunk, rbox(.38, .14, .06, .03), INK, [0, 1.08, .21], [0, 0, 0], REAL, 0); add(trunk, rbox(.17, .5, .2, .08), CREAM, [-.4, .44, 0], [0, 0, -.12]); add(trunk, ball(.15, 14), O, [.4, .68, .1]); add(trunk, rbox(.2, .42, .22, .09), CREAM, [.44, .46, .1]);
      fore = group(trunk, .44, .24, .1); add(fore, ball(.13, 14), O); add(fore, rbox(.18, .46, .2, .08), CREAM, [0, .26, 0]); add(fore, cyl(.05, .6), INK, [0, .54, 0], [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) add(fore, cyl(.2, .14), B, [0, .54, s * .27], [Math.PI / 2, 0, 0]); });
    bit([.5, .45, .1], b => { add(b, rbox(.74, .5, .14, .07), INK, [.55, 1.75, -.15]); add(b, cyl(.04, 1.3), INK, [.7, .85, -.2]); dial = board(.62, .38, 248, null); dial.position.set(.55, 1.75, -.06); b.add(dial); });
    th.tick = t => { const c = -Math.cos(t * 2), a = still ? 60 : 95 - (c * .8 + c * c * c * .2) * 50, d = Math.round(a / 3) * 3; fore.rotation.z = Math.PI + (180 - a) / 57.3; trunk.rotation.z = still ? 0 : Math.sin(t * 2) * .05; if (d === last) return; last = d;
      dial.redraw((g, w, h) => { g.fillStyle = M; g.fillRect(0, 0, w, h); g.fillStyle = INK; g.font = '900 100px "Zen Maru Gothic",sans-serif'; g.textAlign = 'center'; g.fillText(d + '°', w / 2 + 8, h * .74); }); };
  } else {
    base(Y); th.grip.set(-.35, 1.7, -.15); let eye, screen, last;
    bit([-.1, .1, -.35], b => { add(b, rbox(1.6, 1.15, .16, .08), INK, [0, 1, -.15]); screen = board(1.42, .97, 440, null); screen.position.set(0, 1, -.06); b.add(screen); });
    bit([.2, .5, .5], b => { eye = group(b, 0, 1.75, .25); add(eye, ball(.34), W); add(eye, ball(.19), B, [0, 0, .2]); add(eye, ball(.1), INK, [0, 0, .32], [0, 0, 0], REAL, 0); add(eye, ring(.36, .06), O, [0, 0, .02]); });
    th.tick = t => { const s = still ? 2 : Math.floor(t * .9) % 4; eye.rotation.set(.55 + Math.sin(t * 2.1) * .12, still ? .3 : Math.sin(t * 1.4) * .5, 0); if (s === last) return; last = s;
      screen.redraw((g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = Y; g.fillRect(24, 24, 150, 170); g.fillStyle = INK; g.font = '700 30px "Zen Maru Gothic",sans-serif'; g.fillText('Only 1 left!', 200, 60); g.fillText('00:59', 200, 120); g.fillStyle = M; g.fillRect(200, 146, 200, 48); g.fillStyle = '#c9cbdb'; for (const y of [220, 246, 272]) g.fillRect(24, y, y === 272 ? 240 : 376, 12);
        g.strokeStyle = g.fillStyle = '#e02d1b'; g.lineWidth = 7; if (s > 0) g.strokeRect(190, 24, 200, 52); if (s > 1) g.strokeRect(190, 84, 110, 50); if (s > 2) { g.save(); g.translate(300, 236); g.rotate(-.18); g.font = '900 60px "Zen Maru Gothic",sans-serif'; g.fillText('TRICK', -90, 20); g.strokeRect(-104, -36, 220, 74); g.restore(); } }); };
  }
}
