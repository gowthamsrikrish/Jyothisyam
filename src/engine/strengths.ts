import {
  AshtakavargaData,
  BhavaBalaRow,
  HouseCusp,
  PlanetId,
  PlanetPosition,
  SevenPlanetId,
  ShadbalaRow,
  SignIndex,
  VargaChart,
  VargaCode,
  VimshopakaRow,
} from './types';
import {
  DEEP_EXALTATION_LON,
  SEVEN_PLANETS,
  SIGN_LORDS,
  degInSign,
  getCompoundDignity,
  houseFrom,
  norm180,
  norm360,
} from './constants';

// Classical required Rupas for Shadbala (BPHS)
const REQUIRED_RUPAS: Record<SevenPlanetId, number> = {
  Sun: 5.0,
  Moon: 6.0,
  Mars: 5.0,
  Mercury: 7.0,
  Jupiter: 6.5,
  Venus: 5.5,
  Saturn: 5.0,
};

// Naisargika Bala (Natural Strength) in Virupas
const NAISARGIKA_BALA: Record<SevenPlanetId, number> = {
  Sun: 60.0,
  Moon: 51.43,
  Venus: 42.86,
  Jupiter: 34.29,
  Mercury: 25.71,
  Mars: 17.14,
  Saturn: 8.57,
};

// Directional strength (Dig Bala) zero-power house (1..12)
const DIG_ZERO_HOUSE: Record<SevenPlanetId, number> = {
  Sun: 4,
  Mars: 4,
  Jupiter: 7,
  Mercury: 7,
  Moon: 10,
  Venus: 10,
  Saturn: 1,
};

// Dignity points for Saptavargaja Bala (BPHS)
function dignityVirupas(dignity: string): number {
  switch (dignity) {
    case 'Exalted':
    case 'Moolatrikona':
      return 45;
    case 'Own':
      return 30;
    case 'GreatFriend':
      return 22.5;
    case 'Friend':
      return 15;
    case 'Neutral':
      return 7.5;
    case 'Enemy':
      return 3.75;
    case 'GreatEnemy':
    case 'Debilitated':
      return 1.875;
    default:
      return 7.5;
  }
}

// Parashari Drishti (aspect strength 0..60 virupas) based on arc angle 0..360
function aspectStrength(planet: SevenPlanetId, angle: number): number {
  const a = norm360(angle);
  let base = 0;
  if (a >= 30 && a < 60) base = (a - 30) / 2;
  else if (a >= 60 && a < 90) base = (a - 60) + 15;
  else if (a >= 90 && a < 120) base = 45 - (a - 90) / 2;
  else if (a >= 120 && a < 150) base = 30 - (a - 120);
  else if (a >= 150 && a <= 180) base = (a - 150) * 2;
  else if (a > 180 && a <= 300) base = (300 - a) / 2;

  // Special full aspects
  if (planet === 'Mars' && ((a >= 90 && a <= 120) || (a >= 210 && a <= 240))) base = Math.max(base, 60);
  if (planet === 'Jupiter' && ((a >= 120 && a <= 150) || (a >= 240 && a <= 270))) base = Math.max(base, 60);
  if (planet === 'Saturn' && ((a >= 60 && a <= 90) || (a >= 270 && a <= 300))) base = Math.max(base, 60);

  return Math.max(0, Math.min(60, base));
}

const SAPTAVARGA_CODES: VargaCode[] = ['D1', 'D2', 'D3', 'D7', 'D9', 'D12', 'D30'];

/**
 * Computes full classical 6-fold Shadbala (Virupas, Rupas, Ratios, Ishta/Kashta Phala).
 */
export function computeShadbala(
  utcDate: Date,
  lagnaLon: number,
  houses: HouseCusp[],
  planets: Record<PlanetId, PlanetPosition>,
  vargas: Record<VargaCode, VargaChart>,
  isDayBirth: boolean,
  sunriseUTC: Date | null,
  sunsetUTC: Date | null,
  varaLord: SevenPlanetId,
): ShadbalaRow[] {
  const moonSunDist = Math.abs(norm180(planets.Moon.siderealLon - planets.Sun.siderealLon));
  const isWaxing = norm360(planets.Moon.siderealLon - planets.Sun.siderealLon) < 180;
  const pakshaRaw = (moonSunDist / 180) * 60;
  const hasSolarBounds = sunriseUTC !== null && sunsetUTC !== null;

  // True unequal planetary Hora (day ÷ 12 from sunrise, night ÷ 12 from sunset)
  let horaIdx = 0;
  let tribhagaLord: SevenPlanetId = isDayBirth ? 'Sun' : 'Moon';
  if (hasSolarBounds) {
    const dayLenMs = Math.max(3600000, sunsetUTC.getTime() - sunriseUTC.getTime());
    const nightLenMs = Math.max(3600000, 86400000 - dayLenMs);
    const sinceSunriseMs = utcDate.getTime() - sunriseUTC.getTime();
    if (isDayBirth) {
      horaIdx = Math.min(11, Math.max(0, Math.floor((sinceSunriseMs / dayLenMs) * 12)));
    } else {
      const sinceSunsetMs = sinceSunriseMs >= dayLenMs ? sinceSunriseMs - dayLenMs : sinceSunriseMs + nightLenMs;
      horaIdx = 12 + Math.min(11, Math.max(0, Math.floor((sinceSunsetMs / nightLenMs) * 12)));
    }
    const dayLen = dayLenMs / 3600000;
    const nightLen = nightLenMs / 3600000;
    if (isDayBirth) {
      const p = (sinceSunriseMs / 3600000) / dayLen;
      tribhagaLord = p < 1 / 3 ? 'Mercury' : p < 2 / 3 ? 'Sun' : 'Saturn';
    } else {
      const nHours = sinceSunriseMs >= dayLenMs ? (sinceSunriseMs - dayLenMs) / 3600000 : (sinceSunriseMs + nightLenMs) / 3600000;
      const p = Math.max(0, Math.min(1, nHours / nightLen));
      tribhagaLord = p < 1 / 3 ? 'Moon' : p < 2 / 3 ? 'Venus' : 'Mars';
    }
  } else {
    horaIdx = (isDayBirth ? 0 : 12) + Math.min(11, Math.floor((utcDate.getUTCHours() % 24) / 2));
  }
  const chaldean: SevenPlanetId[] = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars'];
  const dayLordStart = chaldean.indexOf(varaLord);
  const horaLord = chaldean[(dayLordStart + horaIdx) % 7];

  // Abda (Year) & Masa (Month) lords from Ahargana-aligned weekday cycle (BPHS Ch. 27)
  const yearStartUtc = Date.UTC(utcDate.getUTCFullYear(), 0, 1);
  const monthStartUtc = Date.UTC(utcDate.getUTCFullYear(), utcDate.getUTCMonth(), 1);
  const abdaLord = (['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as SevenPlanetId[])[new Date(yearStartUtc).getUTCDay()];
  const masaLord = (['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as SevenPlanetId[])[new Date(monthStartUtc).getUTCDay()];

  // Unified Mercury benefic/malefic association (BPHS: benefic unless conjunct ONLY malefics)
  const maleficsSet = new Set<PlanetId>(['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu']);
  const mercCo = (['Sun', 'Moon', 'Mars', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'] as PlanetId[]).filter(
    (op) => planets[op].sign === planets.Mercury.sign,
  );
  const isMercuryBenefic = mercCo.length === 0 || mercCo.some((op) => !maleficsSet.has(op) && (op !== 'Moon' || isWaxing));

  const allSigns = {} as Record<SevenPlanetId, SignIndex>;
  for (const p of SEVEN_PLANETS) allSigns[p] = planets[p].sign;

  const rows: ShadbalaRow[] = SEVEN_PLANETS.map((p) => {
    const pos = planets[p];

    // 1. Sthana Bala
    const deepEx = DEEP_EXALTATION_LON[p];
    const deepDeb = norm360(deepEx + 180);
    const arcFromDeb = Math.abs(norm180(pos.siderealLon - deepDeb));
    const uchcha = (arcFromDeb / 180) * 60;

    let saptavargaja = 0;
    for (const vc of SAPTAVARGA_CODES) {
      const vSign = vargas[vc].planets[p].sign;
      const vDeg = vargas[vc].planets[p].deg;
      const vSigns = {} as Record<SevenPlanetId, SignIndex>;
      for (const sp of SEVEN_PLANETS) vSigns[sp] = vargas[vc].planets[sp].sign;
      const vDig = getCompoundDignity(p, vSign, vDeg, vSigns);
      saptavargaja += dignityVirupas(vDig);
    }

    const rOdd = pos.sign % 2 === 0;
    const nOdd = pos.navamshaSign % 2 === 0;
    const likesOdd = !(p === 'Moon' || p === 'Venus');
    const ojayugma = (rOdd === likesOdd ? 15 : 0) + (nOdd === likesOdd ? 15 : 0);

    const h = pos.house;
    const kendradi = [1, 4, 7, 10].includes(h) ? 60 : [2, 5, 8, 11].includes(h) ? 30 : 15;

    const drekPart = Math.floor(pos.degreeInSign / 10); // 0, 1, 2
    const maleP = p === 'Sun' || p === 'Mars' || p === 'Jupiter';
    const femP = p === 'Moon' || p === 'Venus';
    const drekkana =
      (maleP && drekPart === 0) || (!maleP && !femP && drekPart === 1) || (femP && drekPart === 2)
        ? 15
        : 0;

    const sthanaTotal = uchcha + saptavargaja + ojayugma + kendradi + drekkana;

    // 2. Dig Bala
    const zeroLon = houses[DIG_ZERO_HOUSE[p] - 1]?.midLon ?? norm360(lagnaLon + (DIG_ZERO_HOUSE[p] - 1) * 30);
    const dig = (Math.abs(norm180(pos.siderealLon - zeroLon)) / 180) * 60;

    // 3. Kala Bala (neutral 30 for Natonnata when polar day/night omits sunrise/sunset bounds)
    let dayScore = 30;
    if (hasSolarBounds) {
      const midDay = (sunriseUTC.getTime() + sunsetUTC.getTime()) / 2;
      const hrsFromNoon = Math.abs(utcDate.getTime() - midDay) / 3600000;
      dayScore = Math.max(0, 60 - (hrsFromNoon / 12) * 60);
    }
    const natonnata =
      p === 'Mercury'
        ? 60
        : p === 'Sun' || p === 'Jupiter' || p === 'Venus'
          ? dayScore
          : 60 - dayScore;

    const isBen =
      p === 'Jupiter' ||
      p === 'Venus' ||
      (p === 'Moon' && isWaxing) ||
      (p === 'Mercury' && isMercuryBenefic);
    // BPHS Ch. 27: Moon's Paksha Bala is DOUBLED (max 120 Virupas)
    const paksha = p === 'Moon' ? pakshaRaw * 2 : isBen ? pakshaRaw : 60 - pakshaRaw;

    // BPHS Ch. 27: Jupiter ALWAYS receives 60 Virupas of Tribhaga Bala!
    const tribhaga = p === 'Jupiter' || p === tribhagaLord ? 60 : 0;
    const abdaMasaDinaHora =
      (p === abdaLord ? 15 : 0) +
      (p === masaLord ? 30 : 0) +
      (p === varaLord ? 45 : 0) +
      (p === horaLord ? 60 : 0);

    // Ayana Bala from declination
    const dec = pos.declination;
    let ayana = 30;
    if (p === 'Sun' || p === 'Mars' || p === 'Jupiter' || p === 'Venus') {
      ayana = ((24 + dec) / 48) * 60;
    } else if (p === 'Moon' || p === 'Saturn') {
      ayana = ((24 - dec) / 48) * 60;
    } else {
      ayana = ((24 + Math.abs(dec)) / 48) * 60;
    }
    ayana = Math.max(0, Math.min(60, ayana));
    // Classical Graha Yuddha winner (Venus always wins per Surya Siddhanta brightness rule, else higher latitude)
    let yuddha = 0;
    if (pos.inPlanetaryWarWith) {
      const opp = pos.inPlanetaryWarWith;
      const iWin =
        p === 'Venus' ? true : opp === 'Venus' ? false : pos.latitude >= planets[opp].latitude;
      yuddha = iWin ? 20 : -20;
    }

    const kalaTotal = natonnata + paksha + tribhaga + abdaMasaDinaHora + ayana + yuddha;

    // 4. Chesta Bala (simplified classical motional strength)
    let chesta = 30;
    if (p === 'Sun') chesta = ayana;
    else if (p === 'Moon') chesta = pakshaRaw;
    else {
      if (pos.isRetrograde) chesta = 60;
      else if (Math.abs(pos.speed) < 0.08) chesta = 50;
      else {
        const sunDist = Math.abs(norm180(pos.siderealLon - planets.Sun.siderealLon));
        chesta = Math.min(60, (sunDist / 180) * 60);
      }
    }

    // 5. Naisargika Bala
    const naisargika = NAISARGIKA_BALA[p];

    // 6. Drik Bala
    let drikSum = 0;
    for (const other of SEVEN_PLANETS) {
      if (other === p) continue;
      const angle = norm360(pos.siderealLon - planets[other].siderealLon);
      const str = aspectStrength(other, angle);
      const otherBen =
        other === 'Jupiter' ||
        other === 'Venus' ||
        (other === 'Moon' && isWaxing) ||
        (other === 'Mercury' && isMercuryBenefic);
      drikSum += otherBen ? str / 4 : -str / 4;
    }

    const totalVirupas = sthanaTotal + dig + kalaTotal + chesta + naisargika + drikSum;
    const totalRupas = totalVirupas / 60;
    const req = REQUIRED_RUPAS[p];
    const ratio = totalRupas / req;

    const ishtaPhala = Math.sqrt(Math.max(0, uchcha * chesta));
    const kashtaPhala = Math.sqrt(Math.max(0, (60 - uchcha) * (60 - chesta)));

    return {
      planet: p,
      sthana: {
        uchcha: round1(uchcha),
        saptavargaja: round1(saptavargaja),
        ojayugma: round1(ojayugma),
        kendradi: round1(kendradi),
        drekkana: round1(drekkana),
        total: round1(sthanaTotal),
      },
      dig: round1(dig),
      kala: {
        natonnata: round1(natonnata),
        paksha: round1(paksha),
        tribhaga: round1(tribhaga),
        abdaMasaDinaHora: round1(abdaMasaDinaHora),
        ayana: round1(ayana),
        yuddha: round1(yuddha),
        total: round1(kalaTotal),
      },
      chesta: round1(chesta),
      naisargika: round1(naisargika),
      drik: round1(drikSum),
      totalVirupas: round1(totalVirupas),
      totalRupas: round2(totalRupas),
      requiredRupas: req,
      ratio: round2(ratio),
      isStrong: ratio >= 1.0,
      rank: 0,
      ishtaPhala: round1(ishtaPhala),
      kashtaPhala: round1(kashtaPhala),
    };
  });

  // Assign ranks by totalVirupas desc
  const sorted = [...rows].sort((a, b) => b.totalVirupas - a.totalVirupas);
  sorted.forEach((r, idx) => {
    const orig = rows.find((x) => x.planet === r.planet)!;
    orig.rank = idx + 1;
  });

  return rows;
}

/**
 * Bhava Bala (strength of all 12 houses)
 */
export function computeBhavaBala(
  houses: HouseCusp[],
  planets: Record<PlanetId, PlanetPosition>,
  shadbala: ShadbalaRow[],
): BhavaBalaRow[] {
  const sMap = new Map(shadbala.map((r) => [r.planet, r.totalVirupas]));
  const rows: BhavaBalaRow[] = houses.map((hc) => {
    const lord = hc.lord;
    const bhavadhipati = sMap.get(lord) ?? 300;
    // Simplified Bhava Dig Bala by sign nature
    const bhavDig = [1, 4, 7, 10].includes(hc.house) ? 60 : [2, 5, 8, 11].includes(hc.house) ? 30 : 15;
    let bhavDrishti = 0;
    for (const p of SEVEN_PLANETS) {
      const ang = norm360(hc.midLon - planets[p].siderealLon);
      const str = aspectStrength(p, ang);
      const isBen = p === 'Jupiter' || p === 'Venus' || p === 'Moon' || p === 'Mercury';
      bhavDrishti += isBen ? str / 4 : -str / 4;
    }
    const total = bhavadhipati + bhavDig + bhavDrishti;
    return {
      house: hc.house,
      sign: hc.sign,
      lord,
      bhavadhipati: round1(bhavadhipati),
      bhavDig: round1(bhavDig),
      bhavDrishti: round1(bhavDrishti),
      totalVirupas: round1(total),
      totalRupas: round2(total / 60),
      rank: 0,
    };
  });

  const sorted = [...rows].sort((a, b) => b.totalVirupas - a.totalVirupas);
  sorted.forEach((r, idx) => {
    rows.find((x) => x.house === r.house)!.rank = idx + 1;
  });
  return rows;
}

/**
 * Vimshopaka Bala (20-point weighted dignity score across Varga groups)
 */
const VIM_WEIGHTS: Record<'shadvarga' | 'saptavarga' | 'dashavarga' | 'shodashavarga', Array<[VargaCode, number]>> = {
  shadvarga: [['D1', 6], ['D2', 2], ['D3', 4], ['D9', 5], ['D12', 2], ['D30', 1]],
  saptavarga: [['D1', 5], ['D2', 2], ['D3', 3], ['D7', 2.5], ['D9', 4.5], ['D12', 2], ['D30', 1]],
  dashavarga: [['D1', 3], ['D2', 1.5], ['D3', 1.5], ['D7', 1.5], ['D9', 1.5], ['D10', 1.5], ['D12', 1.5], ['D16', 1.5], ['D30', 1.5], ['D60', 5]],
  shodashavarga: [
    ['D1', 3.5], ['D2', 1], ['D3', 1], ['D4', 0.5], ['D7', 0.5], ['D9', 3], ['D10', 0.5], ['D12', 0.5],
    ['D16', 2], ['D20', 0.5], ['D24', 0.5], ['D27', 0.5], ['D30', 1], ['D40', 0.5], ['D45', 0.5], ['D60', 4],
  ],
};

function vimScoreForDignity(dig: string): number {
  switch (dig) {
    case 'Exalted':
    case 'Moolatrikona':
    case 'Own':
      return 20;
    case 'GreatFriend':
      return 18;
    case 'Friend':
      return 15;
    case 'Neutral':
      return 10;
    case 'Enemy':
      return 7;
    case 'GreatEnemy':
      return 5;
    case 'Debilitated':
      return 2;
    default:
      return 10;
  }
}

export function computeVimshopaka(vargas: Record<VargaCode, VargaChart>): VimshopakaRow[] {
  return SEVEN_PLANETS.map((p) => {
    const scoreFor = (group: keyof typeof VIM_WEIGHTS) => {
      let sum = 0;
      for (const [vc, w] of VIM_WEIGHTS[group]) {
        const vSigns = {} as Record<SevenPlanetId, SignIndex>;
        for (const sp of SEVEN_PLANETS) vSigns[sp] = vargas[vc].planets[sp].sign;
        const dig = getCompoundDignity(p, vargas[vc].planets[p].sign, vargas[vc].planets[p].deg, vSigns);
        sum += (vimScoreForDignity(dig) * w) / 20;
      }
      return round2(sum);
    };
    return {
      planet: p,
      shadvarga: scoreFor('shadvarga'),
      saptavarga: scoreFor('saptavarga'),
      dashavarga: scoreFor('dashavarga'),
      shodashavarga: scoreFor('shodashavarga'),
    };
  });
}

// =========================================================================
// ASHTAKAVARGA (Classical Parashari Bindu tables, sum = 337 EXACT)
// Contributors order: [Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Lagna]
// Houses are 1-based offsets from each contributor's sign
// =========================================================================
const AV_RULES: Record<SevenPlanetId, Record<SevenPlanetId | 'Lagna', readonly number[]>> = {
  Sun: {
    Sun:     [1, 2, 4, 7, 8, 9, 10, 11],
    Moon:    [3, 6, 10, 11],
    Mars:    [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [3, 5, 6, 9, 10, 11, 12],
    Jupiter: [5, 6, 9, 11],
    Venus:   [6, 7, 12],
    Saturn:  [1, 2, 4, 7, 8, 9, 10, 11],
    Lagna:   [3, 4, 6, 10, 11, 12],
  }, // 8+4+8+7+4+3+8+6 = 48
  Moon: {
    Sun:     [3, 6, 7, 8, 10, 11],
    Moon:    [1, 3, 6, 7, 10, 11],
    Mars:    [2, 3, 5, 6, 9, 10, 11],
    Mercury: [1, 3, 4, 5, 7, 8, 10, 11],
    Jupiter: [1, 4, 7, 8, 10, 11, 12],
    Venus:   [3, 4, 5, 7, 9, 10, 11],
    Saturn:  [3, 5, 6, 11],
    Lagna:   [3, 6, 10, 11],
  }, // 6+6+7+8+7+7+4+4 = 49
  Mars: {
    Sun:     [3, 5, 6, 10, 11],
    Moon:    [3, 6, 11],
    Mars:    [1, 2, 4, 7, 8, 10, 11],
    Mercury: [3, 5, 6, 11],
    Jupiter: [6, 10, 11, 12],
    Venus:   [6, 8, 11, 12],
    Saturn:  [1, 4, 7, 8, 9, 10, 11],
    Lagna:   [1, 3, 6, 10, 11],
  }, // 5+3+7+4+4+4+7+5 = 39
  Mercury: {
    Sun:     [5, 6, 9, 11, 12],
    Moon:    [2, 4, 6, 8, 10, 11],
    Mars:    [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [1, 3, 5, 6, 9, 10, 11, 12],
    Jupiter: [6, 8, 11, 12],
    Venus:   [1, 2, 3, 4, 5, 8, 9, 11],
    Saturn:  [1, 2, 4, 7, 8, 9, 10, 11],
    Lagna:   [1, 2, 4, 6, 8, 10, 11],
  }, // 5+6+8+8+4+8+8+7 = 54
  Jupiter: {
    Sun:     [1, 2, 3, 4, 7, 8, 9, 10, 11],
    Moon:    [2, 5, 7, 9, 11],
    Mars:    [1, 2, 4, 7, 8, 10, 11],
    Mercury: [1, 2, 4, 5, 6, 9, 10, 11],
    Jupiter: [1, 2, 3, 4, 7, 8, 10, 11],
    Venus:   [2, 5, 6, 9, 10, 11],
    Saturn:  [3, 5, 6, 12],
    Lagna:   [1, 2, 4, 5, 6, 7, 9, 10, 11],
  }, // 9+5+7+8+8+6+4+9 = 56
  Venus: {
    Sun:     [8, 11, 12],
    Moon:    [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Mars:    [3, 5, 6, 9, 11, 12],
    Mercury: [3, 5, 6, 9, 11],
    Jupiter: [5, 8, 9, 10, 11],
    Venus:   [1, 2, 3, 4, 5, 8, 9, 10, 11],
    Saturn:  [3, 4, 5, 8, 9, 10, 11],
    Lagna:   [1, 2, 3, 4, 5, 8, 9, 11],
  }, // 3+9+6+5+5+9+7+8 = 52
  Saturn: {
    Sun:     [1, 2, 4, 7, 8, 10, 11],
    Moon:    [3, 6, 11],
    Mars:    [3, 5, 6, 10, 11, 12],
    Mercury: [6, 8, 9, 10, 11, 12],
    Jupiter: [5, 6, 11, 12],
    Venus:   [6, 11, 12],
    Saturn:  [3, 5, 6, 11],
    Lagna:   [1, 3, 4, 6, 10, 11],
  }, // 7+3+6+6+4+3+4+6 = 39
}; // TOTAL: 48 + 49 + 39 + 54 + 56 + 52 + 39 = 337 EXACT!

const LAGNA_AV_RULES: Record<SevenPlanetId | 'Lagna', readonly number[]> = {
  Sun:     [3, 4, 6, 10, 11, 12],
  Moon:    [3, 6, 10, 11, 12],
  Mars:    [1, 3, 6, 10, 11],
  Mercury: [1, 2, 4, 6, 8, 10, 11],
  Jupiter: [1, 2, 4, 5, 6, 7, 9, 10, 11],
  Venus:   [1, 2, 3, 4, 5, 8, 9],
  Saturn:  [1, 3, 4, 6, 10, 11],
  Lagna:   [3, 6, 10, 11],
};

function trikonaShodhana(arr: number[]): number[] {
  const out = [...arr];
  for (let i = 0; i < 4; i++) {
    const a = i, b = i + 4, c = i + 8;
    const min = Math.min(out[a], out[b], out[c]);
    out[a] -= min;
    out[b] -= min;
    out[c] -= min;
  }
  return out;
}

function ekadhipatyaShodhana(arr: number[], occupied: boolean[]): number[] {
  const out = [...arr];
  const pairs: Array<[number, number]> = [
    [0, 7],   // Mars: Ar, Sc
    [1, 6],   // Venus: Ta, Li
    [2, 5],   // Mercury: Ge, Vi
    [8, 11],  // Jupiter: Sg, Pi
    [9, 10],  // Saturn: Cp, Aq
  ];
  for (const [s1, s2] of pairs) {
    if (occupied[s1] && occupied[s2]) continue;
    if (out[s1] === 0 && out[s2] === 0) continue;
    if (!occupied[s1] && !occupied[s2]) {
      const min = Math.min(out[s1], out[s2]);
      out[s1] = out[s1] === out[s2] ? 0 : out[s1] - min;
      out[s2] = out[s1] === 0 && out[s2] === min ? 0 : out[s2] - min;
    } else if (occupied[s1] && !occupied[s2]) {
      out[s2] = out[s2] >= out[s1] ? out[s2] - out[s1] : 0;
    } else if (!occupied[s1] && occupied[s2]) {
      out[s1] = out[s1] >= out[s2] ? out[s1] - out[s2] : 0;
    }
  }
  return out;
}

export function computeAshtakavarga(
  lagnaSign: SignIndex,
  planets: Record<PlanetId, PlanetPosition>,
): AshtakavargaData {
  const contributors: Array<SevenPlanetId | 'Lagna'> = [...SEVEN_PLANETS, 'Lagna'];
  const contribSign: Record<SevenPlanetId | 'Lagna', SignIndex> = {
    Sun: planets.Sun.sign,
    Moon: planets.Moon.sign,
    Mars: planets.Mars.sign,
    Mercury: planets.Mercury.sign,
    Jupiter: planets.Jupiter.sign,
    Venus: planets.Venus.sign,
    Saturn: planets.Saturn.sign,
    Lagna: lagnaSign,
  };

  const bav = {} as Record<SevenPlanetId, number[]>;
  const prastara = {} as Record<SevenPlanetId, number[][]>;
  const sav = new Array(12).fill(0);

  for (const p of SEVEN_PLANETS) {
    const row = new Array(12).fill(0);
    const pGrid: number[][] = [];
    for (const c of contributors) {
      const cRow = new Array(12).fill(0);
      const baseSign = contribSign[c];
      for (const h of AV_RULES[p][c]) {
        const s = (baseSign + h - 1) % 12;
        cRow[s] = 1;
        row[s] += 1;
      }
      pGrid.push(cRow);
    }
    bav[p] = row;
    prastara[p] = pGrid;
    for (let s = 0; s < 12; s++) sav[s] += row[s];
  }

  const lagnaBav = new Array(12).fill(0);
  for (const c of contributors) {
    const baseSign = contribSign[c];
    for (const h of LAGNA_AV_RULES[c]) {
      lagnaBav[(baseSign + h - 1) % 12] += 1;
    }
  }

  const occupied = new Array(12).fill(false);
  for (const p of SEVEN_PLANETS) occupied[planets[p].sign] = true;

  const savTrikona = trikonaShodhana(sav);
  const savEkadhipatya = ekadhipatyaShodhana(savTrikona, occupied);
  const sarvaTotal = sav.reduce((a, b) => a + b, 0);

  return { bav, lagnaBav, sav, savTrikona, savEkadhipatya, prastara, sarvaTotal };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
