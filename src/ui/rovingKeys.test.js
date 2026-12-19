import test from "node:test";
import assert from "node:assert/strict";
import { rovingIndex } from "./rovingKeys.js";

test("arrows step and wrap", () => {
  assert.equal(rovingIndex("ArrowRight", 0, 6), 1);
  assert.equal(rovingIndex("ArrowDown", 2, 6), 3);
  assert.equal(rovingIndex("ArrowRight", 5, 6), 0);
  assert.equal(rovingIndex("ArrowLeft", 0, 6), 5);
  assert.equal(rovingIndex("ArrowUp", 3, 6), 2);
});

test("Home and End jump to the ends", () => {
  assert.equal(rovingIndex("Home", 4, 6), 0);
  assert.equal(rovingIndex("End", 1, 6), 5);
});

test("other keys are not handled", () => {
  assert.equal(rovingIndex("Enter", 0, 6), null);
  assert.equal(rovingIndex("a", 0, 6), null);
});
