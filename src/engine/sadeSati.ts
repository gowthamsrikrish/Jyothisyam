import { HoroscopeChart, LanguageCode, SignIndex } from './types';
import { houseFrom, signOf } from './constants';
import { computeQuickSiderealLongitudes } from './ephemeris';
import * as Astronomy from 'astronomy-engine';
import { dateToJulianDay } from './julian';
import { getAyanamshaDeg } from './ayanamsha';
import { norm360 } from './constants';

export type SadeSatiPhase =
  | 'None'
  | 'Rising (12th)'
  | 'Peak (1st)'
  | 'Setting (2nd)'
  | 'Dhaiya (4th)'
  | 'Dhaiya (8th)';

export interface TrilingualString {
  en: string;
  hi: string;
  te: string;
}

export interface LifeStatusSummary {
  date: Date;
  sadeSati: {
    active: boolean;
    phase: SadeSatiPhase;
    saturnSign: SignIndex;
    saturnHouseFromMoon: number;
    saturnHouseFromLagna: number;
    label: TrilingualString;
    note: TrilingualString;
    tone: 'clear' | 'caution' | 'intense';
  };
  guruBala: {
    favorable: boolean;
    jupiterSign: SignIndex;
    jupiterHouseFromMoon: number;
    jupiterHouseFromLagna: number;
    bavScore: number;
    label: TrilingualString;
    note: TrilingualString;
  };
  rahuKetu: {
    rahuSign: SignIndex;
    ketuSign: SignIndex;
    rahuHouseFromMoon: number;
    ketuHouseFromMoon: number;
    rahuSupportive: boolean;
    label: TrilingualString;
    note: TrilingualString;
  };
}

export interface SadeSatiPeriodSegment {
  phase: Exclude<SadeSatiPhase, 'None'>;
  sign: SignIndex;
  houseFromMoon: 12 | 1 | 2 | 4 | 8;
  startDate: Date;
  endDate: Date;
  status: 'past' | 'active' | 'upcoming';
}

export interface SadeSatiCycle {
  cycleNumber: number;
  startDate: Date;
  endDate: Date;
  status: 'past' | 'active' | 'upcoming';
  segments: SadeSatiPeriodSegment[];
}

export interface SadeSatiTimeline {
  sadeSatiCycles: SadeSatiCycle[];
  dhaiyaPeriods: SadeSatiPeriodSegment[];
}

const GURU_BALA_HOUSES = new Set([2, 5, 7, 9, 11]);
const RAHU_SUPPORTIVE_HOUSES = new Set([3, 6, 11]);

function saturnSiderealLon(date: Date, ayanType: HoroscopeChart['preferences']['ayanamsha']): number {
  const jd = dateToJulianDay(date);
  const ayan = getAyanamshaDeg(jd, ayanType);
  const trop = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Saturn, date, true)).elon;
  return norm360(trop - ayan);
}

function phaseForHouse(h: number): Exclude<SadeSatiPhase, 'None'> | null {
  if (h === 12) return 'Rising (12th)';
  if (h === 1) return 'Peak (1st)';
  if (h === 2) return 'Setting (2nd)';
  if (h === 4) return 'Dhaiya (4th)';
  if (h === 8) return 'Dhaiya (8th)';
  return null;
}

function periodStatus(start: Date, end: Date, ref: Date): 'past' | 'active' | 'upcoming' {
  const r = ref.getTime();
  if (r > end.getTime()) return 'past';
  if (r >= start.getTime()) return 'active';
  return 'upcoming';
}

/**
 * Computes current Sade Sati / Dhaiya, Guru Bala (Jupiter), and Rahu-Ketu transit status
 * with plain-language trilingual (EN / HI / TE) explanations.
 */
export function computeLifeStatus(chart: HoroscopeChart, refDate = new Date()): LifeStatusSummary {
  const quick = computeQuickSiderealLongitudes(
    refDate,
    chart.preferences.ayanamsha,
    chart.preferences.nodeType,
  );

  const satSign = signOf(quick.Saturn.lon);
  const satHM = houseFrom(satSign, chart.moonSign);
  const satHL = houseFrom(satSign, chart.lagnaSign);

  const jupSign = signOf(quick.Jupiter.lon);
  const jupHM = houseFrom(jupSign, chart.moonSign);
  const jupHL = houseFrom(jupSign, chart.lagnaSign);
  const jupBav = chart.ashtakavarga.bav.Jupiter[jupSign];
  const jupFav = GURU_BALA_HOUSES.has(jupHM);

  const rahSign = signOf(quick.Rahu.lon);
  const ketSign = signOf(quick.Ketu.lon);
  const rahHM = houseFrom(rahSign, chart.moonSign);
  const ketHM = houseFrom(ketSign, chart.moonSign);
  const rahSup = RAHU_SUPPORTIVE_HOUSES.has(rahHM);

  let phase: SadeSatiPhase = 'None';
  let active = false;
  let tone: LifeStatusSummary['sadeSati']['tone'] = 'clear';
  let label: TrilingualString = {
    en: 'No Sade Sati / Dhaiya',
    hi: 'साढ़ेसाती / ढैय्या नहीं',
    te: 'ఏలినాటి / అష్టమ శని లేదు',
  };
  let note: TrilingualString = {
    en: `Saturn is in house ${satHM} from your Moon — no major Saturn pressure cycle right now.`,
    hi: `शनि आपकी चन्द्र राशि से ${satHM}वें भाव में है — अभी साढ़ेसाती या ढैय्या नहीं चल रही।`,
    te: `శని మీ చంద్ర రాశి నుండి ${satHM}వ భావంలో ఉన్నాడు — ప్రస్తుతం ఏలినాటి లేదా అష్టమ శని లేదు.`,
  };

  if (satHM === 12) {
    active = true; phase = 'Rising (12th)'; tone = 'caution';
    label = { en: 'Sade Sati · Rising (12th)', hi: 'साढ़ेसाती · प्रथम चरण (12वाँ)', te: 'ఏలినాటి శని · ప్రారంభం (12వ)' };
    note = {
      en: 'First 2.5 years: clearing old habits, extra expenses or travel, inner preparation. Stay organized and patient.',
      hi: 'पहला ढाई वर्ष: खर्च या यात्रा बढ़ सकती है, पुरानी आदतें छूटती हैं। धैर्य और अनुशासन रखें।',
      te: 'మొదటి 2.5 ఏళ్లు: ఖర్చులు లేదా ప్రయాణాలు పెరగవచ్చు, కొత్త మార్పులకు సిద్ధమయ్యే కాలం. సహనంగా ఉండండి.',
    };
  } else if (satHM === 1) {
    active = true; phase = 'Peak (1st)'; tone = 'intense';
    label = { en: 'Sade Sati · Peak (1st)', hi: 'साढ़ेसाती · मध्य चरण (1ला)', te: 'ఏలినాటి శని · శిఖరం (1వ)' };
    note = {
      en: 'Middle 2.5 years (on Moon): big personal growth, accountability, and restructuring. Steady effort pays off long-term.',
      hi: 'मध्य ढाई वर्ष (चन्द्रमा पर): जीवन में बड़े सबक, ज़िम्मेदारी और परिपक्वता आती है। निरंतर परिश्रम फल देता है।',
      te: 'మధ్య 2.5 ఏళ్లు (చంద్రునిపై): బాధ్యతలు, ఆత్మపరిశీలన మరియు స్థిరమైన ఎదుగుదల కాలం. నిరంతర కృషి విజయం ఇస్తుంది.',
    };
  } else if (satHM === 2) {
    active = true; phase = 'Setting (2nd)'; tone = 'caution';
    label = { en: 'Sade Sati · Setting (2nd)', hi: 'साढ़ेसाती · अंतिम चरण (2रा)', te: 'ఏలినాటి శని · చివరి (2వ)' };
    note = {
      en: 'Final 2.5 years: finances, family duties, and speech need calm care as the 7.5-year cycle wraps up.',
      hi: 'अंतिम ढाई वर्ष: धन, परिवार और वाणी में संयम रखें; अब साढ़ेसाती समाप्ति की ओर है।',
      te: 'చివరి 2.5 ఏళ్లు: డబ్బు, కుటుంబ బాధ్యతలు, మాటలో జాగ్రత్త వహించండి — ఈ దశ ముగియబోతోంది.',
    };
  } else if (satHM === 4) {
    active = true; phase = 'Dhaiya (4th)'; tone = 'caution';
    label = { en: 'Dhaiya · 4th (Ardhashtama)', hi: 'ढैय्या · 4था (अर्धाष्टम शनि)', te: 'అర్ధాష్టమ శని (4వ భావం)' };
    note = {
      en: '2.5-year phase focused on home, mother, property, and emotional rest. Keep work-life balance steady.',
      hi: 'ढाई वर्ष का समय: घर, माता, संपत्ति और मानसिक शांति पर ध्यान देने की ज़रूरत है।',
      te: '2.5 ఏళ్ల దశ: ఇల్లు, తల్లి, ఆస్తి మరియు మానసిక ప్రశాంతతపై ప్రత్యేక శ్రద్ధ అవసరం.',
    };
  } else if (satHM === 8) {
    active = true; phase = 'Dhaiya (8th)'; tone = 'intense';
    label = { en: 'Dhaiya · 8th (Ashtama Shani)', hi: 'अष्टम शनि / ढैय्या (8वाँ)', te: 'అష్టమ శని (8వ భావం)' };
    note = {
      en: '2.5-year transformation phase: avoid hasty risks, care for health & routine, lean on patience and research.',
      hi: 'ढाई वर्ष का परिवर्तन काल: जल्दबाज़ी वाले जोखिम से बचें, स्वास्थ्य व दिनचर्या पर ध्यान दें।',
      te: '2.5 ఏళ్ల మార్పు కాలం: తొందరపాటు నిర్ణయాలు వద్దు, ఆరోగ్యం మరియు నిత్యజీవితంపై శ్రద్ధ పెట్టండి.',
    };
  }

  return {
    date: refDate,
    sadeSati: {
      active,
      phase,
      saturnSign: satSign,
      saturnHouseFromMoon: satHM,
      saturnHouseFromLagna: satHL,
      label,
      note,
      tone,
    },
    guruBala: {
      favorable: jupFav,
      jupiterSign: jupSign,
      jupiterHouseFromMoon: jupHM,
      jupiterHouseFromLagna: jupHL,
      bavScore: jupBav,
      label: jupFav
        ? { en: `Guru Bala · Strong (H${jupHM})`, hi: `गुरु बल · शुभ (${jupHM}वाँ भाव)`, te: `గురు బలం · శుభం (${jupHM}వ భావం)` }
        : { en: `Guru Bala · Mild (H${jupHM})`, hi: `गुरु बल · सामान्य (${jupHM}वाँ भाव)`, te: `గురు బలం · సాధారణం (${jupHM}వ భావం)` },
      note: jupFav
        ? {
            en: `Jupiter transits the supportive ${jupHM}th house from your Moon (BAV ${jupBav}/8) — helpful for growth, luck, and guidance.`,
            hi: `गुरु आपकी चन्द्र राशि से शुभ ${jupHM}वें भाव में है (BAV ${jupBav}/8) — तरक्की और मार्गदर्शन के लिए अनुकूल।`,
            te: `గురువు మీ చంద్ర రాశి నుండి శుభ ${jupHM}వ భావంలో ఉన్నాడు (BAV ${jupBav}/8) — అభివృద్ధి మరియు అదృష్టానికి మంచి సమయం.`,
          }
        : {
            en: `Jupiter is in the ${jupHM}th house from Moon (BAV ${jupBav}/8) — focus on steady preparation rather than shortcuts.`,
            hi: `गुरु चन्द्रमा से ${jupHM}वें भाव में है (BAV ${jupBav}/8) — बड़े फैसलों में धैर्य और योजना रखें।`,
            te: `గురువు చంద్రుని నుండి ${jupHM}వ భావంలో ఉన్నాడు (BAV ${jupBav}/8) — తొందరపడకుండా ప్లాన్ చేసుకుని ముందుకు సాగండి.`,
          },
    },
    rahuKetu: {
      rahuSign: rahSign,
      ketuSign: ketSign,
      rahuHouseFromMoon: rahHM,
      ketuHouseFromMoon: ketHM,
      rahuSupportive: rahSup,
      label: {
        en: `Rahu H${rahHM} · Ketu H${ketHM}`,
        hi: `राहु ${rahHM} · केतु ${ketHM}`,
        te: `రాహు ${rahHM} · కేతు ${ketHM}`,
      },
      note: rahSup
        ? {
            en: `Rahu in the ${rahHM}th from Moon supports bold ambition, breakthroughs, and overcoming obstacles.`,
            hi: `चन्द्रमा से ${rahHM}वें भाव में राहु साहस, नई सफलता और बाधाओं पर विजय में सहायक है।`,
            te: `చంద్రుని నుండి ${rahHM}వ భావంలో రాహువు ధైర్యం, కొత్త అవకాశాలు మరియు విజయాలకు సహాయపడతాడు.`,
          }
        : {
            en: `Rahu (H${rahHM}) & Ketu (H${ketHM}) from Moon highlight shifting desires vs. letting go. Stay grounded in facts.`,
            hi: `चन्द्रमा से राहु (${rahHM}) और केतु (${ketHM}) बदलाव व संतुलन का संकेत देते हैं — व्यवहारिक बने रहें।`,
            te: `చంద్రుని నుండి రాహువు (${rahHM}) & కేతువు (${ketHM}) మార్పులను సూచిస్తాయి — ప్రశాంతంగా నిర్ణయాలు తీసుకోండి.`,
          },
    },
  };
}

/**
 * Refines a Saturn sign-change boundary date between lo and hi to ~1 day precision.
 */
function refineTransition(
  loMs: number,
  hiMs: number,
  loSign: number,
  ayanType: HoroscopeChart['preferences']['ayanamsha'],
): Date {
  let a = loMs;
  let b = hiMs;
  for (let i = 0; i < 6; i++) {
    const mid = (a + b) / 2;
    const s = signOf(saturnSiderealLon(new Date(mid), ayanType));
    if (s === loSign) a = mid;
    else b = mid;
  }
  return new Date(Math.round(b));
}

/**
 * Computes lifetime Sade Sati cycles (12th -> 1st -> 2nd) and Dhaiya windows (4th, 8th)
 * spanning `spanYears` from the person's birth date.
 */
export function computeSadeSatiTimeline(
  chart: HoroscopeChart,
  spanYears = 90,
  refDate = new Date(),
): SadeSatiTimeline {
  const ayan = chart.preferences.ayanamsha;
  const moonSign = chart.moonSign;
  const birthMs = chart.utcDate.getTime();
  const endMs = birthMs + spanYears * 365.2425 * 86400000;
  const stepMs = 15 * 86400000; // 15-day scan + binary refine

  // Collect raw sign spans for Saturn
  const rawSpans: Array<{ sign: SignIndex; start: Date; end: Date }> = [];
  let prevMs = birthMs;
  let prevSign = signOf(saturnSiderealLon(new Date(prevMs), ayan));
  let spanStart = new Date(prevMs);

  for (let ms = birthMs + stepMs; ms <= endMs; ms += stepMs) {
    const s = signOf(saturnSiderealLon(new Date(ms), ayan));
    if (s !== prevSign) {
      const boundary = refineTransition(prevMs, ms, prevSign, ayan);
      rawSpans.push({ sign: prevSign, start: spanStart, end: boundary });
      spanStart = boundary;
      prevSign = s;
    }
    prevMs = ms;
  }
  rawSpans.push({ sign: prevSign, start: spanStart, end: new Date(endMs) });

  // Merge brief retrograde dips so each transit of a sign stays one clean window
  const merged: Array<{ sign: SignIndex; start: Date; end: Date }> = [];
  for (const sp of rawSpans) {
    const prev2 = merged.length >= 2 ? merged[merged.length - 2] : null;
    const prev1 = merged.length >= 1 ? merged[merged.length - 1] : null;
    if (prev2 && prev1 && prev2.sign === sp.sign && (prev1.end.getTime() - prev1.start.getTime()) < 220 * 86400000) {
      // Absorb the brief retrograde dip into the surrounding transit span
      merged.pop();
      prev2.end = sp.end;
    } else if (prev1 && prev1.sign === sp.sign) {
      prev1.end = sp.end;
    } else {
      merged.push({ ...sp });
    }
  }

  const sadeSegments: SadeSatiPeriodSegment[] = [];
  const dhaiyaPeriods: SadeSatiPeriodSegment[] = [];

  for (const sp of merged) {
    const h = houseFrom(sp.sign, moonSign);
    const phase = phaseForHouse(h);
    if (!phase) continue;
    const seg: SadeSatiPeriodSegment = {
      phase,
      sign: sp.sign,
      houseFromMoon: h as 12 | 1 | 2 | 4 | 8,
      startDate: sp.start,
      endDate: sp.end,
      status: periodStatus(sp.start, sp.end, refDate),
    };
    if (h === 12 || h === 1 || h === 2) sadeSegments.push(seg);
    else dhaiyaPeriods.push(seg);
  }

  // Group contiguous 12th/1st/2nd segments into Sade Sati cycles
  const sadeSatiCycles: SadeSatiCycle[] = [];
  let curCycle: SadeSatiPeriodSegment[] = [];

  for (const seg of sadeSegments) {
    const last = curCycle[curCycle.length - 1];
    if (!last || (seg.startDate.getTime() - last.endDate.getTime()) < 400 * 86400000) {
      curCycle.push(seg);
    } else {
      const cStart = curCycle[0].startDate;
      const cEnd = curCycle[curCycle.length - 1].endDate;
      sadeSatiCycles.push({
        cycleNumber: sadeSatiCycles.length + 1,
        startDate: cStart,
        endDate: cEnd,
        status: periodStatus(cStart, cEnd, refDate),
        segments: curCycle,
      });
      curCycle = [seg];
    }
  }
  if (curCycle.length > 0) {
    const cStart = curCycle[0].startDate;
    const cEnd = curCycle[curCycle.length - 1].endDate;
    sadeSatiCycles.push({
      cycleNumber: sadeSatiCycles.length + 1,
      startDate: cStart,
      endDate: cEnd,
      status: periodStatus(cStart, cEnd, refDate),
      segments: curCycle,
    });
  }

  return { sadeSatiCycles, dhaiyaPeriods };
}

export function statusBadgeLabel(lang: LanguageCode, status: 'past' | 'active' | 'upcoming'): string {
  if (status === 'active') return lang === 'hi' ? 'चालू' : lang === 'te' ? 'ప్రస్తుతం' : 'ACTIVE';
  if (status === 'upcoming') return lang === 'hi' ? 'आगामी' : lang === 'te' ? 'రాబోయేది' : 'UPCOMING';
  return lang === 'hi' ? 'बीता हुआ' : lang === 'te' ? 'ముగిసింది' : 'PAST';
}
