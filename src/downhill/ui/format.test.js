import { test } from "node:test";
import assert from "node:assert/strict";
import { formatTime, kmh, spokenTime } from "./format.js";

test("times read as m:ss.cc", () => {
  assert.equal(formatTime(0), "0:00.00");
  assert.equal(formatTime(57.326), "0:57.33");
  assert.equal(formatTime(59.999), "1:00.00");
  assert.equal(formatTime(62.5), "1:02.50");
  assert.equal(formatTime(null), "–:––.––");
  assert.equal(spokenTime(58.31), "58.31 seconds");
  assert.equal(spokenTime(62.5), "1 minute 2.50 seconds");
  assert.equal(kmh(10), 36);
});
