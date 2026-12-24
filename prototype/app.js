{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- content: the part that changes when the site is updated ---------- */
const PROJECTS = [
  { id: 'kakikata', at: 6, name: "Kakikata", line: "Learning Japanese, one brush stroke and one small quest at a time.",
    parts: [["Why", "Flashcards alone get boring. A game with places to unlock gives a reason to come back tomorrow."],
      ["What it does", "You practise writing, words and reading, play four short daily games, and open up a map as you learn."],
      ["How it works", "The server decides every reward, and an item pays only once a day, so progress means you remembered something."]] },
  { id: 'gym-pose', at: 7, name: "Gym Pose Estimation", code: "https://github.com/Sandy-exe/GYM_Pose_Estimation", line: "It watches a bicep curl and speaks up when the form slips.",
    parts: [["Why", "Bad form causes injuries, and most people train without anyone watching."],
      ["What it does", "It follows your posture through a camera and gives spoken feedback while you lift. It covers bicep curls today."],
      ["How it works", "MediaPipe finds the body's joints. The app measures the angle at the elbow and compares it with a safe range."]] },
  { id: 'guards-eye', at: 8, name: "Guard's Eye", code: "https://github.com/Sandy-exe/DPBH_Hackathon_Main", line: "A second pair of eyes for online shopping.",
    parts: [["Why", "Fake reviews and countdown timers push people into buying. It reached the final of the Dark Patterns Buster Hackathon."],
      ["What it does", "It checks reviews, flags false urgency and hidden catches, and shows how a price has really moved."],
      ["How it works", "It collects product pages, then uses machine learning and image recognition to look for known tricks."]] }];
const STAGES = [
  ["Idea", "Idea: a pencil sketch on a sticky note."],
  ["Design", "Design: a clean line drawing with a plan."],
  ["Build", "Build: half solid, half still on paper."],
  ["Test", "Test: all there, not painted yet."],
  ["Shipped", "Shipped: solid, painted and running."]];
const SAY = ["I'm only a drawing. For now.", "Ooh, storage.", "I can swim now?", "I have numbers!", "I can see you.", "Everything's connected!", "Please don't correct my handwriting.", "One more rep.", "That timer is lying.", "That's my big sibling.", "All done. Hi!"];
const GROUND = ['#2448c9', '#ffc928', '#ffc928', '#ffc928', '#ffc928', '#ffc928', '#8fe0cb', '#8fe0cb', '#8fe0cb', '#ffa9bd', '#2448c9'];

/* ---------- things that work without 3D ---------- */
const secs = $$('main section'), look = $('#look');
$('#stages').insertAdjacentHTML('beforeend', STAGES.map((s, i) => `<label><input type="radio" name="stage" value="${i}" ${i == 2 ? 'checked' : ''}><span>${s[0]}</span></label>`).join(''));
let stage = 2;
const setStage = i => { stage = i; $('#stageText').textContent = STAGES[i][1]; };
setStage(2);
$('#stages').addEventListener('change', e => setStage(+e.target.value));
$('#skip').onclick = () => $('#plain').showModal();
$('#tour').onclick = () => $('#plain').close();

let open = null, held = null, openAt = 0, pushed = false, from = null, active = 0;
function show(id) {
  const p = PROJECTS.find(p => p.id === id);
  if (!p) { if (open) { open = null; look.classList.remove('on'); document.body.classList.remove('looking'); from?.focus({ preventScroll: true }); from = null; } return; }
  open = held = p; active = 0;
  const target = secs[p.at];
  const mid = stop(target);
  if (Math.abs(scrollY - mid) > innerHeight * .45) scrollTo({ top: mid, behavior: 'instant' });
  openAt = scrollY;
  $('#lookT').textContent = p.name; $('#lookP').textContent = p.line;
  $('#parts').innerHTML = p.parts.map((x, i) => `<li><button aria-expanded="${!i}">${x[0]}</button><p ${i ? 'hidden' : ''}>${x[1]}</p></li>`).join('');
  $('#code').hidden = !p.code; $('#code').style.display = p.code ? '' : 'none'; if (p.code) $('#code').href = p.code;
  look.scrollTop = 0; look.classList.add('on'); document.body.classList.add('looking');
  setTimeout(() => look.focus({ preventScroll: true }), 60);
}
const pick = id => { from = document.activeElement; pushed = true; location.hash = id; };
const putBack = () => { if (!open) return; if (pushed) { pushed = false; history.back(); } else { try { history.replaceState(null, '', '#'); } catch {} show(null); } };
addEventListener('hashchange', () => show(location.hash.slice(1)));
$('#back').onclick = putBack;
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#plain').open) putBack(); });
$$('[data-look]').forEach(b => b.onclick = () => pick(b.dataset.look));
$('#parts').onclick = e => { const b = e.target.closest('button'); if (!b) return;
  $$('#parts button').forEach((x, i) => { const on = x === b; x.setAttribute('aria-expanded', on); x.nextElementSibling.hidden = !on; if (on) active = i; }); };
addEventListener('scroll', () => { if (open && Math.abs(scrollY - openAt) > 140) { openAt = scrollY; putBack(); } }, { passive: true });

/* the scroll position where a section's card sits in its reading place */
const stop = s => innerWidth <= 760 ? s.offsetTop + s.offsetHeight - innerHeight : s.offsetTop + s.offsetHeight / 2 - innerHeight / 2;
/* where the visitor is: 0 = first section, 1 = second, and everything between */
function where() {
  const y = scrollY, c = secs.map(stop);
  if (y <= 0) return 0;
  c[0] = 0; c[c.length - 1] = Math.min(c[c.length - 1], document.documentElement.scrollHeight - innerHeight);
  for (let i = 1; i < c.length; i++) if (y < c[i]) return i - 1 + (y - c[i - 1]) / (c[i] - c[i - 1]);
  return c.length - 1;
}

/* ---------- the factory ---------- */
function factory() {
  const T = THREE; T.ColorManagement.enabled = false;
  const R = new T.WebGLRenderer({ canvas: $('#c'), antialias: true });
  R.outputColorSpace = T.LinearSRGBColorSpace;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 1, 80), V = (x, y, z) => new T.Vector3(x, y, z);
  const INK = new T.Color('#17182b'), WHITE = new T.Color('#ffffff'), SP = 6, ground = new T.Color(GROUND[0]);

  /* One material does the whole 2D to 3D idea. Below `cut` an object is solid and shaded,
     above it the same object is only a line drawing on the colour of the paper. */
  const newLook = () => ({ cut: { value: 99 }, paint: { value: 1 }, paper: { value: ground }, line: { value: WHITE.clone() } });
  const REAL = newLook();
  const vert = hull => `varying vec3 vN,vW; void main(){ vec3 p=position${hull ? '+normal*' + hull : ''}; vec4 w=vec4(p,1.); vec3 n=normal;
    #ifdef USE_INSTANCING
      w=instanceMatrix*w; n=mat3(instanceMatrix)*n;
    #endif
    w=modelMatrix*w; vN=normalize(mat3(modelMatrix)*n); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
  const paintFrag = `uniform vec3 uColor,paper; uniform float cut,paint; varying vec3 vN,vW;
    void main(){ vec3 c=mix(vec3(.74,.75,.79),uColor,paint); float l=dot(normalize(vN),normalize(vec3(.45,.75,.6)));
      vec2 q=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/7.; float dot_=length(fract(q)-.5);
      float shade=l<.02?1.:(dot_<.5*smoothstep(.42,.0,l)?1.:0.);
      vec3 s=c*vec3(.66,.64,.82); c=mix(c,s,shade);
      if(vW.y>cut) c=paper; else if(cut<50.&&vW.y>cut-.05) c=vec3(1.,.42,.1);
      gl_FragColor=vec4(c,1.); }`;
  const inkFrag = `uniform vec3 line; uniform float cut; varying vec3 vN,vW; void main(){ gl_FragColor=vec4(vW.y>cut?line:vec3(.09,.094,.169),1.); }`;
  const inkCache = new Map();
  const inkMat = (look, w) => { const k = w; if (!inkCache.has(look)) inkCache.set(look, {}); const m = inkCache.get(look);
    return m[k] ||= new T.ShaderMaterial({ uniforms: look, vertexShader: vert(w.toFixed(3)), fragmentShader: inkFrag, side: T.BackSide }); };
  const paint = (color, look = REAL) => new T.ShaderMaterial({ uniforms: { ...look, uColor: { value: new T.Color(color) } }, vertexShader: vert(0), fragmentShader: paintFrag });

  const rbox = (w, h, d, r = .12) => { r = Math.min(r, w / 2, h / 2, d / 2);
    const g = new T.BoxGeometry(2, 2, 2, 6, 6, 6), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2];
    for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], inn = [], out = [];
      v.forEach((u, k) => { const a = Math.abs(u), s = Math.sign(u), flat = H[k] - r; inn[k] = s * Math.min(flat, a < .34 ? a / .3334 * flat : flat); out[k] = a < .34 ? 0 : s * (a < .8 ? .5 : 1) * (a < .4 ? 0 : 1); });
      const L = Math.hypot(...out) || 1; n.setXYZ(i, out[0] / L, out[1] / L, out[2] / L); p.setXYZ(i, inn[0] + out[0] / L * r, inn[1] + out[1] / L * r, inn[2] + out[2] / L * r); }
    return g; };
  const cyl = (r, h, r2 = r) => new T.CylinderGeometry(r2, r, h, 28), ball = r => new T.SphereGeometry(r, 28, 20);
  function add(parent, geo, color, pos = [0, 0, 0], rot = [0, 0, 0], look = REAL, ink = .032) {
    const m = new T.Mesh(geo, paint(color, look)); m.position.set(...pos); m.rotation.set(...rot);
    if (ink) m.add(new T.Mesh(geo, inkMat(look, ink)));
    parent.add(m); return m; }
  const group = (parent, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  function board(w, h, px, draw, clear) { const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const g = c.getContext('2d'); draw(g, c.width, c.height);
    const t = new T.CanvasTexture(c); t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: !!clear, depthWrite: !clear }));
    m.redraw = f => { f(g, c.width, c.height); t.needsUpdate = true; }; return m; }

  /* belts: slats ride with the robot, rollers turn, legs stay put */
  const LEN = 78, belts = [];
  function belt(x0, x1, z, depth, y, color, speed) {
    const g = group(scene, 0, y, z), L = x1 - x0, mid = (x0 + x1) / 2;
    add(g, rbox(L, .5, depth, .1), color, [mid, -.42, 0]);
    const n = Math.ceil(L / .62), slats = new T.InstancedMesh(rbox(.54, .14, depth * .94, .05), paint('#3a3d5c'), n), o = new T.Object3D(); slats.frustumCulled = false; g.add(slats);
    const rn = Math.ceil(L / 1.24), rolls = new T.InstancedMesh(cyl(.17, .08), paint('#ffffff'), rn), marks = new T.InstancedMesh(rbox(.05, .22, .1, .02), paint('#ff6b1a'), rn); rolls.frustumCulled = marks.frustumCulled = false; g.add(rolls, marks);
    if (innerWidth > 760) for (let i = 0; i * 4 < L; i++) add(g, rbox(.22, 3, .22, .05), color, [x0 + 1 + i * 4, -2.1, depth / 2 - .3]);
    belts.push(d => { d *= speed; const s = ((d % .62) + .62) % .62;
      for (let i = 0; i < n; i++) { o.position.set(x0 + i * .62 + s, -.09, 0); o.rotation.set(0, 0, 0); o.updateMatrix(); slats.setMatrixAt(i, o.matrix); }
      for (let i = 0; i < rn; i++) { o.position.set(x0 + .5 + i * 1.24, -.42, depth / 2 + .05); o.rotation.set(Math.PI / 2, -d / .17 * .35, 0); o.updateMatrix(); rolls.setMatrixAt(i, o.matrix);
        o.position.z += .03; o.rotation.set(0, 0, -d / .17 * .35); o.updateMatrix(); marks.setMatrixAt(i, o.matrix); }
      slats.instanceMatrix.needsUpdate = rolls.instanceMatrix.needsUpdate = marks.instanceMatrix.needsUpdate = true; }); }
  belt(-9, 69, 0, 2.2, 0, '#ff6b1a', 1);
  belt(33.5, 52.5, -2.9, 2, .55, '#2448c9', .3);
  add(scene, rbox(LEN, .22, .5, .05), '#ffffff', [30, 6.35, -1.2]);

  /* flat ink drawings behind the solid machines */
  const inkStyle = g => { g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#17182b'; g.fillStyle = '#ffffff'; };
  const doodles = [
    (g, w, h) => { inkStyle(g); for (const [x, y, r, n] of [[190, 200, 120, 12], [365, 330, 75, 9]]) { g.beginPath(); for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * 6.2832, q = i % 4 < 2 ? r : r * 1.2; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(x, y, r * .4, 0, 7); g.stroke(); } },
    (g, w, h) => { inkStyle(g); g.fillRect(40, 40, 420, 400); g.strokeRect(40, 40, 420, 400); g.fillStyle = '#ff6b1a'; g.beginPath(); g.arc(320, 170, 60, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#17182b'; g.beginPath(); g.moveTo(40, 440); g.lineTo(190, 230); g.lineTo(270, 330); g.lineTo(330, 270); g.lineTo(460, 440); g.fill(); g.beginPath(); g.moveTo(250, 40); g.lineTo(250, 440); g.stroke(); },
    (g, w, h) => { inkStyle(g); for (const y of [230, 420]) { g.beginPath(); g.moveTo(20, y); g.lineTo(490, y); g.stroke(); } for (const [x, y, a, b] of [[50, 120, 110, 110], [180, 150, 80, 80], [300, 90, 150, 140], [70, 330, 170, 90], [290, 290, 90, 130]]) { g.fillRect(x, y, a, b); g.strokeRect(x, y, a, b); g.beginPath(); g.moveTo(x + a * .35, y); g.lineTo(x + a * .35, y + b * .3); g.stroke(); } },
    (g, w, h) => { inkStyle(g); g.beginPath(); g.arc(250, 250, 170, 0, 7); g.fill(); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; g.beginPath(); g.moveTo(250 + Math.cos(a) * 140, 250 + Math.sin(a) * 140); g.lineTo(250 + Math.cos(a) * 155, 250 + Math.sin(a) * 155); g.stroke(); } g.beginPath(); g.moveTo(250, 140); g.lineTo(250, 250); g.lineTo(330, 290); g.stroke(); }];
  for (let i = 0; i < 13; i++) { const m = board(3, 3, 512, doodles[i % 4], true); m.position.set(6 + i * 5.1, 3.7 + (i * 37 % 10) / 9, -7); scene.add(m); }

  /* the blueprint sheet behind the first drawing */
  const sheet = board(16, 10, 1600, (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1.5; for (let i = 0; i <= w; i += 50) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); } for (let i = 0; i <= h; i += 50) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, true);
  sheet.position.set(0, 2.4, -1.4); scene.add(sheet);

  const notes = () => { if (innerWidth <= 760) return; sheet.redraw(g => { g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 3; g.font = '700 25px "Zen Maru Gothic",sans-serif';
    for (const [x, y, x2, y2, label] of [[846, 478, 985, 420, 'camera eye'], [905, 545, 985, 530, 'wiring'], [810, 610, 985, 640, 'gauge'], [895, 690, 985, 745, 'thruster']]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.lineTo(x2 + 18, y2); g.stroke(); g.fillText(label, x2 + 28, y2 + 8); } }); };
  document.fonts?.load('700 25px "Zen Maru Gothic"').then(notes, notes);

  /* the robot */
  const bot = group(scene), RL = newLook(), W = '#fffdf4', O = '#ff6b1a', D = '#2b2e4a';
  const r = (p, g, c, pos, rot) => add(p, g, c, pos, rot, RL);
  const torso = r(bot, rbox(1.35, 1.15, 1, .3), W, [0, 1.25, 0]);
  r(bot, rbox(.9, .2, .8, .1), O, [0, .68, 0]);
  for (const s of [-1, 1]) { r(bot, rbox(.3, .45, .34, .12), D, [s * .34, .42, 0]); r(bot, rbox(.48, .26, .72, .13), O, [s * .36, .15, .08]); }
  r(bot, cyl(.2, .25), D, [0, 1.9, 0]);
  const head = group(bot, 0, 2.55, 0);
  r(head, rbox(1.75, 1.2, 1.15, .36), W); r(head, rbox(1.38, .8, .12, .06), D, [0, -.02, .56]);
  r(head, cyl(.04, .4), D, [.45, .75, 0]); const bulb = r(head, ball(.12), O, [.45, 1, 0]);
  const eyes = [-1, 1].map(s => { const e = add(head, rbox(.2, .32, .08, .04), '#8fe0cb', [s * .33, 0, .64], [0, 0, 0], RL, .02); return e; });
  const arms = [-1, 1].map(s => { const a = group(bot, s * .72, 1.6, 0); r(a, ball(.2), O); r(a, rbox(.22, .75, .24, .1), W, [s * .1, -.42, 0], [0, 0, s * .2]); r(a, ball(.19), D, [s * .19, -.86, .03]); return a; });

  /* parts that jobs add; each has a socket on the robot */
  const kit = [];
  const part = (x, y, z, fn) => { const g = group(bot, x, y, z); fn(g); kit.push({ g, home: g.position.clone() }); };
  part(-.1, 1.5, -.95, g => { add(g, rbox(1.9, 1.5, .75, .1), '#e0a15a'); add(g, rbox(2, .2, .85, .06), O, [0, .5, 0]); add(g, rbox(.6, .5, .5, .06), '#8fe0cb', [.35, 1, 0], [0, .3, 0]); add(g, rbox(.5, .7, .5, .06), '#ff8fab', [-.4, 1.05, 0]); });
  part(0, .95, 0, g => { for (const s of [-1, 1]) { add(g, cyl(.25, .75, .2), '#2448c9', [s * .98, -.12, 0], [Math.PI / 2, 0, 0]); add(g, cyl(.12, .16), O, [s * .98, -.12, .42], [Math.PI / 2, 0, 0]); } add(g, cyl(.05, .3), D, [-.5, 2.3, 0]); add(g, cyl(.36, .1), '#8fe0cb', [-.5, 2.62, .05], [1.25, 0, .3]); add(g, cyl(.2, .1), '#ffffff', [-.5, 2.63, .1], [1.25, 0, .3]); add(g, ball(.08), O, [-.5, 2.66, .2]); });
  let needle;
  part(0, 1.32, .56, g => { add(g, cyl(.38, .14), '#ffffff', [0, 0, 0], [Math.PI / 2, 0, 0]); add(g, rbox(.12, .2, .03, .01), '#8fe0cb', [-.2, .06, .08], [0, 0, .7], REAL, 0); add(g, rbox(.12, .2, .03, .01), O, [.2, .06, .08], [0, 0, -.7], REAL, 0); needle = group(g, 0, -.08, .1); add(needle, rbox(.05, .32, .03, .01), '#17182b', [0, .13, 0], [0, 0, 0], REAL, 0); });
  part(.35, 2.55, .7, g => { add(g, cyl(.32, .2), '#2448c9', [0, 0, 0], [Math.PI / 2, 0, 0]); add(g, cyl(.22, .1), '#17182b', [0, 0, .12], [Math.PI / 2, 0, 0]); add(g, ball(.09), '#8fe0cb', [0, 0, .16], [0, 0, 0], REAL, 0); add(g, ball(.04), '#ffffff', [.09, .1, .2], [0, 0, 0], REAL, 0); });
  part(0, 1.9, 0, g => { const c = (pts, col) => add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), 28, .06, 10), col); c([[-.8, .55, 0], [-1.3, .3, .2], [-1.15, -.4, .3], [-.62, -.55, .3]], '#ffc928'); c([[.8, .75, 0], [1.4, .4, .2], [1.2, -.45, .3], [.62, -.6, .3]], '#2448c9'); c([[.8, .5, 0], [1.15, .25, .2], [1, -.25, .3], [.62, -.4, .3]], O); for (const s of [-1, 1]) add(g, rbox(.24, .36, .36, .08), '#17182b', [s * .72, -.52, .3]); });

  /* ceiling arms: two equal links that always reach their target */
  function robotArm(color, L) {
    const root = group(scene), car = add(root, rbox(.9, .4, .8, .1), color), base = add(root, ball(.3), '#ffffff');
    const link = w => add(root, rbox(w, L, w, .1), color), a = link(.34), b = link(.26), el = add(root, ball(.27), '#ffffff'), hand = group(root);
    add(hand, rbox(.62, .2, .34, .08), '#17182b', [0, .16, 0]); const f = [-1, 1].map(s => add(hand, rbox(.12, .45, .24, .05), '#ffffff', [s * .25, -.1, 0]));
    const up = V(0, 1, 0), S = V(), E = V(), dir = V(), out = V(), q = V();
    const lay = (m, p, r) => { m.position.copy(p).add(r).multiplyScalar(.5); m.quaternion.setFromUnitVectors(up, q.copy(r).sub(p).normalize()); m.scale.y = p.distanceTo(r) / L; };
    return { root, reach(x, target, grip, side = 1) { S.set(x, 5.95, -1.2); car.position.set(x, 6.2, -1.2); base.position.copy(S); dir.copy(target).sub(S); const d = Math.min(dir.length(), L * 1.995); dir.normalize();
      out.set(side, .15, .1); out.addScaledVector(dir, -out.dot(dir)).normalize(); E.copy(S).addScaledVector(dir, d / 2).addScaledVector(out, Math.sqrt(Math.max(0, L * L - d * d / 4)));
      const tip = V().copy(S).addScaledVector(dir, d); lay(a, S, E); lay(b, E, tip); el.position.copy(E); hand.position.copy(tip); f.forEach((m, i) => m.position.x = (i ? 1 : -1) * mix(.36, .17, grip)); } }; }
  const fitter = robotArm('#ffc928', 2.7), giver = robotArm('#ff6b1a', 3.5);
  const screw = add(scene, cyl(.1, .3, .16), '#ffffff');

  /* finished projects: each is a machine doing the project's own job */
  const machines = PROJECTS.map((p, i) => {
    const g = group(scene), bits = []; const bit = (ox, oy, oz, fn) => { const b = group(g); fn(b); bits.push({ b, o: V(ox, oy, oz) }); return b; };
    let tick;
    bit(0, -.45, 0, b => { add(b, rbox(1.7, .3, 1.1, .1), ['#ff8fab', '#ff6b1a', '#ffc928'][i], [0, .15, 0]); add(b, rbox(.3, .12, .06, .02), '#17182b', [-.5, .16, .56], [0, 0, 0], REAL, 0); add(b, ball(.07), '#ffffff', [.55, .16, .56]); });
    if (i == 0) {
      let brush; const strokes = [[[.2, .36], [.8, .36], [.74, .8], [.6, .74]], [[.47, .12], [.46, .45], [.2, .86]]], path = strokes.map(s => { const o = []; for (let k = 0; k < s.length - 1; k++) for (let j = 0; j < 22; j++) o.push([mix(s[k][0], s[k + 1][0], j / 22), mix(s[k][1], s[k + 1][1], j / 22)]); return o; });
      let paper; const clean = (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f3b7c4'; g.lineWidth = 3; g.setLineDash([10, 10]); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); g.setLineDash([]); };
      bit(-.15, .25, -.35, b => { add(b, rbox(1.55, 1.55, .16, .07), '#2448c9', [0, 1.2, -.12]); paper = board(1.32, 1.32, 300, clean); paper.position.set(0, 1.2, -.03); b.add(paper); });
      bit(.35, .35, .5, b => { brush = group(b); add(brush, cyl(.05, .8), '#e0a15a', [.2, .42, .2], [.45, 0, -.45]); add(brush, cyl(.02, .22, .08), '#17182b', [0, .06, .03], [.45, 0, -.45]); });
      const all = path.flatMap((s, k) => s.map((q, j) => [...q, !j])); let last = -1;
      tick = t => { const n = Math.floor(still ? all.length - 1 : (t * 26) % (all.length + 50)); if (n === last) return; last = n; const k = Math.min(n, all.length - 1);
        paper.redraw((g, w, h) => { clean(g, w, h); g.strokeStyle = '#17182b'; g.lineWidth = w * .085; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let j = 0; j <= k; j++) all[j][2] ? g.moveTo(all[j][0] * w, all[j][1] * h) : g.lineTo(all[j][0] * w, all[j][1] * h); g.stroke(); });
        brush.position.set((all[k][0] - .5) * 1.32, 1.2 + (.5 - all[k][1]) * 1.32, n > k ? .25 : .02); };
    } else if (i == 1) {
      let fore, dial;
      bit(-.35, .1, 0, b => { add(b, rbox(.6, .7, .42, .18), '#fffdf4', [-.2, .85, 0]); add(b, rbox(.55, .45, .42, .16), '#ff6b1a', [-.2, 1.5, 0]); add(b, rbox(.38, .14, .06, .03), '#17182b', [-.2, 1.52, .21], [0, 0, 0], REAL, 0); add(b, rbox(.5, .3, .4, .1), '#2b2e4a', [-.2, .42, 0]); add(b, rbox(.2, .5, .22, .09), '#fffdf4', [.24, .92, .1]);
        const el = group(b, .24, .68, .1); fore = el; add(el, ball(.13), '#ff6b1a'); add(el, rbox(.18, .5, .2, .08), '#fffdf4', [0, .26, .0]); add(el, cyl(.05, .6), '#17182b', [0, .54, 0], [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) add(el, cyl(.2, .14), '#2448c9', [0, .54, s * .27], [Math.PI / 2, 0, 0]); });
      bit(.5, .45, .1, b => { add(b, rbox(.74, .5, .14, .07), '#17182b', [.55, 1.75, -.15]); add(b, cyl(.04, 1.3), '#17182b', [.7, .85, -.2]); dial = board(.62, .38, 248, () => {}); dial.position.set(.55, 1.75, -.06); b.add(dial); });
      let last; tick = t => { const a = still ? 60 : 95 - Math.cos(t * 2) * 50, d = Math.round(a / 3) * 3; fore.rotation.z = -(180 - a) * Math.PI / 180 * -1 + Math.PI; fore.rotation.z = -(180 - a) / 57.3 + 0; fore.rotation.z = Math.PI + (180 - a) / 57.3; if (d === last) return; last = d;
        dial.redraw((g, w, h) => { g.fillStyle = '#8fe0cb'; g.fillRect(0, 0, w, h); g.fillStyle = '#17182b'; g.font = '900 100px "Zen Maru Gothic",sans-serif'; g.textAlign = 'center'; g.fillText(d + '°', w / 2 + 8, h * .74); }); };
    } else {
      let eye, screen;
      bit(-.1, .1, -.35, b => { add(b, rbox(1.6, 1.15, .16, .08), '#17182b', [0, 1, -.15]); screen = board(1.42, .97, 440, () => {}); screen.position.set(0, 1, -.06); b.add(screen); });
      bit(.2, .5, .5, b => { eye = group(b, 0, 1.75, .25); add(eye, ball(.34), '#ffffff'); add(eye, ball(.19), '#2448c9', [0, 0, .2]); add(eye, ball(.1), '#17182b', [0, 0, .32], [0, 0, 0], REAL, 0); add(eye, new T.TorusGeometry(.36, .06, 12, 30), '#ff6b1a', [0, 0, .02]); });
      let last; tick = t => { const s = still ? 2 : Math.floor(t * .9) % 4; const k = still ? .5 : Math.sin(t * .9 * Math.PI / 2); eye.rotation.set(.55, k * .5, 0); if (s === last) return; last = s;
        screen.redraw((g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffc928'; g.fillRect(24, 24, 150, 170); g.fillStyle = '#17182b'; g.font = '700 30px "Zen Maru Gothic",sans-serif'; g.fillText('Only 1 left!', 200, 60); g.fillText('00:59', 200, 120); g.fillStyle = '#8fe0cb'; g.fillRect(200, 146, 200, 48); g.fillStyle = '#c9cbdb'; for (const y of [220, 246, 272]) g.fillRect(24, y, y == 272 ? 240 : 376, 12);
          g.strokeStyle = '#e02d1b'; g.fillStyle = '#e02d1b'; g.lineWidth = 7; if (s > 0) g.strokeRect(190, 24, 200, 52); if (s > 1) g.strokeRect(190, 84, 110, 50); if (s > 2) { g.save(); g.translate(300, 236); g.rotate(-.18); g.font = '900 60px "Zen Maru Gothic",sans-serif'; g.fillText('TRICK', -90, 20); g.strokeRect(-104, -36, 220, 74); g.restore(); } }); };
    }
    g.traverse(o => o.userData.id = p.id);
    return { p, g, bits, tick, home: V(), grip: [V(0, 2.1, -.12), V(-.2, 1.85, 0), V(-.35, 1.7, -.15)][i] }; });

  /* the bench: one body shown at any stage */
  const bench = group(scene), BL = newLook(), PAPER = new T.Color('#2448c9'), NOTE = new T.Color('#ffe27a'), pencil = new T.Color('#4a4d6b'); BL.paper = { value: PAPER.clone() }; BL.line = { value: WHITE.clone() };
  const note = add(bench, rbox(3.1, 3.5, .06, .03), '#2448c9', [0, 1.75, -.75]); 
  const ch = group(bench), b2 = (g, c, pos, rot, p = ch) => add(p, g, c, pos, rot, BL);
  for (const s of [-1, 1]) { b2(rbox(.36, .9, .4, .12), '#5c6184', [s * .36, .6, 0]); b2(rbox(.52, .24, .72, .1), '#ffc928', [s * .38, .13, .08]); b2(ball(.25), '#ffc928', [s * .86, 2.05, 0]); b2(rbox(.26, .95, .3, .1), '#5c6184', [s * .98, 1.5, 0]); b2(rbox(.32, .3, .34, .1), '#ffc928', [s * .98, .95, .02]); b2(rbox(.08, .6, .1, .03), '#ff6b1a', [s * .42, 3.35, 0], [0, 0, -s * .3]); }
  b2(rbox(1.4, 1.2, .85, .2), '#8fa3ff', [0, 1.65, 0]); b2(rbox(.7, .4, .1, .05), '#ffffff', [0, 1.8, .44]); b2(rbox(.85, .62, .75, .16), '#8fa3ff', [0, 2.75, 0]); b2(rbox(.66, .2, .12, .05), '#17182b', [0, 2.78, .36]);
  const st = { z: 1, cut: 1.9, paint: 1, note: 0 };

  /* size and framing */
  let w = 0, h = 0, phone = false;
  function size() { w = innerWidth; h = innerHeight; phone = w <= 760; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h;
    if (phone) cam.setViewOffset(w, h, 0, h * .2, w, h); else cam.setViewOffset(w, h, -w * .19, 0, w, h); cam.updateProjectionMatrix(); }
  addEventListener('resize', size); size();

  const cards = $$('main .card');
  const ptr = { x: 0, y: 0 }; addEventListener('pointermove', e => { ptr.x = e.clientX / w * 2 - 1; ptr.y = e.clientY / h * 2 - 1; }, { passive: true });
  const ray = new T.Raycaster(), hit = e => { ray.setFromCamera(new T.Vector2(e.clientX / w * 2 - 1, 1 - e.clientY / h * 2), cam); return ray.intersectObjects(machines.map(m => m.g), true)[0]?.object.userData.id; };
  document.addEventListener('click', e => { if (open || e.target.closest('button,a,.card,aside,dialog,input')) return; const id = hit(e); if (id) pick(id); });

  const say = $('#say'), G = GROUND.map(c => new T.Color(c)), sayPos = V(), tmp = V(), aim = V(), hold = V();
  let u = where(), lift = 0, prev = performance.now(), sayN = -1, power = 0;
  function frame(now) {
    const dt = clamp((now - prev) / 1000, 0, .05), t = now / 1000; prev = now;
    const goal = still ? Math.round(where()) : where(); u = still ? goal : u + (goal - u) * (1 - Math.exp(-dt * 9)); if (Math.abs(goal - u) < 1e-4) u = goal;
    const i = Math.min(Math.floor(u), 9), f = u - i; const gt = ease(f, .3, .75); ground.copy(G[i]).lerp(G[i + 1], gt);
    /* blue to yellow would pass through mud, so it passes through white paper, and the ink turns blue there */
    if (i === 0) { gt < .5 ? ground.copy(G[0]).lerp(WHITE, gt * 2) : ground.copy(WHITE).lerp(G[1], gt * 2 - 1); }
    RL.line.value.copy(WHITE).lerp(G[0], i === 0 ? ease(gt, .15, .4) : 1); R.setClearColor(ground);
    if (!still) cards.forEach((c, n) => { c.style.opacity = 1 - ease(Math.abs(u - n), phone ? .1 : .3, phone ? .3 : .55); }); 
    const x = u * SP, near = ease(u, 5.3, 5.9) * (1 - ease(u, 9.3, 9.8)), spread = phone ? .95 : 1.55;
    cam.position.set(x, 3.3, phone ? 18.5 : 13); cam.lookAt(x, 2.35, 0);
    belts.forEach(b => b(x));

    /* sketch lifts off the sheet, then fills with colour from the feet up */
    const depth = mix(.03, 1, ease(u, .12, .5)), solid = ease(u, .3, .82);
    sheet.material.opacity = 1 - ease(u, .25, .7); sheet.visible = u < .75;
    RL.cut.value = solid >= 1 ? 99 : solid <= 0 ? -99 : mix(-.1, 4, solid);
    bot.position.x = x - near * spread; bot.scale.set(1, 1, depth); bot.rotation.y = mix(0, -.32, ease(u, .1, .6)) + near * .55;
    bot.position.y = u < .1 || still ? 0 : Math.abs(Math.sin(x * 2.2)) * .035;
    power = ease(u, 4.75, 5); const blink = Math.sin(t * 1.3) > .985 ? .1 : 1;
    eyes.forEach((e, k) => { e.scale.y = u < .5 ? 1 : mix(.28, 1, power) * blink; e.position.x = (k ? 1 : -1) * .33 + (power ? ptr.x * .09 : 0); e.position.y = power ? -ptr.y * .07 : 0; });
    head.rotation.set(0, power * ptr.x * .22, 0); const eyeKit = kit[3].g; 
    bulb.material.uniforms.uColor.value.set(power > .5 && Math.sin(t * 4) > 0 ? '#ffc928' : '#ff6b1a');
    const wave = ease(u, 9.6, 10); arms[1].rotation.z = wave * (2.5 + (still ? 0 : Math.sin(t * 7) * .28)); needle.rotation.z = Math.sin(t * 1.7) * .7;

    /* each job's part comes down on the arm; scrolling back takes it off again */
    let job = clamp(Math.floor(u - .35), 0, 4), jt = u - job; bot.updateMatrixWorld();
    kit.forEach((k, n) => { const c = ease(u, n + .42, n + .88); k.g.visible = u > n + .4; k.g.position.set(k.home.x + (1 - c) * 1.6, k.home.y + (1 - c) * 5, k.home.z + Math.sin(c * Math.PI) * 1.3); k.g.rotation.y = n == 1 ? (1 - c) * 6.283 : (1 - c) * .5; });
    const k = kit[job]; k.g.getWorldPosition(aim); aim.y += [1.5, 1.1, .5, .45, .7][job]; const off = ease(jt, .92, 1.25); aim.lerp(tmp.set(x + 2.4, 5.2, -.6), off);
    if (jt < .42) aim.set(x + 1.6, 6.4, -.6); fitter.root.visible = u > .35 && u < 5.7; fitter.reach(x + 1.9, aim, 1 - off);
    const drop = u - 2.86; screw.visible = drop > 0 && drop < .5; screw.position.set(2.86 * SP + 1.1 + drop * 1.5, Math.max(.05, 2.6 - drop * drop * 260), .7); screw.rotation.z = drop * 26;

    /* the giver arm: pick up, bring close, open. The same motion backwards puts it back. */
    lift = clamp(lift + (open ? dt / 1.35 : -dt / 1.0)); if (still) lift = open ? 1 : 0;
    const got = ease(lift, 0, .3), carry = ease(lift, .28, .8), apart = ease(lift, .72, 1);
    hold.set(x + (phone ? .45 : 1), phone ? 1.95 : 1.25, 4.2);
    let tgt = null;
    machines.forEach((m, n) => { const hx = m.p.at * SP + spread * (phone ? 1.05 : 1.3) + (x - m.p.at * SP) * .3; m.home.set(hx, .55, -2.9); const mine = held === m.p; m.g.visible = Math.abs(x - hx) < 14;
      m.g.position.copy(m.home); m.g.scale.setScalar(1.3); m.g.rotation.y = -.25;
      if (mine) { m.g.position.lerp(hold, carry); m.g.position.y += Math.sin(carry * Math.PI) * .9; m.g.scale.setScalar(mix(1.3, phone ? .98 : 1.15, carry)); m.g.rotation.y = mix(-.25, still ? .2 : Math.sin(t * .6) * .35, carry); tgt = m; }
      m.bits.forEach((q, z) => q.b.position.copy(q.o).multiplyScalar(mine ? apart * (1 + .0 * z) : 0)); if (mine && apart > 0) { const q = m.bits[[1, 2, 0][active]]; q.b.position.addScaledVector(q.o, apart * .55); }
      if (m.g.visible) m.tick(t); });
    giver.root.visible = u > 5.5 && u < 9.3; const show_ = near;
    if (tgt && lift > 0) { tgt.g.updateMatrixWorld(); tmp.copy(tgt.grip).applyMatrix4(tgt.bits[1].b.matrixWorld); aim.set(x + 2.6, 5.1, -1).lerp(tmp, got); giver.reach(mix(x + 1.2, tgt.g.position.x + 1.6, got), aim, got, 1); }
    else { aim.set(x + 2.6 + (still ? 0 : Math.sin(t * .9) * .2), 5.0 + (1 - show_) * 2, -1); giver.reach(x + 1.2, aim, 0, 1); }
    machines.forEach(m => m.g.visible &&= !(open && held !== m.p));

    /* the bench */
    const bx = 9 * SP + spread * 1.05; bench.position.set(bx, .55 * 0 , -1.9); bench.visible = Math.abs(x - bx) < 14; bench.scale.setScalar(phone ? .95 : 1.12);
    const s = 1 - Math.exp(-dt * 6), q = still ? 1 : s; st.z = mix(st.z, stage < 2 ? .03 : 1, q); st.cut = mix(st.cut, stage < 2 ? -.4 : stage == 2 ? 1.9 : 4.6, q); st.paint = mix(st.paint, stage == 3 ? 0 : 1, q); st.note = mix(st.note, stage == 0 ? 1 : 0, q);
    ch.scale.z = st.z; ch.position.z = mix(-.6, .1, st.z); ch.rotation.y = st.z * (still ? -.3 : -.3 + (stage == 4 ? Math.sin(t * 1.2) * .3 : 0)); ch.rotation.z = (1 - st.z) * st.note * .06;
    BL.cut.value = st.cut > 4.4 ? 99 : st.cut; BL.paint.value = st.paint; BL.paper.value.copy(PAPER).lerp(NOTE, st.note); BL.line.value.copy(WHITE).lerp(pencil, st.note); note.material.uniforms.uColor.value.copy(BL.paper.value); note.rotation.z = st.note * -.05; note.position.y = 1.8; note.visible = stage < 3;

    /* speech */
    const n = Math.round(u); if (n !== sayN) { sayN = n; say.textContent = SAY[n]; }
    sayPos.set(bot.position.x + (phone ? -.4 : -.2), phone ? 3.7 : 4.05, 0).project(cam); const sx = clamp((sayPos.x + 1) / 2 * w, 10, w - say.offsetWidth - 10), sy = (1 - sayPos.y) / 2 * h - say.offsetHeight;
    say.style.transform = `translate(${sx}px,${Math.max(sy, 66)}px)`; say.style.opacity = Math.abs(u - n) < .22 ? 1 : 0;
    R.render(scene, cam);
  }
  /* one bad frame must not take the text down with it */
  R.setAnimationLoop(t => { if (document.hidden) { prev = t; return; } try { frame(t); } catch (e) { R.setAnimationLoop(null); console.error(e); document.body.classList.add('no3d'); } });
}
$('#c').addEventListener('webglcontextlost', () => document.body.classList.add('no3d'));
try { factory(); } catch (e) { console.warn('Showing the page without 3D', e); document.body.classList.add('no3d'); }
if (location.hash.length > 1) show(location.hash.slice(1));
}
