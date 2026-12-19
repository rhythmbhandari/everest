import { test } from "node:test";
import assert from "node:assert/strict";
import { CEDAR_LINE } from "../course/courses.js";
import { buildTrack, edges } from "../course/track.js";
import { gradeCourse } from "../course/grade.js";
import { GEAR } from "./gear.js";
import { createRider, stepRider } from "./rider.js";
import { advanceRun, createRun, gateProgress, MISSED_GATE_PENALTY, runResult, STEP, stepRun } from "./run.js";
import { BEST_TIMES_KEY, readBestTimes, recordBestTime } from "./bestTimes.js";

const track = buildTrack(CEDAR_LINE);
const MAX_STEPS = 120 * 240;

// A plain test rider: aims at the next gate's centre (then the finish),
// steering in proportion to the heading error. It uses only the player's
// inputs, so a finish here is a finish without assists.
function autopilot(run, gain) {
  const target = track.gates[run.nextGate] ?? { s: track.length + 20, x: track.centerX(track.length) };
  const r = run.rider;
  const desired = Math.atan2(target.x - r.x, Math.max(4, target.s - r.s));
  return { steer: Math.max(-1, Math.min(1, (desired - r.heading) * gain)), brake: 0 };
}

function ride(gear, policy, { practice = false } = {}) {
  let run = createRun(track, gear, { practice });
  for (let i = 0; i < MAX_STEPS && run.phase !== "finished"; i++) run = stepRun(run, policy(run), track, gear).run;
  return run;
}

test("Cedar Line grades as a beginner course on every factor", () => {
  const grade = gradeCourse(CEDAR_LINE);
  assert.equal(grade.label, "Beginner");
  for (const [name, factor] of Object.entries(grade.factors)) assert.equal(factor.level, 1, name);
  assert.ok(grade.factors.steepness.value < 15);
  assert.ok(grade.factors.width.value >= 30);
});

test("the grade takes the hardest factor", () => {
  const steep = { ...CEDAR_LINE, gradient: CEDAR_LINE.gradient.map((p) => ({ ...p, deg: 26 })) };
  assert.equal(gradeCourse(steep).label, "Advanced");
  assert.equal(gradeCourse({ ...CEDAR_LINE, surface: "ice" }).label, "Expert");
  assert.equal(gradeCourse({ ...CEDAR_LINE, surface: "powder" }).factors.surface.level, 2);
  assert.throws(() => gradeCourse({ ...CEDAR_LINE, surface: "slush" }));
});

test("every gate opening sits on the groomed piste", () => {
  for (const gate of track.gates) {
    const side = edges(track, gate.s);
    assert.ok(gate.x - gate.width / 2 >= side.pisteLeft && gate.x + gate.width / 2 <= side.pisteRight, `gate ${gate.index}`);
  }
});

for (const gear of Object.values(GEAR)) {
  test(`${gear.name}: finishes Cedar Line through every gate without assists`, () => {
    const run = ride(gear, (r) => autopilot(r, 2.2));
    assert.equal(run.phase, "finished");
    assert.deepEqual(run.gates, track.gates.map(() => "passed"));
    const result = runResult(run);
    assert.equal(result.missed, 0);
    assert.equal(result.penalty, 0);
    assert.ok(result.time > 35 && result.time < 90, `time ${result.time}`);
    assert.equal(run.bumps, 0);
  });
}

test("skis turn tighter than the board", () => {
  const radius = (gear) => {
    let r = createRider(track, { s: 100, speed: 12 });
    let turned = 0;
    let travelled = 0;
    for (let i = 0; i < 60; i++) {
      const next = stepRider(r, { steer: 1 }, STEP, track, gear);
      turned += next.heading - r.heading;
      travelled += Math.hypot(next.s - r.s, next.x - r.x);
      r = next;
    }
    return travelled / turned;
  };
  assert.ok(radius(GEAR.skis) < radius(GEAR.snowboard) * 0.8);
});

test("skis reach a new edge sooner", () => {
  const edgeAfter = (gear, seconds) => {
    let r = createRider(track, { s: 100, speed: 10, edge: -0.6 });
    for (let t = 0; t < seconds; t += STEP) r = stepRider(r, { steer: 0.6 }, STEP, track, gear);
    return r.edge;
  };
  assert.ok(edgeAfter(GEAR.skis, 0.2) > 0.45);
  assert.ok(edgeAfter(GEAR.snowboard, 0.2) < 0.2);
});

test("the board keeps more speed in a smooth carve than with jerky input", () => {
  const speedAfter = (gear, steerAt) => {
    let r = createRider(track, { s: 120, speed: 12, edge: 0.5 });
    for (let i = 0; i < 240; i++) r = stepRider(r, { steer: steerAt(i) }, STEP, track, gear);
    return r.speed;
  };
  const smooth = () => 0.5;
  const jerky = (i) => (Math.floor(i / 15) % 2 ? 0.5 : -0.5);
  const board = GEAR.snowboard;
  assert.ok(speedAfter(board, smooth) > speedAfter(board, jerky) + 1);
  // The board's held carve also beats the same carve on skis.
  assert.ok(speedAfter(board, smooth) > speedAfter(GEAR.skis, smooth));
});

test("braking slows the rider and stops at zero", () => {
  let r = createRider(track, { s: 200, speed: 10 });
  for (let i = 0; i < 120 * 6; i++) r = stepRider(r, { steer: 0, brake: 1 }, STEP, track, GEAR.skis);
  assert.equal(r.speed, 0);
});

test("gates are judged in course order, and a miss still lets the run finish", () => {
  // Ride straight down the fall line from the start, missing gates that are
  // off to the side.
  const run = ride(GEAR.skis, () => ({ steer: 0, brake: 0 }));
  assert.equal(run.phase, "finished");
  assert.ok(run.gates.every((g) => g !== "pending"));
  const result = runResult(run);
  assert.ok(result.missed > 0);
  assert.equal(result.passed + result.missed, track.gates.length);
  assert.equal(result.penalty, result.missed * MISSED_GATE_PENALTY);
  assert.ok(Math.abs(result.time - (result.elapsed + result.penalty)) < 1e-9);

  const order = [];
  let replay = createRun(track, GEAR.skis);
  while (replay.phase !== "finished") {
    const step = stepRun(replay, { steer: 0 }, track, GEAR.skis);
    for (const e of step.events) if (e.type === "gate") order.push(e.index);
    replay = step.run;
  }
  assert.deepEqual(order, track.gates.map((_, i) => i));
});

test("the finish time is interpolated to the line and the run-out stops the rider", () => {
  let run = ride(GEAR.skis, (r) => autopilot(r, 2.2));
  assert.ok(run.elapsed <= run.time && run.elapsed > run.time - STEP);
  const at = run.elapsed;
  for (let i = 0; i < 120 * 10; i++) run = stepRun(run, { steer: 1 }, track, GEAR.skis).run;
  assert.equal(run.elapsed, at);
  assert.equal(run.rider.speed, 0);
  assert.ok(run.rider.s < track.end);
});

test("practice runs judge gates but have no time", () => {
  const run = ride(GEAR.snowboard, (r) => autopilot(r, 2.2), { practice: true });
  const result = runResult(run);
  assert.equal(result.practice, true);
  assert.equal(result.finished, true);
  assert.equal(result.time, undefined);
  assert.equal(result.passed, track.gates.length);
});

test("a retry starts a fresh run", () => {
  let run = ride(GEAR.skis, () => ({ steer: 0 }));
  const fresh = createRun(track, GEAR.skis);
  assert.notEqual(run.phase, fresh.phase);
  assert.equal(fresh.time, 0);
  assert.equal(fresh.nextGate, 0);
  assert.ok(fresh.gates.every((g) => g === "pending"));
  assert.deepEqual(gateProgress(fresh), { judged: 0, total: track.gates.length, missed: 0 });
  run = fresh;
  assert.equal(run.rider.s, 0);
});

test("long frames are cut so a stalled tab doesn't jump the rider", () => {
  const run = createRun(track, GEAR.skis);
  const { run: next, carry } = advanceRun(run, { steer: 0 }, 5, 0, track, GEAR.skis);
  assert.ok(next.time <= 0.1 + 1e-9);
  assert.ok(carry < STEP);
});

test("the tree line stops a rider leaving the course", () => {
  let r = createRider(track, { s: 100, x: edges(track, 100).right - 3, speed: 14, heading: 1.3 });
  let bumped = false;
  for (let i = 0; i < 120 * 4; i++) {
    r = stepRider(r, { steer: 1 }, STEP, track, GEAR.skis);
    bumped ||= r.bumped;
    assert.ok(r.x <= edges(track, r.s).right + 1e-9);
  }
  assert.ok(bumped);
});

test("a rider stopped across the slope in soft snow gets going again by steering back toward the piste", () => {
  for (const gear of Object.values(GEAR)) {
    const s = 150;
    let r = createRider(track, { s, x: edges(track, s).pisteRight + 5, heading: 1.39, speed: 0 });
    for (let i = 0; i < 120 * 2; i++) r = stepRider(r, { steer: 0 }, STEP, track, gear);
    assert.ok(r.speed < 0.5, `${gear.id} stays put across the slope`);
    for (let i = 0; i < 120 * 6; i++) r = stepRider(r, { steer: Math.max(-1, Math.min(1, (-0.3 - r.heading) * 2)) }, STEP, track, gear);
    assert.ok(r.speed > 4, `${gear.id} moving again at ${r.speed.toFixed(1)} m/s`);
  }
});

function memoryStorage() {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), data };
}

test("best times are kept per gear and only improve", () => {
  const storage = memoryStorage();
  const id = CEDAR_LINE.id;
  assert.deepEqual(readBestTimes(storage, id), {});
  assert.deepEqual(recordBestTime(storage, id, "skis", { practice: false, time: 60 }), { best: 60, improved: true });
  assert.deepEqual(recordBestTime(storage, id, "skis", { practice: false, time: 65 }), { best: 60, improved: false });
  assert.deepEqual(recordBestTime(storage, id, "snowboard", { practice: false, time: 70 }), { best: 70, improved: true });
  assert.deepEqual(recordBestTime(storage, id, "skis", { practice: false, time: 55.5 }), { best: 55.5, improved: true });
  assert.deepEqual(readBestTimes(storage, id), { skis: 55.5, snowboard: 70 });
  // Practice runs and unknown gear are never stored.
  assert.equal(recordBestTime(storage, id, "skis", { practice: true }).improved, false);
  assert.equal(recordBestTime(storage, id, "sled", { practice: false, time: 1 }).improved, false);
  assert.deepEqual(readBestTimes(storage, id), { skis: 55.5, snowboard: 70 });
});

test("best times survive bad or missing storage", () => {
  const broken = memoryStorage();
  broken.setItem(BEST_TIMES_KEY, "{not json");
  assert.deepEqual(readBestTimes(broken, "cedar-line"), {});
  broken.setItem(BEST_TIMES_KEY, JSON.stringify({ "cedar-line": { skis: -3, snowboard: "x", sled: 9 } }));
  assert.deepEqual(readBestTimes(broken, "cedar-line"), {});
  assert.deepEqual(readBestTimes(null, "cedar-line"), {});
  const throwing = { getItem: () => null, setItem: () => { throw new Error("quota"); } };
  assert.deepEqual(recordBestTime(throwing, "cedar-line", "skis", { practice: false, time: 50 }), { best: 50, improved: true });
});
