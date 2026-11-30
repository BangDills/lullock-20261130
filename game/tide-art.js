import { breathingCue } from './tide-puzzle.js';

export function paintTideglass(canvas, state, still) {
  const ctx = canvas.getContext('2d');
  const cx = 400, cy = 307;
  ctx.clearRect(0, 0, 800, 620);
  const dusk = state.dim;
  const ink = (alpha = 1) => `rgba(214,190,150,${alpha * (1 - dusk * .38)})`;
  ctx.save();
  ctx.translate(cx, cy);
  const halo = ctx.createRadialGradient(0, 0, 40, 0, 0, 287);
  halo.addColorStop(0, `rgba(177,148,105,${.09 * (1 - dusk)})`);
  halo.addColorStop(.8, 'rgba(177,148,105,.025)');
  halo.addColorStop(1, 'rgba(177,148,105,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, 287, 0, 7); ctx.fill();
  for (let i = 0; i < 70; i++) {
    const a = i * 2.399963, r = 275 + (i % 9) * 3.2;
    ctx.fillStyle = ink(i % 7 === 0 ? .38 : .13);
    ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, i % 7 === 0 ? 1.4 : .7, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = ink(.22); ctx.lineWidth = .8;
  ctx.beginPath(); ctx.arc(0, 0, 255, .04, Math.PI * 2 - .04); ctx.stroke();
  for (let i = 0; i < 96; i++) {
    const a = i / 96 * Math.PI * 2, r = i % 8 === 0 ? 261 : 258;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * 254, Math.sin(a) * 254); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
  }
  ctx.save(); ctx.translate(0, -278);
  ctx.fillStyle = ink(.78); ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7); ctx.fill();
  ctx.fillStyle = `rgb(${Math.round(55 - dusk * 30)},${Math.round(54 - dusk * 29)},${Math.round(57 - dusk * 29)})`;
  ctx.beginPath(); ctx.arc(4, -3, 7, 0, 7); ctx.fill(); ctx.restore();
  ctx.setLineDash([2, 8]); ctx.strokeStyle = ink(.3);
  ctx.beginPath(); ctx.moveTo(0, -263); ctx.lineTo(0, -63); ctx.stroke(); ctx.setLineDash([]);
  const radii = [222, 174, 126];
  radii.forEach((r, i) => {
    const settled = i < state.active || i === state.active && state.settling > 0;
    const active = i === state.active;
    ctx.save(); ctx.rotate(state.angles[i]);
    const ring = ctx.createRadialGradient(0, 0, r - 26, 0, 0, r + 18);
    ring.addColorStop(0, `rgba(119,111,96,${.045 * (1 - dusk * .5)})`);
    ring.addColorStop(.6, `rgba(178,155,113,${(active ? .12 : .06) * (1 - dusk * .5)})`);
    ring.addColorStop(1, 'rgba(107,100,88,.015)');
    ctx.fillStyle = ring; ctx.beginPath(); ctx.arc(0, 0, r + 18, 0, 7); ctx.arc(0, 0, r - 25, 0, 7, true); ctx.fill();
    ctx.lineWidth = active ? 1.4 : .7; ctx.strokeStyle = ink(active ? .64 : settled ? .32 : .25);
    ctx.beginPath(); ctx.arc(0, 0, r + 17, -Math.PI / 2 + .07, Math.PI * 1.5 - .07); ctx.stroke();
    ctx.lineWidth = .7; ctx.strokeStyle = ink(.23);
    ctx.beginPath(); ctx.arc(0, 0, r - 23, 0, 7); ctx.stroke();
    for (let j = 0; j < 28; j++) {
      const a = j / 28 * Math.PI * 2 + .07;
      ctx.save(); ctx.rotate(a);
      ctx.strokeStyle = ink(j % 4 === 0 ? .39 : .19); ctx.lineWidth = .65;
      ctx.beginPath(); ctx.moveTo(0, -r + 19); ctx.quadraticCurveTo(-13, -r + 3, 0, -r - 10); ctx.quadraticCurveTo(13, -r + 3, 0, -r + 19); ctx.stroke();
      if (j % 4 === 0) { ctx.fillStyle = ink(.42); ctx.beginPath(); ctx.arc(0, -r, 1.3, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    ctx.strokeStyle = ink(active ? .9 : .54); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-5, -r - 21); ctx.lineTo(0, -r - 28); ctx.lineTo(5, -r - 21); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -r - 15); ctx.lineTo(0, -r + 19); ctx.stroke();
    ctx.fillStyle = ink(active ? .8 : .35); ctx.beginPath(); ctx.arc(0, -r - 18, 2.5, 0, 7); ctx.fill();
    ctx.restore();
  });
  ctx.fillStyle = `rgba(22,28,35,${.46 + dusk * .25})`;
  ctx.beginPath(); ctx.arc(0, 0, 94, 0, 7); ctx.fill();
  const breathing = state.breath >= 0;
  if (!breathing) {
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 88, 0, 7); ctx.clip();
    for (let n = 0; n < 8; n++) {
      ctx.strokeStyle = ink(.12 + n * .015); ctx.lineWidth = .8;
      ctx.beginPath(); ctx.moveTo(-100, 13 + n * 9); ctx.bezierCurveTo(-44, -11 + n * 9, 25, 45 + n * 4, 102, 4 + n * 9); ctx.stroke();
    }
    for (let n = -3; n <= 3; n++) {
      const x = n * 16;
      ctx.strokeStyle = ink(.38); ctx.lineWidth = .8;
      ctx.beginPath(); ctx.moveTo(x, 46); ctx.bezierCurveTo(x - 11, 12, x + 13, 4, x + 5, -31 - (3 - Math.abs(n)) * 9); ctx.stroke();
      for (let k = 0; k < 3; k++) {
        const y = 14 - k * 16, dir = k % 2 ? -1 : 1;
        ctx.beginPath(); ctx.moveTo(x + 1, y); ctx.quadraticCurveTo(x + 22 * dir, y - 19, x + 3, y - 14); ctx.stroke();
      }
    }
    ctx.fillStyle = ink(.76); ctx.beginPath(); ctx.arc(2, -55, 7, 0, 7); ctx.fill();
    ctx.restore();
  } else {
    const expansion = still ? .45 : breathingCue(state).expansion;
    ctx.strokeStyle = ink(.22); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, 74 + expansion * 16, 0, 7); ctx.stroke();
  }
  ctx.strokeStyle = ink(.4); ctx.lineWidth = .7;
  ctx.beginPath(); ctx.arc(0, 0, 94, 0, 7); ctx.stroke();
  ctx.fillStyle = ink(.48); ctx.font = '9px Arial'; ctx.textAlign = 'center';
  ctx.fillText(breathing ? 'THE STILL WATER' : 'THE TIDAL GARDEN', 0, 285);
  ctx.restore();
}
