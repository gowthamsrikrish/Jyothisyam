import { CompatibilityResult, HoroscopeChart, SevenPlanetId, SignIndex } from './types';
import { EXALTATION_SIGN, SIGN_LORDS, getNaturalRelation, houseFrom } from './constants';
import { NAKSHATRA_NAMES, SIGN_SANSKRIT } from '../i18n/labels';

// =========================================================================
// 1. YONI (14 animal symbols + classical 14x14 Maitri matrix: 4,3,2,1,0)
// =========================================================================
const YONI_INDEX = [
  0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1,
];
const YONI_NAMES = [
  'Horse', 'Elephant', 'Sheep', 'Serpent', 'Dog', 'Cat', 'Rat',
  'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion',
];

// Classical 14x14 Yoni compatibility matrix (Muhurta Chintamani / BPHS tradition)
// Order: Horse(0), Elephant(1), Sheep(2), Serpent(3), Dog(4), Cat(5), Rat(6),
//        Cow(7), Buffalo(8), Tiger(9), Deer(10), Monkey(11), Mongoose(12), Lion(13)
const YONI_MATRIX: readonly (readonly number[])[] = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1], // 0 Horse
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0], // 1 Elephant
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1], // 2 Sheep
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2], // 3 Serpent
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1], // 4 Dog
  [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1], // 5 Cat
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2], // 6 Rat
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1], // 7 Cow
  [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1], // 8 Buffalo
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1], // 9 Tiger
  [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1], // 10 Deer
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2], // 11 Monkey
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2], // 12 Mongoose
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4], // 13 Lion
];

// =========================================================================
// 2. GANA, NADI, VARNA, VASHYA
// =========================================================================
const GANA_BY_NAK = [
  0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0,
];
const GANA_NAMES = ['Deva', 'Manushya', 'Rakshasa'];

const NADI_BY_NAK = [
  0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2,
];
const NADI_NAMES = ['Adi (Vata)', 'Madhya (Pitta)', 'Antya (Kapha)'];

const VARNA_BY_SIGN = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3];
const VARNA_NAMES = ['Shudra', 'Vaishya', 'Kshatriya', 'Brahmin'];

const VASHYA_BY_SIGN = [0, 0, 1, 2, 3, 1, 1, 4, 1, 2, 1, 2];
const VASHYA_NAMES = ['Chatushpada', 'Manava', 'Jalachara', 'Vanachara', 'Keeta'];

// =========================================================================
// 3. CLASSICAL SERPENTINE 5-LIMB RAJJU (South Indian / Telugu standard)
// Sequence per 9 stars (Arohana / Avarohana):
// 0=Pada (Feet), 1=Kati (Waist), 2=Nabhi (Navel), 3=Kanta (Neck), 4=Shiro (Head)
// =========================================================================
export const RAJJU_NAMES = ['Pada (Feet)', 'Kati (Waist)', 'Nabhi (Navel)', 'Kanta (Neck)', 'Shiro (Head)'] as const;
const RAJJU_CYCLE_9 = [0, 1, 2, 3, 4, 3, 2, 1, 0] as const;

export function getRajjuIndex(nakIdx: number): number {
  const n = ((nakIdx % 27) + 27) % 27;
  // Middle group (Magha 9..Jyeshtha 17) runs in reverse visually but shares exact symmetric limb mapping
  return RAJJU_CYCLE_9[n % 9];
}

// =========================================================================
// 4. COMPLETE CLASSICAL 12-PAIR VEDHA MATRIX + MRIGASHIRA/CHITRA/DHANISHTA TRIAD
// =========================================================================
const VEDHA_PAIRS: readonly (readonly [number, number])[] = [
  [0, 17],  // Ashwini - Jyeshtha
  [1, 16],  // Bharani - Anuradha
  [2, 15],  // Krittika - Vishakha
  [3, 14],  // Rohini - Swati
  [5, 21],  // Ardra - Shravana
  [6, 20],  // Punarvasu - Uttara Ashadha
  [7, 19],  // Pushya - Purva Ashadha
  [8, 18],  // Ashlesha - Mula
  [9, 26],  // Magha - Revati
  [10, 25], // Purva Phalguni - Uttara Bhadrapada
  [11, 24], // Uttara Phalguni - Purva Bhadrapada
  [12, 23], // Hasta - Shatabhisha
];
const VEDHA_TRIAD = new Set([4, 13, 22]); // Mrigashira, Chitra, Dhanishta

export function hasVedhaDosha(nak1: number, nak2: number): boolean {
  const a = ((nak1 % 27) + 27) % 27;
  const b = ((nak2 % 27) + 27) % 27;
  if (a === b) return false;
  if (VEDHA_TRIAD.has(a) && VEDHA_TRIAD.has(b)) return true;
  return VEDHA_PAIRS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

// =========================================================================
// 5. MANGAL (KUJA) DOSHA WITH CLASSICAL CANCELLATIONS (PARIHARAS)
// =========================================================================
function isManglikHouse(mh: number): boolean {
  return [1, 2, 4, 7, 8, 12].includes(mh);
}

function getMangalCancellationReasons(chart: HoroscopeChart): string[] {
  const reasons: string[] = [];
  const mars = chart.planets.Mars;
  const jup = chart.planets.Jupiter;
  const sign = mars.sign;
  const hLagna = mars.house;

  if (sign === EXALTATION_SIGN.Mars) reasons.push('Mars is exalted (Capricorn)');
  if (sign === 0 || sign === 7) reasons.push('Mars is in own sign (Aries/Scorpio)');
  if (sign === 4 || sign === 10) reasons.push('Mars in Leo or Aquarius');
  if (mars.sign === jup.sign) reasons.push('Mars conjunct Jupiter (Guru-Mangala)');
  else {
    const jToM = houseFrom(mars.sign, jup.sign);
    if ([5, 7, 9].includes(jToM)) reasons.push(`Mars aspected by Jupiter (H${jToM} aspect)`);
  }
  // Sign-specific house exceptions (classical North/South tradition)
  if (hLagna === 2 && (sign === 2 || sign === 5)) reasons.push('Mars in 2nd in Gemini/Virgo');
  if (hLagna === 4 && (sign === 0 || sign === 7)) reasons.push('Mars in 4th in Aries/Scorpio');
  if (hLagna === 7 && (sign === 9 || sign === 3)) reasons.push('Mars in 7th in Capricorn/Cancer');
  if (hLagna === 8 && (sign === 8 || sign === 11)) reasons.push('Mars in 8th in Sagittarius/Pisces');
  if (hLagna === 12 && (sign === 1 || sign === 6)) reasons.push('Mars in 12th in Taurus/Libra');

  return reasons;
}

function checkMangalForChart(chart: HoroscopeChart): {
  fromLagna: boolean;
  fromMoon: boolean;
  fromVenus: boolean;
  rawActive: boolean;
  selfCancelled: boolean;
  reasons: string[];
} {
  const fromLagna = isManglikHouse(houseFrom(chart.planets.Mars.sign, chart.lagnaSign));
  const fromMoon = isManglikHouse(houseFrom(chart.planets.Mars.sign, chart.moonSign));
  const fromVenus = isManglikHouse(houseFrom(chart.planets.Mars.sign, chart.planets.Venus.sign));
  const rawActive = fromLagna || fromMoon;
  const reasons = rawActive ? getMangalCancellationReasons(chart) : [];
  return { fromLagna, fromMoon, fromVenus, rawActive, selfCancelled: reasons.length > 0, reasons };
}

/**
 * Computes Ashtakoota (36-point Guna Milan), Dashakoota (10 Poruthams with true Rajju & Vedha),
 * and Mangal Dosha with classical Parihara cancellations.
 */
export function computeCompatibility(groom: HoroscopeChart, bride: HoroscopeChart): CompatibilityResult {
  const gMoonSign = groom.moonSign;
  const bMoonSign = bride.moonSign;
  const gNak = groom.planets.Moon.nakshatraIndex;
  const bNak = bride.planets.Moon.nakshatraIndex;
  const gPada = groom.planets.Moon.nakshatraPada;
  const bPada = bride.planets.Moon.nakshatraPada;

  const gLord: SevenPlanetId = SIGN_LORDS[gMoonSign];
  const bLord: SevenPlanetId = SIGN_LORDS[bMoonSign];

  // 1. Varna (1)
  const gVarna = VARNA_BY_SIGN[gMoonSign];
  const bVarna = VARNA_BY_SIGN[bMoonSign];
  const varnaPts = gVarna >= bVarna ? 1 : 0;

  // 2. Vashya (2)
  const gVash = VASHYA_BY_SIGN[gMoonSign];
  const bVash = VASHYA_BY_SIGN[bMoonSign];
  let vashyaPts = 1;
  if (gVash === bVash) vashyaPts = 2;
  else if ((gVash === 0 && bVash === 3) || (gVash === 3 && bVash === 0)) vashyaPts = 0;
  else if ((gVash === 1 && bVash === 4) || (gVash === 4 && bVash === 1)) vashyaPts = 0.5;
  else if ((gVash === 2 && bVash === 1) || (gVash === 1 && bVash === 2)) vashyaPts = 0.5;

  // 3. Tara (3)
  const gToB = ((bNak - gNak + 27) % 27) % 9;
  const bToG = ((gNak - bNak + 27) % 27) % 9;
  const badTara = (t: number) => t === 2 || t === 4 || t === 6; // 3rd(Vipat), 5th(Pratyak), 7th(Naidhana)
  const taraPts = (!badTara(gToB) ? 1.5 : 0) + (!badTara(bToG) ? 1.5 : 0);

  // 4. Yoni (4) — EXACT classical 14x14 matrix!
  const gY = YONI_INDEX[gNak];
  const bY = YONI_INDEX[bNak];
  const yoniPts = YONI_MATRIX[gY][bY];

  // 5. Graha Maitri (5)
  const r1 = getNaturalRelation(gLord, bLord);
  const r2 = getNaturalRelation(bLord, gLord);
  let maitriPts = 0;
  if (gLord === bLord || (r1 === 1 && r2 === 1)) maitriPts = 5;
  else if ((r1 === 1 && r2 === 0) || (r1 === 0 && r2 === 1)) maitriPts = 4;
  else if (r1 === 0 && r2 === 0) maitriPts = 3;
  else if ((r1 === 1 && r2 === -1) || (r1 === -1 && r2 === 1)) maitriPts = 1;
  else if ((r1 === 0 && r2 === -1) || (r1 === -1 && r2 === 0)) maitriPts = 0.5;
  else maitriPts = 0;

  // 6. Gana (6)
  const gGana = GANA_BY_NAK[gNak];
  const bGana = GANA_BY_NAK[bNak];
  let ganaPts = 0;
  if (gGana === bGana) ganaPts = 6;
  else if ((gGana === 0 && bGana === 1) || (gGana === 1 && bGana === 0)) ganaPts = 5;
  else if (gGana === 2 && bGana === 1) ganaPts = 0;
  else if (gGana === 1 && bGana === 2) ganaPts = 0;
  else ganaPts = 1; // Deva + Rakshasa
  const ganaDosha = ganaPts === 0;

  // 7. Bhakoot (7)
  const hDiff = houseFrom(bMoonSign, gMoonSign);
  const badBhakoot = [2, 12, 5, 9, 6, 8].includes(hDiff);
  let bhakootPts = badBhakoot ? 0 : 7;
  const bhakootCancelled = badBhakoot && (gLord === bLord || (r1 === 1 && r2 === 1));
  if (bhakootCancelled) bhakootPts = 7;

  // 8. Nadi (8)
  const gNadi = NADI_BY_NAK[gNak];
  const bNadi = NADI_BY_NAK[bNak];
  const sameNadi = gNadi === bNadi;
  const nadiCancelled =
    sameNadi &&
    ((gMoonSign === bMoonSign && gNak !== bNak) ||
      (gNak === bNak && gPada !== bPada) ||
      (gMoonSign !== bMoonSign && gNak === bNak));
  const nadiPts = !sameNadi || nadiCancelled ? 8 : 0;

  const ashtakoota = [
    { name: 'Varna', maxPoints: 1, points: varnaPts, groomValue: VARNA_NAMES[gVarna], brideValue: VARNA_NAMES[bVarna], note: 'Spiritual & ego temperament' },
    { name: 'Vashya', maxPoints: 2, points: vashyaPts, groomValue: VASHYA_NAMES[gVash], brideValue: VASHYA_NAMES[bVash], note: 'Mutual attraction & adaptability' },
    { name: 'Tara', maxPoints: 3, points: taraPts, groomValue: NAKSHATRA_NAMES.en[gNak], brideValue: NAKSHATRA_NAMES.en[bNak], note: 'Health, luck & longevity harmony' },
    { name: 'Yoni', maxPoints: 4, points: yoniPts, groomValue: YONI_NAMES[gY], brideValue: YONI_NAMES[bY], note: 'Physical & emotional compatibility (14×14 classical matrix)' },
    { name: 'Graha Maitri', maxPoints: 5, points: maitriPts, groomValue: `${SIGN_SANSKRIT[gMoonSign]} (${gLord})`, brideValue: `${SIGN_SANSKRIT[bMoonSign]} (${bLord})`, note: 'Mental affinity & friendship' },
    { name: 'Gana', maxPoints: 6, points: ganaPts, groomValue: GANA_NAMES[gGana], brideValue: GANA_NAMES[bGana], note: 'Core nature & values alignment' },
    { name: 'Bhakoot', maxPoints: 7, points: bhakootPts, groomValue: SIGN_SANSKRIT[gMoonSign], brideValue: SIGN_SANSKRIT[bMoonSign], note: badBhakoot ? (bhakootCancelled ? 'Cancelled via Moon lord friendship' : `${hDiff}/${((14 - hDiff) % 12) || 12} axis caution`) : 'Prosperity & family harmony' },
    { name: 'Nadi', maxPoints: 8, points: nadiPts, groomValue: NADI_NAMES[gNadi], brideValue: NADI_NAMES[bNadi], note: sameNadi ? (nadiCancelled ? 'Nadi Dosha cancelled by Rashi/Pada rule' : 'Same Nadi — classical Parihara advised') : 'Genetic & health vitality' },
  ];

  const totalPoints = ashtakoota.reduce((s, r) => s + r.points, 0);
  const verdict: CompatibilityResult['verdict'] =
    totalPoints >= 28 ? 'Excellent' : totalPoints >= 21 ? 'Good' : totalPoints >= 18 ? 'Average' : 'Challenging';

  // Mangal Dosha check WITH classical cancellations
  const gM = checkMangalForChart(groom);
  const bM = checkMangalForChart(bride);
  const gEff = gM.rawActive && !gM.selfCancelled;
  const bEff = bM.rawActive && !bM.selfCancelled;
  const mutualCancelled = gM.rawActive && bM.rawActive;
  const cancelled = (!gEff && !bEff) || mutualCancelled;

  let mangalSummary: string;
  if (!gM.rawActive && !bM.rawActive) {
    mangalSummary = 'Neither chart carries active Mangal (Kuja) Dosha.';
  } else if (mutualCancelled) {
    mangalSummary = 'Both charts carry Mars in dosha houses — mutually cancelled.';
  } else if (!gEff && !bEff) {
    const allReasons = [...gM.reasons, ...bM.reasons].join('; ');
    mangalSummary = `Mangal Dosha cancelled by classical rule(s): ${allReasons}.`;
  } else if (gEff) {
    mangalSummary = 'Partner A has active Mangal Dosha. Review 7th house strength, Jupiter aspect, and consult a learned astrologer.';
  } else {
    mangalSummary = 'Partner B has active Mangal Dosha. Review 7th house strength, Jupiter aspect, and consult a learned astrologer.';
  }

  // Dashakoota (South Indian 10 Poruthams with TRUE Rajju & COMPLETE Vedha)
  const nakDist = ((gNak - bNak + 27) % 27) + 1;
  const gRajju = getRajjuIndex(gNak);
  const bRajju = getRajjuIndex(bNak);
  const rajjuMatch = gRajju !== bRajju;
  const vedhaBad = hasVedhaDosha(gNak, bNak);

  const dashakoota: CompatibilityResult['dashakoota'] = [
    { name: 'Dina (Tara)', status: taraPts >= 1.5 ? 'Match' : 'Mismatch', note: 'Daily well-being & longevity' },
    { name: 'Gana', status: ganaPts >= 5 ? 'Match' : ganaPts >= 1 ? 'Neutral' : 'Mismatch', note: 'Temperament & disposition' },
    { name: 'Mahendra', status: [4, 7, 10, 13, 16, 19, 22, 25].includes(nakDist) ? 'Match' : 'Neutral', note: 'Progeny & wealth blessing' },
    { name: 'Stree Deergha', status: nakDist >= 13 ? 'Match' : 'Mismatch', note: 'Sustained prosperity' },
    { name: 'Yoni', status: yoniPts >= 3 ? 'Match' : yoniPts === 2 ? 'Neutral' : 'Mismatch', note: `${YONI_NAMES[gY]} / ${YONI_NAMES[bY]} (${yoniPts}/4)` },
    { name: 'Rashi', status: !badBhakoot || bhakootCancelled ? 'Match' : 'Mismatch', note: 'Lineage & family fortune' },
    { name: 'Rashi Adhipati', status: maitriPts >= 3 ? 'Match' : 'Mismatch', note: 'Planetary lord harmony' },
    { name: 'Vashya', status: vashyaPts >= 1 ? 'Match' : 'Mismatch', note: 'Mutual magnetism' },
    {
      name: 'Rajju',
      status: rajjuMatch ? 'Match' : 'Mismatch',
      note: rajjuMatch
        ? `${RAJJU_NAMES[gRajju]} vs ${RAJJU_NAMES[bRajju]} (Good)`
        : `Same ${RAJJU_NAMES[gRajju]}${gRajju === 4 ? ' — critical Shiro Rajju' : ' — traditional Parihara advised'}`,
    },
    {
      name: 'Vedha',
      status: vedhaBad ? 'Mismatch' : 'Match',
      note: vedhaBad ? 'Afflicting Vedha star pair detected' : 'No classical star Vedha',
    },
  ];

  return {
    groom,
    bride,
    ashtakoota,
    totalPoints,
    maxPoints: 36,
    verdict,
    doshas: {
      nadiDosha: sameNadi,
      nadiCancelled,
      bhakootDosha: badBhakoot,
      bhakootCancelled,
      ganaDosha,
    },
    mangalDosha: {
      groomFromLagna: gM.fromLagna,
      groomFromMoon: gM.fromMoon,
      groomFromVenus: gM.fromVenus,
      groomActive: gEff,
      brideFromLagna: bM.fromLagna,
      brideFromMoon: bM.fromMoon,
      brideFromVenus: bM.fromVenus,
      brideActive: bEff,
      cancelled,
      summary: mangalSummary,
    },
    dashakoota,
  };
}
