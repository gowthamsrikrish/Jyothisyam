// Chaldean & Vedic Sound Vibration Name Numerology (inspired by VedAstro)

export interface NumerologyResult {
  cleaned: string;
  compound: number;
  root: number; // 1..9
  planet: string;
  meaning: string;
  strengths: string;
}

// Classical Chaldean letter values (1..8; 9 is sacred/excluded from letters)
const CHALDEAN: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

const ROOT_INFO: Record<number, { planet: string; meaning: string; strengths: string }> = {
  1: { planet: 'Sun (Surya)',     meaning: 'Leadership, originality & independence',     strengths: 'Confidence, pioneering energy, initiative' },
  2: { planet: 'Moon (Chandra)',   meaning: 'Harmony, empathy & diplomacy',               strengths: 'Intuition, creativity, cooperation' },
  3: { planet: 'Jupiter (Guru)',   meaning: 'Wisdom, optimism & expression',              strengths: 'Teaching, expansion, joyful communication' },
  4: { planet: 'Rahu (Uranus)',    meaning: 'Unconventional builder & innovation',        strengths: 'Discipline, tech insight, practical grit' },
  5: { planet: 'Mercury (Budha)',  meaning: 'Versatility, intellect & commerce',          strengths: 'Speed, adaptability, persuasive speech' },
  6: { planet: 'Venus (Shukra)',   meaning: 'Beauty, love, art & nurturing',              strengths: 'Magnetism, responsibility, refined taste' },
  7: { planet: 'Ketu (Neptune)',   meaning: 'Research, depth & spiritual insight',        strengths: 'Analysis, inner wisdom, originality' },
  8: { planet: 'Saturn (Shani)',   meaning: 'Authority, perseverance & karma',            strengths: 'Endurance, organization, lasting wealth' },
  9: { planet: 'Mars (Mangala)',   meaning: 'Courage, compassion & bold action',          strengths: 'Drive, protectiveness, visionary service' },
};

function reduceToDigit(n: number): number {
  let x = Math.abs(n);
  while (x > 9) {
    x = String(x).split('').reduce((s, d) => s + Number(d), 0);
  }
  return x || 1;
}

export function computeNameNumerology(name: string): NumerologyResult {
  const cleaned = name.toUpperCase().replace(/[^A-Z]/g, '');
  let compound = 0;
  for (const ch of cleaned) compound += CHALDEAN[ch] || 0;
  const root = reduceToDigit(compound);
  return {
    cleaned,
    compound,
    root,
    ...ROOT_INFO[root],
  };
}
