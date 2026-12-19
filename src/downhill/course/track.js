// Geometry of a course: the centre line, piste width, gradient and the
// height dropped, all as functions of `s` (metres down the fall line).
// Shared by the simulation, the scene and the grading.

const DEG = Math.PI / 180;
// Run-out kept beyond the finish line so riders can stop.
export const RUNOUT = 80;
// Soft snow between the piste edge and the tree line.
export const VERGE = 10;

const ease = (t) => (1 - Math.cos(Math.PI * t)) / 2;

function lookup(points, key, s, shape) {
  if (s <= points[0].s) return points[0][key];
  for (let i = 1; i < points.length; i++) {
    const b = points[i];
    if (s <= b.s) {
      const a = points[i - 1];
      const t = (s - a.s) / (b.s - a.s);
      return a[key] + (b[key] - a[key]) * shape(t);
    }
  }
  return points.at(-1)[key];
}

const linear = (t) => t;

export function buildTrack(course) {
  const end = course.length + RUNOUT;
  const gradient = (s) => lookup(course.gradient, "deg", s, linear) * DEG;
  const centerX = (s) => lookup(course.line, "x", s, ease);
  const halfWidth = (s) => lookup(course.width, "w", s, ease) / 2;

  // Height dropped from the start, integrated at 1 m steps.
  const drops = new Float64Array(Math.ceil(end) + 2);
  for (let i = 1; i < drops.length; i++) drops[i] = drops[i - 1] + Math.tan(gradient(i - 0.5));
  const drop = (s) => {
    const c = Math.min(Math.max(s, 0), drops.length - 1.001);
    const i = Math.floor(c);
    return drops[i] + (drops[i + 1] - drops[i]) * (c - i) + (s < 0 ? -s * Math.tan(gradient(0)) : 0);
  };

  const gates = [...course.gates]
    .sort((a, b) => a.s - b.s)
    .map((gate, index) => ({ ...gate, index, x: centerX(gate.s) + gate.offset }));

  return { course, length: course.length, end, gradient, centerX, halfWidth, drop, gates };
}

// Lateral limits: the groomed piste, then soft snow to the tree line.
export function edges(track, s) {
  const c = track.centerX(s);
  const h = track.halfWidth(s);
  return { center: c, pisteLeft: c - h, pisteRight: c + h, left: c - h - VERGE, right: c + h + VERGE };
}
