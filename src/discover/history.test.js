import { test } from "node:test";
import assert from "node:assert/strict";
import { CHECKPOINTS } from "../expedition/route.js";
import { HERITAGE, HISTORY } from "./history.js";

test("history runs in chronological order with unique ids", () => {
  HISTORY.slice(1).forEach((entry, i) => assert.ok(entry.year >= HISTORY[i].year, entry.id));
  const ids = [...HISTORY, ...HERITAGE].map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("every entry cites a source", () => {
  for (const entry of [...HISTORY, ...HERITAGE]) {
    assert.match(entry.source, /^https:\/\/en\.wikipedia\.org\/wiki\//, entry.id);
    assert.ok(entry.text.length > 40, entry.id);
  }
});

test("map links point at checkpoints that exist", () => {
  const ids = new Set(CHECKPOINTS.map((c) => c.id));
  for (const entry of HISTORY.filter((e) => e.place)) assert.ok(ids.has(entry.place.checkpoint), entry.id);
});
