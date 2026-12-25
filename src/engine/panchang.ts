import * as Astronomy from 'astronomy-engine';
import { AyanamshaType, PanchangInfo, PlanetId, SevenPlanetId, SolarEventStatus } from './types';
import { norm360, signOf } from './constants';
import { dateToJulianDay, formatUtcInOffset } from './julian';
import { getAyanamshaDeg } from './ayanamsha';
import { NAKSHATRA_NAMES, TITHI_NAMES, NITYA_YOGA_NAMES, VARA_NAMES, MASA_NAMES } from '../i18n/labels';

const TITHI_LORDS: readonly PlanetId[] = [
  'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu',
  'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Moon',
  'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu',
  'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Saturn', 'Rahu',
];

const VARA_LORDS: readonly SevenPlanetId[] = [
  'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn',
];

const KARANA_MOVABLE = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti (Bhadra)'];

export const SAMVATSARA_NAMES: readonly string[] = [
  'Prabhava', 'Vibhava', 'Shukla', 'Pramoda', 'Prajapati', 'Angirasa', 'Shrimukha', 'Bhava', 'Yuva', 'Dhatri',
  'Ishvara', 'Bahudhanya', 'Pramathi', 'Vikrama', 'Vrisha', 'Chitrabhanu', 'Subhanu', 'Tarana', 'Parthiva', 'Vyaya',
  'Sarvajit', 'Sarvadhari', 'Virodhi', 'Vikriti', 'Khara', 'Nandana', 'Vijaya', 'Jaya', 'Manmatha', 'Durmukha',
  'Hevilambi', 'Vilambi', 'Vikari', 'Sharvari', 'Plava', 'Shubhakrit', 'Shobhakrit', 'Krodhi', 'Vishvavasu', 'Parabhava',
  'Plavanga', 'Kilaka', 'Saumya', 'Sadharana', 'Virodhikrit', 'Paridhavi', 'Pramadi', 'Ananda', 'Rakshasa', 'Nala',
  'Pingala', 'Kalayukti', 'Siddharthi', 'Raudra', 'Durmati', 'Dundubhi', 'Rudhirodgari', 'Raktaksha', 'Krodhana', 'Akshaya',
];

// 0-based octants of daytime for Rahu Kaal, Yamaganda, Gulika by weekday (0=Sun..6=Sat)
const RAHU_KAAL_SLOT = [7, 1, 6, 4, 5, 3, 2];
const YAMAGANDA_SLOT = [4, 3, 2, 1, 0, 6, 5];
const GULIKA_SLOT    = [6, 5, 4, 3, 2, 1, 0];

// Classical Durmuhurtam daytime muhurta slots (0-based out of 15 daytime muhurtas, Telugu Siddhanta / DrikPanchang)
const DURMUHURTAM_SLOTS: readonly (readonly number[])[] = [
  [13],     // Sunday: 14th muhurta
  [8, 11],  // Monday: 9th & 12th
  [3],      // Tuesday: 4th daytime muhurta (7th night slot tracked separately in traditions)
  [7],      // Wednesday: 8th
  [5, 11],  // Thursday: 6th & 12th
  [3, 11],  // Friday: 4th & 12th
  [0, 1],   // Saturday: 1st & 2nd
];

// Classical Varjyam start offset in Ghatis (out of 60 ghatis of Nakshatra) for Ashwini..Revati
const VARJYAM_START_GHATIS: readonly number[] = [
  50, 24, 30, 40, 14, 21, 30, 20, 32,
  30, 20, 18, 21, 20, 14, 14, 10, 14,
  20, 24, 20, 10, 10, 18, 16, 24, 30,
];

// Classical Amrit Kalam start offset in Ghatis for Ashwini..Revati
const AMRIT_START_GHATIS: readonly number[] = [
  42, 48, 54, 52, 38, 35, 54, 44, 56,
  54, 44, 42, 45, 44, 38, 38, 34, 38,
  44, 48, 44, 34, 34, 42, 40, 48, 54,
];

function getKaranaName(halfTithiIndex: number): string {
  if (halfTithiIndex === 0) return 'Kimstughna';
  if (halfTithiIndex === 57) return 'Shakuni';
  if (halfTithiIndex === 58) return 'Chatushpada';
  if (halfTithiIndex === 59) return 'Naga';
  return KARANA_MOVABLE[(halfTithiIndex - 1) % 7];
}

function sunSiderealAt(date: Date, ayanType: AyanamshaType): number {
  const jd = dateToJulianDay(date);
  const trop = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Sun, date, true)).elon;
  return norm360(trop - getAyanamshaDeg(jd, ayanType));
}

function moonSiderealAt(date: Date, ayanType: AyanamshaType): number {
  const jd = dateToJulianDay(date);
  const trop = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Moon, date, true)).elon;
  return norm360(trop - getAyanamshaDeg(jd, ayanType));
}

/**
 * Finds the exact UTC Date (to ~1 minute) when a monotonic angular index changes.
 */
function findTransitionTime(
  startDate: Date,
  maxHours: number,
  currentIdx: number,
  indexFn: (d: Date) => number,
): Date | null {
  const startMs = startDate.getTime();
  const stepMs = 30 * 60000; // 30-min coarse scan
  let prevMs = startMs;
  for (let ms = startMs + stepMs; ms <= startMs + maxHours * 3600000; ms += stepMs) {
    if (indexFn(new Date(ms)) !== currentIdx) {
      let lo = prevMs, hi = ms;
      for (let i = 0; i < 6; i++) {
        const mid = (lo + hi) / 2;
        if (indexFn(new Date(mid)) === currentIdx) lo = mid;
        else hi = mid;
      }
      return new Date(Math.round(hi));
    }
    prevMs = ms;
  }
  return null;
}

/**
 * Finds the exact UTC Date (to ~1 minute) when a monotonic angular index started (backward scan).
 */
function findTransitionTimeBackward(
  startDate: Date,
  maxHours: number,
  currentIdx: number,
  indexFn: (d: Date) => number,
): Date | null {
  const startMs = startDate.getTime();
  const stepMs = 30 * 60000;
  let prevMs = startMs;
  for (let ms = startMs - stepMs; ms >= startMs - maxHours * 3600000; ms -= stepMs) {
    if (indexFn(new Date(ms)) !== currentIdx) {
      let lo = ms, hi = prevMs;
      for (let i = 0; i < 6; i++) {
        const mid = (lo + hi) / 2;
        if (indexFn(new Date(mid)) === currentIdx) hi = mid;
        else lo = mid;
      }
      return new Date(Math.round(hi));
    }
    prevMs = ms;
  }
  return null;
}

/**
 * Computes true Amanta / Purnimanta lunar month & Adhika Masa by checking the
 * actual previous & next New Moon (Amavasya) Sun signs via astronomy-engine!
 */
export function computeExactLunarMasa(
  utcDate: Date,
  paksha: 'Shukla' | 'Krishna',
  masaSystem: 'amanta' | 'purnimanta',
  ayanType: AyanamshaType,
): { masaIndex: number; isAdhikaMasa: boolean; samvatsaraYearOffset: number } {
  let prevNewMoon: Date;
  let nextNewMoon: Date;
  try {
    const nmBack = Astronomy.SearchMoonPhase(0, new Date(utcDate.getTime() - 32 * 86400000), 35);
    let cand = nmBack ? nmBack.date : new Date(utcDate.getTime() - 15 * 86400000);
    // Advance until cand is the latest New Moon <= utcDate
    if (cand.getTime() > utcDate.getTime()) {
      const earlier = Astronomy.SearchMoonPhase(0, new Date(utcDate.getTime() - 35 * 86400000), 35);
      cand = earlier ? earlier.date : cand;
    }
    prevNewMoon = cand;
    const nmNext = Astronomy.SearchMoonPhase(0, new Date(prevNewMoon.getTime() + 2 * 86400000), 33);
    nextNewMoon = nmNext ? nmNext.date : new Date(prevNewMoon.getTime() + 29.53 * 86400000);
    // If utcDate is after nextNewMoon, shift forward one lunation
    if (utcDate.getTime() >= nextNewMoon.getTime()) {
      prevNewMoon = nextNewMoon;
      const nmNext2 = Astronomy.SearchMoonPhase(0, new Date(prevNewMoon.getTime() + 2 * 86400000), 33);
      nextNewMoon = nmNext2 ? nmNext2.date : new Date(prevNewMoon.getTime() + 29.53 * 86400000);
    }
  } catch {
    const sunSign = signOf(sunSiderealAt(utcDate, ayanType));
    return { masaIndex: (sunSign + 1) % 12, isAdhikaMasa: false, samvatsaraYearOffset: 0 };
  }

  const startSunSign = signOf(sunSiderealAt(prevNewMoon, ayanType));
  const endSunSign = signOf(sunSiderealAt(nextNewMoon, ayanType));

  // If Sun does NOT change sidereal sign between two consecutive New Moons => Adhika Masa (intercalary month)!
  const isAdhikaMasa = startSunSign === endSunSign;

  // Amanta Masa index: Chaitra(0) begins when Sun is in Pisces(11) at Amavasya -> (startSunSign + 1) % 12
  const amantaMasaIndex = (startSunSign + 1) % 12;

  // Exact Ugadi / Chaitra Shukla Pratipada year check MUST use Amanta masaIndex BEFORE Purnimanta shift!
  // Otherwise Krishna Phalguna (11) shifts to Chaitra (0) in Purnimanta and jumps the Samvatsara year 15 days early.
  const gregMonth = utcDate.getUTCMonth(); // 0=Jan..11=Dec
  const samvatsaraYearOffset = gregMonth <= 4 && amantaMasaIndex >= 9 ? -1 : 0;

  // Purnimanta shifts Krishna Paksha forward by 1 month
  let masaIndex = amantaMasaIndex;
  if (masaSystem === 'purnimanta' && paksha === 'Krishna') {
    masaIndex = (amantaMasaIndex + 1) % 12;
  }

  return { masaIndex, isAdhikaMasa, samvatsaraYearOffset };
}

function formatTimeWithDayHint(target: Date | null, refDate: Date, offsetMin: number): string | undefined {
  if (!target) return undefined;
  const tLocal = new Date(target.getTime() + offsetMin * 60000);
  const rLocal = new Date(refDate.getTime() + offsetMin * 60000);
  const hhmm = formatUtcInOffset(target, offsetMin);
  const tDay = Date.UTC(tLocal.getUTCFullYear(), tLocal.getUTCMonth(), tLocal.getUTCDate());
  const rDay = Date.UTC(rLocal.getUTCFullYear(), rLocal.getUTCMonth(), rLocal.getUTCDate());
  const diffDays = Math.round((tDay - rDay) / 86400000);
  if (diffDays > 0) return `${hhmm} (+${diffDays}d)`;
  if (diffDays < 0) return `${hhmm} (${diffDays}d)`;
  return hhmm;
}

function formatSolarUnavailable(status: SolarEventStatus): string {
  if (status === 'polar_day') return 'Polar Day';
  if (status === 'polar_night') return 'Polar Night';
  if (status === 'unavailable') return 'N/A';
  return '—';
}

export function computePanchang(
  utcDate: Date,
  sunSidLon: number,
  moonSidLon: number,
  moonNakLord: PlanetId,
  sunriseUTC: Date | null,
  sunsetUTC: Date | null,
  tzOffsetMinutes: number,
  masaSystem: 'amanta' | 'purnimanta' = 'amanta',
  ayanamshaType: AyanamshaType = 'lahiri',
  solarStatus: SolarEventStatus = sunriseUTC && sunsetUTC ? 'calculated' : 'unavailable',
): PanchangInfo {
  const diff = norm360(moonSidLon - sunSidLon);
  const tithiFloat = diff / 12;
  const tithiIndex = Math.floor(tithiFloat) % 30;
  const tithiPercentLeft = Math.round((1 - (tithiFloat - Math.floor(tithiFloat))) * 1000) / 10;
  const paksha: 'Shukla' | 'Krishna' = tithiIndex < 15 ? 'Shukla' : 'Krishna';

  // Local civil weekday vs Vedic Hindu weekday (Vedic weekday changes at local sunrise)
  const localMs = utcDate.getTime() + tzOffsetMinutes * 60000;
  const localDate = new Date(localMs);
  const civilVaraIndex = localDate.getUTCDay();
  const hasSolar = solarStatus === 'calculated' && sunriseUTC !== null && sunsetUTC !== null;
  const isBeforeSunrise = hasSolar ? utcDate.getTime() < sunriseUTC.getTime() : false;
  const varaIndex = isBeforeSunrise ? (civilVaraIndex + 6) % 7 : civilVaraIndex;

  const nakFloat = norm360(moonSidLon) / (360 / 27);
  const nakshatraIndex = Math.floor(nakFloat) % 27;
  const nakshatraPada = Math.floor((norm360(moonSidLon) % (360 / 27)) / (360 / 108)) + 1;
  const nakshatraPercentLeft = Math.round((1 - (nakFloat - Math.floor(nakFloat))) * 1000) / 10;

  const yogaFloat = norm360(sunSidLon + moonSidLon) / (360 / 27);
  const yogaIndex = Math.floor(yogaFloat) % 27;
  const yogaPercentLeft = Math.round((1 - (yogaFloat - Math.floor(yogaFloat))) * 1000) / 10;

  const karanaIndex = Math.floor(diff / 6) % 60;
  const karanaName = getKaranaName(karanaIndex);

  const sunSign = signOf(sunSidLon);
  const moonSign = signOf(moonSidLon);

  // Exact Amavasya-based Masa, Adhika Masa & Ugadi-aware Samvatsara
  const { masaIndex, isAdhikaMasa, samvatsaraYearOffset } = computeExactLunarMasa(
    utcDate,
    paksha,
    masaSystem,
    ayanamshaType,
  );
  const gregYear = localDate.getUTCFullYear() + samvatsaraYearOffset;
  // South Indian Prabhava alignment: 1987-88 = Prabhava (index 0)
  const samvatsaraIndex = (((gregYear - 1987) % 60) + 60) % 60;

  // Exact end times for Tithi, Nakshatra & Yoga
  const tithiEndDt = findTransitionTime(utcDate, 30, tithiIndex, (d) =>
    Math.floor(norm360(moonSiderealAt(d, ayanamshaType) - sunSiderealAt(d, ayanamshaType)) / 12) % 30,
  );
  const nakEndDt = findTransitionTime(utcDate, 30, nakshatraIndex, (d) =>
    Math.floor(norm360(moonSiderealAt(d, ayanamshaType)) / (360 / 27)) % 27,
  );
  const yogaEndDt = findTransitionTime(utcDate, 30, yogaIndex, (d) =>
    Math.floor(norm360(sunSiderealAt(d, ayanamshaType) + moonSiderealAt(d, ayanamshaType)) / (360 / 27)) % 27,
  );

  // Daytime slots (Rahu Kaal, Yamaganda, Gulika, Abhijit, Brahma, Durmuhurtam)
  const naSlot: [string, string] = ['—', '—'];
  let sunriseLocal = formatSolarUnavailable(solarStatus);
  let sunsetLocal = sunriseLocal;
  let dayDurationHours = solarStatus === 'polar_day' ? 24 : 0;
  let rahuKaal: [string, string] = naSlot;
  let yamaganda: [string, string] = naSlot;
  let gulikaKaal: [string, string] = naSlot;
  let abhijitMuhurta: [string, string] = naSlot;
  let brahmaMuhurta: [string, string] = naSlot;
  let durmuhurtam: Array<[string, string]> = [];

  if (hasSolar) {
    const dayMs = Math.max(3600000, sunsetUTC.getTime() - sunriseUTC.getTime());
    const partMs = dayMs / 8;
    const slotRange = (slot: number): [string, string] => {
      const start = new Date(sunriseUTC.getTime() + slot * partMs);
      const end = new Date(start.getTime() + partMs);
      return [formatUtcInOffset(start, tzOffsetMinutes), formatUtcInOffset(end, tzOffsetMinutes)];
    };

    const muhurtaMs = dayMs / 15;
    const abhijitStart = new Date(sunriseUTC.getTime() + 7 * muhurtaMs);
    const abhijitEnd = new Date(abhijitStart.getTime() + muhurtaMs);

    const brahmaStart = new Date(sunriseUTC.getTime() - 96 * 60000);
    const brahmaEnd = new Date(sunriseUTC.getTime() - 48 * 60000);

    sunriseLocal = formatUtcInOffset(sunriseUTC, tzOffsetMinutes);
    sunsetLocal = formatUtcInOffset(sunsetUTC, tzOffsetMinutes);
    dayDurationHours = Math.round((dayMs / 3600000) * 100) / 100;
    rahuKaal = slotRange(RAHU_KAAL_SLOT[varaIndex]);
    yamaganda = slotRange(YAMAGANDA_SLOT[varaIndex]);
    gulikaKaal = slotRange(GULIKA_SLOT[varaIndex]);
    abhijitMuhurta = [formatUtcInOffset(abhijitStart, tzOffsetMinutes), formatUtcInOffset(abhijitEnd, tzOffsetMinutes)];
    brahmaMuhurta = [formatUtcInOffset(brahmaStart, tzOffsetMinutes), formatUtcInOffset(brahmaEnd, tzOffsetMinutes)];
    durmuhurtam = DURMUHURTAM_SLOTS[varaIndex].map((slot) => {
      const s = new Date(sunriseUTC.getTime() + slot * muhurtaMs);
      const e = new Date(s.getTime() + muhurtaMs);
      return [formatUtcInOffset(s, tzOffsetMinutes), formatUtcInOffset(e, tzOffsetMinutes)];
    });
  }

  // Exact Varjyam & Amrit Kalam (4 ghatis duration from TRUE Nakshatra start -> end via astronomy-engine!)
  const nakStartDt = findTransitionTimeBackward(utcDate, 32, nakshatraIndex, (d) =>
    Math.floor(norm360(moonSiderealAt(d, ayanamshaType)) / (360 / 27)) % 27,
  );
  const fallbackNakMs = 24.3 * 3600000;
  const nakStartMs = nakStartDt
    ? nakStartDt.getTime()
    : utcDate.getTime() - ((100 - nakshatraPercentLeft) / 100) * fallbackNakMs;
  const nakEndMs = nakEndDt ? nakEndDt.getTime() : nakStartMs + fallbackNakMs;
  const totalNakMs = Math.max(18 * 3600000, nakEndMs - nakStartMs);
  const varjStartDt = new Date(nakStartMs + (VARJYAM_START_GHATIS[nakshatraIndex] / 60) * totalNakMs);
  const amritStartDt = new Date(nakStartMs + (AMRIT_START_GHATIS[nakshatraIndex] / 60) * totalNakMs);
  const fourGhatiMs = (4 / 60) * totalNakMs;

  const varjyam: [string, string] = [
    formatTimeWithDayHint(varjStartDt, utcDate, tzOffsetMinutes)!,
    formatTimeWithDayHint(new Date(varjStartDt.getTime() + fourGhatiMs), utcDate, tzOffsetMinutes)!,
  ];
  const amritKalam: [string, string] = [
    formatTimeWithDayHint(amritStartDt, utcDate, tzOffsetMinutes)!,
    formatTimeWithDayHint(new Date(amritStartDt.getTime() + fourGhatiMs), utcDate, tzOffsetMinutes)!,
  ];

  const ayana: 'Uttarayana' | 'Dakshinayana' =
    sunSign === 9 || sunSign === 10 || sunSign === 11 || sunSign === 0 || sunSign === 1 || sunSign === 2
      ? 'Uttarayana'
      : 'Dakshinayana';

  return {
    tithiIndex,
    tithiName: TITHI_NAMES.en[tithiIndex],
    tithiPercentLeft,
    paksha,
    tithiLord: TITHI_LORDS[tithiIndex],
    varaIndex,
    varaName: VARA_NAMES.en[varaIndex],
    varaLord: VARA_LORDS[varaIndex],
    civilVaraIndex,
    isBeforeSunrise,
    nakshatraIndex,
    nakshatraName: NAKSHATRA_NAMES.en[nakshatraIndex],
    nakshatraPada,
    nakshatraPercentLeft,
    nakshatraLord: moonNakLord,
    yogaIndex,
    yogaName: NITYA_YOGA_NAMES.en[yogaIndex],
    yogaPercentLeft,
    karanaIndex,
    karanaName,
    masaIndex,
    masaName: isAdhikaMasa ? `Adhika ${MASA_NAMES.en[masaIndex]}` : MASA_NAMES.en[masaIndex],
    masaSystem,
    isAdhikaMasa,
    samvatsaraIndex,
    samvatsaraName: SAMVATSARA_NAMES[samvatsaraIndex],
    tithiEndLocal: formatTimeWithDayHint(tithiEndDt, utcDate, tzOffsetMinutes),
    nakshatraEndLocal: formatTimeWithDayHint(nakEndDt, utcDate, tzOffsetMinutes),
    yogaEndLocal: formatTimeWithDayHint(yogaEndDt, utcDate, tzOffsetMinutes),
    sunriseLocal,
    sunsetLocal,
    sunriseUTC: hasSolar ? sunriseUTC : null,
    sunsetUTC: hasSolar ? sunsetUTC : null,
    solarStatus,
    dayDurationHours,
    rahuKaal,
    yamaganda,
    gulikaKaal,
    abhijitMuhurta,
    brahmaMuhurta,
    durmuhurtam,
    varjyam,
    amritKalam,
    sunSign,
    moonSign,
    ayana,
  };
}
