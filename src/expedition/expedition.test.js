import { test } from "node:test";
import assert from "node:assert/strict";
import { CHECKPOINTS, ROUTE_LINE } from "./route.js";
import { checkpointState, expeditionReducer, initialExpedition, statusMessage } from "./expedition.js";

const total = CHECKPOINTS.length;
const reduce = (state, ...actions) => actions.reduce((s, a) => expeditionReducer(s, a, total), state);

test("start, climb to the summit, then restart", () => {
  let state = reduce(initialExpedition, { type: "start" });
  assert.deepEqual(state, { status: "active", reached: 1, focus: 0, rests: 0 });
  assert.equal(checkpointState(state, 0), "current");
  assert.equal(checkpointState(state, 1), "next");

  for (let i = 1; i < total; i++) state = reduce(state, { type: "advance" });
  assert.equal(state.status, "complete");
  assert.equal(state.reached, total);
  assert.equal(state.focus, total - 1);
  assert.match(statusMessage(state, CHECKPOINTS), /Summit reached/);

  assert.equal(reduce(state, { type: "advance" }), state);
  assert.equal(reduce(state, { type: "restart" }), initialExpedition);
});

test("advance does nothing before the climb starts", () => {
  assert.equal(reduce(initialExpedition, { type: "advance" }), initialExpedition);
});

test("focus moves the view without changing progress", () => {
  const state = reduce(initialExpedition, { type: "start" }, { type: "focus", index: 5 });
  assert.equal(state.reached, 1);
  assert.equal(state.focus, 5);
  assert.equal(reduce(state, { type: "focus", index: 99 }), state);
  assert.equal(reduce(state, { type: "focus", index: -1 }), state);
  assert.equal(reduce(state, { type: "overview" }).focus, null);
});

test("route line runs from Base Camp to the summit", () => {
  const near = ([lat, lon], c) => Math.hypot(lat - c.lat, lon - c.lon) < 0.001;
  assert.ok(near(ROUTE_LINE[0], CHECKPOINTS[0]));
  assert.ok(near(ROUTE_LINE.at(-1), CHECKPOINTS.at(-1)));
});
