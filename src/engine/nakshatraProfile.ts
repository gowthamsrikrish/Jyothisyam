import { LanguageCode, PlanetId } from './types';

export interface NakshatraDeepProfile {
  index: number;
  ruler: PlanetId;
  deity: string;
  symbol: string;
  gana: 'Deva' | 'Manushya' | 'Rakshasa';
  nadi: 'Adi' | 'Madhya' | 'Antya';
  yoni: string;
  element: string;
  syllables: [string, string, string, string]; // 4 Pada Aksharas (Baby naming syllables!)
}

export const NAKSHATRA_PROFILES: readonly NakshatraDeepProfile[] = [
  { index: 0,  ruler: 'Ketu',    deity: 'Ashwini Kumaras',   symbol: 'Horse’s head',        gana: 'Deva',     nadi: 'Adi',    yoni: 'Horse',    element: 'Earth', syllables: ['Chu', 'Che', 'Cho', 'La'] },
  { index: 1,  ruler: 'Venus',   deity: 'Yama',              symbol: 'Yoni / vessel',       gana: 'Manushya', nadi: 'Madhya', yoni: 'Elephant', element: 'Earth', syllables: ['Li', 'Lu', 'Le', 'Lo'] },
  { index: 2,  ruler: 'Sun',     deity: 'Agni',              symbol: 'Flame / blade',       gana: 'Rakshasa', nadi: 'Antya',  yoni: 'Sheep',    element: 'Earth', syllables: ['A', 'I', 'U', 'E'] },
  { index: 3,  ruler: 'Moon',    deity: 'Brahma (Prajapati)',symbol: 'Chariot / ox-cart',   gana: 'Manushya', nadi: 'Antya',  yoni: 'Serpent',  element: 'Earth', syllables: ['O', 'Va', 'Vi', 'Vu'] },
  { index: 4,  ruler: 'Mars',    deity: 'Soma',              symbol: 'Deer’s head',         gana: 'Deva',     nadi: 'Madhya', yoni: 'Serpent',  element: 'Earth', syllables: ['Ve', 'Vo', 'Ka', 'Ki'] },
  { index: 5,  ruler: 'Rahu',    deity: 'Rudra',             symbol: 'Teardrop / diamond',  gana: 'Manushya', nadi: 'Adi',    yoni: 'Dog',      element: 'Water', syllables: ['Ku', 'Gha', 'Ng', 'Chha'] },
  { index: 6,  ruler: 'Jupiter', deity: 'Aditi',             symbol: 'Bow & quiver',        gana: 'Deva',     nadi: 'Adi',    yoni: 'Cat',      element: 'Water', syllables: ['Ke', 'Ko', 'Ha', 'Hi'] },
  { index: 7,  ruler: 'Saturn',  deity: 'Brihaspati',        symbol: 'Lotus / udder',       gana: 'Deva',     nadi: 'Madhya', yoni: 'Sheep',    element: 'Water', syllables: ['Hu', 'He', 'Ho', 'Da'] },
  { index: 8,  ruler: 'Mercury', deity: 'Nagas (Serpents)',  symbol: 'Coiled serpent',      gana: 'Rakshasa', nadi: 'Antya',  yoni: 'Cat',      element: 'Water', syllables: ['Di', 'Du', 'De', 'Do'] },
  { index: 9,  ruler: 'Ketu',    deity: 'Pitris (Ancestors)',symbol: 'Royal throne',        gana: 'Rakshasa', nadi: 'Antya',  yoni: 'Rat',      element: 'Water', syllables: ['Ma', 'Mi', 'Mu', 'Me'] },
  { index: 10, ruler: 'Venus',   deity: 'Bhaga',             symbol: 'Front legs of bed',   gana: 'Manushya', nadi: 'Madhya', yoni: 'Rat',      element: 'Water', syllables: ['Mo', 'Ta', 'Ti', 'Tu'] },
  { index: 11, ruler: 'Sun',     deity: 'Aryaman',           symbol: 'Back legs of bed',    gana: 'Manushya', nadi: 'Adi',    yoni: 'Cow',      element: 'Fire',  syllables: ['Te', 'To', 'Pa', 'Pi'] },
  { index: 12, ruler: 'Moon',    deity: 'Savitri',           symbol: 'Open palm / hand',    gana: 'Deva',     nadi: 'Adi',    yoni: 'Buffalo',  element: 'Fire',  syllables: ['Pu', 'Sha', 'Na', 'Tha'] },
  { index: 13, ruler: 'Mars',    deity: 'Vishwakarma',       symbol: 'Bright jewel / pearl',gana: 'Rakshasa', nadi: 'Madhya', yoni: 'Tiger',    element: 'Fire',  syllables: ['Pe', 'Po', 'Ra', 'Ri'] },
  { index: 14, ruler: 'Rahu',    deity: 'Vayu',              symbol: 'Young shoot / coral', gana: 'Deva',     nadi: 'Antya',  yoni: 'Buffalo',  element: 'Fire',  syllables: ['Ru', 'Re', 'Ro', 'Ta'] },
  { index: 15, ruler: 'Jupiter', deity: 'Indra-Agni',        symbol: 'Triumphal arch',      gana: 'Rakshasa', nadi: 'Antya',  yoni: 'Tiger',    element: 'Fire',  syllables: ['Ti', 'Tu', 'Te', 'To'] },
  { index: 16, ruler: 'Saturn',  deity: 'Mitra',             symbol: 'Lotus flower',        gana: 'Deva',     nadi: 'Madhya', yoni: 'Deer',     element: 'Fire',  syllables: ['Na', 'Ni', 'Nu', 'Ne'] },
  { index: 17, ruler: 'Mercury', deity: 'Indra',             symbol: 'Umbrella / earring',  gana: 'Rakshasa', nadi: 'Adi',    yoni: 'Deer',     element: 'Air',   syllables: ['No', 'Ya', 'Yi', 'Yu'] },
  { index: 18, ruler: 'Ketu',    deity: 'Nirriti',           symbol: 'Tied roots',          gana: 'Rakshasa', nadi: 'Adi',    yoni: 'Dog',      element: 'Air',   syllables: ['Ye', 'Yo', 'Bha', 'Bhi'] },
  { index: 19, ruler: 'Venus',   deity: 'Apah (Water)',      symbol: 'Elephant tusk / fan', gana: 'Manushya', nadi: 'Madhya', yoni: 'Monkey',   element: 'Air',   syllables: ['Bhu', 'Dha', 'Pha', 'Dha'] },
  { index: 20, ruler: 'Sun',     deity: 'Vishvedevas',       symbol: 'Elephant tusk / plank',gana:'Manushya', nadi: 'Antya',  yoni: 'Mongoose', element: 'Air',   syllables: ['Bhe', 'Bho', 'Ja', 'Ji'] },
  { index: 21, ruler: 'Moon',    deity: 'Vishnu',            symbol: 'Ear / 3 footprints',  gana: 'Deva',     nadi: 'Antya',  yoni: 'Monkey',   element: 'Air',   syllables: ['Ju', 'Je', 'Jo', 'Gha'] },
  { index: 22, ruler: 'Mars',    deity: 'Eight Vasus',       symbol: 'Drum (Mridanga)',     gana: 'Rakshasa', nadi: 'Madhya', yoni: 'Lion',     element: 'Ether', syllables: ['Ga', 'Gi', 'Gu', 'Ge'] },
  { index: 23, ruler: 'Rahu',    deity: 'Varuna',            symbol: 'Empty circle',        gana: 'Rakshasa', nadi: 'Adi',    yoni: 'Horse',    element: 'Ether', syllables: ['Go', 'Sa', 'Si', 'Su'] },
  { index: 24, ruler: 'Jupiter', deity: 'Aja Ekapada',       symbol: 'Two-faced / sword',   gana: 'Manushya', nadi: 'Adi',    yoni: 'Lion',     element: 'Ether', syllables: ['Se', 'So', 'Da', 'Di'] },
  { index: 25, ruler: 'Saturn',  deity: 'Ahir Budhnya',      symbol: 'Twins / serpent',     gana: 'Manushya', nadi: 'Madhya', yoni: 'Cow',      element: 'Ether', syllables: ['Du', 'Tha', 'Jha', 'Jna'] },
  { index: 26, ruler: 'Mercury', deity: 'Pushan',            symbol: 'Fish / drum',         gana: 'Deva',     nadi: 'Antya',  yoni: 'Elephant', element: 'Ether', syllables: ['De', 'Do', 'Cha', 'Chi'] },
];

export interface TarabalaInfo {
  taraIndex: number; // 1..9
  name: string;
  favorable: boolean;
  meaning: { en: string; hi: string; te: string };
}

const TARA_TABLE: readonly Omit<TarabalaInfo, 'taraIndex'>[] = [
  { name: 'Janma',         favorable: false, meaning: { en: 'Caution / sensitive personal energy', hi: 'सावधानी रखें / संवेदनशील दिन', te: 'జాగ్రత్త / సున్నితమైన రోజు' } },
  { name: 'Sampat',        favorable: true,  meaning: { en: 'Prosperity, growth & smooth gains', hi: 'समृद्धि, लाभ और शुभ दिन', te: 'సంపద, అభివృద్ధి & శుభ దినం' } },
  { name: 'Vipat',         favorable: false, meaning: { en: 'Avoid hasty risks or conflicts', hi: 'जोखिम व विवाद से बचें', te: 'తొందరపాటు నిర్ణయాలు వద్దు' } },
  { name: 'Kshema',        favorable: true,  meaning: { en: 'Well-being, peace & protection', hi: 'कुशलता, शांति और सुरक्षा', te: 'క్షేమం, శాంతి & రక్షణ' } },
  { name: 'Pratyak',       favorable: false, meaning: { en: 'Minor delays — stay patient', hi: 'छोटी रुकावटें — धैर्य रखें', te: 'చిన్న ఆటంకాలు — సహనం పాటించండి' } },
  { name: 'Sadhaka',       favorable: true,  meaning: { en: 'Achievement, success & completion', hi: 'कार्य सिद्धि और सफलता', te: 'కార్యసిద్ధి & విజయం' } },
  { name: 'Naidhana',      favorable: false, meaning: { en: 'Rest, postpone brand-new starts', hi: 'विश्राम करें, नए कार्य टालें', te: 'కొత్త పనులు వాయిదా వేయండి' } },
  { name: 'Mitra',         favorable: true,  meaning: { en: 'Supportive allies & harmony', hi: 'मित्रों का सहयोग और अनुकूलता', te: 'మిత్రుల సహకారం & శుభం' } },
  { name: 'Parama Mitra',  favorable: true,  meaning: { en: 'Very auspicious & uplifting day', hi: 'अत्यंत शुभ और उत्साहवर्धक दिन', te: 'అత్యంత శుభకరమైన రోజు' } },
];

export function computeTarabala(birthNakIdx: number, todayNakIdx: number): TarabalaInfo {
  const dist = ((todayNakIdx - birthNakIdx + 27) % 27);
  const idx0 = dist % 9; // 0=Janma..8=Parama Mitra
  return { taraIndex: idx0 + 1, ...TARA_TABLE[idx0] };
}

export function computeChandrabala(
  birthMoonSign: number,
  todayMoonSign: number,
  lang: LanguageCode,
): { houseFromMoon: number; favorable: boolean; label: string } {
  const h = (((todayMoonSign - birthMoonSign) % 12) + 12) % 12 + 1;
  const favorable = [1, 3, 6, 7, 10, 11].includes(h);
  const label = favorable
    ? lang === 'hi' ? `चन्द्रबल अनुकूल (${h}वाँ भाव)` : lang === 'te' ? `చంద్రబలం శుభం (${h}వ భావం)` : `Chandrabala Favorable (H${h})`
    : lang === 'hi' ? `चन्द्रबल सामान्य (${h}वाँ भाव)` : lang === 'te' ? `చంద్రబలం సాధారణం (${h}వ భావం)` : `Chandrabala Mild (${h === 8 ? 'Chandrashtama!' : `H${h}`})`;
  return { houseFromMoon: h, favorable, label };
}
