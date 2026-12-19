// Picks a camera position that can see `target` over the terrain. Candidates
// keep the requested distance and start from the requested heading and
// elevation angle, turning a little at a time before climbing, so the view
// moves as little as possible. `surfaceY(x, z)` is the terrain height in world
// units. Headings follow three's Spherical theta: atan2(x, z) around +y.

const CLEARANCE = 0.08;
const SAMPLES = 64;
const NEAR_TARGET = 0.94; // the last stretch grazes the surface at the target
const TURNS = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6].map((step) => (step * Math.PI) / 6);
const CLIMBS = [0, 0.15, 0.3, 0.45];
const MAX_ELEVATION = 1.35;

function place(target, distance, heading, elevation) {
  const flat = distance * Math.cos(elevation);
  return {
    x: target.x + flat * Math.sin(heading),
    y: target.y + distance * Math.sin(elevation),
    z: target.z + flat * Math.cos(heading),
  };
}

export function hasLineOfSight(surfaceY, from, to) {
  for (let i = 0; i <= SAMPLES; i++) {
    const t = (i / SAMPLES) * NEAR_TARGET;
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;
    const z = from.z + (to.z - from.z) * t;
    if (surfaceY(x, z) + CLEARANCE > y) return false;
  }
  return true;
}

export function findViewpoint({ surfaceY, target, distance, heading, elevation }) {
  for (const climb of CLIMBS) {
    const angle = Math.min(MAX_ELEVATION, elevation + climb);
    for (const turn of TURNS) {
      const position = place(target, distance, heading + turn, angle);
      if (hasLineOfSight(surfaceY, position, target)) return position;
    }
  }
  return place(target, distance, heading, MAX_ELEVATION);
}
