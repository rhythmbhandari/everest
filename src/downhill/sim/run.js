// One run down a course: rider, gates in order, timer and result.
//
// A gate is judged when the rider crosses its line: passed between the
// poles, missed otherwise. Missing a gate adds a time penalty but the run
// goes on to the finish. Practice runs judge gates the same way but have no
// timer and no result time.

import { createRider, stepRider } from "./rider.js";

export const STEP = 1 / 120;
export const MISSED_GATE_PENALTY = 5; // seconds
const MAX_FRAME = 0.1; // longer frames (a stalled tab) are cut to this

export function createRun(track, gear, { practice = false } = {}) {
  return {
    phase: "running",
    gear: gear.id,
    practice,
    time: 0,
    elapsed: null,
    rider: createRider(track),
    gates: track.gates.map(() => "pending"),
    nextGate: 0,
    bumps: 0,
  };
}

// Advances a run by one fixed step. Returns the new run and the events of
// the step ({ type: "gate", index, passed } and { type: "finish" }).
export function stepRun(run, input, track, gear) {
  const events = [];
  const finished = run.phase === "finished";
  // After the finish the rider slows to a stop in the run-out.
  const rider = stepRider(run.rider, finished ? { steer: 0, brake: 1 } : input, STEP, track, gear);
  const time = run.time + STEP;
  let { gates, nextGate, elapsed, phase, bumps } = run;
  if (rider.bumped) bumps += 1;

  if (!finished) {
    const from = run.rider;
    const crossX = (lineS) => {
      const t = rider.s === from.s ? 1 : (lineS - from.s) / (rider.s - from.s);
      return from.x + (rider.x - from.x) * t;
    };

    while (nextGate < track.gates.length && rider.s >= track.gates[nextGate].s) {
      const gate = track.gates[nextGate];
      const passed = Math.abs(crossX(gate.s) - gate.x) <= gate.width / 2;
      if (gates === run.gates) gates = [...gates];
      gates[nextGate] = passed ? "passed" : "missed";
      events.push({ type: "gate", index: nextGate, passed });
      nextGate += 1;
    }

    if (rider.s >= track.length) {
      const t = rider.s === from.s ? 1 : (track.length - from.s) / (rider.s - from.s);
      elapsed = run.time + STEP * t;
      phase = "finished";
      events.push({ type: "finish" });
    }
  }

  return { run: { ...run, rider, time, gates, nextGate, elapsed, phase, bumps }, events };
}

// Runs fixed steps for a frame of `dt` seconds. `carry` is the leftover time
// from the previous frame.
export function advanceRun(run, input, dt, carry, track, gear) {
  let left = carry + Math.min(dt, MAX_FRAME);
  const events = [];
  let next = run;
  while (left >= STEP) {
    const result = stepRun(next, input, track, gear);
    next = result.run;
    events.push(...result.events);
    left -= STEP;
  }
  return { run: next, events, carry: left };
}

export function runResult(run) {
  const missed = run.gates.filter((g) => g === "missed").length;
  const passed = run.gates.filter((g) => g === "passed").length;
  if (run.practice || run.elapsed == null) {
    return { practice: run.practice, finished: run.phase === "finished", passed, missed, total: run.gates.length };
  }
  const penalty = missed * MISSED_GATE_PENALTY;
  return {
    practice: false,
    finished: true,
    passed,
    missed,
    total: run.gates.length,
    elapsed: run.elapsed,
    penalty,
    time: run.elapsed + penalty,
  };
}

// The gate progress shown while riding: gates judged so far and missed.
export function gateProgress(run) {
  return { judged: run.nextGate, total: run.gates.length, missed: run.gates.filter((g) => g === "missed").length };
}
