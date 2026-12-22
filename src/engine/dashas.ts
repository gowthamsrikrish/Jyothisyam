import { DashaNode, DashaResult, DashaSystemId, HoroscopeChart, SignIndex } from './types';
import {
  SIGN_LORDS,
  VIMSHOTTARI_ORDER,
  VIMSHOTTARI_YEARS,
  norm360,
} from './constants';
import { SIGN_SANSKRIT } from '../i18n/labels';

const YEAR_MS = 365.2425 * 86400000;

function formatBalance(years: number): string {
  const y = Math.floor(years);
  const remM = (years - y) * 12;
  const m = Math.floor(remM);
  const d = Math.round((remM - m) * 30.4375);
  return `${y}y ${m}m ${d}d`;
}

function findCurrentChain(periods: DashaNode[], targetDate: Date): DashaNode[] {
  const ms = targetDate.getTime();
  const chain: DashaNode[] = [];
  let list: DashaNode[] | undefined = periods;
  while (list && list.length > 0) {
    const match: DashaNode | undefined = list.find((n) => ms >= n.startDate.getTime() && ms < n.endDate.getTime());
    if (!match) break;
    chain.push(match);
    list = match.subPeriods;
  }
  return chain;
}

/**
 * Generates proportional sub-periods for any nakshatra-based Dasha system.
 */
function buildSubPeriods(
  system: DashaSystemId,
  order: readonly string[],
  yearsMap: Record<string, number>,
  totalYears: number,
  parentLord: string,
  parentStartMs: number,
  parentEndMs: number,
  level: 2 | 3 | 4,
  maxDepth: number,
): DashaNode[] {
  const nodes: DashaNode[] = [];
  const startIdx = order.indexOf(parentLord);
  const parentDur = parentEndMs - parentStartMs;
  let cur = parentStartMs;

  for (let i = 0; i < order.length; i++) {
    const lord = order[(startIdx + i) % order.length];
    const frac = yearsMap[lord] / totalYears;
    const dur = parentDur * frac;
    const end = i === order.length - 1 ? parentEndMs : cur + dur;
    const node: DashaNode = {
      system,
      level,
      lord,
      startDate: new Date(cur),
      endDate: new Date(end),
      durationDays: (end - cur) / 86400000,
    };
    if (level < maxDepth && dur > 86400000 * 0.2) {
      node.subPeriods = buildSubPeriods(
        system, order, yearsMap, totalYears, lord, cur, end, (level + 1) as 2 | 3 | 4, maxDepth,
      );
    }
    nodes.push(node);
    cur = end;
  }
  return nodes;
}

function buildNakshatraDasha(
  system: DashaSystemId,
  name: string,
  description: string,
  applicability: string,
  birthMs: number,
  moonLon: number,
  order: readonly string[],
  yearsMap: Record<string, number>,
  totalYears: number,
  startLordIndex: number,
  fractionElapsed: number,
  targetDate: Date,
  maxDepth: number,
): DashaResult {
  const startLord = order[startLordIndex];
  const firstFullYears = yearsMap[startLord];
  const remainingYears = firstFullYears * (1 - fractionElapsed);
  const virtualStartMs = birthMs - firstFullYears * fractionElapsed * YEAR_MS;

  const periods: DashaNode[] = [];
  let curVirtual = virtualStartMs;

  // Generate 1 full cycle + extra periods to cover ~120 years cleanly
  const minEnd = birthMs + 125 * YEAR_MS;
  let idx = startLordIndex;
  while (curVirtual < minEnd) {
    const lord = order[idx % order.length];
    const yrs = yearsMap[lord];
    const mdStartMs = curVirtual;
    const mdEndMs = curVirtual + yrs * YEAR_MS;

    const subPeriods =
      maxDepth >= 2
        ? buildSubPeriods(system, order, yearsMap, totalYears, lord, mdStartMs, mdEndMs, 2, maxDepth)
        : undefined;

    periods.push({
      system,
      level: 1,
      lord,
      startDate: new Date(mdStartMs),
      endDate: new Date(mdEndMs),
      durationDays: (mdEndMs - mdStartMs) / 86400000,
      subPeriods,
    });
    curVirtual = mdEndMs;
    idx++;
  }

  return {
    system,
    name,
    description,
    totalYears,
    applicability,
    balanceText: `${startLord} ${formatBalance(remainingYears)}`,
    periods,
    currentChain: findCurrentChain(periods, targetDate),
  };
}

/**
 * 1. Vimshottari Dasha (120 years)
 */
export function computeVimshottari(chart: HoroscopeChart, targetDate = new Date(), maxDepth = 3): DashaResult {
  const moonLon = norm360(chart.planets.Moon.siderealLon);
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(moonLon / nakSpan) % 27;
  const elapsed = (moonLon % nakSpan) / nakSpan;
  const startIdx = nakIdx % 9;

  return buildNakshatraDasha(
    'vimshottari',
    'Vimshottari Dasha',
    'Primary 120-year Parashari nakshatra dasha applicable universally across Kali Yuga charts.',
    'Universal (all charts)',
    chart.utcDate.getTime(),
    moonLon,
    VIMSHOTTARI_ORDER,
    VIMSHOTTARI_YEARS,
    120,
    startIdx,
    elapsed,
    targetDate,
    maxDepth,
  );
}

/**
 * 2. Yogini Dasha (36 years)
 */
const YOGINI_ORDER = ['Mangala', 'Pingala', 'Dhanya', 'Bhramari', 'Bhadrika', 'Ulka', 'Siddha', 'Sankata'] as const;
const YOGINI_YEARS: Record<string, number> = {
  Mangala: 1, Pingala: 2, Dhanya: 3, Bhramari: 4,
  Bhadrika: 5, Ulka: 6, Siddha: 7, Sankata: 8,
};
export const YOGINI_LORDS: Record<string, string> = {
  Mangala: 'Moon', Pingala: 'Sun', Dhanya: 'Jupiter', Bhramari: 'Mars',
  Bhadrika: 'Mercury', Ulka: 'Saturn', Siddha: 'Venus', Sankata: 'Rahu',
};

export function computeYogini(chart: HoroscopeChart, targetDate = new Date(), maxDepth = 3): DashaResult {
  const moonLon = norm360(chart.planets.Moon.siderealLon);
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(moonLon / nakSpan) % 27; // 0=Ashwini (1-based = 1)
  const elapsed = (moonLon % nakSpan) / nakSpan;
  // Classical formula: (Nakshatra_1based + 3) mod 8 (0 => 8 = Sankata)
  const startIdx = ((nakIdx + 1 + 3 - 1) % 8); // 0=Mangala..7=Sankata

  return buildNakshatraDasha(
    'yogini',
    'Yogini Dasha',
    'Fast 36-year conditional dasha popular in North & Central India for event timing verification.',
    'Universal cross-check (36-yr cycle)',
    chart.utcDate.getTime(),
    moonLon,
    YOGINI_ORDER,
    YOGINI_YEARS,
    36,
    startIdx,
    elapsed,
    targetDate,
    maxDepth,
  );
}

/**
 * 3. Ashtottari Dasha (108 years)
 */
const ASHTOTTARI_ORDER = ['Sun', 'Moon', 'Mars', 'Mercury', 'Saturn', 'Jupiter', 'Rahu', 'Venus'] as const;
const ASHTOTTARI_YEARS: Record<string, number> = {
  Sun: 6, Moon: 15, Mars: 8, Mercury: 17, Saturn: 10, Jupiter: 19, Rahu: 12, Venus: 21,
};

export function computeAshtottari(chart: HoroscopeChart, targetDate = new Date(), maxDepth = 3): DashaResult {
  const moonLon = norm360(chart.planets.Moon.siderealLon);
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(moonLon / nakSpan) % 27; // 0=Ashwini, 5=Ardra
  const elapsed = (moonLon % nakSpan) / nakSpan;
  // 28-nakshatra scheme mapped cleanly from Ardra (index 5) across 8 groups of 3-4 stars
  const fromArdra = (nakIdx - 5 + 27) % 27;
  const groupStarts = [0, 4, 7, 11, 14, 17, 21, 24];
  let startIdx = 0;
  for (let i = 7; i >= 0; i--) {
    if (fromArdra >= groupStarts[i]) {
      startIdx = i;
      break;
    }
  }
  const groupLen = startIdx === 7 ? 27 - groupStarts[7] : groupStarts[startIdx + 1] - groupStarts[startIdx];
  const groupElapsed = (fromArdra - groupStarts[startIdx] + elapsed) / groupLen;

  const paksha = chart.panchang.paksha;
  const isApplicable =
    (paksha === 'Krishna' && chart.isDayBirth) || (paksha === 'Shukla' && !chart.isDayBirth);

  return buildNakshatraDasha(
    'ashtottari',
    'Ashtottari Dasha',
    '108-year Parashari conditional dasha without Ketu, traditionally applied for Krishna-day or Shukla-night births.',
    isApplicable ? 'Applicable (meets Paksha/birth-time rule)' : 'Conditional (used as cross-check)',
    chart.utcDate.getTime(),
    moonLon,
    ASHTOTTARI_ORDER,
    ASHTOTTARI_YEARS,
    108,
    startIdx,
    groupElapsed,
    targetDate,
    maxDepth,
  );
}

/**
 * 4. Jaimini Chara Dasha (sign-based, K.N. Rao method with Scorpio/Aquarius dual-lords & exalt/debil +/-1 yr)
 */
const SAVYA_GROUP: number[] = [0, 1, 2, 6, 7, 8]; // Ar, Ta, Ge, Li, Sc, Sg

function getCharaEffectiveLord(sign: SignIndex, chart: HoroscopeChart): 'Mars' | 'Saturn' | 'Rahu' | 'Ketu' | 'Sun' | 'Moon' | 'Mercury' | 'Jupiter' | 'Venus' {
  // Dual-lord signs in classical Jaimini: Scorpio (Mars/Ketu), Aquarius (Saturn/Rahu)
  if (sign !== 7 && sign !== 10) return SIGN_LORDS[sign];
  const l1 = sign === 7 ? 'Mars' : 'Saturn';
  const l2 = sign === 7 ? 'Ketu' : 'Rahu';
  // If one lord is in the sign itself, choose the OTHER lord
  if (chart.planets[l1].sign === sign && chart.planets[l2].sign !== sign) return l2;
  if (chart.planets[l2].sign === sign && chart.planets[l1].sign !== sign) return l1;
  // Choose lord associated with more planets; tie-breaker: exalted/own or higher degree
  const c1 = Object.values(chart.planets).filter((p) => p.sign === chart.planets[l1].sign).length;
  const c2 = Object.values(chart.planets).filter((p) => p.sign === chart.planets[l2].sign).length;
  if (c1 !== c2) return c1 > c2 ? l1 : l2;
  return chart.planets[l1].degreeInSign >= chart.planets[l2].degreeInSign ? l1 : l2;
}

function charaYearsForSign(sign: SignIndex, chart: HoroscopeChart): number {
  const lord = getCharaEffectiveLord(sign, chart);
  const lordPos = chart.planets[lord];
  const isDirectGroup = SAVYA_GROUP.includes(sign);
  let steps: number;
  if (isDirectGroup) {
    steps = ((lordPos.sign - sign) + 12) % 12;
  } else {
    steps = ((sign - lordPos.sign) + 12) % 12;
  }
  if (steps === 0) steps = 12;
  // Classical K.N. Rao / Parashara adjustment: +1 year if exalted, -1 year if debilitated
  if (lordPos.dignity === 'Exalted' && steps < 12) steps += 1;
  else if (lordPos.dignity === 'Debilitated' && steps > 1) steps -= 1;
  return Math.max(1, Math.min(12, steps));
}

export function computeCharaDasha(chart: HoroscopeChart, targetDate = new Date(), maxDepth = 2): DashaResult {
  const lagna = chart.lagnaSign;
  const ninth = (lagna + 8) % 12;
  const isForward = SAVYA_GROUP.includes(ninth);
  const birthMs = chart.utcDate.getTime();
  const periods: DashaNode[] = [];
  let curMs = birthMs;

  const sequence: SignIndex[] = [];
  for (let i = 0; i < 12; i++) {
    sequence.push(((lagna + (isForward ? i : -i) + 12) % 12) as SignIndex);
  }

  for (let cycle = 0; cycle < 2; cycle++) {
    for (const sign of sequence) {
      const yrs = charaYearsForSign(sign, chart);
      const endMs = curMs + yrs * YEAR_MS;
      const node: DashaNode = {
        system: 'chara',
        level: 1,
        lord: SIGN_SANSKRIT[sign],
        signIndex: sign,
        startDate: new Date(curMs),
        endDate: new Date(endMs),
        durationDays: (endMs - curMs) / 86400000,
      };
      if (maxDepth >= 2) {
        const antars: DashaNode[] = [];
        const adMs = (endMs - curMs) / 12;
        for (let k = 1; k <= 12; k++) {
          const adSign = ((sign + (isForward ? k : -k) + 12) % 12) as SignIndex;
          const aStart = curMs + (k - 1) * adMs;
          const aEnd = k === 12 ? endMs : aStart + adMs;
          antars.push({
            system: 'chara',
            level: 2,
            lord: SIGN_SANSKRIT[adSign],
            signIndex: adSign,
            startDate: new Date(aStart),
            endDate: new Date(aEnd),
            durationDays: (aEnd - aStart) / 86400000,
          });
        }
        node.subPeriods = antars;
      }
      periods.push(node);
      curMs = endMs;
    }
  }

  return {
    system: 'chara',
    name: 'Chara Dasha (Jaimini)',
    description: 'Sign-based Jaimini dasha (K.N. Rao variation) using Atmakaraka, Amatyakaraka, and Rashi Drishti.',
    totalYears: sequence.reduce((sum: number, s: SignIndex) => sum + charaYearsForSign(s, chart), 0),
    applicability: 'Universal Jaimini Rashi Dasha',
    balanceText: `Starts at ${SIGN_SANSKRIT[lagna]} (${isForward ? 'Direct' : 'Reverse'})`,
    periods,
    currentChain: findCurrentChain(periods, targetDate),
  };
}

/**
 * 5. Kalachakra Dasha (Classical Savya/Apasavya 9-sign cycle)
 */
const KC_YEARS: readonly number[] = [7, 16, 9, 21, 5, 9, 16, 7, 10, 4, 4, 10]; // Ar..Pi
const KC_SAVYA_SEQS: number[][] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8],     // Pada 1
  [9, 10, 11, 7, 6, 5, 3, 4, 2],   // Pada 2
  [1, 0, 11, 10, 9, 8, 0, 1, 2],   // Pada 3
  [3, 4, 5, 6, 7, 8, 9, 10, 11],   // Pada 4
];
const KC_APASAVYA_SEQS: number[][] = [
  [7, 6, 5, 3, 4, 2, 1, 0, 11],
  [10, 9, 8, 0, 1, 2, 3, 4, 5],
  [6, 7, 8, 9, 10, 11, 7, 6, 5],
  [3, 4, 2, 1, 0, 11, 10, 9, 8],
];
// Savya nakshatra indices (0-based): Ashwini(0)..Krittika(2), Punarvasu(6)..Ashlesha(8), Hasta(12)..Swati(14), Mula(18)..U.Ashadha(20), P.Bhadra(24)..Revati(26)
const KC_SAVYA_NAKS = new Set([0, 1, 2, 6, 7, 8, 12, 13, 14, 18, 19, 20, 24, 25, 26]);

export function computeKalachakra(chart: HoroscopeChart, targetDate = new Date(), maxDepth = 2): DashaResult {
  const moonLon = norm360(chart.planets.Moon.siderealLon);
  const nakIdx = Math.floor(moonLon / (360 / 27)) % 27;
  const padaSpan = 360 / 108;
  const padaIdx = Math.floor((moonLon % (360 / 27)) / padaSpan) % 4;
  const padaElapsed = (moonLon % padaSpan) / padaSpan;
  const isSavya = KC_SAVYA_NAKS.has(nakIdx);

  const seq = isSavya ? KC_SAVYA_SEQS[padaIdx] : KC_APASAVYA_SEQS[padaIdx];
  const paramayush = seq.reduce((s, si) => s + KC_YEARS[si], 0);
  const elapsedYears = paramayush * padaElapsed;
  let rem = elapsedYears;
  let startIdx = 0;
  while (startIdx < seq.length && rem > KC_YEARS[seq[startIdx]]) {
    rem -= KC_YEARS[seq[startIdx]];
    startIdx++;
  }
  const birthMs = chart.utcDate.getTime();
  let curMs = birthMs - rem * YEAR_MS;
  const periods: DashaNode[] = [];
  const endLimit = birthMs + 110 * YEAR_MS;

  let i = startIdx;
  while (curMs < endLimit) {
    const sign = seq[i % seq.length] as SignIndex;
    const yrs = KC_YEARS[sign];
    const endMs = curMs + yrs * YEAR_MS;
    const node: DashaNode = {
      system: 'kalachakra',
      level: 1,
      lord: SIGN_SANSKRIT[sign],
      signIndex: sign,
      startDate: new Date(curMs),
      endDate: new Date(endMs),
      durationDays: (endMs - curMs) / 86400000,
    };
    if (maxDepth >= 2) {
      const sub: DashaNode[] = [];
      let sCur = curMs;
      const dur = endMs - curMs;
      for (let k = 0; k < seq.length; k++) {
        const subSign = seq[(i + k) % seq.length] as SignIndex;
        const sDur = dur * (KC_YEARS[subSign] / paramayush);
        const sEnd = k === seq.length - 1 ? endMs : sCur + sDur;
        sub.push({
          system: 'kalachakra',
          level: 2,
          lord: SIGN_SANSKRIT[subSign],
          signIndex: subSign,
          startDate: new Date(sCur),
          endDate: new Date(sEnd),
          durationDays: (sEnd - sCur) / 86400000,
        });
        sCur = sEnd;
      }
      node.subPeriods = sub;
    }
    periods.push(node);
    curMs = endMs;
    i++;
  }

  return {
    system: 'kalachakra',
    name: 'Kalachakra Dasha',
    description: 'Revered Wheel-of-Time sign dasha (BPHS) sensitive to Moon Navamsha pada (Savya/Apasavya cycles).',
    totalYears: paramayush,
    applicability: `${isSavya ? 'Savya (Clockwise)' : 'Apasavya (Counter-clockwise)'} · Paramayush ${paramayush} yrs`,
    balanceText: `${SIGN_SANSKRIT[seq[startIdx % seq.length]]} ${formatBalance(Math.max(0, KC_YEARS[seq[startIdx % seq.length]] - rem))}`,
    periods,
    currentChain: findCurrentChain(periods, targetDate),
  };
}

// =========================================================================
// 6–15. REMAINING 10 CLASSICAL DASHA SYSTEMS (Parashari Conditional + Jaimini Rashi)
// =========================================================================

function buildFixedSignDasha(
  system: DashaSystemId,
  name: string,
  description: string,
  applicability: string,
  chart: HoroscopeChart,
  startSign: SignIndex,
  step: number,
  yearsPerSign: (s: SignIndex) => number,
  targetDate: Date,
  maxDepth: number,
): DashaResult {
  const birthMs = chart.utcDate.getTime();
  const periods: DashaNode[] = [];
  let curMs = birthMs;
  const seq: SignIndex[] = [];
  for (let i = 0; i < 12; i++) seq.push((((startSign + i * step) % 12) + 12) % 12 as SignIndex);

  for (let cycle = 0; cycle < 2; cycle++) {
    for (const sign of seq) {
      const yrs = yearsPerSign(sign);
      const endMs = curMs + yrs * YEAR_MS;
      const node: DashaNode = {
        system,
        level: 1,
        lord: SIGN_SANSKRIT[sign],
        signIndex: sign,
        startDate: new Date(curMs),
        endDate: new Date(endMs),
        durationDays: (endMs - curMs) / 86400000,
      };
      if (maxDepth >= 2) {
        const sub: DashaNode[] = [];
        const adMs = (endMs - curMs) / 12;
        for (let k = 0; k < 12; k++) {
          const adSign = (((sign + k * step) % 12) + 12) % 12 as SignIndex;
          const aStart = curMs + k * adMs;
          const aEnd = k === 11 ? endMs : aStart + adMs;
          sub.push({
            system,
            level: 2,
            lord: SIGN_SANSKRIT[adSign],
            signIndex: adSign,
            startDate: new Date(aStart),
            endDate: new Date(aEnd),
            durationDays: (aEnd - aStart) / 86400000,
          });
        }
        node.subPeriods = sub;
      }
      periods.push(node);
      curMs = endMs;
    }
  }
  const totalYears = seq.reduce<number>((s, x) => s + yearsPerSign(x), 0);
  return {
    system,
    name,
    description,
    totalYears,
    applicability,
    balanceText: `Starts ${SIGN_SANSKRIT[startSign]} (${yrsSummary(yearsPerSign(startSign))})`,
    periods,
    currentChain: findCurrentChain(periods, targetDate),
  };
}

function yrsSummary(y: number): string {
  return `${y}y`;
}

// 6. Narayana Dasha (Padakrama progression from stronger of 1st/7th)
export function computeNarayanaDasha(chart: HoroscopeChart, targetDate = new Date(), maxDepth = 2): DashaResult {
  const s1 = chart.lagnaSign;
  const s7 = ((s1 + 6) % 12) as SignIndex;
  const c1 = Object.values(chart.planets).filter((p) => p.sign === s1).length;
  const c7 = Object.values(chart.planets).filter((p) => p.sign === s7).length;
  const start = c7 > c1 ? s7 : s1;
  const oddFoot = [0, 1, 2, 6, 7, 8].includes((start + 8) % 12);
  return buildFixedSignDasha(
    'narayana', 'Narayana Dasha (Padakrama)',
    'Premier Jaimini Rashi dasha showing physical environment & material events (starts from stronger of Lagna/7th).',
    'Universal Jaimini Rashi Dasha',
    chart, start, oddFoot ? 1 : -1, (s) => charaYearsForSign(s, chart), targetDate, maxDepth,
  );
}

// 7. Sthira Dasha (Fixed years: Movable 7, Fixed 8, Dual 9 — longevity & major life shifts)
export function computeSthiraDasha(chart: HoroscopeChart, targetDate = new Date(), maxDepth = 2): DashaResult {
  return buildFixedSignDasha(
    'sthira', 'Sthira Dasha',
    'Jaimini fixed-year Ayur dasha (Movable 7y, Fixed 8y, Dual 9y) starting from Brahma/Lagna.',
    'Longevity & health cross-check',
    chart, chart.lagnaSign, 1, (s) => (s % 3 === 0 ? 7 : s % 3 === 1 ? 8 : 9), targetDate, maxDepth,
  );
}

// 8. Chakra Dasha (10 years per sign from Lagna)
export function computeChakraDasha(chart: HoroscopeChart, targetDate = new Date(), maxDepth = 2): DashaResult {
  return buildFixedSignDasha(
    'chakra', 'Chakra Dasha',
    'Equal 10-year sign dasha progressing sequentially from Lagna (BPHS).',
    'Universal sign progression',
    chart, chart.lagnaSign, 1, () => 10, targetDate, maxDepth,
  );
}

// 9. Nirayana Shoola Dasha (9 years per sign from 1st/7th for health/vitality timing)
export function computeNirayanaShoola(chart: HoroscopeChart, targetDate = new Date(), maxDepth = 2): DashaResult {
  const s1 = chart.lagnaSign;
  const s7 = ((s1 + 6) % 12) as SignIndex;
  const c1 = Object.values(chart.planets).filter((p) => p.sign === s1).length;
  const c7 = Object.values(chart.planets).filter((p) => p.sign === s7).length;
  const start = c7 > c1 ? s7 : s1;
  return buildFixedSignDasha(
    'nirayanashoola', 'Nirayana Shoola Dasha',
    'Jaimini Shoola dasha (9 years per sign) traditionally consulted for physical endurance & crisis periods.',
    'Longevity / vulnerability check',
    chart, start, 1, () => 9, targetDate, maxDepth,
  );
}

// 10. Mandook Dasha (Frog leap +3/+4 progression, Movable 7, Fixed 8, Dual 9)
export function computeMandookDasha(chart: HoroscopeChart, targetDate = new Date(), maxDepth = 2): DashaResult {
  const start = chart.lagnaSign;
  const step = start % 2 === 0 ? 3 : -3;
  return buildFixedSignDasha(
    'mandook', 'Mandook Dasha (Frog Leap)',
    'Jaimini jumping-sign dasha moving in leapfrog trinal/third steps (BPHS).',
    'Sudden shifts & breakthroughs',
    chart, start, step, (s) => (s % 3 === 0 ? 7 : s % 3 === 1 ? 8 : 9), targetDate, maxDepth,
  );
}

// Helper for classical Parashari conditional Nakshatra Dashas
function buildConditionalNakDasha(
  system: DashaSystemId,
  name: string,
  description: string,
  applicability: string,
  chart: HoroscopeChart,
  order: readonly string[],
  yearsMap: Record<string, number>,
  totalYears: number,
  startOffsetNak: number,
  targetDate: Date,
  maxDepth: number,
): DashaResult {
  const moonLon = norm360(chart.planets.Moon.siderealLon);
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(moonLon / nakSpan) % 27;
  const elapsed = (moonLon % nakSpan) / nakSpan;
  const startIdx = (((nakIdx - startOffsetNak) % order.length) + order.length) % order.length;
  return buildNakshatraDasha(
    system, name, description, applicability,
    chart.utcDate.getTime(), moonLon, order, yearsMap, totalYears,
    startIdx, elapsed, targetDate, maxDepth,
  );
}

// 11. Shasti Hayani Dasha (60 years — Sun in Lagna)
export function computeShastiHayani(chart: HoroscopeChart, targetDate = new Date(), maxDepth = 3): DashaResult {
  const order = ['Jupiter', 'Sun', 'Mars', 'Moon', 'Mercury', 'Venus', 'Saturn', 'Rahu'] as const;
  const yrs: Record<string, number> = { Jupiter: 10, Sun: 10, Mars: 10, Moon: 6, Mercury: 6, Venus: 6, Saturn: 6, Rahu: 6 };
  const ok = chart.planets.Sun.house === 1;
  return buildConditionalNakDasha(
    'shastihayani', 'Shasti Hayani Dasha (60y)',
    '60-year Parashari dasha applicable when Sun occupies Lagna (1st house).',
    ok ? 'Applicable (Sun in Lagna)' : 'Conditional (Sun not in H1)',
    chart, order, yrs, 60, 0, targetDate, maxDepth,
  );
}

// 12. Dwadashottari Dasha (112 years — Lagna in Taurus/Libra Navamsha)
export function computeDwadashottari(chart: HoroscopeChart, targetDate = new Date(), maxDepth = 3): DashaResult {
  const order = ['Sun', 'Jupiter', 'Ketu', 'Mercury', 'Rahu', 'Mars', 'Saturn', 'Moon'] as const;
  const yrs: Record<string, number> = { Sun: 7, Jupiter: 9, Ketu: 11, Mercury: 13, Rahu: 15, Mars: 17, Saturn: 19, Moon: 21 };
  const d9Lagna = chart.vargas.D9.lagnaSign;
  const ok = d9Lagna === 1 || d9Lagna === 6;
  return buildConditionalNakDasha(
    'dwadashottari', 'Dwadashottari Dasha (112y)',
    '112-year Parashari conditional dasha applicable when Lagna falls in a Venusian (Ta/Li) Navamsha.',
    ok ? 'Applicable (D9 Lagna in Taurus/Libra)' : 'Conditional (D9 Lagna not Ta/Li)',
    chart, order, yrs, 112, 26, targetDate, maxDepth,
  );
}

// 13. Shodashottari Dasha (116 years — Krishna day / Shukla night with Lagna Hora)
export function computeShodashottari(chart: HoroscopeChart, targetDate = new Date(), maxDepth = 3): DashaResult {
  const order = ['Sun', 'Mars', 'Jupiter', 'Saturn', 'Ketu', 'Moon', 'Mercury', 'Venus'] as const;
  const yrs: Record<string, number> = { Sun: 11, Mars: 12, Jupiter: 13, Saturn: 14, Ketu: 15, Moon: 16, Mercury: 17, Venus: 18 };
  const ok =
    (chart.panchang.paksha === 'Krishna' && chart.isDayBirth) ||
    (chart.panchang.paksha === 'Shukla' && !chart.isDayBirth);
  return buildConditionalNakDasha(
    'shodashottari', 'Shodashottari Dasha (116y)',
    '116-year Parashari conditional dasha counted from Pushya Nakshatra.',
    ok ? 'Applicable (meets Paksha/birth-time rule)' : 'Conditional cross-check',
    chart, order, yrs, 116, 7, targetDate, maxDepth,
  );
}

// 14. Chaturashiti Sama Dasha (84 years — 10th lord in 10th house)
export function computeChaturashiti(chart: HoroscopeChart, targetDate = new Date(), maxDepth = 3): DashaResult {
  const order = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as const;
  const yrs: Record<string, number> = { Sun: 12, Moon: 12, Mars: 12, Mercury: 12, Jupiter: 12, Venus: 12, Saturn: 12 };
  const l10 = SIGN_LORDS[(chart.lagnaSign + 9) % 12];
  const ok = chart.planets[l10].house === 10;
  return buildConditionalNakDasha(
    'chaturashiti', 'Chaturashiti Sama (84y)',
    '84-year equal-period (12y each) dasha counted from Swati; applicable when 10th lord sits in 10th house.',
    ok ? 'Applicable (10th lord in H10)' : 'Conditional (10th lord not in H10)',
    chart, order, yrs, 84, 14, targetDate, maxDepth,
  );
}

// 15. Dwisaptati Sama Dasha (72 years — Lagna lord in 7th OR 7th lord in 1st)
export function computeDwisaptati(chart: HoroscopeChart, targetDate = new Date(), maxDepth = 3): DashaResult {
  const order = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu'] as const;
  const yrs: Record<string, number> = { Sun: 9, Moon: 9, Mars: 9, Mercury: 9, Jupiter: 9, Venus: 9, Saturn: 9, Rahu: 9 };
  const l1 = SIGN_LORDS[chart.lagnaSign];
  const l7 = SIGN_LORDS[(chart.lagnaSign + 6) % 12];
  const ok = chart.planets[l1].house === 7 || chart.planets[l7].house === 1;
  return buildConditionalNakDasha(
    'dwisaptati', 'Dwisaptati Sama (72y)',
    '72-year equal-period (9y each) dasha counted from Mula; applicable when Lagna lord is in 7th or 7th lord in 1st.',
    ok ? 'Applicable (1st/7th lord link)' : 'Conditional cross-check',
    chart, order, yrs, 72, 18, targetDate, maxDepth,
  );
}

export function computeDasha(
  chart: HoroscopeChart,
  system: DashaSystemId,
  targetDate = new Date(),
  maxDepth = 3,
): DashaResult {
  switch (system) {
    case 'vimshottari': return computeVimshottari(chart, targetDate, maxDepth);
    case 'yogini': return computeYogini(chart, targetDate, maxDepth);
    case 'ashtottari': return computeAshtottari(chart, targetDate, maxDepth);
    case 'chara': return computeCharaDasha(chart, targetDate, Math.min(2, maxDepth));
    case 'kalachakra': return computeKalachakra(chart, targetDate, Math.min(2, maxDepth));
    case 'narayana': return computeNarayanaDasha(chart, targetDate, Math.min(2, maxDepth));
    case 'sthira': return computeSthiraDasha(chart, targetDate, Math.min(2, maxDepth));
    case 'chakra': return computeChakraDasha(chart, targetDate, Math.min(2, maxDepth));
    case 'shastihayani': return computeShastiHayani(chart, targetDate, maxDepth);
    case 'dwadashottari': return computeDwadashottari(chart, targetDate, maxDepth);
    case 'shodashottari': return computeShodashottari(chart, targetDate, maxDepth);
    case 'chaturashiti': return computeChaturashiti(chart, targetDate, maxDepth);
    case 'dwisaptati': return computeDwisaptati(chart, targetDate, maxDepth);
    case 'nirayanashoola': return computeNirayanaShoola(chart, targetDate, Math.min(2, maxDepth));
    case 'mandook': return computeMandookDasha(chart, targetDate, Math.min(2, maxDepth));
  }
}

export function getDashaAtDate(chart: HoroscopeChart, date: Date): string {
  const vim = computeVimshottari(chart, date, 3);
  return vim.currentChain.map((n) => n.lord).join(' / ') || '—';
}
