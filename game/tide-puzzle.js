export const TAU = Math.PI * 2;
export const wrap = angle => ((angle + Math.PI) % TAU + TAU) % TAU - Math.PI;
export const createEvening = () => ({ angles: [1.14, -1.32, .92], active: 0, dim: 0, targetDim: 0, settling: 0, breath: -1, done: false, assist: false });

export function turnVeil(state, direction, seconds) {
  if (state.active >= 3 || state.settling || state.breath >= 0) return;
  state.angles[state.active] = wrap(state.angles[state.active] + Math.sign(direction) * Math.min(seconds, .05) * .34);
}

export function settleVeil(state) {
  if (state.active >= 3 || state.settling) return false;
  if (Math.abs(wrap(state.angles[state.active])) > .16) return false;
  state.settling = 3.8;
  state.assist = false;
  state.targetDim = (state.active + 1) / 3;
  return true;
}

export function advanceEvening(state, elapsed) {
  const dt = Math.max(0, Math.min(elapsed, .05));
  state.dim += (state.targetDim - state.dim) * (1 - Math.exp(-dt / 2.8));
  if (state.assist && !state.settling && state.active < 3) {
    const angle = wrap(state.angles[state.active]);
    if (Math.abs(angle) > .018) turnVeil(state, -Math.sign(angle), dt);
    else { state.angles[state.active] = 0; state.assist = false; }
  }
  if (state.settling > 0) {
    state.angles[state.active] *= Math.exp(-dt * 2.2);
    state.settling = Math.max(0, state.settling - dt);
    if (!state.settling) {
      state.angles[state.active] = 0;
      state.active += 1;
      if (state.active === 3) state.breath = 0;
    }
  } else if (state.breath >= 0 && !state.done) {
    state.breath += dt;
    if (state.breath >= 20) { state.breath = 20; state.done = true; }
  }
}

export function breathingCue(state) {
  if (state.done) return { word: 'Rest here.', note: 'The day can wait. Goodnight.', expansion: 0 };
  const phase = Math.max(0, state.breath) % 10;
  const inhale = phase < 4;
  return {
    word: inhale ? 'Breathe in' : 'Breathe out',
    note: inhale ? 'Let your shoulders soften.' : 'Let the day fall away.',
    expansion: inhale ? (1 - Math.cos(Math.PI * phase / 4)) / 2 : (1 + Math.cos(Math.PI * (phase - 4) / 6)) / 2,
  };
}
