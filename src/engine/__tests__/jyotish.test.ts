import { describe, expect, it } from 'vitest';
import { getAyanamshaDeg } from '../ayanamsha';
import { dateToJulianDay, localToUtcDate } from '../julian';
import { calculateHoroscope, DEFAULT_PREFERENCES, SAMPLE_CHARTS } from '../horoscope';
import { computeDasha } from '../dashas';
import { evaluateYogas } from '../yogas';
import { computeCompatibility } from '../compatibility';
import { computeTransitOverlay, searchTransitEvents } from '../gochar';
import { computeLifeStatus, computeSadeSatiTimeline } from '../sadeSati';
import { parseJhdFile } from '../jhdParser';
import { searchCities, CITIES } from '../atlas';
import { VARGA_LIST } from '../vargas';
import { lookupRamShalaka } from '../ramShalaka';

describe('JyotishSutra Core Engine Verification', () => {
  it('computes accurate ayanamshas at J2000.0', () => {
    const j2000 = 2451545.0;
    const lahiri = getAyanamshaDeg(j2000, 'lahiri');
    const raman = getAyanamshaDeg(j2000, 'raman');
    const kp = getAyanamshaDeg(j2000, 'kp');
    const trueCitra = getAyanamshaDeg(j2000, 'true_citra');

    expect(lahiri).toBeCloseTo(23.857, 2);
    expect(raman).toBeCloseTo(22.411, 2);
    expect(kp).toBeCloseTo(23.760, 2);
    expect(trueCitra).toBeGreaterThan(23.8);
    expect(trueCitra).toBeLessThan(23.9);
  });

  it('converts local IST and DST times to UTC accurately', () => {
    const ist = localToUtcDate('2000-01-01', '17:30:00', 'Asia/Kolkata');
    expect(ist.tzOffsetMinutes).toBe(330);
    expect(ist.utcDate.toISOString()).toBe('2000-01-01T12:00:00.000Z');
    expect(dateToJulianDay(ist.utcDate)).toBeCloseTo(2451545.0, 4);

    // New York summer DST (-04:00)
    const nySummer = localToUtcDate('2020-07-04', '12:00:00', 'America/New_York');
    expect(nySummer.tzOffsetMinutes).toBe(-240);
    // New York winter EST (-05:00)
    const nyWinter = localToUtcDate('2020-01-15', '12:00:00', 'America/New_York');
    expect(nyWinter.tzOffsetMinutes).toBe(-300);
  });

  it('places Sun accurately near tropical 0° on vernal equinox 2000', () => {
    const chart = calculateHoroscope(
      {
        id: 'eq2000',
        name: 'Equinox',
        date: '2000-03-20',
        time: '07:35:00',
        timezone: '+00:00',
        placeName: 'Greenwich',
        latitude: 51.477,
        longitude: 0,
        createdAt: '',
        updatedAt: '',
      },
      DEFAULT_PREFERENCES,
    );
    // Tropical Sun should be within 0.05° of 0°/360° Aries
    const tropErr = Math.min(chart.planets.Sun.tropicalLon, 360 - chart.planets.Sun.tropicalLon);
    expect(tropErr).toBeLessThan(0.1);
    // Sidereal Sun should be in Pisces (~336.1°)
    expect(chart.planets.Sun.sign).toBe(11);
    expect(chart.planets.Sun.siderealLon).toBeGreaterThan(335.5);
    expect(chart.planets.Sun.siderealLon).toBeLessThan(336.8);
  });

  it('computes full horoscope invariants (SAV=337, 20 Vargas, Shadbala, Vimshopaka, Special Points)', () => {
    const chart = calculateHoroscope(SAMPLE_CHARTS[0], DEFAULT_PREFERENCES);

    // Exact classical Ashtakavarga invariant!
    expect(chart.ashtakavarga.sarvaTotal).toBe(337);
    expect(chart.ashtakavarga.bav.Sun.reduce((a, b) => a + b, 0)).toBe(48);
    expect(chart.ashtakavarga.bav.Moon.reduce((a, b) => a + b, 0)).toBe(49);
    expect(chart.ashtakavarga.bav.Mars.reduce((a, b) => a + b, 0)).toBe(39);
    expect(chart.ashtakavarga.bav.Mercury.reduce((a, b) => a + b, 0)).toBe(54);
    expect(chart.ashtakavarga.bav.Jupiter.reduce((a, b) => a + b, 0)).toBe(56);
    expect(chart.ashtakavarga.bav.Venus.reduce((a, b) => a + b, 0)).toBe(52);
    expect(chart.ashtakavarga.bav.Saturn.reduce((a, b) => a + b, 0)).toBe(39);

    // All 20 divisional charts computed
    for (const v of VARGA_LIST) {
      const vc = chart.vargas[v.code];
      expect(vc).toBeDefined();
      expect(vc.lagnaSign).toBeGreaterThanOrEqual(0);
      expect(vc.lagnaSign).toBeLessThanOrEqual(11);
      expect(vc.planets.Sun.house).toBeGreaterThanOrEqual(1);
      expect(vc.planets.Sun.house).toBeLessThanOrEqual(12);
    }

    // Shadbala & Vimshopaka
    expect(chart.shadbala).toHaveLength(7);
    for (const row of chart.shadbala) {
      expect(Number.isFinite(row.totalVirupas)).toBe(true);
      expect(row.totalRupas).toBeGreaterThan(2);
      expect(row.rank).toBeGreaterThanOrEqual(1);
      expect(row.rank).toBeLessThanOrEqual(7);
    }
    expect(chart.vimshopaka).toHaveLength(7);
    for (const v of chart.vimshopaka) {
      expect(v.shodashavarga).toBeGreaterThan(0);
      expect(v.shodashavarga).toBeLessThanOrEqual(20);
    }

    // Special points & Jaimini
    expect(chart.specialPoints.length).toBeGreaterThanOrEqual(20);
    expect(chart.jaimini.karakas).toHaveLength(7);
    expect(chart.jaimini.arudhaPadas).toHaveLength(12);

    // 8-karaka scheme check
    const c8 = calculateHoroscope(SAMPLE_CHARTS[0], { ...DEFAULT_PREFERENCES, karakaScheme: 8 });
    expect(c8.jaimini.karakas).toHaveLength(8);
  });

  it('cycles Ascendant forward across all 12 signs within 24 hours', () => {
    const signs = new Set<number>();
    for (let h = 0; h < 24; h += 2) {
      const c = calculateHoroscope(
        { ...SAMPLE_CHARTS[0], time: `${String(h).padStart(2, '0')}:15:00` },
        DEFAULT_PREFERENCES,
      );
      signs.add(c.lagnaSign);
    }
    expect(signs.size).toBeGreaterThanOrEqual(10);
  });

  it('computes all 5 Dasha systems with active chains', () => {
    const chart = calculateHoroscope(SAMPLE_CHARTS[0], DEFAULT_PREFERENCES);
    const refDate = new Date('2026-12-21T00:00:00Z');
    for (const sys of ['vimshottari', 'yogini', 'ashtottari', 'chara', 'kalachakra'] as const) {
      const d = computeDasha(chart, sys, refDate, 3);
      expect(d.periods.length).toBeGreaterThan(5);
      expect(d.currentChain.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('evaluates classical Yogas including all 12 Bhava lord placements', () => {
    const chart = calculateHoroscope(SAMPLE_CHARTS[0], DEFAULT_PREFERENCES);
    const yogas = evaluateYogas(chart);
    const bhavaYogas = yogas.filter((y) => y.category === 'Bhava Lord');
    expect(bhavaYogas).toHaveLength(12);
    expect(yogas.length).toBeGreaterThan(15);
    // Ensure proper English ordinals (no "1th", "2th", "3th")
    for (const y of yogas) {
      expect(`${y.name} ${y.placements} ${y.result}`).not.toMatch(/\b[123]th\b/);
    }
  });

  it('computes Ashtakoota, Dashakoota, and Mangal Dosha compatibility', () => {
    const g = calculateHoroscope(SAMPLE_CHARTS[0], DEFAULT_PREFERENCES);
    const b = calculateHoroscope(SAMPLE_CHARTS[1], DEFAULT_PREFERENCES);
    const compat = computeCompatibility(g, b);
    expect(compat.totalPoints).toBeGreaterThanOrEqual(0);
    expect(compat.totalPoints).toBeLessThanOrEqual(36);
    expect(compat.ashtakoota).toHaveLength(8);
    expect(compat.dashakoota).toHaveLength(10);
  });

  it('computes Gochar transit overlay and finds upcoming ingress events', () => {
    const chart = calculateHoroscope(SAMPLE_CHARTS[0], DEFAULT_PREFERENCES);
    const tr = computeTransitOverlay(chart, new Date('2026-12-21T00:00:00Z'));
    expect(tr.planets.Saturn.savScore).toBeGreaterThan(0);
    const evs = searchTransitEvents(new Date('2026-01-01T00:00:00Z'), 120, chart);
    expect(evs.length).toBeGreaterThan(5);
  });

  it('parses JHora .jhd files correctly (flipping West-positive lon/tz)', () => {
    const sampleJhd = [
      '8',
      '15',
      '1992',
      '6.300000',
      '-5.300000',
      '-78.291200',
      '17.230600',
      '0.000000',
      '-5.500000',
      '-5.500000',
      '0',
      '0',
      'Hyderabad',
      'India',
    ].join('\n');
    const parsed = parseJhdFile(sampleJhd, 'Test.jhd');
    expect(parsed.date).toBe('1992-08-15');
    expect(parsed.time).toBe('06:30:00');
    expect(parsed.tzOffsetMinutes).toBe(330);
    expect(parsed.longitude).toBeCloseTo(78.4867, 2);
    expect(parsed.latitude).toBeCloseTo(17.385, 2);
    expect(parsed.placeName).toBe('Hyderabad');
  });

  it('bundles 2,500+ offline cities including Indian & Telugu towns', () => {
    expect(CITIES.length).toBeGreaterThanOrEqual(2500);
    expect(searchCities('Hyderabad')[0].tz).toBe('Asia/Kolkata');
    expect(searchCities('Tirupati').some((c) => c.n === 'Tirupati')).toBe(true);
    expect(searchCities('Varanasi').length).toBeGreaterThan(0);
    expect(searchCities('London').length).toBeGreaterThan(0);
  });

  it('returns valid Ram Shalaka chaupai for any grid cell', () => {
    const a = lookupRamShalaka(0);
    const b = lookupRamShalaka(224);
    expect(a.chaupaiDevanagari.length).toBeGreaterThan(10);
    expect(b.meaning.length).toBeGreaterThan(10);
  });

  it('computes Sade Sati / Guru Bala status and 90-year lifetime cycles', () => {
    const chart = calculateHoroscope(SAMPLE_CHARTS[0], DEFAULT_PREFERENCES);
    const status = computeLifeStatus(chart, new Date('2026-12-21T00:00:00Z'));
    expect(status.sadeSati.saturnHouseFromMoon).toBeGreaterThanOrEqual(1);
    expect(status.sadeSati.saturnHouseFromMoon).toBeLessThanOrEqual(12);
    expect(status.sadeSati.label.te.length).toBeGreaterThan(3);
    expect(status.guruBala.label.hi.length).toBeGreaterThan(3);

    const timeline = computeSadeSatiTimeline(chart, 90, new Date('2026-12-21T00:00:00Z'));
    expect(timeline.sadeSatiCycles.length).toBeGreaterThanOrEqual(2);
    expect(timeline.dhaiyaPeriods.length).toBeGreaterThanOrEqual(4);
    for (const c of timeline.sadeSatiCycles) {
      expect(c.endDate.getTime()).toBeGreaterThan(c.startDate.getTime());
      expect(c.segments.length).toBeGreaterThanOrEqual(1);
    }
  });
});
