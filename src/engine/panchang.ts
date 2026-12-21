import { PanchangInfo, PlanetId, SevenPlanetId } from './types';
import { norm360, signOf } from './constants';
import { formatUtcInOffset } from './julian';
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

// 1-indexed octant (0..7) of daytime for Rahu Kaal, Yamaganda, Gulika by weekday (0=Sun..6=Sat)
const RAHU_KAAL_SLOT = [7, 1, 6, 4, 5, 3, 2];
const YAMAGANDA_SLOT = [4, 3, 2, 1, 0, 6, 5];
const GULIKA_SLOT    = [6, 5, 4, 3, 2, 1, 0];

function getKaranaName(halfTithiIndex: number): string {
  // 0..59 half-tithi slots per lunar month
  if (halfTithiIndex === 0) return 'Kimstughna';
  if (halfTithiIndex === 57) return 'Shakuni';
  if (halfTithiIndex === 58) return 'Chatushpada';
  if (halfTithiIndex === 59) return 'Naga';
  return KARANA_MOVABLE[(halfTithiIndex - 1) % 7];
}

export function computePanchang(
  utcDate: Date,
  sunSidLon: number,
  moonSidLon: number,
  moonNakLord: PlanetId,
  sunriseUTC: Date,
  sunsetUTC: Date,
  tzOffsetMinutes: number,
): PanchangInfo {
  const diff = norm360(moonSidLon - sunSidLon);
  const tithiFloat = diff / 12;
  const tithiIndex = Math.floor(tithiFloat) % 30;
  const tithiPercentLeft = Math.round((1 - (tithiFloat - Math.floor(tithiFloat))) * 1000) / 10;
  const paksha: 'Shukla' | 'Krishna' = tithiIndex < 15 ? 'Shukla' : 'Krishna';

  // Local Hindu weekday (day changes at sunrise)
  const localMs = utcDate.getTime() + tzOffsetMinutes * 60000;
  const localDate = new Date(localMs);
  let varaIndex = localDate.getUTCDay();
  if (utcDate.getTime() < sunriseUTC.getTime()) {
    varaIndex = (varaIndex + 6) % 7;
  }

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

  // Approximate Amanta lunar month from Sun sign adjusted by lunar phase
  let masaIndex = (sunSign + 1) % 12;
  if (paksha === 'Krishna' && sunSidLon % 30 > 24) {
    masaIndex = (masaIndex + 1) % 12;
  }

  // Prabhava 60-year cycle (South Indian Kali/Shaka alignment: 1987-88 = Prabhava, index 0)
  const gregYear = localDate.getUTCFullYear();
  const adjustedYear = localDate.getUTCMonth() < 3 ? gregYear - 1 : gregYear;
  const samvatsaraIndex = (((adjustedYear - 1987) % 60) + 60) % 60;

  const dayMs = Math.max(3600000, sunsetUTC.getTime() - sunriseUTC.getTime());
  const partMs = dayMs / 8;

  const slotRange = (slot: number): [string, string] => {
    const start = new Date(sunriseUTC.getTime() + slot * partMs);
    const end = new Date(start.getTime() + partMs);
    return [formatUtcInOffset(start, tzOffsetMinutes), formatUtcInOffset(end, tzOffsetMinutes)];
  };

  // Abhijit Muhurta: 8th of 15 daytime muhurtas (centered on solar noon)
  const muhurtaMs = dayMs / 15;
  const abhijitStart = new Date(sunriseUTC.getTime() + 7 * muhurtaMs);
  const abhijitEnd = new Date(abhijitStart.getTime() + muhurtaMs);

  // Brahma Muhurta: 96 minutes to 48 minutes before sunrise
  const brahmaStart = new Date(sunriseUTC.getTime() - 96 * 60000);
  const brahmaEnd = new Date(sunriseUTC.getTime() - 48 * 60000);

  // Sidereal Ayana (Uttarayana from Makara..Mithuna, Dakshinayana from Karka..Dhanu)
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
    masaName: MASA_NAMES.en[masaIndex],
    samvatsaraIndex,
    samvatsaraName: SAMVATSARA_NAMES[samvatsaraIndex],
    sunriseLocal: formatUtcInOffset(sunriseUTC, tzOffsetMinutes),
    sunsetLocal: formatUtcInOffset(sunsetUTC, tzOffsetMinutes),
    sunriseUTC,
    sunsetUTC,
    dayDurationHours: Math.round((dayMs / 3600000) * 100) / 100,
    rahuKaal: slotRange(RAHU_KAAL_SLOT[varaIndex]),
    yamaganda: slotRange(YAMAGANDA_SLOT[varaIndex]),
    gulikaKaal: slotRange(GULIKA_SLOT[varaIndex]),
    abhijitMuhurta: [formatUtcInOffset(abhijitStart, tzOffsetMinutes), formatUtcInOffset(abhijitEnd, tzOffsetMinutes)],
    brahmaMuhurta: [formatUtcInOffset(brahmaStart, tzOffsetMinutes), formatUtcInOffset(brahmaEnd, tzOffsetMinutes)],
    sunSign,
    moonSign,
    ayana,
  };
}
