// Weather on the mountain from the GFS forecast (NOAA NCEP) served by
// Open-Meteo, on the 450, 400, 350 and 300 hPa levels (~6.5 to ~9.5 km).
// An altitude is interpolated between the two levels around it by geopotential
// height: temperature linearly, wind through its east and north components,
// pressure linearly in its logarithm. GFS is the model on Open-Meteo with 350
// hPa as well as 300 hPa, the pair around the summit; ECMWF IFS has no 350 hPa.
//
// The model's terrain is smoothed: its grid cell here averages ~5.9 km, so
// lower levels lie underground and their values are extrapolated. Each hour
// keeps only the levels above the model's own surface (`elevation=nan` turns
// off Open-Meteo's downscaling, so `surface_pressure` is the model's), and an
// altitude below the lowest of them has no forecast.

import { NEPAL_OFFSET_HOURS } from "../lighting/sun.js";

export const SUMMIT = { lat: 27.9881, lon: 86.925, elevation: 8849 };
export const FORECAST_DAYS = 3;

export const WEATHER_SOURCE = {
  provider: "https://open-meteo.com/",
  licence: "https://creativecommons.org/licenses/by/4.0/",
  model: "https://www.ncei.noaa.gov/products/weather-climate-models/global-forecast",
};

const LEVELS = [450, 400, 350, 300];
const FIELDS = ["temperature", "wind_speed", "wind_direction", "geopotential_height"];
const DEG = Math.PI / 180;

export function forecastUrl() {
  const hourly = LEVELS.flatMap((level) => FIELDS.map((field) => `${field}_${level}hPa`));
  const params = new URLSearchParams({
    latitude: String(SUMMIT.lat),
    longitude: String(SUMMIT.lon),
    hourly: ["surface_pressure", ...hourly].join(","),
    elevation: "nan",
    models: "gfs_seamless",
    forecast_days: String(FORECAST_DAYS),
    wind_speed_unit: "kmh",
    timeformat: "unixtime",
    timezone: "Asia/Kathmandu",
  });
  return `https://api.open-meteo.com/v1/forecast?${params}`;
}

// Meteorological direction is where the wind blows from, clockwise from north.
function toComponents(speed, from) {
  return { east: -speed * Math.sin(from * DEG), north: -speed * Math.cos(from * DEG) };
}

function fromComponents(east, north) {
  return {
    speed: Math.hypot(east, north),
    from: (Math.atan2(-east, -north) / DEG + 360) % 360,
  };
}

const lerp = (a, b, t) => a + (b - a) * t;

// Conditions at `elevation` from two levels, or null when a value is missing
// or the elevation falls well outside them.
export function interpolateBetween(lower, upper, elevation) {
  const values = [lower, upper].flatMap((l) => [l.temperature, l.windSpeed, l.windFrom, l.height]);
  if (values.some((v) => typeof v !== "number" || !Number.isFinite(v))) return null;
  if (upper.height <= lower.height) return null;

  const t = (elevation - lower.height) / (upper.height - lower.height);
  if (t < -0.25 || t > 1.25) return null;

  const a = toComponents(lower.windSpeed, lower.windFrom);
  const b = toComponents(upper.windSpeed, upper.windFrom);
  const wind = fromComponents(lerp(a.east, b.east, t), lerp(a.north, b.north, t));

  return {
    temperature: lerp(lower.temperature, upper.temperature, t),
    windSpeed: wind.speed,
    windFrom: wind.from,
    pressure: Math.exp(lerp(Math.log(lower.pressure), Math.log(upper.pressure), t)),
  };
}

const complete = (level) =>
  [level.pressure, level.temperature, level.windSpeed, level.windFrom, level.height].every(
    (v) => typeof v === "number" && Number.isFinite(v),
  );

// The hour's levels that lie above the model's surface, lowest first.
export function levelsAboveGround(hour) {
  if (typeof hour.surfacePressure !== "number" || !Number.isFinite(hour.surfacePressure)) return [];
  return hour.levels
    .filter((level) => complete(level) && level.pressure < hour.surfacePressure)
    .sort((a, b) => a.height - b.height);
}

// Conditions at `elevation` in one hour, or null below the lowest level above
// the model's ground (or above the top level by more than a quarter step).
export function conditionsAt(hour, elevation) {
  const levels = levelsAboveGround(hour);
  if (levels.length < 2 || elevation < levels[0].height) return null;
  for (let i = 0; i < levels.length - 1; i++) {
    if (elevation <= levels[i + 1].height) return interpolateBetween(levels[i], levels[i + 1], elevation);
  }
  return interpolateBetween(levels[levels.length - 2], levels[levels.length - 1], elevation);
}

// Open-Meteo JSON (timeformat=unixtime) → hours in time order. Each keeps its
// levels and carries the summit's conditions; hours without them are dropped.
export function parseForecast(json) {
  const hourly = json?.hourly;
  if (!hourly || !Array.isArray(hourly.time)) throw new Error("Forecast has no hourly data");

  const level = (pressure, i) => ({
    pressure,
    temperature: hourly[`temperature_${pressure}hPa`]?.[i],
    windSpeed: hourly[`wind_speed_${pressure}hPa`]?.[i],
    windFrom: hourly[`wind_direction_${pressure}hPa`]?.[i],
    height: hourly[`geopotential_height_${pressure}hPa`]?.[i],
  });

  const hours = [];
  hourly.time.forEach((seconds, i) => {
    const hour = {
      time: seconds * 1000,
      surfacePressure: hourly.surface_pressure?.[i],
      levels: LEVELS.map((pressure) => level(pressure, i)),
    };
    const summit = conditionsAt(hour, SUMMIT.elevation);
    if (summit) hours.push({ ...hour, ...summit });
  });
  if (hours.length === 0) throw new Error("Forecast has no usable hours");
  return {
    hours,
    grid: { lat: json.latitude, lon: json.longitude, elevation: json.elevation },
  };
}

// The latest forecast hour at or before `now`; the first hour if all are later.
export function currentHour(hours, now) {
  let current = hours[0];
  for (const hour of hours) {
    if (hour.time <= now) current = hour;
    else break;
  }
  return current;
}

const nepalDate = (time) => new Date(time + NEPAL_OFFSET_HOURS * 3600000).toISOString().slice(0, 10);

// Each Nepal calendar day's range of temperature and wind.
export function dailySummary(hours) {
  const days = new Map();
  for (const hour of hours) {
    const key = nepalDate(hour.time);
    const day = days.get(key) ?? {
      date: key,
      minTemperature: Infinity,
      maxTemperature: -Infinity,
      minWind: Infinity,
      maxWind: -Infinity,
      hours: 0,
    };
    day.minTemperature = Math.min(day.minTemperature, hour.temperature);
    day.maxTemperature = Math.max(day.maxTemperature, hour.temperature);
    day.minWind = Math.min(day.minWind, hour.windSpeed);
    day.maxWind = Math.max(day.maxWind, hour.windSpeed);
    day.hours += 1;
    days.set(key, day);
  }
  return [...days.values()];
}

const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

export function compassPoint(degrees) {
  return COMPASS[Math.round((((degrees % 360) + 360) % 360) / 45) % 8];
}
