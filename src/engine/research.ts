import { AppPreferences, BirthData, PlanetId } from './types';
import { calculateHoroscope } from './horoscope';
import { evaluateYogas } from './yogas';

export interface ResearchResult {
  queryLabel: string;
  totalCharts: number;
  matches: Array<{ birth: BirthData; detail: string }>;
  hitRatePercent: number;
}

export function runYogaResearch(
  charts: BirthData[],
  preferences: AppPreferences,
  yogaKeyword: string,
): ResearchResult {
  const q = yogaKeyword.trim().toLowerCase();
  const matches: ResearchResult['matches'] = [];

  for (const b of charts) {
    const c = calculateHoroscope(b, preferences);
    const ys = evaluateYogas(c);
    const hit = ys.find((y) => y.name.toLowerCase().includes(q) || y.category.toLowerCase().includes(q));
    if (hit) matches.push({ birth: b, detail: `${hit.name} (${hit.placements})` });
  }

  return {
    queryLabel: `Yoga contains "${yogaKeyword}"`,
    totalCharts: charts.length,
    matches,
    hitRatePercent: charts.length ? Math.round((matches.length / charts.length) * 1000) / 10 : 0,
  };
}

export function runPlanetInHouseResearch(
  charts: BirthData[],
  preferences: AppPreferences,
  planet: PlanetId,
  house: number,
): ResearchResult {
  const matches: ResearchResult['matches'] = [];
  for (const b of charts) {
    const c = calculateHoroscope(b, preferences);
    if (c.planets[planet].house === house) {
      matches.push({
        birth: b,
        detail: `${planet} in H${house} (${c.planets[planet].dignity})`,
      });
    }
  }
  return {
    queryLabel: `${planet} in House ${house}`,
    totalCharts: charts.length,
    matches,
    hitRatePercent: charts.length ? Math.round((matches.length / charts.length) * 1000) / 10 : 0,
  };
}
