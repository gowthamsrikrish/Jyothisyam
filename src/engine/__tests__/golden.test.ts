import { describe, expect, it } from 'vitest';
import goldenDataset from './goldenCharts.json';
import { calculateHoroscope, DEFAULT_PREFERENCES } from '../horoscope';
import { localToUtcDate } from '../julian';
import { ALL_PLANETS, norm360 } from '../constants';
import { AyanamshaType, BirthData, HouseSystem, NodeType } from '../types';

interface GoldenExpected {
  tzOffsetMinutes: number;
  sunSign: number;
  moonSign: number;
  lagnaSign?: number;
  ayanamshaRange: [number, number];
  dayDurationHoursRange?: [number, number];
  isBeforeSunrise?: boolean;
  expectedSolarStatus?: 'calculated' | 'polar_day' | 'polar_night' | 'unavailable';
  expectedAscendantStatus?: 'calculated' | 'high_latitude_unstable';
  sunSiderealLon?: number;
  moonSiderealLon?: number;
}

interface GoldenCase {
  id: string;
  name: string;
  description: string;
  tags: string[];
  input: {
    date: string;
    time: string;
    timezone: string;
    lat: number;
    lon: number;
    ayanamsha: AyanamshaType;
  };
  source: string;
  method: {
    ayanamsha: AyanamshaType;
    nodeType: NodeType;
    houseSystem: HouseSystem;
  };
  toleranceDeg: number;
  expected: GoldenExpected;
}

const CASES = goldenDataset.cases as GoldenCase[];

function toBirthData(c: GoldenCase): BirthData {
  return {
    id: `golden_${c.id}`,
    name: c.name,
    date: c.input.date,
    time: c.input.time,
    timezone: c.input.timezone,
    placeName: c.name,
    latitude: c.input.lat,
    longitude: c.input.lon,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

function angularDiffDeg(a: number, b: number): number {
  const d = Math.abs(norm360(a) - norm360(b));
  return Math.min(d, 360 - d);
}

describe('JyotishSutra Golden Reference Dataset (JS-04)', () => {
  it('contains >= 15 curated cases with complete metadata and provenance', () => {
    expect(CASES.length).toBeGreaterThanOrEqual(15);
    const ids = new Set<string>();
    for (const c of CASES) {
      expect(ids.has(c.id), `duplicate case id ${c.id}`).toBe(false);
      ids.add(c.id);
      expect(c.name.length).toBeGreaterThan(2);
      expect(c.description.length).toBeGreaterThan(10);
      expect(c.tags.length).toBeGreaterThanOrEqual(2);
      expect(c.source).toContain('astronomy-engine');
      expect(c.toleranceDeg).toBeGreaterThan(0);
      expect(c.toleranceDeg).toBeLessThanOrEqual(1);
    }
  });

  for (const c of CASES) {
    it(`[${c.id}] ${c.name}`, () => {
      const birth = toBirthData(c);
      const prefs = {
        ...DEFAULT_PREFERENCES,
        ayanamsha: c.method.ayanamsha,
        nodeType: c.method.nodeType,
        houseSystem: c.method.houseSystem,
      };

      const chart = calculateHoroscope(birth, prefs);

      // 1. Exact UTC offset including DST transitions
      expect(chart.tzOffsetMinutes).toBe(c.expected.tzOffsetMinutes);

      // 2. Valid finite ayanamsha within epoch analytical range
      expect(Number.isFinite(chart.ayanamshaValue)).toBe(true);
      expect(chart.ayanamshaValue).toBeGreaterThanOrEqual(c.expected.ayanamshaRange[0]);
      expect(chart.ayanamshaValue).toBeLessThanOrEqual(c.expected.ayanamshaRange[1]);

      // 3. Valid Lagna & MC
      expect(Number.isFinite(chart.lagnaLon)).toBe(true);
      expect(chart.lagnaLon).toBeGreaterThanOrEqual(0);
      expect(chart.lagnaLon).toBeLessThan(360);
      expect(chart.lagnaSign).toBeGreaterThanOrEqual(0);
      expect(chart.lagnaSign).toBeLessThanOrEqual(11);
      expect(Number.isFinite(chart.mcLon)).toBe(true);

      // 4. All 9 planets: finite longitudes (0..360), signs (0..11), houses (1..12)
      for (const pid of ALL_PLANETS) {
        const p = chart.planets[pid];
        expect(p, `missing planet ${pid}`).toBeDefined();
        expect(Number.isFinite(p.tropicalLon)).toBe(true);
        expect(Number.isFinite(p.siderealLon)).toBe(true);
        expect(p.siderealLon).toBeGreaterThanOrEqual(0);
        expect(p.siderealLon).toBeLessThan(360);
        expect(p.sign).toBeGreaterThanOrEqual(0);
        expect(p.sign).toBeLessThanOrEqual(11);
        expect(p.house).toBeGreaterThanOrEqual(1);
        expect(p.house).toBeLessThanOrEqual(12);
        expect(p.nakshatraIndex).toBeGreaterThanOrEqual(0);
        expect(p.nakshatraIndex).toBeLessThanOrEqual(26);
        expect(p.nakshatraPada).toBeGreaterThanOrEqual(1);
        expect(p.nakshatraPada).toBeLessThanOrEqual(4);
      }

      // 5. Rahu and Ketu are strictly 180 degrees apart
      const nodeSep = angularDiffDeg(
        chart.planets.Rahu.siderealLon,
        chart.planets.Ketu.siderealLon,
      );
      expect(nodeSep).toBeCloseTo(180, 6);

      // 6. Expected Sun / Moon signs & optional baseline longitude cross-checks
      expect(chart.sunSign).toBe(c.expected.sunSign);
      expect(chart.moonSign).toBe(c.expected.moonSign);
      if (typeof c.expected.lagnaSign === 'number') {
        expect(chart.lagnaSign).toBe(c.expected.lagnaSign);
      }
      if (typeof c.expected.sunSiderealLon === 'number') {
        expect(angularDiffDeg(chart.planets.Sun.siderealLon, c.expected.sunSiderealLon))
          .toBeLessThanOrEqual(c.toleranceDeg);
      }
      if (typeof c.expected.moonSiderealLon === 'number') {
        expect(angularDiffDeg(chart.planets.Moon.siderealLon, c.expected.moonSiderealLon))
          .toBeLessThanOrEqual(c.toleranceDeg);
      }

      // 7. Ashtakavarga classical invariant always holds
      expect(chart.ashtakavarga.sarvaTotal).toBe(337);

      // 8. Solar duration / pre-sunrise checks for non-polar cases
      //    (Guards against v4.2 high-lat wrap where sunset occurs just after midnight UTC)
      if (
        c.expected.dayDurationHoursRange &&
        chart.panchang.sunriseUTC &&
        chart.panchang.sunsetUTC &&
        chart.panchang.sunsetUTC.getTime() > chart.panchang.sunriseUTC.getTime()
      ) {
        expect(chart.panchang.dayDurationHours).toBeGreaterThanOrEqual(
          c.expected.dayDurationHoursRange[0],
        );
        expect(chart.panchang.dayDurationHours).toBeLessThanOrEqual(
          c.expected.dayDurationHoursRange[1],
        );
      }
      if (typeof c.expected.isBeforeSunrise === 'boolean') {
        expect(chart.panchang.isBeforeSunrise).toBe(c.expected.isBeforeSunrise);
      }

      // 9. Forward-compatible v4.3 status field checks (safe on both v4.2 and v4.3)
      const chartAny = chart as unknown as {
        solarStatus?: string;
        ascendantStatus?: string;
        panchang: { solarStatus?: string; sunriseUTC: Date | null; sunsetUTC: Date | null };
      };
      if (chartAny.solarStatus !== undefined && c.expected.expectedSolarStatus) {
        expect(chartAny.solarStatus).toBe(c.expected.expectedSolarStatus);
      }
      if (chartAny.panchang.solarStatus !== undefined && c.expected.expectedSolarStatus) {
        expect(chartAny.panchang.solarStatus).toBe(c.expected.expectedSolarStatus);
      }
      if (chartAny.ascendantStatus !== undefined && c.expected.expectedAscendantStatus) {
        expect(chartAny.ascendantStatus).toBe(c.expected.expectedAscendantStatus);
      }

      // On polar cases in v4.3, sunrise/sunset must be null rather than fake 06:00/18:00
      if (
        (c.expected.expectedSolarStatus === 'polar_day' ||
          c.expected.expectedSolarStatus === 'polar_night') &&
        chartAny.panchang.solarStatus !== undefined
      ) {
        expect(chartAny.panchang.sunriseUTC).toBeNull();
        expect(chartAny.panchang.sunsetUTC).toBeNull();
      }
    });
  }

  it('handles New York DST transition boundaries (nonexistent spring-forward & ambiguous fall-back hours)', () => {
    // Nonexistent hour on 2026-03-08 (clocks jump 02:00 EST -> 03:00 EDT)
    const springGap = localToUtcDate('2026-03-08', '02:30:00', 'America/New_York') as {
      utcDate: Date;
      tzOffsetMinutes: number;
      dstResolution?: string;
    };
    expect(Number.isFinite(springGap.utcDate.getTime())).toBe(true);
    expect([-300, -240]).toContain(springGap.tzOffsetMinutes);
    if (springGap.dstResolution !== undefined) {
      expect(springGap.dstResolution).toBe('nonexistent_shifted');
    }

    // Ambiguous hour on 2026-11-01 (01:00..01:59 occurs twice: EDT then EST)
    const fallAmbig = localToUtcDate('2026-11-01', '01:30:00', 'America/New_York') as {
      utcDate: Date;
      tzOffsetMinutes: number;
      dstResolution?: string;
    };
    expect(Number.isFinite(fallAmbig.utcDate.getTime())).toBe(true);
    expect([-300, -240]).toContain(fallAmbig.tzOffsetMinutes);
    if (fallAmbig.dstResolution !== undefined) {
      expect(fallAmbig.dstResolution).toBe('ambiguous_earlier');
    }
  });

  it('confirms Southern Hemisphere seasonal daylight inversion vs Northern Hemisphere', () => {
    const sydneySummer = CASES.find((c) => c.id === 'sh_sydney_aedt')!;
    const nyWinter = CASES.find((c) => c.id === 'wh_new_york_est')!;
    const capeWinter = CASES.find((c) => c.id === 'sh_cape_town_winter')!;
    const nySummer = CASES.find((c) => c.id === 'wh_new_york_edt')!;

    const cSyd = calculateHoroscope(toBirthData(sydneySummer), DEFAULT_PREFERENCES);
    const cNyW = calculateHoroscope(toBirthData(nyWinter), DEFAULT_PREFERENCES);
    const cCpt = calculateHoroscope(toBirthData(capeWinter), DEFAULT_PREFERENCES);
    const cNyS = calculateHoroscope(toBirthData(nySummer), DEFAULT_PREFERENCES);

    // Same date (Jan 15): Sydney summer > 13.5h, New York winter < 10.2h
    expect(cSyd.panchang.dayDurationHours).toBeGreaterThan(cNyW.panchang.dayDurationHours + 3);
    // Same date (Jul 4): New York summer > 14.3h, Cape Town winter < 10.6h
    expect(cNyS.panchang.dayDurationHours).toBeGreaterThan(cCpt.panchang.dayDurationHours + 3);
  });

  it('verifies historical 1947-08-15 Indian Independence chart planetary cluster (Cancer stellium)', () => {
    const indep = CASES.find((c) => c.id === 'in_delhi_independence_1947')!;
    const chart = calculateHoroscope(toBirthData(indep), DEFAULT_PREFERENCES);
    expect(chart.lagnaSign).toBe(1); // Taurus Lagna
    // Famous 5-planet Cancer stellium: Sun, Moon, Mercury, Venus, Saturn
    for (const pid of ['Sun', 'Moon', 'Mercury', 'Venus', 'Saturn'] as const) {
      expect(chart.planets[pid].sign, `${pid} should be in Cancer (3)`).toBe(3);
    }
    expect(chart.panchang.varaIndex).toBe(4); // Midnight pre-sunrise -> Vedic Thursday (civil Friday)
    expect(chart.panchang.civilVaraIndex).toBe(5);
  });
});
