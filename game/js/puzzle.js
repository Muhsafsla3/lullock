// Ring puzzle logic: three concentric rings around the moon, each with one gap.
// A ring is aligned when its gap points straight up (TARGET). No score, no timer,
// no fail state — rings just settle softly into place.

export const TARGET = -Math.PI / 2;
export const TOLERANCE = 0.1; // radians; inside this, a ring counts as aligned
export const GAP_HALF = 0.28; // half-width of the visible gap, in radians

export function normAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function createPuzzle() {
  return {
    rings: [
      { radius: 250, angle: 0.9, settled: false },
      { radius: 195, angle: 2.6, settled: false },
      { radius: 140, angle: 4.4, settled: false },
    ],
    selected: 0,
  };
}

export function gapOffset(ring) {
  return normAngle(ring.angle - TARGET);
}

export function isAligned(ring) {
  return Math.abs(gapOffset(ring)) <= TOLERANCE;
}

export function alignedCount(puzzle) {
  let n = 0;
  for (const r of puzzle.rings) if (isAligned(r)) n++;
  return n;
}

export function rotateRing(puzzle, index, delta) {
  const ring = puzzle.rings[index];
  ring.angle = normAngle(ring.angle + delta);
}

// Nearest ring to a pointer distance from the centre, or -1 if too far away.
export function pickRing(puzzle, dist) {
  let best = -1;
  let bestDist = 30;
  puzzle.rings.forEach((r, i) => {
    const d = Math.abs(dist - r.radius);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  });
  return best;
}
