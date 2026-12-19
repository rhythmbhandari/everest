import { test } from "node:test";
import assert from "node:assert/strict";
import { CHECKPOINTS } from "./route.js";
import { EXPEDITION_HOME, HANDOFF_KEY, returnPath, safeReturnPath, saveHandoff, takeClimb, validClimb } from "./handoff.js";

const total = CHECKPOINTS.length;

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

test("the climb and address survive a trip to Downhill, and the climb is restored once", () => {
  const storage = memoryStorage();
  saveHandoff(storage, { path: "/?focus=c2", expedition: { status: "active", reached: 3, focus: 2, rests: 1 } });
  assert.equal(returnPath(storage), "/?focus=c2");
  assert.deepEqual(takeClimb(storage, total), { status: "active", reached: 3, rests: 1 });
  assert.equal(takeClimb(storage, total), null);
  assert.equal(returnPath(storage), "/?focus=c2");
});

test("only expedition addresses are used to return", () => {
  assert.equal(safeReturnPath("/"), "/");
  assert.equal(safeReturnPath("/?focus=sum"), "/?focus=sum");
  assert.equal(safeReturnPath("/#top"), "/#top");
  for (const bad of ["/downhill/", "//evil.example/", "https://evil.example/", "/elsewhere", "", null, 7]) {
    assert.equal(safeReturnPath(bad), EXPEDITION_HOME, String(bad));
  }
  assert.equal(returnPath(memoryStorage()), EXPEDITION_HOME);
  assert.equal(returnPath(null), EXPEDITION_HOME);
});

test("impossible climbs are dropped", () => {
  assert.deepEqual(validClimb({ status: "idle", reached: 0, rests: 4 }, total), { status: "idle", reached: 0, rests: 0 });
  assert.deepEqual(validClimb({ status: "complete", reached: total, rests: 0 }, total), { status: "complete", reached: total, rests: 0 });
  for (const bad of [
    { status: "active", reached: 0 },
    { status: "active", reached: total },
    { status: "complete", reached: 2 },
    { status: "idle", reached: 2 },
    { status: "active", reached: 2, rests: -1 },
    { status: "active", reached: 1.5 },
    { status: "flying", reached: 1 },
    null,
  ]) {
    assert.equal(validClimb(bad, total), null, JSON.stringify(bad));
  }
  const storage = memoryStorage();
  storage.setItem(HANDOFF_KEY, "{oops");
  assert.equal(takeClimb(storage, total), null);
});
