const DEG = Math.PI / 180;

const A_AXIS = 6378137;
const FLATTENING = 1 / 298.257223563;
const K0 = 0.9996;
const FALSE_EASTING = 500000;
const CENTRAL_MERIDIAN = 87 * DEG;

const N = FLATTENING / (2 - FLATTENING);
const N2 = N * N;
const N3 = N2 * N;
const N4 = N3 * N;
const RECTIFYING_RADIUS = (A_AXIS / (1 + N)) * (1 + N2 / 4 + N4 / 64);
const ALPHA = [
  N / 2 - (2 / 3) * N2 + (5 / 16) * N3 + (41 / 180) * N4,
  (13 / 48) * N2 - (3 / 5) * N3 + (557 / 1440) * N4,
  (61 / 240) * N3 - (103 / 140) * N4,
  (49561 / 161280) * N4,
];
const E_PRIME = (2 * Math.sqrt(N)) / (1 + N);

// WGS84 → UTM zone 45N (Krüger series), sub-metre within the zone.
export function wgs84ToUtm45N(lat, lon) {
  const sinLat = Math.sin(lat * DEG);
  const dLon = lon * DEG - CENTRAL_MERIDIAN;
  const t = Math.sinh(Math.atanh(sinLat) - E_PRIME * Math.atanh(E_PRIME * sinLat));
  const xi = Math.atan(t / Math.cos(dLon));
  const eta = Math.atanh(Math.sin(dLon) / Math.sqrt(1 + t * t));

  let xiSum = xi;
  let etaSum = eta;
  ALPHA.forEach((alpha, i) => {
    const j = 2 * (i + 1);
    xiSum += alpha * Math.sin(j * xi) * Math.cosh(j * eta);
    etaSum += alpha * Math.cos(j * xi) * Math.sinh(j * eta);
  });

  return {
    easting: FALSE_EASTING + K0 * RECTIFYING_RADIUS * etaSum,
    northing: K0 * RECTIFYING_RADIUS * xiSum,
  };
}
