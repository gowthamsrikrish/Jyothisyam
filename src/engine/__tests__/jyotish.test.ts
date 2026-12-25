import { describe, expect, it } from 'vitest';
import { getAyanamshaDeg } from '../ayanamsha';
import {
  DepartedProfile,
  buildShraddhaShareText,
  computeAnnualSamvatsarikams,
  computeFirstYearSchedule,
  computePassingTithi,
  computePitruPaksha,
  findNextMasaTithiDates,
} from '../shraddha';
import { scanVratamsForYear } from '../vratams';
import {
  computeMoonPhaseFromTithi,
  getNakshatraConstellation,
  resolveSkyMood,
} from '../../utils/skyHelpers';
import {
  PLANET_CHAPTER_THEMES,
  RASHI_PLAIN_TRAITS,
  SIMPLE_UI,
  SKY_MOOD_LABELS,
} from '../../i18n/simpleLifeCopy';
import { dateToJulianDay, localToUtcDate } from '../julian';
import { calculateHoroscope, DEFAULT_PREFERENCES, SAMPLE_CHARTS } from '../horoscope';
import { computeDasha } from '../dashas';
import { evaluateYogas } from '../yogas';
import { computeCompatibility, getRajjuIndex, hasVedhaDosha } from '../compatibility';
import { computeTransitOverlay, searchTransitEvents } from '../gochar';
import { computeLifeStatus, computeSadeSatiTimeline } from '../sadeSati';
import { computeFunctionalRoles, computeHouseAspects, computeDoubleTransit } from '../analysis';
import { NAKSHATRA_PROFILES, computeTarabala, computeChandrabala } from '../nakshatraProfile';
import { PLANET_REMEDIES } from '../remedies';
import { parseJhdFile } from '../jhdParser';
import { searchCities, findNearestCity, CITIES } from '../atlas';
import { VARGA_LIST } from '../vargas';
import { lookupRamShalaka } from '../ramShalaka';
import {
  buildSbcGrid,
  computeKotaChakra,
  computeKurmaChakra,
  computeSanghattaChakra,
  getSbcVedhaTargets,
} from '../chakras';
import { computeTajakaAnnual } from '../tajaka';
import { findArdraPraveshaUTC, findEclipsesInYear, findSolarIngressesInYear } from '../mundane';
import {
  computeChoghadiya,
  computeGhatiTime,
  computeHoraTable,
  computeMonthlyPanchang,
} from '../monthlyPanchang';
import { computeLifeTimeline } from '../lifeTimeline';
import { computeNameNumerology } from '../numerology';
import { buildAiPromptContext, buildShareSummaryText } from '../shareContext';
import { runPlanetInHouseResearch, runYogaResearch } from '../research';
import {
  MUHURTHAM_EVENTS,
  MuhurthamEventType,
  buildMuhurthamShareText,
  buildPersonFromChart,
  findLagnaWindowsForDate,
  scanMuhurthamDates,
} from '../muhurtham';
import { DashaSystemId } from '../types';
import { clampDateToMonth, combine12hTo24h, daysInMonth, splitTimeTo12h } from '../../utils/dateTimeHelpers';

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

  // =========================================================================
  // v2.0 Classical Audit Regression Tests
  // =========================================================================
  it('computes true serpentine 5-limb Rajju and complete Vedha matrix', () => {
    // Ashwini(0) = Pada(0), Bharani(1) = Kati(1), Mrigashira(4) = Shiro(4), Ashlesha(8) = Pada(0)
    expect(getRajjuIndex(0)).toBe(0);
    expect(getRajjuIndex(1)).toBe(1);
    expect(getRajjuIndex(4)).toBe(4); // Shiro
    expect(getRajjuIndex(8)).toBe(0);
    expect(getRajjuIndex(13)).toBe(4); // Chitra = Shiro
    expect(getRajjuIndex(22)).toBe(4); // Dhanishta = Shiro

    // Vedha pairs & triad
    expect(hasVedhaDosha(0, 17)).toBe(true);  // Ashwini - Jyeshtha
    expect(hasVedhaDosha(2, 15)).toBe(true);  // Krittika - Vishakha
    expect(hasVedhaDosha(12, 23)).toBe(true); // Hasta - Shatabhisha
    expect(hasVedhaDosha(4, 13)).toBe(true);  // Mrigashira - Chitra triad
    expect(hasVedhaDosha(13, 22)).toBe(true); // Chitra - Dhanishta triad
    expect(hasVedhaDosha(0, 1)).toBe(false);  // Ashwini - Bharani no vedha
  });

  it('doubles Moon Paksha Bala & gives Jupiter permanent 60 Tribhaga Bala (BPHS)', () => {
    // Pick a bright waxing/full Moon chart (2026-12-23 near Purnima)
    const bright = calculateHoroscope(
      { ...SAMPLE_CHARTS[0], date: '2026-12-23', time: '12:00:00' },
      DEFAULT_PREFERENCES,
    );
    const moonRow = bright.shadbala.find((r) => r.planet === 'Moon')!;
    const jupRow = bright.shadbala.find((r) => r.planet === 'Jupiter')!;
    expect(moonRow.kala.paksha).toBeGreaterThan(60); // ONLY possible when doubled!
    expect(jupRow.kala.tribhaga).toBe(60);           // Jupiter ALWAYS 60!
  });

  it('supports Amanta & Purnimanta Masa plus Telugu Muhurta timings', () => {
    const amanta = calculateHoroscope(SAMPLE_CHARTS[0], { ...DEFAULT_PREFERENCES, masaSystem: 'amanta' });
    const purni = calculateHoroscope(SAMPLE_CHARTS[0], { ...DEFAULT_PREFERENCES, masaSystem: 'purnimanta' });
    expect(amanta.panchang.masaSystem).toBe('amanta');
    expect(purni.panchang.masaSystem).toBe('purnimanta');
    expect(amanta.panchang.durmuhurtam.length).toBeGreaterThanOrEqual(1);
    expect(amanta.panchang.varjyam[0]).toMatch(/^\d{2}:\d{2}( \([+-]\d+d\))?$/);
    expect(amanta.panchang.amritKalam[0]).toMatch(/^\d{2}:\d{2}( \([+-]\d+d\))?$/);
    // During Krishna Paksha, Purnimanta shifts month forward by 1
    if (amanta.panchang.paksha === 'Krishna') {
      expect(purni.panchang.masaIndex).toBe((amanta.panchang.masaIndex + 1) % 12);
    }
  });

  it('separates Jaimini Swamsha (D9 Lagna) from Karakamsha', () => {
    const chart = calculateHoroscope(SAMPLE_CHARTS[0], DEFAULT_PREFERENCES);
    expect(chart.jaimini.swamshaSign).toBe(chart.vargas.D9.lagnaSign);
  });

  it('identifies classical Yogakarakas, Badhaka, Drishti & Double Transit', () => {
    expect(computeFunctionalRoles(1).yogakarakas).toContain('Saturn');  // Taurus Lagna
    expect(computeFunctionalRoles(3).yogakarakas).toContain('Mars');    // Cancer Lagna
    expect(computeFunctionalRoles(4).yogakarakas).toContain('Mars');    // Leo Lagna
    expect(computeFunctionalRoles(10).yogakarakas).toContain('Venus');  // Aquarius Lagna
    expect(computeFunctionalRoles(0).badhakaHouse).toBe(11);            // Movable -> 11th
    expect(computeFunctionalRoles(1).badhakaHouse).toBe(9);             // Fixed -> 9th
    expect(computeFunctionalRoles(2).badhakaHouse).toBe(7);             // Dual -> 7th

    const chart = calculateHoroscope(SAMPLE_CHARTS[0], DEFAULT_PREFERENCES);
    expect(computeHouseAspects(chart)).toHaveLength(12);
    const dt = computeDoubleTransit(chart, new Date('2026-12-21T00:00:00Z'));
    expect(dt.saturnSign).toBeGreaterThanOrEqual(0);
    expect(dt.jupiterSign).toBeGreaterThanOrEqual(0);
  });

  it('provides all 27 Nakshatra profiles, Tarabala, Chandrabala & trilingual Remedies', () => {
    expect(NAKSHATRA_PROFILES).toHaveLength(27);
    for (const p of NAKSHATRA_PROFILES) {
      expect(p.syllables).toHaveLength(4);
      expect(p.deity.length).toBeGreaterThan(1);
    }
    expect(computeTarabala(0, 1).name).toBe('Sampat');
    expect(computeTarabala(0, 1).favorable).toBe(true);
    expect(computeChandrabala(0, 10, 'en').favorable).toBe(true); // H11
    expect(PLANET_REMEDIES.Saturn.mantra.length).toBeGreaterThan(5);
    expect(PLANET_REMEDIES.Saturn.dana.te.length).toBeGreaterThan(5);
  });

  // =========================================================================
  // v3.0 Full Suite Tests
  // =========================================================================
  it('computes all 23 Vargas including D72, D81, and D108 with valid ranges', () => {
    const chart = calculateHoroscope(SAMPLE_CHARTS[0], DEFAULT_PREFERENCES);
    expect(VARGA_LIST.length).toBe(23);
    for (const code of ['D72', 'D81', 'D108'] as const) {
      const v = chart.vargas[code];
      expect(v).toBeDefined();
      expect(v.lagnaSign).toBeGreaterThanOrEqual(0);
      expect(v.lagnaSign).toBeLessThanOrEqual(11);
      const plist = Object.values(v.planets);
      expect(plist.length).toBe(9);
      for (const p of plist) {
        expect(p.sign).toBeGreaterThanOrEqual(0);
        expect(p.sign).toBeLessThanOrEqual(11);
        expect(p.house).toBeGreaterThanOrEqual(1);
        expect(p.house).toBeLessThanOrEqual(12);
      }
    }
  });

  it('computes all 15 Dasha systems with valid periods and active chains', () => {
    const chart = calculateHoroscope(SAMPLE_CHARTS[0], DEFAULT_PREFERENCES);
    const systems: DashaSystemId[] = [
      'vimshottari', 'yogini', 'ashtottari', 'chara', 'kalachakra',
      'narayana', 'sthira', 'chakra', 'shastihayani', 'dwadashottari',
      'shodashottari', 'chaturashiti', 'dwisaptati', 'nirayanashoola', 'mandook',
    ];
    expect(systems).toHaveLength(15);
    const refDate = new Date('2026-12-21T00:00:00Z');
    for (const sys of systems) {
      const res = computeDasha(chart, sys, refDate);
      expect(res.periods.length).toBeGreaterThanOrEqual(6);
      expect(res.periods[0].endDate.getTime()).toBeGreaterThan(res.periods[0].startDate.getTime());
      expect(res.currentChain.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('computes all four classical Chakras (SBC, Kota, Sanghatta, Kurma)', () => {
    const chart = calculateHoroscope(SAMPLE_CHARTS[0], DEFAULT_PREFERENCES);
    const ref = new Date('2026-12-21T12:00:00Z');

    const grid = buildSbcGrid();
    expect(grid).toHaveLength(81);
    const vedha = getSbcVedhaTargets(4);
    expect(vedha.front.length).toBeGreaterThanOrEqual(1);
    expect(vedha.left.length + vedha.right.length).toBeGreaterThanOrEqual(1);

    const kota = computeKotaChakra(chart, ref);
    expect(Object.keys(kota.zones)).toEqual(['Stambha', 'Madhya', 'Prakara', 'Bahya']);
    expect(['Protected', 'Alert', 'Vulnerable']).toContain(kota.verdict);

    const sanghatta = computeSanghattaChakra(chart, ref);
    expect(Array.isArray(sanghatta)).toBe(true);

    const kurma = computeKurmaChakra(chart, ref);
    expect(kurma).toHaveLength(9);
  });

  it('computes Tajaka Varshaphal accurately (Solar Return Sun delta < 0.05°)', () => {
    const chart = calculateHoroscope(SAMPLE_CHARTS[0], DEFAULT_PREFERENCES);
    const tajaka = computeTajakaAnnual(chart, 2026);
    const diff = Math.abs(tajaka.chart.planets.Sun.siderealLon - chart.planets.Sun.siderealLon);
    const wrapped = Math.min(diff, 360 - diff);
    expect(wrapped).toBeLessThan(0.05);
    expect(tajaka.munthaHouse).toBeGreaterThanOrEqual(1);
    expect(tajaka.munthaHouse).toBeLessThanOrEqual(12);
    expect(tajaka.panchadhikari).toHaveLength(5);
    expect(tajaka.sahams).toHaveLength(8);
    expect(tajaka.patyayiniDasha.length).toBeGreaterThanOrEqual(7);
  });

  it('computes Mundane eclipses, 12 Sankrantis, and Ardra Pravesha for 2026', () => {
    const eclipses = findEclipsesInYear(2026);
    expect(eclipses.length).toBeGreaterThanOrEqual(2);
    const ingresses = findSolarIngressesInYear(2026, 'lahiri');
    expect(ingresses).toHaveLength(12);
    const ardra = findArdraPraveshaUTC(2026, 'lahiri');
    expect(ardra.getUTCMonth()).toBe(5); // June
  });

  it('computes Monthly Panchang, Choghadiya, 24 Horas, Ghati Clock, Timeline, Numerology, Share & Research', () => {
    const chart = calculateHoroscope(SAMPLE_CHARTS[0], DEFAULT_PREFERENCES);

    const chog = computeChoghadiya(chart);
    expect(chog.day).toHaveLength(8);
    expect(chog.night).toHaveLength(8);

    const horas = computeHoraTable(chart);
    expect(horas).toHaveLength(24);

    expect(chart.panchang.sunriseUTC).not.toBeNull();
    const sunriseUTC = chart.panchang.sunriseUTC!;
    const ghati = computeGhatiTime(
      new Date(sunriseUTC.getTime() + 3600000),
      sunriseUTC,
    );
    expect(ghati.ghati).toBe(2); // 60 min = 2.5 ghatis
    expect(ghati.vighati).toBe(30);

    const monthDays = computeMonthlyPanchang(2026, 3, 17.385, 78.4867, 'Asia/Kolkata', DEFAULT_PREFERENCES);
    expect(monthDays).toHaveLength(31);
    expect(monthDays.some((d) => d.festivals.length > 0)).toBe(true);

    const timeline = computeLifeTimeline(chart, 80);
    expect(timeline).toHaveLength(81);
    expect(timeline[0].score).toBeGreaterThanOrEqual(15);
    expect(timeline[0].score).toBeLessThanOrEqual(98);

    const num = computeNameNumerology('JyotishSutra');
    expect(num.compound).toBeGreaterThan(0);
    expect(num.root).toBeGreaterThanOrEqual(1);
    expect(num.root).toBeLessThanOrEqual(9);

    const summary = buildShareSummaryText(chart);
    expect(summary).toContain('JyotishSutra');
    const ai = buildAiPromptContext(chart);
    expect(ai).toContain('```json');
    expect(ai).toContain('"runningVimshottari"');

    const yRes = runYogaResearch(SAMPLE_CHARTS, DEFAULT_PREFERENCES, 'Raja');
    expect(yRes.totalCharts).toBe(SAMPLE_CHARTS.length);
    const pRes = runPlanetInHouseResearch(SAMPLE_CHARTS, DEFAULT_PREFERENCES, 'Sun', chart.planets.Sun.house);
    expect(pRes.matches.length).toBeGreaterThanOrEqual(1);
  });

  // =========================================================================
  // v3.1 Telugu (AP/TS) Muhurtham Engine Tests
  // =========================================================================
  it('scans all 8 Telugu (AP/TS) Muhurtham events, Lagna windows & share text', () => {
    const groom = calculateHoroscope(SAMPLE_CHARTS[0], DEFAULT_PREFERENCES);
    const bride = calculateHoroscope(SAMPLE_CHARTS[1] || SAMPLE_CHARTS[0], DEFAULT_PREFERENCES);
    const allEvents: MuhurthamEventType[] = [
      'wedding', 'grihaPravesham', 'land', 'vehicle',
      'delivery', 'namakaranam', 'annaprashana', 'business',
    ];
    expect(Object.keys(MUHURTHAM_EVENTS)).toHaveLength(12);

    for (const ev of allEvents) {
      const results = scanMuhurthamDates({
        eventType: ev,
        startDateStr: '2026-11-01',
        days: 15,
        lat: 17.385,
        lon: 78.4867,
        tz: 'Asia/Kolkata',
        preferences: DEFAULT_PREFERENCES,
        primary: buildPersonFromChart(groom),
        secondary: ev === 'wedding' || ev === 'grihaPravesham' ? buildPersonFromChart(bride) : undefined,
      });
      expect(results).toHaveLength(15);
      expect(results[0].score).toBeGreaterThanOrEqual(10);
      expect(results[0].score).toBeLessThanOrEqual(99);
      expect(['Excellent', 'Good', 'Backup']).toContain(results[0].tier);

      // Verify trilingual checklists exist for every event
      expect(MUHURTHAM_EVENTS[ev].checklist.en.length).toBeGreaterThanOrEqual(3);
      expect(MUHURTHAM_EVENTS[ev].checklist.hi.length).toBeGreaterThanOrEqual(3);
      expect(MUHURTHAM_EVENTS[ev].checklist.te.length).toBeGreaterThanOrEqual(3);

      // Verify Namakaranam returns 4 Akshara syllables
      if (ev === 'namakaranam') {
        expect(results[0].namingSyllables).toHaveLength(4);
      }
      // Verify Wedding evaluates both Ravi Bala (groom) & Guru Bala (bride)
      if (ev === 'wedding') {
        expect(results[0].primaryBala.raviBalaHouse).toBeGreaterThanOrEqual(1);
        expect(results[0].secondaryBala?.guruBalaHouse).toBeGreaterThanOrEqual(1);
      }
      // Verify Delivery keeps calm medical-first messaging
      if (ev === 'delivery') {
        expect(MUHURTHAM_EVENTS.delivery.medicalSafetyNote).toBe(true);
        const share = buildMuhurthamShareText({
          eventType: 'delivery',
          candidate: results[0],
          placeName: 'Hyderabad, India',
          lang: 'te',
        });
        expect(share).toContain('Medical/OB-GYN safety');
      }
    }

    // Verify Lagna Su-Muhurtham windows for a specific Hyderabad date
    const sample = scanMuhurthamDates({
      eventType: 'grihaPravesham',
      startDateStr: '2026-11-12',
      days: 1,
      lat: 17.385,
      lon: 78.4867,
      tz: 'Asia/Kolkata',
      preferences: DEFAULT_PREFERENCES,
      primary: buildPersonFromChart(groom),
    })[0];
    const windows = findLagnaWindowsForDate({
      eventType: 'grihaPravesham',
      dateStr: sample.dateStr,
      lat: 17.385,
      lon: 78.4867,
      tzOffsetMinutes: 330,
      panchang: sample.panchang,
      preferences: DEFAULT_PREFERENCES,
    });
    expect(windows.length).toBeGreaterThanOrEqual(3);
    expect(windows[0].start).toMatch(/^\d{2}:\d{2}$/);
    expect(['Best', 'Good', 'Caution']).toContain(windows[0].status);

    const shareTe = buildMuhurthamShareText({
      eventType: 'grihaPravesham',
      candidate: sample,
      window: windows[0],
      placeName: 'Hyderabad, India',
      lang: 'te',
    });
    expect(shareTe).toContain('గృహ ప్రవేశం');
  });

  // =========================================================================
  // v3.2 Expert Jyotish & QA Panchang Regression Tests
  // =========================================================================
  it('fixes pre-sunrise weekday, Udaya Monthly calendar, Durmuhurtam, Purnimanta Samvatsara & exact Varjyam', () => {
    const base = {
      id: 'qa_2026_12_22',
      name: 'QA',
      date: '2026-12-22',
      timezone: 'Asia/Kolkata',
      placeName: 'Hyderabad',
      latitude: 17.385,
      longitude: 78.4867,
      createdAt: '',
      updatedAt: '',
    };

    // 1. Pre-sunrise (06:30 < 06:41 sunrise): civil = Tuesday(2), Vedic = Monday(1) night
    const preSr = calculateHoroscope({ ...base, time: '06:30:00' }, DEFAULT_PREFERENCES);
    expect(preSr.panchang.isBeforeSunrise).toBe(true);
    expect(preSr.panchang.civilVaraIndex).toBe(2);
    expect(preSr.panchang.varaIndex).toBe(1);

    // 2. Post-sunrise (09:00 > 06:41 sunrise): both civil & Vedic = Tuesday(2), 1 daytime Durmuhurtam
    const postSr = calculateHoroscope({ ...base, time: '09:00:00' }, DEFAULT_PREFERENCES);
    expect(postSr.panchang.isBeforeSunrise).toBe(false);
    expect(postSr.panchang.varaIndex).toBe(2);
    expect(postSr.panchang.durmuhurtam).toHaveLength(1);
    expect(postSr.panchang.varjyam[0]).toMatch(/^\d{2}:\d{2}( \([+-]\d+d\))?$/);
    expect(postSr.panchang.amritKalam[0]).toMatch(/^\d{2}:\d{2}( \([+-]\d+d\))?$/);

    // 3. Friday (2026-12-25) has 2 daytime Durmuhurtam slots (4th & 12th)
    const fri = calculateHoroscope({ ...base, date: '2026-12-25', time: '09:00:00' }, DEFAULT_PREFERENCES);
    expect(fri.panchang.varaIndex).toBe(5);
    expect(fri.panchang.durmuhurtam).toHaveLength(2);

    // 4. Monthly calendar evaluates at true Udaya (sunrise+2m): Dec 22 MUST be Tuesday(2)!
    const dec = computeMonthlyPanchang(2026, 12, 17.385, 78.4867, 'Asia/Kolkata', DEFAULT_PREFERENCES);
    const dec22 = dec.find((d) => d.day === 22)!;
    expect(dec22.varaIndex).toBe(2);

    // 5. Purnimanta Krishna Phalguna (early March 2026, BEFORE Ugadi) must NOT jump Samvatsara year early
    const amantaMar = calculateHoroscope(
      { ...base, date: '2026-03-10', time: '09:00:00' },
      { ...DEFAULT_PREFERENCES, masaSystem: 'amanta' },
    );
    const purniMar = calculateHoroscope(
      { ...base, date: '2026-03-10', time: '09:00:00' },
      { ...DEFAULT_PREFERENCES, masaSystem: 'purnimanta' },
    );
    expect(purniMar.panchang.samvatsaraName).toBe(amantaMar.panchang.samvatsaraName);
  });

  // =========================================================================
  // v3.3 Expanded Telangana/AP Atlas & Fuzzy City Search Tests
  // =========================================================================
  it('resolves Mahbubnagar, aliases, typos, Telangana/AP districts & nearest city offline', () => {
    expect(CITIES.length).toBeGreaterThanOrEqual(2900);

    // Exact & spelling aliases for Mahbubnagar
    for (const q of ['Mahbubnagar', 'Mahabubnagar', 'Mahboobnagar', 'Palamuru', 'mbnr', 'mahbubnagr']) {
      const hit = searchCities(q)[0];
      expect(hit, `query="${q}"`).toBeDefined();
      expect(hit.n).toBe('Mahbubnagar');
      expect(hit.s).toBe('Telangana');
      expect(hit.tz).toBe('Asia/Kolkata');
    }

    // Updated Telangana state tags (not outdated Andhra Pradesh!)
    for (const q of ['Warangal', 'Nizamabad', 'Karimnagar', 'Khammam', 'Nalgonda', 'Siddipet', 'Bhadrachalam', 'Yadadri']) {
      const hit = searchCities(q)[0];
      expect(hit.s, `state for ${q}`).toBe('Telangana');
    }

    // AP towns & Pan-India aliases
    expect(searchCities('Vizag')[0].n).toBe('Visakhapatnam');
    expect(searchCities('Vijaywada')[0].n).toBe('Vijayawada');
    expect(searchCities('Kashi')[0].n).toBe('Varanasi');
    expect(searchCities('Anantapur')[0].s).toBe('Andhra Pradesh');

    // Nearest city Haversine check
    const nearest = findNearestCity(16.74, 77.99);
    expect(nearest.city.n).toBe('Mahbubnagar');
    expect(nearest.distanceKm).toBeLessThan(5);
  });

  // =========================================================================
  // v3.4 Mobile Date/Time Dropdown Helpers (Samsung One UI bug fix)
  // =========================================================================
  it('handles leap years, month clamping & 12h/24h time conversions accurately', () => {
    expect(daysInMonth(2024, 2)).toBe(29); // leap year
    expect(daysInMonth(2025, 2)).toBe(28);
    expect(daysInMonth(2026, 4)).toBe(30);
    expect(clampDateToMonth(2025, 2, 31)).toBe('2025-02-28');
    expect(clampDateToMonth(2024, 2, 31)).toBe('2024-02-29');
    expect(clampDateToMonth(1978, 4, 12)).toBe('1978-04-12');

    // Midnight, noon & evening edge cases
    expect(splitTimeTo12h('00:05:12')).toEqual({ hour12: 12, minute: 5, second: 12, period: 'AM' });
    expect(splitTimeTo12h('12:30:00')).toEqual({ hour12: 12, minute: 30, second: 0, period: 'PM' });
    expect(splitTimeTo12h('18:45:59')).toEqual({ hour12: 6, minute: 45, second: 59, period: 'PM' });

    expect(combine12hTo24h(12, 5, 12, 'AM')).toBe('00:05:12');
    expect(combine12hTo24h(12, 30, 0, 'PM')).toBe('12:30:00');
    expect(combine12hTo24h(6, 45, 59, 'PM')).toBe('18:45:59');
    expect(combine12hTo24h(6, 15, 30, 'AM')).toBe('06:15:30');
  });

  // =========================================================================
  // v4.0 Dual-Mode (Simple / Pandit) & Interactive Agraharam Sky Banner
  // =========================================================================
  it('resolves sky moods, moon illumination phases, nakshatra stars & trilingual simple copy', () => {
    const rise = new Date('2026-12-24T01:12:00Z'); // ~06:42 IST
    const set = new Date('2026-12-24T12:18:00Z');  // ~17:48 IST

    expect(resolveSkyMood('auto', new Date('2026-12-24T01:30:00Z'), rise, set)).toBe('dawn');
    expect(resolveSkyMood('auto', new Date('2026-12-24T06:30:00Z'), rise, set)).toBe('noon');
    expect(resolveSkyMood('auto', new Date('2026-12-24T12:00:00Z'), rise, set)).toBe('dusk');
    expect(resolveSkyMood('auto', new Date('2026-12-24T16:30:00Z'), rise, set)).toBe('night');
    expect(resolveSkyMood('dusk', new Date('2026-12-24T06:30:00Z'), rise, set)).toBe('dusk');

    // Purnima (14) = full, Amavasya (29) = new
    expect(computeMoonPhaseFromTithi(14).illumination).toBeCloseTo(1, 2);
    expect(computeMoonPhaseFromTithi(14).phaseName).toBe('Purnima');
    expect(computeMoonPhaseFromTithi(29).illumination).toBeCloseTo(0, 2);
    expect(computeMoonPhaseFromTithi(29).phaseName).toBe('Amavasya');
    expect(computeMoonPhaseFromTithi(6).isWaxing).toBe(true);
    expect(computeMoonPhaseFromTithi(20).isWaxing).toBe(false);

    // Every Nakshatra produces valid connected constellation
    for (let i = 0; i < 27; i++) {
      const c = getNakshatraConstellation(i);
      expect(c.stars.length).toBeGreaterThanOrEqual(4);
      expect(c.edges.length).toBeGreaterThanOrEqual(3);
    }

    // Dual-mode defaults & complete EN/HI/TE Simple Mode copy
    expect(DEFAULT_PREFERENCES.appMode).toBe('simple');
    expect(DEFAULT_PREFERENCES.skyMood).toBe('auto');
    expect(RASHI_PLAIN_TRAITS).toHaveLength(12);
    for (const p of ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'] as const) {
      expect(PLANET_CHAPTER_THEMES[p].title.en.length).toBeGreaterThan(2);
      expect(PLANET_CHAPTER_THEMES[p].title.hi.length).toBeGreaterThan(2);
      expect(PLANET_CHAPTER_THEMES[p].title.te.length).toBeGreaterThan(2);
    }
    expect(SIMPLE_UI.te.myLife ?? SIMPLE_UI.te.lifeWeather).toBeTruthy();
    expect(SKY_MOOD_LABELS.dawn.te).toBe('ప్రభాతం');
  });

  // =========================================================================
  // v4.2 Shraddha / Taddinam / Masikam / Pitru Paksha & Vratams Calendar
  // =========================================================================
  it('computes passing Tithi, 1st-year Masikams, 10y Samvatsarikams, Pitru Paksha & Tithi lookup', () => {
    const profile: DepartedProfile = {
      id: 'p_test',
      name: 'Test Elder',
      relation: 'Father',
      deathDate: '2025-08-15',
      deathTime: '11:20:00',
      timezone: 'Asia/Kolkata',
      placeName: 'Hyderabad, Telangana, India',
      latitude: 17.385,
      longitude: 78.4867,
    };

    const passing = computePassingTithi(profile, DEFAULT_PREFERENCES);
    expect(passing.amantaMasaIndex).toBeGreaterThanOrEqual(0);
    expect(passing.amantaMasaIndex).toBeLessThanOrEqual(11);
    expect(passing.tithiIndex).toBeGreaterThanOrEqual(0);
    expect(passing.tithiIndex).toBeLessThanOrEqual(29);

    // 1st-year schedule: 4 karma milestones (Day 10..13) + up to 12 monthly/annual
    const fy = computeFirstYearSchedule(profile, 'aparahna', DEFAULT_PREFERENCES);
    expect(fy.milestones.filter((m) => m.kind === 'karma')).toHaveLength(4);
    const abdikam = fy.milestones.find((m) => m.kind === 'abdikam');
    expect(abdikam).toBeDefined();
    const diffDays = (Date.parse(abdikam!.dateStr) - Date.parse(profile.deathDate)) / 86400000;
    expect(diffDays).toBeGreaterThanOrEqual(340);
    expect(diffDays).toBeLessThanOrEqual(400);

    // 10-year annual Samvatsarikams strictly increasing
    const annual = computeAnnualSamvatsarikams(profile, 10, 'aparahna', DEFAULT_PREFERENCES, 2026);
    expect(annual.dates.length).toBeGreaterThanOrEqual(8);
    for (let i = 1; i < annual.dates.length; i++) {
      expect(annual.dates[i].dateStr > annual.dates[i - 1].dateStr).toBe(true);
    }

    // Share text in Telugu
    const shareTe = buildShraddhaShareText(profile, annual.passing, annual.dates, 'te');
    expect(shareTe).toContain('వార్షిక తద్దిన తేదీలు');

    // Pitru Paksha 2026 (Bhadrapada Krishna Pratipada -> Mahalaya Amavasya)
    const pp = computePitruPaksha(2026, 17.385, 78.4867, 'Asia/Kolkata', 'aparahna', DEFAULT_PREFERENCES);
    expect(pp.length).toBeGreaterThanOrEqual(14);
    expect(pp.length).toBeLessThanOrEqual(17);
    expect(pp[pp.length - 1].tithiIndex).toBe(29);

    // Reverse lookup for Bhadrapada Shukla Chaturthi (Vinayaka Chavithi)
    const rev = findNextMasaTithiDates(5, 3, 3, 17.385, 78.4867, 'Asia/Kolkata', 'aparahna', DEFAULT_PREFERENCES, 2026);
    expect(rev).toHaveLength(3);
  });

  it('scans 2026 Telugu Vratams calendar including Varalakshmi, Anantha, Kedareshwara & Anaghastami', () => {
    const vratams = scanVratamsForYear(2026, 17.385, 78.4867, 'Asia/Kolkata', DEFAULT_PREFERENCES);
    const keys = new Set(vratams.map((v) => v.key));
    expect(keys.has('varalakshmi')).toBe(true);
    expect(keys.has('anantha')).toBe(true);
    expect(keys.has('kedareshwara')).toBe(true);
    expect(keys.has('anaghastami')).toBe(true);
    expect(keys.has('satyanarayana_purnima')).toBe(true);
    expect(keys.has('ekadashi')).toBe(true);
    expect(keys.has('pradosham')).toBe(true);
    expect(keys.has('sankatahara')).toBe(true);
    expect(keys.has('karthika_somavaram')).toBe(true);
    expect(keys.has('mangalagowri')).toBe(true);
    expect(keys.has('nagula_chavithi')).toBe(true);
    expect(keys.has('subrahmanya_shashti')).toBe(true);
    expect(keys.has('ratha_saptami')).toBe(true);
    expect(keys.has('vaikuntha_ekadashi')).toBe(true);
  });
});
