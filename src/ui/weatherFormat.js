import { NEPAL_OFFSET_HOURS } from "../lighting/sun.js";

export const nepalTime = (time) => new Date(time + NEPAL_OFFSET_HOURS * 3600000).toISOString().slice(11, 16);

export const dayLabel = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

// A true minus sign for negative values.
export const signed = (value) => `${Math.round(value)}`.replace("-", "−");

export const range = (low, high, unit) =>
  Math.round(low) === Math.round(high) ? `${signed(low)} ${unit}` : `${signed(low)} to ${signed(high)} ${unit}`;

export const meters = (m) => `${Math.round(m).toLocaleString("en-US")} m`;
