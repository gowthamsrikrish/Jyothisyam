import { CompatibilityResult, HoroscopeChart, SevenPlanetId } from './types';
import { SIGN_LORDS, getNaturalRelation, houseFrom } from './constants';
import { NAKSHATRA_NAMES, SIGN_SANSKRIT } from '../i18n/labels';

// Classical attributes indexed by Nakshatra (0..26)
const YONI_INDEX = [
  0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1,
];
const YONI_NAMES = [
  'Horse', 'Elephant', 'Sheep', 'Serpent', 'Dog', 'Cat', 'Rat',
  'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion',
];
// Enemy pairs for Yoni
const YONI_ENEMIES: Array<[number, number]> = [
  [0, 8], [1, 13], [2, 11], [3, 12], [4, 10], [5, 6], [7, 9],
];

// 0=Deva, 1=Manushya, 2=Rakshasa
const GANA_BY_NAK = [
  0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0,
];
const GANA_NAMES = ['Deva', 'Manushya', 'Rakshasa'];

// 0=Adi (Vata), 1=Madhya (Pitta), 2=Antya (Kapha)
const NADI_BY_NAK = [
  0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2,
];
const NADI_NAMES = ['Adi (Vata)', 'Madhya (Pitta)', 'Antya (Kapha)'];

// Varna by Moon sign (0=Shudra, 1=Vaishya, 2=Kshatriya, 3=Brahmin)
const VARNA_BY_SIGN = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3];
const VARNA_NAMES = ['Shudra', 'Vaishya', 'Kshatriya', 'Brahmin'];

// Vashya category by Moon sign (0=Chatushpada, 1=Manava, 2=Jalachara, 3=Vanachara, 4=Keeta)
const VASHYA_BY_SIGN = [0, 0, 1, 2, 3, 1, 1, 4, 1, 2, 1, 2];
const VASHYA_NAMES = ['Chatushpada', 'Manava', 'Jalachara', 'Vanachara', 'Keeta'];

function isManglikFrom(chart: HoroscopeChart, refSign: number): boolean {
  const mh = houseFrom(chart.planets.Mars.sign, refSign);
  return [1, 2, 4, 7, 8, 12].includes(mh);
}

/**
 * Computes Ashtakoota (36-point Guna Milan), Dashakoota (10 Poruthams), and Mangal Dosha comparison.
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

  // 3. Tara (3)
  const gToB = ((bNak - gNak + 27) % 27) % 9;
  const bToG = ((gNak - bNak + 27) % 27) % 9;
  const badTara = (t: number) => t === 2 || t === 4 || t === 6; // 3rd(Vipat), 5th(Pratyak), 7th(Naidhana)
  const taraPts = (!badTara(gToB) ? 1.5 : 0) + (!badTara(bToG) ? 1.5 : 0);

  // 4. Yoni (4)
  const gY = YONI_INDEX[gNak];
  const bY = YONI_INDEX[bNak];
  let yoniPts = 2;
  if (gY === bY) yoniPts = 4;
  else if (YONI_ENEMIES.some(([a, b]) => (a === gY && b === bY) || (a === bY && b === gY))) yoniPts = 0;
  else if ((gY + bY) % 3 === 0) yoniPts = 3;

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
  else if (gGana === 0 && bGana === 2) ganaPts = 1;
  else if (gGana === 2 && bGana === 0) ganaPts = 1;
  else ganaPts = 0;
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
    sameNadi && ((gMoonSign === bMoonSign && gNak !== bNak) || (gNak === bNak && gPada !== bPada) || (gMoonSign !== bMoonSign && gNak === bNak));
  const nadiPts = !sameNadi || nadiCancelled ? 8 : 0;

  const ashtakoota = [
    { name: 'Varna', maxPoints: 1, points: varnaPts, groomValue: VARNA_NAMES[gVarna], brideValue: VARNA_NAMES[bVarna], note: 'Spiritual & ego temperament' },
    { name: 'Vashya', maxPoints: 2, points: vashyaPts, groomValue: VASHYA_NAMES[gVash], brideValue: VASHYA_NAMES[bVash], note: 'Mutual attraction & adaptability' },
    { name: 'Tara', maxPoints: 3, points: taraPts, groomValue: NAKSHATRA_NAMES.en[gNak], brideValue: NAKSHATRA_NAMES.en[bNak], note: 'Health, luck & longevity harmony' },
    { name: 'Yoni', maxPoints: 4, points: yoniPts, groomValue: YONI_NAMES[gY], brideValue: YONI_NAMES[bY], note: 'Physical & emotional compatibility' },
    { name: 'Graha Maitri', maxPoints: 5, points: maitriPts, groomValue: `${SIGN_SANSKRIT[gMoonSign]} (${gLord})`, brideValue: `${SIGN_SANSKRIT[bMoonSign]} (${bLord})`, note: 'Mental affinity & friendship' },
    { name: 'Gana', maxPoints: 6, points: ganaPts, groomValue: GANA_NAMES[gGana], brideValue: GANA_NAMES[bGana], note: 'Core nature & values alignment' },
    { name: 'Bhakoot', maxPoints: 7, points: bhakootPts, groomValue: SIGN_SANSKRIT[gMoonSign], brideValue: SIGN_SANSKRIT[bMoonSign], note: badBhakoot ? (bhakootCancelled ? 'Cancelled via Moon lord friendship' : `${hDiff}/${((14 - hDiff) % 12) || 12} axis caution`) : 'Prosperity & family harmony' },
    { name: 'Nadi', maxPoints: 8, points: nadiPts, groomValue: NADI_NAMES[gNadi], brideValue: NADI_NAMES[bNadi], note: sameNadi ? (nadiCancelled ? 'Nadi Dosha cancelled by Rashi/Pada rule' : 'Same Nadi — classical Parihara advised') : 'Genetic & health vitality' },
  ];

  const totalPoints = ashtakoota.reduce((s, r) => s + r.points, 0);
  const verdict: CompatibilityResult['verdict'] =
    totalPoints >= 28 ? 'Excellent' : totalPoints >= 21 ? 'Good' : totalPoints >= 18 ? 'Average' : 'Challenging';

  // Mangal Dosha check
  const gFL = isManglikFrom(groom, groom.lagnaSign);
  const gFM = isManglikFrom(groom, groom.moonSign);
  const gFV = isManglikFrom(groom, groom.planets.Venus.sign);
  const bFL = isManglikFrom(bride, bride.lagnaSign);
  const bFM = isManglikFrom(bride, bride.moonSign);
  const bFV = isManglikFrom(bride, bride.planets.Venus.sign);
  const gAct = gFL || gFM;
  const bAct = bFL || bFM;
  const marsCancelled = gAct && bAct;
  const mangalSummary = !gAct && !bAct
    ? 'Neither chart carries active Mangal Dosha.'
    : marsCancelled
      ? 'Both charts carry Mangal Dosha — mutually cancelled.'
      : gAct
        ? 'Groom has Mangal Dosha; review Mars placement, Jupiter aspect, and age exceptions.'
        : 'Bride has Mangal Dosha; review Mars placement, Jupiter aspect, and age exceptions.';

  // Dashakoota (South Indian 10 Poruthams overview)
  const nakDist = ((gNak - bNak + 27) % 27) + 1;
  const dashakoota: CompatibilityResult['dashakoota'] = [
    { name: 'Dina (Tara)', status: taraPts >= 1.5 ? 'Match' : 'Mismatch', note: 'Daily well-being & longevity' },
    { name: 'Gana', status: ganaPts >= 5 ? 'Match' : ganaPts >= 1 ? 'Neutral' : 'Mismatch', note: 'Temperament & disposition' },
    { name: 'Mahendra', status: [4, 7, 10, 13, 16, 19, 22, 25].includes(nakDist) ? 'Match' : 'Neutral', note: 'Progeny & wealth blessing' },
    { name: 'Stree Deergha', status: nakDist >= 13 ? 'Match' : 'Mismatch', note: 'Sustained prosperity' },
    { name: 'Yoni', status: yoniPts >= 3 ? 'Match' : yoniPts >= 2 ? 'Neutral' : 'Mismatch', note: 'Intimacy & mutual comfort' },
    { name: 'Rashi', status: !badBhakoot || bhakootCancelled ? 'Match' : 'Mismatch', note: 'Lineage & family fortune' },
    { name: 'Rashi Adhipati', status: maitriPts >= 3 ? 'Match' : 'Mismatch', note: 'Planetary lord harmony' },
    { name: 'Vashya', status: vashyaPts >= 1 ? 'Match' : 'Mismatch', note: 'Mutual magnetism' },
    { name: 'Rajju', status: (gNak % 5) !== (bNak % 5) ? 'Match' : 'Mismatch', note: 'Marital longevity marker' },
    { name: 'Vedha', status: !((gNak === 0 && bNak === 17) || (gNak === 17 && bNak === 0) || (gNak === 1 && bNak === 16) || (gNak === 16 && bNak === 1)) ? 'Match' : 'Mismatch', note: 'Absence of star affliction' },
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
      groomFromLagna: gFL,
      groomFromMoon: gFM,
      groomFromVenus: gFV,
      groomActive: gAct,
      brideFromLagna: bFL,
      brideFromMoon: bFM,
      brideFromVenus: bFV,
      brideActive: bAct,
      cancelled: marsCancelled,
      summary: mangalSummary,
    },
    dashakoota,
  };
}
