// Best times kept in the browser, one per course and gear. Only timed runs
// count; the stored time includes missed-gate penalties. Storage can be
// missing or throw (private modes, blocked storage), so every access is
// guarded and the game works without it.

import { isGear } from "./gear.js";

export const BEST_TIMES_KEY = "everest-downhill:best-times:v1";

function load(storage) {
  try {
    const parsed = JSON.parse(storage?.getItem(BEST_TIMES_KEY) ?? "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

const valid = (t) => typeof t === "number" && Number.isFinite(t) && t > 0;

export function readBestTimes(storage, courseId) {
  const course = load(storage)[courseId] ?? {};
  const out = {};
  for (const [gear, time] of Object.entries(course)) if (isGear(gear) && valid(time)) out[gear] = time;
  return out;
}

// Records a finished run's result and returns { best, improved }.
export function recordBestTime(storage, courseId, gear, result) {
  const previous = readBestTimes(storage, courseId)[gear] ?? null;
  if (!isGear(gear) || result.practice || !valid(result.time)) return { best: previous, improved: false };
  if (previous != null && previous <= result.time) return { best: previous, improved: false };

  const all = load(storage);
  all[courseId] = { ...(all[courseId] ?? {}), [gear]: result.time };
  try {
    storage?.setItem(BEST_TIMES_KEY, JSON.stringify(all));
  } catch {
    // Not saved; the time still counts for this visit.
  }
  return { best: result.time, improved: true };
}

export function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
