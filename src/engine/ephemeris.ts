import * as Astronomy from 'astronomy-engine';
import {
  AscendantStatus,
  AyanamshaType,
  HouseCusp,
  HouseSystem,
  NodeType,
  PlanetId,
  PlanetPosition,
  SevenPlanetId,
  SignIndex,
  SunriseSunsetResult,
} from './types';
import {
  ALL_PLANETS,
  COMBUSTION_ORBS,
  MRITYU_BHAGA_BY_SIGN,
  PUSHKARA_BHAGA,
  PUSHKARA_NAVAMSHAS,
  SEVEN_PLANETS,
  SIGN_LORDS,
  degInSign,
  getCompoundDignity,
  getNakshatraLord,
  houseFrom,
  norm180,
  norm360,
  signOf,
} from './constants';
import { getAyanamshaDeg, meanObliquityDeg, nutationInLongitudeDeg } from './ayanamsha';
import { dateToJulianDay, lstDegrees } from './julian';

const BODY_MAP: Record<SevenPlanetId, Astronomy.Body> = {
  Sun: Astronomy.Body.Sun,
  Moon: Astronomy.Body.Moon,
  Mars: Astronomy.Body.Mars,
  Mercury: Astronomy.Body.Mercury,
  Jupiter: Astronomy.Body.Jupiter,
  Venus: Astronomy.Body.Venus,
  Saturn: Astronomy.Body.Saturn,
};

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * Computes geocentric apparent ecliptic longitude & latitude of date (degrees)
 * using astronomy-engine (VSOP87/ELP2000-based).
 */
export function getTropicalEclipticPosition(
  body: Astronomy.Body,
  utcDate: Date,
): { lon: number; lat: number; dec: number; ra: number } {
  const vec = Astronomy.GeoVector(body, utcDate, true);
  const ecl = Astronomy.Ecliptic(vec);
  // Equatorial coordinates for declination (used in Ayana Bala)
  const eq = Astronomy.EquatorFromVector(vec);
  return {
    lon: norm360(ecl.elon),
    lat: ecl.elat,
    dec: eq.dec,
    ra: eq.ra * 15, // hours -> deg
  };
}

/**
 * Mean Lunar Ascending Node (Rahu) tropical longitude of date (degrees).
 * Meeus Ch. 47 (IAU polynomial).
 */
export function getMeanRahuTropical(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const omega =
    125.0445479
    - 1934.1362891 * T
    + 0.0020754 * T * T
    + (T * T * T) / 467441.0
    - (T * T * T * T) / 60616000.0;
  return norm360(omega);
}

/**
 * True Lunar Ascending Node (Rahu) tropical longitude of date (degrees).
 * Adds the dominant periodic perturbations (matching Swiss Ephemeris within ~2 arcmin).
 */
export function getTrueRahuTropical(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const mean = getMeanRahuTropical(jd);
  const D = (297.8501921 + 445267.1114034 * T) * DEG2RAD;
  const M = (357.5291092 + 35999.0502909 * T) * DEG2RAD;
  const Mp = (134.9633964 + 477198.8675055 * T) * DEG2RAD;
  const F = (93.2720950 + 483202.0175233 * T) * DEG2RAD;

  const corr =
    -1.4979 * Math.sin(2 * (D - F))
    - 0.1500 * Math.sin(M)
    - 0.1226 * Math.sin(2 * D)
    + 0.1176 * Math.sin(2 * F)
    - 0.0801 * Math.sin(2 * (Mp - F));

  return norm360(mean + corr);
}

/**
 * Computes apparent tropical Ascendant (Lagna) and Midheaven (MC) in degrees (0..360).
 * Standard spherical astronomy formula:
 * tan(Asc) = -cos(RAMC) / (sin(eps)*tan(lat) + cos(eps)*sin(RAMC))
 */
export function computeAscendantAndMC(
  jd: number,
  latDeg: number,
  lonDegEast: number,
): { ascTropical: number; mcTropical: number; ascendantStatus: AscendantStatus } {
  const dPsi = nutationInLongitudeDeg(jd);
  const eps = meanObliquityDeg(jd) * DEG2RAD;
  const ramc = norm360(lstDegrees(jd, lonDegEast) + dPsi * Math.cos(eps)) * DEG2RAD;
  const ascendantStatus: AscendantStatus = Math.abs(latDeg) >= 66.0 ? 'high_latitude_unstable' : 'calculated';
  // Protect Math.tan only from literal +-90° infinity without silently clamping polar circles
  const phi = Math.max(-89.9, Math.min(89.9, latDeg)) * DEG2RAD;

  // Midheaven (MC)
  let mc = Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) * RAD2DEG;
  mc = norm360(mc);

  // Ascendant: eastern horizon ecliptic intersection
  const y = Math.cos(ramc);
  const x = -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps));
  let asc = Math.atan2(y, x) * RAD2DEG;
  asc = norm360(asc);

  return { ascTropical: asc, mcTropical: mc, ascendantStatus };
}

/**
 * Navamsha sign index (0..11) from sidereal longitude
 */
export function getNavamshaSign(siderealLon: number): SignIndex {
  const padaIdx = Math.floor(norm360(siderealLon) / (30 / 9));
  return (padaIdx % 12) as SignIndex;
}

/**
 * Computes Baladi, Jagradadi, and Deeptadi Avasthas (classical BPHS)
 */
function computeAvasthas(planet: PlanetId, sign: SignIndex, deg: number, dignity: string) {
  const isOddSign = sign % 2 === 0; // Aries(0)=odd, Taurus(1)=even
  const part = Math.min(4, Math.floor(deg / 6)); // 0..4
  const baladiOdd = ['Bala (Infant)', 'Kumara (Youth)', 'Yuva (Adult)', 'Vriddha (Old)', 'Mrita (Dead)'];
  const baladiEven = ['Mrita (Dead)', 'Vriddha (Old)', 'Yuva (Adult)', 'Kumara (Youth)', 'Bala (Infant)'];
  const baladiAvastha = isOddSign ? baladiOdd[part] : baladiEven[part];

  let jagradadiAvastha = 'Swapna (Dreaming)';
  if (dignity === 'Exalted' || dignity === 'Moolatrikona' || dignity === 'Own') {
    jagradadiAvastha = 'Jagrad (Awake)';
  } else if (dignity === 'Debilitated' || dignity === 'Enemy' || dignity === 'GreatEnemy') {
    jagradadiAvastha = 'Sushupti (Sleeping)';
  }

  let deeptadiAvastha = 'Shanta (Peaceful)';
  if (dignity === 'Exalted') deeptadiAvastha = 'Deepta (Radiant)';
  else if (dignity === 'Own' || dignity === 'Moolatrikona') deeptadiAvastha = 'Swastha (Content)';
  else if (dignity === 'GreatFriend') deeptadiAvastha = 'Mudita (Delighted)';
  else if (dignity === 'Friend') deeptadiAvastha = 'Shanta (Peaceful)';
  else if (dignity === 'Debilitated') deeptadiAvastha = 'Dina (Humbled)';
  else if (dignity === 'Enemy' || dignity === 'GreatEnemy') deeptadiAvastha = 'Duhkhita (Distressed)';
  else if (planet === 'Rahu' || planet === 'Ketu') deeptadiAvastha = 'Vikala (Agitated)';

  return { baladiAvastha, jagradadiAvastha, deeptadiAvastha };
}

/**
 * Computes Sripati / Equal / Whole Sign house cusps (sidereal)
 */
export function computeHouseCusps(
  lagnaLon: number,
  mcLon: number,
  system: HouseSystem,
): HouseCusp[] {
  const lagnaSign = signOf(lagnaLon);
  const cusps: HouseCusp[] = [];

  if (system === 'whole') {
    for (let h = 1; h <= 12; h++) {
      const sign = ((lagnaSign + h - 1) % 12) as SignIndex;
      cusps.push({
        house: h,
        sign,
        startLon: sign * 30,
        midLon: sign * 30 + 15,
        endLon: norm360(sign * 30 + 30),
        lord: SIGN_LORDS[sign],
      });
    }
    return cusps;
  }

  if (system === 'equal') {
    for (let h = 1; h <= 12; h++) {
      const midLon = norm360(lagnaLon + (h - 1) * 30);
      cusps.push({
        house: h,
        sign: signOf(midLon),
        startLon: norm360(midLon - 15),
        midLon,
        endLon: norm360(midLon + 15),
        lord: SIGN_LORDS[signOf(midLon)],
      });
    }
    return cusps;
  }

  // Sripati (Porphyry quadrant trisection with sandhis at midpoints)
  const icLon = norm360(mcLon + 180);
  const dscLon = norm360(lagnaLon + 180);
  const span = (from: number, to: number) => norm360(to - from);

  const q1 = span(lagnaLon, icLon) / 3; // 1 -> 4
  const q2 = span(icLon, dscLon) / 3;   // 4 -> 7
  const q3 = span(dscLon, mcLon) / 3;   // 7 -> 10
  const q4 = span(mcLon, lagnaLon) / 3; // 10 -> 1

  const mids: number[] = [
    lagnaLon,                    // 1
    norm360(lagnaLon + q1),      // 2
    norm360(lagnaLon + 2 * q1),  // 3
    icLon,                       // 4
    norm360(icLon + q2),         // 5
    norm360(icLon + 2 * q2),     // 6
    dscLon,                      // 7
    norm360(dscLon + q3),        // 8
    norm360(dscLon + 2 * q3),    // 9
    mcLon,                       // 10
    norm360(mcLon + q4),         // 11
    norm360(mcLon + 2 * q4),     // 12
  ];

  // Note: Sripati runs 1..12 counter-clockwise from Lagna through IC -> DSC -> MC if we use standard Jyotish order
  // Check orientation: normally MC is ~90° behind Lagna (house 10)
  for (let i = 0; i < 12; i++) {
    const prev = mids[(i + 11) % 12];
    const curr = mids[i];
    const next = mids[(i + 1) % 12];
    const startLon = norm360(prev + span(prev, curr) / 2);
    const endLon = norm360(curr + span(curr, next) / 2);
    cusps.push({
      house: i + 1,
      sign: signOf(curr),
      startLon,
      midLon: curr,
      endLon,
      lord: SIGN_LORDS[signOf(curr)],
    });
  }
  return cusps;
}

function getChalitHouse(lon: number, cusps: HouseCusp[]): number {
  const target = norm360(lon);
  for (const c of cusps) {
    if (c.startLon < c.endLon) {
      if (target >= c.startLon && target < c.endLon) return c.house;
    } else {
      if (target >= c.startLon || target < c.endLon) return c.house;
    }
  }
  return 1;
}

/**
 * Computes sunrise and sunset UTC Dates near the given UTC date and geographic coordinates.
 * Never fabricates 06:00/18:00 fallback times; reports polar_day / polar_night / unavailable explicitly.
 */
export function computeSunriseSunset(
  utcDate: Date,
  latDeg: number,
  lonDegEast: number,
  tzOffsetMinutes: number,
): SunriseSunsetResult {
  // Start of local civil day in UTC
  const localMs = utcDate.getTime() + tzOffsetMinutes * 60000;
  const localDate = new Date(localMs);
  const startOfLocalDayUtc = new Date(
    Date.UTC(localDate.getUTCFullYear(), localDate.getUTCMonth(), localDate.getUTCDate(), 0, 0, 0) - tzOffsetMinutes * 60000,
  );
  const dayEndMs = startOfLocalDayUtc.getTime() + 86400000;

  try {
    const observer = new Astronomy.Observer(latDeg, lonDegEast, 0);
    const sr = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, startOfLocalDayUtc, 1.05);
    const ss = sr
      ? Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, sr.date, 1.05)
      : Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, startOfLocalDayUtc, 1.05);

    if (sr && ss && sr.date.getTime() < dayEndMs && ss.date.getTime() > sr.date.getTime()) {
      const isDayBirth =
        utcDate.getTime() >= sr.date.getTime() && utcDate.getTime() < ss.date.getTime();
      return {
        sunriseUTC: sr.date,
        sunsetUTC: ss.date,
        isDayBirth,
        status: 'calculated',
      };
    }

    // No complete sunrise/sunset pair for this local day: inspect Sun altitude at local solar noon
    const solarNoon = Astronomy.SearchHourAngle(Astronomy.Body.Sun, observer, 0, startOfLocalDayUtc, +1);
    const eq = Astronomy.Equator(Astronomy.Body.Sun, solarNoon.time.date, observer, true, true);
    const hor = Astronomy.Horizon(solarNoon.time.date, observer, eq.ra, eq.dec);
    if (hor.altitude > -0.833) {
      return { sunriseUTC: null, sunsetUTC: null, isDayBirth: true, status: 'polar_day' };
    }
    return { sunriseUTC: null, sunsetUTC: null, isDayBirth: false, status: 'polar_night' };
  } catch {
    return { sunriseUTC: null, sunsetUTC: null, isDayBirth: false, status: 'unavailable' };
  }
}

/**
 * Main calculation: returns all 9 sidereal Grahas, Lagna, MC, house cusps, and ascendant status.
 */
export function computeAllPositions(
  utcDate: Date,
  latDeg: number,
  lonDegEast: number,
  ayanamshaType: AyanamshaType,
  nodeType: NodeType,
  houseSystem: HouseSystem,
): {
  jd: number;
  ayanamshaValue: number;
  lagnaLon: number;
  lagnaSign: SignIndex;
  lagnaDeg: number;
  mcLon: number;
  ascendantStatus: AscendantStatus;
  houses: HouseCusp[];
  planets: Record<PlanetId, PlanetPosition>;
} {
  const jd = dateToJulianDay(utcDate);
  const ayanamshaValue = getAyanamshaDeg(jd, ayanamshaType);

  const { ascTropical, mcTropical, ascendantStatus } = computeAscendantAndMC(jd, latDeg, lonDegEast);
  const lagnaLon = norm360(ascTropical - ayanamshaValue);
  const mcLon = norm360(mcTropical - ayanamshaValue);
  const lagnaSign = signOf(lagnaLon);
  const lagnaDeg = degInSign(lagnaLon);
  const houses = computeHouseCusps(lagnaLon, mcLon, houseSystem);

  // Finite difference step of 1 hour for accurate daily speed
  const dtHours = 1;
  const prevDate = new Date(utcDate.getTime() - dtHours * 3600000);
  const prevJd = dateToJulianDay(prevDate);

  const rawTropical: Record<PlanetId, { lon: number; lat: number; dec: number; speed: number }> = {} as any;

  for (const p of SEVEN_PLANETS) {
    const body = BODY_MAP[p];
    const nowPos = getTropicalEclipticPosition(body, utcDate);
    const prevPos = getTropicalEclipticPosition(body, prevDate);
    const speed = norm180(nowPos.lon - prevPos.lon) * (24 / dtHours);
    rawTropical[p] = { lon: nowPos.lon, lat: nowPos.lat, dec: nowPos.dec, speed };
  }

  const rahuNow = nodeType === 'true' ? getTrueRahuTropical(jd) : getMeanRahuTropical(jd);
  const rahuPrev = nodeType === 'true' ? getTrueRahuTropical(prevJd) : getMeanRahuTropical(prevJd);
  const rahuSpeed = norm180(rahuNow - rahuPrev) * (24 / dtHours);
  rawTropical.Rahu = { lon: rahuNow, lat: 0, dec: 0, speed: rahuSpeed };
  rawTropical.Ketu = { lon: norm360(rahuNow + 180), lat: 0, dec: 0, speed: rahuSpeed };

  const allSigns = {} as Record<SevenPlanetId, SignIndex>;
  for (const p of SEVEN_PLANETS) {
    allSigns[p] = signOf(norm360(rawTropical[p].lon - ayanamshaValue));
  }

  const sunSid = norm360(rawTropical.Sun.lon - ayanamshaValue);
  const planets = {} as Record<PlanetId, PlanetPosition>;

  for (const p of ALL_PLANETS) {
    const rt = rawTropical[p];
    const sid = norm360(rt.lon - ayanamshaValue);
    const sign = signOf(sid);
    const deg = degInSign(sid);
    const house = houseFrom(sign, lagnaSign);
    const chalitHouse = getChalitHouse(sid, houses);
    const nakIdx = Math.floor(sid / (360 / 27)) % 27;
    const nakPada = Math.floor((sid % (360 / 27)) / (360 / 108)) + 1;
    const navamshaSign = getNavamshaSign(sid);
    const isRetrograde = p === 'Rahu' || p === 'Ketu' ? true : rt.speed < 0;

    let isCombust = false;
    if (p !== 'Sun' && p !== 'Rahu' && p !== 'Ketu') {
      const dist = Math.abs(norm180(sid - sunSid));
      const orb = isRetrograde ? COMBUSTION_ORBS[p].retro : COMBUSTION_ORBS[p].direct;
      isCombust = dist <= orb;
    }

    const dignity = getCompoundDignity(p, sign, deg, allSigns);
    const isVargottama = sign === navamshaSign;
    const navIdxInSign = Math.floor(deg / (30 / 9)) + 1; // 1..9
    const isPushkaraNavamsha = PUSHKARA_NAVAMSHAS[sign].includes(navIdxInSign);
    const isPushkaraBhaga = PUSHKARA_BHAGA[sign].some((pb) => Math.abs(deg - pb) <= 1.0);
    const isMrityuBhaga =
      p !== 'Rahu' && p !== 'Ketu'
        ? Math.abs(deg - MRITYU_BHAGA_BY_SIGN[p][sign]) <= 0.8
        : false;

    const { baladiAvastha, jagradadiAvastha, deeptadiAvastha } = computeAvasthas(p, sign, deg, dignity);

    planets[p] = {
      id: p,
      tropicalLon: rt.lon,
      siderealLon: sid,
      latitude: rt.lat,
      declination: rt.dec,
      speed: rt.speed,
      isRetrograde,
      isCombust,
      sign,
      degreeInSign: deg,
      house,
      chalitHouse,
      nakshatraIndex: nakIdx,
      nakshatraPada: nakPada,
      nakshatraLord: getNakshatraLord(nakIdx),
      navamshaSign,
      dignity,
      isVargottama,
      isPushkaraNavamsha,
      isPushkaraBhaga,
      isMrityuBhaga,
      baladiAvastha,
      jagradadiAvastha,
      deeptadiAvastha,
    };
  }

  // Planetary War (Graha Yuddha): Mars, Mercury, Jupiter, Venus, Saturn within 1°
  const warCandidates: SevenPlanetId[] = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  for (let i = 0; i < warCandidates.length; i++) {
    for (let j = i + 1; j < warCandidates.length; j++) {
      const a = planets[warCandidates[i]];
      const b = planets[warCandidates[j]];
      if (Math.abs(norm180(a.siderealLon - b.siderealLon)) <= 1.0) {
        a.inPlanetaryWarWith = b.id;
        b.inPlanetaryWarWith = a.id;
      }
    }
  }

  return {
    jd,
    ayanamshaValue,
    lagnaLon,
    lagnaSign,
    lagnaDeg,
    mcLon,
    ascendantStatus,
    houses,
    planets,
  };
}

/**
 * Lightweight planet-only calculation (for transit searches & event loops).
 */
export function computeQuickSiderealLongitudes(
  utcDate: Date,
  ayanamshaType: AyanamshaType,
  nodeType: NodeType,
): Record<PlanetId, { lon: number; speed: number; isRetrograde: boolean }> {
  const jd = dateToJulianDay(utcDate);
  const ayan = getAyanamshaDeg(jd, ayanamshaType);
  const prev = new Date(utcDate.getTime() - 3600000);
  const prevJd = dateToJulianDay(prev);
  const out = {} as Record<PlanetId, { lon: number; speed: number; isRetrograde: boolean }>;

  for (const p of SEVEN_PLANETS) {
    const body = BODY_MAP[p];
    const nowLon = norm360(Astronomy.Ecliptic(Astronomy.GeoVector(body, utcDate, true)).elon - ayan);
    const prevLon = norm360(Astronomy.Ecliptic(Astronomy.GeoVector(body, prev, true)).elon - ayan);
    const speed = norm180(nowLon - prevLon) * 24;
    out[p] = { lon: nowLon, speed, isRetrograde: speed < 0 };
  }
  const rNow = norm360((nodeType === 'true' ? getTrueRahuTropical(jd) : getMeanRahuTropical(jd)) - ayan);
  const rPrev = norm360((nodeType === 'true' ? getTrueRahuTropical(prevJd) : getMeanRahuTropical(prevJd)) - ayan);
  const rSpd = norm180(rNow - rPrev) * 24;
  out.Rahu = { lon: rNow, speed: rSpd, isRetrograde: true };
  out.Ketu = { lon: norm360(rNow + 180), speed: rSpd, isRetrograde: true };
  return out;
}
