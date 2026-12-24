/* The kit of parts: one ink-and-paint material, rounded shapes, drawn boards and robotic arms. */
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
export { T };
T.ColorManagement.enabled = false;

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/* quick start, small overshoot, settle: how a clamped part or a landing foot moves */
export const snap = (v, a, b) => { const t = clamp((v - a) / (b - a)) - 1; return 1 + 2.1 * t * t * t + 1.1 * t * t; };
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

export const INK = '#17182b', WHITE = new T.Color('#ffffff'), ground = new T.Color('#2448c9');

/* A "look" says how finished an object is. Below `cut` it is solid and shaded. Above it,
   the same object is only a line drawing. Above `top` nothing has been drawn yet. */
export const newLook = () => ({ cut: { value: 99 }, top: { value: 99 }, paint: { value: 1 }, paper: { value: ground }, line: { value: WHITE.clone() } });
export const REAL = newLook();

const vert = hull => `varying vec3 vN,vW; void main(){ vec3 p=position+normal*${hull.toFixed(3)}; vec4 w=vec4(p,1.); vec3 n=normal;
  #ifdef USE_INSTANCING
    w=instanceMatrix*w; n=mat3(instanceMatrix)*n;
  #endif
  w=modelMatrix*w; vN=normalize(mat3(modelMatrix)*n); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const paintFrag = `uniform vec3 uColor,paper; uniform float cut,top,paint,gloss; varying vec3 vN,vW;
  void main(){ if(vW.y>top) discard;
    vec3 n=normalize(vN), v=normalize(cameraPosition-vW), L=normalize(vec3(.45,.75,.6));
    vec3 c=mix(vec3(.74,.75,.79),uColor,paint); float l=dot(n,L);
    vec2 q=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/7.; float d=length(fract(q)-.5);
    float shade=l<.02?1.:(d<.5*smoothstep(.36,.0,l)?1.:0.);
    c=mix(c,c*vec3(.66,.64,.82),shade);
    float s=dot(n,normalize(L+v)); c=mix(c,vec3(1.),step(1.-.022*gloss,s)*.85*step(.01,gloss));
    c=mix(c,min(c*1.18+.06,vec3(1.)),step(.72,1.-dot(n,v))*step(.1,l)*.7);
    if(vW.y>cut) c=paper; else if(cut<50.&&vW.y>cut-.05) c=vec3(1.,.42,.1);
    gl_FragColor=vec4(c,1.); }`;
const inkFrag = `uniform vec3 line; uniform float cut,top; varying vec3 vN,vW; void main(){ if(vW.y>top) discard; gl_FragColor=vec4(vW.y>cut?line:vec3(.09,.094,.169),1.); }`;

const inks = new Map();
function inkMat(look, w) { if (!inks.has(look)) inks.set(look, {}); const m = inks.get(look);
  return m[w] ||= new T.ShaderMaterial({ uniforms: look, vertexShader: vert(w), fragmentShader: inkFrag, side: T.BackSide }); }
const paints = new Map();
export function paint(color, look = REAL, gloss = 1, own = false) {
  const make = () => new T.ShaderMaterial({ uniforms: { ...look, uColor: { value: new T.Color(color) }, gloss: { value: gloss } }, vertexShader: vert(0), fragmentShader: paintFrag });
  if (own) return make();
  if (!paints.has(look)) paints.set(look, {}); return paints.get(look)[color + gloss] ||= make(); }

const boxes = {};
export function rbox(w, h, d, r = .1) {
  const key = [w, h, d, r].join(); if (boxes[key]) return boxes[key];
  r = Math.min(r, w / 2, h / 2, d / 2);
  const k = Math.max(w, h, d) > .7 ? 4 : 3, g = new T.BoxGeometry(2, 2, 2, 2 * k, 2 * k, 2 * k), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2];
  for (let i = 0; i < p.count; i++) {
    const inn = [], out = [];
    [p.getX(i), p.getY(i), p.getZ(i)].forEach((u, a) => { const s = Math.sign(u), t = Math.round(Math.abs(u) * k), flat = H[a] - r; inn[a] = t ? s * flat : 0; out[a] = t <= 1 ? 0 : s * (t - 1) / (k - 1); });
    const L = Math.hypot(...out) || 1; n.setXYZ(i, out[0] / L, out[1] / L, out[2] / L); p.setXYZ(i, inn[0] + out[0] / L * r, inn[1] + out[1] / L * r, inn[2] + out[2] / L * r);
  }
  return boxes[key] = g;
}
export const cyl = (r, h, r2 = r) => new T.CylinderGeometry(r2, r, h, 28), ball = (r, a = 24) => new T.SphereGeometry(r, a, Math.round(a * .7)), ring = (r, t, arc = 6.2832) => new T.TorusGeometry(r, t, 10, 40, arc);

export function add(parent, geo, color, pos = [0, 0, 0], rot = [0, 0, 0], look = REAL, ink = .03, gloss = 1) {
  const m = new T.Mesh(geo, paint(color, look, gloss)); m.position.set(...pos); m.rotation.set(...rot);
  if (ink) m.add(new T.Mesh(geo, inkMat(look, ink)));
  parent.add(m); return m;
}
export const group = (parent, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); parent?.add(g); return g; };
export const flat = (color, opacity = 1, extra = {}) => new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, ...extra });

/* A flat drawing on a canvas, placed in the 3D room. */
export function board(w, h, px, draw, clear = false) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const g = c.getContext('2d'); draw?.(g, c.width, c.height);
  const t = new T.CanvasTexture(c); t.anisotropy = 4;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: clear, depthWrite: !clear }));
  m.redraw = f => { f(g, c.width, c.height); t.needsUpdate = true; }; return m;
}

/* An industrial arm: shoulder, two equal links and a hand that keeps pointing where it should. */
export function robotArm(parent, color, L, { mount = 'rail', tool = 'claw', thick = 1 } = {}) {
  const root = group(parent), base = group(root), up = V(0, 1, 0);
  if (mount === 'rail') { add(base, rbox(1.05, .34, .9, .08), '#ffffff', [0, .28, 0]); add(base, cyl(.34, .2), INK, [0, .04, 0]); add(base, rbox(.5, .3, .6, .08), color, [0, -.05, 0]); }
  else { add(base, cyl(.42, .3, .34), '#ffffff', [0, -.3, 0]); add(base, cyl(.26, .22), INK, [0, -.08, 0]); }
  add(base, ball(.26 * thick), INK);
  const link = (w, n) => { const g = group(root); add(g, rbox(w, L * .92, w * .95, w * .3), color); add(g, rbox(w * .5, L * .5, .06, .03), n ? '#ffffff' : INK, [0, 0, w * .5]); add(g, cyl(.045, L * .7), '#ffffff', [w * .62, 0, -.02]); return g; };
  const a = link(.34 * thick), b = link(.25 * thick, 1), el = group(root); add(el, ball(.25 * thick), '#ffffff'); add(el, cyl(.13 * thick, .54 * thick), color, [0, 0, 0], [Math.PI / 2, 0, 0]);
  const hand = group(root), fingers = [];
  add(hand, cyl(.13, .2), '#ffffff', [0, .3, 0]);
  if (tool === 'claw') { add(hand, rbox(.56, .16, .34, .07), INK, [0, .17, 0]); for (const s of [-1, 1]) { const f = group(hand, s * .25, .1, 0); add(f, rbox(.11, .3, .22, .05), color, [0, -.1, 0]); add(f, rbox(.1, .24, .2, .04), '#ffffff', [-s * .05, -.3, 0], [0, 0, -s * .35]); fingers.push(f); } }
  else if (tool === 'pen') { add(hand, cyl(.1, .36), INK, [0, .06, 0]); add(hand, cyl(.07, .5), '#ffc928', [0, -.3, 0]); add(hand, cyl(.01, .16, .07), '#ffffff', [0, -.62, 0]); }
  else { add(hand, cyl(.1, .26), INK, [0, .1, 0]); add(hand, cyl(.05, .3), '#ffffff', [0, -.14, 0]); add(hand, ball(.06), '#ff6b1a', [0, -.3, 0]); }
  bake(root); const S = V(), E = V(), dir = V(), out = V(), q = V(), tip = V(), at = V(0, 9, 0); let grip = 0, first = true;
  const lay = (m, p, r) => { m.position.copy(p).add(r).multiplyScalar(.5); m.quaternion.setFromUnitVectors(up, q.copy(r).sub(p).normalize()); m.scale.y = p.distanceTo(r) / L; };
  return { root, hand, tip, reach(from, target, { close = 0, bend = 1, follow = 1, tilt = 0 } = {}) {
    if (first) { at.copy(target); first = false; } else at.lerp(target, follow);
    grip = mix(grip, close, .3); S.copy(from); base.position.copy(S); dir.copy(at).sub(S); const d = Math.min(dir.length(), L * 1.995); dir.normalize();
    out.set(bend, .15, .1); out.addScaledVector(dir, -out.dot(dir)).normalize();
    E.copy(S).addScaledVector(dir, d / 2).addScaledVector(out, Math.sqrt(Math.max(0, L * L - d * d / 4))); tip.copy(S).addScaledVector(dir, d);
    lay(a, S, E); lay(b, E, tip); el.position.copy(E); hand.position.copy(tip); hand.rotation.z = tilt;
    fingers.forEach((f, i) => { f.position.x = (i ? 1 : -1) * mix(.31, .17, grip); f.rotation.z = (i ? 1 : -1) * mix(.35, 0, grip); }); } };
}

/* a damped spring, so nothing starts or stops dead */
export class Spring { constructor(v = 0, k = 90, c = 12) { this.v = v; this.d = 0; this.k = k; this.c = c; }
  to(goal, dt) { for (let n = 2; n--;) { this.d += ((goal - this.v) * this.k - this.d * this.c) * dt / 2; this.v += this.d * dt / 2; } return this.v; } }

/* Joins the still pieces of each moving part into one, so a phone has far less to draw.
   Anything that is changed on its own later has to be listed in `keep`. */
export function bake(root, ...keep) {
  const nodes = []; root.traverse(o => nodes.push(o)); const simple = m => m.isMesh && !m.isInstancedMesh && m.material.isShaderMaterial;
  for (const node of nodes) {
    const piles = new Map(), used = [], put = (m, x) => { if (!piles.has(m.material)) piles.set(m.material, []); piles.get(m.material).push([m.geometry, x]); };
    for (const m of node.children) if (simple(m) && !keep.includes(m) && m.children.every(c => simple(c) && c.material.side === T.BackSide)) { m.updateMatrix(); used.push(m); put(m, m.matrix); m.children.forEach(c => put(c, m.matrix)); }
    if (used.length < 2) continue; used.forEach(m => node.remove(m));
    piles.forEach((list, material) => { const p = [], n = [], idx = []; let at = 0; const v = V(), nm = new T.Matrix3();
      for (const [g, x] of list) { nm.getNormalMatrix(x); const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(x); p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); n.push(v.x, v.y, v.z); } for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + at); at += P.count; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setIndex(idx); node.add(new T.Mesh(g, material)); }); }
  return root; }
