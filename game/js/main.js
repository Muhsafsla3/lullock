// Bootstrap + state: drag rings with the pointer, click a ring to select it
// and nudge with arrow keys. ?shot=start|play|end pins a deterministic state
// for screenshots: bright opening, mid-session, breathing cue.

import {
  TARGET,
  alignedCount,
  createPuzzle,
  gapOffset,
  isAligned,
  normAngle,
  pickRing,
  rotateRing,
} from './puzzle.js';
import { drawScene, CX, CY } from './render.js';
import { PadAudio } from './audio.js';
import { audioLevel, dimTarget, easeDim } from './dim.js';
import { createBreath, resetBreath, updateBreath } from './breath.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const hintEl = document.getElementById('hint');
const muteBtn = document.getElementById('mute');
const endEl = document.getElementById('end');
const againBtn = document.getElementById('again');

const params = new URLSearchParams(location.search);
const shot = params.get('shot') || 'start';

let puzzle = createPuzzle();
let dim = 0;
let fireflyP = 0;
let breath = createBreath();
let settleDelay = 0;
let time = 0;
let lastTs = 0;

const audio = new PadAudio();

function applyShot(s) {
  if (s === 'play') {
    // Mid-session: two rings aligned, one still out, night two-thirds dim.
    puzzle.rings[0].angle = TARGET;
    puzzle.rings[0].settled = true;
    puzzle.rings[1].angle = TARGET;
    puzzle.rings[1].settled = true;
    puzzle.rings[2].angle = 1.15;
    puzzle.rings[2].settled = false;
    dim = 2 / 3;
    fireflyP = 2 / 3;
  } else if (s === 'end') {
    // Breathing cue: all gaps aligned, deep night, second breath mid-inhale.
    for (const r of puzzle.rings) {
      r.angle = TARGET;
      r.settled = true;
    }
    dim = 1;
    fireflyP = 1;
    breath.active = true;
    breath.breath = 1;
    breath.phase = 'in';
    breath.t = 2.0;
  }
}

applyShot(shot);

// Read-only test hook: lets the local screenshot script verify ring state.
window.__lullock = {
  get puzzle() { return puzzle; },
  get dim() { return dim; },
  get aligned() { return alignedCount(puzzle); },
  get breathDone() { return breath.done; },
};

// A ring that drifts into alignment settles with a soft snap and a chime;
// dragging it away again un-settles it.
function checkSettled() {
  for (const ring of puzzle.rings) {
    if (!ring.settled && isAligned(ring)) {
      ring.settled = true;
      ring.angle = TARGET;
      audio.chime();
    } else if (ring.settled && !isAligned(ring)) {
      ring.settled = false;
    }
  }
}

function toCanvas(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * 1280,
    y: ((e.clientY - rect.top) / rect.height) * 800,
  };
}

let dragging = -1;
let lastAngle = 0;
let moved = 0;

canvas.addEventListener('pointerdown', (e) => {
  audio.ensure();
  const p = toCanvas(e);
  const dx = p.x - CX;
  const dy = p.y - CY;
  const idx = pickRing(puzzle, Math.hypot(dx, dy));
  if (idx < 0) return;
  dragging = idx;
  puzzle.selected = idx;
  lastAngle = Math.atan2(dy, dx);
  moved = 0;
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (dragging < 0) return;
  const p = toCanvas(e);
  const angle = Math.atan2(p.y - CY, p.x - CX);
  const delta = normAngle(angle - lastAngle);
  lastAngle = angle;
  moved += Math.abs(delta);
  rotateRing(puzzle, dragging, delta);
  checkSettled();
});

canvas.addEventListener('pointerup', (e) => {
  if (dragging < 0) return;
  // A tap without dragging just selects the ring for arrow keys.
  if (moved < 0.02) puzzle.selected = dragging;
  dragging = -1;
  void e;
});

window.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  audio.ensure();
  const step = e.key === 'ArrowLeft' ? -0.035 : 0.035;
  rotateRing(puzzle, puzzle.selected, step);
  checkSettled();
  e.preventDefault();
});

muteBtn.addEventListener('click', () => {
  audio.ensure();
  const off = audio.toggleMute();
  muteBtn.classList.toggle('off', off);
  muteBtn.textContent = off ? '♪̸' : '♪';
});

againBtn.addEventListener('click', () => {
  puzzle = createPuzzle();
  dim = 0;
  fireflyP = 0;
  settleDelay = 0;
  resetBreath(breath);
  endEl.hidden = true;
  hintEl.hidden = false;
});

function frame(ts) {
  const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  time += dt;

  const aligned = alignedCount(puzzle);
  dim = easeDim(dim, dimTarget(aligned), dt);
  audio.setLevel(audioLevel(dim));
  fireflyP += (aligned / 3 - fireflyP) * Math.min(1, dt * 0.9);

  if (aligned === 3 && !breath.active && !breath.done) {
    settleDelay += dt;
    if (settleDelay >= 0.9) breath.active = true;
  } else {
    settleDelay = 0;
  }
  updateBreath(breath, dt);
  if (breath.done && endEl.hidden) {
    endEl.hidden = false;
    hintEl.hidden = true;
  }

  drawScene(ctx, { puzzle, dim, fireflyP, breath, time });
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
