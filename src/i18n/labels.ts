import { LanguageCode, PlanetId, SignIndex } from '../engine/types';

export const SIGN_NAMES: Record<LanguageCode, readonly string[]> = {
  en: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'],
  hi: ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'],
  te: ['మేషం', 'వృషభం', 'మిథునం', 'కర్కాటకం', 'సింహం', 'కన్య', 'తుల', 'వృశ్చికం', 'ధనుస్సు', 'మకరం', 'కుంభం', 'మీనం'],
};

export const SIGN_SANSKRIT: readonly string[] = [
  'Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya',
  'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena',
];

export const SIGN_ABBR: Record<LanguageCode, readonly string[]> = {
  en: ['Ar', 'Ta', 'Ge', 'Cn', 'Le', 'Vi', 'Li', 'Sc', 'Sg', 'Cp', 'Aq', 'Pi'],
  hi: ['मे', 'वृ', 'मि', 'क', 'सिं', 'कन्या', 'तु', 'वृश्चि', 'ध', 'म', 'कुं', 'मी'],
  te: ['మే', 'వృ', 'మి', 'కర్', 'సిం', 'కన్', 'తు', 'వృశ్', 'ధ', 'మ', 'కుం', 'మీ'],
};

export const PLANET_NAMES: Record<LanguageCode, Record<PlanetId, string>> = {
  en: {
    Sun: 'Sun',
    Moon: 'Moon',
    Mars: 'Mars',
    Mercury: 'Mercury',
    Jupiter: 'Jupiter',
    Venus: 'Venus',
    Saturn: 'Saturn',
    Rahu: 'Rahu',
    Ketu: 'Ketu',
  },
  hi: {
    Sun: 'सूर्य',
    Moon: 'चन्द्र',
    Mars: 'मंगल',
    Mercury: 'बुध',
    Jupiter: 'गुरु',
    Venus: 'शुक्र',
    Saturn: 'शनि',
    Rahu: 'राहु',
    Ketu: 'केतु',
  },
  te: {
    Sun: 'సూర్యుడు',
    Moon: 'చంద్రుడు',
    Mars: 'కుజుడు',
    Mercury: 'బుధుడు',
    Jupiter: 'గురువు',
    Venus: 'శుక్రుడు',
    Saturn: 'శని',
    Rahu: 'రాహువు',
    Ketu: 'కేతువు',
  },
};

export const PLANET_ABBR: Record<LanguageCode, Record<PlanetId, string>> = {
  en: {
    Sun: 'Su',
    Moon: 'Mo',
    Mars: 'Ma',
    Mercury: 'Me',
    Jupiter: 'Ju',
    Venus: 'Ve',
    Saturn: 'Sa',
    Rahu: 'Ra',
    Ketu: 'Ke',
  },
  hi: {
    Sun: 'सू',
    Moon: 'चं',
    Mars: 'मं',
    Mercury: 'बु',
    Jupiter: 'गु',
    Venus: 'शु',
    Saturn: 'श',
    Rahu: 'रा',
    Ketu: 'के',
  },
  te: {
    Sun: 'సూ',
    Moon: 'చం',
    Mars: 'కు',
    Mercury: 'బు',
    Jupiter: 'గు',
    Venus: 'శు',
    Saturn: 'శ',
    Rahu: 'రా',
    Ketu: 'కే',
  },
};

export const LAGNA_ABBR: Record<LanguageCode, string> = {
  en: 'As',
  hi: 'ल',
  te: 'ల',
};

export const NAKSHATRA_NAMES: Record<LanguageCode, readonly string[]> = {
  en: [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
    'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
    'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
    'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
    'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
  ],
  hi: [
    'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा',
    'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी',
    'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
    'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा',
    'पूर्वाभाद्रपद', 'उत्तराभाद्रपद', 'रेवती',
  ],
  te: [
    'అశ్విని', 'భరణి', 'కృత్తిక', 'రోహిణి', 'మృగశిర', 'ఆరుద్ర',
    'పునర్వసు', 'పుష్యమి', 'ఆశ్లేష', 'మఖ', 'పుబ్బ', 'ఉత్తర',
    'హస్త', 'చిత్త', 'స్వాతి', 'విశాఖ', 'అనూరాధ', 'జ్యేష్ఠ',
    'మూల', 'పూర్వాషాఢ', 'ఉత్తరాషాఢ', 'శ్రవణం', 'ధనిష్ఠ', 'శతభిషం',
    'పూర్వాభాద్ర', 'ఉత్తరాభాద్ర', 'రేవతి',
  ],
};

export const VARA_NAMES: Record<LanguageCode, readonly string[]> = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  te: ['ఆదివారం', 'సోమవారం', 'మంగళవారం', 'బుధవారం', 'గురువారం', 'శుక్రవారం', 'శనివారం'],
};

export const TITHI_NAMES: Record<LanguageCode, readonly string[]> = {
  en: [
    'Shukla Pratipada', 'Shukla Dwitiya', 'Shukla Tritiya', 'Shukla Chaturthi', 'Shukla Panchami',
    'Shukla Shashthi', 'Shukla Saptami', 'Shukla Ashtami', 'Shukla Navami', 'Shukla Dashami',
    'Shukla Ekadashi', 'Shukla Dwadashi', 'Shukla Trayodashi', 'Shukla Chaturdashi', 'Purnima',
    'Krishna Pratipada', 'Krishna Dwitiya', 'Krishna Tritiya', 'Krishna Chaturthi', 'Krishna Panchami',
    'Krishna Shashthi', 'Krishna Saptami', 'Krishna Ashtami', 'Krishna Navami', 'Krishna Dashami',
    'Krishna Ekadashi', 'Krishna Dwadashi', 'Krishna Trayodashi', 'Krishna Chaturdashi', 'Amavasya',
  ],
  hi: [
    'शुक्ल प्रतिपदा', 'शुक्ल द्वितीया', 'शुक्ल तृतीया', 'शुक्ल चतुर्थी', 'शुक्ल पंचमी',
    'शुक्ल षष्ठी', 'शुक्ल सप्तमी', 'शुक्ल अष्टमी', 'शुक्ल नवमी', 'शुक्ल दशमी',
    'शुक्ल एकादशी', 'शुक्ल द्वादशी', 'शुक्ल त्रयोदशी', 'शुक्ल चतुर्दशी', 'पूर्णिमा',
    'कृष्ण प्रतिपदा', 'कृष्ण द्वितीया', 'कृष्ण तृतीया', 'कृष्ण चतुर्थी', 'कृष्ण पंचमी',
    'कृष्ण षष्ठी', 'कृष्ण सप्तमी', 'कृष्ण अष्टमी', 'कृष्ण नवमी', 'कृष्ण दशमी',
    'कृष्ण एकादशी', 'कृष्ण द्वादशी', 'कृष्ण त्रयोदशी', 'कृष्ण चतुर्दशी', 'अमावस्या',
  ],
  te: [
    'శుక్ల పాడ్యమి', 'శుక్ల విదియ', 'శుక్ల తదియ', 'శుక్ల చవితి', 'శుక్ల పంచమి',
    'శుక్ల షష్ఠి', 'శుక్ల సప్తమి', 'శుక్ల అష్టమి', 'శుక్ల నవమి', 'శుక్ల దశమి',
    'శుక్ల ఏకాదశి', 'శుక్ల ద్వాదశి', 'శుక్ల త్రయోదశి', 'శుక్ల చతుర్దశి', 'పౌర్ణమి',
    'బహుళ పాడ్యమి', 'బహుళ విదియ', 'బహుళ తదియ', 'బహుళ చవితి', 'బహుళ పంచమి',
    'బహుళ షష్ఠి', 'బహుళ సప్తమి', 'బహుళ అష్టమి', 'బహుళ నవమి', 'బహుళ దశమి',
    'బహుళ ఏకాదశి', 'బహుళ ద్వాదశి', 'బహుళ త్రయోదశి', 'బహుళ చతుర్దశి', 'అమావాస్య',
  ],
};

export const NITYA_YOGA_NAMES: Record<LanguageCode, readonly string[]> = {
  en: [
    'Vishkumbha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda',
    'Sukarma', 'Dhriti', 'Shoola', 'Ganda', 'Vriddhi', 'Dhruva',
    'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyan',
    'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla',
    'Brahma', 'Indra', 'Vaidhriti',
  ],
  hi: [
    'विष्कम्भ', 'प्रीति', 'आयुष्मान्', 'सौभाग्य', 'शोभन', 'अतिगण्ड',
    'सुकर्मा', 'धृति', 'शूल', 'गण्ड', 'वृद्धि', 'ध्रुव',
    'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयान्',
    'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल',
    'ब्रह्म', 'ऐन्द्र', 'वैधृति',
  ],
  te: [
    'విష్కంభ', 'ప్రీతి', 'ఆయుష్మాన్', 'సౌభాగ్య', 'శోభన', 'అతిగండ',
    'సుకర్మ', 'ధృతి', 'శూల', 'గండ', 'వృద్ధి', 'ధ్రువ',
    'వ్యాఘాత', 'హర్షణ', 'వజ్ర', 'సిద్ధి', 'వ్యతీపాత', 'వరీయాన్',
    'పరిఘ', 'శివ', 'సిద్ధ', 'సాధ్య', 'శుభ', 'శుక్ల',
    'బ్రహ్మ', 'ఇంద్ర', 'వైధృతి',
  ],
};

export const MASA_NAMES: Record<LanguageCode, readonly string[]> = {
  en: [
    'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada',
    'Ashwin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna',
  ],
  hi: [
    'चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद',
    'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन',
  ],
  te: [
    'చైత్రం', 'వైశాఖం', 'జ్యేష్ఠం', 'ఆషాఢం', 'శ్రావణం', 'భాద్రపదం',
    'ఆశ్వయుజం', 'కార్తీకం', 'మార్గశిరం', 'పుష్యం', 'మాఘం', 'ఫాల్గుణం',
  ],
};

export const UI_TEXT: Record<LanguageCode, Record<string, string>> = {
  en: {
    appName: 'JyotishSutra',
    workbench: 'Workbench',
    vargas: 'Vargas',
    dashas: 'Dashas',
    strengths: 'Strengths',
    yogas: 'Yogas',
    gochar: 'Gochar',
    compatibility: 'Match',
    tools: 'Tools',
    jaimini: 'Jaimini',
    settings: 'Settings',
    newChart: 'New Chart',
    nowPrashna: 'Now',
    charts: 'Charts',
    rashi: 'Rashi (D1)',
    navamsha: 'Navamsha (D9)',
    saptamsha: 'Saptamsha (D7)',
    planets: 'Planets',
    panchang: 'Panchang',
    runningDasha: 'Running Dasha',
    northIndian: 'North',
    southIndian: 'South',
    exportPng: 'PNG',
    exportPdf: 'PDF Report',
    save: 'Save',
    reset: 'Reset',
    rectify: 'Rectify Time',
    calculateYogas: 'Calculate Yogas',
    lifeEvents: 'Life Events',
    specialPoints: 'Special Points',
    ashtakavarga: 'Ashtakavarga',
    shadbala: 'Shadbala',
    bhavaBala: 'Bhava Bala',
    vimshopaka: 'Vimshopaka',
    lagna: 'Lagna',
    house: 'House',
    sign: 'Sign',
    degree: 'Degree',
    nakshatra: 'Nakshatra',
    pada: 'Pada',
    dignity: 'Dignity',
    lord: 'Lord',
    roadmap: 'Phase 2 Roadmap',
    moonRashi: 'Moon Rashi',
    ayanamshaLmt: 'Ayanamsha & LMT',
    overlayTransits: 'Overlay Live Transits (Gochar)',
    arudhaBadges: 'AL / UL Badges',
    prarabdhaGraha: 'Prarabdha Graha',
    graha: 'Graha',
    marks: 'Marks',
    baladi: 'Baladi',
    birthPanchang: 'Birth Panchang',
  },
  hi: {
    appName: 'ज्योतिषसूत्र',
    workbench: 'कार्यपटल',
    vargas: 'वर्ग',
    dashas: 'दशा',
    strengths: 'बल',
    yogas: 'योग',
    gochar: 'गोचर',
    compatibility: 'मिलान',
    tools: 'उपकरण',
    jaimini: 'जैमिनी',
    settings: 'सेटिंग्स',
    newChart: 'नई कुंडली',
    nowPrashna: 'प्रश्न',
    charts: 'कुंडलियाँ',
    rashi: 'राशि (D1)',
    navamsha: 'नवांश (D9)',
    saptamsha: 'सप्तांश (D7)',
    planets: 'ग्रह',
    panchang: 'पंचांग',
    runningDasha: 'वर्तमान दशा',
    northIndian: 'उत्तर',
    southIndian: 'दक्षिण',
    exportPng: 'PNG',
    exportPdf: 'PDF रिपोर्ट',
    save: 'सहेजें',
    reset: 'रीसेट',
    rectify: 'समय संशोधन',
    calculateYogas: 'योग गणना करें',
    lifeEvents: 'जीवन घटनाएँ',
    specialPoints: 'विशेष बिंदु',
    ashtakavarga: 'अष्टकवर्ग',
    shadbala: 'षड्बल',
    bhavaBala: 'भाव बल',
    vimshopaka: 'विंशोपक',
    lagna: 'लग्न',
    house: 'भाव',
    sign: 'राशि',
    degree: 'अंश',
    nakshatra: 'नक्षत्र',
    pada: 'पद',
    dignity: 'अवस्था',
    lord: 'स्वामी',
    roadmap: 'आगामी सुविधाएँ',
    moonRashi: 'चन्द्र राशि',
    ayanamshaLmt: 'अयनांश और LMT',
    overlayTransits: 'गोचर ग्रह ओवरले',
    arudhaBadges: 'AL / UL चिह्न',
    prarabdhaGraha: 'प्रारब्ध ग्रह',
    graha: 'ग्रह',
    marks: 'चिह्न',
    baladi: 'बालादि',
    birthPanchang: 'जन्म पंचांग',
  },
  te: {
    appName: 'జ్యోతిషసూత్రం',
    workbench: 'వర్క్‌బెంచ్',
    vargas: 'వర్గాలు',
    dashas: 'దశలు',
    strengths: 'బలాలు',
    yogas: 'యోగాలు',
    gochar: 'గోచారం',
    compatibility: 'పొంతన',
    tools: 'సాధనాలు',
    jaimini: 'జైమిని',
    settings: 'సెట్టింగ్స్',
    newChart: 'కొత్త జాతకం',
    nowPrashna: 'ప్రశ్న',
    charts: 'జాతకాలు',
    rashi: 'రాశి (D1)',
    navamsha: 'నవాంశ (D9)',
    saptamsha: 'సప్తాంశ (D7)',
    planets: 'గ్రహాలు',
    panchang: 'పంచాంగం',
    runningDasha: 'నడుస్తున్న దశ',
    northIndian: 'ఉత్తర',
    southIndian: 'దక్షిణ',
    exportPng: 'PNG',
    exportPdf: 'PDF నివేదిక',
    save: 'సేవ్',
    reset: 'రీసెట్',
    rectify: 'సమయ సవరణ',
    calculateYogas: 'యోగాలు లెక్కించు',
    lifeEvents: 'జీవిత సంఘటనలు',
    specialPoints: 'విశేష బిందువులు',
    ashtakavarga: 'అష్టకవర్గం',
    shadbala: 'షడ్బలం',
    bhavaBala: 'భావ బలం',
    vimshopaka: 'వింశోపక',
    lagna: 'లగ్నం',
    house: 'భావం',
    sign: 'రాశి',
    degree: 'డిగ్రీ',
    nakshatra: 'నక్షత్రం',
    pada: 'పాదం',
    dignity: 'స్థితి',
    lord: 'అధిపతి',
    roadmap: 'రాబోయే ఫీచర్లు',
    moonRashi: 'చంద్ర రాశి',
    ayanamshaLmt: 'అయనాంశం & LMT',
    overlayTransits: 'గోచార గ్రహాల ఓవర్‌లే',
    arudhaBadges: 'AL / UL గుర్తులు',
    prarabdhaGraha: 'ప్రారబ్ధ గ్రహం',
    graha: 'గ్రహం',
    marks: 'గుర్తులు',
    baladi: 'బాలాది',
    birthPanchang: 'జన్మ పంచాంగం',
  },
};

export function t(lang: LanguageCode, key: string): string {
  return UI_TEXT[lang]?.[key] ?? UI_TEXT.en[key] ?? key;
}

export function planetLabel(lang: LanguageCode, id: PlanetId, abbr = false): string {
  return abbr ? PLANET_ABBR[lang][id] : PLANET_NAMES[lang][id];
}

export function signLabel(lang: LanguageCode, idx: SignIndex | number, abbr = false): string {
  const i = ((idx % 12) + 12) % 12;
  return abbr ? SIGN_ABBR[lang][i] : SIGN_NAMES[lang][i];
}

export function nakshatraLabel(lang: LanguageCode, idx: number): string {
  const i = ((idx % 27) + 27) % 27;
  return NAKSHATRA_NAMES[lang][i];
}
