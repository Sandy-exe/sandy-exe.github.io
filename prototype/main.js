import { ITEMS, MOODS, STAGES, STOPS, TOOLS } from './content.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the page itself: everything here works without 3D ---------- */
const secs = $$('main section'), look = $('#look');
const state = { stage: 2, mood: null, open: null, active: 0 };

const chips = kind => ITEMS.filter(i => i.kind === kind).map(i => `<button class="chip" data-look="${i.id}">${i.name}</button>`).join('');
$('#crates').innerHTML = chips('crate'); $('#certs').innerHTML = chips('cert');
$('#sheets').innerHTML = ITEMS.filter(i => i.kind === 'sheet').map(i => `<li><button data-look="${i.id}">${i.name}</button></li>`).join('');
$$('.tools').forEach(d => d.innerHTML = TOOLS.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join(''));
$('#plainItems').innerHTML = ITEMS.filter(i => i.kind !== 'sheet').map(i => `<li>${i.link ? `<a href="${i.link[1]}" target="_blank" rel="noopener">${i.name}</a>` : i.name}. ${i.line}</li>`).join('');
$('#plainSheets').innerHTML = ITEMS.filter(i => i.kind === 'sheet').map(i => `<li><a href="${i.link[1]}" target="_blank" rel="noopener">${i.name}</a></li>`).join('');

$('#stages').insertAdjacentHTML('beforeend', STAGES.map((s, i) => `<label><input type="radio" name="stage" value="${i}" ${i === 2 ? 'checked' : ''}><span>${s[0]}</span></label>`).join(''));
const setStage = i => { state.stage = i; $('#stageText').textContent = STAGES[i][1]; }; setStage(2);
$('#stages').addEventListener('change', e => setStage(+e.target.value));

$('#moods').innerHTML = MOODS.map(m => `<button class="chip" data-mood="${m.id}" aria-pressed="false">${m.name}</button>`).join('');
function setMood(id) { state.mood = id; $$('#moods button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mood === id)); const m = MOODS.find(m => m.id === id); $('#moodText').textContent = m ? m.text : 'Pick one and see what it does to the robot.'; document.body.classList.toggle('film', id === 'english'); }
setMood(null); $('#moods').onclick = e => { const id = e.target.dataset.mood; if (id) setMood(state.mood === id ? null : id); };

$$('.plainly').forEach(b => b.onclick = () => { $('#plain').showModal(); $('#plain').scrollTop = 0; });
$('#tour').onclick = () => $('#plain').close();

/* the scroll position where a section's card sits in its reading place */
const stop = s => innerWidth <= 760 ? s.offsetTop + s.offsetHeight - innerHeight : s.offsetTop + s.offsetHeight / 2 - innerHeight / 2;
/* where the visitor is: 0 = first stop, 1 = second, and everything between */
function where() {
  const y = scrollY, c = secs.map(stop); if (y <= 0) return 0;
  c[0] = 0; c[c.length - 1] = Math.min(c[c.length - 1], document.documentElement.scrollHeight - innerHeight);
  for (let i = 1; i < c.length; i++) if (y < c[i]) return i - 1 + (y - c[i - 1]) / (c[i] - c[i - 1]);
  return c.length - 1;
}

let from = null;
/* quick ways around: the belt runs there, fast */
$$('[data-go]').forEach(b => b.onclick = () => { if (state.open) { from = null; putBack(); } const s = secs[+b.dataset.go], t = s.querySelector('h2'); setTimeout(() => scrollTo({ top: Math.min(stop(s), document.documentElement.scrollHeight - innerHeight), behavior: still ? 'instant' : 'smooth' }), 30); t.tabIndex = -1; t.focus({ preventScroll: true }); });
const mark = () => { const n = where(), at = n < .5 ? 0 : n < 5.5 ? 5 : n < 8.5 ? 6 : n < 10.5 ? 9 : n < 11.5 ? 0 : n < 12.5 ? 12 : 13; $$('nav button').forEach(b => b.setAttribute('aria-current', +b.dataset.go === at)); };
addEventListener('scroll', () => { mark(); if (state.mood && Math.abs(where() - 11) > .5) setMood(null); }, { passive: true }); mark();

const tabs = $$('[role=tab]'), openTab = n => tabs.forEach((t, i) => { const on = i === n; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; });
tabs.forEach((t, i) => { t.onclick = () => openTab(i); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + tabs.length) % tabs.length; openTab(n); tabs[n].focus(); } }; });

let openAt = 0, pushed = false;
function show(id) {
  const p = ITEMS.find(p => p.id === id);
  if (!p) { if (state.open) { state.open = null; look.classList.remove('on'); document.body.classList.remove('looking'); from?.focus({ preventScroll: true }); from = null; } return; }
  state.open = p; state.active = 0;
  const mid = stop(secs[p.stop]); if (Math.abs(scrollY - mid) > innerHeight * .3) scrollTo({ top: mid, behavior: 'instant' }); openAt = scrollY;
  $('#lookT').textContent = p.name; $('#lookP').textContent = p.line;
  $('#parts').innerHTML = (p.parts || []).map((x, i) => `<li><button aria-expanded="${!i}">${x[0]}</button><p ${i ? 'hidden' : ''}>${x[1]}</p></li>`).join('');
  const a = $('#code'); a.style.display = p.link ? '' : 'none'; if (p.link) { a.textContent = p.link[0]; a.href = p.link[1]; }
  look.scrollTop = 0; look.classList.add('on'); document.body.classList.add('looking');
  setTimeout(() => look.focus({ preventScroll: true }), 60);
}
const pick = id => { from = document.activeElement; pushed = true; location.hash = id; };
const putBack = () => { if (!state.open) return; if (pushed) { pushed = false; history.back(); } else { try { history.replaceState(null, '', '#'); } catch {} show(null); } };
addEventListener('hashchange', () => show(location.hash.slice(1)));
$('#back').onclick = putBack;
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#plain').open) putBack(); });
$$('[data-look]').forEach(b => b.onclick = () => pick(b.dataset.look));
$('#parts').onclick = e => { const b = e.target.closest('button'); if (!b) return;
  $$('#parts button').forEach((x, i) => { const on = x === b; x.setAttribute('aria-expanded', on); x.nextElementSibling.hidden = !on; if (on) state.active = i; }); };
addEventListener('scroll', () => { if (state.open && Math.abs(scrollY - openAt) > 140) { openAt = scrollY; putBack(); } }, { passive: true });

/* ---------- the factory ---------- */
const flat2d = e => { console.warn('Showing the page without 3D.', e); document.body.classList.add('no3d'); };
$('#c').addEventListener('webglcontextlost', () => flat2d('The graphics context was lost'));
import('./factory.js').then(m => m.factory({ state, still, where, pick, secs, onFail: flat2d })).catch(flat2d);
if (location.hash.length > 1) show(location.hash.slice(1));
