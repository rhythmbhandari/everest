// Course frame → scene. 1 unit = 1 m. The course runs toward −z and down;
// x is the same sideways offset as in the simulation.
//
// The simulation is flat across the slope. The scene adds banks beyond the
// piste edge and gentle bumps off-piste so the run reads as a valley; the
// rider follows the same surface.

import { edges } from "../course/track.js";

const BANK = 0.09; // rise per metre beyond the piste edge
const BANK_CURVE = 0.0035;

// Deterministic value noise, so the scene is the same on every visit.
function hash(i, j) {
  const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return h - Math.floor(h);
}

function noise(x, y) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const fx = x - i;
  const fy = y - j;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash(i, j);
  const b = hash(i + 1, j);
  const c = hash(i, j + 1);
  const d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function surfaceY(track, s, x) {
  const side = edges(track, s);
  const beyond = Math.max(0, x - side.pisteRight, side.pisteLeft - x);
  const bumps = beyond > 0 ? (noise(x / 9, s / 9) - 0.5) * Math.min(1, beyond / 8) * 1.6 : 0;
  return -track.drop(s) + BANK * beyond + BANK_CURVE * beyond * beyond + bumps;
}

export function toWorld(track, s, x, lift = 0) {
  return [x, surfaceY(track, s, x) + lift, -s];
}

// A seeded random sequence (mulberry32) for tree placement.
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
