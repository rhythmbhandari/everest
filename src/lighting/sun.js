// Nepal Standard Time is UTC+05:45 all year.
export const NEPAL_OFFSET_HOURS = 5.75;

const DEG = Math.PI / 180;
const wrap360 = (deg) => ((deg % 360) + 360) % 360;

// Sun position for an observer, from the NOAA low-precision solar
// coordinates (Astronomical Almanac, section C). Good to ~0.01° in
// declination, far finer than the lighting needs. Azimuth is clockwise
// from north.
export function solarPosition(date, lat, lon) {
  const n = date.getTime() / 86400000 + 2440587.5 - 2451545.0;

  const meanLongitude = wrap360(280.46 + 0.9856474 * n);
  const meanAnomaly = wrap360(357.528 + 0.9856003 * n) * DEG;
  const eclipticLongitude =
    (meanLongitude + 1.915 * Math.sin(meanAnomaly) + 0.02 * Math.sin(2 * meanAnomaly)) * DEG;
  const obliquity = (23.439 - 0.0000004 * n) * DEG;

  const rightAscension = Math.atan2(Math.cos(obliquity) * Math.sin(eclipticLongitude), Math.cos(eclipticLongitude));
  const declination = Math.asin(Math.sin(obliquity) * Math.sin(eclipticLongitude));

  const siderealDeg = wrap360(280.46061837 + 360.98564736629 * n + lon);
  const hourAngle = siderealDeg * DEG - rightAscension;

  const phi = lat * DEG;
  const elevation = Math.asin(
    Math.sin(phi) * Math.sin(declination) + Math.cos(phi) * Math.cos(declination) * Math.cos(hourAngle),
  );
  const azimuth = Math.atan2(
    -Math.sin(hourAngle),
    Math.tan(declination) * Math.cos(phi) - Math.sin(phi) * Math.cos(hourAngle),
  );

  return { elevation: elevation / DEG, azimuth: wrap360(azimuth / DEG) };
}

// Unit vector towards the sun in world space (x east, -z north, y up).
export function sunDirection({ elevation, azimuth }) {
  const el = elevation * DEG;
  const az = azimuth * DEG;
  return { x: Math.sin(az) * Math.cos(el), y: Math.sin(el), z: -Math.cos(az) * Math.cos(el) };
}

// The instant at `hour` (0–24, Nepal time) on the Nepal calendar day of `now`.
export function nepalTimeOnDay(now, hour) {
  const offsetMs = NEPAL_OFFSET_HOURS * 3600000;
  const local = new Date(now.getTime() + offsetMs);
  const midnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  return new Date(midnight + hour * 3600000 - offsetMs);
}

export function nepalHour(date) {
  const local = new Date(date.getTime() + NEPAL_OFFSET_HOURS * 3600000);
  return local.getUTCHours() + local.getUTCMinutes() / 60;
}
