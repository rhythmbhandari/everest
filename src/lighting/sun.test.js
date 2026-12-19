import { test } from "node:test";
import assert from "node:assert/strict";
import { nepalHour, nepalTimeOnDay, solarPosition, sunDirection } from "./sun.js";

const SUMMIT = { lat: 27.9881, lon: 86.925 };
const at = (iso) => solarPosition(new Date(iso), SUMMIT.lat, SUMMIT.lon);
const near = (actual, expected, tolerance, label) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `${label}: ${actual.toFixed(2)}, expected ${expected}`);

// Solar noon at 86.925° E is ~06:10 UTC; the elevation is 90° − |lat − declination|.
test("noon elevation matches the solstice and equinox geometry", () => {
  near(at("2024-06-21T06:12:00Z").elevation, 90 - (27.9881 - 23.44), 0.6, "June solstice");
  near(at("2024-12-21T06:10:00Z").elevation, 90 - (27.9881 + 23.44), 0.6, "December solstice");
  near(at("2024-03-20T06:18:00Z").elevation, 90 - 27.9881, 0.6, "March equinox");
});

test("the sun rises in the east, sets in the west and is down at midnight", () => {
  const morning = at("2024-03-20T01:00:00Z"); // 06:45 Nepal time
  const evening = at("2024-03-20T12:30:00Z"); // 18:15 Nepal time
  near(morning.azimuth, 90, 10, "morning azimuth");
  near(evening.azimuth, 270, 10, "evening azimuth");
  assert.ok(at("2024-03-20T18:15:00Z").elevation < -40);
});

test("sun direction is a unit vector in world axes", () => {
  const east = sunDirection({ elevation: 0, azimuth: 90 });
  near(east.x, 1, 1e-9, "east x");
  const north = sunDirection({ elevation: 0, azimuth: 0 });
  near(north.z, -1, 1e-9, "north z");
  const d = sunDirection({ elevation: 35, azimuth: 200 });
  near(Math.hypot(d.x, d.y, d.z), 1, 1e-9, "length");
});

test("Nepal time helpers use UTC+05:45 and the Nepal calendar day", () => {
  const now = new Date("2024-06-20T20:00:00Z"); // 01:45 on 21 June in Nepal
  assert.equal(nepalTimeOnDay(now, 12).toISOString(), "2024-06-21T06:15:00.000Z");
  near(nepalHour(now), 1.75, 1e-9, "hour");
});
