import { PlanetId, PlanetPosition, SevenPlanetId, SignIndex, SpecialPoint } from './types';
import { degInSign, getNakshatraLord, houseFrom, norm360, signOf } from './constants';

const DAY_GULIKA_PART: readonly number[] = [6, 5, 4, 3, 2, 1, 0]; // Sun..Sat 0-based octant
const NIGHT_GULIKA_PART: readonly number[] = [2, 1, 0, 6, 5, 4, 3];

// Kala, Mrityu, Ardhaprahara, Yamaghantaka octants (Daytime & Nighttime tables per BPHS Ch. 3)
// Night octants start from the 5th lord from weekday lord
const DAY_KALA   = [0, 6, 5, 4, 3, 2, 1];
const NIGHT_KALA = [3, 2, 1, 0, 6, 5, 4];
const DAY_MRITYU   = [1, 0, 6, 5, 4, 3, 2];
const NIGHT_MRITYU = [4, 3, 2, 1, 0, 6, 5];
const DAY_ARDHA   = [2, 1, 0, 6, 5, 4, 3];
const NIGHT_ARDHA = [5, 4, 3, 2, 1, 0, 6];
const DAY_YAMA   = [3, 2, 1, 0, 6, 5, 4];
const NIGHT_YAMA = [6, 5, 4, 3, 2, 1, 0];

function makePoint(
  key: string,
  label: string,
  category: SpecialPoint['category'],
  sidLon: number,
  lagnaSign: SignIndex,
  description: string,
): SpecialPoint {
  const lon = norm360(sidLon);
  const sign = signOf(lon);
  const nakIdx = Math.floor(lon / (360 / 27)) % 27;
  const nakPada = Math.floor((lon % (360 / 27)) / (360 / 108)) + 1;
  return {
    key,
    label,
    category,
    siderealLon: lon,
    sign,
    degreeInSign: degInSign(lon),
    house: houseFrom(sign, lagnaSign),
    nakshatraIndex: nakIdx,
    nakshatraPada: nakPada,
    description,
  };
}

/**
 * Computes Special Lagnas, Upagrahas, Sphutas, and Prarabdha Graha.
 */
export function computeSpecialPoints(
  utcDate: Date,
  lagnaLon: number,
  lagnaSign: SignIndex,
  planets: Record<PlanetId, PlanetPosition>,
  sunriseUTC: Date | null,
  sunsetUTC: Date | null,
  isDayBirth: boolean,
  varaIndex: number,
  getAscAt: (date: Date) => number,
  sunriseSunSidLon?: number,
): {
  points: SpecialPoint[];
  prarabdhaGraha: { lord: PlanetId; nakshatraIndex: number; house: number; sign: SignIndex };
} {
  const sunLon = planets.Sun.siderealLon;
  // Classical BPHS rule: HL, GL, BL & Pranapada progress from Sun's longitude AT SUNRISE
  const baseSunAtSunrise = typeof sunriseSunSidLon === 'number' ? sunriseSunSidLon : sunLon;
  const moonLon = planets.Moon.siderealLon;
  const jupLon = planets.Jupiter.siderealLon;
  const venLon = planets.Venus.siderealLon;
  const marLon = planets.Mars.siderealLon;
  const satLon = planets.Saturn.siderealLon;
  const rahLon = planets.Rahu.siderealLon;

  const points: SpecialPoint[] = [];

  const hasSolar = sunriseUTC !== null && sunsetUTC !== null;

  // ----- 1. Special Lagnas (from Sun at SUNRISE per BPHS Ch. 5; Indu Lagna is solar-independent) -----
  if (hasSolar) {
    const minsSinceSunrise =
      (utcDate.getTime() - sunriseUTC.getTime()) / 60000;
    const posMins = minsSinceSunrise >= 0 ? minsSinceSunrise : minsSinceSunrise + 1440;
    const horaLagna = norm360(baseSunAtSunrise + (posMins / 60) * 30);
    const ghatiLagna = norm360(baseSunAtSunrise + (posMins / 24) * 30);
    const bhavaLagna = norm360(baseSunAtSunrise + (posMins / 120) * 30);

    // Pranapada Lagna (BPHS Ch. 3: from sunrise Sun based on sign modality)
    const srSunSign = signOf(baseSunAtSunrise);
    const mod = srSunSign % 3;
    const baseSun = mod === 0 ? baseSunAtSunrise : mod === 1 ? norm360(baseSunAtSunrise + 240) : norm360(baseSunAtSunrise + 120);
    const vighatis = posMins * 2.5;
    const pranapada = norm360(baseSun + (vighatis / 15) * 30);

    points.push(makePoint('HL', 'Hora Lagna (HL)', 'Lagna', horaLagna, lagnaSign, 'Wealth & financial prosperity lagna (1 sign per hour from sunrise).'));
    points.push(makePoint('GL', 'Ghati Lagna (GL)', 'Lagna', ghatiLagna, lagnaSign, 'Power, fame, authority & status lagna (1 sign per 24 min from sunrise).'));
    points.push(makePoint('BL', 'Bhava Lagna (BL)', 'Lagna', bhavaLagna, lagnaSign, 'Physical vitality & self lagna (1 sign per 2 hours from sunrise).'));
    points.push(makePoint('PP', 'Pranapada (PP)', 'Lagna', pranapada, lagnaSign, 'Vital breath point classically used in birth-time rectification.'));
  }

  // Indu Lagna (wealth indicator based on Kalas of 9th lords from Lagna & Moon)
  const kalaValues: Record<SevenPlanetId, number> = {
    Sun: 30, Moon: 16, Mars: 6, Mercury: 8, Jupiter: 10, Venus: 12, Saturn: 1,
  };
  const signLords: SevenPlanetId[] = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
  const l9 = signLords[(lagnaSign + 8) % 12];
  const m9 = signLords[(planets.Moon.sign + 8) % 12];
  const induSum = (kalaValues[l9] + kalaValues[m9]) % 12 || 12;
  const induSign = (planets.Moon.sign + induSum - 1) % 12;
  const induLon = induSign * 30 + planets.Moon.degreeInSign;
  points.push(makePoint('IL', 'Indu Lagna (IL)', 'Lagna', induLon, lagnaSign, 'Classical wealth lagna computed from Kalas of 9th lords from Lagna & Moon.'));

  // ----- 2. Solar-based Aprakashita Upagrahas -----
  const dhuma = norm360(sunLon + 133 + 20 / 60);
  const vyatipata = norm360(360 - dhuma);
  const parivesha = norm360(vyatipata + 180);
  const indrachapa = norm360(360 - parivesha);
  const upaketu = norm360(indrachapa + 16 + 40 / 60);

  points.push(makePoint('Dhuma', 'Dhuma', 'Upagraha', dhuma, lagnaSign, 'Sun + 133°20′ — fiery Upagraha linked to heat and intensity.'));
  points.push(makePoint('Vyatipata', 'Vyatipata', 'Upagraha', vyatipata, lagnaSign, '360° − Dhuma — sudden reversals and transformation.'));
  points.push(makePoint('Parivesha', 'Parivesha', 'Upagraha', parivesha, lagnaSign, 'Vyatipata + 180° — protective halo & karmic buffering.'));
  points.push(makePoint('Indrachapa', 'Indrachapa', 'Upagraha', indrachapa, lagnaSign, '360° − Parivesha — Kodanda/rainbow point of sudden insight.'));
  points.push(makePoint('Upaketu', 'Upaketu', 'Upagraha', upaketu, lagnaSign, 'Indrachapa + 16°40′ — subtle karmic completion point.'));

  // ----- 3. Time-based Upagrahas (Gulika, Mandi, Kala, Mrityu, Ardhaprahara, Yamaghantaka) -----
  let gulikaLon: number | null = null;
  if (hasSolar) {
    const dayMs = Math.max(3600000, sunsetUTC.getTime() - sunriseUTC.getTime());
    const nightMs = Math.max(3600000, 86400000 - dayMs);
    const baseStart = isDayBirth ? sunriseUTC.getTime() : sunsetUTC.getTime();
    const partMs = (isDayBirth ? dayMs : nightMs) / 8;

    const partToLon = (slot: number, mid = false) => {
      const t = new Date(baseStart + (slot + (mid ? 0.5 : 0)) * partMs);
      return getAscAt(t);
    };

    const gulikaSlot = isDayBirth ? DAY_GULIKA_PART[varaIndex] : NIGHT_GULIKA_PART[varaIndex];
    gulikaLon = partToLon(gulikaSlot, false);
    const mandiLon = partToLon(gulikaSlot, true);

    points.push(makePoint('Gulika', 'Gulika (Gk)', 'Upagraha', gulikaLon, lagnaSign, 'Start of Saturn’s portion — key karmic sensitivity & obstacle marker.'));
    points.push(makePoint('Mandi', 'Mandi (Md)', 'Upagraha', mandiLon, lagnaSign, 'Midpoint of Saturn’s portion — classical Kerala & Parashari reference.'));
    points.push(makePoint('Kala', 'Kala', 'Upagraha', partToLon(isDayBirth ? DAY_KALA[varaIndex] : NIGHT_KALA[varaIndex]), lagnaSign, 'Son of Sun — timing pressure and duty.'));
    points.push(makePoint('Mrityu', 'Mrityu', 'Upagraha', partToLon(isDayBirth ? DAY_MRITYU[varaIndex] : NIGHT_MRITYU[varaIndex]), lagnaSign, 'Son of Mars — sharp vulnerability point.'));
    points.push(makePoint('Ardhaprahara', 'Ardhaprahara', 'Upagraha', partToLon(isDayBirth ? DAY_ARDHA[varaIndex] : NIGHT_ARDHA[varaIndex]), lagnaSign, 'Son of Mercury — abrupt interruptions.'));
    points.push(makePoint('Yamaghantaka', 'Yamaghantaka', 'Upagraha', partToLon(isDayBirth ? DAY_YAMA[varaIndex] : NIGHT_YAMA[varaIndex]), lagnaSign, 'Son of Jupiter — auspicious protective upagraha.'));
  }

  // ----- 4. Classical Sphutas -----
  const bhriguBindu = norm360(rahLon + norm360(moonLon - rahLon) / 2);
  const beejaSphuta = norm360(sunLon + venLon + jupLon);
  const kshetraSphuta = norm360(moonLon + marLon + jupLon);
  const yogiLon = norm360(sunLon + moonLon + 93 + 20 / 60);
  const avayogiLon = norm360(yogiLon + 186 + 40 / 60);
  const vivahaSphuta = norm360(lagnaLon + venLon - satLon);
  const spouseSphuta = norm360(planets.Sun.siderealLon + planets.Mars.siderealLon + planets.Venus.siderealLon);

  points.push(makePoint('BB', 'Bhrigu Bindu (BB)', 'Sphuta', bhriguBindu, lagnaSign, 'Midpoint of Rahu → Moon arc; sensitive trigger point for major life transits.'));
  points.push(makePoint('BS', 'Beeja Sphuta (BS)', 'Sphuta', beejaSphuta, lagnaSign, 'Sun + Venus + Jupiter — classical fertility/creative vitality point (odd signs favored).'));
  points.push(makePoint('KS', 'Kshetra Sphuta (KS)', 'Sphuta', kshetraSphuta, lagnaSign, 'Moon + Mars + Jupiter — classical nourishment/receptive vitality point (even signs favored).'));
  points.push(makePoint('Yogi', 'Yogi Point', 'Sphuta', yogiLon, lagnaSign, 'Sun + Moon + 93°20′ — prosperity & fortune nakshatra trigger.'));
  points.push(makePoint('Avayogi', 'Avayogi Point', 'Sphuta', avayogiLon, lagnaSign, 'Yogi + 186°40′ — friction & delay marker.'));
  if (gulikaLon !== null) {
    const trisphuta = norm360(lagnaLon + moonLon + gulikaLon);
    const chatusphuta = norm360(trisphuta + sunLon);
    const panchasphuta = norm360(chatusphuta + rahLon);
    points.push(makePoint('Tri', 'Trisphuta', 'Sphuta', trisphuta, lagnaSign, 'Lagna + Moon + Gulika — longevity and health vitality marker.'));
    points.push(makePoint('Chatur', 'Chatusphuta', 'Sphuta', chatusphuta, lagnaSign, 'Trisphuta + Sun — core vitality composite.'));
    points.push(makePoint('Pancha', 'Panchasphuta', 'Sphuta', panchasphuta, lagnaSign, 'Chatusphuta + Rahu — karmic composite point.'));
  }
  points.push(makePoint('Vivaha', 'Vivaha Sphuta', 'Sphuta', vivahaSphuta, lagnaSign, 'Lagna + Venus − Saturn — marriage timing sensitive point.'));
  points.push(makePoint('Spouse', 'Spouse Direction Sphuta', 'Sphuta', spouseSphuta, lagnaSign, 'Sun + Mars + Venus — classical indicator for spouse direction/nature.'));

  // ----- 5. Prarabdha Graha (lord of 6th Nakshatra from Moon) -----
  const sixthNakIdx = (planets.Moon.nakshatraIndex + 5) % 27;
  const prarabdhaLord = getNakshatraLord(sixthNakIdx);
  const prPos = planets[prarabdhaLord];

  return {
    points,
    prarabdhaGraha: {
      lord: prarabdhaLord,
      nakshatraIndex: sixthNakIdx,
      house: prPos.house,
      sign: prPos.sign,
    },
  };
}
