import { JaiminiData, KarakaScheme, PlanetId, PlanetPosition, SevenPlanetId, SignIndex } from './types';
import { SEVEN_PLANETS, SIGN_LORDS, houseFrom } from './constants';

const KARAKA_CODES_7 = [
  { code: 'AK', name: 'Atmakaraka (Self/Soul)' },
  { code: 'AmK', name: 'Amatyakaraka (Career/Minister)' },
  { code: 'BK', name: 'Bhratrukaraka (Siblings/Guru)' },
  { code: 'MK', name: 'Matrukaraka (Mother/Mind)' },
  { code: 'PK', name: 'Putrakaraka (Children/Intellect)' },
  { code: 'GK', name: 'Gnatikaraka (Rivals/Struggles)' },
  { code: 'DK', name: 'Darakaraka (Spouse)' },
];

const KARAKA_CODES_8 = [
  { code: 'AK', name: 'Atmakaraka (Self/Soul)' },
  { code: 'AmK', name: 'Amatyakaraka (Career/Minister)' },
  { code: 'BK', name: 'Bhratrukaraka (Siblings/Guru)' },
  { code: 'MK', name: 'Matrukaraka (Mother/Mind)' },
  { code: 'PiK', name: 'Pitrukaraka (Father)' },
  { code: 'PK', name: 'Putrakaraka (Children/Intellect)' },
  { code: 'GK', name: 'Gnatikaraka (Rivals/Struggles)' },
  { code: 'DK', name: 'Darakaraka (Spouse)' },
];

/**
 * Computes Jaimini Chara Karakas, Arudha Padas (AL..A12, UL), Karakamsha, Swamsha, Argala, Rudra & Maheshwara.
 */
export function computeJaimini(
  lagnaSign: SignIndex,
  planets: Record<PlanetId, PlanetPosition>,
  scheme: KarakaScheme = 7,
  d9LagnaSign?: SignIndex,
): JaiminiData {
  // 1. Chara Karakas (Rahu uses 30 - degInSign in 8-karaka scheme)
  const candidates: Array<{ planet: PlanetId; effectiveDeg: number }> = SEVEN_PLANETS.map((p) => ({
    planet: p,
    effectiveDeg: planets[p].degreeInSign,
  }));
  if (scheme === 8) {
    candidates.push({ planet: 'Rahu', effectiveDeg: 30 - planets.Rahu.degreeInSign });
  }
  candidates.sort((a, b) => b.effectiveDeg - a.effectiveDeg);

  const meta = scheme === 8 ? KARAKA_CODES_8 : KARAKA_CODES_7;
  const karakas = candidates.map((c, idx) => ({
    code: meta[idx].code,
    name: meta[idx].name,
    planet: c.planet,
    degInSign: c.effectiveDeg,
    sign: planets[c.planet].sign,
    house: planets[c.planet].house,
  }));

  const atmakaraka = karakas[0].planet;
  const amatyakaraka = karakas[1].planet;
  const karakamshaSign = planets[atmakaraka].navamshaSign;
  // Swamsha = D9 Navamsha Lagna (distinct from Karakamsha, which is AK's D9 sign transposed onto D1)
  const swamshaSign = d9LagnaSign ?? karakamshaSign;

  // 2. Arudha Padas (AL, A2..A11, UL) with classical 1st/7th exception rule
  const arudhaPadas: JaiminiData['arudhaPadas'] = [];
  for (let h = 1; h <= 12; h++) {
    const hSign = ((lagnaSign + h - 1) % 12) as SignIndex;
    const lord = SIGN_LORDS[hSign];
    const lordSign = planets[lord].sign;
    const dist = ((lordSign - hSign) + 12) % 12;
    let arudha = (lordSign + dist) % 12;
    // Exception: if arudha falls in the same house or 7th from it, shift by 10 signs
    if (arudha === hSign || arudha === (hSign + 6) % 12) {
      arudha = (arudha + 9) % 12;
    }
    const code = h === 1 ? 'AL' : h === 12 ? 'UL' : `A${h}`;
    arudhaPadas.push({
      house: h,
      code,
      sign: arudha as SignIndex,
      houseFromLagna: houseFrom(arudha, lagnaSign),
    });
  }

  // 3. Argala & Virodhargala for each house
  const allP: PlanetId[] = [...SEVEN_PLANETS, 'Rahu', 'Ketu'];
  const planetsInOffset = (base: SignIndex, offset: number): PlanetId[] => {
    const target = ((base + offset - 1) % 12) as SignIndex;
    return allP.filter((p) => planets[p].sign === target);
  };

  const argala: JaiminiData['argala'] = [];
  for (let h = 1; h <= 12; h++) {
    const base = ((lagnaSign + h - 1) % 12) as SignIndex;
    argala.push({
      house: h,
      primary: [
        ...planetsInOffset(base, 2),
        ...planetsInOffset(base, 4),
        ...planetsInOffset(base, 11),
      ],
      virodha: [
        ...planetsInOffset(base, 12),
        ...planetsInOffset(base, 10),
        ...planetsInOffset(base, 3),
      ],
      secondary: planetsInOffset(base, 5),
    });
  }

  // 4. Rudra (stronger of 8th lord from Lagna or 7th using Jaimini Rashi strength tie-breakers)
  const eighthFromLagna = SIGN_LORDS[(lagnaSign + 7) % 12];
  const eighthFromSeventh = SIGN_LORDS[(lagnaSign + 1) % 12];
  const strengthScore = (p: SevenPlanetId): number => {
    const pos = planets[p];
    const occupants = SEVEN_PLANETS.filter((o) => planets[o].sign === pos.sign).length;
    const digBonus = pos.dignity === 'Exalted' ? 5 : pos.dignity === 'Own' || pos.dignity === 'Moolatrikona' ? 4 : pos.dignity === 'Debilitated' ? -2 : 0;
    return occupants * 3 + digBonus + pos.degreeInSign / 30;
  };
  const rudra: SevenPlanetId =
    strengthScore(eighthFromLagna) >= strengthScore(eighthFromSeventh) ? eighthFromLagna : eighthFromSeventh;
  // Maheshwara = 8th lord from Atmakaraka (if exalted/own with Rahu/Ketu, classically moves to 8th/12th from it)
  let maheshwara: SevenPlanetId = SIGN_LORDS[(planets[atmakaraka].sign + 7) % 12];
  if (planets[maheshwara].sign === planets.Rahu.sign || planets[maheshwara].sign === planets.Ketu.sign) {
    maheshwara = SIGN_LORDS[(planets[maheshwara].sign + 7) % 12];
  }

  return {
    karakas,
    arudhaPadas,
    atmakaraka,
    amatyakaraka,
    karakamshaSign,
    swamshaSign,
    argala,
    rudra,
    maheshwara,
  };
}
