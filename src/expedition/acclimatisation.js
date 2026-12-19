// Gradual-ascent guideline of the Wilderness Medical Society, as given in the
// CDC Yellow Book: above 3,000 m, raise sleeping altitude by no more than
// 500 m a night and add an extra night for every 1,000 m gained.

export const ASCENT_SOURCE =
  "https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/high-altitude-travel-and-altitude-illness.html";

export const GUIDELINE = Object.freeze({ above: 3000, perNight: 500, extraNightEvery: 1000 });

// Nights of ascent from 3,000 m to sleep at `elevation` at the guideline pace.
export function guidelineNights(elevation) {
  const gain = Math.max(0, elevation - GUIDELINE.above);
  return Math.ceil(gain / GUIDELINE.perNight) + Math.floor(gain / GUIDELINE.extraNightEvery);
}

// The summit is reached and left on the same day, so it is not a sleeping
// altitude.
export function acclimatisation(checkpoints, index) {
  const here = checkpoints[index];
  const previous = checkpoints[index - 1] ?? null;
  const sleeps = index < checkpoints.length - 1;
  const gain = previous ? here.elevation - previous.elevation : null;
  return {
    from: previous?.name ?? null,
    gain,
    sleeps,
    overGuideline: sleeps && gain != null && gain > GUIDELINE.perNight,
    nights: sleeps ? guidelineNights(here.elevation) : null,
  };
}
