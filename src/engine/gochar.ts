import { HoroscopeChart, PlanetId, SevenPlanetId, SignIndex, TransitEvent, TransitOverlay } from './types';
import { ALL_PLANETS, SEVEN_PLANETS, degInSign, houseFrom, norm180, signOf } from './constants';
import { computeQuickSiderealLongitudes } from './ephemeris';
import { SIGN_SANSKRIT, NAKSHATRA_NAMES } from '../i18n/labels';

// Classical Gochar favorable houses from natal Moon (1-based) & their Vedha obstruction house
const FAVORABLE_GOCHAR: Record<SevenPlanetId, Record<number, number>> = {
  Sun:     { 3: 9, 6: 12, 10: 4, 11: 5 },
  Moon:    { 1: 5, 3: 9, 6: 12, 7: 2, 10: 4, 11: 8 },
  Mars:    { 3: 12, 6: 9, 11: 5 },
  Mercury: { 2: 5, 4: 3, 6: 9, 8: 1, 10: 8, 11: 12 },
  Jupiter: { 2: 12, 5: 4, 7: 3, 9: 10, 11: 8 },
  Venus:   { 1: 8, 2: 7, 3: 1, 4: 10, 5: 9, 8: 5, 9: 11, 11: 6, 12: 3 },
  Saturn:  { 3: 12, 6: 9, 11: 5 },
};

/**
 * Computes transit positions, Vedha, BAV/SAV scores, and Sade Sati / Dhaiya relative to natal chart.
 */
export function computeTransitOverlay(chart: HoroscopeChart, transitDate = new Date()): TransitOverlay {
  const quick = computeQuickSiderealLongitudes(
    transitDate,
    chart.preferences.ayanamsha,
    chart.preferences.nodeType,
  );

  const occupiedHousesFromMoon: Record<number, PlanetId[]> = {};
  for (const p of ALL_PLANETS) {
    const h = houseFrom(signOf(quick[p].lon), chart.moonSign);
    if (!occupiedHousesFromMoon[h]) occupiedHousesFromMoon[h] = [];
    occupiedHousesFromMoon[h].push(p);
  }

  const planets = {} as TransitOverlay['planets'];
  for (const p of ALL_PLANETS) {
    const lon = quick[p].lon;
    const sign = signOf(lon);
    const deg = degInSign(lon);
    const nakIdx = Math.floor(lon / (360 / 27)) % 27;
    const nakPada = Math.floor((lon % (360 / 27)) / (360 / 108)) + 1;
    const hLagna = houseFrom(sign, chart.lagnaSign);
    const hMoon = houseFrom(sign, chart.moonSign);
    const isFav =
      p === 'Rahu' || p === 'Ketu'
        ? [3, 6, 11].includes(hMoon)
        : Boolean(FAVORABLE_GOCHAR[p][hMoon]);

    let hasVedha = false;
    let vedhaBy: PlanetId[] | undefined;
    if (p !== 'Rahu' && p !== 'Ketu') {
      const vHouse = FAVORABLE_GOCHAR[p][hMoon];
      if (vHouse && occupiedHousesFromMoon[vHouse]) {
        // Sun-Saturn and Moon-Mercury do not cause Vedha to each other
        const blockers = occupiedHousesFromMoon[vHouse].filter((b) => {
          if (b === p) return false;
          if ((p === 'Sun' && b === 'Saturn') || (p === 'Saturn' && b === 'Sun')) return false;
          if ((p === 'Moon' && b === 'Mercury') || (p === 'Mercury' && b === 'Moon')) return false;
          return true;
        });
        if (blockers.length > 0) {
          hasVedha = true;
          vedhaBy = blockers;
        }
      }
    }

    const bavScore =
      p === 'Rahu' || p === 'Ketu' ? 0 : chart.ashtakavarga.bav[p][sign];
    const savScore = chart.ashtakavarga.sav[sign];

    planets[p] = {
      siderealLon: lon,
      sign,
      degreeInSign: deg,
      nakshatraIndex: nakIdx,
      nakshatraPada: nakPada,
      isRetrograde: quick[p].isRetrograde,
      houseFromLagna: hLagna,
      houseFromMoon: hMoon,
      bavScore,
      savScore,
      hasVedha,
      vedhaBy,
      isFavorableFromMoon: isFav,
    };
  }

  const satH = planets.Saturn.houseFromMoon;
  let phase: TransitOverlay['sadeSati']['phase'] = 'None';
  let active = false;
  if (satH === 12) { phase = 'Rising (12th)'; active = true; }
  else if (satH === 1) { phase = 'Peak (1st)'; active = true; }
  else if (satH === 2) { phase = 'Setting (2nd)'; active = true; }
  else if (satH === 4) { phase = 'Dhaiya (4th)'; active = true; }
  else if (satH === 8) { phase = 'Dhaiya (8th)'; active = true; }

  return {
    date: transitDate,
    planets,
    sadeSati: { active, phase, saturnHouseFromMoon: satH },
  };
}

/**
 * Searches upcoming transit events (Rashi ingress, Nakshatra entry, Retrograde/Direct stations)
 * over the specified number of days from startDate.
 */
export function searchTransitEvents(
  startDate: Date,
  daysAhead: number,
  chart: HoroscopeChart,
  selectedPlanets: PlanetId[] = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu'],
): TransitEvent[] {
  const events: TransitEvent[] = [];
  const stepDays = 2; // crisp resolution & fast in-browser execution
  let prev = computeQuickSiderealLongitudes(startDate, chart.preferences.ayanamsha, chart.preferences.nodeType);

  for (let d = stepDays; d <= daysAhead; d += stepDays) {
    const dt = new Date(startDate.getTime() + d * 86400000);
    const cur = computeQuickSiderealLongitudes(dt, chart.preferences.ayanamsha, chart.preferences.nodeType);

    for (const p of selectedPlanets) {
      const pPrev = prev[p];
      const pCur = cur[p];
      const prevSign = signOf(pPrev.lon);
      const curSign = signOf(pCur.lon);
      if (prevSign !== curSign) {
        events.push({
          date: dt,
          planet: p,
          type: 'Rashi Ingress',
          detail: `${p} enters ${SIGN_SANSKRIT[curSign]} (H${houseFrom(curSign, chart.lagnaSign)} from Lagna)`,
          sign: curSign,
        });
      }

      const prevNak = Math.floor(pPrev.lon / (360 / 27)) % 27;
      const curNak = Math.floor(pCur.lon / (360 / 27)) % 27;
      if (prevNak !== curNak && p !== 'Sun' && p !== 'Moon') {
        events.push({
          date: dt,
          planet: p,
          type: 'Nakshatra Entry',
          detail: `${p} enters ${NAKSHATRA_NAMES.en[curNak]}`,
          sign: curSign,
        });
      }

      if (p !== 'Sun' && p !== 'Moon' && p !== 'Rahu' && p !== 'Ketu') {
        if (!pPrev.isRetrograde && pCur.isRetrograde) {
          events.push({
            date: dt,
            planet: p,
            type: 'Station Retrograde',
            detail: `${p} turns retrograde in ${SIGN_SANSKRIT[curSign]}`,
            sign: curSign,
          });
        } else if (pPrev.isRetrograde && !pCur.isRetrograde) {
          events.push({
            date: dt,
            planet: p,
            type: 'Station Direct',
            detail: `${p} turns direct in ${SIGN_SANSKRIT[curSign]}`,
            sign: curSign,
          });
        }
      }

      // Check close conjunctions with natal Sun/Moon/Lagna
      if (p === 'Jupiter' || p === 'Saturn' || p === 'Rahu') {
        const targets: Array<[string, number]> = [
          ['Natal Lagna', chart.lagnaLon],
          ['Natal Moon', chart.planets.Moon.siderealLon],
        ];
        for (const [label, tLon] of targets) {
          const prevDiff = norm180(pPrev.lon - tLon);
          const curDiff = norm180(pCur.lon - tLon);
          if (Math.abs(prevDiff) < 3 && Math.abs(curDiff) < 3 && prevDiff * curDiff <= 0) {
            events.push({
              date: dt,
              planet: p,
              type: 'Conjunction',
              detail: `${p} exact conjunction with ${label}`,
              sign: curSign,
            });
          }
        }
      }
    }

    prev = cur;
  }

  return events.sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, 120);
}
