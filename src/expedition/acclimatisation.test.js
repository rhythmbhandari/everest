import { test } from "node:test";
import assert from "node:assert/strict";
import { CHECKPOINTS } from "./route.js";
import { acclimatisation, guidelineNights } from "./acclimatisation.js";

test("guideline nights from 3,000 m", () => {
  assert.equal(guidelineNights(2800), 0);
  assert.equal(guidelineNights(3500), 1);
  assert.equal(guidelineNights(4000), 3); // two 500 m nights plus one extra
  assert.equal(guidelineNights(5364), 7);
  assert.equal(guidelineNights(7906), 14);
});

test("legs along the route", () => {
  const bc = acclimatisation(CHECKPOINTS, 0);
  assert.equal(bc.gain, null);
  assert.equal(bc.sleeps, true);

  const c1 = acclimatisation(CHECKPOINTS, 1);
  assert.deepEqual([c1.from, c1.gain, c1.overGuideline], ["Base Camp", 701, true]);

  const c2 = acclimatisation(CHECKPOINTS, 2);
  assert.deepEqual([c2.gain, c2.overGuideline], [335, false]);

  const summit = acclimatisation(CHECKPOINTS, CHECKPOINTS.length - 1);
  assert.deepEqual([summit.gain, summit.sleeps, summit.overGuideline, summit.nights], [943, false, false, null]);
});
