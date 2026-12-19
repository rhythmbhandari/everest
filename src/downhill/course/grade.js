// One grading scale for every course in the game. Each factor gets a level
// from 1 (beginner) to 4 (expert) against fixed thresholds, and the course
// takes its hardest factor's level: a run is as hard as its hardest part.
// These are the game's own thresholds, not a resort standard.

import { buildTrack } from "./track.js";

export const LEVELS = Object.freeze([
  null,
  { level: 1, label: "Beginner", symbol: "circle" },
  { level: 2, label: "Intermediate", symbol: "square" },
  { level: 3, label: "Advanced", symbol: "diamond" },
  { level: 4, label: "Expert", symbol: "double-diamond" },
]);

// Upper bounds for levels 1–3; anything beyond is level 4.
const STEEPNESS_DEG = [15, 22, 30]; // steepest 30 m stretch
const WIDTH_M = [30, 20, 12]; // narrowest piste (lower is harder)
const SPACING_M = [60, 40, 25]; // closest pair of gates (lower is harder)
const OBSTACLES_PER_KM = [0, 5, 15];
export const SURFACES = Object.freeze({ groomed: 1, powder: 2, variable: 3, ice: 4 });

const above = (value, bounds) => 1 + bounds.filter((b) => value > b).length;
const below = (value, bounds) => 1 + bounds.filter((b) => value < b).length;

export function gradeCourse(course) {
  const track = buildTrack(course);

  let steepest = 0;
  for (let s = 0; s + 30 <= course.length; s += 5) {
    const deg = (Math.atan((track.drop(s + 30) - track.drop(s)) / 30) * 180) / Math.PI;
    steepest = Math.max(steepest, deg);
  }

  let narrowest = Infinity;
  for (let s = 0; s <= course.length; s += 5) narrowest = Math.min(narrowest, track.halfWidth(s) * 2);

  let spacing = Infinity;
  for (let i = 1; i < track.gates.length; i++) spacing = Math.min(spacing, track.gates[i].s - track.gates[i - 1].s);

  const obstaclesPerKm = (course.obstacles.length / course.length) * 1000;
  const surface = SURFACES[course.surface];
  if (!surface) throw new Error(`Unknown surface "${course.surface}"`);

  const factors = {
    steepness: { value: Math.round(steepest * 10) / 10, unit: "°", level: above(steepest, STEEPNESS_DEG) },
    width: { value: Math.round(narrowest), unit: "m", level: below(narrowest, WIDTH_M) },
    turnSpacing: { value: Math.round(spacing), unit: "m", level: below(spacing, SPACING_M) },
    surface: { value: course.surface, unit: "", level: surface },
    obstacles: { value: Math.round(obstaclesPerKm * 10) / 10, unit: "/km", level: above(obstaclesPerKm, OBSTACLES_PER_KM) },
  };
  const level = Math.max(...Object.values(factors).map((f) => f.level));
  return { ...LEVELS[level], factors };
}
