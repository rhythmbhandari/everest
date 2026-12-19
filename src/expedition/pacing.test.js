import test from "node:test";
import assert from "node:assert/strict";
import { guidelineNights } from "./acclimatisation.js";
import { expeditionReducer, initialExpedition } from "./expedition.js";
import { climbActions, nightOf, pacing, pacingLine } from "./pacing.js";
import { CHECKPOINTS } from "./route.js";

const total = CHECKPOINTS.length;
const run = (...types) => types.reduce((state, type) => expeditionReducer(state, { type }, total), initialExpedition);

test("the guideline's first night at each camp", () => {
  assert.deepEqual(
    CHECKPOINTS.slice(0, -1).map((c) => guidelineNights(c.elevation)),
    [7, 10, 10, 13, 14],
  );
});

test("the climb starts on the guideline's night for Base Camp and asks to rest before Camp I", () => {
  const state = run("start");
  assert.equal(nightOf(state, CHECKPOINTS), 7);
  const pace = pacing(state, CHECKPOINTS);
  assert.equal(pace.ahead, 0);
  assert.equal(pace.next.camp.name, "Camp I");
  assert.equal(pace.next.restNights, 2);
  assert.deepEqual(climbActions(state, CHECKPOINTS), {
    primary: { type: "rest", label: "Rest a night" },
    secondary: { type: "advance", label: "Climb anyway" },
  });
  assert.equal(pacingLine(state, CHECKPOINTS), "Night 7 · guideline: 2 more nights here before Camp I");
});

test("resting until the guideline allows makes climbing the main action", () => {
  const state = run("start", "rest", "rest");
  assert.equal(nightOf(state, CHECKPOINTS), 9);
  assert.equal(pacing(state, CHECKPOINTS).next.restNights, 0);
  assert.deepEqual(climbActions(state, CHECKPOINTS).primary, { type: "advance", label: "Climb to Camp I" });
  assert.equal(pacingLine(state, CHECKPOINTS), "Night 9 · guideline: ready for Camp I");
});

test("climbing early is allowed and counted as nights ahead of the guideline", () => {
  const state = run("start", "advance");
  assert.equal(state.reached, 2);
  assert.equal(nightOf(state, CHECKPOINTS), 8);
  assert.equal(pacing(state, CHECKPOINTS).ahead, 2);
  assert.equal(pacingLine(state, CHECKPOINTS), "Night 8 · 2 nights ahead of the guideline · 1 more night here before Camp II");
  // Resting at Camp I catches up with the guideline.
  assert.equal(pacing(run("start", "advance", "rest", "rest"), CHECKPOINTS).ahead, 0);
});

test("at the guideline pace Camp IV is night 14 and the summit is a day trip", () => {
  const atCamp4 = run("start", "rest", "rest", "advance", "advance", "rest", "advance", "advance");
  assert.equal(CHECKPOINTS[atCamp4.reached - 1].name, "Camp IV · South Col");
  assert.equal(nightOf(atCamp4, CHECKPOINTS), 14);
  assert.equal(pacing(atCamp4, CHECKPOINTS).ahead, 0);
  assert.equal(pacing(atCamp4, CHECKPOINTS).next, null);
  assert.equal(climbActions(atCamp4, CHECKPOINTS).primary.label, "Climb to Summit");
  assert.equal(pacingLine(atCamp4, CHECKPOINTS), "Night 14 · summit day from here");

  const summit = expeditionReducer(atCamp4, { type: "advance" }, total);
  assert.equal(summit.status, "complete");
  assert.equal(nightOf(summit, CHECKPOINTS), 14);
  assert.equal(climbActions(summit, CHECKPOINTS).primary.type, "restart");
});

test("rest only counts during the climb, advancing keeps it, restart clears it", () => {
  assert.equal(run("rest"), initialExpedition);
  const resting = run("start", "rest");
  assert.equal(resting.rests, 1);
  assert.equal(resting.focus, 0);
  assert.equal(expeditionReducer(resting, { type: "advance" }, total).rests, 1);
  assert.equal(run("start", "rest", "restart").rests, 0);
  assert.equal(pacing(initialExpedition, CHECKPOINTS), null);
});
