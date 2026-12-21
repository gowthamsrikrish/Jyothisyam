import { PlanetId, SevenPlanetId, SignIndex, DignityType } from './types';

export const SEVEN_PLANETS: readonly SevenPlanetId[] = [
  'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn',
];

export const ALL_PLANETS: readonly PlanetId[] = [
  'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu',
];

export const SIGN_LORDS: readonly SevenPlanetId[] = [
  'Mars',    // 0 Aries
  'Venus',   // 1 Taurus
  'Mercury', // 2 Gemini
  'Moon',    // 3 Cancer
  'Sun',     // 4 Leo
  'Mercury', // 5 Virgo
  'Venus',   // 6 Libra
  'Mars',    // 7 Scorpio
  'Jupiter', // 8 Sagittarius
  'Saturn',  // 9 Capricorn
  'Saturn',  // 10 Aquarius
  'Jupiter', // 11 Pisces
];

export const SIGN_MODALITY: readonly ('Movable' | 'Fixed' | 'Dual')[] = [
  'Movable', 'Fixed', 'Dual', 'Movable', 'Fixed', 'Dual',
  'Movable', 'Fixed', 'Dual', 'Movable', 'Fixed', 'Dual',
];

export const SIGN_ELEMENT: readonly ('Fire' | 'Earth' | 'Air' | 'Water')[] = [
  'Fire', 'Earth', 'Air', 'Water', 'Fire', 'Earth',
  'Air', 'Water', 'Fire', 'Earth', 'Air', 'Water',
];

export const EXALTATION_SIGN: Record<PlanetId, SignIndex> = {
  Sun: 0,
  Moon: 1,
  Mars: 9,
  Mercury: 5,
  Jupiter: 3,
  Venus: 11,
  Saturn: 6,
  Rahu: 1,
  Ketu: 7,
};

// Exact deep exaltation longitude (sidereal 0..360)
export const DEEP_EXALTATION_LON: Record<SevenPlanetId, number> = {
  Sun: 10,       // Aries 10°
  Moon: 33,      // Taurus 3°
  Mars: 298,     // Capricorn 28°
  Mercury: 165,  // Virgo 15°
  Jupiter: 95,   // Cancer 5°
  Venus: 357,    // Pisces 27°
  Saturn: 200,   // Libra 20°
};

export const DEBILITATION_SIGN: Record<PlanetId, SignIndex> = {
  Sun: 6,
  Moon: 7,
  Mars: 3,
  Mercury: 11,
  Jupiter: 9,
  Venus: 5,
  Saturn: 0,
  Rahu: 7,
  Ketu: 1,
};

// Moolatrikona ranges: [sign, startDeg, endDeg]
export const MOOLATRIKONA: Record<SevenPlanetId, [SignIndex, number, number]> = {
  Sun: [4, 0, 20],
  Moon: [1, 3, 30],
  Mars: [0, 0, 12],
  Mercury: [5, 15, 20],
  Jupiter: [8, 0, 10],
  Venus: [6, 0, 15],
  Saturn: [10, 0, 20],
};

// Natural friendships (Naisargika Maitri) per BPHS
export const NATURAL_FRIENDS: Record<SevenPlanetId, SevenPlanetId[]> = {
  Sun: ['Moon', 'Mars', 'Jupiter'],
  Moon: ['Sun', 'Mercury'],
  Mars: ['Sun', 'Moon', 'Jupiter'],
  Mercury: ['Sun', 'Venus'],
  Jupiter: ['Sun', 'Moon', 'Mars'],
  Venus: ['Mercury', 'Saturn'],
  Saturn: ['Mercury', 'Venus'],
};

export const NATURAL_ENEMIES: Record<SevenPlanetId, SevenPlanetId[]> = {
  Sun: ['Venus', 'Saturn'],
  Moon: [],
  Mars: ['Mercury'],
  Mercury: ['Moon'],
  Jupiter: ['Mercury', 'Venus'],
  Venus: ['Sun', 'Moon'],
  Saturn: ['Sun', 'Moon', 'Mars'],
};

export const COMBUSTION_ORBS: Record<Exclude<SevenPlanetId, 'Sun'>, { direct: number; retro: number }> = {
  Moon: { direct: 12, retro: 12 },
  Mars: { direct: 17, retro: 17 },
  Mercury: { direct: 14, retro: 12 },
  Jupiter: { direct: 11, retro: 11 },
  Venus: { direct: 10, retro: 8 },
  Saturn: { direct: 15, retro: 15 },
};

// Vimshottari sequence starting from Ketu (Ashwini)
export const VIMSHOTTARI_ORDER: readonly PlanetId[] = [
  'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
];

export const VIMSHOTTARI_YEARS: Record<PlanetId, number> = {
  Ketu: 7,
  Venus: 20,
  Sun: 6,
  Moon: 10,
  Mars: 7,
  Rahu: 18,
  Jupiter: 16,
  Saturn: 19,
  Mercury: 17,
};

export function getNakshatraLord(nakIndex: number): PlanetId {
  return VIMSHOTTARI_ORDER[((nakIndex % 27) + 27) % 27 % 9];
}

// Pushkara Navamsha (sign indices 0..11, 1-based pada segments 1..9)
export const PUSHKARA_NAVAMSHAS: Record<SignIndex, number[]> = {
  0: [7, 9], 4: [7, 9], 8: [7, 9],      // Fire signs -> Libra, Sagittarius
  1: [3, 5], 5: [3, 5], 9: [3, 5],      // Earth signs -> Pisces, Taurus (3rd & 5th navamsha)
  2: [6, 8], 6: [6, 8], 10: [6, 8],     // Air signs -> Pisces, Taurus (6th & 8th)
  3: [1, 3], 7: [1, 3], 11: [1, 3],     // Water signs -> Cancer, Virgo
};

// Pushkara Bhaga exact degrees (classical)
export const PUSHKARA_BHAGA: Record<SignIndex, number[]> = {
  0: [21], 1: [14], 2: [24], 3: [7], 4: [21], 5: [14],
  6: [24], 7: [7], 8: [21], 9: [14], 10: [24], 11: [7],
};

// Mrityu Bhaga degrees (Sarvartha Chintamani / Phaladeepika commonly used for Moon/planets)
export const MRITYU_BHAGA_BY_SIGN: Record<SevenPlanetId, readonly number[]> = {
  Sun:     [20, 9, 12, 6, 8, 24, 16, 17, 22, 2, 3, 23],
  Moon:    [26, 12, 13, 25, 24, 11, 26, 14, 13, 25, 5, 12],
  Mars:    [19, 28, 25, 23, 29, 28, 14, 21, 2, 15, 11, 6],
  Mercury: [15, 14, 13, 12, 8, 18, 20, 10, 21, 22, 7, 5],
  Jupiter: [19, 29, 12, 27, 6, 4, 13, 10, 17, 11, 15, 28],
  Venus:   [28, 15, 11, 17, 10, 13, 4, 6, 27, 12, 29, 19],
  Saturn:  [10, 4, 7, 9, 12, 16, 3, 18, 28, 14, 13, 15],
};

export const NATURAL_BENEFICS: readonly PlanetId[] = ['Jupiter', 'Venus', 'Mercury', 'Moon'];
export const NATURAL_MALEFICS: readonly PlanetId[] = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'];

export const ASPECT_HOUSES: Record<PlanetId, number[]> = {
  Sun: [7],
  Moon: [7],
  Mars: [4, 7, 8],
  Mercury: [7],
  Jupiter: [5, 7, 9],
  Venus: [7],
  Saturn: [3, 7, 10],
  Rahu: [5, 7, 9],
  Ketu: [5, 7, 9],
};

export function norm360(deg: number): number {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

export function norm180(deg: number): number {
  let d = norm360(deg);
  if (d > 180) d -= 360;
  return d;
}

export function signOf(lon: number): SignIndex {
  return (Math.floor(norm360(lon) / 30) % 12) as SignIndex;
}

export function degInSign(lon: number): number {
  return norm360(lon) % 30;
}

export function houseFrom(targetSign: SignIndex | number, refSign: SignIndex | number): number {
  return (((targetSign - refSign) % 12) + 12) % 12 + 1;
}

export function formatDMS(deg: number, includeSeconds = true): string {
  const abs = Math.abs(deg);
  const d = Math.floor(abs);
  const mFull = (abs - d) * 60;
  const m = Math.floor(mFull);
  const s = Math.round((mFull - m) * 60);
  if (includeSeconds) {
    if (s === 60) {
      return `${String(d + (m + 1 === 60 ? 1 : 0)).padStart(2, '0')}°${String((m + 1) % 60).padStart(2, '0')}'00"`;
    }
    return `${String(d).padStart(2, '0')}°${String(m).padStart(2, '0')}'${String(s).padStart(2, '0')}"`;
  }
  return `${String(d).padStart(2, '0')}°${String(m).padStart(2, '0')}'`;
}

export function getNaturalRelation(p1: SevenPlanetId, p2: SevenPlanetId): -1 | 0 | 1 {
  if (p1 === p2) return 1;
  if (NATURAL_FRIENDS[p1].includes(p2)) return 1;
  if (NATURAL_ENEMIES[p1].includes(p2)) return -1;
  return 0;
}

export function getTemporalRelation(sign1: SignIndex, sign2: SignIndex): -1 | 1 {
  const h = houseFrom(sign2, sign1);
  return h === 2 || h === 3 || h === 4 || h === 10 || h === 11 || h === 12 ? 1 : -1;
}

export function getCompoundDignity(
  planet: PlanetId,
  sign: SignIndex,
  degreeInSign: number,
  allSigns: Record<SevenPlanetId, SignIndex>,
): DignityType {
  if (planet === 'Rahu' || planet === 'Ketu') {
    if (sign === EXALTATION_SIGN[planet]) return 'Exalted';
    if (sign === DEBILITATION_SIGN[planet]) return 'Debilitated';
    const lord = SIGN_LORDS[sign];
    if (planet === 'Rahu' && (lord === 'Saturn' || lord === 'Venus' || lord === 'Mercury')) return 'Friend';
    if (planet === 'Ketu' && (lord === 'Mars' || lord === 'Jupiter')) return 'Friend';
    return 'Neutral';
  }
  if (sign === EXALTATION_SIGN[planet]) return 'Exalted';
  if (sign === DEBILITATION_SIGN[planet]) return 'Debilitated';
  const [mtSign, mtStart, mtEnd] = MOOLATRIKONA[planet];
  if (sign === mtSign && degreeInSign >= mtStart && degreeInSign <= mtEnd) return 'Moolatrikona';
  const lord = SIGN_LORDS[sign];
  if (lord === planet) return 'Own';
  const nat = getNaturalRelation(planet, lord);
  const temp = getTemporalRelation(sign, allSigns[lord]);
  const sum = nat + temp;
  if (sum === 2) return 'GreatFriend';
  if (sum === 1) return 'Friend';
  if (sum === 0) return 'Neutral';
  if (sum === -1) return 'Enemy';
  return 'GreatEnemy';
}
