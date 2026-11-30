export function createQuietSound() {
  let context, gain, enabled = false;
  return {
    async toggle() {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return false;
        context = new Audio();
        gain = context.createGain(); gain.gain.value = 0; gain.connect(context.destination);
        [130.81, 196, 261.62].forEach((frequency, index) => {
          const wave = context.createOscillator(), level = context.createGain();
          wave.type = 'sine'; wave.frequency.value = frequency;
          level.gain.value = [1, .24, .12][index];
          wave.connect(level).connect(gain); wave.start();
        });
      }
      await context.resume();
      enabled = !enabled;
      return enabled;
    },
    quieten(dim, finished, hidden) {
      if (!gain) return;
      const target = enabled && !hidden && !finished ? .026 * (1 - Math.max(0, Math.min(1, dim))) ** 2 : 0;
      gain.gain.setTargetAtTime(target, context.currentTime, 1.6);
    },
  };
}
