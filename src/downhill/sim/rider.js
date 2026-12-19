// Rider physics in the course frame: `s` down the fall line, `x` across it,
// `heading` in radians from the fall line (positive turns toward +x),
// `speed` in m/s, `edge` the current edge angle in −1…1.
//
// Gravity along the direction of travel, snow friction, air drag, braking,
// and the speed lost to turning and skidding. The numbers are tuned for a
// game and kept within plausible ranges (top speeds near 60 km/h on a
// beginner slope).

import { edges } from "../course/track.js";

const G = 9.81;
const MU_PISTE = 0.05;
const MU_SOFT = 0.1; // extra friction off the groomed piste
const DRAG = 0.0055; // ½ρCdA/m, per metre
const MAX_HEADING = (80 * Math.PI) / 180;
const PUSH = 0.7; // skating start and flat run-out, m/s²
const PUSH_BELOW = 3;
const BUMP_KEEP = 0.55; // speed kept after running into the tree line
const BUMP_HEADING = (12 * Math.PI) / 180;
const CARVE_MIN = 0.2;
const CARVE_MAX = 0.8;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function createRider(track, start = {}) {
  return { s: 0, x: track.centerX(0), heading: 0, speed: 3, edge: 0, bumped: false, ...start };
}

// Advances `rider` by `dt` seconds and returns the new state.
// `input` is { steer: −1…1, brake: 0…1 }.
export function stepRider(rider, input, dt, track, gear) {
  const steer = clamp(input.steer ?? 0, -1, 1);
  const brake = clamp(input.brake ?? 0, 0, 1);

  const edge = rider.edge + (steer - rider.edge) * Math.min(1, dt / gear.edgeLag);
  const skid = Math.abs(steer - edge);
  const speedFactor = clamp(rider.speed / 6, 0.35, 1);
  let heading = clamp(rider.heading + edge * gear.turnRate * speedFactor * dt, -MAX_HEADING, MAX_HEADING);

  const slope = track.gradient(rider.s);
  const side = edges(track, rider.s);
  const onPiste = rider.x >= side.pisteLeft && rider.x <= side.pisteRight;

  const carving = Math.abs(edge) >= CARVE_MIN && Math.abs(edge) <= CARVE_MAX ? clamp(1 - skid * 4, 0, 1) : 0;
  const mu = MU_PISTE * (1 - gear.carveGlide * carving) + (onPiste ? 0 : MU_SOFT);

  let accel =
    G * Math.sin(slope) * Math.cos(heading) -
    mu * G * Math.cos(slope) -
    DRAG * rider.speed * rider.speed -
    rider.speed * (gear.turnDrag * edge * edge + gear.skidDrag * skid) -
    brake * gear.brakeDecel;
  if (brake === 0 && rider.speed < PUSH_BELOW) accel += PUSH;

  let speed = Math.max(0, rider.speed + accel * dt);
  const s = rider.s + speed * Math.cos(heading) * dt;
  let x = rider.x + speed * Math.sin(heading) * dt;

  // The tree line: stop at it, lose speed and turn back toward the piste.
  const limit = edges(track, s);
  let bumped = false;
  if (x < limit.left || x > limit.right) {
    const fromRight = x > limit.right;
    x = fromRight ? limit.right : limit.left;
    heading = fromRight ? -BUMP_HEADING : BUMP_HEADING;
    speed *= BUMP_KEEP;
    bumped = true;
  }

  return { s, x, heading, speed, edge, bumped, onPiste };
}
