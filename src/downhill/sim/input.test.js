import { test } from "node:test";
import assert from "node:assert/strict";
import { createInputState, KEY_RAMP, padSteer, readInput, releaseAll } from "./input.js";

test("a held key eases to full steer, and releasing eases back", () => {
  const state = createInputState();
  state.right = true;
  assert.ok(Math.abs(readInput(state, KEY_RAMP / 2).steer - 0.5) < 1e-9);
  assert.equal(readInput(state, KEY_RAMP).steer, 1);
  state.right = false;
  assert.equal(readInput(state, KEY_RAMP).steer, 0);
  state.left = true;
  state.right = true;
  assert.equal(readInput(state, 1).steer, 0);
});

test("touch steering and braking work together and override the keys", () => {
  const state = createInputState();
  state.left = true;
  state.touchSteer = 0.4;
  state.touchBrake = true;
  assert.deepEqual(readInput(state, 1), { steer: 0.4, brake: 1 });
  releaseAll(state);
  assert.deepEqual(readInput(state, 1), { steer: 0, brake: 0 });
});

test("the touch pad maps position to steer with a dead zone", () => {
  assert.equal(padSteer(100, 200), 0);
  assert.equal(padSteer(104, 200), 0);
  assert.equal(padSteer(0, 200), -1);
  assert.equal(padSteer(200, 200), 1);
  assert.ok(padSteer(150, 200) > 0.5 && padSteer(150, 200) < 0.7);
});
