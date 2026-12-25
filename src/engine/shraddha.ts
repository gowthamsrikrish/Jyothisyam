import * as Astronomy from 'astronomy-engine';
import { AppPreferences, AyanamshaType, LanguageCode } from './types';
import { norm360 } from './constants';
import { dateToJulianDay, formatUtcInOffset, localToUtcDate } from './julian';
import { getAyanamshaDeg } from './ayanamsha';
import { computeSunriseSunset } from './ephemeris';
import { SAMVATSARA_NAMES, computeExactLunarMasa } from './panchang';
import { MASA_NAMES, NAKSHATRA_NAMES, TITHI_NAMES, VARA_NAMES } from '../i18n/labels';

export type ShraddhaRule = 'aparahna' | 'madhyahna' | 'udaya';

export interface DepartedProfile {
  id: string;
  name: string;
  relation: string;
  deathDate: string; // YYYY-MM-DD
  deathTime: string; // HH:MM:SS
  timezone: string;
  placeName: string;
  latitude: number;
  longitude: number;
  notes?: string;
}

export interface PassingTithiInfo {
  amantaMasaIndex: number; // 0..11
  isAdhikaMasa: boolean;
  paksha: 'Shukla' | 'Krishna';
  tithiIndex: number; // 0..29
  tithiNumber: number; // 1..15
  tithiPercentLeft: number;
  varaIndex: number; // 0..6 (Vedic sunrise weekday)
  nakshatraIndex: number; // 0..26
  samvatsaraIndex: number; // 0..59
  samvatsaraName: string;
  isBeforeSunrise: boolean;
  sunriseLocal: string;
  sunsetLocal: string;
}

export interface ShraddhaOccurrence {
  dateStr: string;
  year: number;
  varaIndex: number;
  amantaMasaIndex: number;
  isAdhikaMasa: boolean;
  tithiIndex: number;
  nakshatraIndex: number;
  samvatsaraName: string;
  windowStart: string;
  windowEnd: string;
  rule: ShraddhaRule;
  isVriddhi: boolean; // Two consecutive days hold this Tithi in the chosen window
  isKshaya: boolean;  // Tithi skipped the chosen window; nearest day chosen
  altDateStr?: string;
  note?: string;
}

export interface FirstYearMilestone {
  key: string;
  label: Record<LanguageCode, string>;
  kind: 'karma' | 'masikam' | 'oona' | 'abdikam';
  dayCountLabel: string;
  dateStr: string;
  varaIndex: number;
  amantaMasaIndex: number;
  tithiIndex: number;
  nakshatraIndex: number;
  windowStart: string;
  windowEnd: string;
  isAdhikaMasa: boolean;
  isVriddhi: boolean;
  isKshaya: boolean;
  note?: Record<LanguageCode, string>;
}

export interface PitruPakshaDay {
  dayNumber: number; // 1..15/16
  dateStr: string;
  varaIndex: number;
  tithiIndex: number;
  nakshatraIndex: number;
  windowStart: string;
  windowEnd: string;
  specialLabel?: Record<LanguageCode, string>;
}

function sunMoonAt(utcDate: Date, ayanType: AyanamshaType) {
  const jd = dateToJulianDay(utcDate);
  const ayan = getAyanamshaDeg(jd, ayanType);
  const sunTrop = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Sun, utcDate, true)).elon;
  const moonTrop = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Moon, utcDate, true)).elon;
  const sunSid = norm360(sunTrop - ayan);
  const moonSid = norm360(moonTrop - ayan);
  const diff = norm360(moonSid - sunSid);
  const tithiFloat = diff / 12;
  const tithiIndex = Math.floor(tithiFloat) % 30;
  const tithiPercentLeft = Math.round((1 - (tithiFloat - Math.floor(tithiFloat))) * 1000) / 10;
  const paksha: 'Shukla' | 'Krishna' = tithiIndex < 15 ? 'Shukla' : 'Krishna';
  const nakshatraIndex = Math.floor(moonSid / (360 / 27)) % 27;
  return { sunSid, moonSid, tithiIndex, tithiPercentLeft, paksha, nakshatraIndex };
}

function getRuleWindow(
  sunriseUTC: Date | null,
  sunsetUTC: Date | null,
  rule: ShraddhaRule,
  refNoonUTC: Date,
): { probeUTC: Date; startUTC: Date | null; endUTC: Date | null } {
  if (!sunriseUTC || !sunsetUTC) {
    return { probeUTC: refNoonUTC, startUTC: null, endUTC: null };
  }
  const sr = sunriseUTC.getTime();
  const dayMs = Math.max(3600000, sunsetUTC.getTime() - sr);
  if (rule === 'madhyahna') {
    const startUTC = new Date(sr + 0.4 * dayMs);
    const endUTC = new Date(sr + 0.6 * dayMs);
    return { probeUTC: new Date(sr + 0.5 * dayMs), startUTC, endUTC };
  }
  if (rule === 'udaya') {
    const startUTC = new Date(sr + 2 * 60000);
    const endUTC = new Date(sr + 0.2 * dayMs);
    return { probeUTC: startUTC, startUTC, endUTC };
  }
  // Classic Dharma Sindhu Aparahna Vyapini: 3/5 (60%) to 4/5 (80%) of daytime
  const startUTC = new Date(sr + 0.6 * dayMs);
  const endUTC = new Date(sr + 0.8 * dayMs);
  return { probeUTC: new Date(sr + 0.7 * dayMs), startUTC, endUTC };
}

function addDaysStr(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

function evaluateDayAtRule(
  dateStr: string,
  lat: number,
  lon: number,
  tz: string,
  rule: ShraddhaRule,
  ayanType: AyanamshaType,
) {
  const noon = localToUtcDate(dateStr, '12:00:00', tz);
  const { sunriseUTC, sunsetUTC } = computeSunriseSunset(noon.utcDate, lat, lon, noon.tzOffsetMinutes);
  const { probeUTC, startUTC, endUTC } = getRuleWindow(sunriseUTC, sunsetUTC, rule, noon.utcDate);
  const smStart = sunMoonAt(startUTC ?? probeUTC, ayanType);
  const smProbe = sunMoonAt(probeUTC, ayanType);
  const smEnd = sunMoonAt(endUTC ?? probeUTC, ayanType);
  const masa = computeExactLunarMasa(probeUTC, smProbe.paksha, 'amanta', ayanType);

  const localProbe = new Date(probeUTC.getTime() + noon.tzOffsetMinutes * 60000);
  const varaIndex = localProbe.getUTCDay();
  const gregYear = localProbe.getUTCFullYear() + masa.samvatsaraYearOffset;
  const samvatsaraIndex = (((gregYear - 1987) % 60) + 60) % 60;

  return {
    dateStr,
    year: localProbe.getUTCFullYear(),
    varaIndex,
    amantaMasaIndex: masa.masaIndex,
    isAdhikaMasa: masa.isAdhikaMasa,
    tithiIndex: smProbe.tithiIndex,
    startTithi: smStart.tithiIndex,
    endTithi: smEnd.tithiIndex,
    nakshatraIndex: smProbe.nakshatraIndex,
    samvatsaraName: SAMVATSARA_NAMES[samvatsaraIndex],
    windowStart: startUTC ? formatUtcInOffset(startUTC, noon.tzOffsetMinutes) : '—',
    windowEnd: endUTC ? formatUtcInOffset(endUTC, noon.tzOffsetMinutes) : '—',
    tzOffsetMinutes: noon.tzOffsetMinutes,
  };
}

/** Computes the exact lunar Masa, Paksha & Tithi at the moment of passing. */
export function computePassingTithi(
  profile: DepartedProfile,
  prefs: Pick<AppPreferences, 'ayanamsha'>,
): PassingTithiInfo {
  const { utcDate, tzOffsetMinutes } = localToUtcDate(profile.deathDate, profile.deathTime, profile.timezone);
  const { sunriseUTC, sunsetUTC, status } = computeSunriseSunset(utcDate, profile.latitude, profile.longitude, tzOffsetMinutes);
  const sm = sunMoonAt(utcDate, prefs.ayanamsha);
  const masa = computeExactLunarMasa(utcDate, sm.paksha, 'amanta', prefs.ayanamsha);

  const localMs = utcDate.getTime() + tzOffsetMinutes * 60000;
  const localDt = new Date(localMs);
  const civilVara = localDt.getUTCDay();
  const isBeforeSunrise = sunriseUTC ? utcDate.getTime() < sunriseUTC.getTime() : false;
  const varaIndex = isBeforeSunrise ? (civilVara + 6) % 7 : civilVara;
  const gregYear = localDt.getUTCFullYear() + masa.samvatsaraYearOffset;
  const samvatsaraIndex = (((gregYear - 1987) % 60) + 60) % 60;
  const unavailableLabel = status === 'polar_day' ? 'Polar Day' : status === 'polar_night' ? 'Polar Night' : 'N/A';

  return {
    amantaMasaIndex: masa.masaIndex,
    isAdhikaMasa: masa.isAdhikaMasa,
    paksha: sm.paksha,
    tithiIndex: sm.tithiIndex,
    tithiNumber: (sm.tithiIndex % 15) + 1,
    tithiPercentLeft: sm.tithiPercentLeft,
    varaIndex,
    nakshatraIndex: sm.nakshatraIndex,
    samvatsaraIndex,
    samvatsaraName: SAMVATSARA_NAMES[samvatsaraIndex],
    isBeforeSunrise,
    sunriseLocal: sunriseUTC ? formatUtcInOffset(sunriseUTC, tzOffsetMinutes) : unavailableLabel,
    sunsetLocal: sunsetUTC ? formatUtcInOffset(sunsetUTC, tzOffsetMinutes) : unavailableLabel,
  };
}

/**
 * Finds the best matching day for a target (amantaMasaIndex, tithiIndex) within a window of days
 * starting from `startDateStr` up to `maxDays`.
 * Strictly prefers Nija Masa over Adhika Masa per Dharma Sindhu, and flags Vriddhi / Kshaya.
 */
function findMatchingDayInWindow(
  targetMasa: number | null, // null = any month (for monthly Masikams)
  targetTithi: number,
  startDateStr: string,
  maxDays: number,
  lat: number,
  lon: number,
  tz: string,
  rule: ShraddhaRule,
  ayanType: AyanamshaType,
): ShraddhaOccurrence | null {
  const exactMatches: ReturnType<typeof evaluateDayAtRule>[] = [];
  const partialMatches: ReturnType<typeof evaluateDayAtRule>[] = [];
  const adhikaMatches: ReturnType<typeof evaluateDayAtRule>[] = [];

  for (let i = 0; i <= maxDays; i++) {
    const ds = addDaysStr(startDateStr, i);
    const ev = evaluateDayAtRule(ds, lat, lon, tz, rule, ayanType);
    const masaOk = targetMasa === null || ev.amantaMasaIndex === targetMasa;
    if (!masaOk) continue;

    const hitsMid = ev.tithiIndex === targetTithi;
    const hitsEdge = ev.startTithi === targetTithi || ev.endTithi === targetTithi;

    if (hitsMid) {
      if (ev.isAdhikaMasa) adhikaMatches.push(ev);
      else exactMatches.push(ev);
    } else if (hitsEdge) {
      if (ev.isAdhikaMasa) adhikaMatches.push(ev);
      else partialMatches.push(ev);
    }

    // Stop early once we have passed the matched Tithi cluster cleanly
    if (exactMatches.length > 0 && !hitsMid && !hitsEdge) break;
    if (targetMasa === null && partialMatches.length > 0 && !hitsEdge && i > 4) break;
  }

  const chosenList = exactMatches.length > 0
    ? exactMatches
    : partialMatches.length > 0
      ? partialMatches
      : adhikaMatches;

  if (chosenList.length === 0) return null;

  const primary = chosenList[0];
  const isVriddhi = chosenList.length >= 2;
  const isKshaya = exactMatches.length === 0 && partialMatches.length > 0;

  return {
    dateStr: primary.dateStr,
    year: primary.year,
    varaIndex: primary.varaIndex,
    amantaMasaIndex: primary.amantaMasaIndex,
    isAdhikaMasa: primary.isAdhikaMasa,
    tithiIndex: targetTithi,
    nakshatraIndex: primary.nakshatraIndex,
    samvatsaraName: primary.samvatsaraName,
    windowStart: primary.windowStart,
    windowEnd: primary.windowEnd,
    rule,
    isVriddhi,
    isKshaya,
    altDateStr: isVriddhi ? chosenList[1].dateStr : undefined,
    note: isVriddhi
      ? `Vriddhi Tithi spans ${primary.dateStr} & ${chosenList[1].dateStr} — confirm with Purohit.`
      : isKshaya
        ? 'Tithi touches only part of window (Kshaya/brief) — confirm with Purohit.'
        : primary.isAdhikaMasa
          ? 'Falls in Adhika Masa — verify Nija/Adhika rule with Purohit.'
          : undefined,
  };
}

/**
 * Computes the complete First-Year Telugu Shraddha Karma schedule:
 * 10th / 11th / 12th / 13th days + Prathama through Dvadasa (12 monthly) Masikams + 1st Samvatsarikam (Abdikam).
 */
export function computeFirstYearSchedule(
  profile: DepartedProfile,
  rule: ShraddhaRule,
  prefs: Pick<AppPreferences, 'ayanamsha'>,
): { passing: PassingTithiInfo; milestones: FirstYearMilestone[] } {
  const passing = computePassingTithi(profile, prefs);
  const ayan = prefs.ayanamsha;
  const milestones: FirstYearMilestone[] = [];

  // 10th, 11th, 12th, 13th day karma milestones (inclusive count from passing day = Day 1)
  const karmaDays: Array<{ day: number; key: string; label: Record<LanguageCode, string>; note: Record<LanguageCode, string> }> = [
    {
      day: 10,
      key: 'day10',
      label: { en: '10th Day (Dashaha)', hi: 'दशाहम (10वाँ दिन)', te: 'దశాహం (10వ రోజు)' },
      note: { en: 'Initial Shraddha / Pinda ceremony', hi: 'दसवें दिन की क्रिया', te: 'పదవ రోజు కర్మ (పిండ ప్రదానం)' },
    },
    {
      day: 11,
      key: 'day11',
      label: { en: '11th Day (Ekadashaha)', hi: 'एकादशाहम (11वाँ दिन)', te: 'ఏకాదశాహం (11వ రోజు)' },
      note: { en: 'Ekoddishta Shraddha', hi: 'एकोद्दिष्ट श्राद्ध', te: 'ఏకోద్దిష్ట శ్రాద్ధం' },
    },
    {
      day: 12,
      key: 'day12',
      label: { en: '12th Day (Dwadashaha / Sapindikarana)', hi: 'द्वादशाहम / सपिंडीकरण (12वाँ दिन)', te: 'ద్వాదశాహం / సపిండీకరణం (12వ రోజు)' },
      note: { en: 'Union with Pitru lineage (per family tradition)', hi: 'पितरों में सपिंडीकरण (परंपरा अनुसार)', te: 'పితృదేవతలలో సపిండీకరణం (కుటుంబ సంప్రదాయం ప్రకారం)' },
    },
    {
      day: 13,
      key: 'day13',
      label: { en: '13th Day (Trayodashaha / Shubha Sweekaram)', hi: 'त्रयोदशाहम / शुभस्वीकार (13वाँ दिन)', te: 'త్రయోదశాహం / శుభస్వీకారం (13వ రోజు)' },
      note: { en: 'Peace ritual & closing of initial mourning', hi: 'शांति पाठ व सूतक निवृत्ति', te: 'శాంతి ప్రక్రియ & మైల నివృత్తి' },
    },
  ];

  for (const kd of karmaDays) {
    const ds = addDaysStr(profile.deathDate, kd.day - 1);
    const ev = evaluateDayAtRule(ds, profile.latitude, profile.longitude, profile.timezone, rule, ayan);
    milestones.push({
      key: kd.key,
      label: kd.label,
      kind: 'karma',
      dayCountLabel: `Day ${kd.day}`,
      dateStr: ds,
      varaIndex: ev.varaIndex,
      amantaMasaIndex: ev.amantaMasaIndex,
      tithiIndex: ev.tithiIndex,
      nakshatraIndex: ev.nakshatraIndex,
      windowStart: ev.windowStart,
      windowEnd: ev.windowEnd,
      isAdhikaMasa: ev.isAdhikaMasa,
      isVriddhi: false,
      isKshaya: false,
      note: kd.note,
    });
  }

  // Monthly Masikams (1..11) + 1st Samvatsarikam (Month 12 / Prathamabdikam)
  const monthNamesEn = [
    'Prathama Masikam (1st Month)', 'Dwitiya Masikam (2nd Month)', 'Tritiya Masikam (3rd Month)',
    'Chaturtha Masikam (4th Month)', 'Panchama Masikam (5th Month)', 'Shashtha Masikam (6th Month)',
    'Saptama Masikam (7th Month)', 'Ashtama Masikam (8th Month)', 'Navama Masikam (9th Month)',
    'Dashama Masikam (10th Month)', 'Ekadasha Masikam (11th Month)', '1st Samvatsarikam (Prathamabdikam)',
  ];
  const monthNamesHi = [
    'प्रथम मासिक (1ला माह)', 'द्वितीय मासिक (2रा माह)', 'तृतीय मासिक (3रा माह)',
    'चतुर्थ मासिक (4था माह)', 'पंचम मासिक (5वाँ माह)', 'षष्ठ मासिक (6ठा माह)',
    'सप्तम मासिक (7वाँ माह)', 'अष्टम मासिक (8वाँ माह)', 'नवम मासिक (9वाँ माह)',
    'दशम मासिक (10वाँ माह)', 'एकादश मासिक (11वाँ माह)', 'प्रथम वार्षिक / अब्दिकम',
  ];
  const monthNamesTe = [
    'ప్రథమ మాసికం (1వ నెల)', 'ద్వితీయ మాసికం (2వ నెల)', 'తృతీయ మాసికం (3వ నెల)',
    'చతుర్థ మాసికం (4వ నెల)', 'పంచమ మాసికం (5వ నెల)', 'షష్ఠ మాసికం (6వ నెల)',
    'సప్తమ మాసికం (7వ నెల)', 'అష్టమ మాసికం (8వ నెల)', 'నవమ మాసికం (9వ నెల)',
    'దశమ మాసికం (10వ నెల)', 'ఏకాదశ మాసికం (11వ నెల)', 'ప్రథమాబ్దికం (1వ తద్దినం)',
  ];

  // Start scanning forward from day 22 after passing so Month 1 hits the next synodic occurrence
  let cursor = addDaysStr(profile.deathDate, 22);
  for (let m = 0; m < 12; m++) {
    const isFirstAnnual = m === 11;
    const targetMasa = isFirstAnnual ? passing.amantaMasaIndex : null;
    const occ = findMatchingDayInWindow(
      targetMasa,
      passing.tithiIndex,
      cursor,
      isFirstAnnual ? 65 : 36,
      profile.latitude,
      profile.longitude,
      profile.timezone,
      rule,
      ayan,
    );
    if (!occ) {
      cursor = addDaysStr(cursor, 29);
      continue;
    }

    milestones.push({
      key: isFirstAnnual ? 'abdikam1' : `masikam_${m + 1}`,
      label: { en: monthNamesEn[m], hi: monthNamesHi[m], te: monthNamesTe[m] },
      kind: isFirstAnnual ? 'abdikam' : (m === 0 || m === 2 || m === 5 ? 'oona' : 'masikam'),
      dayCountLabel: isFirstAnnual ? 'Year 1' : `M${m + 1}`,
      dateStr: occ.dateStr,
      varaIndex: occ.varaIndex,
      amantaMasaIndex: occ.amantaMasaIndex,
      tithiIndex: occ.tithiIndex,
      nakshatraIndex: occ.nakshatraIndex,
      windowStart: occ.windowStart,
      windowEnd: occ.windowEnd,
      isAdhikaMasa: occ.isAdhikaMasa,
      isVriddhi: occ.isVriddhi,
      isKshaya: occ.isKshaya,
      note: isFirstAnnual
        ? {
            en: 'Full annual Shraddha matching exact Amanta Masa, Paksha & Tithi.',
            hi: 'अमांत मास, पक्ष व तिथि अनुसार प्रथम वार्षिक श्राद्ध।',
            te: 'అమాంత మాసం, పక్షం, తిథి ప్రకారం మొదటి వార్షిక తద్దినం.',
          }
        : m === 0 || m === 2 || m === 5
          ? {
              en: 'Important Oona / milestone Masikam — confirm exact sankalpa with Purohit.',
              hi: 'प्रमुख ऊन/मासिक श्राद्ध — पुरोहित जी से संकल्प समय पुष्टि करें।',
              te: 'ముఖ్య మాసికం (ఊన మాసిక వివరాలను పురోహితునితో నిర్ధారించండి).',
            }
          : undefined,
    });

    // Advance cursor ~24 days past this hit to catch the next synodic month cleanly
    cursor = addDaysStr(occ.dateStr, 24);
  }

  return { passing, milestones };
}

/**
 * Computes annual Samvatsarikam (Taddinam / Abdika) dates for the next `years` years
 * starting from `fromYear` (defaults to current year).
 */
export function computeAnnualSamvatsarikams(
  profile: DepartedProfile,
  years = 10,
  rule: ShraddhaRule = 'aparahna',
  prefs: Pick<AppPreferences, 'ayanamsha'>,
  fromYear = new Date().getFullYear(),
): { passing: PassingTithiInfo; dates: ShraddhaOccurrence[] } {
  const passing = computePassingTithi(profile, prefs);
  const dates: ShraddhaOccurrence[] = [];
  const startYear = Math.max(fromYear, Number(profile.deathDate.slice(0, 4)) + 1);

  for (let i = 0; i < years; i++) {
    const yr = startYear + i;
    // Scan the entire Gregorian year (366 days) for the matching Amanta Masa + Tithi (Nija Masa preferred)
    const occ = findMatchingDayInWindow(
      passing.amantaMasaIndex,
      passing.tithiIndex,
      `${yr}-01-01`,
      366,
      profile.latitude,
      profile.longitude,
      profile.timezone,
      rule,
      prefs.ayanamsha,
    );
    if (occ) dates.push(occ);
  }
  return { passing, dates };
}

/**
 * Computes the complete 15-day Pitru Paksha / Mahalaya Shraddha calendar for a Gregorian year
 * (Bhadrapada Krishna Pratipada -> Mahalaya Amavasya, Telugu Amanta Masa index 5).
 */
export function computePitruPaksha(
  gregorianYear: number,
  lat: number,
  lon: number,
  tz: string,
  rule: ShraddhaRule = 'aparahna',
  prefs: Pick<AppPreferences, 'ayanamsha'>,
): PitruPakshaDay[] {
  const days: PitruPakshaDay[] = [];
  // Bhadrapada Krishna Paksha falls between August 20 and October 25
  const scanStart = `${gregorianYear}-08-20`;
  let started = false;

  for (let i = 0; i < 72; i++) {
    const ds = addDaysStr(scanStart, i);
    const ev = evaluateDayAtRule(ds, lat, lon, tz, rule, prefs.ayanamsha);
    const isBhadrapadaKrishna = ev.amantaMasaIndex === 5 && !ev.isAdhikaMasa && ev.tithiIndex >= 15;

    if (isBhadrapadaKrishna) {
      started = true;
      let specialLabel: Record<LanguageCode, string> | undefined;
      if (ev.tithiIndex === 15) {
        specialLabel = { en: 'Pitru Paksha Begins (Pratipada)', hi: 'पितृ पक्ष प्रारंभ (प्रतिपदा)', te: 'పితృపక్షం ప్రారంభం (పాడ్యమి)' };
      } else if (ev.nakshatraIndex === 1) {
        specialLabel = { en: 'Bharani Shraddha', hi: 'भरणी श्राद्ध', te: 'భరణి శ్రాద్ధం' };
      } else if (ev.tithiIndex === 22) {
        specialLabel = { en: 'Maha Ashtami (Madhyashtami)', hi: 'मध्याष्टमी श्राद्ध', te: 'మహాష్టమి / మధ్యాష్టమి' };
      } else if (ev.tithiIndex === 23) {
        specialLabel = { en: 'Avidhava Navami', hi: 'अविधवा नवमी / मातृ नवमी', te: 'అవిధవ నవమి / మాతృ నవమి' };
      } else if (ev.tithiIndex === 26) {
        specialLabel = { en: 'Dwadashi Shraddha', hi: 'द्वादशी श्राद्ध', te: 'ద్వాదశి శ్రాద్ధం' };
      } else if (ev.tithiIndex === 29) {
        specialLabel = { en: 'Mahalaya / Sarva Pitru Amavasya', hi: 'सर्व पितृ / महालय अमावस्या', te: 'మహాలయ / సర్వ పితృ అమావాస్య' };
      }
      days.push({
        dayNumber: days.length + 1,
        dateStr: ds,
        varaIndex: ev.varaIndex,
        tithiIndex: ev.tithiIndex,
        nakshatraIndex: ev.nakshatraIndex,
        windowStart: ev.windowStart,
        windowEnd: ev.windowEnd,
        specialLabel,
      });
    } else if (started) {
      break;
    }
  }
  return days;
}

/** Reverse Tithi lookup: finds the next `count` occurrences of any (Amanta Masa, TithiIndex 0..29). */
export function findNextMasaTithiDates(
  amantaMasaIndex: number,
  tithiIndex: number,
  count: number,
  lat: number,
  lon: number,
  tz: string,
  rule: ShraddhaRule,
  prefs: Pick<AppPreferences, 'ayanamsha'>,
  startYear = new Date().getFullYear(),
): ShraddhaOccurrence[] {
  const results: ShraddhaOccurrence[] = [];
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  for (let offset = 0; offset < count + 2 && results.length < count; offset++) {
    const yr = startYear + offset;
    const occ = findMatchingDayInWindow(
      amantaMasaIndex,
      tithiIndex,
      `${yr}-01-01`,
      366,
      lat,
      lon,
      tz,
      rule,
      prefs.ayanamsha,
    );
    if (occ && occ.dateStr >= todayStr) {
      if (!results.some((r) => r.dateStr === occ.dateStr)) {
        results.push(occ);
      }
    }
  }
  return results;
}

/** Builds clean trilingual share text for WhatsApp/copy. */
export function buildShraddhaShareText(
  profile: DepartedProfile,
  passing: PassingTithiInfo,
  dates: ShraddhaOccurrence[],
  lang: LanguageCode,
): string {
  const masaTxt = MASA_NAMES[lang][passing.amantaMasaIndex];
  const tithiTxt = TITHI_NAMES[lang][passing.tithiIndex];
  const head =
    lang === 'te'
      ? `🙏 ${profile.name} (${profile.relation}) — వార్షిక తద్దిన తేదీలు\nజన్మ/నిర్యాణ తిథి: ${masaTxt} ${tithiTxt} (${passing.samvatsaraName})`
      : lang === 'hi'
        ? `🙏 ${profile.name} (${profile.relation}) — वार्षिक श्राद्ध तिथियाँ\nतिथि: ${masaTxt} ${tithiTxt} (${passing.samvatsaraName})`
        : `🙏 ${profile.name} (${profile.relation}) — Annual Shraddha (Taddinam) Dates\nPassing Tithi: ${masaTxt} ${tithiTxt} (${passing.samvatsaraName})`;

  const lines = dates.slice(0, 5).map((d) => {
    const vara = VARA_NAMES[lang][d.varaIndex];
    const nak = NAKSHATRA_NAMES[lang][d.nakshatraIndex];
    const flag = d.isVriddhi ? ' [Vriddhi]' : d.isKshaya ? ' [Kshaya]' : d.isAdhikaMasa ? ' [Adhika]' : '';
    return `• ${d.dateStr} (${vara}) · ${nak} · ${d.windowStart}–${d.windowEnd}${flag}`;
  });

  const footer =
    lang === 'te'
      ? 'దయచేసి తుది సంకల్ప సమయాన్ని మీ కుటుంబ పురోహితునితో నిర్ధారించండి. — జ్యోతిషసూత్రం'
      : lang === 'hi'
        ? 'कृपया अंतिम संकल्प समय अपने पुरोहित जी से पुष्टि करें। — ज्योतिषसूत्र'
        : 'Please confirm final sankalpa timing with your family Purohit. — JyotishSutra';

  return `${head}\n\n${lines.join('\n')}\n\n${footer}`;
}
