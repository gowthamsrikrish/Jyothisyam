import { HoroscopeChart, PlanetId, SevenPlanetId, SignIndex } from './types';
import { ALL_PLANETS, ASPECT_HOUSES, SEVEN_PLANETS, SIGN_LORDS, houseFrom, signOf } from './constants';
import { computeQuickSiderealLongitudes } from './ephemeris';

export type FunctionalRole = 'Yogakaraka' | 'Benefic' | 'Neutral' | 'Malefic';

export interface FunctionalPlanetRole {
  planet: SevenPlanetId;
  housesRuled: number[];
  role: FunctionalRole;
  isMaraka: boolean;
  isBadhaka: boolean;
  reason: { en: string; hi: string; te: string };
}

export interface FunctionalAnalysis {
  lagnaSign: SignIndex;
  badhakaHouse: number;
  badhakaLord: SevenPlanetId;
  yogakarakas: SevenPlanetId[];
  marakas: SevenPlanetId[];
  roles: FunctionalPlanetRole[];
}

/**
 * Computes Lagna-specific Functional Benefic / Malefic / Yogakaraka / Maraka / Badhaka roles
 * strictly from classical BPHS Ch. 34 house-lordship rules.
 */
export function computeFunctionalRoles(lagnaSign: SignIndex): FunctionalAnalysis {
  const housesByPlanet: Record<SevenPlanetId, number[]> = {
    Sun: [], Moon: [], Mars: [], Mercury: [], Jupiter: [], Venus: [], Saturn: [],
  };
  for (let h = 1; h <= 12; h++) {
    const sign = ((lagnaSign + h - 1) % 12) as SignIndex;
    housesByPlanet[SIGN_LORDS[sign]].push(h);
  }

  // Badhaka house: Movable (0,3,6,9) -> 11th, Fixed (1,4,7,10) -> 9th, Dual (2,5,8,11) -> 7th
  const mod = lagnaSign % 3;
  const badhakaHouse = mod === 0 ? 11 : mod === 1 ? 9 : 7;
  const badhakaLord = SIGN_LORDS[(lagnaSign + badhakaHouse - 1) % 12];

  const kendras = new Set([4, 7, 10]);
  const trikonas = new Set([5, 9]);
  const trik = new Set([6, 8, 12]);
  const mildMal = new Set([3, 11]);

  const yogakarakas: SevenPlanetId[] = [];
  const marakas: SevenPlanetId[] = [];

  const roles: FunctionalPlanetRole[] = SEVEN_PLANETS.map((p) => {
    const hs = housesByPlanet[p];
    const rulesKendra = hs.some((h) => kendras.has(h));
    const rulesTrikona = hs.some((h) => trikonas.has(h));
    const rulesLagna = hs.includes(1);
    const rulesTrik = hs.some((h) => trik.has(h));
    const rulesMildMal = hs.some((h) => mildMal.has(h));
    const isMaraka = hs.includes(2) || hs.includes(7);
    const isBadhaka = p === badhakaLord;

    if (isMaraka) marakas.push(p);

    let role: FunctionalRole = 'Neutral';
    let en = '';
    let hi = '';
    let te = '';

    if (rulesKendra && rulesTrikona) {
      role = 'Yogakaraka';
      yogakarakas.push(p);
      en = `Rules both Kendra & Trikona (${hs.join(', ')}) — supreme fortune-bringer for this Lagna.`;
      hi = `केन्द्र व त्रिकोण (${hs.join(', ')}) दोनों का स्वामी — इस लग्न का श्रेष्ठ योगकारक।`;
      te = `కేంద్ర మరియు త్రికోణ (${hs.join(', ')}) అధిపతి — ఈ లగ్నానికి అత్యుత్తమ యోగకారకుడు.`;
    } else if (rulesLagna || (rulesTrikona && !rulesTrik)) {
      role = 'Benefic';
      en = `Rules auspicious house(s) ${hs.join(', ')} — supports growth, protection, and harmony.`;
      hi = `शुभ भाव (${hs.join(', ')}) का स्वामी — उन्नति और शुभ फल देने में सहायक।`;
      te = `శుభ భావాధిపతి (${hs.join(', ')}) — అభివృద్ధి మరియు శుభ ఫలితాలను ఇస్తాడు.`;
    } else if (rulesTrik && !rulesLagna && !rulesTrikona) {
      role = 'Malefic';
      en = `Rules Dusthana house(s) ${hs.join(', ')} — challenges push effort, discipline, and resilience.`;
      hi = `त्रिक भाव (${hs.join(', ')}) का स्वामी — परिणामों के लिए अतिरिक्त प्रयास और संयम आवश्यक।`;
      te = `దుస్థాన భావాధిపతి (${hs.join(', ')}) — ఫలితాల కోసం ఎక్కువ శ్రమ, సహనం అవసరం.`;
    } else if (rulesMildMal && !rulesTrikona) {
      role = 'Malefic';
      en = `Rules Upachaya/effort house(s) ${hs.join(', ')} — rewards ambition and steady hustle.`;
      hi = `उपचय भाव (${hs.join(', ')}) का स्वामी — निरंतर प्रयास से लाभ दिलाता है।`;
      te = `ఉపచయ భావాధిపతి (${hs.join(', ')}) — నిరంతర కృషితో మంచి ఫలితాలు ఇస్తాడు.`;
    } else {
      role = 'Neutral';
      en = `Mixed lordship (${hs.join(', ')}) — results depend on placement, dignity, and aspects.`;
      hi = `मिश्रित स्वामित्व (${hs.join(', ')}) — फल स्थिति और दृष्टि पर निर्भर करेगा।`;
      te = `మిశ్రమ ఆధిపత్యం (${hs.join(', ')}) — ఫలితాలు గ్రహ స్థితి, దృష్టిపై ఆధారపడతాయి.`;
    }

    return { planet: p, housesRuled: hs, role, isMaraka, isBadhaka, reason: { en, hi, te } };
  });

  return { lagnaSign, badhakaHouse, badhakaLord, yogakarakas, marakas, roles };
}

export interface HouseAspectRow {
  house: number;
  sign: SignIndex;
  occupants: PlanetId[];
  aspectedBy: PlanetId[];
  lord: SevenPlanetId;
}

/**
 * Computes full Parashari Drishti (aspects) onto all 12 houses.
 */
export function computeHouseAspects(chart: HoroscopeChart): HouseAspectRow[] {
  const rows: HouseAspectRow[] = [];
  for (let h = 1; h <= 12; h++) {
    const sign = ((chart.lagnaSign + h - 1) % 12) as SignIndex;
    const occupants = ALL_PLANETS.filter((p) => chart.planets[p].house === h);
    const aspectedBy = ALL_PLANETS.filter((p) => {
      const pH = chart.planets[p].house;
      const dist = ((h - pH + 12) % 12) + 1;
      return ASPECT_HOUSES[p].includes(dist);
    });
    rows.push({
      house: h,
      sign,
      occupants,
      aspectedBy,
      lord: SIGN_LORDS[sign],
    });
  }
  return rows;
}

export interface DoubleTransitActivation {
  house: number;
  sign: SignIndex;
  bySaturn: 'Occupy' | 'Aspect';
  byJupiter: 'Occupy' | 'Aspect';
  theme: { en: string; hi: string; te: string };
}

const HOUSE_THEMES: Record<number, { en: string; hi: string; te: string }> = {
  1:  { en: 'Self, health & new identity', hi: 'स्वयं, स्वास्थ्य व नई शुरुआत', te: 'ఆరోగ్యం, వ్యక్తిత్వం & కొత్త ఆరంభం' },
  2:  { en: 'Wealth, savings & family', hi: 'धन, बचत व परिवार', te: 'డబ్బు, పొదుపు & కుటుంబం' },
  3:  { en: 'Courage, skills & travel', hi: 'साहस, कौशल व यात्रा', te: 'ధైర్యం, నైపుణ్యాలు & ప్రయాణం' },
  4:  { en: 'Home, property & mother', hi: 'घर, संपत्ति व माता', te: 'ఇల్లు, ఆస్తి & తల్లి' },
  5:  { en: 'Children, study & creativity', hi: 'संतान, विद्या व रचनात्मकता', te: 'సంతానం, విద్య & సృజనాత్మకత' },
  6:  { en: 'Work, health & rivals', hi: 'नौकरी, स्वास्थ्य व प्रतिस्पर्धा', te: 'ఉద్యోగం, ఆరోగ్యం & పోటీ' },
  7:  { en: 'Marriage & partnerships', hi: 'विवाह व साझेदारी', te: 'వివాహం & భాగస్వామ్యం' },
  8:  { en: 'Major transformation & research', hi: 'बड़ा परिवर्तन व शोध', te: 'పెద్ద మార్పు & పరిశోధన' },
  9:  { en: 'Fortune, guru & long travel', hi: 'भाग्य, गुरु व लंबी यात्रा', te: 'అదృష్టం, గురువు & దూర ప్రయాణం' },
  10: { en: 'Career, status & promotion', hi: 'करियर, पदोन्नति व प्रतिष्ठा', te: 'కెరీర్, పదోన్నతి & కీర్తి' },
  11: { en: 'Gains, income & goals', hi: 'आय, लाभ व इच्छा पूर्ति', te: 'ఆదాయం, లాభాలు & లక్ష్యాలు' },
  12: { en: 'Foreign lands, expenses & rest', hi: 'विदेश, खर्च व आध्यात्म', te: 'విదేశీ ప్రయాణం, ఖర్చులు & ధ్యానం' },
};

/**
 * K.N. Rao Double Transit (Gochar): detects houses simultaneously touched (occupied or fully aspected)
 * by BOTH transiting Saturn (3/7/10) and transiting Jupiter (5/7/9).
 */
export function computeDoubleTransit(
  chart: HoroscopeChart,
  transitDate = new Date(),
): {
  saturnSign: SignIndex;
  jupiterSign: SignIndex;
  activatedHouses: DoubleTransitActivation[];
} {
  const quick = computeQuickSiderealLongitudes(transitDate, chart.preferences.ayanamsha, chart.preferences.nodeType);
  const satSign = signOf(quick.Saturn.lon);
  const jupSign = signOf(quick.Jupiter.lon);
  const satH = houseFrom(satSign, chart.lagnaSign);
  const jupH = houseFrom(jupSign, chart.lagnaSign);

  const satCovers = new Map<number, 'Occupy' | 'Aspect'>();
  satCovers.set(satH, 'Occupy');
  for (const off of ASPECT_HOUSES.Saturn) satCovers.set(((satH + off - 2) % 12) + 1, 'Aspect');

  const jupCovers = new Map<number, 'Occupy' | 'Aspect'>();
  jupCovers.set(jupH, 'Occupy');
  for (const off of ASPECT_HOUSES.Jupiter) jupCovers.set(((jupH + off - 2) % 12) + 1, 'Aspect');

  const activatedHouses: DoubleTransitActivation[] = [];
  for (let h = 1; h <= 12; h++) {
    const s = satCovers.get(h);
    const j = jupCovers.get(h);
    if (s && j) {
      activatedHouses.push({
        house: h,
        sign: ((chart.lagnaSign + h - 1) % 12) as SignIndex,
        bySaturn: s,
        byJupiter: j,
        theme: HOUSE_THEMES[h],
      });
    }
  }

  return { saturnSign: satSign, jupiterSign: jupSign, activatedHouses };
}
