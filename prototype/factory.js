/* Runs the belt. Almost everything is worked out from one number, `u`, the place on the belt,
   so scrolling back plays the whole thing in reverse. */
import { T, V, add, bake, ball, board, clamp, cyl, ease, flat, ground, group, INK, mix, paint, rbox, REAL, ring, robotArm, Spring, WHITE } from './kit.js';
import { makeRobot, makeDrone } from './robot.js';
import { makePlaces, SP } from './places.js';
import { MOODS, STOPS } from './content.js';

/* what the robot's body does along the belt */
const KEYS = [[0, 'sketch'], [.4, 'sketch'], [.7, 'idle'], [1.66, 'idle'], [1.8, 'held'], [2.46, 'held'], [2.6, 'idle'], [4.46, 'idle'], [4.6, 'suit'], [5.14, 'suit'], [5.24, 'fly'], [5.7, 'fly'], [5.79, 'land'], [5.89, 'land'], [5.99, 'idle'],
  [9.8, 'idle'], [9.94, 'think'], [10.25, 'think'], [10.4, 'idle'], [10.72, 'idle'], [10.9, 'sit'], [11.25, 'sit'], [11.42, 'idle'], [12.7, 'idle'], [12.9, 'wave'], [99, 'wave']];
const MOOD_POSE = { anime: 'power', marvel: 'blast', tamil: 'shades', english: 'suave', rewind: 'show' };
const win = (u, a, b, c, d) => ease(u, a, b) * (1 - ease(u, c, d));

export function factory({ state, still, where, pick, secs, onFail }) {
  const canvas = document.querySelector('#c'), say = document.querySelector('#say'), veil = document.querySelector('#rewind'), cards = secs.map(s => s.querySelector('.card'));
  const R = new T.WebGLRenderer({ canvas, antialias: true }); R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 1, 80);
  let w = innerWidth, h = innerHeight, phone = w <= 760;
  const place = makePlaces(scene, { phone, still }), { rooms, src, things } = place, bot = makeRobot(scene), drone = makeDrone(scene);

  /* ---------- belts and rail ---------- */
  const o3 = new T.Object3D(), wide = phone ? 20 : 34;
  function belt(z, depth, y, color, rate, x0, x1) {
    const g = group(scene, 0, y, z), L = x1 - x0 || wide, frame = add(g, rbox(L, .5, depth, .1), color, [x0 ? (x0 + x1) / 2 : 0, -.42, 0]); const n = Math.ceil(L / .62), rn = Math.ceil(L / 1.24), ln = Math.ceil(L / 4.5) + 1;
    const inst = (geo, c, k) => { const m = new T.InstancedMesh(geo, paint(c), k); m.frustumCulled = false; g.add(m); return m; };
    const slats = inst(rbox(.54, .14, depth * .94, .05), '#3a3d5c', n), rolls = inst(cyl(.17, .08), '#ffffff', rn), marks = inst(rbox(.05, .22, .1, .02), color === '#ff6b1a' ? INK : '#ffc928', rn), legs = inst(rbox(.24, 3, .24, .05), color, ln);
    return x => { g.visible = !x0 || (x > x0 - 9 && x < x1 + 9); if (!g.visible) return; const d = x * rate, left = x0 || x - L / 2; if (!x0) frame.position.x = x;
      const s = x0 ? ((d % .62) + .62) % .62 : 0; for (let i = 0; i < n; i++) { o3.position.set(left + i * .62 + s, -.09, 0); o3.rotation.set(0, 0, 0); o3.updateMatrix(); slats.setMatrixAt(i, o3.matrix); }
      const r0 = Math.ceil(left / 1.24) * 1.24; for (let i = 0; i < rn; i++) { o3.position.set(r0 + i * 1.24, -.42, depth / 2 + .05); o3.rotation.set(Math.PI / 2, 0, 0); o3.updateMatrix(); rolls.setMatrixAt(i, o3.matrix); o3.position.z += .03; o3.rotation.set(0, 0, -d * 2); o3.updateMatrix(); marks.setMatrixAt(i, o3.matrix); }
      const l0 = Math.floor(left / 4.5) * 4.5 + 2; for (let i = 0; i < ln; i++) { o3.position.set(phone ? 0 : l0 + i * 4.5, phone ? -99 : -2.1, depth / 2 - .3); o3.rotation.set(0, 0, 0); o3.updateMatrix(); legs.setMatrixAt(i, o3.matrix); }
      for (const m of [slats, rolls, marks, legs]) m.instanceMatrix.needsUpdate = true; }; }
  const belts = [belt(0, 2.2, 0, '#ff6b1a', 1), belt(-2.9, 2, .55, '#2448c9', .3, 5.62 * SP, 8.62 * SP)];
  const rail = add(scene, rbox(wide, .2, .5, .05), '#ffffff', [0, 6.42, -1.2]);
  const shadow = new T.Mesh(new T.CircleGeometry(.95, 32), flat('#17182b', .32)); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .005; scene.add(shadow);

  /* ---------- the arms ---------- */
  const fitL = robotArm(scene, '#ffc928', 2.7), fitR = robotArm(scene, '#ff6b1a', 2.7), giver = robotArm(scene, '#2448c9', 3.5), plotter = robotArm(scene, '#ffc928', 2.6, { tool: 'pen' });
  const welders = [3, 5].flatMap(s => [-1, 1].map(d => ({ s, d, arm: robotArm(scene, d > 0 ? '#ffc928' : '#8fe0cb', 1.15, { mount: 'floor', tool: 'torch', thick: .7 }) })));
  const hoist = group(scene), piston = add(hoist, cyl(.13, 1), '#ffffff'), clampM = group(hoist); add(clampM, rbox(1.0, .28, .4, .1), INK); for (const s of [-1, 1]) add(clampM, rbox(.2, .5, .5, .07), '#ffc928', [s * .46, -.24, .1]); add(hoist, rbox(1.2, .34, .8, .1), INK, [0, 6.2, -.72]);

  /* ---------- parts that travel from a room to the robot ---------- */
  src.podL.rotation.y = src.podR.rotation.y = Math.PI / 2; src.teach5 = group(rooms[5].g, 1.1, 4.6, -5.8);
  const props = [], pod = g => { add(g, cyl(.25, .62, .21), '#2448c9', [0, 0, 0], [Math.PI / 2, 0, 0]); add(g, ring(.25, .06), '#ffffff', [0, 0, .3]); add(g, rbox(.12, .3, .3, .04), '#ff6b1a', [0, 0, 0], [0, 0, 0], REAL, .02); const p = group(g, 0, 0, .3); for (let i = 0; i < 3; i++) add(p, rbox(.09, .4, .03, .01), '#ffc928', [0, 0, 0], [0, 0, i * 1.047], REAL, .012); props.push(p); };
  const fly = (at, dst, a, b, arm, grab, make) => { const g = group(scene); make(g); bake(g); return { g, src: src[at], dst: bot.sockets[dst], a, b, arm, grab, was: null }; };
  let needle, lens, lids;
  const flyers = [
    fly('pack', 'pack', .5, .9, 1, .55, g => { add(g, rbox(1.4, 1.1, .56, .12), '#e0a15a'); add(g, rbox(1.46, .16, .62, .05), '#ff6b1a', [0, .32, 0]); add(g, rbox(.5, .4, .4, .06), '#8fe0cb', [.3, .74, 0], [0, .3, 0]); add(g, rbox(.4, .54, .4, .06), '#ff8fab', [-.32, .8, 0]); for (const s of [-1, 1]) add(g, rbox(.14, .5, .12, .05), '#2448c9', [s * .42, -.2, -.3]); }),
    fly('podL', 'podL', 1.8, 1.97, 0, .3, pod), fly('podR', 'podR', 1.92, 2.09, 1, .3, pod),
    fly('sonar', 'sonar', 2.07, 2.24, 'drone', .4, g => { add(g, cyl(.05, .24), INK, [0, -.02, 0]); add(g, cyl(.32, .09), '#8fe0cb', [0, .24, .03], [1.25, 0, .25]); add(g, cyl(.18, .09), '#ffffff', [0, .25, .07], [1.25, 0, .25]); add(g, ball(.075), '#ff6b1a', [.01, .28, .16]); }),
    fly('gauge', 'gauge', 2.62, 2.93, 0, .3, g => { add(g, cyl(.31, .1), '#ffffff', [0, 0, .02], [Math.PI / 2, 0, 0]); add(g, ring(.3, .045), '#ffc928', [0, 0, .06]); for (const [s, c] of [[-1, '#8fe0cb'], [1, '#ff6b1a']]) add(g, rbox(.09, .16, .02, .01), c, [s * .16, .05, .08], [0, 0, -s * .7], REAL, 0); needle = group(g, 0, -.06, .1); add(needle, rbox(.045, .25, .02, .01), INK, [0, .1, 0], [0, 0, 0], REAL, 0); }),
    fly('lens', 'lens', 3.62, 3.93, 1, .32, o => { const g = lens = group(o); g.scale.setScalar(.74); add(g, cyl(.27, .17), '#2448c9', [0, 0, 0], [Math.PI / 2, 0, 0]); add(g, ring(.27, .04), '#ffffff', [0, 0, .08]); add(g, cyl(.19, .1), INK, [0, 0, .1], [Math.PI / 2, 0, 0]); add(g, ball(.085), '#8fe0cb', [0, 0, .13], [0, 0, 0], REAL, 0); add(g, ball(.035), '#ffffff', [.08, .09, .17], [0, 0, 0], REAL, 0); add(g, rbox(.3, .08, .08, .03), INK, [.4, 0, -.05]);
      lids = [0, Math.PI].map(r => { const q = group(g, 0, 0, .19), m = new T.Mesh(new T.CircleGeometry(.215, 24, 0, Math.PI), flat('#2448c9')); m.rotation.z = r; q.add(m); return q; }); })];

  /* ---------- small effects ---------- */
  const N = 80, sparks = new T.InstancedMesh(rbox(.09, .09, .09, .02), flat('#fff1a6'), N), sp = Array.from({ length: N }, () => ({ l: 0, p: V(), v: V() })); sparks.frustumCulled = false; scene.add(sparks); let si = 0;
  const burst = (p, n, f = 3) => { if (still) return; for (let i = 0; i < n; i++) { const q = sp[si++ % N]; q.l = .35 + Math.random() * .4; q.p.copy(p); q.v.set((Math.random() - .5) * f, Math.random() * f * .9, (Math.random() - .3) * f); } };
  const bits = Array.from({ length: 20 }, (_, i) => { const m = new T.Mesh(rbox(.11, .11, .11, .02), flat(['#ffffff', '#ff6b1a', '#2448c9'][i % 3])); scene.add(m); return m; });
  const dial = board(4.6, 4.6, 640, (g, c) => { g.translate(c / 2, c / 2); g.lineCap = 'round'; const rnd = i => Math.sin(i * 12.9898) * 43758.5453 % 1; for (const [r, col, lw, k] of [[290, '#7dffbf', 9, 1], [262, '#ff5fae', 6, 2], [180, '#7dffbf', 6, 3], [212, '#ffffff', 4, 4]]) for (let q = 0; q < 2; q++) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let a = 0; a <= 60; a++) { const t = a / 60 * 6.1 + q * 2 + k, e = r + rnd(a + k * 70 + q * 9) * 7; g.lineTo(Math.cos(t) * e, Math.sin(t) * e); } g.stroke(); }
    g.strokeStyle = '#ffffff'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.lineWidth = i % 3 ? 7 : 15; g.beginPath(); g.moveTo(Math.cos(a) * 232, Math.sin(a) * 232); g.lineTo(Math.cos(a) * 252, Math.sin(a) * 252); g.stroke(); } g.lineWidth = 12; g.strokeStyle = '#ff5fae'; for (const s of [0, Math.PI]) { g.beginPath(); g.moveTo(Math.cos(s + .5) * 150, Math.sin(s + .5) * 150); g.lineTo(Math.cos(s + .3) * 128, Math.sin(s + .3) * 128); g.lineTo(Math.cos(s + .22) * 165, Math.sin(s + .22) * 165); g.stroke(); } }, true); dial.material.opacity = 0; scene.add(dial);
  const hand = group(bot.arms[0].hand, 0, -.25, .1), gadget = add(hand, ring(.2, .045), '#8fe0cb'); add(gadget, rbox(.05, .3, .05, .02), '#ff5fae', [0, .05, 0]); hand.traverse(m => m.layers.enable(1));
  const ghosts = ['#7dffbf', '#ff5fae', '#ffffff'].map((c, i) => flat(c, .5 - i * .12, { depthWrite: true })); const ghostly = m => m.material?.side !== T.BackSide && m.layers.enable(1); bot.g.traverse(ghostly); flyers.forEach(f => f.g.traverse(ghostly)); if (phone) ghosts.length = 1;
  /* what each break-room mood puts behind the robot */
  const burst2 = board(7, 7, 700, null, true), title = board(2.7, 1.5, 540, null, true); for (const m of [burst2, title]) { m.visible = false; scene.add(m); }
  const wedge = (g, a, w, r0, r1) => { g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a - w) * r1, Math.sin(a - w) * r1); g.lineTo(Math.cos(a + w) * r1, Math.sin(a + w) * r1); g.closePath(); g.fill(); };
  const BURSTS = {
    anime(g) { for (let i = 0; i < 64; i++) { g.fillStyle = i % 3 ? '#ffffff' : INK; wedge(g, i * .0982 + Math.sin(i * 7) * .03, .012 + (i * 37 % 10) * .0026, 150 + (i * 53) % 70, 345); } },
    marvel(g) { for (const [r, q, c] of [[345, 235, INK], [328, 226, '#e8362b'], [262, 178, '#ffc928']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 28; i++) { const a = i * .2244, d = i % 2 ? q : r - (i * 29 % 5) * 8; g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.closePath(); g.fill(); } g.fillStyle = '#ff9d2b'; for (let y = -200; y < 200; y += 20) for (let x = -200 + (y / 20 & 1) * 10; x < 200; x += 20) if (Math.hypot(x, y) < 172) { g.beginPath(); g.arc(x, y, 3 + (y + 200) / 90, 0, 7); g.fill(); } },
    tamil(g) { for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? '#ffc928' : '#d9262e'; wedge(g, i * .2618, .131, 0, 335); } g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 335, 0, 7); g.stroke(); g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(0, 0, 165, 0, 7); g.fill(); g.stroke(); } };
  const drawTitle = () => title.redraw((g, a, b) => { g.clearRect(0, 0, a, b); g.save(); g.translate(a / 2, b / 2); g.rotate(-.09); g.font = '800 170px "Baloo Thambi 2",sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; for (const [c, l, d] of [[INK, 40, 8], ['#ffffff', 22, 0]]) { g.strokeStyle = c; g.lineWidth = l; g.strokeText('மாஸ்!', d, 58 + d); } g.fillStyle = '#d9262e'; g.fillText('மாஸ்!', 0, 58); g.restore(); });
  document.fonts?.load('800 100px "Baloo Thambi 2"', 'மாஸ்').then(drawTitle, drawTitle);
  /* skills the robot picked up earlier turn up again later */
  const pings = [0, 1, 2].map(() => { const m = new T.Mesh(new T.RingGeometry(.92, 1, 40), flat('#e02d1b', .8)); m.visible = false; scene.add(m); return m; });
  const spot = board(2.9, 3.2, 580, (g, a, b) => { g.strokeStyle = g.fillStyle = '#ff6b1a'; g.lineWidth = 14; g.setLineDash([44, 24]); g.strokeRect(12, 66, a - 24, b - 78); g.fillRect(a - 335, 6, 330, 62); g.fillStyle = '#fff'; g.font = '900 38px "Zen Maru Gothic",sans-serif'; g.fillText('good form', a - 300, 50); }, true); spot.visible = false; scene.add(spot);

  /* ---------- framing ---------- */
  function size() { w = innerWidth; h = innerHeight; phone = w <= 760; R.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 2)); R.setSize(w, h, false); cam.aspect = w / h; if (phone) cam.setViewOffset(w, h, 0, h * .2, w, h); else cam.setViewOffset(w, h, -w * .19, 0, w, h); cam.updateProjectionMatrix(); }
  addEventListener('resize', size); size();
  const ptr = { x: 0, y: 0 }; addEventListener('pointermove', e => { ptr.x = e.clientX / w * 2 - 1; ptr.y = e.clientY / h * 2 - 1; }, { passive: true });
  const ray = new T.Raycaster(), under = e => { if (state.open || e.target.closest('button,a,.card,aside,dialog,input,label,nav')) return; ray.setFromCamera(new T.Vector2(e.clientX / w * 2 - 1, 1 - e.clientY / h * 2), cam); if (u < .3) return ray.intersectObject(bot.g, true).length ? 'robot' : null; return ray.intersectObjects(things.filter(m => m.g.visible).map(m => m.g), true)[0]?.object.userData.id; };
  let pointed = null, moved = null, oops = 0; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') moved = e; }, { passive: true });
  document.addEventListener('click', e => { const id = under(e); if (id === 'robot') { if (!still && oops <= 0) { oops = 4.4; start = null; bot.kick(5); } } else if (id) pick(id); });

  const plates = bot.suit; plates.forEach(q => q.side = Math.sign(q.from.x));
  const G = STOPS.map(s => new T.Color(s.ground)), LAST = STOPS.length - 1, a = V(), b = V(), aim = V(), hold = V(), headAt = V(), dst = V(), qa = new T.Quaternion(), qb = new T.Quaternion(), sa = V(), sb = V();
  const yaw = new Spring(0, 26, 9), camZ = new Spring(0, 14, 7), camX = new Spring(0, 30, 10), shades = new Spring(0, 90, 11);
  let expr = 'open', u = where(), prev = performance.now(), start = null, vel = 0, rw = 0, lift = 0, held = null, wound = 0, residue = 0, slow = 0, lens2 = 1, mood0 = null, taught = 0, teacher = 0, cheer = 0, sayNow = '', wasLand = u > 5.79, blinkAt = 2;

  function frame(now) {
    const raw = (now - prev) / 1000, dt = clamp(raw, 0, .05), t = now / 1000; prev = now; start ??= t;
    if (raw > 0 && raw < .25) { slow = mix(slow, raw, .03); if (slow > .026 && R.getPixelRatio() > 1 && t > 4) { R.setPixelRatio(Math.max(1, R.getPixelRatio() - .5)); R.setSize(w, h, false); slow = .016; } } /* a slow device gets fewer pixels, not fewer frames */
    if (moved) { const id = under(moved); moved = null; if (id !== pointed) { pointed = id; document.body.style.cursor = id ? 'pointer' : ''; } } oops -= dt;
    const goal = still ? Math.round(where()) : where(), u0 = u; u = still ? goal : u + (goal - u) * (1 - Math.exp(-dt * 7)); if (Math.abs(goal - u) < 1e-4) u = goal;
    vel = mix(vel, dt ? clamp((u - u0) / dt, -9, 9) : 0, .25); const x = u * SP, i = Math.min(Math.floor(u), LAST - 1), f = u - i, near = Math.round(u), mood = near === 11 && Math.abs(u - 11) < .4 ? state.mood : null;

    /* the colour of the room */
    const gt = ease(f, .3, .72); ground.copy(G[i]).lerp(G[i + 1], gt);
    if (i === 0) gt < .5 ? ground.copy(G[0]).lerp(WHITE, gt * 2) : ground.copy(WHITE).lerp(G[1], gt * 2 - 1); /* blue to yellow would pass through mud */
    bot.look.line.value.copy(WHITE).lerp(G[0], i === 0 ? ease(gt, .15, .4) : 1); R.setClearColor(ground);
    if (!still) cards.forEach((c, n) => { c.style.opacity = 1 - ease(Math.abs(u - n), phone ? .08 : .22, phone ? .24 : .42); });
    rooms.forEach(r => { const d = Math.abs(u - r.i); r.g.visible = r.i ? d < .93 : d < .8; if (d < 1.4) r.wall(); r.open(r.i === 5 && u > 5 ? d * 1.18 : d); if (r.i === 11 && state.mood === 'tamil') r.fold.visible = false; if (d < .93) r.ticks.forEach(k => k(t, u)); });

    /* going backwards winds time back */
    const back = still ? 0 : mood === 'rewind' ? .85 : clamp((-vel - .12) * 2.2); rw = mix(rw, back, 1 - Math.exp(-dt * (back > rw ? 9 : 3.2))); if (rw < .004) rw = 0; if (rw > .5 && !mood) wound += dt; else if (rw < .1 && wound) { if (wound > .9) residue = 2.6; wound = 0; } residue = vel > .3 ? 0 : residue - dt;
    if (mood !== mood0) { mood0 = mood; const f = BURSTS[mood]; burst2.visible = !!f; burst2.k = 0; title.visible = mood === 'tamil'; if (f) burst2.redraw((g, c) => { g.clearRect(0, 0, c, c); g.save(); g.translate(c / 2, c / 2); f(g); g.restore(); }); if (mood === 'tamil' && !still) { yaw.v = 5.6; yaw.d = 0; burst(V(bot.g.position.x, .1, .4), 26, 5); } }

    /* ---------- the robot ---------- */
    const intro = still ? 1 : clamp((t - start - .3) / 3), drawn = u > .1 ? 1 : intro, depth = mix(.03, 1, ease(u, .1, .42)), solid = ease(u, .26, .78);
    bot.look.top.value = drawn >= 1 ? 99 : mix(-.1, 3.95, drawn); bot.look.cut.value = solid >= 1 ? 99 : solid <= 0 ? -99 : mix(-.1, 3.9, solid);
    place.drawSheet(u > .1 ? 1 : intro); place.sheet.material.opacity = 1 - ease(u, .22, .6); place.sheet.visible = place.sheet.grid.visible = u < .65; place.sheet.grid.material.opacity = place.sheet.material.opacity;
    const side = ease(u, .3, .9) * (phone ? .62 : 1) * (1 - ease(u, 12.5, 12.95)) + (phone ? clamp(1 - Math.abs(u - 9) * 2.5) * .5 + clamp(1 - Math.abs(u - 12) * 2.5) * .6 + (state.open?.kind === 'star' ? .5 : 0) : 0), lift2 = win(u, 1.7, 1.82, 2.46, 2.6), lift5 = ease(u, 4.5, 4.63), aloft = u > 5.14;
    let y = lift2 * .85; if (u > 4.4) y = aloft ? (u < 5.55 ? mix(.85, 1.75, ease(u, 5.14, 5.42)) : 1.75 * (1 - clamp((u - 5.55) / .24) ** 2)) : lift5 * .85;
    const air = win(u, 5.14, 5.2, 5.7, 5.78), hover = mood === 'marvel' ? .55 : 0; if (!still) y += (air + hover) * Math.sin(t * 3.1) * .07 + (lift2 + (aloft ? 0 : lift5)) * Math.sin(t * 1.3) * .03; y += hover * .6;
    bot.g.position.set(x - side + (still ? 0 : air * Math.sin(t * 1.7) * .1), Math.max(0, y) + (still ? 0 : Math.abs(Math.sin(x * 2.2)) * .02 * clamp(Math.abs(vel) * 2)), mood ? .35 : 0);
    let k = 1; while (KEYS[k][0] <= u) k++; const [u1, p1] = KEYS[k - 1], [u2, p2] = KEYS[k]; bot.pose(p1, p2, ease(u, u1, u2)); if (mood) bot.pose(MOOD_POSE[mood], MOOD_POSE[mood], 0); if (state.open) bot.pose('show', 'show', 0);
    const item = state.open && things.find(m => m.it === state.open);
    const turnTo = state.open ? .75 : u < .5 ? -.0 : air > .3 ? .85 : rw > .3 && !mood ? -.75 : near > 5 && near < 11 ? .12 : lift5 > .5 && u < 5.2 ? 0 : -.3; if (still) yaw.v = turnTo; else yaw.to(turnTo * ease(u, .1, .5), dt); bot.g.rotation.y = yaw.v; bot.g.scale.set(1, 1, depth);
    bot.dress(ease(u, 4.62, 5.06) * .92 + (u >= 5.06 ? .08 : 0)); bot.burn(Math.max(air, hover, win(u, 5.08, 5.16, 5.16, 5.3) * .5), t, still);
    bot.palm.visible = mood === 'marvel'; bot.palm.scale.setScalar(1 + Math.sin(t * 12) * .15);
    shades.to(mood === 'tamil' ? 1 : 0, dt); bot.shades.visible = shades.v > .03; bot.shades.scale.setScalar(clamp(shades.v, .01, 1.1)); bot.shades.position.y = .6 + (1 - shades.v) * 1.1; bot.shades.rotation.z = (1 - shades.v) * 6.28;
    hand.visible = rw > .05; hand.scale.setScalar(rw); gadget.rotation.y = -t * 9;
    bot.g.updateMatrixWorld(true); bot.head.getWorldPosition(headAt); headAt.y += .56;

    /* ---------- parts moving across ---------- */
    let focus = null; const job = [null, null, null]; place.auv.updateWorldMatrix(true, true); src.lens.updateWorldMatrix(true, false);
    flyers.forEach(q => { const c = ease(u, q.a, q.b), sit = Math.abs(u - (q.b + .1)) < 2.2 || u > q.b; q.g.visible = sit; if (!sit) return;
      q.src.getWorldPosition(a); q.dst.getWorldPosition(b); q.src.getWorldQuaternion(qa); q.dst.getWorldQuaternion(qb); q.src.getWorldScale(sa); q.dst.getWorldScale(sb);
      q.g.position.copy(a).lerp(b, c); const arc = Math.sin(c * Math.PI); q.g.position.y += arc * (q.arm === 'drone' ? 1.2 : .75); q.g.position.z += arc * .9; q.g.quaternion.copy(qa).slerp(qb, c); q.g.scale.copy(sa).lerp(sb, c);
      const done = c >= 1; if (q.was !== null && q.was !== done) { bot.kick(done ? -2.6 : 1.8); burst(b, 12); if (done) cheer = 1.3; } q.was = done;
      if (u > q.a - .16 && u < q.b + .12) { const n = q.arm === 'drone' ? 2 : q.arm; if (!job[n]) job[n] = { q, c, come: ease(u, q.a - .16, q.a - .01) * (1 - ease(u, q.b, q.b + .12)) }; if (c > 0 && c < 1) focus = q.g.position; } });
    if (shades.v > .7) flyers[5].g.visible = false; /* the sunglasses go where the camera eye was */
    { const squint = expr === 'happy' || expr === 'star' ? 'h' : expr === 'fierce' ? 'f' : expr === 'sleep' ? 's' : '', q = lens2 = mix(lens2, expr === 'wow' ? 1.18 : 1, .2); lens.scale.setScalar(.74 * q); lids[0].visible = squint === 'f' || squint === 's'; lids[1].visible = squint === 'h' || squint === 's'; lids[0].position.y = squint === 'f' ? .03 : 0; lids[0].rotation.z = squint === 'f' ? -.38 : 0; lids[1].position.y = squint === 'h' ? -.03 : 0; }
    needle.rotation.z = Math.sin(t * 1.7) * .7 + vel * .1; props.forEach((p, n) => p.rotation.z = u * 40 + t * (air ? 30 : 4));

    /* ---------- arms: they fit parts, dress the robot, or wait and watch ---------- */
    const bx = bot.g.position.x, by = bot.g.position.y, busy = win(u, 4.6, 4.66, 5.04, 5.12), follow = still ? 1 : 1 - Math.exp(-dt * 14);
    const kit = ease(u, 4.62, 5.06) * .92 + (u >= 5.06 ? .08 : 0); plates.forEach(q => { q.c = clamp((kit - q.a) / .34); const on = q.c >= 1; if (q.was !== undefined && q.was !== on && u < 5.4) { q.p.getWorldPosition(b); burst(b, 7, 2.6); bot.kick(on ? -1.1 : .7); } q.was = on; });
    [fitL, fitR].forEach((arm, n) => { const s = n ? 1 : -1, j = job[n]; arm.root.visible = u > .3 && u < 5.75; aim.set(bx + s * 2.0 + Math.sin(t * .8 + n * 2) * .12, 4.75 + Math.sin(t * 1.1 + n) * .1 + ease(u, 5.12, 5.4) * 2, -.3);
      let grab = 0; if (busy > .02) { /* guide whichever plate on this side is closest to its place */
        const q = plates.filter(q => (q.side === s || !q.side) && q.c > 0 && q.c < 1).sort((m, k) => k.c - m.c)[0]; if (q) { q.p.getWorldPosition(a); a.y += .42; a.z += .1; a.x += q.side ? 0 : s * .55; grab = 1; } else a.set(bx + s * 1.5, by + 2.9, .3); aim.lerp(a, busy); }
      if (j) { a.copy(j.q.g.position); a.y += j.q.grab + .25; aim.lerp(a, j.come); }
      a.set(bx + s * 1.75, 6.05, -1.2); arm.reach(a, aim, { close: j ? j.come : grab, bend: s, follow: j && j.c > 0 ? 1 : follow }); });
    welders.forEach(({ s, d, arm }) => { const v = Math.abs(u - s) < .93; arm.root.visible = v; arm.root.scale.y = rooms[s].up; if (!v) return; const on = 1 - ease(Math.abs(u - s), .16, .32), sx = s * SP - (phone ? .62 : 1); a.set(sx + d * (phone ? 1.05 : 1.5), .12, -1.25); aim.set(sx + d * 1.6, 1.5, -1.0).lerp(b.set(bx + d * .95, by + .95 + Math.sin(t * 2 + d) * .22, -.1), on); arm.reach(a, aim, { bend: d, follow, tilt: d * .9 }); if (!still && on > .8 && Math.sin(t * 2.3 + d) > .35 && Math.random() < .3) burst(arm.tip, 2, 2.2); });
    plotter.root.visible = u < .55; { const pd = drawn < 1, py = bot.look.top.value; aim.set(pd ? Math.sin(drawn * 46) * .85 : 2.35 + Math.sin(t * .9) * .1, pd ? py + .72 : 4.1 + Math.sin(t * 1.3) * .12, .35); aim.y += ease(u, .1, .45) * 4; a.set(phone ? 1.5 : 1.9, 6.05 + ease(u, .2, .5) * 2, -1.0); plotter.reach(a, aim, { bend: 1, follow: pd ? .6 : follow }); }
    const up = Math.max(win(u, 1.58, 1.7, 2.6, 2.72), win(u, 4.38, 4.5, 5.12, 5.18)); hoist.visible = up > .01; if (hoist.visible) { hoist.position.x = bx; const cy = mix(5.9, by + 3.62, up); clampM.position.set(0, cy, -.2); piston.position.set(0, (6.2 + cy) / 2, -.5); piston.scale.y = Math.max(.05, 6.2 - cy); }

    /* ---------- lessons: data runs from the room into the robot ---------- */
    const lesson = [1, 2, 3, 4, 5].find(s => u > s - (s === 2 ? .02 : .13) && u < s + (s === 2 ? .46 : .3)) || 0; if (lesson !== teacher) { teacher = lesson; taught = 0; } if (lesson) { const was = taught; taught = still ? 1 : Math.min(1, taught + dt * .3); if (was < 1 && taught >= 1) cheer = 1.6; }
    const learning = lesson && taught < 1; if (lesson) src['teach' + lesson].getWorldPosition(a);
    bits.forEach((m, n) => { const q = (t * .55 + n / bits.length) % 1; m.visible = !!learning && taught > .02 && taught < .97; if (!m.visible) return; const v = 1 - q; m.position.set(a.x * v * v + 2 * v * q * (a.x + headAt.x) / 2 + headAt.x * q * q, a.y * v * v + 2 * v * q * (Math.max(a.y, headAt.y) + 1.3) + (headAt.y + .3) * q * q, a.z * v * v + 2 * v * q * .9 + .2 * q * q); m.rotation.set(t * 3 + n, t * 2, 0); m.scale.setScalar(.6 + Math.sin(q * Math.PI) * .7); });

    /* ---------- the arm that hands things over; the same movement backwards puts them back ---------- */
    if (state.open && held !== state.open && lift < .03) { held = state.open; lift = 0; } const wanted = state.open && held === state.open; if (still) held = state.open || held;
    lift = still ? (state.open ? 1 : 0) : clamp(lift + (wanted ? dt / 1.35 : state.open ? -dt * 2.2 : -dt)); const got = ease(lift, 0, .3), carry = ease(lift, .28, .8), apart = ease(lift, .7, 1);
    let tgt = null; const star = held?.kind === 'star'; hold.set(x + (phone ? (star ? .72 : .7) : 1.35), phone ? (star ? 1.75 : 1.95) : 1.3, 4.2);
    things.forEach(m => { const hx = m.home.x + (m.lane ? (x - m.it.stop * SP) * .3 : 0), mine = held === m.it && lift > 0, up = rooms[m.it.stop].up; m.g.visible = mine || Math.abs(u - m.it.stop) < .93; if (!m.g.visible) return;
      m.g.position.set(hx, m.home.y, m.home.z); m.pop = mix(m.pop || 0, pointed === m.it.id ? 1 : 0, 1 - Math.exp(-dt * 12)); m.g.scale.set(m.size, m.size * up, m.size).multiplyScalar(1 + m.pop * .1); m.g.position.y = m.home.y * up + m.pop * .07; m.g.rotation.set(0, m.yaw, m.wob || 0);
      if (mine) { tgt = m; const e = m.it.kind === 'sheet' || m.it.kind === 'cert' ? .12 : .32; m.g.position.lerp(hold, carry); m.g.position.y += Math.sin(carry * Math.PI) * .8; m.g.scale.setScalar(mix(m.size, m.big * (phone ? (star ? .62 : .86) : 1), carry)); m.g.rotation.y = mix(m.yaw, (still ? .15 : Math.sin(t * .6) * e), carry); m.g.rotation.z = mix(m.wob || 0, 0, carry); }
      m.bits.forEach((q, n) => { q.b.position.copy(q.o).multiplyScalar(mine ? apart : 0); if (q.b.userData.grow) q.b.userData.grow.scale.setScalar(mix(.84, 1, mine ? apart : 0)); });
      if (mine && m.it.parts) { const q = m.bits[[1, 2, 0][state.active]]; q.b.position.addScaledVector(q.o, apart * .55); } m.tick(t); });
    giver.root.visible = u > 5.75; if (tgt) { tgt.g.updateMatrixWorld(true); tgt.bits[1].b.localToWorld(aim.copy(tgt.grip)); aim.y += .3; b.set(x + 2.5, 5.1, -.6); if (got < 1) aim.lerpVectors(b, aim, got); a.set(mix(x + 1.6, tgt.g.position.x + 1.5, got), 6.05, -1.2); giver.reach(a, aim, { close: got, follow: got >= 1 ? 1 : .4 }); focus = tgt.g.position; }
    else { aim.set(x + (phone ? 1.6 : 2.6) + Math.sin(t * .9) * .2, 5.05 + (1 - ease(u, 5.8, 6)) * 2.5 + (mood === 'tamil' ? 3 : 0), -.6); a.set(x + 1.3, 6.05, -1.2); giver.reach(a, aim, { follow }); }

    /* ---------- the drone keeps the robot company ---------- */
    drone.g.visible = u > .35; { const j = job[2]; a.set(bx + (phone ? 1.15 : 2.0), by + 3.7, .5); if (air > .2) a.set(bx - 1.9, by + 2.6, .6); else if (u > 5.7) a.set(bx - (phone ? 1.4 : 1.75), (phone ? 3.1 : 3.9) + (phone && (near === 9 || near === 12) ? 4 : 0), .3); if (item) a.set(x + (phone ? -.4 : -.9), 4.3, 1); if (j) { b.copy(j.q.g.position); b.y += .72; a.lerp(b, j.come); } a.y += (1 - ease(u, .4, .8)) * 4; if (j && j.c > 0) drone.g.position.copy(a); a.x += vel * SP * .27; /* cancels the lag of its spring */ drone.update(dt, t, a, still); a.x -= vel * SP * .27; if (j && j.c > 0 && j.c < 1) drone.g.position.copy(b); drone.g.scale.setScalar(phone ? .7 : .85); }

    /* ---------- face and gaze ---------- */
    let gx = ptr.x, gy = ptr.y; if (focus) { gx = clamp((focus.x - headAt.x) / 2.4, -1, 1); gy = clamp((headAt.y - focus.y) / 2.4, -1, 1); } if (mood === 'english') gx = -.8; if (u < .8) gx = gy = 0;
    cheer = Math.max(0, cheer - dt); if (t > blinkAt + .13) blinkAt = t + 1.4 + Math.random() * 3.2; const napping = near === 11 && !mood && u > 10.85 && u < 11.3;
    expr = mood ? { anime: 'star', marvel: 'fierce', tamil: 'happy', english: 'open', rewind: 'wow' }[mood] : napping ? 'sleep' : rw > .35 || residue > 0 || (oops > 0 && u > .3) ? 'wow' : learning && taught > .02 ? 'load' : cheer > 0 ? 'happy' : (u > 5.1 && u < 5.85) || busy > .5 ? 'fierce' : focus && !item ? 'wow' : near === 13 ? 'happy' : u < .95 ? 'sleep' : 'open';
    bot.showFace(bot.look.cut.value > 3.6); bot.face(expr, !still && t > blinkAt && expr === 'open', gx, gy, taught); bot.bulb.material.uniforms.uColor.value.set(learning ? (Math.sin(t * 14) > 0 ? '#8fe0cb' : '#2448c9') : Math.sin(t * 3) > .4 ? '#ffc928' : '#ff6b1a');
    bot.update(dt, t, { speed: vel * 2, gx, gy, alive: ease(u, .5, .9), wave: ease(u, 12.7, 12.95) * (still ? 0 : 1), still });
    const landed = u > 5.79; if (landed !== wasLand) { wasLand = landed; if (landed) { bot.kick(4.5); burst(a.set(bx, .1, .5), 34, 6); } }

    /* ---------- effects ---------- */
    shadow.position.set(bx, .005, 0); shadow.scale.set(1 - by * .22, .62 - by * .12, 1); shadow.material.opacity = .32 * (1 - by * .3) * ease(u, .3, .6);
    sp.forEach((q, n) => { if (q.l > 0) { q.l -= dt; q.v.y -= 9 * dt; q.p.addScaledVector(q.v, dt); } o3.position.copy(q.p); o3.rotation.set(n, t * 9, 0); o3.scale.setScalar(q.l > 0 ? Math.min(1, q.l * 4) : 0); o3.updateMatrix(); sparks.setMatrixAt(n, o3.matrix); }); o3.scale.setScalar(1); sparks.instanceMatrix.needsUpdate = true;
    if (burst2.visible) { burst2.k = still ? 1 : Math.min(1, burst2.k + dt * 2.4); const q = burst2.k - 1, s = 1 + 2.4 * q * q * q + 1.4 * q * q; burst2.position.set(bx, 2.35, -3.4); burst2.scale.setScalar(Math.max(.01, s) * (phone ? .72 : .98)); burst2.rotation.z = still ? 0 : mood === 'tamil' ? t * .12 : mood === 'anime' ? Math.floor(t * 12) * 1.7 : Math.sin(t * 2) * .04; title.position.set(bx + (phone ? 1.35 : 2.3), phone ? 4.15 : 4.2, .4); title.scale.setScalar(Math.max(.01, s) * (phone ? .62 : 1)); }
    pings.forEach((m, n) => { const q = (t * .5 + n / 3) % 1; m.visible = !still && !state.open && u > 7.75 && u < 8.25; if (m.visible) { bot.sockets.sonar.getWorldPosition(m.position); m.position.z += .25; m.scale.setScalar(.35 + q * 1.5); m.material.opacity = (1 - q) * .8; } });
    spot.visible = Math.abs(u - 7) < .22 && !state.open; if (spot.visible) spot.position.set(7 * SP + (phone ? 1.32 : 2.15) + (u - 7) * SP * .3, phone ? 1.9 : 2.1, -1.9); if (phone) spot.scale.setScalar(.74);
    dial.visible = rw > .01; dial.position.set(bx, by + 1.95, -1.0); dial.rotation.z = mood === 'rewind' ? t * 1.6 : u * 9; dial.material.opacity = rw * .95; dial.scale.setScalar((phone ? .84 : 1.2) * (.8 + rw * .2)); veil.style.opacity = rw * .8;
    place.showStage(state.stage, dt, t); place.toys.set(mood); place.toys.seat.visible = !mood;
    belts.forEach(f => f(x)); rail.position.x = x;

    /* ---------- camera ---------- */
    const far = lift2 * 1.1 + (u > 4.4 ? lift5 * (1 - ease(u, 5.75, 5.95)) * 1.3 : 0); if (still) camZ.v = far; else camZ.to(far, dt); camX.to(clamp(vel * .5, -.7, .7), dt);
    cam.position.set(x + (still ? 0 : camX.v), 3.3 + camZ.v * .22 + ptr.y * -.12, (phone ? 18.5 : 13) + camZ.v); cam.lookAt(x + (still ? 0 : camX.v * .7), 2.35 + camZ.v * .28, 0);

    /* ---------- speech ---------- */
    const line = oops > 0 && u < .3 ? 'Hey! Now they have to start over.' : rw > .5 && !mood ? 'Rewinding…' : residue > 0 ? "Didn't we just do this?" : mood ? MOODS.find(m => m.id === mood).say : learning ? `Learning: ${STOPS[lesson].learn}` : STOPS[near].say; if (line !== sayNow) { sayNow = line; say.textContent = line; }
    cam.updateMatrixWorld(); a.set(bx + (phone ? -.4 : -.2) - (near === 9 || near === 12 ? .55 : mood === 'tamil' ? 1 : 0), headAt.y + (phone ? .95 : 1.1), 0).project(cam); const sx = clamp((a.x + 1) / 2 * w, 10, w - say.offsetWidth - 10), sy = (1 - a.y) / 2 * h - say.offsetHeight;
    say.style.transform = `translate(${sx}px,${Math.max(sy, 64)}px)`; say.style.opacity = rw > .5 || (Math.abs(u - near) < .2 && (near > 0 || drawn >= 1 || oops > 0)) ? 1 : 0;

    R.clear(); R.render(scene, cam);
    /* afterimages of where the robot was a moment ago */
    if (rw > .03) { const px = bot.g.position.x; cam.layers.set(1); ghosts.forEach((m, n) => { m.opacity = (.55 - n * .14) * rw; bot.g.position.x = px + (n + 1) * .5 * rw; const kx = bot.g.position.x - px; flyers.forEach(q => q.was && (q.g.position.x += kx, q.g.position.z -= .3 * (n + 1))); bot.g.position.z -= .3; scene.overrideMaterial = m; R.render(scene, cam); flyers.forEach(q => q.was && (q.g.position.x -= kx, q.g.position.z += .3 * (n + 1))); }); scene.overrideMaterial = null; cam.layers.set(0); bot.g.position.x = px; }
  }
  R.setAnimationLoop(t => { if (document.hidden) { prev = t; return; } try { frame(t); } catch (e) { R.setAnimationLoop(null); console.error(e); onFail(e); } });
}
