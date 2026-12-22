import { HoroscopeChart, PlanetId, SignIndex } from './types';
import { ALL_PLANETS, SIGN_LORDS, houseFrom, signOf } from './constants';
import { computeQuickSiderealLongitudes } from './ephemeris';
import { NAKSHATRA_NAMES } from '../i18n/labels';

// =========================================================================
// 1. SARVATO BHADRA CHAKRA (9x9 grid, 28 Nakshatras incl. Abhijit)
// =========================================================================
export const NAKSHATRAS_28 = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu',
  'Pushya', 'Ashlesha', 'Magha', 'P.Phalguni', 'U.Phalguni', 'Hasta', 'Chitra',
  'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'P.Ashadha', 'U.Ashadha',
  'Abhijit', 'Shravana', 'Dhanishta', 'Shatabhisha', 'P.Bhadra', 'U.Bhadra', 'Revati',
] as const;

export interface SbcCell {
  row: number;
  col: number;
  label: string;
  kind: 'corner' | 'nakshatra' | 'rashi' | 'swara' | 'varna' | 'tithi' | 'center';
  nakIdx28?: number;
}

// Classical 9x9 perimeter positions for 28 Nakshatras (starting Krittika top-right -> East)
const SBC_NAK_RING: Array<[number, number, number]> = [
  // East (col 8, row 1..7) — Krittika(2)..Ashlesha(8)
  [1, 8, 2], [2, 8, 3], [3, 8, 4], [4, 8, 5], [5, 8, 6], [6, 8, 7], [7, 8, 8],
  // South (row 8, col 7..1) — Magha(9)..Vishakha(15)
  [8, 7, 9], [8, 6, 10], [8, 5, 11], [8, 4, 12], [8, 3, 13], [8, 2, 14], [8, 1, 15],
  // West (col 0, row 7..1) — Anuradha(16)..Abhijit(21), Shravana(22)
  [7, 0, 16], [6, 0, 17], [5, 0, 18], [4, 0, 19], [3, 0, 20], [2, 0, 21], [1, 0, 22],
  // North (row 0, col 1..7) — Dhanishta(23)..Revati(27), Ashwini(0), Bharani(1)
  [0, 1, 23], [0, 2, 24], [0, 3, 25], [0, 4, 26], [0, 5, 27], [0, 6, 0], [0, 7, 1],
];

const SBC_SWARAS = [
  [0,0,'अ'], [0,8,'आ'], [8,8,'इ'], [8,0,'ई'],
  [1,1,'उ'], [1,7,'ऊ'], [7,7,'ऋ'], [7,1,'ॠ'],
  [2,2,'ऌ'], [2,6,'ॡ'], [6,6,'ए'], [6,2,'ऐ'],
  [3,3,'ओ'], [3,5,'औ'], [5,5,'अं'], [5,3,'अः'],
] as const;

const SBC_TITHI_CENTER = [
  [3,4,'Nanda'], [4,5,'Bhadra'], [5,4,'Jaya'], [4,3,'Rikta'], [4,4,'Purna'],
] as const;

export function buildSbcGrid(): SbcCell[] {
  const map = new Map<string, SbcCell>();
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      map.set(`${r},${c}`, { row: r, col: c, label: '·', kind: 'varna' });
    }
  }
  for (const [r, c, label] of SBC_SWARAS) {
    map.set(`${r},${c}`, { row: r, col: c, label, kind: r === 0 || r === 8 ? 'corner' : 'swara' });
  }
  for (const [r, c, idx] of SBC_NAK_RING) {
    map.set(`${r},${c}`, { row: r, col: c, label: NAKSHATRAS_28[idx], kind: 'nakshatra', nakIdx28: idx });
  }
  for (const [r, c, label] of SBC_TITHI_CENTER) {
    map.set(`${r},${c}`, { row: r, col: c, label, kind: r === 4 && c === 4 ? 'center' : 'tithi' });
  }
  // Inner Rashi ring (row/col 2..6 mid-points)
  const rashis: Array<[number, number, string]> = [
    [2,3,'Aq'], [2,4,'Pi'], [2,5,'Ar'], [3,6,'Ta'], [4,6,'Ge'], [5,6,'Cn'],
    [6,5,'Le'], [6,4,'Vi'], [6,3,'Li'], [5,2,'Sc'], [4,2,'Sg'], [3,2,'Cp'],
  ];
  for (const [r, c, lb] of rashis) map.set(`${r},${c}`, { row: r, col: c, label: lb, kind: 'rashi' });

  return Array.from(map.values());
}

export function getNak28Index(sidLon: number): number {
  const lon = ((sidLon % 360) + 360) % 360;
  // Abhijit sits between 276°40' and 280°53'20"
  if (lon >= 276 + 40 / 60 && lon < 280 + 53.333 / 60) return 21;
  const idx27 = Math.floor(lon / (360 / 27)) % 27;
  return idx27 <= 20 ? idx27 : idx27 + 1;
}

/**
 * Returns classical Sarvato Bhadra Vedha target cells (front + left/right diagonals) for a given Nakshatra28.
 */
export function getSbcVedhaTargets(nakIdx28: number): {
  source: [number, number];
  front: number[];
  left: number[];
  right: number[];
} {
  const entry = SBC_NAK_RING.find((x) => x[2] === nakIdx28) ?? SBC_NAK_RING[0];
  const [sr, sc] = entry;
  const front: number[] = [];
  const left: number[] = [];
  const right: number[] = [];

  for (const [r, c, idx] of SBC_NAK_RING) {
    if (idx === nakIdx28) continue;
    if (r === sr || c === sc) front.push(idx);
    else if (r - c === sr - sc) left.push(idx);
    else if (r + c === sr + sc) right.push(idx);
  }
  return { source: [sr, sc], front, left, right };
}

// =========================================================================
// 2. KOTA CHAKRA (4-Zone Fort of Birth Nakshatra)
// =========================================================================
export type KotaZone = 'Stambha' | 'Madhya' | 'Prakara' | 'Bahya';

export interface KotaData {
  swami: string; // Birth Moon sign lord
  pala: string;  // Protection lord
  zones: Record<KotaZone, Array<{ nakIdx: number; name: string; planets: PlanetId[] }>>;
  maleficsInside: PlanetId[];
  beneficsInside: PlanetId[];
  verdict: 'Protected' | 'Alert' | 'Vulnerable';
}

const KOTA_ORDER = [
  // Relative offsets from Janma Nakshatra (0..26) mapped into 4 zones
  { zone: 'Stambha' as KotaZone, offsets: [0, 7, 14, 21] },
  { zone: 'Madhya'  as KotaZone, offsets: [1, 6, 8, 13, 15, 20, 22, 26] },
  { zone: 'Prakara' as KotaZone, offsets: [2, 5, 9, 12, 16, 19, 23, 25] },
  { zone: 'Bahya'   as KotaZone, offsets: [3, 4, 10, 11, 17, 18, 24] },
];

export function computeKotaChakra(chart: HoroscopeChart, transitDate = new Date()): KotaData {
  const birthNak = chart.planets.Moon.nakshatraIndex;
  const quick = computeQuickSiderealLongitudes(transitDate, chart.preferences.ayanamsha, chart.preferences.nodeType);
  const planetNak: Record<PlanetId, number> = {} as any;
  for (const p of ALL_PLANETS) planetNak[p] = Math.floor(quick[p].lon / (360 / 27)) % 27;

  const zones: KotaData['zones'] = { Stambha: [], Madhya: [], Prakara: [], Bahya: [] };
  const malefics = new Set<PlanetId>(['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu']);
  const maleficsInside: PlanetId[] = [];
  const beneficsInside: PlanetId[] = [];

  for (const grp of KOTA_ORDER) {
    for (const off of grp.offsets) {
      const nIdx = (birthNak + off) % 27;
      const ps = ALL_PLANETS.filter((p) => planetNak[p] === nIdx);
      zones[grp.zone].push({ nakIdx: nIdx, name: NAKSHATRA_NAMES.en[nIdx], planets: ps });
      if (grp.zone === 'Stambha' || grp.zone === 'Madhya') {
        for (const p of ps) {
          if (malefics.has(p)) maleficsInside.push(p);
          else beneficsInside.push(p);
        }
      }
    }
  }

  const verdict: KotaData['verdict'] =
    maleficsInside.length >= 2 && beneficsInside.length === 0
      ? 'Vulnerable'
      : maleficsInside.length >= 1
        ? 'Alert'
        : 'Protected';

  return {
    swami: SIGN_LORDS[chart.moonSign],
    pala: SIGN_LORDS[((chart.moonSign + 6) % 12) as SignIndex],
    zones,
    maleficsInside,
    beneficsInside,
    verdict,
  };
}

// =========================================================================
// 3. SANGHATTA CHAKRA (Rashi & Nakshatra piercing lines to Moon/Lagna)
// =========================================================================
export interface SanghattaHit {
  planet: PlanetId;
  target: 'Moon' | 'Lagna';
  kind: 'Conjunction' | 'Opposite (7th)' | 'Square (4th/10th)' | 'Trine (5th/9th)';
  rashi: SignIndex;
}

export function computeSanghattaChakra(chart: HoroscopeChart, transitDate = new Date()): SanghattaHit[] {
  const quick = computeQuickSiderealLongitudes(transitDate, chart.preferences.ayanamsha, chart.preferences.nodeType);
  const hits: SanghattaHit[] = [];

  for (const p of ALL_PLANETS) {
    const r = signOf(quick[p].lon);
    for (const [target, baseSign] of [['Moon', chart.moonSign], ['Lagna', chart.lagnaSign]] as const) {
      const h = houseFrom(r, baseSign);
      if (h === 1) hits.push({ planet: p, target, kind: 'Conjunction', rashi: r });
      else if (h === 7) hits.push({ planet: p, target, kind: 'Opposite (7th)', rashi: r });
      else if (h === 4 || h === 10) hits.push({ planet: p, target, kind: 'Square (4th/10th)', rashi: r });
      else if (h === 5 || h === 9) hits.push({ planet: p, target, kind: 'Trine (5th/9th)', rashi: r });
    }
  }
  return hits;
}

// =========================================================================
// 4. KURMA CHAKRA (9-Direction Tortoise Map)
// =========================================================================
export interface KurmaDirection {
  dir: 'Centre' | 'East' | 'South-East' | 'South' | 'South-West' | 'West' | 'North-West' | 'North' | 'North-East';
  nakshatras: string[];
  regionIndia: string;
  regionWorld: string;
  planets: PlanetId[];
}

const KURMA_MAP: ReadonlyArray<{
  dir: KurmaDirection['dir'];
  indices: number[];
  regionIndia: string;
  regionWorld: string;
}> = [
  { dir: 'Centre',     indices: [2, 3, 4],    regionIndia: 'Madhyadesha (Central India)',      regionWorld: 'Central Eurasia / India' },
  { dir: 'East',       indices: [5, 6, 7],    regionIndia: 'Bengal, Assam, Odisha',            regionWorld: 'East Asia, Japan' },
  { dir: 'South-East', indices: [8, 9, 10],   regionIndia: 'Andhra, Telangana, Coastal SE',    regionWorld: 'SE Asia, Indonesia' },
  { dir: 'South',      indices: [11, 12, 13], regionIndia: 'Tamil Nadu, Karnataka, Lanka',     regionWorld: 'Australia, Indian Ocean' },
  { dir: 'South-West', indices: [14, 15, 16], regionIndia: 'Kerala, Goa, Konkan',              regionWorld: 'Southern Africa' },
  { dir: 'West',       indices: [17, 18, 19], regionIndia: 'Gujarat, Rajasthan, Maharashtra',  regionWorld: 'Middle East, West Africa' },
  { dir: 'North-West', indices: [20, 21, 22], regionIndia: 'Punjab, Sindh, Kashmir',           regionWorld: 'Europe, UK' },
  { dir: 'North',      indices: [23, 24, 25], regionIndia: 'Himalayas, Uttarakhand, Nepal',    regionWorld: 'North Asia, Arctic' },
  { dir: 'North-East', indices: [26, 0, 1],   regionIndia: 'Bihar, Sikkim, Arunachal',         regionWorld: 'Americas (far NE arc)' },
];

export function computeKurmaChakra(chart: HoroscopeChart, transitDate = new Date()): KurmaDirection[] {
  const quick = computeQuickSiderealLongitudes(transitDate, chart.preferences.ayanamsha, chart.preferences.nodeType);
  const planetNak: Record<PlanetId, number> = {} as any;
  for (const p of ALL_PLANETS) planetNak[p] = Math.floor(quick[p].lon / (360 / 27)) % 27;

  return KURMA_MAP.map((m) => ({
    dir: m.dir,
    nakshatras: m.indices.map((i) => NAKSHATRA_NAMES.en[i]),
    regionIndia: m.regionIndia,
    regionWorld: m.regionWorld,
    planets: ALL_PLANETS.filter((p) => m.indices.includes(planetNak[p])),
  }));
}
