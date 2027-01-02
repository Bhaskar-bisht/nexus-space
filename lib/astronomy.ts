export interface GeoPoint {
  lat: number;
  lng: number;
}

/**
 * Computes the Moon's approximate real-time sub-lunar point (latitude & longitude on Earth)
 * using Jean Meeus low-precision lunar ephemeris + Greenwich Mean Sidereal Time (GMST).
 * Accurate to within ~1° for visual placement on a 3D globe.
 */
export function getRealTimeMoonSubPoint(date: Date = new Date()): GeoPoint {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const d = jd - 2451545.0; // Days since J2000.0
  const rad = Math.PI / 180;

  // Moon's mean elements (degrees)
  const L = (218.316 + 13.176396 * d) % 360; // Mean longitude
  const M = (134.963 + 13.064993 * d) % 360; // Mean anomaly
  const F = (93.272 + 13.22935 * d) % 360; // Argument of latitude

  // Ecliptic longitude & latitude (degrees)
  const lon =
    L +
    6.289 * Math.sin(M * rad) +
    1.274 * Math.sin((2 * (L - (280.46 + 0.985647 * d)) - M) * rad);
  const lat = 5.128 * Math.sin(F * rad);

  // Obliquity of the ecliptic
  const eps = 23.439 - 0.0000004 * d;

  const lonR = lon * rad;
  const latR = lat * rad;
  const epsR = eps * rad;

  // Ecliptic -> Equatorial (Right Ascension & Declination)
  const sinDec =
    Math.sin(latR) * Math.cos(epsR) +
    Math.cos(latR) * Math.sin(epsR) * Math.sin(lonR);
  const dec = Math.asin(Math.max(-1, Math.min(1, sinDec)));

  const y = Math.sin(lonR) * Math.cos(epsR) - Math.tan(latR) * Math.sin(epsR);
  const x = Math.cos(lonR);
  let raDeg = Math.atan2(y, x) / rad;
  raDeg = ((raDeg % 360) + 360) % 360;

  // Greenwich Mean Sidereal Time (degrees)
  const gmst = (((280.46061837 + 360.98564736629 * d) % 360) + 360) % 360;

  // Sub-lunar Longitude = RA - GMST (wrapped to [-180, 180])
  let subLng = ((raDeg - gmst + 540) % 360) - 180;
  if (subLng < -180) subLng += 360;

  const subLat = dec / rad;

  return {
    lat: Math.round(subLat * 100) / 100,
    lng: Math.round(subLng * 100) / 100,
  };
}

/**
 * Fallback orbital propagator for the ISS (51.6° inclination, ~92.9 min period)
 * used if the live WhereTheISS API is unreachable.
 */
export function getFallbackIssPosition(date: Date = new Date()): {
  lat: number;
  lng: number;
  altitudeKm: number;
  velocityKmh: number;
} {
  const minutes = date.getTime() / 60000;
  const periodMin = 92.9;
  const phase = ((minutes % periodMin) / periodMin) * Math.PI * 2;
  const lat = 51.64 * Math.sin(phase);
  // Earth rotates ~0.25°/min westward + orbital progression
  const lngRaw = ((minutes * 3.85) % 360) - 180;
  const lng = ((lngRaw + 540) % 360) - 180;
  return {
    lat: Math.round(lat * 100) / 100,
    lng: Math.round(lng * 100) / 100,
    altitudeKm: 419,
    velocityKmh: 27580,
  };
}
