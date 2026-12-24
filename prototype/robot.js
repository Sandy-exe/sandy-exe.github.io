/* The robot, its poses, its face, the suit, and its small drone. */
import { T, V, add, bake, ball, board, clamp, cyl, ease, flat, group, INK, mix, newLook, rbox, REAL, ring, Spring } from './kit.js';

const W = '#fffdf4', O = '#ff6b1a', D = '#2b2e4a', M = '#8fe0cb', B = '#2448c9';

/* arms: [forward, outward, elbow]   legs: [forward, knee]   all in radians */
export const POSES = {
  sketch: { aL: [0, .22, .1], aR: [0, .22, .1], lL: [0, 0], lR: [0, 0], y: 0, lean: 0, head: 0 },
  idle: { aL: [.05, .2, .45], aR: [.05, .2, .45], lL: [0, 0], lR: [0, 0], y: 0, lean: 0, head: 0 },
  held: { aL: [0, 1.25, .15], aR: [0, 1.25, .15], lL: [.12, .3], lR: [-.08, .22], y: 0, lean: 0, head: .1 },
  suit: { aL: [.1, 1.05, .25], aR: [.1, 1.05, .25], lL: [0, .05], lR: [0, .05], y: 0, lean: -.04, head: -.12 },
  fly: { aL: [-.45, .55, .2], aR: [-.45, .55, .2], lL: [-.25, .35], lR: [-.45, .6], y: 0, lean: .34, head: -.3 },
  land: { aL: [-.9, .9, .2], aR: [.75, .1, .1], lL: [1.35, 1.75], lR: [-.35, 1.5], y: -.5, lean: .5, head: -.35 },
  wave: { aL: [.05, .25, .5], aR: [0, 2.35, .5], lL: [0, 0], lR: [0, 0], y: 0, lean: 0, head: 0 },
  show: { aL: [.05, .2, .5], aR: [.75, .75, .3], lL: [0, 0], lR: [0, 0], y: 0, lean: 0, head: 0 },
  think: { aL: [.5, .05, 1.1], aR: [1, -.05, 1.9], lL: [0, 0], lR: [0, 0], y: 0, lean: .03, head: .08 },
  sit: { aL: [.5, .3, .5], aR: [.5, .3, .5], lL: [1.45, 1.4], lR: [1.45, 1.4], y: -.42, lean: -.12, head: 0 },
  blast: { aL: [.1, .35, .5], aR: [1.5, .05, .05], lL: [-.2, .1], lR: [.25, .1], y: -.03, lean: 0, head: 0 },
  power: { aL: [.5, .75, 1.5], aR: [.5, .75, 1.5], lL: [.1, .3], lR: [-.1, .3], y: -.09, lean: -.1, head: -.25 },
  shades: { aL: [0, .3, .3], aR: [1.55, .1, 1.75], lL: [0, 0], lR: [.1, .1], y: 0, lean: -.05, head: 0 },
  suave: { aL: [-.1, .3, .9], aR: [.6, .15, 1.5], lL: [0, 0], lR: [.1, .15], y: 0, lean: 0, head: -.05 },
};
const flatten = p => [...p.aL, ...p.aR, ...p.lL, ...p.lR, p.y, p.lean, p.head];
for (const k in POSES) POSES[k] = flatten(POSES[k]);

export function makeRobot(scene) {
  const look = newLook(), g = group(scene), r = (p, geo, c, pos, rot, ink) => add(p, geo, c, pos, rot, look, ink);
  const body = group(g), pelvis = group(body, 0, .98, 0);
  r(pelvis, rbox(.86, .34, .62, .14), D); r(pelvis, rbox(.5, .16, .66, .06), O, [0, .02, 0]);
  const legs = [-1, 1].map(s => {
    const hip = group(pelvis, s * .29, -.08, 0); r(hip, ball(.17), O); r(hip, rbox(.27, .4, .32, .11), W, [0, -.2, 0]);
    const knee = group(hip, 0, -.4, 0); r(knee, ball(.145), D); r(knee, rbox(.34, .36, .4, .13), W, [0, -.2, .01]); r(knee, rbox(.18, .12, .05, .02), O, [0, -.12, .21], [0, 0, 0], .015);
    const foot = group(knee, 0, -.41, .02); r(foot, rbox(.42, .2, .64, .09), O, [0, 0, .1]); r(foot, rbox(.44, .08, .68, .03), D, [0, -.09, .1]);
    return { hip, knee, foot }; });
  const chest = group(pelvis, 0, .16, 0); r(chest, cyl(.26, .2), D, [0, .06, 0]);
  r(chest, rbox(1.22, .92, .84, .26), W, [0, .56, 0]); r(chest, rbox(1.0, .2, .7, .09), O, [0, .13, 0]);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) r(chest, rbox(.16, .035, .04, .015), D, [s * .42, .3 + i * .075, .415], [0, 0, 0], 0);
  r(chest, cyl(.19, .16), D, [0, 1.06, 0]); r(chest, ring(.24, .05), O, [0, 1.03, 0], [Math.PI / 2, 0, 0]);
  const arms = [-1, 1].map(s => {
    const sh = group(chest, s * .72, .82, 0); r(sh, ball(.2), O); r(sh, rbox(.23, .4, .26, .1), W, [0, -.27, 0]);
    const el = group(sh, 0, -.5, 0); r(el, ball(.13), D); r(el, rbox(.29, .4, .32, .12), W, [0, -.25, 0]); r(el, cyl(.13, .07), O, [0, -.47, 0]);
    const hand = group(el, 0, -.6, 0); r(hand, rbox(.25, .2, .27, .08), D); for (let i = 0; i < 3; i++) r(hand, rbox(.075, .17, .1, .035), D, [0, -.15, (i - 1) * .1], [0, 0, 0], .02); r(hand, rbox(.09, .16, .1, .035), D, [-s * .13, -.05, .1], [0, 0, -s * .5], .02);
    return { sh, el, hand }; });
  const head = group(chest, 0, 1.14, 0), hc = .56;
  r(head, rbox(1.62, 1.08, 1.06, .34), W, [0, hc, 0]); r(head, rbox(1.3, .76, .14, .06), D, [0, hc - .02, .5]);
  for (const s of [-1, 1]) { r(head, cyl(.22, .14), O, [s * .84, hc, 0], [0, 0, Math.PI / 2]); r(head, cyl(.12, .18), D, [s * .86, hc, 0], [0, 0, Math.PI / 2]); }
  r(head, cyl(.035, .3), D, [.42, hc + .66, 0]); const bulb = r(head, ball(.1), O, [.42, hc + .85, 0]); bulb.material = bulb.material.clone(); Object.assign(bulb.material.uniforms, look);
  const sketchEyes = [-1, 1].map(s => r(head, rbox(.2, .3, .05, .02), M, [s * .3, hc, .585], [0, 0, 0], .018));

  /* the face is a little screen */
  const face = board(1.16, .62, 348, null); face.position.set(0, hc - .02, .576); head.add(face); let shown = '';
  function setFace(mood, blink, gx, gy, progress) {
    gx = Math.round(gx * 5) / 5; gy = Math.round(gy * 5) / 5; const key = [mood, blink, gx, gy, Math.round(progress * 24)].join(); if (key === shown) return; shown = key;
    face.redraw((c, w, h) => {
      c.fillStyle = D; c.fillRect(0, 0, w, h); c.fillStyle = c.strokeStyle = M; c.lineWidth = 15; c.lineCap = c.lineJoin = 'round';
      const cy = h * (mood === 'load' ? .36 : .48) + gy * 14; for (const s of [-1, 1]) { const x = w / 2 + s * 88 + gx * 22;
        c.beginPath();
        if (blink || mood === 'sleep') { c.moveTo(x - 24, cy + 6); c.lineTo(x + 24, cy + 6); c.stroke(); }
        else if (mood === 'happy') { c.moveTo(x - 28, cy + 14); c.quadraticCurveTo(x, cy - 34, x + 28, cy + 14); c.stroke(); }
        else if (mood === 'wow') { c.arc(x, cy, 32, 0, 7); c.fill(); c.fillStyle = D; c.beginPath(); c.arc(x + 8, cy - 8, 10, 0, 7); c.fill(); c.fillStyle = M; }
        else if (mood === 'star') { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 - 1.57, q = i % 2 ? 13 : 44; c.lineTo(x + Math.cos(a) * q, cy + Math.sin(a) * q); } c.closePath(); c.fill(); }
        else if (mood === 'fierce') { c.moveTo(x - 30, cy + s * 16 - 6); c.lineTo(x + 30, cy - s * 16 - 6); c.lineTo(x + 26, cy + 26); c.lineTo(x - 26, cy + 26); c.closePath(); c.fill(); }
        else { c.roundRect(x - 23, cy - 34, 46, 68, 20); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 8, cy - 16, 8, 0, 7); c.fill(); c.fillStyle = M; } }
      if (mood === 'load') { c.lineWidth = 5; c.strokeRect(60, h - 54, w - 120, 28); c.fillRect(68, h - 46, (w - 136) * progress, 12); }
      if (mood === 'happy' || mood === 'star') { c.lineWidth = 12; c.beginPath(); c.arc(w / 2 - 12 + gx * 16, cy + 30, 25, .2, 2.94); c.stroke(); }
      if (mood === 'fierce') { c.lineWidth = 11; c.beginPath(); c.moveTo(w / 2 - 30 + gx * 16, cy + 56); c.lineTo(w / 2 + 8 + gx * 16, cy + 50); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(w * .62, 0); c.lineTo(w * .8, 0); c.lineTo(w * .55, h); c.lineTo(w * .37, h); c.fill(); }); }

  /* sockets: places where parts get fitted */
  const at = (p, x, y, z) => group(p, x, y, z);
  const sockets = { pack: at(chest, 0, .62, -.68), podL: at(pelvis, -.62, .02, -.06), podR: at(pelvis, .62, .02, -.06), gauge: at(chest, 0, .62, .43), lens: at(head, .33, hc, .62), sonar: at(head, -.5, hc + .56, 0), crown: at(head, 0, hc, .5) };

  /* the suit: each plate has a joint to sit on and a direction it flies in from */
  const suit = []; const P = '#ff6b1a', Y = '#ffc928';
  const plate = (parent, home, from, a, make) => { const p = group(parent); make(p); suit.push({ p, home: V(...home), from: V(...from), a }); };
  legs.forEach((l, i) => { const s = i ? 1 : -1;
    plate(l.knee, [0, -.2, .05], [s * 2.6, -.6, 1.2], .0, p => { add(p, rbox(.42, .4, .46, .14), B); add(p, rbox(.2, .3, .08, .03), Y, [0, 0, .24], [0, 0, 0], REAL, .02); });
    plate(l.hip, [0, -.2, .06], [s * 2.8, .2, .8], .1, p => { add(p, rbox(.35, .3, .38, .12), P); }); });
  arms.forEach((m, i) => { const s = i ? 1 : -1;
    plate(m.el, [0, -.25, 0], [s * 2.4, 1.6, 1], .2, p => { add(p, rbox(.38, .42, .4, .14), B); add(p, rbox(.08, .3, .22, .03), Y, [s * .2, 0, 0], [0, 0, 0], REAL, .02); });
    plate(m.sh, [s * .04, .04, 0], [s * 2, 2.6, .4], .3, p => { add(p, rbox(.52, .36, .56, .17), P); add(p, rbox(.34, .1, .6, .04), Y, [0, .12, 0]); }); });
  for (const s of [-1, 1]) plate(chest, [s * .34, .62, .4], [s * 3, .3, 1.6], .42, p => { add(p, rbox(.46, .62, .16, .08), B); add(p, rbox(.24, .08, .06, .03), Y, [0, .18, .09], [0, 0, 0], REAL, .02); });
  plate(head, [0, hc + .5, .02], [0, 3, 1.4], .56, p => { add(p, rbox(1.3, .24, 1.1, .11), B); add(p, rbox(.26, .34, 1.16, .1), Y, [0, .06, 0]); for (const s of [-1, 1]) add(p, rbox(.12, .5, .3, .05), P, [s * .74, .02, .1], [0, 0, -s * .16]); });

  /* thruster flames */
  const flames = []; const flame = (p, x, y, z, k) => { const f = group(p, x, y, z); f.add(new T.Mesh(new T.ConeGeometry(.17, .9, 16), flat('#ff6b1a', .95))); const i = new T.Mesh(new T.ConeGeometry(.1, .6, 16), flat('#fff3b0')); i.position.set(0, .1, .06); f.add(i); f.children.forEach(m => { m.rotation.x = Math.PI; }); flames.push({ f, k }); };
  legs.forEach(l => flame(l.foot, 0, -.6, .08, 1)); arms.forEach(m => flame(m.hand, 0, -.65, 0, .7));
  const palm = new T.Mesh(ball(.14), flat('#fffbe0')); palm.position.set(0, -.28, 0); arms[1].hand.add(palm);

  /* break-room props */
  const shades = group(head, 0, hc + .02, .7); for (const s of [-1, 1]) { add(shades, rbox(.56, .36, .06, .1), INK, [s * .31, 0, 0], [0, 0, 0], REAL, .02); add(shades, rbox(.2, .05, .02, .01), '#ffffff', [s * .31 - .08, .06, .04], [0, 0, .5], REAL, 0); } add(shades, rbox(.2, .06, .06, .02), INK, [0, .06, 0], [0, 0, 0], REAL, .015);

  /* movement */
  const now = POSES.sketch.map(v => new Spring(v, 70, 13)), lag = new Spring(0, 60, 7), squash = new Spring(0, 260, 13), turn = new Spring(0, 40, 11), nod = new Spring(0, 40, 11), tmp = POSES.idle.slice();
  bake(g, bulb, ...sketchEyes);
  return { g, look, sockets, chest, head, pelvis, body, legs, arms, bulb, palm, shades, suit, kick: f => { squash.d += f; },
    pose(a, b, t) { for (let i = 0; i < tmp.length; i++) tmp[i] = mix(POSES[a][i], POSES[b][i], t); },
    face: setFace, showFace(on) { face.visible = on; sketchEyes.forEach(e => e.visible = !on); },
    update(dt, t, { speed = 0, gx = 0, gy = 0, alive = 1, wave = 0, still = false }) {
      const p = tmp.map((v, i) => still ? (now[i].v = v) : now[i].to(v, dt)), L = still ? 0 : lag.to(clamp(speed * .055, -.3, .3), dt), sq = still ? 0 : clamp(squash.to(0, dt), -.25, .25), br = still ? 0 : Math.sin(t * 1.9) * alive;
      arms.forEach((m, i) => { const s = i ? 1 : -1, o = i * 3; m.sh.rotation.set(-p[o] + L * 1.6 + br * .02 * s, 0, s * (p[o + 1] + Math.abs(L) * .5 + br * .025)); m.el.rotation.set(-p[o + 2] - Math.abs(L) * .4, 0, i ? wave * Math.sin(t * 8) * .35 : 0); m.hand.rotation.x = br * .05; });
      legs.forEach((l, i) => { const o = 6 + i * 2; l.hip.rotation.x = -p[o] + L * .25; l.knee.rotation.x = p[o + 1]; l.foot.rotation.x = p[o] - p[o + 1] - L * .25; });
      body.position.y = p[10]; pelvis.rotation.set(p[11] * .35, 0, 0); chest.rotation.set(p[11] * .65 - 0, 0, -L * .55); chest.position.y = .16 + br * .012; pelvis.rotation.z = -L * .35;
      head.rotation.set(p[12] + nod.to(gy * .28, dt) - p[11] * .2, turn.to(gx * .5, dt), L * .5 + br * .012);
      body.scale.set(1 + sq * .5, 1 - sq, 1 + sq * .5); },
    dress(k) { suit.forEach(q => { const c = clamp((k - q.a) / .34), e = 1 - Math.pow(1 - c, 3); q.p.visible = c > 0; q.p.position.copy(q.from).multiplyScalar(1 - e).add(q.home); q.p.rotation.set((1 - e) * 4, (1 - e) * 5, 0); q.p.scale.setScalar(c < 1 ? 1 + Math.sin(c * Math.PI) * .25 : 1); }); },
    burn(k, t, still) { flames.forEach(({ f, k: q }, i) => { f.visible = k > .02; const s = k * q * (still ? 1 : .8 + .25 * Math.sin(t * 38 + i * 2) + .1 * Math.sin(t * 71 + i)); f.scale.set(.6 + k * .5, s, .6 + k * .5); f.position.y = i < 2 ? -.14 - s * .45 : -.2 - s * .45; }); } };
}

/* a small drone that follows along, late and slightly off balance */
export function makeDrone(scene) {
  const g = group(scene), b = group(g); add(b, rbox(.56, .34, .42, .15), '#ffc928'); add(b, cyl(.13, .08), INK, [0, 0, .22], [Math.PI / 2, 0, 0]); const eye = add(b, ball(.06), M, [0, 0, .26], [0, 0, 0], REAL, 0);
  const rot = [-1, 1].map(s => { add(b, rbox(.36, .06, .08, .02), '#ffffff', [s * .4, .12, 0]); add(b, cyl(.05, .16), INK, [s * .56, .18, 0]); const p = group(b, s * .56, .28, 0); add(p, rbox(.62, .03, .08, .01), '#ffffff', [0, 0, 0], [0, 0, 0], REAL, .015); return p; });
  for (const s of [-1, 1]) add(b, rbox(.05, .16, .05, .02), INK, [s * .15, -.24, 0]);
  bake(g, eye); const x = new Spring(3, 26, 7), y = new Spring(4, 30, 7), z = new Spring(0, 20, 7); let init = false;
  return { g, update(dt, t, p, still) { if (!init || Math.abs(p.x - x.v) > 9) { x.v = p.x; y.v = p.y; z.v = p.z; init = true; }
    if (still) { x.v = p.x; y.v = p.y; z.v = p.z; } else { x.to(p.x, dt); y.to(p.y, dt); z.to(p.z, dt); }
    g.position.set(x.v, y.v + (still ? 0 : Math.sin(t * 2.3) * .09), z.v); b.rotation.z = clamp(-x.d * .09, -.6, .6); b.rotation.y = -.3 + Math.sin(t * .7) * .25; rot.forEach((q, i) => { q.rotation.y = t * (i ? 41 : -41); }); eye.scale.setScalar(Math.sin(t * 1.1) > .97 ? .2 : 1); } };
}
