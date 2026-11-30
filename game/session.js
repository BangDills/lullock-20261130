import { createEvening, turnVeil, settleVeil, advanceEvening, breathingCue, wrap } from './tide-puzzle.js';
import { paintTideglass } from './tide-art.js';
import { createQuietSound } from './quiet-sound.js';

const byId = id => document.getElementById(id);
const setText = (id, text) => { if (byId(id).textContent !== text) byId(id).textContent = text; };
let evening = createEvening();
let direction = 0, pointerDirection = 0, pointerMovedAt = 0, previous = 0, soundClock = 0;
let still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = byId('tideglass'), sound = createQuietSound();
byId('motion').setAttribute('aria-pressed', String(still));

function settle() {
  if (settleVeil(evening)) byId('guidance').textContent = 'A little quieter. Let this veil come to rest.';
  else if (evening.active < 3 && !evening.settling) byId('guidance').textContent = 'A little closer to the moon. There is no hurry.';
}
function release() { direction = 0; pointerDirection = 0; }
for (const [id, sign] of [['left', -1], ['right', 1]]) {
  const button = byId(id);
  button.addEventListener('pointerdown', event => { button.setPointerCapture(event.pointerId); direction = sign; evening.assist = false; });
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('click', event => { if (event.detail === 0) { turnVeil(evening, sign, .05); } });
}
byId('settle').addEventListener('click', settle);
byId('assist').addEventListener('click', () => { evening.assist = true; byId('guidance').textContent = 'Let it drift. Settle whenever it feels right.'; });
byId('sound').addEventListener('click', async () => {
  try {
    const enabled = await sound.toggle();
    byId('sound').setAttribute('aria-pressed', String(enabled));
    byId('sound').innerHTML = enabled ? 'Sound on <span aria-hidden="true">♪</span>' : 'Sound off <span aria-hidden="true">♪</span>';
  } catch { byId('sound').textContent = 'Quiet mode'; }
});
byId('motion').addEventListener('click', () => { still = !still; byId('motion').setAttribute('aria-pressed', String(still)); byId('motion').textContent = still ? 'Motion softened' : 'Less motion'; });
byId('again').addEventListener('click', () => { evening = createEvening(); release(); setText('guidance', 'Turn until the little seam meets the moon.'); });
window.addEventListener('keydown', event => {
  if (['ArrowLeft', 'ArrowRight'].includes(event.key)) { event.preventDefault(); direction = event.key === 'ArrowLeft' ? -1 : 1; evening.assist = false; }
  if (event.key === 'Enter' && event.target === document.body) { event.preventDefault(); settle(); }
});
window.addEventListener('keyup', event => { if (event.key.startsWith('Arrow')) release(); });
window.addEventListener('blur', release);
document.addEventListener('visibilitychange', () => { release(); sound.quieten(evening.dim, evening.breath >= 0, document.hidden); });
let pointerAngle = null;
function angleFromPointer(event) {
  const box = canvas.getBoundingClientRect();
  const scale = Math.min(box.width / canvas.width, box.height / canvas.height);
  const left = box.left + (box.width - canvas.width * scale) / 2;
  const top = box.top + (box.height - canvas.height * scale) / 2;
  return Math.atan2((event.clientY - top) / scale - 307, (event.clientX - left) / scale - 400);
}
canvas.addEventListener('pointerdown', event => { canvas.setPointerCapture(event.pointerId); pointerAngle = angleFromPointer(event); evening.assist = false; });
canvas.addEventListener('pointermove', event => {
  if (pointerAngle === null) return;
  const angle = angleFromPointer(event), delta = wrap(angle - pointerAngle);
  pointerDirection = Math.abs(delta) > .002 ? Math.sign(delta) : 0;
  pointerMovedAt = performance.now();
  pointerAngle = angle;
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(name, () => { pointerAngle = null; pointerDirection = 0; });

function frame(now) {
  const dt = previous ? Math.min((now - previous) / 1000, .05) : 0;
  previous = now;
  if (!document.hidden) {
    const dragging = now - pointerMovedAt < 120 ? pointerDirection : 0;
    if (direction || dragging) turnVeil(evening, direction || dragging, dt);
    const activeBefore = evening.active;
    advanceEvening(evening, dt);
    if (activeBefore !== evening.active && evening.active < 3) setText('guidance', 'Turn the next seam toward the moon. Take your time.');
  }
  document.documentElement.style.setProperty('--dusk', evening.dim.toFixed(4));
  const breathing = evening.breath >= 0;
  document.body.classList.toggle('finished', breathing);
  byId('controls').hidden = breathing;
  byId('breathing').hidden = !breathing;
  document.querySelector('.under-controls').hidden = breathing;
  byId('again').hidden = !evening.done;
  setText('veil-name', breathing ? 'NOTHING MORE TO DO' : ['THE OUTER VEIL', 'THE MIDDLE VEIL', 'THE INNER VEIL'][evening.active]);
  if (breathing) {
    const cue = breathingCue(evening);
    if (byId('breath-word').textContent !== cue.word) byId('breath-word').textContent = cue.word;
    if (byId('breath-note').textContent !== cue.note) byId('breath-note').textContent = cue.note;
    setText('guidance', evening.done ? 'You can close this little window now.' : 'Follow only if it feels comfortable.');
  } else if (!evening.settling && Math.abs(evening.angles[evening.active]) < .16) setText('guidance', 'The seam has found the moon. Let it settle.');
  for (const id of ['left', 'right', 'settle', 'assist']) byId(id).disabled = !!evening.settling;
  byId('step-turn').classList.toggle('current', !breathing && !evening.settling);
  byId('step-settle').classList.toggle('current', !!evening.settling);
  byId('step-breathe').classList.toggle('current', breathing);
  paintTideglass(canvas, evening, still);
  soundClock += dt;
  if (soundClock > .2 || document.hidden) { sound.quieten(evening.dim, evening.breath >= 0, document.hidden); soundClock = 0; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
