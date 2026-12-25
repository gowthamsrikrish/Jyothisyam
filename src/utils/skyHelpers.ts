import { SkyMood, SolarEventStatus } from '../engine/types';

export type ResolvedSkyMood = Exclude<SkyMood, 'auto'>;

export interface SkyPalette {
  top: string;
  mid: string;
  horizon: string;
  cloudFill: string;
  cloudOpacity: number;
  sunOpacity: number;
  moonOpacity: number;
  starOpacity: number;
  hillFar: string;
  hillNear: string;
  villageDim: number;
  deepamGlow: number;
  windowGlow: string;
  textColor: string;
  subTextColor: string;
  showKite: boolean;
}

export const SKY_PALETTES: Record<ResolvedSkyMood, SkyPalette> = {
  dawn: {
    top: '#52688f',
    mid: '#c97c6d',
    horizon: '#f4c58e',
    cloudFill: '#fde8d2',
    cloudOpacity: 0.72,
    sunOpacity: 0.92,
    moonOpacity: 0.3,
    starOpacity: 0.25,
    hillFar: '#7d5f70',
    hillNear: '#58444e',
    villageDim: 0.08,
    deepamGlow: 0.72,
    windowGlow: '#f9cf78',
    textColor: '#fff6e8',
    subTextColor: '#fde6c8',
    showKite: true,
  },
  noon: {
    top: '#4479ad',
    mid: '#87b7d4',
    horizon: '#f2e8cf',
    cloudFill: '#fffdf7',
    cloudOpacity: 0.88,
    sunOpacity: 1,
    moonOpacity: 0.14,
    starOpacity: 0,
    hillFar: '#74968c',
    hillNear: '#4d7362',
    villageDim: 0,
    deepamGlow: 0.25,
    windowGlow: '#3c3128',
    textColor: '#132436',
    subTextColor: '#253c52',
    showKite: true,
  },
  dusk: {
    top: '#2e2b54',
    mid: '#a6534b',
    horizon: '#f2a25c',
    cloudFill: '#f5b884',
    cloudOpacity: 0.65,
    sunOpacity: 0.88,
    moonOpacity: 0.65,
    starOpacity: 0.58,
    hillFar: '#543548',
    hillNear: '#382230',
    villageDim: 0.2,
    deepamGlow: 0.95,
    windowGlow: '#ffcf6b',
    textColor: '#fff3df',
    subTextColor: '#f7d9b0',
    showKite: false,
  },
  night: {
    top: '#0c1226',
    mid: '#192447',
    horizon: '#2d3b63',
    cloudFill: '#5d6c94',
    cloudOpacity: 0.22,
    sunOpacity: 0,
    moonOpacity: 1,
    starOpacity: 1,
    hillFar: '#161c33',
    hillNear: '#101526',
    villageDim: 0.34,
    deepamGlow: 1,
    windowGlow: '#ffcb57',
    textColor: '#f6eedc',
    subTextColor: '#cbd5e8',
    showKite: false,
  },
};

/**
 * Resolves 'auto' sky mood against local sunrise & sunset timestamps.
 * Falls back cleanly on polar day/night or unavailable solar bounds.
 */
export function resolveSkyMood(
  mood: SkyMood,
  now: Date,
  sunriseUTC: Date | null,
  sunsetUTC: Date | null,
  solarStatus?: SolarEventStatus,
): ResolvedSkyMood {
  if (mood !== 'auto') return mood;
  if (!sunriseUTC || !sunsetUTC) {
    if (solarStatus === 'polar_day') return 'noon';
    if (solarStatus === 'polar_night') return 'night';
    return now.getHours() >= 6 && now.getHours() < 18 ? 'noon' : 'night';
  }
  const t = now.getTime();
  const rise = sunriseUTC.getTime();
  const set = sunsetUTC.getTime();
  const min = 60_000;

  if (t >= rise - 45 * min && t < rise + 90 * min) return 'dawn';
  if (t >= rise + 90 * min && t < set - 60 * min) return 'noon';
  if (t >= set - 60 * min && t < set + 45 * min) return 'dusk';
  return 'night';
}

/**
 * Computes Moon illumination fraction (0 = New Moon/Amavasya, 1 = Full Moon/Purnima)
 * and waxing state from sidereal Tithi index (0..29).
 */
export function computeMoonPhaseFromTithi(tithiIndex: number): {
  illumination: number;
  isWaxing: boolean;
  phaseName: string;
} {
  const norm = ((tithiIndex % 30) + 30) % 30;
  // Tithi 14 = Purnima (full), Tithi 29 = Amavasya (new)
  const isWaxing = norm <= 14;
  const illumination = isWaxing ? (norm + 1) / 15 : Math.max(0, (29 - norm) / 15);
  let phaseName = 'Waxing';
  if (norm === 14) phaseName = 'Purnima';
  else if (norm === 29) phaseName = 'Amavasya';
  else if (norm === 6 || norm === 7) phaseName = 'First Quarter';
  else if (norm === 21 || norm === 22) phaseName = 'Last Quarter';
  else if (!isWaxing) phaseName = 'Waning';
  return { illumination, isWaxing, phaseName };
}

/**
 * Returns deterministic normalized constellation star points (0..1 x, 0..1 y inside sky box)
 * seeded by Nakshatra index (0..26) so every birth/daily Nakshatra shows a unique pattern.
 */
export function getNakshatraConstellation(nakshatraIndex: number): {
  stars: Array<{ x: number; y: number; r: number }>;
  edges: Array<[number, number]>;
} {
  const seed = ((nakshatraIndex % 27) + 27) % 27 + 1;
  const count = 4 + (seed % 3); // 4..6 stars
  const stars: Array<{ x: number; y: number; r: number }> = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const wave = Math.sin((seed * 1.7 + i * 2.3)) * 0.28;
    const jitterX = Math.cos(seed * 2.1 + i * 1.9) * 0.06;
    stars.push({
      x: Math.min(0.95, Math.max(0.05, 0.08 + t * 0.84 + jitterX)),
      y: Math.min(0.88, Math.max(0.12, 0.5 + wave)),
      r: i === 0 || i === count - 1 ? 2.4 : 1.7,
    });
  }
  const edges: Array<[number, number]> = [];
  for (let i = 0; i < count - 1; i++) edges.push([i, i + 1]);
  if (count >= 5 && seed % 2 === 0) edges.push([1, 3]);
  return { stars, edges };
}
