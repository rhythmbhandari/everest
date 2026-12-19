// Times as m:ss.cc, speeds in km/h.

export function formatTime(seconds) {
  if (seconds == null || !Number.isFinite(seconds)) return "–:––.––";
  const hundredths = Math.round(seconds * 100);
  const m = Math.floor(hundredths / 6000);
  const s = Math.floor((hundredths % 6000) / 100);
  const cs = hundredths % 100;
  return `${m}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

// Spoken form for screen readers: "58.31 seconds", "1 minute 2.50 seconds".
export function spokenTime(seconds) {
  const hundredths = Math.round(seconds * 100);
  const m = Math.floor(hundredths / 6000);
  const rest = ((hundredths % 6000) / 100).toFixed(2);
  return m > 0 ? `${m} minute${m === 1 ? "" : "s"} ${rest} seconds` : `${rest} seconds`;
}

export const kmh = (metresPerSecond) => Math.round(metresPerSecond * 3.6);

export const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
