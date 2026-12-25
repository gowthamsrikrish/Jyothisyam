import {
  AppPreferences,
  HoroscopeChart,
  LanguageCode,
  PanchangInfo,
  PlanetId,
  SignIndex,
} from './types';
import { calculateHoroscope } from './horoscope';
import { computeAscendantAndMC, computeQuickSiderealLongitudes, computeSunriseSunset } from './ephemeris';
import { getAyanamshaDeg } from './ayanamsha';
import { dateToJulianDay, formatUtcInOffset, localToUtcDate } from './julian';
import { houseFrom, norm180, norm360, signOf } from './constants';
import { NAKSHATRA_PROFILES, computeChandrabala, computeTarabala } from './nakshatraProfile';
import { MASA_NAMES, NAKSHATRA_NAMES, SIGN_NAMES, TITHI_NAMES, VARA_NAMES } from '../i18n/labels';

export type MuhurthamEventType =
  | 'wedding'
  | 'grihaPravesham'
  | 'land'
  | 'vehicle'
  | 'delivery'
  | 'namakaranam'
  | 'annaprashana'
  | 'business'
  | 'borewell'
  | 'vehiclePooja'
  | 'satyanarayana'
  | 'generalPuja';

export interface MuhurthamPerson {
  name: string;
  moonSign: SignIndex;
  moonNakIdx: number;
}

export interface MuhurthamEventMeta {
  id: MuhurthamEventType;
  label: Record<LanguageCode, string>;
  shortDesc: Record<LanguageCode, string>;
  goodNakshatras: readonly number[];
  goodWeekdays: readonly number[]; // 0=Sun..6=Sat
  preferredLagnas: readonly SignIndex[];
  preferShukla: boolean;
  strictShunyaMasas: boolean;
  strictAdhikaMasa: boolean;
  strictGuruMoudhyami: boolean;
  strictShukraMoudhyami: boolean;
  avoidWeekdays: readonly number[];
  needsTwoPeople?: boolean;
  medicalSafetyNote?: boolean;
  checklist: Record<LanguageCode, string[]>;
}

// Amanta Telugu Shunya Masas: Ashadha(3), Bhadrapada(5), Pushya(9)
const SHUNYA_MASAS = new Set([3, 5, 9]);
// Rikta Tithis (0-indexed): 4th(3), 9th(8), 14th(13), 19th(18), 24th(23), 29th(28), Amavasya(29)
const RIKTA_TITHIS = new Set([3, 8, 13, 18, 23, 28, 29]);
// Harsh Tithis avoided strictly in Telugu Muhurtham: Ashtami(7,22), Navami(8,23), Chaturdashi(13,28), Amavasya(29), Pratipada(0,15)
const STRICT_AVOID_TITHIS = new Set([0, 3, 7, 8, 13, 15, 18, 22, 23, 28, 29]);

export const MUHURTHAM_EVENTS: Record<MuhurthamEventType, MuhurthamEventMeta> = {
  wedding: {
    id: 'wedding',
    label: { en: 'Wedding (Vivaham)', hi: 'विवाह मुहूर्त', te: 'వివాహ ముహూర్తం' },
    shortDesc: {
      en: 'Bride + Groom Tarabala, Chandrabala, Guru/Ravi Bala & Ashtama Shuddhi',
      hi: 'वधू + वर ताराबल, चन्द्रबल, गुरु/रवि बल व अष्टम शुद्धि',
      te: 'వధూవరుల తారాబలం, చంద్రబలం, గురు/రవి బలం & అష్టమ శుద్ధి',
    },
    goodNakshatras: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26],
    goodWeekdays: [1, 3, 4, 5],
    preferredLagnas: [1, 2, 3, 5, 6, 8, 11],
    preferShukla: true,
    strictShunyaMasas: true,
    strictAdhikaMasa: true,
    strictGuruMoudhyami: true,
    strictShukraMoudhyami: true,
    avoidWeekdays: [2, 6],
    needsTwoPeople: true,
    checklist: {
      en: [
        '1. Check Masa & Moudhyami: Avoid Ashadha, Bhadrapada, Pushya (Shunya Masas), Adhika Masa, and Guru/Shukra Moudhyami (combustion).',
        '2. Verify Bride’s Guru Bala (Jupiter in 2, 5, 7, 9, 11 from Bride’s Moon) & Groom’s Ravi Bala (Sun in 3, 6, 10, 11 from Groom’s Moon).',
        '3. Confirm Tarabala (Sampat, Kshema, Sadhaka, Mitra, Parama Mitra) and Chandrabala (not 8th/Chandrashtama) for both Bride & Groom.',
        '4. Choose an auspicious Muhurtha Lagna with Ashtama Shuddhi (no malefic in the 8th house from Lagna).',
        '5. Avoid Rahu Kaal, Yamagandam, Durmuhurtam, and Varjyam — then finalize the exact Sumuhurtham with your family Purohit.',
      ],
      hi: [
        '1. मास व मौढ्यमी जाँचें: आषाढ़, भाद्रपद, पौष, अधिक मास और गुरु/शुक्र अस्त (मौढ्यमी) टालें।',
        '2. वधू का गुरु बल (चन्द्र से 2,5,7,9,11) और वर का रवि बल (चन्द्र से 3,6,10,11) देखें।',
        '3. दोनों के लिए शुभ ताराबल व चन्द्रबल (अष्टम चन्द्र नहीं) सुनिश्चित करें।',
        '4. अष्टम शुद्धि वाला शुभ विवाह लग्न चुनें (लग्न से 8वें भाव में पाप ग्रह न हो)।',
        '5. राहुकाल, यमगंड, दुर्मुहूर्त व वर्ज्यम टालकर पुरोहित जी से अंतिम समय तय करें।',
      ],
      te: [
        '1. మాసం & మౌఢ్యమి: ఆషాఢం, భాద్రపదం, పుష్యం (శూన్య మాసాలు), అధిక మాసం మరియు గురు/శుక్ర మౌఢ్యమి లేకుండా చూడాలి.',
        '2. వధువుకు గురు బలం (జన్మ రాశి నుండి 2, 5, 7, 9, 11) మరియు వరునికి రవి బలం (3, 6, 10, 11) పరిశీలించాలి.',
        '3. ఇద్దరికీ శుభ తారాబలం (సంపత్, క్షేమ, సాధక, మిత్ర, పరమమిత్ర) & చంద్రబలం (చంద్రాష్టమం లేకుండా) ఉండాలి.',
        '4. సుముహూర్త లగ్నానికి అష్టమ శుద్ధి (లగ్నం నుండి 8వ భావంలో పాప గ్రహాలు లేకుండా) తప్పనిసరి.',
        '5. రాహుకాలం, యమగండం, దుర్ముహూర్తం, వర్జ్యం లేకుండా చూసి పురోహితునితో తుది సమయం నిర్ణయించాలి.',
      ],
    },
  },
  grihaPravesham: {
    id: 'grihaPravesham',
    label: { en: 'Griha Pravesham', hi: 'गृह प्रवेश', te: 'గృహ ప్రవేశం' },
    shortDesc: {
      en: 'Housewarming · Shukla Paksha, Fixed/Dual Lagna & Owner Tarabala',
      hi: 'शुक्ल पक्ष, स्थिर/द्विस्वभाव लग्न व गृहस्वामी ताराबल',
      te: 'శుక్ల పక్షం, స్థిర/ద్విస్వభావ లగ్నం & యజమాని తారాబలం',
    },
    goodNakshatras: [3, 4, 6, 7, 11, 12, 13, 16, 20, 21, 22, 25, 26],
    goodWeekdays: [1, 3, 4, 5],
    preferredLagnas: [1, 2, 4, 5, 8, 10, 11],
    preferShukla: true,
    strictShunyaMasas: true,
    strictAdhikaMasa: true,
    strictGuruMoudhyami: true,
    strictShukraMoudhyami: true,
    avoidWeekdays: [2, 6],
    needsTwoPeople: true,
    checklist: {
      en: [
        '1. Preferred Telugu months (Amanta): Vaishakha, Jyeshtha, Shravana, Kartika, Margashirsha, Magha, Phalguna (avoid Ashadha, Bhadrapada, Pushya).',
        '2. Avoid Guru & Shukra Moudhyami (combustion) and Adhika Masa.',
        '3. Prefer Shukla Paksha Dwitiya, Tritiya, Panchami, Saptami, Dashami, Ekadashi, Dwadashi, Trayodashi.',
        '4. Select a Fixed or Dual Lagna (Vrishabha, Mithuna, Simha, Kanya, Dhanu, Kumbha, Meena) with Ashtama Shuddhi.',
        '5. Verify Tarabala & Chandrabala for the homeowner (and spouse if available); avoid Rahu Kaal, Durmuhurtam & Varjyam.',
      ],
      hi: [
        '1. शुभ मास: वैशाख, ज्येष्ठ, श्रावण, कार्तिक, मार्गशीर्ष, माघ, फाल्गुन (आषाढ़, भाद्रपद, पौष टालें)।',
        '2. गुरु/शुक्र अस्त और अधिक मास से बचें।',
        '3. शुक्ल पक्ष की द्वितीया, तृतीया, पंचमी, सप्तमी, दशमी, एकादशी, द्वादशी, त्रयोदशी श्रेष्ठ हैं।',
        '4. स्थिर या द्विस्वभाव लग्न (वृष, मिथुन, सिंह, कन्या, धनु, कुंभ, मीन) अष्टम शुद्धि के साथ चुनें।',
        '5. गृहस्वामी (व जीवनसाथी) का ताराबल व चन्द्रबल जाँचें; राहुकाल व वर्ज्यम टालें।',
      ],
      te: [
        '1. శుభ మాసాలు: వైశాఖం, జ్యేష్ఠం, శ్రావణం, కార్తీకం, మార్గశిరం, మాఘం, ఫాల్గుణం (ఆషాఢం, భాద్రపదం, పుష్యం వద్దు).',
        '2. గురు/శుక్ర మౌఢ్యమి మరియు అధిక మాసం లేకుండా చూడాలి.',
        '3. శుక్ల పక్షం విదియ, తదియ, పంచమి, సప్తమి, దశమి, ఏకాదశి, ద్వాదశి, త్రయోదశి ఉత్తమం.',
        '4. వృషభం, మిథునం, సింహం, కన్య, ధనుస్సు, కుంభం, మీనం లగ్నాలలో అష్టమ శుద్ధి ఉన్న సమయం ఎంచుకోవాలి.',
        '5. యజమానికి (మరియు జీవిత భాగస్వామికి) శుభ తారాబలం, చంద్రబలం చూసి రాహుకాలం, వర్జ్యం వదిలేయాలి.',
      ],
    },
  },
  land: {
    id: 'land',
    label: { en: 'Land / Property Purchase', hi: 'भूमि / संपत्ति खरीद', te: 'భూమి / స్థలం కొనుగోలు' },
    shortDesc: {
      en: 'Plot registration, Bhumi Puja & fixed-star stability',
      hi: 'प्लॉट रजिस्ट्री, भूमि पूजन व स्थिर नक्षत्र',
      te: 'స్థలం రిజిస్ట్రేషన్, భూమి పూజ & స్థిర నక్షత్రాలు',
    },
    goodNakshatras: [3, 4, 7, 11, 12, 13, 14, 16, 20, 21, 22, 26],
    goodWeekdays: [1, 3, 4, 5],
    preferredLagnas: [1, 4, 7, 10, 2, 5, 8, 11],
    preferShukla: false,
    strictShunyaMasas: false,
    strictAdhikaMasa: true,
    strictGuruMoudhyami: false,
    strictShukraMoudhyami: false,
    avoidWeekdays: [2, 6],
    checklist: {
      en: [
        '1. Favor fixed/steady Nakshatras: Rohini, Mrigashira, Pushya, U.Phalguni, Hasta, Chitra, Swati, Anuradha, U.Ashadha, Shravana, Dhanishta, Revati.',
        '2. Monday, Wednesday, Thursday, and Friday are preferred for registrations and Bhumi Puja.',
        '3. Avoid Rikta Tithis (4th, 9th, 14th) and Amavasya.',
        '4. Ensure good Tarabala & Chandrabala for the buyer, and verify Ashtama Shuddhi in the registration/puja Lagna.',
        '5. Avoid signing during Rahu Kaal, Yamagandam, Durmuhurtam, or Varjyam.',
      ],
      hi: [
        '1. स्थिर व शुभ नक्षत्र चुनें: रोहिणी, मृगशिरा, पुष्य, उ.फाल्गुनी, हस्त, चित्रा, स्वाति, अनुराधा, उ.आषाढ़ा, श्रवण, धनिष्ठा, रेवती।',
        '2. सोमवार, बुधवार, गुरुवार व शुक्रवार श्रेष्ठ माने जाते हैं।',
        '3. रिक्ता तिथि (4, 9, 14) और अमावस्या टालें।',
        '4. खरीदार का ताराबल/चन्द्रबल और लग्न की अष्टम शुद्धि जाँचें।',
        '5. राहुकाल, यमगंड, दुर्मुहूर्त व वर्ज्यम से बचें।',
      ],
      te: [
        '1. స్థిర & శుభ నక్షత్రాలు: రోహిణి, మృగశిర, పుష్యమి, ఉ.ఫల్గుణి, హస్త, చిత్త, స్వాతి, అనురాధ, ఉ.ఆషాఢ, శ్రవణం, ధనిష్ఠ, రేవతి.',
        '2. సోమవారం, బుధవారం, గురువారం, శుక్రవారం రిజిస్ట్రేషన్ / భూమి పూజకు శ్రేష్ఠం.',
        '3. రిక్త తిథులు (చవితి, నవమి, చతుర్దశి) మరియు అమావాస్య నివారించండి.',
        '4. కొనుగోలుదారునికి తారాబలం, చంద్రబలం & అష్టమ శుద్ధి పరిశీలించండి.',
        '5. రాహుకాలం, యమగండం, దుర్ముహూర్తం, వర్జ్యం లేకుండా చూసుకోండి.',
      ],
    },
  },
  vehicle: {
    id: 'vehicle',
    label: { en: 'Car / Vehicle Purchase', hi: 'वाहन / कार खरीद', te: 'కారు / వాహన కొనుగోలు' },
    shortDesc: {
      en: 'Vahana Muhurtham · Swift/movable stars & safe travel',
      hi: 'वाहन मुहूर्त · चर व लघु नक्षत्र',
      te: 'వాహన ముహూర్తం · చర & లఘు నక్షత్రాలు',
    },
    goodNakshatras: [0, 3, 4, 6, 7, 12, 13, 14, 16, 21, 22, 23, 26],
    goodWeekdays: [1, 3, 4, 5],
    preferredLagnas: [0, 2, 3, 5, 6, 8, 11],
    preferShukla: false,
    strictShunyaMasas: false,
    strictAdhikaMasa: false,
    strictGuruMoudhyami: false,
    strictShukraMoudhyami: false,
    avoidWeekdays: [2, 6],
    checklist: {
      en: [
        '1. Choose swift/movable Nakshatras: Ashwini, Rohini, Mrigashira, Punarvasu, Pushya, Hasta, Chitra, Swati, Anuradha, Shravana, Dhanishta, Shatabhisha, Revati.',
        '2. Best days: Monday, Wednesday, Thursday, Friday (avoid Tuesday/Saturday in strict mode).',
        '3. Avoid Rikta Tithis (4, 9, 14), Amavasya, and Ashtami.',
        '4. Check Tarabala & Chandrabala for the primary owner/driver.',
        '5. Take delivery outside Rahu Kaal, Yamagandam, Durmuhurtam & Varjyam.',
      ],
      hi: [
        '1. चर/शुभ नक्षत्र: अश्विनी, रोहिणी, मृगशिरा, पुनर्वसु, पुष्य, हस्त, चित्रा, स्वाति, अनुराधा, श्रवण, धनिष्ठा, शतभिषा, रेवती।',
        '2. श्रेष्ठ वार: सोमवार, बुधवार, गुरुवार, शुक्रवार (मंगल/शनि सख्त मोड में टालें)।',
        '3. रिक्ता तिथि (4, 9, 14), अमावस्या व अष्टमी टालें।',
        '4. वाहन स्वामी का ताराबल व चन्द्रबल जाँचें।',
        '5. राहुकाल, यमगंड, दुर्मुहूर्त व वर्ज्यम के बाहर डिलीवरी लें।',
      ],
      te: [
        '1. శుభ నక్షత్రాలు: అశ్విని, రోహిణి, మృగశిర, పునర్వసు, పుష్యమి, హస్త, చిత్త, స్వాతి, అనురాధ, శ్రవణం, ధనిష్ఠ, శతభిషం, రేవతి.',
        '2. ఉత్తమ వారాలు: సోమవారం, బుధవారం, గురువారం, శుక్రవారం (కఠిన విధానంలో మంగళ/శనివారాలు వద్దు).',
        '3. రిక్త తిథులు (4, 9, 14), అమావాస్య, అష్టమి నివారించండి.',
        '4. యజమానికి శుభ తారాబలం, చంద్రబలం ఉండాలి.',
        '5. రాహుకాలం, యమగండం, దుర్ముహూర్తం, వర్జ్యం లేకుండా వాహనం తీసుకోండి.',
      ],
    },
  },
  delivery: {
    id: 'delivery',
    label: { en: 'Deliveries (Childbirth)', hi: 'प्रसव मुहूर्त (सुखद समय)', te: 'ప్రసవ ముహూర్తం (శుభ సమయం)' },
    shortDesc: {
      en: 'Calm supportive Nakshatra & Lagna guidance — medical safety always first',
      hi: 'सौम्य नक्षत्र व लग्न मार्गदर्शन — चिकित्सकीय सुरक्षा सर्वोपरि',
      te: 'శాంతియుత నక్షత్ర & లగ్న మార్గదర్శకం — వైద్య భద్రత ఎప్పుడూ మొదటిది',
    },
    goodNakshatras: [0, 3, 4, 6, 7, 11, 12, 14, 16, 21, 22, 25, 26],
    goodWeekdays: [1, 3, 4, 5, 0],
    preferredLagnas: [1, 2, 3, 5, 6, 8, 11],
    preferShukla: false,
    strictShunyaMasas: false,
    strictAdhikaMasa: false,
    strictGuruMoudhyami: false,
    strictShukraMoudhyami: false,
    avoidWeekdays: [],
    medicalSafetyNote: true,
    checklist: {
      en: [
        '1. Medical Safety First: Always follow your OB-GYN/doctor’s recommended date and timing. A healthy mother and baby is the highest blessing.',
        '2. If your doctor offers a safe window of a few days, you may review calm/gentle Nakshatras like Rohini, Mrigashira, Punarvasu, Pushya, Hasta, Swati, Anuradha, Shravana, or Revati.',
        '3. Prefer serene, balanced Lagnas (Vrishabha, Mithuna, Karka, Kanya, Tula, Dhanu, Meena) with peaceful 8th-house placements.',
        '4. Every birth star carries unique strengths — there are no "bad" babies in Jyotish. Treat timings purely as gentle cultural inspiration.',
      ],
      hi: [
        '1. चिकित्सकीय सुरक्षा सर्वोपरि: हमेशा डॉक्टर की सलाह को प्राथमिकता दें। स्वस्थ माँ और शिशु ही सबसे बड़ा आशीर्वाद हैं।',
        '2. यदि डॉक्टर कुछ सुरक्षित दिनों का विकल्प दें, तो रोहिणी, मृगशिरा, पुनर्वसु, पुष्य, हस्त, स्वाति, अनुराधा, श्रवण या रेवती जैसे सौम्य नक्षत्र देख सकते हैं।',
        '3. वृषभ, मिथुन, कर्क, कन्या, तुला, धनु, मीन जैसे सौम्य लग्न चुनें।',
        '4. हर नक्षत्र की अपनी खूबसूरती है — इसे केवल सांस्कृतिक प्रेरणा मानें, किसी भी भय से मुक्त रहें।',
      ],
      te: [
        '1. వైద్య భద్రత ఎప్పుడూ మొదటిది: మీ డాక్టర్ సూచించిన తేదీ మరియు సమయానికే అత్యధిక ప్రాధాన్యత ఇవ్వండి. తల్లి, బిడ్డ ఆరోగ్యంగా ఉండటమే అసలైన శుభం.',
        '2. డాక్టర్ కొన్ని సురక్షితమైన రోజుల ఎంపిక ఇస్తే, రోహిణి, మృగశిర, పునర్వసు, పుష్యమి, హస్త, స్వాతి, అనురాధ, శ్రవణం, రేవతి వంటి సౌమ్య నక్షత్రాలు పరిశీలించవచ్చు.',
        '3. వృషభం, మిథునం, కర్కాటకం, కన్య, తుల, ధనుస్సు, మీనం వంటి శాంతియుత లగ్నాలను గమనించండి.',
        '4. ప్రతి నక్షత్రానికీ ప్రత్యేక శక్తి ఉంటుంది — ఏ శిశువూ అశుభ నక్షత్రంలో పుట్టదు. దీనిని సాంస్కృతిక మార్గదర్శకంగా మాత్రమే చూడండి.',
      ],
    },
  },
  namakaranam: {
    id: 'namakaranam',
    label: { en: 'Namakaranam (Naming)', hi: 'नामकरण संस्कार', te: 'నామకరణం (బారసాల)' },
    shortDesc: {
      en: 'Baby naming day + 4 traditional Telugu Akshara syllables',
      hi: 'शिशु नामकरण व 4 पारंपरिक नामाक्षर',
      te: 'బారసాల శుభ దినం & 4 జన్మ నామాక్షరాలు',
    },
    goodNakshatras: [0, 3, 4, 6, 7, 11, 12, 14, 16, 21, 22, 23, 25, 26],
    goodWeekdays: [1, 3, 4, 5],
    preferredLagnas: [1, 2, 3, 5, 6, 8, 11],
    preferShukla: false,
    strictShunyaMasas: true,
    strictAdhikaMasa: true,
    strictGuruMoudhyami: false,
    strictShukraMoudhyami: false,
    avoidWeekdays: [2, 6],
    checklist: {
      en: [
        '1. Traditionally observed on the 11th, 12th, or 21st day (or any auspicious later day after recovery).',
        '2. Choose gentle/auspicious Nakshatras like Ashwini, Rohini, Punarvasu, Pushya, Hasta, Swati, Anuradha, Shravana, Dhanishta, Revati.',
        '3. Avoid Rikta Tithis (4, 9, 14) and Amavasya; Mon/Wed/Thu/Fri are favored.',
        '4. Match the baby’s Janma Nakshatra Pada syllables shown below for the traditional calling name.',
        '5. Perform during a benefic morning Lagna outside Rahu Kaal, Durmuhurtam & Varjyam.',
      ],
      hi: [
        '1. परंपरा अनुसार 11वें, 12वें या 21वें दिन (या सुविधा अनुसार किसी शुभ दिन) किया जाता है।',
        '2. अश्विनी, रोहिणी, पुनर्वसु, पुष्य, हस्त, स्वाति, अनुराधा, श्रवण, धनिष्ठा, रेवती श्रेष्ठ हैं।',
        '3. रिक्ता तिथि व अमावस्या टालें; सोम/बुध/गुरु/शुक्र शुभ हैं।',
        '4. शिशु के जन्म नक्षत्र पद के अनुसार दिए गए नामाक्षर चुनें।',
        '5. राहुकाल, दुर्मुहूर्त व वर्ज्यम के बाहर शुभ प्रातः लग्न में संस्कार करें।',
      ],
      te: [
        '1. సంప్రదాయం ప్రకారం 11వ, 12వ లేదా 21వ రోజున (లేదా తల్లి ఆరోగ్యానికి అనుకూలమైన శుభ రోజున) జరుపుతారు.',
        '2. అశ్విని, రోహిణి, పునర్వసు, పుష్యమి, హస్త, స్వాతి, అనురాధ, శ్రవణం, ధనిష్ఠ, రేవతి శ్రేష్ఠం.',
        '3. రిక్త తిథులు & అమావాస్య నివారించి, సోమ/బుధ/గురు/శుక్ర వారాలు ఎంచుకోండి.',
        '4. శిశువు జన్మ నక్షత్ర పాదం ఆధారంగా కింద చూపిన నామాక్షరాలను ఉపయోగించండి.',
        '5. రాహుకాలం, దుర్ముహూర్తం, వర్జ్యం లేకుండా ఉదయపు శుభ లగ్నంలో నిర్వహించండి.',
      ],
    },
  },
  annaprashana: {
    id: 'annaprashana',
    label: { en: 'Annaprashana (First Feeding)', hi: 'अन्नप्राशन संस्कार', te: 'అన్నప్రాశన ముహూర్తం' },
    shortDesc: {
      en: 'First solid food · Boys 6/8/10 mo, Girls 5/7/9 mo',
      hi: 'प्रथम अन्न · बालक 6/8/10 माह, बालिका 5/7/9 माह',
      te: 'మొదటి అన్నం · అబ్బాయి 6/8/10, అమ్మాయి 5/7/9 నెలలు',
    },
    goodNakshatras: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 21, 22, 26],
    goodWeekdays: [1, 3, 4, 5],
    preferredLagnas: [1, 2, 3, 5, 6, 8, 11],
    preferShukla: true,
    strictShunyaMasas: true,
    strictAdhikaMasa: true,
    strictGuruMoudhyami: false,
    strictShukraMoudhyami: false,
    avoidWeekdays: [2, 6],
    checklist: {
      en: [
        '1. Classical Telugu timing: Even months (6, 8, 10) for boys; odd months (5, 7, 9) for girls (follow pediatrician readiness first!).',
        '2. Choose Laghu/Chara/Dhruva Nakshatras: Ashwini, Rohini, Mrigashira, Punarvasu, Pushya, Hasta, Chitra, Swati, Anuradha, Shravana, Dhanishta, Revati.',
        '3. Prefer Shukla Paksha Mon, Wed, Thu, or Fri; avoid Rikta Tithis & Amavasya.',
        '4. Morning Lagna with Ashtama Shuddhi and no Rahu Kaal, Durmuhurtam, or Varjyam.',
      ],
      hi: [
        '1. शास्त्रीय समय: बालक के लिए सम माह (6, 8, 10) और बालिका के लिए विषम माह (5, 7, 9) — डॉक्टर की सलाह साथ रखें।',
        '2. अश्विनी, रोहिणी, मृगशिरा, पुनर्वसु, पुष्य, हस्त, चित्रा, स्वाति, अनुराधा, श्रवण, धनिष्ठा, रेवती शुभ हैं।',
        '3. शुक्ल पक्ष के सोम, बुध, गुरु, शुक्र श्रेष्ठ हैं; रिक्ता व अमावस्या टालें।',
        '4. अष्टम शुद्धि वाले प्रातः लग्न में राहुकाल व वर्ज्यम टालकर करें।',
      ],
      te: [
        '1. సంప్రదాయం ప్రకారం అబ్బాయిలకు సరి నెలలు (6, 8, 10), అమ్మాయిలకు బేసి నెలలు (5, 7, 9) — పిల్లల వైద్యుని సూచనతో జతచేయండి.',
        '2. అశ్విని, రోహిణి, మృగశిర, పునర్వసు, పుష్యమి, హస్త, చిత్త, స్వాతి, అనురాధ, శ్రవణం, ధనిష్ఠ, రేవతి శుభం.',
        '3. శుక్ల పక్ష సోమ, బుధ, గురు, శుక్రవారాలు ఉత్తమం; రిక్త తిథులు & అమావాస్య వద్దు.',
        '4. రాహుకాలం, దుర్ముహూర్తం, వర్జ్యం లేకుండా అష్టమ శుద్ధి ఉన్న ఉదయ లగ్నంలో చేయండి.',
      ],
    },
  },
  business: {
    id: 'business',
    label: { en: 'Business / Shop Opening', hi: 'व्यापार / दुकान उद्घाटन', te: 'వ్యాపార / షాపు ప్రారంభం' },
    shortDesc: {
      en: 'Vyapara Prarambham · Strong 1st/10th/11th house & growth stars',
      hi: 'व्यापार प्रारंभ · मजबूत लग्न, 10वाँ व 11वाँ भाव',
      te: 'వ్యాపార ప్రారంభం · బలమైన లగ్నం, 10 & 11వ భావాలు',
    },
    goodNakshatras: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 26],
    goodWeekdays: [0, 1, 3, 4, 5],
    preferredLagnas: [1, 2, 4, 5, 6, 8, 10, 11],
    preferShukla: false,
    strictShunyaMasas: false,
    strictAdhikaMasa: true,
    strictGuruMoudhyami: false,
    strictShukraMoudhyami: false,
    avoidWeekdays: [2, 6],
    checklist: {
      en: [
        '1. Favor prosperity Nakshatras: Ashwini, Rohini, Pushya, U.Phalguni, Hasta, Chitra, Swati, Anuradha, U.Ashadha, Shravana, Dhanishta, Revati.',
        '2. Wednesday (Mercury/trade), Thursday (Jupiter/growth), Friday (Venus/wealth), Monday & Sunday are ideal.',
        '3. Avoid Rikta Tithis (4, 9, 14), Amavasya, and Ashtami.',
        '4. Pick a Fixed/Dual Lagna with Ashtama Shuddhi and ideally strong 1st/10th/11th house placement.',
        '5. Open outside Rahu Kaal, Yamagandam, Durmuhurtam & Varjyam.',
      ],
      hi: [
        '1. समृद्धि नक्षत्र: अश्विनी, रोहिणी, पुष्य, उ.फाल्गुनी, हस्त, चित्रा, स्वाति, अनुराधा, उ.आषाढ़ा, श्रवण, धनिष्ठा, रेवती।',
        '2. बुध (व्यापार), गुरु (वृद्धि), शुक्र (धन), सोम व रविवार श्रेष्ठ हैं।',
        '3. रिक्ता तिथि (4, 9, 14), अमावस्या व अष्टमी टालें।',
        '4. स्थिर/द्विस्वभाव लग्न में अष्टम शुद्धि रखें।',
        '5. राहुकाल, यमगंड, दुर्मुहूर्त व वर्ज्यम के बाहर शुभारंभ करें।',
      ],
      te: [
        '1. అభివృద్ధి నక్షత్రాలు: అశ్విని, రోహిణి, పుష్యమి, ఉ.ఫల్గుణి, హస్త, చిత్త, స్వాతి, అనురాధ, ఉ.ఆషాఢ, శ్రవణం, ధనిష్ఠ, రేవతి.',
        '2. బుధ (వ్యాపారం), గురు (వృద్ధి), శుక్ర (ధనం), సోమ, ఆదివారాలు శుభం.',
        '3. రిక్త తిథులు (4, 9, 14), అమావాస్య, అష్టమి నివారించండి.',
        '4. స్థిర/ద్విస్వభావ లగ్నంలో అష్టమ శుద్ధి ఉండేలా చూడండి.',
        '5. రాహుకాలం, యమగండం, దుర్ముహూర్తం, వర్జ్యం లేకుండా ప్రారంభించండి.',
      ],
    },
  },
  borewell: {
    id: 'borewell',
    label: { en: 'Borewell / Water Digging', hi: 'बोरवेल / कूप खनन', te: 'కూప తవ్వకం / బోరు ముహూర్తం' },
    shortDesc: {
      en: 'Jala-tattva stars & water signs for borewell / well / sump',
      hi: 'जल तत्व नक्षत्र व राशियाँ — बोरवेल, कुआँ या टैंक',
      te: 'జల తత్త్వ నక్షత్రాలు & రాశులు — బోరు, బావి, సంపు తవ్వకం',
    },
    goodNakshatras: [3, 4, 7, 12, 16, 21, 22, 23, 25, 26],
    goodWeekdays: [1, 3, 4, 5],
    preferredLagnas: [1, 3, 7, 9, 11],
    preferShukla: true,
    strictShunyaMasas: false,
    strictAdhikaMasa: true,
    strictGuruMoudhyami: false,
    strictShukraMoudhyami: false,
    avoidWeekdays: [2, 6],
    checklist: {
      en: [
        '1. Prefer Jala-tattva (watery) Nakshatras: Rohini, Mrigashira, Pushya, Hasta, Anuradha, Shravana, Dhanishta, Shatabhisha, Uttara Bhadrapada, Revati.',
        '2. Monday, Wednesday, Thursday, and Friday are favored (avoid Tuesday/Saturday for drilling start).',
        '3. Choose water/earth Lagnas (Vrishabha, Karka, Vrishchika, Makara, Meena) and check owner Tarabala & Chandrabala.',
        '4. Traditionally perform Bhu/Varuna Puja at the North-East (Eashanyam) zone before drilling — also verify groundwater scientifically via hydrogeologist.',
        '5. Begin outside Rahu Kaal, Yamagandam, Durmuhurtam & Varjyam.',
      ],
      hi: [
        '1. जल तत्व नक्षत्र चुनें: रोहिणी, मृगशिरा, पुष्य, हस्त, अनुराधा, श्रवण, धनिष्ठा, शतभिषा, उ.भाद्रपद, रेवती।',
        '2. सोमवार, बुधवार, गुरुवार, शुक्रवार श्रेष्ठ हैं (मंगल/शनि टालें)।',
        '3. जल/पृथ्वी लग्न (वृषभ, कर्क, वृश्चिक, मकर, मीन) तथा स्वामी का ताराबल/चन्द्रबल देखें।',
        '4. ईशान कोण में भूमि/वरुण पूजन करें (साथ ही वैज्ञानिक भू-जल जांच भी अवश्य कराएँ)।',
        '5. राहुकाल, यमगंड, दुर्मुहूर्त व वर्ज्यम के बाहर कार्य शुरू करें।',
      ],
      te: [
        '1. జల తత్త్వ నక్షత్రాలు: రోహిణి, మృగశిర, పుష్యమి, హస్త, అనురాధ, శ్రవణం, ధనిష్ఠ, శతభిషం, ఉ.భాద్ర, రేవతి శ్రేష్ఠం.',
        '2. సోమ, బుధ, గురు, శుక్రవారాలు అనుకూలం (మంగళ/శనివారాలు నివారించండి).',
        '3. వృషభం, కర్కాటకం, వృశ్చికం, మకరం, మీనం లగ్నాలు & యజమాని తారాబలం/చంద్రబలం చూడండి.',
        '4. సాంప్రదాయకంగా ఈశాన్య మూలలో భూమి/వరుణ పూజ చేసి, శాస్త్రీయంగా భూగర్భ జల పరీక్ష కూడా చేయించుకోండి.',
        '5. రాహుకాలం, యమగండం, దుర్ముహూర్తం, వర్జ్యం లేకుండా ప్రారంభించండి.',
      ],
    },
  },
  vehiclePooja: {
    id: 'vehiclePooja',
    label: { en: 'Vehicle Pooja', hi: 'वाहन पूजन', te: 'వాహన పూజ' },
    shortDesc: {
      en: 'Flexible clean timings for blessing a newly bought or existing vehicle',
      hi: 'नए या पुराने वाहन की पूजा हेतु सरल शुभ समय',
      te: 'కొత్త లేదా ఉన్న వాహన పూజకు సులభమైన శుభ సమయాలు',
    },
    goodNakshatras: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 21, 22, 23, 25, 26],
    goodWeekdays: [0, 1, 3, 4, 5],
    preferredLagnas: [0, 1, 2, 3, 5, 6, 8, 11],
    preferShukla: false,
    strictShunyaMasas: false,
    strictAdhikaMasa: false,
    strictGuruMoudhyami: false,
    strictShukraMoudhyami: false,
    avoidWeekdays: [],
    checklist: {
      en: [
        '1. Vehicle Pooja is more flexible than registration/purchase — any clean day avoiding Amavasya, Rikta Tithis & Chandrashtama works well.',
        '2. Prefer calm mornings or temple hours outside Rahu Kaal, Yamagandam, Durmuhurtam & Varjyam.',
        '3. Keep lemons, garland, kumkum-turmeric, coconut, camphor & sweets ready for the puja.',
        '4. Pray to Sri Vigneshwara / Anjaneya for safe journeys — and always follow seat-belt/helmet safety.',
      ],
      hi: [
        '1. वाहन पूजन, खरीद/रजिस्ट्री से अधिक लचीला है — अमावस्या, रिक्ता तिथि व चन्द्राष्टम छोड़कर कोई भी शुभ दिन ठीक है।',
        '2. राहुकाल, यमगंड, दुर्मुहूर्त व वर्ज्यम के बाहर सुबह/मंदिर समय में पूजा करें।',
        '3. नींबू, माला, हल्दी-कुमकुम, नारियल, कपूर व प्रसाद साथ रखें।',
        '4. श्री गणेश/हनुमान जी से सुरक्षित यात्रा की प्रार्थना करें और सड़क सुरक्षा का पालन करें।',
      ],
      te: [
        '1. వాహన పూజ కొనుగోలు/రిజిస్ట్రేషన్ కంటే సులభమైనది — అమావాస్య, రిక్త తిథులు, చంద్రాష్టమం లేకుండా ఏ శుభ దినమైనా మంచిదే.',
        '2. రాహుకాలం, యమగండం, దుర్ముహూర్తం, వర్జ్యం లేకుండా ఉదయం లేదా ఆలయ సమయాల్లో పూజ చేయండి.',
        '3. నిమ్మకాయలు, పూలమాల, పసుపు-కుంకుమ, కొబ్బరికాయ, కర్పూరం, ప్రసాదం సిద్ధంగా ఉంచుకోండి.',
        '4. సురక్షిత ప్రయాణం కోసం విఘ్నేశ్వరుడు/ఆంజనేయ స్వామిని ప్రార్థించండి; రహదారి భద్రత పాటించండి.',
      ],
    },
  },
  satyanarayana: {
    id: 'satyanarayana',
    label: { en: 'Satyanarayana Vratam', hi: 'सत्यनारायण व्रत / कथा', te: 'సత్యనారాయణ వ్రతం' },
    shortDesc: {
      en: 'Purnima, Ekadashi & auspicious Shukla Paksha days for Katha & Pooja',
      hi: 'पूर्णिमा, एकादशी व शुभ शुक्ल पक्ष — कथा व पूजन',
      te: 'పౌర్ణమి, ఏకాదశి & శుక్ల పక్ష శుభ దినాలు — కథ & పూజ',
    },
    goodNakshatras: [0, 3, 4, 6, 7, 11, 12, 14, 16, 20, 21, 22, 25, 26],
    goodWeekdays: [0, 1, 3, 4, 5],
    preferredLagnas: [1, 2, 3, 5, 6, 8, 11],
    preferShukla: true,
    strictShunyaMasas: false,
    strictAdhikaMasa: false,
    strictGuruMoudhyami: false,
    strictShukraMoudhyami: false,
    avoidWeekdays: [],
    checklist: {
      en: [
        '1. Most auspicious: Every Purnima (Full Moon), Kartika/Vaishakha/Shravana/Magha Shukla days, Ekadashi & Dwadashi.',
        '2. Traditionally performed in the morning or evening Pradosha/Sandhya hours with family & neighbors.',
        '3. Prepare Godhuma Rava (sooji) prasadam with jaggery/sugar, ghee, cardamom, banana & Tulasi leaves.',
        '4. Read/listen to all 5 chapters (Adhyayas) of Sri Satyanarayana Katha and distribute prasadam with gratitude.',
      ],
      hi: [
        '1. सर्वाधिक शुभ: प्रत्येक पूर्णिमा, कार्तिक/वैशाख/श्रावण/माघ शुक्ल पक्ष, एकादशी व द्वादशी।',
        '2. सुबह या सायं प्रदोष/संध्या समय में परिवार के साथ कथा करें।',
        '3. सूजी/गेहूँ रवा, गुड़/चीनी, घी, केला व तुलसी दल से प्रसाद तैयार करें।',
        '4. पाँचों अध्यायों की कथा सुनें और श्रद्धा से प्रसाद वितरित करें।',
      ],
      te: [
        '1. అత్యంత శుభప్రదం: ప్రతి పౌర్ణమి, కార్తీక/వైశాఖ/శ్రావణ/మాఘ శుక్ల పక్షం, ఏకాదశి, ద్వాదశి.',
        '2. కుటుంబ సభ్యులతో ఉదయం లేదా సాయంత్రం సంధ్యా/ప్రదోష వేళల్లో వ్రతం చేయండి.',
        '3. గోధుమ రవ్వ, బెల్లం/చక్కెర, నెయ్యి, అరటిపండు, తులసి దళాలతో సత్యదేవుని ప్రసాదం సిద్ధం చేయండి.',
        '4. 5 అధ్యాయాల కథను భక్తితో విని, అందరికీ ప్రసాదం పంచండి.',
      ],
    },
  },
  generalPuja: {
    id: 'generalPuja',
    label: { en: 'General Puja / Good Deed', hi: 'सामान्य पूजा / शुभ कार्य', te: 'శుభ పూజ / మంచి పని' },
    shortDesc: {
      en: 'Homam, Sankalpa, charity, or any auspicious new household start',
      hi: 'हवन, संकल्प, दान या किसी भी नए शुभ कार्य हेतु',
      te: 'హోమం, సంకల్పం, దానం లేదా ఏదైనా శుభారంభానికి',
    },
    goodNakshatras: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 25, 26],
    goodWeekdays: [0, 1, 3, 4, 5],
    preferredLagnas: [1, 2, 3, 4, 5, 6, 8, 10, 11],
    preferShukla: true,
    strictShunyaMasas: false,
    strictAdhikaMasa: false,
    strictGuruMoudhyami: false,
    strictShukraMoudhyami: false,
    avoidWeekdays: [],
    checklist: {
      en: [
        '1. Favor Shukla Paksha Dwitiya, Tritiya, Panchami, Saptami, Dashami, Ekadashi, Dwadashi, Trayodashi & Purnima.',
        '2. Avoid Amavasya, Rikta Tithis (4, 9, 14), Rahu Kaal, Yamagandam, Durmuhurtam & Varjyam.',
        '3. Confirm Tarabala & Chandrabala for the main karta (householder).',
        '4. Begin with Ganapathi Prarthana and a calm positive Sankalpa.',
      ],
      hi: [
        '1. शुक्ल पक्ष द्वितीया, तृतीया, पंचमी, सप्तमी, दशमी, एकादशी, द्वादशी, त्रयोदशी व पूर्णिमा श्रेष्ठ हैं।',
        '2. अमावस्या, रिक्ता तिथि (4, 9, 14), राहुकाल, यमगंड, दुर्मुहूर्त व वर्ज्यम टालें।',
        '3. मुख्य कर्ता का ताराबल व चन्द्रबल जाँचें।',
        '4. गणपति स्मरण और शांत सकारात्मक संकल्प के साथ शुरुआत करें।',
      ],
      te: [
        '1. శుక్ల పక్షం విదియ, తదియ, పంచమి, సప్తమి, దశమి, ఏకాదశి, ద్వాదశి, త్రయోదశి, పౌర్ణమి శ్రేష్ఠం.',
        '2. అమావాస్య, రిక్త తిథులు (4, 9, 14), రాహుకాలం, యమగండం, దుర్ముహూర్తం, వర్జ్యం నివారించండి.',
        '3. ప్రధాన కర్తకు శుభ తారాబలం, చంద్రబలం చూడండి.',
        '4. గణపతి ప్రార్థన మరియు సానుకూల సంకల్పంతో ప్రారంభించండి.',
      ],
    },
  },
};

export interface PersonBalaCheck {
  name: string;
  tarabala: ReturnType<typeof computeTarabala>;
  chandrabala: ReturnType<typeof computeChandrabala>;
  guruBalaHouse?: number;
  guruBalaOk?: boolean;
  raviBalaHouse?: number;
  raviBalaOk?: boolean;
}

export interface MuhurthamDateCandidate {
  dateStr: string;
  panchang: PanchangInfo;
  score: number; // 0..100
  tier: 'Excellent' | 'Good' | 'Backup';
  strictPass: boolean;
  flags: string[];
  positives: string[];
  guruMoudhyami: boolean;
  shukraMoudhyami: boolean;
  isShunyaMasa: boolean;
  primaryBala: PersonBalaCheck;
  secondaryBala?: PersonBalaCheck;
  namingSyllables?: string[];
}

export interface LagnaWindow {
  start: string; // HH:MM
  end: string;   // HH:MM
  lagnaSign: SignIndex;
  lagnaName: string;
  ashtamaShuddhi: boolean;
  avoidsCautionary: boolean;
  status: 'Best' | 'Good' | 'Caution';
  notes: string[];
  durationMinutes: number;
}

function hhmmToMin(s: string): number {
  const m = s.match(/(\d{1,2}):(\d{2})/);
  if (!m) return -1;
  return Number(m[1]) * 60 + Number(m[2]);
}

function rangesOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  if (aStart < 0 || aEnd < 0 || bStart < 0 || bEnd < 0) return false;
  return aStart < bEnd && bStart < aEnd;
}

function evalPersonBala(
  person: MuhurthamPerson,
  dayMoonSign: SignIndex,
  dayNakIdx: number,
  jupiterSign: SignIndex,
  sunSign: SignIndex,
  lang: LanguageCode,
  role?: 'bride' | 'groom',
): PersonBalaCheck {
  const tarabala = computeTarabala(person.moonNakIdx, dayNakIdx);
  const chandrabala = computeChandrabala(person.moonSign, dayMoonSign, lang);
  const out: PersonBalaCheck = { name: person.name, tarabala, chandrabala };
  if (role === 'bride') {
    const gh = houseFrom(jupiterSign, person.moonSign);
    out.guruBalaHouse = gh;
    out.guruBalaOk = [2, 5, 7, 9, 11].includes(gh);
  } else if (role === 'groom') {
    const rh = houseFrom(sunSign, person.moonSign);
    out.raviBalaHouse = rh;
    out.raviBalaOk = [3, 6, 10, 11].includes(rh);
  }
  return out;
}

/**
 * Scans `days` ahead from `startDateStr` using Telugu (AP/TS) Amanta Chandramana rules.
 */
export function scanMuhurthamDates(params: {
  eventType: MuhurthamEventType;
  startDateStr: string;
  days: number;
  lat: number;
  lon: number;
  tz: string;
  preferences: AppPreferences;
  primary: MuhurthamPerson;
  secondary?: MuhurthamPerson;
}): MuhurthamDateCandidate[] {
  const { eventType, startDateStr, days, lat, lon, tz, preferences, primary, secondary } = params;
  const meta = MUHURTHAM_EVENTS[eventType];
  const lang = preferences.language;
  const out: MuhurthamDateCandidate[] = [];

  const [sy, sm, sd] = startDateStr.split('-').map(Number);
  const baseMs = Date.UTC(sy, sm - 1, sd, 0, 0, 0);

  for (let i = 0; i < days; i++) {
    const curDate = new Date(baseMs + i * 86400000);
    const dateStr = curDate.toISOString().slice(0, 10);

    // Evaluate at true local Udaya (sunrise + 5 min) so winter latitudes globally get the exact civil/Vedic day!
    const noon = localToUtcDate(dateStr, '12:00:00', tz);
    const { sunriseUTC } = computeSunriseSunset(noon.utcDate, lat, lon, noon.tzOffsetMinutes);
    const udayaTime = sunriseUTC
      ? formatUtcInOffset(new Date(sunriseUTC.getTime() + 5 * 60000), noon.tzOffsetMinutes, true)
      : '12:00:00';

    const chart = calculateHoroscope(
      {
        id: `muh_${dateStr}`,
        name: 'Muhurtham',
        date: dateStr,
        time: udayaTime,
        timezone: tz,
        placeName: '',
        latitude: lat,
        longitude: lon,
        createdAt: '',
        updatedAt: '',
      },
      { ...preferences, masaSystem: 'amanta' },
    );
    const p = chart.panchang;

    const sunLon = chart.planets.Sun.siderealLon;
    const jupLon = chart.planets.Jupiter.siderealLon;
    const venLon = chart.planets.Venus.siderealLon;
    const venRetro = chart.planets.Venus.isRetrograde;

    const guruMoudhyami = Math.abs(norm180(sunLon - jupLon)) < 11.0;
    const shukraMoudhyami = Math.abs(norm180(sunLon - venLon)) < (venRetro ? 8.0 : 10.0);
    const isShunyaMasa = SHUNYA_MASAS.has(p.masaIndex);
    const isRikta = RIKTA_TITHIS.has(p.tithiIndex);
    const isStrictAvoidTithi = STRICT_AVOID_TITHIS.has(p.tithiIndex);
    const isGoodNak = meta.goodNakshatras.includes(p.nakshatraIndex);
    const isGoodDay = meta.goodWeekdays.includes(p.varaIndex);
    const isAvoidDay = meta.avoidWeekdays.includes(p.varaIndex);

    // For wedding: primary = Groom (Ravi Bala), secondary = Bride (Guru Bala) if provided
    const primaryBala = evalPersonBala(
      primary,
      p.moonSign,
      p.nakshatraIndex,
      chart.planets.Jupiter.sign,
      chart.planets.Sun.sign,
      lang,
      eventType === 'wedding' ? 'groom' : undefined,
    );
    const secondaryBala = secondary
      ? evalPersonBala(
          secondary,
          p.moonSign,
          p.nakshatraIndex,
          chart.planets.Jupiter.sign,
          chart.planets.Sun.sign,
          lang,
          eventType === 'wedding' ? 'bride' : undefined,
        )
      : undefined;

    let score = 50;
    const positives: string[] = [];
    const flags: string[] = [];
    let strictPass = true;

    // Masa / Moudhyami checks
    if (isShunyaMasa) {
      if (meta.strictShunyaMasas) {
        strictPass = false;
        score -= 26;
      } else {
        score -= 8;
      }
      flags.push(`Shunya Masa (${MASA_NAMES.en[p.masaIndex]})`);
    }
    if (p.isAdhikaMasa) {
      if (meta.strictAdhikaMasa) {
        strictPass = false;
        score -= 24;
      } else {
        score -= 6;
      }
      flags.push('Adhika Masa');
    }
    if (guruMoudhyami) {
      if (meta.strictGuruMoudhyami) {
        strictPass = false;
        score -= 24;
      } else {
        score -= 5;
      }
      flags.push('Guru Moudhyami');
    }
    if (shukraMoudhyami) {
      if (meta.strictShukraMoudhyami) {
        strictPass = false;
        score -= 20;
      } else {
        score -= 4;
      }
      flags.push('Shukra Moudhyami');
    }

    // Paksha & Tithi
    if (meta.preferShukla) {
      if (p.paksha === 'Shukla') {
        score += 8;
        positives.push('Shukla Paksha');
      } else {
        score -= eventType === 'grihaPravesham' ? 12 : 6;
        if (eventType === 'grihaPravesham') strictPass = false;
        flags.push('Krishna Paksha');
      }
    }
    if (isStrictAvoidTithi) {
      if (eventType !== 'delivery') {
        strictPass = false;
        score -= isRikta ? 18 : 10;
      } else {
        score -= 4;
      }
      flags.push(`Caution Tithi (${TITHI_NAMES.en[p.tithiIndex]})`);
    } else {
      score += 10;
      positives.push(`Good Tithi`);
    }

    // Nakshatra & Weekday
    if (isGoodNak) {
      score += 16;
      positives.push(`${NAKSHATRA_NAMES.en[p.nakshatraIndex]} Star`);
    } else {
      if (eventType !== 'delivery') strictPass = false;
      score -= 10;
      flags.push(`${NAKSHATRA_NAMES.en[p.nakshatraIndex]} (non-primary)`);
    }

    if (isGoodDay) {
      score += 10;
      positives.push(VARA_NAMES.en[p.varaIndex]);
    } else if (isAvoidDay) {
      if (eventType !== 'delivery') strictPass = false;
      score -= 12;
      flags.push(VARA_NAMES.en[p.varaIndex]);
    }

    // Personal Bala
    if (primaryBala.tarabala.favorable) {
      score += 8;
      positives.push(`${primary.name}: ${primaryBala.tarabala.name} Tara`);
    } else {
      if (eventType === 'wedding' || eventType === 'grihaPravesham') strictPass = false;
      score -= 10;
      flags.push(`${primary.name}: ${primaryBala.tarabala.name} Tara`);
    }
    if (primaryBala.chandrabala.favorable) {
      score += 6;
    } else if (primaryBala.chandrabala.houseFromMoon === 8) {
      if (eventType !== 'delivery') strictPass = false;
      score -= 12;
      flags.push(`${primary.name}: Chandrashtama`);
    }
    if (primaryBala.raviBalaOk === true) {
      score += 6;
      positives.push('Ravi Bala ✓');
    } else if (primaryBala.raviBalaOk === false) {
      score -= 6;
      flags.push(`Ravi Bala H${primaryBala.raviBalaHouse}`);
    }

    if (secondaryBala) {
      if (secondaryBala.tarabala.favorable) {
        score += 7;
        positives.push(`${secondary!.name}: ${secondaryBala.tarabala.name} Tara`);
      } else {
        if (eventType === 'wedding' || eventType === 'grihaPravesham') strictPass = false;
        score -= 9;
        flags.push(`${secondary!.name}: ${secondaryBala.tarabala.name} Tara`);
      }
      if (secondaryBala.chandrabala.favorable) {
        score += 5;
      } else if (secondaryBala.chandrabala.houseFromMoon === 8) {
        strictPass = false;
        score -= 12;
        flags.push(`${secondary!.name}: Chandrashtama`);
      }
      if (secondaryBala.guruBalaOk === true) {
        score += 8;
        positives.push('Guru Bala ✓');
      } else if (secondaryBala.guruBalaOk === false) {
        strictPass = false;
        score -= 10;
        flags.push(`Guru Bala H${secondaryBala.guruBalaHouse}`);
      }
    }

    if (eventType === 'satyanarayana') {
      if (p.tithiIndex === 14) {
        score += 24;
        positives.push('Purnima (Best for Satyanarayana)');
      } else if (p.tithiIndex === 10 || p.tithiIndex === 11) {
        score += 12;
        positives.push('Auspicious Ekadashi/Dwadashi');
      } else if (p.paksha === 'Krishna') {
        score -= 10;
      }
    }

    score = Math.round(Math.max(10, Math.min(99, score)));
    const tier: MuhurthamDateCandidate['tier'] =
      strictPass && score >= 76 ? 'Excellent' : score >= 58 ? 'Good' : 'Backup';

    out.push({
      dateStr,
      panchang: p,
      score,
      tier,
      strictPass,
      flags,
      positives,
      guruMoudhyami,
      shukraMoudhyami,
      isShunyaMasa,
      primaryBala,
      secondaryBala,
      namingSyllables:
        eventType === 'namakaranam'
          ? [...NAKSHATRA_PROFILES[p.nakshatraIndex].syllables]
          : undefined,
    });
  }

  return out;
}

/**
 * Finds exact Su-Muhurtham Lagna windows on a chosen date by stepping in 10-minute intervals,
 * checking preferred Lagnas, Ashtama Shuddhi (8th house free of malefics), Rahu Kaal, Yamagandam,
 * Durmuhurtam & Varjyam.
 */
export function findLagnaWindowsForDate(params: {
  eventType: MuhurthamEventType;
  dateStr: string;
  lat: number;
  lon: number;
  tzOffsetMinutes: number;
  panchang: PanchangInfo;
  preferences: AppPreferences;
}): LagnaWindow[] {
  const { eventType, dateStr, lat, lon, tzOffsetMinutes, panchang, preferences } = params;
  const meta = MUHURTHAM_EVENTS[eventType];
  const lang = preferences.language;

  const [y, m, d] = dateStr.split('-').map(Number);
  const startLocalMin = eventType === 'delivery' || eventType === 'wedding' ? 0 : 5 * 60;
  const endLocalMin = eventType === 'delivery' || eventType === 'wedding' ? 23 * 60 + 50 : 21 * 60 + 30;
  const stepMin = 10;

  // Midday quick planet positions (fast enough — planets move < 0.5° except Moon ~6° in half day)
  const noonUtcMs = Date.UTC(y, m - 1, d, 12, 0, 0) - tzOffsetMinutes * 60000;
  const noonPlanets = computeQuickSiderealLongitudes(new Date(noonUtcMs), preferences.ayanamsha, preferences.nodeType);
  const malefics: PlanetId[] = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'];

  // Build cautionary ranges in minutes-from-midnight
  const cautionRanges: Array<{ label: string; s: number; e: number }> = [
    { label: 'Rahu Kaal', s: hhmmToMin(panchang.rahuKaal[0]), e: hhmmToMin(panchang.rahuKaal[1]) },
    { label: 'Yamagandam', s: hhmmToMin(panchang.yamaganda[0]), e: hhmmToMin(panchang.yamaganda[1]) },
    { label: 'Varjyam', s: hhmmToMin(panchang.varjyam[0]), e: hhmmToMin(panchang.varjyam[1]) },
    ...panchang.durmuhurtam.map(([a, b], idx) => ({
      label: `Durmuhurtam ${idx + 1}`,
      s: hhmmToMin(a),
      e: hhmmToMin(b),
    })),
  ];

  interface StepSample {
    localMin: number;
    timeStr: string;
    lagnaSign: SignIndex;
    ashtamaOk: boolean;
    overlaps: string[];
  }

  const samples: StepSample[] = [];
  for (let lm = startLocalMin; lm <= endLocalMin; lm += stepMin) {
    const utcDate = new Date(Date.UTC(y, m - 1, d, 0, lm, 0) - tzOffsetMinutes * 60000);
    const jd = dateToJulianDay(utcDate);
    const ayan = getAyanamshaDeg(jd, preferences.ayanamsha);
    const { ascTropical } = computeAscendantAndMC(jd, lat, lon);
    const lagnaSign = signOf(norm360(ascTropical - ayan));

    // Check Ashtama Shuddhi: 8th house from Muhurtha Lagna free of classical malefics
    const maleficIn8th = malefics.filter((pl) => houseFrom(signOf(noonPlanets[pl].lon), lagnaSign) === 8);
    const ashtamaOk = maleficIn8th.length === 0;

    const overlaps = cautionRanges
      .filter((r) => rangesOverlap(lm, lm + stepMin, r.s, r.e))
      .map((r) => r.label);

    samples.push({
      localMin: lm,
      timeStr: formatUtcInOffset(utcDate, tzOffsetMinutes),
      lagnaSign,
      ashtamaOk,
      overlaps,
    });
  }

  // Group contiguous segments with the same lagnaSign & status
  const windows: LagnaWindow[] = [];
  let i = 0;
  while (i < samples.length) {
    const cur = samples[i];
    const clean = cur.overlaps.length === 0;
    const key = `${cur.lagnaSign}_${cur.ashtamaOk}_${clean}`;
    let j = i;
    while (j + 1 < samples.length) {
      const nxt = samples[j + 1];
      const nxtKey = `${nxt.lagnaSign}_${nxt.ashtamaOk}_${nxt.overlaps.length === 0}`;
      if (nxtKey !== key) break;
      j++;
    }
    const dur = (j - i + 1) * stepMin;
    if (dur >= 20) {
      const endMin = samples[j].localMin + stepMin;
      const endUtc = new Date(Date.UTC(y, m - 1, d, 0, endMin, 0) - tzOffsetMinutes * 60000);
      const isPrefLagna = meta.preferredLagnas.includes(cur.lagnaSign);

      const notes: string[] = [];
      if (isPrefLagna) notes.push('Preferred Lagna');
      if (cur.ashtamaOk) {
        notes.push(eventType === 'delivery' ? 'Calm 8th House' : 'Ashtama Shuddhi ✓');
      } else {
        notes.push(eventType === 'delivery' ? '8th House active' : '8th House occupied');
      }
      if (!clean) {
        notes.push(`Overlaps ${Array.from(new Set(cur.overlaps)).join(', ')}`);
      }

      const status: LagnaWindow['status'] =
        clean && cur.ashtamaOk && isPrefLagna
          ? 'Best'
          : clean && (cur.ashtamaOk || isPrefLagna)
            ? 'Good'
            : 'Caution';

      windows.push({
        start: cur.timeStr,
        end: formatUtcInOffset(endUtc, tzOffsetMinutes),
        lagnaSign: cur.lagnaSign,
        lagnaName: SIGN_NAMES[lang][cur.lagnaSign],
        ashtamaShuddhi: cur.ashtamaOk,
        avoidsCautionary: clean,
        status,
        notes,
        durationMinutes: dur,
      });
    }
    i = j + 1;
  }

  return windows;
}

export function buildPersonFromChart(chart: HoroscopeChart): MuhurthamPerson {
  return {
    name: chart.birth.name,
    moonSign: chart.moonSign,
    moonNakIdx: chart.planets.Moon.nakshatraIndex,
  };
}

/**
 * Generates a WhatsApp/Purohit-ready share message in EN / HI / TE for a selected Muhurtham date & window.
 */
export function buildMuhurthamShareText(params: {
  eventType: MuhurthamEventType;
  candidate: MuhurthamDateCandidate;
  window?: LagnaWindow;
  placeName: string;
  lang: LanguageCode;
}): string {
  const { eventType, candidate, window: win, placeName, lang } = params;
  const meta = MUHURTHAM_EVENTS[eventType];
  const p = candidate.panchang;

  const lines = [
    `🕉 JyotishSutra — ${meta.label[lang]}`,
    `📅 ${candidate.dateStr} (${VARA_NAMES[lang][p.varaIndex]}) · ${placeName.split(',')[0]}`,
    `• ${MASA_NAMES[lang][p.masaIndex]} · ${p.paksha} ${TITHI_NAMES[lang][p.tithiIndex]}`,
    `• ${NAKSHATRA_NAMES[lang][p.nakshatraIndex]} (P${p.nakshatraPada})`,
    win
      ? `• Su-Muhurtham: ${win.start} – ${win.end} (${win.lagnaName} Lagna)`
      : `• Sunrise: ${p.sunriseLocal} · Sunset: ${p.sunsetLocal}`,
    `• ${candidate.primaryBala.name}: ${candidate.primaryBala.tarabala.name} Tara · ${candidate.primaryBala.chandrabala.label}`,
  ];
  if (candidate.secondaryBala) {
    lines.push(
      `• ${candidate.secondaryBala.name}: ${candidate.secondaryBala.tarabala.name} Tara · ${candidate.secondaryBala.chandrabala.label}`,
    );
  }
  lines.push(`• Rahu Kaal: ${p.rahuKaal[0]}–${p.rahuKaal[1]} | Varjyam: ${p.varjyam[0]}–${p.varjyam[1]}`);
  if (eventType === 'delivery') {
    lines.push('• Note: Medical/OB-GYN safety always comes first.');
  } else {
    lines.push('• Please confirm final Sumuhurtham with your family Purohit.');
  }
  return lines.join('\n');
}
