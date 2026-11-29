// Dim progress: as rings settle into alignment the night slowly dims —
// the sky darkens, stars come out, and the pad quiets a little.

export function dimTarget(aligned) {
  return aligned / 3;
}

export function easeDim(current, target, dt) {
  const k = Math.min(1, dt * 0.7);
  return current + (target - current) * k;
}

// Pad loudness as a function of dim: full at dusk, softer at deep night.
export function audioLevel(dim) {
  return 1 - dim * 0.45;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mix(c1, c2, t) {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t)),
  ];
}

const SKY_BRIGHT = { top: [76, 80, 130], bottom: [124, 104, 152] };
const SKY_DIM = { top: [10, 13, 34], bottom: [26, 20, 64] };

export function skyColors(dim) {
  return {
    top: mix(SKY_BRIGHT.top, SKY_DIM.top, dim),
    bottom: mix(SKY_BRIGHT.bottom, SKY_DIM.bottom, dim),
  };
}

export function rgb(c) {
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}
