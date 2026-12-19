import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SUMMIT,
  compassPoint,
  currentHour,
  dailySummary,
  forecastUrl,
  conditionsAt,
  interpolateBetween,
  levelsAboveGround,
  parseForecast,
} from "./summitWeather.js";

const near = (actual, expected, tolerance, label) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} vs ${expected}`);

const level = (pressure, height, temperature, windSpeed, windFrom) => ({ pressure, height, temperature, windSpeed, windFrom });

test("the request asks GFS for four levels and its own surface pressure, in unix time", () => {
  const url = new URL(forecastUrl());
  assert.equal(url.origin, "https://api.open-meteo.com");
  assert.equal(url.searchParams.get("models"), "gfs_seamless");
  assert.equal(url.searchParams.get("timeformat"), "unixtime");
  assert.equal(url.searchParams.get("timezone"), "Asia/Kathmandu");
  assert.equal(Number(url.searchParams.get("latitude")), SUMMIT.lat);
  assert.equal(Number(url.searchParams.get("longitude")), SUMMIT.lon);
  const hourly = url.searchParams.get("hourly").split(",");
  assert.equal(url.searchParams.get("elevation"), "nan");
  assert.ok(hourly.includes("surface_pressure"));
  for (const p of [450, 400, 350, 300]) {
    for (const f of ["temperature", "wind_speed", "wind_direction", "geopotential_height"]) {
      assert.ok(hourly.includes(`${f}_${p}hPa`), `${f}_${p}hPa`);
    }
  }
});

test("halfway between the levels: mean temperature, log-mean pressure", () => {
  const s = interpolateBetween(level(350, 8400, -28, 80, 270), level(300, 9400, -36, 160, 270), 8900);
  near(s.temperature, -32, 1e-9, "temperature");
  near(s.windSpeed, 120, 1e-9, "wind");
  near(s.windFrom, 270, 1e-9, "direction");
  near(s.pressure, Math.sqrt(350 * 300), 1e-9, "pressure");
});

test("wind is interpolated as a vector, across north", () => {
  const s = interpolateBetween(level(350, 8400, -28, 100, 350), level(300, 9400, -36, 100, 10), 8900);
  near(s.windFrom === 360 ? 0 : s.windFrom, 0, 1e-6, "direction");
  near(s.windSpeed, 100 * Math.cos((10 * Math.PI) / 180), 1e-9, "speed");
});

test("the summit's own height places it between the levels", () => {
  const s = interpolateBetween(level(350, 8372, -28, 65.2, 280), level(300, 9458, -36.5, 134, 280), SUMMIT.elevation);
  const t = (SUMMIT.elevation - 8372) / (9458 - 8372);
  near(s.temperature, -28 + (-36.5 + 28) * t, 1e-9, "temperature");
  assert.ok(s.pressure < 350 && s.pressure > 300);
});

test("missing values or a summit far outside the levels give no hour", () => {
  assert.equal(interpolateBetween(level(350, 8400, null, 80, 270), level(300, 9400, -36, 160, 270), 8849), null);
  assert.equal(interpolateBetween(level(350, 8400, -28, 80, 270), level(300, 8400, -36, 160, 270), 8849), null);
  assert.equal(interpolateBetween(level(350, 6000, -28, 80, 270), level(300, 7000, -36, 160, 270), 8849), null);
});

const response = {
  latitude: 27.94,
  longitude: 86.95,
  elevation: 5943,
  hourly: {
    // 2026-12-06 17:00, 18:00 and 19:00 UTC: 22:45, 23:45 and 00:45 Nepal time.
    time: [1796576400, 1796580000, 1796583600],
    surface_pressure: [480, 480, 480],
    temperature_350hPa: [-28, null, -27],
    temperature_300hPa: [-36, -36, -35],
    wind_speed_350hPa: [60, 70, 40],
    wind_speed_300hPa: [140, 150, 120],
    wind_direction_350hPa: [280, 280, 270],
    wind_direction_300hPa: [280, 280, 270],
    geopotential_height_350hPa: [8380, 8380, 8390],
    geopotential_height_300hPa: [9460, 9460, 9470],
  },
};

test("a forecast parses into summit hours, skipping incomplete ones", () => {
  const { hours, grid } = parseForecast(response);
  assert.deepEqual(grid, { lat: 27.94, lon: 86.95, elevation: 5943 });
  assert.deepEqual(hours.map((h) => h.time), [1796576400000, 1796583600000]);
  assert.ok(hours.every((h) => h.temperature < -28 && h.temperature > -36));
  assert.throws(() => parseForecast({}), /no hourly data/);
  assert.throws(() => parseForecast({ hourly: { time: [1] } }), /no usable hours/);
});

test("the current hour is the latest one not after now", () => {
  const { hours } = parseForecast(response);
  assert.equal(currentHour(hours, 1796576400000 + 1).time, 1796576400000);
  assert.equal(currentHour(hours, 1796590000000).time, 1796583600000);
  assert.equal(currentHour(hours, 0).time, 1796576400000);
});

test("days follow the Nepal calendar", () => {
  const { hours } = parseForecast(response);
  const days = dailySummary(hours);
  assert.deepEqual(days.map((d) => [d.date, d.hours]), [["2026-12-06", 1], ["2026-12-07", 1]]);
  assert.ok(days[0].minWind <= days[0].maxWind);
});

test("compass points", () => {
  assert.deepEqual([0, 22, 23, 90, 280, 359, -90].map(compassPoint), ["N", "N", "NE", "E", "W", "N", "W"]);
});

const hourWith = (surfacePressure) => ({
  surfacePressure,
  levels: [
    level(500, 5719, -13, 15, 270),
    level(450, 6515, -17, 26, 270),
    level(400, 7389, -21.6, 36, 270),
    level(350, 8361, -28, 68, 270),
    level(300, 9447, -36.5, 136, 270),
  ],
});

test("levels under the model's ground are dropped", () => {
  assert.deepEqual(levelsAboveGround(hourWith(480)).map((l) => l.pressure), [450, 400, 350, 300]);
  assert.deepEqual(levelsAboveGround(hourWith(520)).map((l) => l.pressure), [500, 450, 400, 350, 300]);
  assert.deepEqual(levelsAboveGround(hourWith(undefined)), []);
});

test("an altitude uses the two levels around it, and none below the lowest above ground", () => {
  const hour = hourWith(480);
  const camp4 = conditionsAt(hour, 7906);
  const t = (7906 - 8361) / (7389 - 8361);
  near(camp4.temperature, -28 + (-21.6 + 28) * t, 1e-9, "Camp IV between 400 and 350 hPa");
  near(conditionsAt(hour, 6515).temperature, -17, 1e-9, "on the 450 hPa level");
  assert.equal(conditionsAt(hour, 6400), null, "Camp II is below 450 hPa, and 500 hPa is underground");
  assert.equal(conditionsAt(hourWith(520), 6400).temperature < -13, true, "with 500 hPa above ground it has a forecast");
  near(conditionsAt(hour, 8849).temperature, interpolateBetween(hour.levels[3], hour.levels[4], 8849).temperature, 1e-9, "summit");
});
