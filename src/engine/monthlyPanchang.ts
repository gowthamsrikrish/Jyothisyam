import { AppPreferences, HoroscopeChart, SevenPlanetId } from './types';
import { calculateHoroscope } from './horoscope';
import { computeSunriseSunset } from './ephemeris';
import { formatUtcInOffset, localToUtcDate } from './julian';
import { MASA_NAMES, SIGN_SANSKRIT } from '../i18n/labels';

export interface ChoghadiyaSlot {
  name: 'Amrit' | 'Shubh' | 'Labh' | 'Char' | 'Rog' | 'Kaal' | 'Udveg';
  lord: SevenPlanetId;
  nature: 'Best' | 'Good' | 'Neutral' | 'Avoid';
  start: string;
  end: string;
}

const CHOGHADIYA_META: Record<ChoghadiyaSlot['name'], { lord: SevenPlanetId; nature: ChoghadiyaSlot['nature'] }> = {
  Amrit: { lord: 'Moon',    nature: 'Best' },
  Shubh: { lord: 'Jupiter', nature: 'Good' },
  Labh:  { lord: 'Mercury', nature: 'Good' },
  Char:  { lord: 'Venus',   nature: 'Neutral' },
  Rog:   { lord: 'Mars',    nature: 'Avoid' },
  Kaal:  { lord: 'Saturn',  nature: 'Avoid' },
  Udveg: { lord: 'Sun',     nature: 'Avoid' },
};

const DAY_CHOGHADIYA_CYCLE: readonly ChoghadiyaSlot['name'][] = ['Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'];
const NIGHT_CHOGHADIYA_CYCLE: readonly ChoghadiyaSlot['name'][] = ['Shubh', 'Amrit', 'Char', 'Rog', 'Kaal', 'Labh', 'Udveg'];
const DAY_CHOG_START = [0, 3, 6, 2, 5, 1, 4];   // Sun..Sat into DAY_CHOGHADIYA_CYCLE
const NIGHT_CHOG_START = [0, 2, 4, 6, 1, 3, 5]; // Sun..Sat into NIGHT_CHOGHADIYA_CYCLE

export function computeChoghadiya(chart: HoroscopeChart): {
  day: ChoghadiyaSlot[];
  night: ChoghadiyaSlot[];
} {
  if (!chart.panchang.sunriseUTC || !chart.panchang.sunsetUTC) {
    return { day: [], night: [] };
  }
  const sr = chart.panchang.sunriseUTC.getTime();
  const ss = chart.panchang.sunsetUTC.getTime();
  const dayPart = Math.max(3600000, ss - sr) / 8;
  const nightPart = Math.max(3600000, 86400000 - (ss - sr)) / 8;
  const w = chart.panchang.varaIndex;
  const tz = chart.tzOffsetMinutes;

  const day: ChoghadiyaSlot[] = [];
  for (let i = 0; i < 8; i++) {
    const nm = DAY_CHOGHADIYA_CYCLE[(DAY_CHOG_START[w] + i) % 7];
    day.push({
      name: nm,
      ...CHOGHADIYA_META[nm],
      start: formatUtcInOffset(new Date(sr + i * dayPart), tz),
      end: formatUtcInOffset(new Date(sr + (i + 1) * dayPart), tz),
    });
  }

  const night: ChoghadiyaSlot[] = [];
  for (let i = 0; i < 8; i++) {
    const nm = NIGHT_CHOGHADIYA_CYCLE[(NIGHT_CHOG_START[w] + i) % 7];
    night.push({
      name: nm,
      ...CHOGHADIYA_META[nm],
      start: formatUtcInOffset(new Date(ss + i * nightPart), tz),
      end: formatUtcInOffset(new Date(ss + (i + 1) * nightPart), tz),
    });
  }

  return { day, night };
}

export interface HoraSlot {
  index: number; // 1..24
  period: 'Day' | 'Night';
  lord: SevenPlanetId;
  start: string;
  end: string;
}

const CHALDEAN_ORDER: readonly SevenPlanetId[] = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars'];

export function computeHoraTable(chart: HoroscopeChart): HoraSlot[] {
  if (!chart.panchang.sunriseUTC || !chart.panchang.sunsetUTC) {
    return [];
  }
  const sr = chart.panchang.sunriseUTC.getTime();
  const ss = chart.panchang.sunsetUTC.getTime();
  const dayH = Math.max(3600000, ss - sr) / 12;
  const nightH = Math.max(3600000, 86400000 - (ss - sr)) / 12;
  const startIdx = CHALDEAN_ORDER.indexOf(chart.panchang.varaLord);
  const tz = chart.tzOffsetMinutes;
  const out: HoraSlot[] = [];

  for (let i = 0; i < 12; i++) {
    out.push({
      index: i + 1,
      period: 'Day',
      lord: CHALDEAN_ORDER[(startIdx + i) % 7],
      start: formatUtcInOffset(new Date(sr + i * dayH), tz),
      end: formatUtcInOffset(new Date(sr + (i + 1) * dayH), tz),
    });
  }
  for (let i = 0; i < 12; i++) {
    out.push({
      index: i + 13,
      period: 'Night',
      lord: CHALDEAN_ORDER[(startIdx + 12 + i) % 7],
      start: formatUtcInOffset(new Date(ss + i * nightH), tz),
      end: formatUtcInOffset(new Date(ss + (i + 1) * nightH), tz),
    });
  }
  return out;
}

/**
 * Converts clock time relative to Sunrise into traditional Hindu Ghati / Vighati (Pal) / Vipal.
 * 1 day = 60 Ghatis, 1 Ghati = 24 min = 60 Vighatis (Pals), 1 Vighati = 24 sec = 60 Vipals.
 */
export function computeGhatiTime(utcDate: Date, sunriseUTC: Date | null): {
  ghati: number;
  vighati: number;
  vipal: number;
  formatted: string;
} {
  if (!sunriseUTC) {
    return { ghati: 0, vighati: 0, vipal: 0, formatted: '—' };
  }
  let diffSec = (utcDate.getTime() - sunriseUTC.getTime()) / 1000;
  if (diffSec < 0) diffSec += 86400;
  const totalGhatis = diffSec / 1440; // 24*60
  const ghati = Math.floor(totalGhatis) % 60;
  const remVig = (totalGhatis - Math.floor(totalGhatis)) * 60;
  const vighati = Math.floor(remVig);
  const vipal = Math.floor((remVig - vighati) * 60);
  return {
    ghati,
    vighati,
    vipal,
    formatted: `${String(ghati).padStart(2, '0')} Gh : ${String(vighati).padStart(2, '0')} Pal : ${String(vipal).padStart(2, '0')} Vipal`,
  };
}

export interface MonthlyDayInfo {
  day: number;
  dateStr: string;
  varaIndex: number;
  tithiIndex: number;
  tithiShort: string;
  nakshatraIndex: number;
  paksha: 'Shukla' | 'Krishna';
  festivals: string[];
  isSankranti: boolean;
}

/**
 * Detects Pan-Indian + strong Telugu/South Indian festivals & observances from exact Amanta lunar month + Tithi.
 */
function detectFestivals(
  amantaMasa: number,
  tithiIdx: number,
  sunSign: number,
  prevSunSign: number,
): { festivals: string[]; isSankranti: boolean } {
  const f: string[] = [];
  const isSankranti = prevSunSign !== -1 && sunSign !== prevSunSign;
  if (isSankranti) {
    f.push(sunSign === 9 ? 'Makara Sankranti (Pongal)' : `${SIGN_SANSKRIT[sunSign]} Sankranti`);
  }

  // Monthly lunar observances
  if (tithiIdx === 10 || tithiIdx === 25) f.push('Ekadashi');
  if (tithiIdx === 12 || tithiIdx === 27) f.push('Pradosham');
  if (tithiIdx === 14) f.push('Purnima');
  if (tithiIdx === 29) f.push('Amavasya');

  // Major Pan-Indian & Telugu festivals (Amanta Masa 0=Chaitra..11=Phalguna, Tithi 0..29)
  if (amantaMasa === 0 && tithiIdx === 0) f.push('Ugadi / Gudi Padwa');
  if (amantaMasa === 0 && tithiIdx === 8) f.push('Sri Rama Navami');
  if (amantaMasa === 0 && tithiIdx === 14) f.push('Hanuman Jayanti');
  if (amantaMasa === 1 && tithiIdx === 2) f.push('Akshaya Tritiya');
  if (amantaMasa === 1 && tithiIdx === 13) f.push('Narasimha Jayanti');
  if (amantaMasa === 3 && tithiIdx === 14) f.push('Guru Purnima');
  if (amantaMasa === 4 && tithiIdx === 4) f.push('Nag Panchami');
  if (amantaMasa === 4 && tithiIdx === 14) f.push('Raksha Bandhan');
  if (amantaMasa === 4 && tithiIdx === 22) f.push('Krishna Janmashtami');
  if (amantaMasa === 5 && tithiIdx === 3) f.push('Vinayaka Chavithi');
  if (amantaMasa === 6 && tithiIdx === 0) f.push('Sharad Navaratri Begins');
  if (amantaMasa === 6 && tithiIdx === 9) f.push('Vijayadashami (Dasara)');
  if (amantaMasa === 6 && tithiIdx === 29) f.push('Deepavali');
  if (amantaMasa === 7 && tithiIdx === 14) f.push('Kartika Purnima');
  if (amantaMasa === 10 && tithiIdx === 28) f.push('Maha Shivaratri');
  if (amantaMasa === 11 && tithiIdx === 14) f.push('Holi');

  return { festivals: f, isSankranti };
}

export function computeMonthlyPanchang(
  year: number,
  month1to12: number,
  lat: number,
  lon: number,
  tz: string,
  preferences: AppPreferences,
): MonthlyDayInfo[] {
  const daysInMonth = new Date(Date.UTC(year, month1to12, 0)).getUTCDate();
  const out: MonthlyDayInfo[] = [];
  let prevSunSign = -1;

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month1to12).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    // Evaluate at true local Udaya (sunrise + 2 min) so weekday, Tithi & festivals match Drik/Telugu calendars year-round!
    const noon = localToUtcDate(dateStr, '12:00:00', tz);
    const { sunriseUTC } = computeSunriseSunset(noon.utcDate, lat, lon, noon.tzOffsetMinutes);
    const udayaTime = sunriseUTC
      ? formatUtcInOffset(new Date(sunriseUTC.getTime() + 2 * 60000), noon.tzOffsetMinutes, true)
      : '12:00:00';
    const c = calculateHoroscope(
      {
        id: `mp_${dateStr}`,
        name: 'Monthly',
        date: dateStr,
        time: udayaTime,
        timezone: tz,
        placeName: '',
        latitude: lat,
        longitude: lon,
        createdAt: '',
        updatedAt: '',
      },
      { ...preferences, masaSystem: 'amanta' },
    );
    const p = c.panchang;
    const { festivals, isSankranti } = detectFestivals(p.masaIndex, p.tithiIndex, p.sunSign, prevSunSign);
    prevSunSign = p.sunSign;

    const tShort = p.tithiIndex === 14 ? 'Purnima' : p.tithiIndex === 29 ? 'Amavasya' : `${p.paksha[0]}${(p.tithiIndex % 15) + 1}`;
    out.push({
      day: d,
      dateStr,
      varaIndex: p.varaIndex,
      tithiIndex: p.tithiIndex,
      tithiShort: `${tShort} · ${MASA_NAMES.en[p.masaIndex].slice(0, 3)}`,
      nakshatraIndex: p.nakshatraIndex,
      paksha: p.paksha,
      festivals,
      isSankranti,
    });
  }
  return out;
}
