import { AppPreferences, BirthData, HoroscopeChart } from './types';
import { ALL_PLANETS, norm360 } from './constants';
import { AYANAMSHA_LABELS, getAyanamshaDeg } from './ayanamsha';
import { dateToJulianDay, formatLocalMeanTime, getLocalDateTimeParts, localToUtcDate } from './julian';
import { computeAllPositions, computeAscendantAndMC, computeSunriseSunset, getTropicalEclipticPosition } from './ephemeris';
import * as Astronomy from 'astronomy-engine';
import { computePanchang } from './panchang';
import { computeAllVargas } from './vargas';
import { computeAshtakavarga, computeBhavaBala, computeShadbala, computeVimshopaka } from './strengths';
import { computeSpecialPoints } from './specialPoints';
import { computeJaimini } from './jaimini';

export const DEFAULT_PREFERENCES: AppPreferences = {
  language: 'en',
  chartStyle: 'south',
  ayanamsha: 'lahiri',
  nodeType: 'mean',
  houseSystem: 'whole',
  karakaScheme: 7,
  theme: 'light',
  horaMethod: 'parashara',
  drekkanaMethod: 'parashara',
  showDegreesInChart: true,
  showRetroInChart: true,
  showTransitsInWorkbench: false,
  masaSystem: 'amanta',
  appMode: 'simple',
  skyMood: 'auto',
};

export const SAMPLE_CHARTS: BirthData[] = [
  {
    id: 'sample_hyderabad',
    name: 'Arjun Sharma (Sample)',
    gender: 'M',
    date: '1992-08-15',
    time: '06:30:00',
    timezone: 'Asia/Kolkata',
    placeName: 'Hyderabad, Telangana, India',
    latitude: 17.385,
    longitude: 78.4867,
    notes: 'Sample reference horoscope — feel free to edit or delete.',
    events: [
      { id: 'ev1', title: 'Completed Engineering Degree', category: 'Education', date: '2014-05-20' },
      { id: 'ev2', title: 'Started First Software Role', category: 'Career', date: '2014-07-01' },
      { id: 'ev3', title: 'Marriage', category: 'Marriage', date: '2021-11-28' },
    ],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'sample_varanasi',
    name: 'Kavya Reddy (Sample)',
    gender: 'F',
    date: '1995-03-22',
    time: '14:15:00',
    timezone: 'Asia/Kolkata',
    placeName: 'Visakhapatnam, Andhra Pradesh, India',
    latitude: 17.6868,
    longitude: 83.2185,
    notes: 'Sample partner chart for Compatibility testing.',
    events: [
      { id: 'ev_k1', title: 'Masters Graduation', category: 'Education', date: '2018-06-10' },
    ],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

export function createNowBirthData(
  lat = 17.385,
  lon = 78.4867,
  placeName = 'Current Moment (Prashna)',
  timezone?: string,
): BirthData {
  const now = new Date();
  const tz = timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  const parts = getLocalDateTimeParts(now, tz);
  return {
    id: `now_${now.getTime()}`,
    name: 'Now (Prashna)',
    date: parts.date,
    time: parts.time,
    timezone: tz,
    tzOffsetMinutes: parts.tzOffsetMinutes,
    placeName,
    latitude: lat,
    longitude: lon,
    notes: 'Live Prashna chart for the present moment.',
    events: [],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
}

/**
 * Master clean-room Jyotish chart calculation orchestrator.
 * 100% deterministic, pure TypeScript, zero network calls.
 */
export function calculateHoroscope(birth: BirthData, preferences: AppPreferences): HoroscopeChart {
  const { utcDate, tzOffsetMinutes, dstResolution } = localToUtcDate(
    birth.date,
    birth.time,
    birth.timezone,
    birth.tzOffsetMinutes,
  );

  const pos = computeAllPositions(
    utcDate,
    birth.latitude,
    birth.longitude,
    preferences.ayanamsha,
    preferences.nodeType,
    preferences.houseSystem,
  );

  const { sunriseUTC, sunsetUTC, isDayBirth, status: solarStatus } = computeSunriseSunset(
    utcDate,
    birth.latitude,
    birth.longitude,
    tzOffsetMinutes,
  );

  const panchang = computePanchang(
    utcDate,
    pos.planets.Sun.siderealLon,
    pos.planets.Moon.siderealLon,
    pos.planets.Moon.nakshatraLord,
    sunriseUTC,
    sunsetUTC,
    tzOffsetMinutes,
    preferences.masaSystem || 'amanta',
    preferences.ayanamsha,
    solarStatus,
  );

  const vargas = computeAllVargas(pos.lagnaLon, pos.planets, {
    horaMethod: preferences.horaMethod,
    drekkanaMethod: preferences.drekkanaMethod,
  });

  const shadbala = computeShadbala(
    utcDate,
    pos.lagnaLon,
    pos.houses,
    pos.planets,
    vargas,
    isDayBirth,
    sunriseUTC,
    sunsetUTC,
    panchang.varaLord,
  );

  const bhavaBala = computeBhavaBala(pos.houses, pos.planets, shadbala);
  const vimshopaka = computeVimshopaka(vargas);
  const ashtakavarga = computeAshtakavarga(pos.lagnaSign, pos.planets);

  // Classical BPHS accuracy: Sun's sidereal longitude AT SUNRISE anchors HL, GL, BL & Pranapada
  let sunriseSunSidLon: number | undefined;
  if (sunriseUTC) {
    const srJd = dateToJulianDay(sunriseUTC);
    const srSunTrop = getTropicalEclipticPosition(Astronomy.Body.Sun, sunriseUTC).lon;
    sunriseSunSidLon = norm360(srSunTrop - getAyanamshaDeg(srJd, preferences.ayanamsha));
  }

  const { points: specialPoints, prarabdhaGraha } = computeSpecialPoints(
    utcDate,
    pos.lagnaLon,
    pos.lagnaSign,
    pos.planets,
    sunriseUTC,
    sunsetUTC,
    isDayBirth,
    panchang.varaIndex,
    (d: Date) => {
      const jdD = dateToJulianDay(d);
      const { ascTropical } = computeAscendantAndMC(jdD, birth.latitude, birth.longitude);
      return norm360(ascTropical - getAyanamshaDeg(jdD, preferences.ayanamsha));
    },
    sunriseSunSidLon,
  );

  const jaimini = computeJaimini(pos.lagnaSign, pos.planets, preferences.karakaScheme, vargas.D9.lagnaSign);

  const lagnaNakIdx = Math.floor(pos.lagnaLon / (360 / 27)) % 27;
  const lagnaNakPada = Math.floor((pos.lagnaLon % (360 / 27)) / (360 / 108)) + 1;

  return {
    birth,
    preferences,
    utcDate,
    julianDay: pos.jd,
    ayanamshaValue: pos.ayanamshaValue,
    ayanamshaName: AYANAMSHA_LABELS[preferences.ayanamsha],
    localMeanTimeStr: formatLocalMeanTime(utcDate, birth.longitude),
    tzOffsetMinutes,
    lagnaLon: pos.lagnaLon,
    lagnaSign: pos.lagnaSign,
    lagnaDegreeInSign: pos.lagnaDeg,
    lagnaNakshatraIndex: lagnaNakIdx,
    lagnaNakshatraPada: lagnaNakPada,
    mcLon: pos.mcLon,
    moonSign: pos.planets.Moon.sign,
    sunSign: pos.planets.Sun.sign,
    isDayBirth,
    ascendantStatus: pos.ascendantStatus,
    solarStatus,
    dstResolution,
    planets: pos.planets,
    planetList: ALL_PLANETS.map((id) => pos.planets[id]),
    houses: pos.houses,
    panchang,
    vargas,
    shadbala,
    bhavaBala,
    vimshopaka,
    ashtakavarga,
    specialPoints,
    prarabdhaGraha,
    jaimini,
  };
}
