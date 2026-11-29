// Breathing cue: once all three gaps align and hold for a short beat, a
// circle slowly swells (breathe in, ~4 s) and shrinks (breathe out, ~6 s),
// three breaths, then done.

export const BREATH_IN = 4;
export const BREATH_OUT = 6;
export const BREATH_COUNT = 3;

export function createBreath() {
  return { active: false, breath: 0, phase: 'in', t: 0, done: false };
}

export function resetBreath(b) {
  b.active = false;
  b.breath = 0;
  b.phase = 'in';
  b.t = 0;
  b.done = false;
}

export function updateBreath(b, dt) {
  if (!b.active || b.done) return;
  b.t += dt;
  const dur = b.phase === 'in' ? BREATH_IN : BREATH_OUT;
  if (b.t >= dur) {
    b.t = 0;
    if (b.phase === 'in') {
      b.phase = 'out';
    } else {
      b.phase = 'in';
      b.breath += 1;
      if (b.breath >= BREATH_COUNT) {
        b.done = true;
        b.active = false;
      }
    }
  }
}

// 0 at the start of an inhale, 1 at its peak; reversed during an exhale.
export function breathProgress(b) {
  if (b.phase === 'in') return Math.min(1, b.t / BREATH_IN);
  return Math.max(0, 1 - b.t / BREATH_OUT);
}

export function breathRadius(b) {
  return 52 + breathProgress(b) * 48;
}

export function breathLabel(b) {
  return b.phase === 'in' ? 'tarik napas…' : 'hembus napas…';
}
