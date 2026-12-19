import { test } from "node:test";
import assert from "node:assert/strict";
import { LANDMARKS } from "../discover/landmarks.js";
import { PEAKS } from "../discover/peaks.js";
import { CHECKPOINTS } from "./route.js";
import { focusName, focusValue, parseFocus, shareUrl } from "./focusParam.js";

test("parses checkpoints, peaks and landmarks", () => {
  assert.deepEqual(parseFocus("c2"), { checkpoint: 2 });
  assert.deepEqual(parseFocus("lhotse"), { place: "lhotse" });
  assert.deepEqual(parseFocus("hillary-step"), { place: "hillary-step" });
  for (const value of [null, "", "nope", "C2", "constructor"]) assert.equal(parseFocus(value), null, String(value));
});

test("round-trips every id", () => {
  CHECKPOINTS.forEach((checkpoint, index) => {
    assert.equal(focusValue(index, null), checkpoint.id);
    assert.deepEqual(parseFocus(checkpoint.id), { checkpoint: index });
  });
  for (const { id } of [...PEAKS, ...LANDMARKS]) {
    assert.equal(focusValue(null, id), id);
    assert.deepEqual(parseFocus(id), { place: id });
  }
  assert.equal(focusValue(null, null), null);
});

test("ids don't collide across checkpoints, peaks and landmarks", () => {
  const ids = [...CHECKPOINTS, ...PEAKS, ...LANDMARKS].map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("every id has a name for the share message", () => {
  for (const { id, name } of [...CHECKPOINTS, ...PEAKS, ...LANDMARKS]) assert.equal(focusName(id), name);
  assert.equal(focusName("nope"), null);
  assert.equal(focusName(null), null);
});

test("share links use the entry page and only the focus parameter", () => {
  assert.equal(shareUrl("https://example.org", "c2"), "https://example.org/?focus=c2");
  assert.equal(shareUrl("https://example.org", "hillary-step", "/everest/"), "https://example.org/everest/?focus=hillary-step");
  assert.equal(shareUrl("http://localhost:5173", null), "http://localhost:5173/");
});
