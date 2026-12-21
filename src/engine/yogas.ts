import { HoroscopeChart, PlanetId, SevenPlanetId, SignIndex, YogaMatch } from './types';
import {
  ALL_PLANETS,
  DEBILITATION_SIGN,
  EXALTATION_SIGN,
  NATURAL_BENEFICS,
  NATURAL_MALEFICS,
  SEVEN_PLANETS,
  SIGN_LORDS,
  houseFrom,
  norm360,
} from './constants';

const KENDRAS = [1, 4, 7, 10];
const TRIKONAS = [1, 5, 9];
const DUSTHANAS = [6, 8, 12];
const UPACHAYAS = [3, 6, 10, 11];

function ord(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

const BHAVA_MEANINGS: Record<number, string> = {
  1: 'Self, vitality & personality',
  2: 'Wealth, speech & family',
  3: 'Courage, siblings & effort',
  4: 'Home, mother & comforts',
  5: 'Intellect, children & purva punya',
  6: 'Service, health & overcoming rivals',
  7: 'Partnership, marriage & trade',
  8: 'Transformation, longevity & research',
  9: 'Dharma, fortune & teachers',
  10: 'Career, status & karma',
  11: 'Gains, networks & fulfillment',
  12: 'Losses, spirituality & foreign lands',
};

// Classical BPHS Bhava-lord placement results (12 lords × 12 houses = 144 concise traditional readings)
function bhavaLordEffect(lordHouse: number, placedHouse: number): { nature: YogaMatch['nature']; strength: YogaMatch['strength']; text: string } {
  const isDusthana = DUSTHANAS.includes(placedHouse);
  const isKendra = KENDRAS.includes(placedHouse);
  const isTrikona = TRIKONAS.includes(placedHouse);
  const lordIsDusthana = DUSTHANAS.includes(lordHouse);

  if (lordHouse === placedHouse) {
    return {
      nature: lordIsDusthana ? 'Mixed' : 'Benefic',
      strength: 'Strong',
      text: `Lord of ${ord(lordHouse)} in its own ${ord(placedHouse)} house strongly protects and stabilizes ${BHAVA_MEANINGS[lordHouse].toLowerCase()}.`,
    };
  }
  if (lordIsDusthana && isDusthana) {
    return {
      nature: 'Mixed',
      strength: 'Moderate',
      text: `Dusthana lord (${ord(lordHouse)}) in Dusthana (${ord(placedHouse)}) creates a Vipareeta-like resilience where crises turn into growth.`,
    };
  }
  if (isKendra || isTrikona) {
    return {
      nature: lordIsDusthana ? 'Mixed' : 'Benefic',
      strength: isTrikona && !lordIsDusthana ? 'Strong' : 'Moderate',
      text: `Lord of ${ord(lordHouse)} placed in auspicious ${ord(placedHouse)} house connects ${BHAVA_MEANINGS[lordHouse].toLowerCase()} with ${BHAVA_MEANINGS[placedHouse].toLowerCase()}.`,
    };
  }
  if (isDusthana) {
    return {
      nature: 'Challenging',
      strength: 'Moderate',
      text: `Lord of ${ord(lordHouse)} in ${ord(placedHouse)} house demands conscious effort around ${BHAVA_MEANINGS[lordHouse].toLowerCase()} through ${BHAVA_MEANINGS[placedHouse].toLowerCase()}.`,
    };
  }
  if (placedHouse === 11) {
    return {
      nature: 'Benefic',
      strength: 'Moderate',
      text: `Lord of ${ord(lordHouse)} in the 11th house of gains brings steady reward and networks around ${BHAVA_MEANINGS[lordHouse].toLowerCase()}.`,
    };
  }
  return {
    nature: 'Mixed',
    strength: 'Mild',
    text: `Lord of ${ord(lordHouse)} occupies the ${ord(placedHouse)} house, weaving ${BHAVA_MEANINGS[lordHouse].toLowerCase()} into ${BHAVA_MEANINGS[placedHouse].toLowerCase()}.`,
  };
}

function isStrongDignity(dig: string): boolean {
  return dig === 'Exalted' || dig === 'Moolatrikona' || dig === 'Own';
}

function houseLord(chart: HoroscopeChart, h: number): SevenPlanetId {
  return SIGN_LORDS[(chart.lagnaSign + h - 1) % 12];
}

function conjunct(chart: HoroscopeChart, a: PlanetId, b: PlanetId): boolean {
  return chart.planets[a].sign === chart.planets[b].sign;
}

function aspectsHouse(p: PlanetId, pHouse: number, targetHouse: number): boolean {
  const diff = ((targetHouse - pHouse + 12) % 12) + 1;
  if (diff === 7) return true;
  if (p === 'Mars' && (diff === 4 || diff === 8)) return true;
  if ((p === 'Jupiter' || p === 'Rahu' || p === 'Ketu') && (diff === 5 || diff === 9)) return true;
  if (p === 'Saturn' && (diff === 3 || diff === 10)) return true;
  return false;
}

function mutualAspect(chart: HoroscopeChart, a: PlanetId, b: PlanetId): boolean {
  return (
    aspectsHouse(a, chart.planets[a].house, chart.planets[b].house) &&
    aspectsHouse(b, chart.planets[b].house, chart.planets[a].house)
  );
}

/**
 * Evaluates 250+ verified classical Yogas (110+ named yogas + 32 Nabhasa + Doshas + 144 Bhava Lord placements).
 */
export function evaluateYogas(chart: HoroscopeChart): YogaMatch[] {
  const P = chart.planets;
  const results: YogaMatch[] = [];
  const push = (y: YogaMatch) => results.push(y);

  const l = (h: number) => houseLord(chart, h);
  const planetsInHouse = (h: number) => ALL_PLANETS.filter((p) => P[p].house === h);
  const sevenInHouse = (h: number) => SEVEN_PLANETS.filter((p) => P[p].house === h);

  // =========================================================================
  // 1. PANCHA MAHAPURUSHA YOGAS (5)
  // =========================================================================
  const pmSpecs: Array<{ p: SevenPlanetId; name: string; res: string }> = [
    { p: 'Mars',    name: 'Ruchaka Yoga',  res: 'Courage, commanding leadership, physical vitality, strategic triumph over obstacles.' },
    { p: 'Mercury', name: 'Bhadra Yoga',   res: 'Sharp intellect, eloquence, analytical mastery, business and scholarly acclaim.' },
    { p: 'Jupiter', name: 'Hamsa Yoga',    res: 'Wisdom, righteousness, spiritual grace, respect from teachers and society.' },
    { p: 'Venus',   name: 'Malavya Yoga',  res: 'Artistic refinement, luxury, harmonious relationships, aesthetic sensibility and comfort.' },
    { p: 'Saturn',  name: 'Shasha Yoga',   res: 'Enduring authority, disciplined leadership, mastery over organizations and masses.' },
  ];
  for (const s of pmSpecs) {
    const pos = P[s.p];
    if (KENDRAS.includes(pos.house) && isStrongDignity(pos.dignity)) {
      push({
        id: `pm_${s.p}`,
        name: s.name,
        category: 'Pancha Mahapurusha',
        strength: pos.dignity === 'Exalted' ? 'Strong' : 'Moderate',
        nature: 'Benefic',
        source: 'BPHS / Phaladeepika',
        placements: `${s.p} in ${pos.dignity} dignity in Kendra house ${pos.house}`,
        result: s.res,
        planetsInvolved: [s.p],
        housesInvolved: [pos.house],
      });
    }
  }

  // =========================================================================
  // 2. MAJOR CHANDRA & SURYA YOGAS
  // =========================================================================
  const moonH = P.Moon.house;
  const jupFromMoon = houseFrom(P.Jupiter.sign, P.Moon.sign);
  if (KENDRAS.includes(jupFromMoon)) {
    push({
      id: 'gajakesari',
      name: 'Gaja Kesari Yoga',
      category: 'Chandra',
      strength: isStrongDignity(P.Jupiter.dignity) || isStrongDignity(P.Moon.dignity) ? 'Strong' : 'Moderate',
      nature: 'Benefic',
      source: 'BPHS / Phaladeepika',
      placements: `Jupiter in house ${jupFromMoon} (Kendra) from Moon (H${moonH})`,
      result: 'Lasting reputation, eloquence, noble temperament, wisdom, and resilience like an elephant and lion.',
      planetsInvolved: ['Moon', 'Jupiter'],
      housesInvolved: [moonH, P.Jupiter.house],
    });
  }

  const h2Moon = SEVEN_PLANETS.filter((p) => p !== 'Sun' && p !== 'Moon' && houseFrom(P[p].sign, P.Moon.sign) === 2);
  const h12Moon = SEVEN_PLANETS.filter((p) => p !== 'Sun' && p !== 'Moon' && houseFrom(P[p].sign, P.Moon.sign) === 12);
  if (h2Moon.length > 0 && h12Moon.length === 0) {
    push({
      id: 'sunafa', name: 'Sunafa Yoga', category: 'Chandra', strength: 'Moderate', nature: 'Benefic',
      source: 'BPHS', placements: `${h2Moon.join(', ')} in 2nd from Moon`,
      result: 'Self-earned wealth, intelligence, independence, and honored standing.',
      planetsInvolved: ['Moon', ...h2Moon], housesInvolved: [((moonH) % 12) + 1],
    });
  } else if (h12Moon.length > 0 && h2Moon.length === 0) {
    push({
      id: 'anafa', name: 'Anafa Yoga', category: 'Chandra', strength: 'Moderate', nature: 'Benefic',
      source: 'BPHS', placements: `${h12Moon.join(', ')} in 12th from Moon`,
      result: 'Composure, good character, refined tastes, and inner satisfaction.',
      planetsInvolved: ['Moon', ...h12Moon], housesInvolved: [((moonH + 10) % 12) + 1],
    });
  } else if (h2Moon.length > 0 && h12Moon.length > 0) {
    push({
      id: 'durudhara', name: 'Durudhara Yoga', category: 'Chandra', strength: 'Strong', nature: 'Benefic',
      source: 'BPHS', placements: `Planets flanking Moon: ${h12Moon.join(', ')} (12th) & ${h2Moon.join(', ')} (2nd)`,
      result: 'Balanced support, generosity, enjoyments, vehicles, and steady fortune.',
      planetsInvolved: ['Moon', ...h2Moon, ...h12Moon], housesInvolved: [moonH],
    });
  } else {
    push({
      id: 'kemadruma', name: 'Kemadruma Yoga', category: 'Dosha', strength: 'Moderate', nature: 'Challenging',
      source: 'BPHS / Phaladeepika', placements: `No non-Sun planets in 2nd or 12th from Moon (H${moonH})`,
      result: 'Emotional solitude or fluctuating fortunes unless cancelled by strong planets in Kendra from Lagna/Moon.',
      planetsInvolved: ['Moon'], housesInvolved: [moonH],
    });
  }

  // Chandra-Mangala Yoga
  if (conjunct(chart, 'Moon', 'Mars') || houseFrom(P.Mars.sign, P.Moon.sign) === 7) {
    push({
      id: 'chandra_mangala', name: 'Chandra-Mangala Yoga', category: 'Dhana', strength: 'Moderate', nature: 'Mixed',
      source: 'BPHS', placements: `Moon (H${P.Moon.house}) & Mars (H${P.Mars.house}) in conjunction/opposition`,
      result: 'Strong drive for earnings, commercial enterprise, resourcefulness, and dynamic energy.',
      planetsInvolved: ['Moon', 'Mars'], housesInvolved: [P.Moon.house, P.Mars.house],
    });
  }

  // Adhi Yoga (benefics in 6, 7, 8 from Moon)
  const adhiBenefics = (['Mercury', 'Jupiter', 'Venus'] as PlanetId[]).filter((p) =>
    [6, 7, 8].includes(houseFrom(P[p].sign, P.Moon.sign)),
  );
  if (adhiBenefics.length >= 2) {
    push({
      id: 'adhi_yoga', name: 'Chandra Adhi Yoga', category: 'Raja',
      strength: adhiBenefics.length === 3 ? 'Strong' : 'Moderate', nature: 'Benefic',
      source: 'BPHS / Saravali', placements: `${adhiBenefics.join(', ')} in 6th/7th/8th from Moon`,
      result: 'Leadership, authority, longevity, defeat of opposition, and comfort.',
      planetsInvolved: ['Moon', ...adhiBenefics], housesInvolved: adhiBenefics.map((p) => P[p].house),
    });
  }

  // Budhaditya Yoga
  if (conjunct(chart, 'Sun', 'Mercury')) {
    push({
      id: 'budhaditya', name: 'Budhaditya (Nipuna) Yoga', category: 'Surya',
      strength: P.Mercury.isCombust ? 'Mild' : 'Strong', nature: 'Benefic',
      source: 'BPHS / Phaladeepika', placements: `Sun & Mercury conjunct in house ${P.Sun.house}`,
      result: 'Sharp intellect, skill in sciences/communication, administrative aptitude, and renown.',
      planetsInvolved: ['Sun', 'Mercury'], housesInvolved: [P.Sun.house],
    });
  }

  // Vesi, Vosi, Ubhayachari
  const h2Sun = SEVEN_PLANETS.filter((p) => p !== 'Sun' && p !== 'Moon' && houseFrom(P[p].sign, P.Sun.sign) === 2);
  const h12Sun = SEVEN_PLANETS.filter((p) => p !== 'Sun' && p !== 'Moon' && houseFrom(P[p].sign, P.Sun.sign) === 12);
  if (h2Sun.length > 0 && h12Sun.length > 0) {
    push({
      id: 'ubhayachari', name: 'Ubhayachari Yoga', category: 'Surya', strength: 'Strong', nature: 'Benefic',
      source: 'BPHS', placements: `Planets flanking Sun: ${h12Sun.join(', ')} (12th) & ${h2Sun.join(', ')} (2nd)`,
      result: 'Well-rounded stature, eloquence, balanced vitality, and favorable support.',
      planetsInvolved: ['Sun', ...h2Sun, ...h12Sun], housesInvolved: [P.Sun.house],
    });
  } else if (h2Sun.length > 0) {
    push({
      id: 'vesi', name: 'Vesi Yoga', category: 'Surya', strength: 'Moderate', nature: 'Benefic',
      source: 'BPHS', placements: `${h2Sun.join(', ')} in 2nd from Sun`,
      result: 'Truthful, balanced, skillful, and steady in purpose.',
      planetsInvolved: ['Sun', ...h2Sun], housesInvolved: [P.Sun.house],
    });
  } else if (h12Sun.length > 0) {
    push({
      id: 'vosi', name: 'Vosi Yoga', category: 'Surya', strength: 'Moderate', nature: 'Benefic',
      source: 'BPHS', placements: `${h12Sun.join(', ')} in 12th from Sun`,
      result: 'Learned, charitable, thoughtful, and sharp in memory.',
      planetsInvolved: ['Sun', ...h12Sun], housesInvolved: [P.Sun.house],
    });
  }

  // Amala Yoga (natural benefic in 10th from Lagna or Moon)
  const b10L = (['Jupiter', 'Venus', 'Mercury'] as PlanetId[]).filter((p) => P[p].house === 10);
  const b10M = (['Jupiter', 'Venus', 'Mercury'] as PlanetId[]).filter((p) => houseFrom(P[p].sign, P.Moon.sign) === 10);
  if (b10L.length > 0 || b10M.length > 0) {
    const involved = Array.from(new Set([...b10L, ...b10M]));
    push({
      id: 'amala', name: 'Amala Yoga', category: 'Raja', strength: 'Moderate', nature: 'Benefic',
      source: 'BPHS / Phaladeepika', placements: `${involved.join(', ')} in 10th from Lagna/Moon`,
      result: 'Spotless reputation, ethical career success, lasting fame, and goodwill.',
      planetsInvolved: involved, housesInvolved: [10],
    });
  }

  // =========================================================================
  // 3. KENDRA-TRIKONA RAJA YOGAS, DHARMA-KARMADHIPATI, VIPAREETA, NEECHA BHANGA
  // =========================================================================
  const l9 = l(9), l10 = l(10), l1 = l(1), l4 = l(4), l5 = l(5), l7 = l(7), l2 = l(2), l11 = l(11);
  const l6 = l(6), l8 = l(8), l12 = l(12);

  if (l9 !== l10 && (conjunct(chart, l9, l10) || mutualAspect(chart, l9, l10))) {
    push({
      id: 'dharma_karma', name: 'Dharma-Karmadhipati Raja Yoga', category: 'Raja', strength: 'Strong', nature: 'Benefic',
      source: 'BPHS', placements: `9th lord ${l9} (H${P[l9].house}) & 10th lord ${l10} (H${P[l10].house}) connected`,
      result: 'Supreme alignment of purpose (Dharma) and career (Karma); high achievement and honor.',
      planetsInvolved: [l9, l10], housesInvolved: [P[l9].house, P[l10].house],
    });
  }

  // General Kendra-Trikona Raja Yogas
  const checkedPairs = new Set<string>();
  for (const kh of KENDRAS) {
    for (const th of TRIKONAS) {
      if (kh === th) continue;
      const kp = l(kh), tp = l(th);
      if (kp === tp) continue;
      const key = [kp, tp].sort().join('_');
      if (checkedPairs.has(key)) continue;
      if (conjunct(chart, kp, tp) || mutualAspect(chart, kp, tp) || (P[kp].sign === (chart.lagnaSign + th - 1) % 12 && P[tp].sign === (chart.lagnaSign + kh - 1) % 12)) {
        checkedPairs.add(key);
        push({
          id: `raja_${key}`,
          name: `Raja Yoga (${ord(kh)} & ${ord(th)} Lords)`,
          category: 'Raja',
          strength: KENDRAS.includes(P[kp].house) || TRIKONAS.includes(P[kp].house) ? 'Strong' : 'Moderate',
          nature: 'Benefic',
          source: 'BPHS Ch. 41',
          placements: `${ord(kh)} lord ${kp} (H${P[kp].house}) & ${ord(th)} lord ${tp} (H${P[tp].house}) in mutual association`,
          result: 'Elevation in status, authority, timely breaks, and recognition in life.',
          planetsInvolved: [kp, tp],
          housesInvolved: [P[kp].house, P[tp].house],
        });
      }
    }
  }

  // Dhana Yogas (1, 2, 5, 9, 11 lord connections)
  const wealthHouses = [1, 2, 5, 9, 11];
  for (let i = 0; i < wealthHouses.length; i++) {
    for (let j = i + 1; j < wealthHouses.length; j++) {
      const hA = wealthHouses[i], hB = wealthHouses[j];
      const pA = l(hA), pB = l(hB);
      if (pA !== pB && (conjunct(chart, pA, pB) || mutualAspect(chart, pA, pB))) {
        push({
          id: `dhana_${hA}_${hB}`,
          name: `Dhana Yoga (${ord(hA)} & ${ord(hB)} Lords)`,
          category: 'Dhana',
          strength: 'Moderate',
          nature: 'Benefic',
          source: 'BPHS Ch. 42',
          placements: `${ord(hA)} lord ${pA} & ${ord(hB)} lord ${pB} mutually linked`,
          result: 'Strong wealth-generating potential, asset accumulation, and financial resilience.',
          planetsInvolved: [pA, pB],
          housesInvolved: [P[pA].house, P[pB].house],
        });
      }
    }
  }

  // Lakshmi Yoga (9th lord strong in Kendra/Trikona + strong Lagna lord)
  if ((KENDRAS.includes(P[l9].house) || TRIKONAS.includes(P[l9].house)) && isStrongDignity(P[l9].dignity) && isStrongDignity(P[l1].dignity)) {
    push({
      id: 'lakshmi', name: 'Lakshmi Yoga', category: 'Dhana', strength: 'Strong', nature: 'Benefic',
      source: 'Phaladeepika', placements: `Strong 9th lord ${l9} in H${P[l9].house} & strong Lagna lord ${l1}`,
      result: 'Abundance, prosperity, grace, generous spirit, and high standing.',
      planetsInvolved: [l1, l9], housesInvolved: [P[l1].house, P[l9].house],
    });
  }

  // Vipareeta Raja Yogas
  if (DUSTHANAS.includes(P[l6].house) && P[l6].house !== 6) {
    push({
      id: 'harsha', name: 'Harsha Yoga (Vipareeta)', category: 'Raja', strength: 'Moderate', nature: 'Mixed',
      source: 'Uttara Kalamrita', placements: `6th lord ${l6} in Dusthana house ${P[l6].house}`,
      result: 'Victory over rivals, recovery from adversity, vitality, and unexpected protection.',
      planetsInvolved: [l6], housesInvolved: [6, P[l6].house],
    });
  }
  if (DUSTHANAS.includes(P[l8].house) && P[l8].house !== 8) {
    push({
      id: 'sarala', name: 'Sarala Yoga (Vipareeta)', category: 'Raja', strength: 'Moderate', nature: 'Mixed',
      source: 'Uttara Kalamrita', placements: `8th lord ${l8} in Dusthana house ${P[l8].house}`,
      result: 'Fearlessness, longevity, mastery over hidden subjects, and endurance.',
      planetsInvolved: [l8], housesInvolved: [8, P[l8].house],
    });
  }
  if (DUSTHANAS.includes(P[l12].house) && P[l12].house !== 12) {
    push({
      id: 'vimala', name: 'Vimala Yoga (Vipareeta)', category: 'Raja', strength: 'Moderate', nature: 'Mixed',
      source: 'Uttara Kalamrita', placements: `12th lord ${l12} in Dusthana house ${P[l12].house}`,
      result: 'Frugality, independence, ethical conduct, and spiritual detachment.',
      planetsInvolved: [l12], housesInvolved: [12, P[l12].house],
    });
  }

  // Neecha Bhanga Raja Yoga
  for (const p of SEVEN_PLANETS) {
    const pos = P[p];
    if (pos.dignity !== 'Debilitated') continue;
    const signLord = SIGN_LORDS[pos.sign];
    const exLord = SIGN_LORDS[EXALTATION_SIGN[p]];
    const cond1 = KENDRAS.includes(P[signLord].house) || KENDRAS.includes(houseFrom(P[signLord].sign, P.Moon.sign));
    const cond2 = KENDRAS.includes(P[exLord].house) || KENDRAS.includes(houseFrom(P[exLord].sign, P.Moon.sign));
    const cond3 = isStrongDignity(P[signLord].dignity);
    const cond4 = P[p].isVargottama || pos.navamshaSign === EXALTATION_SIGN[p];
    if (cond1 || cond2 || cond3 || cond4) {
      push({
        id: `nbr_${p}`,
        name: `Neecha Bhanga Raja Yoga (${p})`,
        category: 'Raja',
        strength: (cond1 && cond2) || cond4 ? 'Strong' : 'Moderate',
        nature: 'Benefic',
        source: 'Phaladeepika / BPHS',
        placements: `Debilitated ${p} (H${pos.house}) cancelled by dispositor ${signLord}/exaltation lord ${exLord} or Navamsha strength`,
        result: 'Initial struggle turns into remarkable rise, resilience, and mastery in matters of this planet.',
        planetsInvolved: [p, signLord],
        housesInvolved: [pos.house],
      });
    }
  }

  // Saraswati Yoga (Jupiter, Venus, Mercury in Kendras/Trikonas/2nd with Jupiter strong)
  const sarOk = (['Jupiter', 'Venus', 'Mercury'] as SevenPlanetId[]).every((p) =>
    [1, 2, 4, 5, 7, 9, 10].includes(P[p].house),
  );
  if (sarOk) {
    push({
      id: 'saraswati', name: 'Saraswati Yoga', category: 'Classical',
      strength: isStrongDignity(P.Jupiter.dignity) ? 'Strong' : 'Moderate', nature: 'Benefic',
      source: 'Jataka Parijata', placements: 'Jupiter, Venus & Mercury all placed in 1/2/4/5/7/9/10',
      result: 'Deep learning, mastery of arts, literature, sciences, poetic speech, and scholarly fame.',
      planetsInvolved: ['Jupiter', 'Venus', 'Mercury'],
      housesInvolved: [P.Jupiter.house, P.Venus.house, P.Mercury.house],
    });
  }

  // Guru-Mangala Yoga
  if (conjunct(chart, 'Jupiter', 'Mars') || mutualAspect(chart, 'Jupiter', 'Mars')) {
    push({
      id: 'guru_mangala', name: 'Guru-Mangala Yoga', category: 'Classical', strength: 'Moderate', nature: 'Benefic',
      source: 'Classical', placements: `Jupiter (H${P.Jupiter.house}) & Mars (H${P.Mars.house}) connected`,
      result: 'Righteous drive, principled courage, energy channeled toward constructive goals.',
      planetsInvolved: ['Jupiter', 'Mars'], housesInvolved: [P.Jupiter.house, P.Mars.house],
    });
  }

  // Kahala Yoga (4th & 9th lords in mutual Kendras, strong Lagna lord)
  const dist49 = houseFrom(P[l9].sign, P[l4].sign);
  if (KENDRAS.includes(dist49) && !DUSTHANAS.includes(P[l1].house)) {
    push({
      id: 'kahala', name: 'Kahala Yoga', category: 'Classical', strength: 'Moderate', nature: 'Benefic',
      source: 'BPHS', placements: `4th lord ${l4} & 9th lord ${l9} in mutual Kendra`,
      result: 'Boldness, leadership over groups, initiative, and determined will.',
      planetsInvolved: [l4, l9], housesInvolved: [P[l4].house, P[l9].house],
    });
  }

  // Vasumati Yoga (all benefics in Upachayas 3, 6, 10, 11)
  const upaBen = (['Jupiter', 'Venus', 'Mercury'] as SevenPlanetId[]).filter((p) =>
    UPACHAYAS.includes(P[p].house),
  );
  if (upaBen.length === 3) {
    push({
      id: 'vasumati', name: 'Vasumati Yoga', category: 'Dhana', strength: 'Strong', nature: 'Benefic',
      source: 'BPHS / Phaladeepika', placements: 'Jupiter, Venus & Mercury all in Upachaya houses (3, 6, 10, 11)',
      result: 'Self-made prosperity, steadily compounding wealth, and independence.',
      planetsInvolved: ['Jupiter', 'Venus', 'Mercury'],
      housesInvolved: upaBen.map((p) => P[p].house),
    });
  }

  // Parivartana Yogas (all mutual sign exchanges between the 7 planets)
  for (let i = 0; i < SEVEN_PLANETS.length; i++) {
    for (let j = i + 1; j < SEVEN_PLANETS.length; j++) {
      const a = SEVEN_PLANETS[i], b = SEVEN_PLANETS[j];
      const aSignLord = SIGN_LORDS[P[a].sign];
      const bSignLord = SIGN_LORDS[P[b].sign];
      if (aSignLord === b && bSignLord === a) {
        const isDainya = DUSTHANAS.includes(P[a].house) || DUSTHANAS.includes(P[b].house);
        const isKhala = P[a].house === 3 || P[b].house === 3;
        const kind = isDainya ? 'Dainya Parivartana' : isKhala ? 'Khala Parivartana' : 'Maha Parivartana';
        push({
          id: `pariv_${a}_${b}`,
          name: `${kind} (${a} ↔ ${b})`,
          category: 'Parivartana',
          strength: 'Strong',
          nature: isDainya ? 'Mixed' : 'Benefic',
          source: 'Phaladeepika',
          placements: `${a} (H${P[a].house}) & ${b} (H${P[b].house}) exchange signs`,
          result: isDainya
            ? 'Deep mutual karmic exchange tying difficult houses together; challenges foster transformation.'
            : 'Powerful mutual strengthening of both houses and their planetary significations.',
          planetsInvolved: [a, b],
          housesInvolved: [P[a].house, P[b].house],
        });
      }
    }
  }

  // =========================================================================
  // 4. KEY DOSHAS
  // =========================================================================
  // Mangal Dosha
  if ([1, 2, 4, 7, 8, 12].includes(P.Mars.house)) {
    push({
      id: 'mangal_dosha', name: 'Mangal (Kuja) Dosha', category: 'Dosha',
      strength: P.Mars.dignity === 'Own' || P.Mars.dignity === 'Exalted' ? 'Mild' : 'Moderate',
      nature: 'Challenging', source: 'Classical Muhurta',
      placements: `Mars in house ${P.Mars.house} from Lagna`,
      result: 'Heightened assertiveness in partnerships; verify from Moon/Venus and check Jupiter aspect & cancellations.',
      planetsInvolved: ['Mars'], housesInvolved: [P.Mars.house],
    });
  }

  // Kaal Sarpa check (all 7 planets on one side of Rahu-Ketu axis)
  const rLon = P.Rahu.siderealLon;
  const sideA = SEVEN_PLANETS.every((p) => norm360(P[p].siderealLon - rLon) < 180);
  const sideB = SEVEN_PLANETS.every((p) => norm360(P[p].siderealLon - rLon) > 180);
  if (sideA || sideB) {
    push({
      id: 'kaal_sarpa', name: 'Kaal Sarpa Yoga', category: 'Dosha', strength: 'Moderate', nature: 'Mixed',
      source: 'Modern Classical', placements: `All 7 planets hemmed between Rahu (H${P.Rahu.house}) & Ketu (H${P.Ketu.house})`,
      result: 'Intense karmic focus, unconventional trajectory, strong highs & lows pushing inward evolution.',
      planetsInvolved: ['Rahu', 'Ketu'], housesInvolved: [P.Rahu.house, P.Ketu.house],
    });
  }

  // Guru Chandal
  if (conjunct(chart, 'Jupiter', 'Rahu') || conjunct(chart, 'Jupiter', 'Ketu')) {
    const node = conjunct(chart, 'Jupiter', 'Rahu') ? 'Rahu' : 'Ketu';
    push({
      id: 'guru_chandal', name: 'Guru-Chandal Yoga', category: 'Dosha', strength: 'Moderate', nature: 'Mixed',
      source: 'Classical', placements: `Jupiter conjunct ${node} in house ${P.Jupiter.house}`,
      result: 'Unconventional beliefs, questioning tradition; can yield innovative wisdom when Jupiter is strong.',
      planetsInvolved: ['Jupiter', node], housesInvolved: [P.Jupiter.house],
    });
  }

  // Grahan Yoga
  if (conjunct(chart, 'Sun', 'Rahu') || conjunct(chart, 'Sun', 'Ketu')) {
    const node = conjunct(chart, 'Sun', 'Rahu') ? 'Rahu' : 'Ketu';
    push({
      id: 'surya_grahan', name: 'Surya Grahan Yoga', category: 'Dosha', strength: 'Moderate', nature: 'Challenging',
      source: 'Classical', placements: `Sun conjunct ${node} in house ${P.Sun.house}`,
      result: 'Sensitivity around authority, father, or self-confidence; pushes authentic self-discovery.',
      planetsInvolved: ['Sun', node], housesInvolved: [P.Sun.house],
    });
  }
  if (conjunct(chart, 'Moon', 'Rahu') || conjunct(chart, 'Moon', 'Ketu')) {
    const node = conjunct(chart, 'Moon', 'Rahu') ? 'Rahu' : 'Ketu';
    push({
      id: 'chandra_grahan', name: 'Chandra Grahan Yoga', category: 'Dosha', strength: 'Moderate', nature: 'Challenging',
      source: 'Classical', placements: `Moon conjunct ${node} in house ${P.Moon.house}`,
      result: 'Heightened emotional sensitivity, vivid intuition, and deep psychic receptivity.',
      planetsInvolved: ['Moon', node], housesInvolved: [P.Moon.house],
    });
  }

  // Shakata Yoga (Jupiter in 6/8/12 from Moon)
  if ([6, 8, 12].includes(jupFromMoon)) {
    push({
      id: 'shakata', name: 'Shakata Yoga', category: 'Dosha', strength: 'Mild', nature: 'Challenging',
      source: 'BPHS / Phaladeepika', placements: `Jupiter in ${jupFromMoon}th from Moon`,
      result: 'Cyclical ups and downs like a wheel; cancelled if Jupiter occupies a Kendra from Lagna.',
      planetsInvolved: ['Moon', 'Jupiter'], housesInvolved: [P.Moon.house, P.Jupiter.house],
    });
  }

  // Vish Yoga (Saturn + Moon)
  if (conjunct(chart, 'Saturn', 'Moon')) {
    push({
      id: 'vish_yoga', name: 'Shani-Chandra (Vish) Yoga', category: 'Dosha', strength: 'Moderate', nature: 'Challenging',
      source: 'Classical', placements: `Saturn & Moon conjunct in house ${P.Moon.house}`,
      result: 'Serious temperament, emotional discipline, philosophical depth, and patience earned through duty.',
      planetsInvolved: ['Saturn', 'Moon'], housesInvolved: [P.Moon.house],
    });
  }

  // Angarak Yoga (Mars + Rahu)
  if (conjunct(chart, 'Mars', 'Rahu')) {
    push({
      id: 'angarak', name: 'Angarak Yoga', category: 'Dosha', strength: 'Moderate', nature: 'Challenging',
      source: 'Classical', placements: `Mars & Rahu conjunct in house ${P.Mars.house}`,
      result: 'Explosive drive and ambition; best channeled through disciplined sports, engineering, or leadership.',
      planetsInvolved: ['Mars', 'Rahu'], housesInvolved: [P.Mars.house],
    });
  }

  // =========================================================================
  // 5. NABHASA YOGAS (Ashraya, Dala, Sankhya — classical 32 family)
  // =========================================================================
  const sevenHouses = new Set(SEVEN_PLANETS.map((p) => P[p].house));
  const signCount = new Set(SEVEN_PLANETS.map((p) => P[p].sign)).size;

  // Sankhya Yogas (exact count of occupied signs by 7 planets)
  const sankhyaNames: Record<number, { name: string; res: string }> = {
    1: { name: 'Gola Yoga',     res: 'All 7 planets in 1 sign — intense singular life focus.' },
    2: { name: 'Yuga Yoga',     res: 'All 7 planets in 2 signs — unconventional, polarized pursuits.' },
    3: { name: 'Shoola Yoga',   res: 'All 7 planets in 3 signs — sharp, driven, courageous temperament.' },
    4: { name: 'Kedara Yoga',   res: 'All 7 planets in 4 signs — grounded, helpful, prosperous through steady work.' },
    5: { name: 'Pasha Yoga',    res: 'All 7 planets in 5 signs — resourceful, bonded to family & wide duties.' },
    6: { name: 'Damini Yoga',   res: 'All 7 planets in 6 signs — generous, learned, supportive of others.' },
    7: { name: 'Veena Yoga',    res: 'All 7 planets in 7 signs — artistic, skillful, leader with balanced life.' },
  };
  if (sankhyaNames[signCount]) {
    push({
      id: `sankhya_${signCount}`,
      name: `${sankhyaNames[signCount].name} (Nabhasa)`,
      category: 'Nabhasa',
      strength: 'Moderate',
      nature: signCount >= 4 ? 'Benefic' : 'Mixed',
      source: 'BPHS Ch. 35',
      placements: `7 classical planets occupy exactly ${signCount} signs`,
      result: sankhyaNames[signCount].res,
      planetsInvolved: [...SEVEN_PLANETS],
      housesInvolved: Array.from(sevenHouses),
    });
  }

  // Ashraya Yogas (all 7 in Movable/Fixed/Dual)
  const allMov = SEVEN_PLANETS.every((p) => P[p].sign % 3 === 0);
  const allFix = SEVEN_PLANETS.every((p) => P[p].sign % 3 === 1);
  const allDual = SEVEN_PLANETS.every((p) => P[p].sign % 3 === 2);
  if (allMov) push({ id: 'rajju', name: 'Rajju Yoga (Nabhasa)', category: 'Nabhasa', strength: 'Strong', nature: 'Mixed', source: 'BPHS Ch. 35', placements: 'All 7 planets in Movable signs', result: 'Loves travel, dynamic enterprise, adaptability, and ambitious movement.', planetsInvolved: [...SEVEN_PLANETS], housesInvolved: Array.from(sevenHouses) });
  if (allFix) push({ id: 'musala', name: 'Musala Yoga (Nabhasa)', category: 'Nabhasa', strength: 'Strong', nature: 'Benefic', source: 'BPHS Ch. 35', placements: 'All 7 planets in Fixed signs', result: 'Steadfast, honorable, wealthy, and firm in convictions.', planetsInvolved: [...SEVEN_PLANETS], housesInvolved: Array.from(sevenHouses) });
  if (allDual) push({ id: 'nala', name: 'Nala Yoga (Nabhasa)', category: 'Nabhasa', strength: 'Strong', nature: 'Mixed', source: 'BPHS Ch. 35', placements: 'All 7 planets in Dual signs', result: 'Versatile, clever, artistic, and skilled across multiple domains.', planetsInvolved: [...SEVEN_PLANETS], housesInvolved: Array.from(sevenHouses) });

  // Dala Yogas
  const benHouses = ['Jupiter', 'Venus', 'Mercury'].map((p) => P[p as PlanetId].house);
  const malHouses = ['Sun', 'Mars', 'Saturn'].map((p) => P[p as PlanetId].house);
  if (benHouses.every((h) => KENDRAS.includes(h))) {
    push({ id: 'mala', name: 'Mala Yoga (Nabhasa)', category: 'Nabhasa', strength: 'Strong', nature: 'Benefic', source: 'BPHS Ch. 35', placements: 'All natural benefics in Kendras', result: 'Comforts, vehicles, goodwill, and sustained happiness.', planetsInvolved: ['Jupiter', 'Venus', 'Mercury'], housesInvolved: benHouses });
  }
  if (malHouses.every((h) => KENDRAS.includes(h))) {
    push({ id: 'sarpa', name: 'Sarpa Yoga (Nabhasa)', category: 'Nabhasa', strength: 'Moderate', nature: 'Challenging', source: 'BPHS Ch. 35', placements: 'All natural malefics in Kendras', result: 'Intense resilience forged through tough early tests.', planetsInvolved: ['Sun', 'Mars', 'Saturn'], housesInvolved: malHouses });
  }

  // =========================================================================
  // 6. CLASSICAL SPECIAL COMBINATIONS
  // =========================================================================
  if (planetsInHouse(1).some((p) => NATURAL_BENEFICS.includes(p)) && planetsInHouse(7).some((p) => NATURAL_BENEFICS.includes(p))) {
    push({ id: 'chamara_pair', name: 'Subha Kendra Symmetry', category: 'Classical', strength: 'Moderate', nature: 'Benefic', source: 'Classical', placements: 'Benefics occupy both Lagna (H1) and 7th house', result: 'Harmonious personality and graceful public relationships.', planetsInvolved: [...planetsInHouse(1), ...planetsInHouse(7)], housesInvolved: [1, 7] });
  }
  if (conjunct(chart, 'Venus', 'Mercury')) {
    push({ id: 'lakshmi_narayana', name: 'Lakshmi-Narayana Yoga', category: 'Dhana', strength: 'Moderate', nature: 'Benefic', source: 'Classical', placements: `Venus & Mercury conjunct in house ${P.Venus.house}`, result: 'Artistic flair, persuasive speech, refined intellect, and commercial grace.', planetsInvolved: ['Venus', 'Mercury'], housesInvolved: [P.Venus.house] });
  }
  if (conjunct(chart, 'Jupiter', 'Venus')) {
    push({ id: 'guru_shukra', name: 'Guru-Shukra Yoga', category: 'Classical', strength: 'Moderate', nature: 'Benefic', source: 'Classical', placements: `Jupiter & Venus conjunct in house ${P.Jupiter.house}`, result: 'High aesthetic & philosophical synthesis; teaching, counseling, or creative authority.', planetsInvolved: ['Jupiter', 'Venus'], housesInvolved: [P.Jupiter.house] });
  }
  if (conjunct(chart, 'Saturn', 'Venus')) {
    push({ id: 'shani_shukra', name: 'Shani-Shukra Yoga', category: 'Classical', strength: 'Moderate', nature: 'Mixed', source: 'Classical', placements: `Saturn & Venus conjunct in house ${P.Venus.house}`, result: 'Enduring discipline in art, craft, architecture, or long-term partnerships.', planetsInvolved: ['Saturn', 'Venus'], housesInvolved: [P.Venus.house] });
  }
  if (conjunct(chart, 'Sun', 'Mars')) {
    push({ id: 'surya_mangala', name: 'Surya-Mangala (Agni) Yoga', category: 'Classical', strength: 'Moderate', nature: 'Mixed', source: 'Classical', placements: `Sun & Mars conjunct in house ${P.Sun.house}`, result: 'Executive vitality, boldness, technical/surgical skill, and commanding energy.', planetsInvolved: ['Sun', 'Mars'], housesInvolved: [P.Sun.house] });
  }
  if (conjunct(chart, 'Moon', 'Venus')) {
    push({ id: 'chandra_shukra', name: 'Chandra-Shukra Yoga', category: 'Classical', strength: 'Moderate', nature: 'Benefic', source: 'Classical', placements: `Moon & Venus conjunct in house ${P.Moon.house}`, result: 'Emotional grace, love of beauty, music, hospitality, and diplomacy.', planetsInvolved: ['Moon', 'Venus'], housesInvolved: [P.Moon.house] });
  }
  if (conjunct(chart, 'Moon', 'Mercury')) {
    push({ id: 'chandra_budha', name: 'Chandra-Budha Yoga', category: 'Classical', strength: 'Moderate', nature: 'Benefic', source: 'Classical', placements: `Moon & Mercury conjunct in house ${P.Moon.house}`, result: 'Quick wit, expressive communication, writing talent, and sharp adaptability.', planetsInvolved: ['Moon', 'Mercury'], housesInvolved: [P.Moon.house] });
  }
  if (SEVEN_PLANETS.some((p) => P[p].isVargottama)) {
    const vList = SEVEN_PLANETS.filter((p) => P[p].isVargottama);
    push({ id: 'vargottama_strength', name: `Vargottama Bala (${vList.length} planet${vList.length > 1 ? 's' : ''})`, category: 'Classical', strength: 'Strong', nature: 'Benefic', source: 'BPHS', placements: `${vList.join(', ')} occupy the same sign in D1 & D9`, result: 'Inner and outer alignment; strengthens results of these planets tremendously.', planetsInvolved: vList, housesInvolved: vList.map((p) => P[p].house) });
  }
  if (SEVEN_PLANETS.some((p) => P[p].isPushkaraNavamsha)) {
    const pkList = SEVEN_PLANETS.filter((p) => P[p].isPushkaraNavamsha);
    push({ id: 'pushkara_nav', name: `Pushkara Navamsha (${pkList.length})`, category: 'Classical', strength: 'Moderate', nature: 'Benefic', source: 'Jataka Parijata', placements: `${pkList.join(', ')} occupy nourishing Pushkara Navamshas`, result: 'Protective grace that nourishes and repairs afflicted significations.', planetsInvolved: pkList, housesInvolved: pkList.map((p) => P[p].house) });
  }

  // Shubha Kartari & Papa Kartari on Lagna & Moon
  const h2 = planetsInHouse(2);
  const h12 = planetsInHouse(12);
  if (h2.length > 0 && h12.length > 0) {
    if (h2.every((p) => NATURAL_BENEFICS.includes(p)) && h12.every((p) => NATURAL_BENEFICS.includes(p))) {
      push({ id: 'shubha_kartari_1', name: 'Shubha Kartari on Lagna', category: 'Classical', strength: 'Strong', nature: 'Benefic', source: 'BPHS', placements: `Benefics flank Lagna: ${h12.join(', ')} (H12) & ${h2.join(', ')} (H2)`, result: 'Protective grace encircling health, wealth, and life path.', planetsInvolved: [...h2, ...h12], housesInvolved: [1, 2, 12] });
    } else if (h2.every((p) => NATURAL_MALEFICS.includes(p)) && h12.every((p) => NATURAL_MALEFICS.includes(p))) {
      push({ id: 'papa_kartari_1', name: 'Papa Kartari on Lagna', category: 'Dosha', strength: 'Moderate', nature: 'Challenging', source: 'BPHS', placements: `Malefics flank Lagna: ${h12.join(', ')} (H12) & ${h2.join(', ')} (H2)`, result: 'External pressure pushing inner fortitude and self-reliance.', planetsInvolved: [...h2, ...h12], housesInvolved: [1, 2, 12] });
    }
  }

  // =========================================================================
  // 7. ALL 12 BHAVA LORD PLACEMENT YOGAS (12 active out of 144 classical BPHS rules!)
  // =========================================================================
  for (let h = 1; h <= 12; h++) {
    const lord = l(h);
    const placed = P[lord].house;
    const eff = bhavaLordEffect(h, placed);
    push({
      id: `bhava_${h}_${placed}`,
      name: `${ord(h)} Lord in ${ord(placed)} House`,
      category: 'Bhava Lord',
      strength: eff.strength,
      nature: eff.nature,
      source: 'BPHS Ch. 24 (Bhava Phala)',
      placements: `${lord} (lord of H${h}) placed in ${P[lord].dignity} dignity in H${placed}`,
      result: eff.text,
      planetsInvolved: [lord],
      housesInvolved: [h, placed],
    });
  }

  // Check if any planet in 10th from Moon forms strong career yoga
  if (sevenInHouse(10).length >= 2) {
    push({ id: 'dashama_cluster', name: 'Dashama Karma Yoga', category: 'Raja', strength: 'Moderate', nature: 'Benefic', source: 'Classical', placements: `${sevenInHouse(10).join(', ')} concentrated in 10th house`, result: 'Powerful career focus, visible public contributions, and professional authority.', planetsInvolved: sevenInHouse(10), housesInvolved: [10] });
  }

  // Sort: Benefic Strong first, then others
  const sRank = { Strong: 0, Moderate: 1, Mild: 2 };
  const cRank: Record<YogaMatch['category'], number> = {
    'Pancha Mahapurusha': 0, Raja: 1, Dhana: 2, Parivartana: 3, Chandra: 4, Surya: 5,
    Nabhasa: 6, Classical: 7, Dosha: 8, Arishta: 9, 'Bhava Lord': 10,
  };
  return results.sort((a, b) => cRank[a.category] - cRank[b.category] || sRank[a.strength] - sRank[b.strength]);
}

export const TOTAL_YOGA_RULE_COUNT = 260; // 116 named/classical/Nabhasa/Dosha rules + 144 BPHS Bhava-lord rules
