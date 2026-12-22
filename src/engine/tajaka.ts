import * as Astronomy from 'astronomy-engine';
import { HoroscopeChart, SevenPlanetId, SignIndex } from './types';
import { SEVEN_PLANETS, SIGN_LORDS, degInSign, norm180, norm360, signOf } from './constants';
import { dateToJulianDay, getLocalDateTimeParts } from './julian';
import { getAyanamshaDeg } from './ayanamsha';
import { calculateHoroscope } from './horoscope';

export interface SahamPoint {
  name: string;
  meaning: string;
  siderealLon: number;
  sign: SignIndex;
  degreeInSign: number;
}

export interface PatyayiniPeriod {
  planet: SevenPlanetId;
  startDate: Date;
  endDate: Date;
  days: number;
}

export interface TajakaAnnualChart {
  year: number;
  ageYears: number;
  solarReturnUTC: Date;
  chart: HoroscopeChart;
  munthaSign: SignIndex;
  munthaHouse: number;
  munthaLord: SevenPlanetId;
  yearLord: SevenPlanetId;
  panchadhikari: Array<{ role: string; planet: SevenPlanetId }>;
  sahams: SahamPoint[];
  patyayiniDasha: PatyayiniPeriod[];
}

function sunSiderealLon(utcDate: Date, ayan: HoroscopeChart['preferences']['ayanamsha']): number {
  const jd = dateToJulianDay(utcDate);
  const trop = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Sun, utcDate, true)).elon;
  return norm360(trop - getAyanamshaDeg(jd, ayan));
}

/**
 * Finds the exact UTC instant when sidereal Sun returns to natal Sun longitude for a given year.
 */
export function findSolarReturnUTC(
  natalSunSidLon: number,
  targetYear: number,
  natalMonth: number,
  natalDay: number,
  ayan: HoroscopeChart['preferences']['ayanamsha'],
): Date {
  let t = Date.UTC(targetYear, natalMonth - 1, natalDay, 12, 0, 0);
  // Newton-Raphson refinement (~1 deg/day Sun speed => converges to <1 second in 5 iterations!)
  for (let i = 0; i < 6; i++) {
    const cur = sunSiderealLon(new Date(t), ayan);
    const diff = norm180(natalSunSidLon - cur);
    t += (diff / 0.985647) * 86400000;
  }
  return new Date(Math.round(t));
}

/**
 * Computes complete Tajaka Annual Chart (Varshaphal):
 * Solar Return D1/D9, Muntha, Varsheshwara (Year Lord), Panchadhikari, 8 key Sahams & Patyayini Dasha.
 */
export function computeTajakaAnnual(natal: HoroscopeChart, targetYear: number): TajakaAnnualChart {
  const [ny, nm, nd] = natal.birth.date.split('-').map(Number);
  const srUTC = findSolarReturnUTC(
    natal.planets.Sun.siderealLon,
    targetYear,
    nm,
    nd,
    natal.preferences.ayanamsha,
  );
  const parts = getLocalDateTimeParts(srUTC, natal.birth.timezone);

  const annualChart = calculateHoroscope(
    {
      ...natal.birth,
      id: `varsha_${natal.birth.id}_${targetYear}`,
      name: `${natal.birth.name} — Varshaphal ${targetYear}`,
      date: parts.date,
      time: parts.time,
      tzOffsetMinutes: parts.tzOffsetMinutes,
    },
    natal.preferences,
  );

  const ageYears = Math.max(0, targetYear - ny);
  const munthaSign = ((natal.lagnaSign + ageYears) % 12) as SignIndex;
  const munthaHouse = (((munthaSign - annualChart.lagnaSign) % 12) + 12) % 12 + 1;
  const munthaLord = SIGN_LORDS[munthaSign];

  const janmaLagnaLord = SIGN_LORDS[natal.lagnaSign];
  const varshaLagnaLord = SIGN_LORDS[annualChart.lagnaSign];
  const triRashiSign = annualChart.isDayBirth ? annualChart.planets.Sun.sign : annualChart.planets.Moon.sign;
  const triRashiLord = SIGN_LORDS[triRashiSign];
  const dinRatriLord = annualChart.isDayBirth ? annualChart.planets.Sun.sign : annualChart.planets.Moon.sign;
  const dinRatriP = SIGN_LORDS[dinRatriLord];

  const panchadhikari: Array<{ role: string; planet: SevenPlanetId }> = [
    { role: 'Muntha Lord (Munthesha)', planet: munthaLord },
    { role: 'Birth Lagna Lord', planet: janmaLagnaLord },
    { role: 'Varsha Lagna Lord', planet: varshaLagnaLord },
    { role: 'Tri-Rashi Lord', planet: triRashiLord },
    { role: 'Dina-Ratri Lord', planet: dinRatriP },
  ];

  // Year Lord (Varsheshwara): strongest candidate among Panchadhikari via Shadbala ratio
  const sbMap = new Map(annualChart.shadbala.map((r) => [r.planet, r.totalVirupas]));
  let yearLord = varshaLagnaLord;
  let bestScore = -1;
  for (const c of panchadhikari) {
    const sc = sbMap.get(c.planet) ?? 0;
    if (sc > bestScore) {
      bestScore = sc;
      yearLord = c.planet;
    }
  }

  // Classical Tajaka Sahams (Arabic Parts — day vs night reversal)
  const A = annualChart.planets;
  const L = annualChart.lagnaLon;
  const isDay = annualChart.isDayBirth;
  const sahamLon = (a: number, b: number, c: number) => norm360(a - b + c);
  const mkSaham = (name: string, meaning: string, lon: number): SahamPoint => ({
    name,
    meaning,
    siderealLon: lon,
    sign: signOf(lon),
    degreeInSign: degInSign(lon),
  });

  const sahams: SahamPoint[] = [
    mkSaham('Punya Saham', 'Fortune, merit & overall blessings', isDay ? sahamLon(A.Moon.siderealLon, A.Sun.siderealLon, L) : sahamLon(A.Sun.siderealLon, A.Moon.siderealLon, L)),
    mkSaham('Vidya Saham', 'Education, study & insight', isDay ? sahamLon(A.Sun.siderealLon, A.Moon.siderealLon, L) : sahamLon(A.Moon.siderealLon, A.Sun.siderealLon, L)),
    mkSaham('Yashas Saham', 'Fame, honor & recognition', isDay ? sahamLon(A.Jupiter.siderealLon, sahamLon(A.Moon.siderealLon, A.Sun.siderealLon, L), L) : sahamLon(sahamLon(A.Sun.siderealLon, A.Moon.siderealLon, L), A.Jupiter.siderealLon, L)),
    mkSaham('Mitra Saham', 'Friends, allies & networking', isDay ? sahamLon(A.Jupiter.siderealLon, sahamLon(A.Moon.siderealLon, A.Sun.siderealLon, L), A.Venus.siderealLon) : sahamLon(A.Venus.siderealLon, A.Jupiter.siderealLon, L)),
    mkSaham('Vivaha Saham', 'Marriage & relationship events', isDay ? sahamLon(A.Venus.siderealLon, A.Saturn.siderealLon, L) : sahamLon(A.Saturn.siderealLon, A.Venus.siderealLon, L)),
    mkSaham('Karma Saham', 'Career actions & work breakthroughs', isDay ? sahamLon(A.Mars.siderealLon, A.Mercury.siderealLon, L) : sahamLon(A.Mercury.siderealLon, A.Mars.siderealLon, L)),
    mkSaham('Putra Saham', 'Children & creative projects', isDay ? sahamLon(A.Jupiter.siderealLon, A.Moon.siderealLon, L) : sahamLon(A.Moon.siderealLon, A.Jupiter.siderealLon, L)),
    mkSaham('Artha Saham', 'Income, wealth & resources', isDay ? sahamLon(A.Jupiter.siderealLon, A.Saturn.siderealLon, L) : sahamLon(A.Saturn.siderealLon, A.Jupiter.siderealLon, L)),
  ];

  // Patyayini Dasha (proportional to degree-in-sign differences among 7 planets + Lagna over 1 solar year)
  const items = SEVEN_PLANETS.map((p) => ({ planet: p, deg: A[p].degreeInSign })).sort((a, b) => a.deg - b.deg);
  const weights: Array<{ planet: SevenPlanetId; w: number }> = items.map((it, idx) => ({
    planet: it.planet,
    w: Math.max(0.5, idx === 0 ? it.deg : it.deg - items[idx - 1].deg),
  }));
  const wSum = weights.reduce((s, x) => s + x.w, 0);
  const totalYearDays = 365.256;
  let curMs = srUTC.getTime();
  const patyayiniDasha: PatyayiniPeriod[] = weights.map((wx) => {
    const days = (wx.w / wSum) * totalYearDays;
    const endMs = curMs + days * 86400000;
    const p: PatyayiniPeriod = {
      planet: wx.planet,
      startDate: new Date(curMs),
      endDate: new Date(endMs),
      days: Math.round(days * 10) / 10,
    };
    curMs = endMs;
    return p;
  });

  return {
    year: targetYear,
    ageYears,
    solarReturnUTC: srUTC,
    chart: annualChart,
    munthaSign,
    munthaHouse,
    munthaLord,
    yearLord,
    panchadhikari,
    sahams,
    patyayiniDasha,
  };
}
