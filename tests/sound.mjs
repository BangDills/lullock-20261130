import assert from 'node:assert/strict';
import { createQuietSound } from '../game/quiet-sound.js';

const levels = [], waves = [];
class LocalAudio {
  currentTime = 1;
  destination = {};
  createGain() {
    const node = { gain: { value: 0, setTargetAtTime(value, when, ramp) { levels.push({ value, when, ramp }); } }, connect() { return node; } };
    return node;
  }
  createOscillator() {
    const wave = { frequency: {}, connect(node) { return node; }, start() {} };
    waves.push(wave);
    return wave;
  }
  async resume() {}
}
globalThis.window = { AudioContext: LocalAudio };
const sound = createQuietSound();
assert.equal(await sound.toggle(), true);
assert.equal(waves.length, 3);
assert.ok(waves.every(wave => wave.type === 'sine'));
sound.quieten(0, false, false);
sound.quieten(.5, false, false);
sound.quieten(.9, false, false);
assert.ok(levels[0].value > levels[1].value && levels[1].value > levels[2].value);
sound.quieten(1, false, false);
assert.equal(levels.at(-1).value, 0);
sound.quieten(.5, true, false);
assert.equal(levels.at(-1).value, 0);
sound.quieten(0, false, true);
assert.equal(levels.at(-1).value, 0);
assert.equal(await sound.toggle(), false);
sound.quieten(0, false, false);
assert.equal(levels.at(-1).value, 0);
assert.ok(levels.every(level => level.ramp >= 1.6 && level.value <= .026));
console.log('PASS: opt-in three-sine audio, monotonic quietening, breathing/background silence, no sudden gain jumps');
