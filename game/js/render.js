// Canvas drawing, code only: indigo sky, stars, amber moon, three lavender
// rings with one gap each, a pale firefly, and the breathing circle.

import { GAP_HALF, TARGET } from './puzzle.js';
import { rgb, skyColors } from './dim.js';
import { breathLabel, breathRadius } from './breath.js';

export const CX = 640;
export const CY = 400;

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fixed stars so every load looks the same.
const STARS = (() => {
  const rnd = mulberry32(20261129);
  const arr = [];
  for (let i = 0; i < 110; i++) {
    arr.push({
      x: rnd() * 1280,
      y: rnd() * 800,
      r: 0.6 + rnd() * 1.6,
      tw: rnd() * Math.PI * 2,
    });
  }
  return arr;
})();

function drawSky(ctx, dim) {
  const c = skyColors(dim);
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, rgb(c.top));
  g.addColorStop(1, rgb(c.bottom));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 800);
}

function drawStars(ctx, dim, time) {
  if (dim <= 0.01) return;
  for (const s of STARS) {
    const twinkle = 0.55 + 0.45 * Math.sin(time * 0.5 + s.tw);
    ctx.globalAlpha = dim * twinkle * 0.9;
    ctx.fillStyle = '#e8e2f8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, dim) {
  // The moon dims with the night, but never goes out: at full dim it keeps
  // 65% of its light so the scene stays readable as it darkens.
  const moonLight = 1 - dim * 0.35;
  const glow = ctx.createRadialGradient(CX, CY, 30, CX, CY, 190);
  glow.addColorStop(0, `rgba(242, 200, 121, ${0.5 * moonLight})`);
  glow.addColorStop(1, 'rgba(242, 200, 121, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(CX, CY, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(242, 200, 121, ${moonLight})`;
  ctx.beginPath();
  ctx.arc(CX, CY, 54, 0, Math.PI * 2);
  ctx.fill();
  // Soft craters, barely there.
  ctx.fillStyle = `rgba(214, 164, 92, ${0.5 * moonLight})`;
  ctx.beginPath();
  ctx.arc(CX - 16, CY - 10, 9, 0, Math.PI * 2);
  ctx.arc(CX + 14, CY + 12, 7, 0, Math.PI * 2);
  ctx.arc(CX + 18, CY - 20, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawRings(ctx, puzzle) {
  puzzle.rings.forEach((ring, i) => {
    const selected = i === puzzle.selected;
    const start = ring.angle + GAP_HALF;
    const end = ring.angle - GAP_HALF + Math.PI * 2;
    ctx.beginPath();
    ctx.arc(CX, CY, ring.radius, start, end);
    ctx.strokeStyle = selected
      ? 'rgba(216, 202, 248, 0.95)'
      : 'rgba(185, 168, 232, 0.75)';
    ctx.lineWidth = selected ? 16 : 13;
    ctx.lineCap = 'round';
    ctx.stroke();
    // Faint guide tick at the top, where gaps belong.
    ctx.beginPath();
    ctx.arc(CX, CY, ring.radius, TARGET - 0.05, TARGET + 0.05);
    ctx.strokeStyle = 'rgba(242, 200, 121, 0.35)';
    ctx.lineWidth = selected ? 18 : 15;
    ctx.stroke();
  });
}

function drawFirefly(ctx, p, time) {
  // Drifts from the outer edge toward the moon as rings align.
  const angle = -2.35 + p * (TARGET - -2.35);
  const radius = 330 * (1 - p);
  const bob = Math.sin(time * 1.3) * 5;
  const x = CX + Math.cos(angle) * radius + bob;
  const y = CY + Math.sin(angle) * radius + Math.cos(time * 0.9) * 4;
  const glow = ctx.createRadialGradient(x, y, 1, x, y, 26);
  glow.addColorStop(0, 'rgba(245, 240, 200, 0.85)');
  glow.addColorStop(1, 'rgba(245, 240, 200, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5f0c8';
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawBreath(ctx, breath) {
  if (!breath.active) return;
  const r = breathRadius(breath);
  ctx.beginPath();
  ctx.arc(CX, CY, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(245, 240, 200, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = 'italic 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(245, 240, 200, 0.85)';
  ctx.fillText(breathLabel(breath), CX, CY + 118);
}

export function drawScene(ctx, state) {
  const { puzzle, dim, fireflyP, breath, time } = state;
  ctx.clearRect(0, 0, 1280, 800);
  drawSky(ctx, dim);
  drawStars(ctx, dim, time);
  drawMoon(ctx, dim);
  drawRings(ctx, puzzle);
  drawFirefly(ctx, fireflyP, time);
  drawBreath(ctx, breath);
}
