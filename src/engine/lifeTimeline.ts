import { HoroscopeChart, SevenPlanetId } from './types';
import { computeVimshottari } from './dashas';
import { computeFunctionalRoles } from './analysis';
import { computeLifeStatus } from './sadeSati';

export interface LifeTimelineYear {
  year: number;
  age: number;
  md: string;
  ad: string;
  score: number; // 0..100 composite index
  band: 'Thriving' | 'Balanced' | 'Growth/Effort';
  sadeSati: boolean;
  guruBala: boolean;
}

/**
 * Generates a year-by-year Life Predictor Timeline (ages 0..85) inspired by VedAstro's Life Predictor,
 * combining Vimshottari MD/AD Shadbala + Functional Role + Dignity + Sade Sati + Guru Bala.
 */
export function computeLifeTimeline(chart: HoroscopeChart, maxYears = 80): LifeTimelineYear[] {
  const birthYear = parseInt(chart.birth.date.slice(0, 4), 10);
  const func = computeFunctionalRoles(chart.lagnaSign);
  const roleMap = new Map(func.roles.map((r) => [r.planet, r.role]));
  const sbMap = new Map(chart.shadbala.map((r) => [r.planet, r.ratio]));
  const vim = computeVimshottari(chart, new Date(), 2);

  const scorePlanet = (name: string): number => {
    const p = name as SevenPlanetId;
    const role = roleMap.get(p);
    let base = 50;
    if (role === 'Yogakaraka') base += 22;
    else if (role === 'Benefic') base += 12;
    else if (role === 'Malefic') base -= 8;

    const ratio = sbMap.get(p);
    if (typeof ratio === 'number') {
      base += Math.max(-14, Math.min(18, (ratio - 1.0) * 20));
    }
    const pos = chart.planets[name as keyof typeof chart.planets];
    if (pos) {
      if (pos.dignity === 'Exalted') base += 12;
      else if (pos.dignity === 'Own' || pos.dignity === 'Moolatrikona') base += 8;
      else if (pos.dignity === 'Debilitated') base -= 10;
      if (pos.isVargottama) base += 5;
      if ([6, 8, 12].includes(pos.house)) base -= 6;
    }
    return base;
  };

  const out: LifeTimelineYear[] = [];
  for (let age = 0; age <= maxYears; age++) {
    const year = birthYear + age;
    const refDate = new Date(Date.UTC(year, 6, 1));
    // Find MD/AD active mid-year
    let md = '—', ad = '—';
    const mdNode = vim.periods.find((n) => refDate >= n.startDate && refDate < n.endDate);
    if (mdNode) {
      md = mdNode.lord;
      const adNode = mdNode.subPeriods?.find((s) => refDate >= s.startDate && refDate < s.endDate);
      if (adNode) ad = adNode.lord;
    }

    const mdScore = scorePlanet(md);
    const adScore = scorePlanet(ad);
    let score = mdScore * 0.55 + adScore * 0.45;

    const st = computeLifeStatus(chart, refDate);
    if (st.sadeSati.active) score -= st.sadeSati.tone === 'intense' ? 11 : 6;
    if (st.guruBala.favorable) score += 7;
    if (st.rahuKetu.rahuSupportive) score += 3;

    score = Math.round(Math.max(15, Math.min(98, score)));
    const band: LifeTimelineYear['band'] =
      score >= 66 ? 'Thriving' : score >= 46 ? 'Balanced' : 'Growth/Effort';

    out.push({
      year,
      age,
      md,
      ad,
      score,
      band,
      sadeSati: st.sadeSati.active,
      guruBala: st.guruBala.favorable,
    });
  }
  return out;
}
