import assert from 'node:assert/strict';
import { createEvening, turnVeil, settleVeil, advanceEvening, breathingCue, wrap } from '../game/tide-puzzle.js';

const state = createEvening();
assert.equal(settleVeil(state), false);
assert.equal(state.active, 0);
const before = state.angles[0];
turnVeil(state, -1, 100);
assert.ok(Math.abs(state.angles[0] - before) < .018, 'A delayed frame cannot jump the ring');
for (let veil = 0; veil < 3; veil++) {
  state.assist = true;
  for (let i = 0; i < 300; i++) advanceEvening(state, .05);
  assert.ok(Math.abs(wrap(state.angles[veil])) < .02);
  assert.equal(settleVeil(state), true);
  const angle = state.angles[veil];
  turnVeil(state, 1, .05);
  assert.equal(state.angles[veil], angle, 'Settling locks the active veil');
  const dim = state.dim;
  for (let i = 0; i < 80; i++) advanceEvening(state, .05);
  assert.ok(state.dim > dim && state.dim <= 1);
  assert.equal(state.active, veil + 1);
}
assert.equal(state.done, false);
assert.equal(breathingCue(state).word, 'Breathe in');
for (let i = 0; i < 100; i++) advanceEvening(state, .05);
assert.equal(breathingCue(state).word, 'Breathe out');
for (let i = 0; i < 400; i++) advanceEvening(state, .05);
assert.equal(state.done, true);
assert.equal(breathingCue(state).word, 'Rest here.');
assert.ok(state.dim > .99);
console.log('PASS: bounded rotation, alignment, no fail state, settling, progressive dimming, two breathing cycles, rest');
