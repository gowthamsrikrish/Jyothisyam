export type LanguageCode = 'en' | 'hi' | 'te';

export type ChartStyle = 'north' | 'south';

export type AyanamshaType = 'lahiri' | 'raman' | 'kp' | 'true_citra';

export type NodeType = 'mean' | 'true';

export type HouseSystem = 'whole' | 'sripati' | 'equal';

export type KarakaScheme = 7 | 8;

export type ThemeMode = 'light' | 'dark';

export type AppMode = 'simple' | 'pandit';

export type SkyMood = 'auto' | 'dawn' | 'noon' | 'dusk' | 'night';

export type SolarEventStatus = 'calculated' | 'polar_day' | 'polar_night' | 'unavailable';

export type AscendantStatus = 'calculated' | 'high_latitude_unstable';

export type DstResolution = 'standard' | 'ambiguous_earlier' | 'nonexistent_shifted';

export interface SunriseSunsetResult {
  sunriseUTC: Date | null;
  sunsetUTC: Date | null;
  isDayBirth: boolean;
  status: SolarEventStatus;
}

export type PlanetId =
  | 'Sun'
  | 'Moon'
  | 'Mars'
  | 'Mercury'
  | 'Jupiter'
  | 'Venus'
  | 'Saturn'
  | 'Rahu'
  | 'Ketu';

export type SevenPlanetId =
  | 'Sun'
  | 'Moon'
  | 'Mars'
  | 'Mercury'
  | 'Jupiter'
  | 'Venus'
  | 'Saturn';

export type SignIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export type VargaCode =
  | 'D1' | 'D2' | 'D3' | 'D4' | 'D5' | 'D6' | 'D7' | 'D8' | 'D9' | 'D10'
  | 'D11' | 'D12' | 'D16' | 'D20' | 'D24' | 'D27' | 'D30' | 'D40' | 'D45' | 'D60'
  | 'D72' | 'D81' | 'D108';

export type DashaSystemId =
  | 'vimshottari'
  | 'yogini'
  | 'ashtottari'
  | 'chara'
  | 'kalachakra'
  | 'narayana'
  | 'sthira'
  | 'chakra'
  | 'shastihayani'
  | 'dwadashottari'
  | 'shodashottari'
  | 'chaturashiti'
  | 'dwisaptati'
  | 'nirayanashoola'
  | 'mandook';

export type DignityType =
  | 'Exalted'
  | 'Moolatrikona'
  | 'Own'
  | 'GreatFriend'
  | 'Friend'
  | 'Neutral'
  | 'Enemy'
  | 'GreatEnemy'
  | 'Debilitated';

export type LifeEventCategory =
  | 'Marriage'
  | 'Career'
  | 'Education'
  | 'Child'
  | 'Health'
  | 'Travel'
  | 'Property'
  | 'Spiritual'
  | 'Other';

export interface LifeEvent {
  id: string;
  title: string;
  category: LifeEventCategory;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface BirthData {
  id: string;
  name: string;
  gender?: 'M' | 'F' | 'O';
  date: string; // YYYY-MM-DD
  time: string; // HH:MM:SS
  timezone: string; // IANA timezone e.g. 'Asia/Kolkata' or offset like '+05:30'
  tzOffsetMinutes?: number; // explicit override if custom offset used
  placeName: string;
  latitude: number; // +N, -S
  longitude: number; // +E, -W
  notes?: string;
  tags?: string[];
  events?: LifeEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface AppPreferences {
  language: LanguageCode;
  chartStyle: ChartStyle;
  ayanamsha: AyanamshaType;
  nodeType: NodeType;
  houseSystem: HouseSystem;
  karakaScheme: KarakaScheme;
  theme: ThemeMode;
  horaMethod: 'parashara' | 'kashinath';
  drekkanaMethod: 'parashara' | 'jagannatha';
  showDegreesInChart: boolean;
  showRetroInChart: boolean;
  showTransitsInWorkbench: boolean;
  masaSystem: 'amanta' | 'purnimanta';
  appMode?: AppMode;
  skyMood?: SkyMood;
}

export interface CityEntry {
  n: string; // city name
  s: string; // state / region
  c: string; // country
  lat: number;
  lon: number;
  tz: string; // IANA timezone
  p?: number; // population tier / rough rank
}

export interface PlanetPosition {
  id: PlanetId;
  tropicalLon: number; // 0..360
  siderealLon: number; // 0..360
  latitude: number;
  declination: number;
  speed: number; // deg/day
  isRetrograde: boolean;
  isCombust: boolean;
  sign: SignIndex;
  degreeInSign: number; // 0..30
  house: number; // 1..12 (whole sign from Lagna)
  chalitHouse: number; // 1..12 (from house cusps)
  nakshatraIndex: number; // 0..26
  nakshatraPada: number; // 1..4
  nakshatraLord: PlanetId;
  navamshaSign: SignIndex;
  dignity: DignityType;
  isVargottama: boolean;
  isPushkaraNavamsha: boolean;
  isPushkaraBhaga: boolean;
  isMrityuBhaga: boolean;
  inPlanetaryWarWith?: PlanetId;
  baladiAvastha: string;
  jagradadiAvastha: string;
  deeptadiAvastha: string;
}

export interface HouseCusp {
  house: number; // 1..12
  sign: SignIndex;
  startLon: number;
  midLon: number;
  endLon: number;
  lord: SevenPlanetId;
}

export interface PanchangInfo {
  tithiIndex: number; // 0..29
  tithiName: string;
  tithiPercentLeft: number;
  paksha: 'Shukla' | 'Krishna';
  tithiLord: PlanetId;
  varaIndex: number; // Vedic Hindu weekday (0=Sun..6=Sat, changes at sunrise)
  varaName: string;
  varaLord: SevenPlanetId;
  civilVaraIndex: number; // Local civil calendar weekday (changes at midnight)
  isBeforeSunrise: boolean; // True when selected time is strictly before local sunrise
  nakshatraIndex: number; // 0..26
  nakshatraName: string;
  nakshatraPada: number;
  nakshatraPercentLeft: number;
  nakshatraLord: PlanetId;
  yogaIndex: number; // 0..26
  yogaName: string;
  yogaPercentLeft: number;
  karanaIndex: number; // 0..59 slot
  karanaName: string;
  masaIndex: number; // 0..11 (Chaitra..Phalguna)
  masaName: string;
  masaSystem: 'amanta' | 'purnimanta';
  isAdhikaMasa: boolean;
  samvatsaraIndex: number; // 0..59
  samvatsaraName: string;
  tithiEndLocal?: string;
  nakshatraEndLocal?: string;
  yogaEndLocal?: string;
  sunriseLocal: string;
  sunsetLocal: string;
  sunriseUTC: Date | null;
  sunsetUTC: Date | null;
  solarStatus: SolarEventStatus;
  dayDurationHours: number;
  rahuKaal: [string, string];
  yamaganda: [string, string];
  gulikaKaal: [string, string];
  abhijitMuhurta: [string, string];
  brahmaMuhurta: [string, string];
  durmuhurtam: Array<[string, string]>;
  varjyam: [string, string];
  amritKalam: [string, string];
  sunSign: SignIndex;
  moonSign: SignIndex;
  ayana: 'Uttarayana' | 'Dakshinayana';
}

export interface VargaChart {
  code: VargaCode;
  division: number;
  name: string;
  meaning: string;
  lagnaSign: SignIndex;
  lagnaDeg: number;
  planets: Record<PlanetId, { sign: SignIndex; deg: number; house: number; deity?: string }>;
  vargottamaCount: number;
}

export interface DashaNode {
  system: DashaSystemId;
  level: 1 | 2 | 3 | 4; // MD, AD, PD, SD
  lord: string; // PlanetId or sign name for Chara/Kalachakra
  signIndex?: SignIndex;
  startDate: Date;
  endDate: Date;
  durationDays: number;
  subPeriods?: DashaNode[];
}

export interface DashaResult {
  system: DashaSystemId;
  name: string;
  description: string;
  totalYears: number;
  applicability: string;
  balanceText: string;
  periods: DashaNode[];
  currentChain: DashaNode[];
}

export interface ShadbalaRow {
  planet: SevenPlanetId;
  sthana: {
    uchcha: number;
    saptavargaja: number;
    ojayugma: number;
    kendradi: number;
    drekkana: number;
    total: number;
  };
  dig: number;
  kala: {
    natonnata: number;
    paksha: number;
    tribhaga: number;
    abdaMasaDinaHora: number;
    ayana: number;
    yuddha: number;
    total: number;
  };
  chesta: number;
  naisargika: number;
  drik: number;
  totalVirupas: number;
  totalRupas: number;
  requiredRupas: number;
  ratio: number;
  isStrong: boolean;
  rank: number;
  ishtaPhala: number;
  kashtaPhala: number;
}

export interface BhavaBalaRow {
  house: number;
  sign: SignIndex;
  lord: SevenPlanetId;
  bhavadhipati: number;
  bhavDig: number;
  bhavDrishti: number;
  totalVirupas: number;
  totalRupas: number;
  rank: number;
}

export interface VimshopakaRow {
  planet: SevenPlanetId;
  shadvarga: number;
  saptavarga: number;
  dashavarga: number;
  shodashavarga: number;
}

export interface AshtakavargaData {
  bav: Record<SevenPlanetId, number[]>; // 12 signs each (0..8)
  lagnaBav: number[]; // 12 signs
  sav: number[]; // 12 signs sum of 7 planets (total 337)
  savTrikona: number[];
  savEkadhipatya: number[];
  prastara: Record<SevenPlanetId, number[][]>; // 8 contributors (Sun..Sat, Lagna) x 12 signs
  sarvaTotal: number;
}

export interface SpecialPoint {
  key: string;
  label: string;
  category: 'Lagna' | 'Upagraha' | 'Sphuta' | 'Special';
  siderealLon: number;
  sign: SignIndex;
  degreeInSign: number;
  house: number;
  nakshatraIndex: number;
  nakshatraPada: number;
  description: string;
}

export interface JaiminiData {
  karakas: Array<{
    code: string;
    name: string;
    planet: PlanetId;
    degInSign: number;
    sign: SignIndex;
    house: number;
  }>;
  arudhaPadas: Array<{
    house: number;
    code: string;
    sign: SignIndex;
    houseFromLagna: number;
  }>;
  atmakaraka: PlanetId;
  amatyakaraka: PlanetId;
  karakamshaSign: SignIndex;
  swamshaSign: SignIndex;
  argala: Array<{
    house: number;
    primary: PlanetId[];
    virodha: PlanetId[];
    secondary: PlanetId[];
  }>;
  rudra: SevenPlanetId;
  maheshwara: SevenPlanetId;
}

export interface YogaMatch {
  id: string;
  name: string;
  category:
    | 'Pancha Mahapurusha'
    | 'Raja'
    | 'Dhana'
    | 'Chandra'
    | 'Surya'
    | 'Parivartana'
    | 'Nabhasa'
    | 'Dosha'
    | 'Arishta'
    | 'Bhava Lord'
    | 'Classical';
  strength: 'Strong' | 'Moderate' | 'Mild';
  nature: 'Benefic' | 'Challenging' | 'Mixed';
  source: string;
  placements: string;
  result: string;
  planetsInvolved: PlanetId[];
  housesInvolved: number[];
}

export interface HoroscopeChart {
  birth: BirthData;
  preferences: AppPreferences;
  utcDate: Date;
  julianDay: number;
  ayanamshaValue: number;
  ayanamshaName: string;
  localMeanTimeStr: string;
  tzOffsetMinutes: number;
  lagnaLon: number;
  lagnaSign: SignIndex;
  lagnaDegreeInSign: number;
  lagnaNakshatraIndex: number;
  lagnaNakshatraPada: number;
  mcLon: number;
  moonSign: SignIndex;
  sunSign: SignIndex;
  isDayBirth: boolean;
  ascendantStatus: AscendantStatus;
  solarStatus: SolarEventStatus;
  dstResolution?: DstResolution;
  planets: Record<PlanetId, PlanetPosition>;
  planetList: PlanetPosition[];
  houses: HouseCusp[];
  panchang: PanchangInfo;
  vargas: Record<VargaCode, VargaChart>;
  shadbala: ShadbalaRow[];
  bhavaBala: BhavaBalaRow[];
  vimshopaka: VimshopakaRow[];
  ashtakavarga: AshtakavargaData;
  specialPoints: SpecialPoint[];
  prarabdhaGraha: {
    lord: PlanetId;
    nakshatraIndex: number;
    house: number;
    sign: SignIndex;
  };
  jaimini: JaiminiData;
}

export interface TransitOverlay {
  date: Date;
  planets: Record<PlanetId, {
    siderealLon: number;
    sign: SignIndex;
    degreeInSign: number;
    nakshatraIndex: number;
    nakshatraPada: number;
    isRetrograde: boolean;
    houseFromLagna: number;
    houseFromMoon: number;
    bavScore: number;
    savScore: number;
    hasVedha: boolean;
    vedhaBy?: PlanetId[];
    isFavorableFromMoon: boolean;
  }>;
  sadeSati: {
    active: boolean;
    phase: 'None' | 'Rising (12th)' | 'Peak (1st)' | 'Setting (2nd)' | 'Dhaiya (4th)' | 'Dhaiya (8th)';
    saturnHouseFromMoon: number;
  };
}

export interface TransitEvent {
  date: Date;
  planet: PlanetId;
  type: 'Rashi Ingress' | 'Nakshatra Entry' | 'Station Retrograde' | 'Station Direct' | 'Conjunction';
  detail: string;
  sign: SignIndex;
}

export interface CompatibilityResult {
  groom: HoroscopeChart;
  bride: HoroscopeChart;
  ashtakoota: Array<{
    name: string;
    maxPoints: number;
    points: number;
    groomValue: string;
    brideValue: string;
    note: string;
  }>;
  totalPoints: number;
  maxPoints: number;
  verdict: 'Excellent' | 'Good' | 'Average' | 'Challenging';
  doshas: {
    nadiDosha: boolean;
    nadiCancelled: boolean;
    bhakootDosha: boolean;
    bhakootCancelled: boolean;
    ganaDosha: boolean;
  };
  mangalDosha: {
    groomFromLagna: boolean;
    groomFromMoon: boolean;
    groomFromVenus: boolean;
    groomActive: boolean;
    brideFromLagna: boolean;
    brideFromMoon: boolean;
    brideFromVenus: boolean;
    brideActive: boolean;
    cancelled: boolean;
    summary: string;
  };
  dashakoota: Array<{
    name: string;
    status: 'Match' | 'Neutral' | 'Mismatch';
    note: string;
  }>;
}
