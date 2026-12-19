// Air at altitude from West's model atmosphere (J Appl Physiol 1996), which
// predicts barometric pressure on high mountains within about 1%. Standard
// aviation atmospheres read too low there. Altitude bands follow the
// International Society for Mountain Medicine.

export const PRESSURE_SOURCE = "https://doi.org/10.1152/jappl.1996.81.4.1850";
export const ZONES_SOURCE = "https://en.wikipedia.org/wiki/Effects_of_high_altitude_on_humans";

const TORR_TO_KPA = 0.133322;
const O2_FRACTION = 0.2093;
const WATER_VAPOUR_TORR = 47; // saturated at body temperature

export function barometricPressure(elevation) {
  const h = elevation / 1000;
  return Math.exp(6.63268 - 0.1112 * h - 0.00149 * h * h);
}

const SEA_LEVEL = barometricPressure(0);

// `oxygen` is the share of the oxygen available at sea level; `inspiredO2` is
// the oxygen pressure of air once it is warmed and humidified in the lungs.
export function airAt(elevation) {
  const torr = barometricPressure(elevation);
  return {
    torr,
    kpa: torr * TORR_TO_KPA,
    oxygen: torr / SEA_LEVEL,
    inspiredO2: O2_FRACTION * (torr - WATER_VAPOUR_TORR),
  };
}

const ZONES = [
  { min: 8000, id: "death", label: "Death zone" },
  { min: 5500, id: "extreme", label: "Extreme altitude" },
  { min: 3500, id: "very-high", label: "Very high altitude" },
  { min: 1500, id: "high", label: "High altitude" },
];

export function altitudeZone(elevation) {
  return ZONES.find((zone) => elevation >= zone.min) ?? null;
}
