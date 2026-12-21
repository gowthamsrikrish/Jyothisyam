import { LanguageCode } from '../engine/types';

export interface TrilingualText {
  en: string;
  hi: string;
  te: string;
}

export interface GlossaryItem {
  term: string;
  category: 'Basics' | 'Charts' | 'Timing' | 'Strength' | 'Yogas' | 'Transits' | 'Jaimini' | 'Matching';
  short: TrilingualText;
  example: TrilingualText;
}

export interface ScreenGuideItem {
  id: string;
  title: TrilingualText;
  what: TrilingualText;
  howToUse: TrilingualText;
  tip: TrilingualText;
}

export const QUICK_START_STEPS: Array<{ step: number; title: TrilingualText; desc: TrilingualText }> = [
  {
    step: 1,
    title: {
      en: 'Enter Birth Details (+ New Chart)',
      hi: 'जन्म विवरण दर्ज करें (+ नई कुंडली)',
      te: 'జన్మ వివరాలు నమోదు చేయండి (+ కొత్త జాతకం)',
    },
    desc: {
      en: 'Tap "+ New Chart" in the top bar. Type the name, birth date, exact birth time, and search the city from the built-in offline atlas (2,796 cities). Timezone fills automatically!',
      hi: 'ऊपर "+ नई कुंडली" दबाएँ। नाम, जन्म तिथि, सही जन्म समय डालें और ऑफ़लाइन एटलस (2,796 शहर) से शहर चुनें। टाइमज़ोन अपने आप भर जाएगा!',
      te: 'పైన "+ కొత్త జాతకం" నొక్కండి. పేరు, జన్మ తేదీ, ఖచ్చితమైన సమయం మరియు ఆఫ్‌లైన్ అట్లాస్ (2,796 నగరాలు) నుండి నగరాన్ని ఎంచుకోండి. టైమ్‌జోన్ ఆటోమేటిక్‌గా నిండుతుంది!',
    },
  },
  {
    step: 2,
    title: {
      en: 'Pick Your Chart Style & Language',
      hi: 'कुंडली शैली और भाषा चुनें',
      te: 'చక్ర శైలి మరియు భాష ఎంచుకోండి',
    },
    desc: {
      en: 'Use the EN / हिं / తె button to switch between English, Hindi, and Telugu instantly. In Settings (gear icon), pick South Indian (fixed-sign boxes, popular in South India/Telugu) or North Indian (diamond houses).',
      hi: 'ऊपर EN / हिं / తె बटन से अंग्रेज़ी, हिन्दी और तेलुगु में तुरंत बदलें। सेटिंग्स में उत्तर भारतीय (हीरा आकार) या दक्षिण भारतीय (स्थिर राशि) शैली चुनें।',
      te: 'పైన EN / हिं / తె బటన్‌తో ఇంగ్లీష్, హిందీ, తెలుగులోకి వెంటనే మారండి. సెట్టింగ్స్‌లో దక్షిణ భారత లేదా ఉత్తర భారత చక్ర శైలిని ఎంచుకోండి.',
    },
  },
  {
    step: 3,
    title: {
      en: 'Start on Workbench (The Big Picture)',
      hi: 'कार्यपटल (Workbench) से शुरुआत करें',
      te: 'వర్క్‌బెంచ్ నుండి ప్రారంభించండి',
    },
    desc: {
      en: 'Look at just 3 things first: your Lagna (rising sign = personality & life path), your Moon Rashi (mind & emotions), and your Running Dasha (the active life chapter right now).',
      hi: 'पहले केवल 3 चीज़ें देखें: लग्न (स्वभाव व जीवन दिशा), चन्द्र राशि (मन व भावनाएँ), और वर्तमान दशा (अभी चल रहा जीवन अध्याय)।',
      te: 'మొదట కేవలం 3 విషయాలు చూడండి: లగ్నం (వ్యక్తిత్వం & జీవిత దిశ), చంద్ర రాశి (మనస్సు & భావాలు), మరియు నడుస్తున్న దశ (ప్రస్తుతం నడుస్తున్న జీవిత అధ్యాయం).',
    },
  },
  {
    step: 4,
    title: {
      en: 'Check Active Strengths & Yogas',
      hi: 'बल (Strengths) और योग (Yogas) देखें',
      te: 'బలాలు మరియు యోగాలు చూడండి',
    },
    desc: {
      en: 'In Strengths → Shadbala, green bars (≥1.0x) show planets that strongly deliver results. In Yogas, tap "Calculate Yogas" to see special planetary combinations with plain-language meanings.',
      hi: 'बल → षड्बल में हरी पट्टियाँ (≥1.0x) मजबूत ग्रह दिखाती हैं। योग टैब में "योग गणना करें" दबाएँ और हर योग का सरल अर्थ पढ़ें।',
      te: 'బలాలు → షడ్బలంలో ఆకుపచ్చ బార్లు (≥1.0x) బలమైన గ్రహాలను చూపిస్తాయి. యోగాలు ట్యాబ్‌లో "యోగాలు లెక్కించు" నొక్కి ప్రతి యోగం అర్థాన్ని చదవండి.',
    },
  },
  {
    step: 5,
    title: {
      en: 'Connect Timing: Dashas + Gochar',
      hi: 'समय समझें: दशा + गोचर',
      te: 'సమయం అర్థం చేసుకోండి: దశలు + గోచారం',
    },
    desc: {
      en: 'A birth chart is the "promise"; Dashas tell you "when a chapter opens"; Gochar (transits) tells you "what weather is happening today". Try logging past Life Events in Tools to see which Dasha matched them!',
      hi: 'जन्म कुंडली "संभावना" बताती है; दशा "कौन-सा अध्याय कब खुलेगा"; गोचर "आज का समय कैसा है"। उपकरण → जीवन घटनाएँ में पुरानी तारीखें डालकर खुद परखें!',
      te: 'జన్మ జాతకం "అవకాశం"; దశలు "ఏ అధ్యాయం ఎప్పుడు మొదలవుతుంది"; గోచారం "ఈరోజు గ్రహ స్థితి". సాధనాలు → జీవిత సంఘటనలులో పాత తేదీలు వేసి ఏ దశలో జరిగిందో చూడండి!',
    },
  },
  {
    step: 6,
    title: {
      en: 'Export, Rectify & Back Up Offline',
      hi: 'PDF, समय संशोधन और बैकअप करें',
      te: 'PDF, సమయ సవరణ మరియు బ్యాకప్ చేయండి',
    },
    desc: {
      en: 'Everything stays on your phone offline. Tap "PNG" on any chart to save an image, open Tools → PDF & Backup to generate a printable A4 report or JSON backup, and tap "±t" to nudge birth time live.',
      hi: 'सारा डेटा आपके फ़ोन में ऑफ़लाइन रहता है। किसी भी कुंडली पर "PNG" दबाकर तस्वीर सहेजें, उपकरण → PDF व बैकअप से रिपोर्ट बनाएँ, और "±t" से समय बदलकर असर देखें।',
      te: 'అంతా మీ ఫోన్‌లోనే ఆఫ్‌లైన్‌లో ఉంటుంది. ఏ చక్రంపై అయినా "PNG" నొక్కి సేవ్ చేయండి, సాధనాలు → PDF & బ్యాకప్‌లో నివేదిక తయారు చేయండి, "±t" తో సమయాన్ని మార్చి చూడండి.',
    },
  },
];

export const SCREEN_GUIDES: ScreenGuideItem[] = [
  {
    id: 'workbench',
    title: { en: 'Workbench (Home)', hi: 'कार्यपटल (मुख्य पृष्ठ)', te: 'వర్క్‌బెంచ్ (హోమ్)' },
    what: {
      en: 'Your all-in-one dashboard showing D1 (main life chart), D9 (marriage/inner strength), D7 (children/creativity), full planet table, Birth Panchang, and current Vimshottari Dasha.',
      hi: 'यह आपका मुख्य डैशबोर्ड है: D1 (मुख्य जीवन कुंडली), D9 (विवाह/आंतरिक बल), D7 (संतान), ग्रह तालिका, जन्म पंचांग और वर्तमान विंशोत्तरी दशा।',
      te: 'ఇది మీ ప్రధాన డ్యాష్‌బోర్డ్: D1 (ప్రధాన జాతకం), D9 (వివాహం/అంతర్గత బలం), D7 (సంతానం), గ్రహాల పట్టిక, జన్మ పంచాంగం మరియు ప్రస్తుత దశ.',
    },
    howToUse: {
      en: 'Tap any house/box on the D1 chart to inspect its sign, lord, and Ashtakavarga score. Turn on "Overlay Live Transits" to see today\'s planets directly on your birth chart.',
      hi: 'D1 कुंडली के किसी भी भाव को छूकर उसका स्वामी और अष्टकवर्ग अंक देखें। "गोचर ग्रह ओवरले" चालू करके आज के ग्रह अपनी कुंडली पर देखें।',
      te: 'D1 చక్రంలోని ఏదైనా భావాన్ని నొక్కి దాని అధిపతి మరియు అష్టకవర్గ స్కోరు చూడండి. "గోచార ఓవర్‌లే" ఆన్ చేసి నేటి గ్రహాలను చూడండి.',
    },
    tip: {
      en: 'Do not panic about red badges like MB or Combust — always check Shadbala and Yogas too before judging a planet.',
      hi: 'MB या अस्त जैसे चिह्नों से घबराएँ नहीं — किसी ग्रह का निष्कर्ष निकालने से पहले षड्बल और योग भी देखें।',
      te: 'MB లేదా అస్తంగతం వంటి గుర్తులను చూసి భయపడకండి — ముందుగా షడ్బలం మరియు యోగాలు కూడా చూడండి.',
    },
  },
  {
    id: 'vargas',
    title: { en: 'Vargas (Divisional Charts D1–D60)', hi: 'वर्ग कुंडलियाँ (D1–D60)', te: 'వర్గ చక్రాలు (D1–D60)' },
    what: {
      en: 'Zoomed-in microscopes of your birth chart. Each Varga zooms into one life topic: D9 = marriage & dharma, D10 = career, D7 = children, D4 = home/property, D24 = education.',
      hi: 'जन्म कुंडली का ज़ूम-इन दृश्य। हर वर्ग एक विशेष विषय दिखाता है: D9 विवाह/धर्म, D10 करियर, D7 संतान, D4 घर/संपत्ति, D24 शिक्षा।',
      te: 'జన్మ జాతకానికి మైక్రోస్కోప్ వంటివి: D9 వివాహం/ధర్మం, D10 ఉద్యోగం/కెరీర్, D7 సంతానం, D4 ఇల్లు/ఆస్తి, D24 విద్య.',
    },
    howToUse: {
      en: 'Pick a Varga chip (e.g., D10 for career). Look for planets marked "V" (Vargottama — same sign in D1 & that Varga), which act extra strong.',
      hi: 'किसी विषय का वर्ग चुनें (जैसे करियर के लिए D10)। "V" (वर्गोत्तम) ग्रह दोनों चार्ट में एक ही राशि में होते हैं और अधिक फल देते हैं।',
      te: 'ఒక వర్గాన్ని ఎంచుకోండి (కెరీర్ కోసం D10). "V" (వర్గోత్తమ) ఉన్న గ్రహాలు రెండు చక్రాలలో ఒకే రాశిలో ఉండి ఎక్కువ బలాన్ని ఇస్తాయి.',
    },
    tip: {
      en: 'Higher Vargas like D60 change every ~2 minutes of birth time! Only trust D24–D60 when birth time is recorded accurately.',
      hi: 'D60 जैसे उच्च वर्ग लगभग हर 2 मिनट में बदल जाते हैं — जन्म समय बिल्कुल सही हो तभी इन पर भरोसा करें।',
      te: 'D60 వంటి వర్గాలు ప్రతి 2 నిమిషాలకు మారుతాయి — జన్మ సమయం ఖచ్చితంగా తెలిసినప్పుడే వీటిని చూడండి.',
    },
  },
  {
    id: 'dashas',
    title: { en: 'Dashas (Life Timeline Systems)', hi: 'दशाएँ (जीवन समय-चक्र)', te: 'దశలు (జీవిత కాలచక్రం)' },
    what: {
      en: 'Planetary period calendars showing which planet is "driving" your life right now: Mahadasha (big chapter, years) → Antardasha (sub-chapter, months) → Pratyantardasha (weeks).',
      hi: 'कौन-सा ग्रह अभी आपका समय चला रहा है: महादशा (बड़ा अध्याय, वर्ष) → अंतरदशा (माह) → प्रत्यंतरदशा (सप्ताह)।',
      te: 'ప్రస్తుతం ఏ గ్రహం మీ జీవితాన్ని నడిపిస్తోందో చూపే క్యాలెండర్: మహాదశ (సంవత్సరాలు) → అంతర్దశ (నెలలు) → ప్రత్యంతర దశ (వారాలు).',
    },
    howToUse: {
      en: 'Start with Vimshottari (used universally). Tap "Compare" to cross-check Vimshottari, Yogini, and Chara side by side for any date.',
      hi: 'विंशोत्तरी से शुरुआत करें। किसी भी तारीख के लिए तीन दशाओं की तुलना करने हेतु "तुलना" दबाएँ।',
      te: 'వింశోత్తరితో మొదలుపెట్టండి. ఏదైనా తేదీకి 3 దశలను పక్కపక్కనే చూడటానికి "పోల్చు" నొక్కండి.',
    },
    tip: {
      en: 'Change "Ref Date" to a past big event (graduation, marriage, job change) to see how your Dashas lined up!',
      hi: 'किसी पुरानी बड़ी घटना की तारीख "संदर्भ तिथि" में डालकर देखें कि उस दिन कौन-सी दशा चल रही थी।',
      te: 'పాత ముఖ్యమైన సంఘటన తేదీని వేసి ఆ సమయంలో ఏ దశ నడుస్తుందో స్వయంగా చూడండి.',
    },
  },
  {
    id: 'strengths',
    title: { en: 'Strengths, Ashtakavarga & Special Points', hi: 'बल, अष्टकवर्ग व विशेष बिंदु', te: 'బలాలు, అష్టకవర్గం & విశేష బిందువులు' },
    what: {
      en: 'Objective scorecards: Shadbala grades each planet\'s raw power; Ashtakavarga scores every sign (total always 337 points); Special Points list Lagnas, Upagrahas & Sphutas.',
      hi: 'ग्रहों का स्कोरकार्ड: षड्बल ग्रह की ताकत मापता है; अष्टकवर्ग हर राशि को अंक देता है (कुल हमेशा 337); विशेष बिंदु में लग्न, उपग्रह व स्फुट मिलते हैं।',
      te: 'గ్రహాల స్కోర్‌కార్డు: షడ్బలం ప్రతి గ్రహ బలాన్ని కొలుస్తుంది; అష్టకవర్గం ప్రతి రాశికి స్కోరు ఇస్తుంది (మొత్తం ఎప్పుడూ 337).',
    },
    howToUse: {
      en: 'In Ashtakavarga, look at the SAV row: signs with 28+ points tend to be supportive & smooth; 30+ points are strong; below 25 need extra effort when planets transit them.',
      hi: 'अष्टकवर्ग की SAV पंक्ति देखें: 28+ अंक वाली राशियाँ सहायक हैं, 30+ बहुत मजबूत, और 25 से कम वाली राशियों में अधिक परिश्रम लगता है।',
      te: 'అష్టకవర్గం SAV వరుస చూడండి: 28+ బిందువులు ఉన్న రాశులు శుభఫలితాలు ఇస్తాయి, 30+ బలమైనవి, 25 కంటే తక్కువ కష్టం పెడతాయి.',
    },
    tip: {
      en: 'Ashtakavarga is one of the easiest tools for beginners — just remember the 28-point benchmark!',
      hi: 'शुरुआती लोगों के लिए अष्टकवर्ग सबसे आसान है — बस 28 अंक का मानक याद रखें!',
      te: 'కొత్తగా నేర్చుకునేవారికి అష్టకవర్గం చాలా సులభం — 28 బిందువుల నియమాన్ని గుర్తుంచుకోండి!',
    },
  },
  {
    id: 'yogas',
    title: { en: 'Yogas (Special Combinations)', hi: 'योग (विशेष ग्रह संयोग)', te: 'యోగాలు (ప్రత్యేక గ్రహ కలయికలు)' },
    what: {
      en: 'Classical patterns formed when planets team up (e.g., Gaja Kesari = Jupiter & Moon in angles; Raja Yoga = angular & trine lords linked). Scans 260+ verified classical rules.',
      hi: 'ग्रहों की विशेष जोड़ियाँ (जैसे गजकेसरी, राजयोग, धनयोग)। यह 260+ शास्त्रीय नियमों की जाँच करता है।',
      te: 'గ్రహాల ప్రత్యేక కలయికలు (ఉదా: గజకేసరి, రాజయోగం, ధనయోగం). ఇది 260+ శాస్త్రీయ నియమాలను తనిఖీ చేస్తుంది.',
    },
    howToUse: {
      en: 'Tap "Calculate Yogas", then filter by Benefic / Mixed / Challenging. Read the green bar cards first to understand your natural strengths.',
      hi: '"योग गणना करें" दबाएँ, फिर शुभ / मिश्रित / चुनौतीपूर्ण फ़िल्टर करें। अपनी स्वाभाविक ताकतों के लिए पहले हरे कार्ड पढ़ें।',
      te: '"యోగాలు లెక్కించు" నొక్కి, శుభం / మిశ్రమం / సవాలు అని ఫిల్టర్ చేయండి.',
    },
    tip: {
      en: 'A Yoga gives its strongest results during the Dasha of the planets involved — not all at once throughout life!',
      hi: 'कोई भी योग सबसे ज़्यादा असर तब देता है जब उसमें शामिल ग्रहों की दशा चलती है!',
      te: 'ఒక యోగం దానిలో ఉన్న గ్రహాల దశ నడిచేటప్పుడే ఎక్కువ ఫలితాన్ని ఇస్తుంది!',
    },
  },
  {
    id: 'jaimini',
    title: { en: 'Jaimini (Soul & Arudha View)', hi: 'जैमिनी (आत्मकारक व आरूढ़)', te: 'జైమిని (ఆత్మకారక & ఆరూఢం)' },
    what: {
      en: 'An alternative classical lens: ranks planets by degree inside their sign. Highest degree = Atmakaraka (soul purpose). Also shows AL (public image) and UL (marriage path).',
      hi: 'यह एक अलग शास्त्रीय दृष्टिकोण है: राशि में सबसे ज़्यादा अंश वाला ग्रह आत्मकारक (जीवन का मुख्य पाठ) होता है। AL आपकी छवि और UL विवाह को दिखाता है।',
      te: 'ఇది మరొక శాస్త్రీయ పద్ధతి: రాశిలో ఎక్కువ డిగ్రీ ఉన్న గ్రహం ఆత్మకారకుడు (జీవిత ప్రధాన పాఠం). AL మీ పేరు-ప్రతిష్ట, UL వివాహాన్ని సూచిస్తుంది.',
    },
    howToUse: {
      en: 'Check your Atmakaraka (AK) and Amatyakaraka (AmK = career advisor). Switch between 7 and 8 Karaka schemes anytime.',
      hi: 'अपने आत्मकारक (AK) और अमात्यकारक (AmK = करियर दिशा) को देखें। 7 या 8 कारक पद्धति चुनें।',
      te: 'మీ ఆత్మకారకుడు (AK) మరియు అమాత్యకారకుడు (AmK = కెరీర్) చూడండి. 7 లేదా 8 కారక విధానాన్ని మార్చవచ్చు.',
    },
    tip: {
      en: 'Karakamsha (the D9 sign of your AK) is a favorite clue for deep passions and spiritual leanings.',
      hi: 'कारकांश (नवांश में आत्मकारक की राशि) गहरी रुचि और आध्यात्मिक झुकाव समझने के लिए उपयोगी है।',
      te: 'కారాకాంశ (నవాంశలో ఆత్మకారక రాశి) మీ లోతైన ఆసక్తులను అర్థం చేసుకోవడానికి సహాయపడుతుంది.',
    },
  },
  {
    id: 'gochar',
    title: { en: 'Gochar (Transits & Weather Forecast)', hi: 'गोचर (आज की ग्रह स्थिति)', te: 'గోచారం (నేటి గ్రహ సంచారం)' },
    what: {
      en: 'Shows where planets are moving RIGHT NOW (or on any date) relative to your birth chart, plus Sade Sati / Dhaiya alerts and upcoming planet changes.',
      hi: 'अभी (या किसी भी तारीख को) ग्रह आकाश में कहाँ हैं और आपकी कुंडली के अनुसार वे क्या असर डाल रहे हैं। साढ़ेसाती/ढैय्या की जानकारी भी यहाँ है।',
      te: 'ప్రస్తుతం (లేదా ఏ తేదీకైనా) గ్రహాలు ఎక్కడ సంచరిస్తున్నాయి, ఏలినాటి శని/అష్టమ శని ఉందా అనేది ఇక్కడ చూడవచ్చు.',
    },
    howToUse: {
      en: 'Look at slow planets first: Saturn (~2.5 yrs/sign), Jupiter (~1 yr/sign), Rahu/Ketu (~1.5 yrs/sign). Scroll down and tap "Search Transits" to see upcoming shifts.',
      hi: 'पहले धीमे ग्रह देखें: शनि (~2.5 वर्ष), गुरु (~1 वर्ष), राहु/केतु (~1.5 वर्ष)। नीचे जाकर "गोचर खोजें" दबाएँ।',
      te: 'ముందుగా నెమ్మదిగా కదిలే గ్రహాలను చూడండి: శని (~2.5 ఏళ్లు), గురువు (~1 ఏడు), రాహు/కేతు (~1.5 ఏళ్లు).',
    },
    tip: {
      en: 'Favorable Gochar + High BAV score (4+ out of 8) = green light! Always check "Vedha" to see if another planet blocks the good result.',
      hi: 'शुभ गोचर + 4 या अधिक BAV अंक बहुत अच्छा संकेत है। यदि "वेध" दिखे तो समझें कि शुभ फल आंशिक रूप से रुका हुआ है।',
      te: 'శుభ గోచారం + 4+ BAV స్కోరు మంచి సంకేతం. "వేధ" కనిపిస్తే శుభ ఫలితానికి చిన్న అడ్డంకి ఉందని అర్థం.',
    },
  },
  {
    id: 'compatibility',
    title: { en: 'Match (Marriage Compatibility)', hi: 'मिलान (विवाह गुण मिलान)', te: 'పొంతన (వివాహ గుణ పొంతన)' },
    what: {
      en: 'Compares two saved charts using North Indian Ashtakoota (36 points), South Indian Dashakoota (10 Poruthams), and Mangal Dosha checks with cancellations.',
      hi: 'दो कुंडलियों का मिलान: अष्टकूट (36 गुण), दक्षिण भारतीय दशकूट (10 पोरुथम) और मंगल दोष (परिहार सहित)।',
      te: 'రెండు జాతకాల పోలిక: అష్టకూట (36 గుణాలు), దశకూట (10 పొరుతాలు) మరియు కుజ దోషం.',
    },
    howToUse: {
      en: 'Select Partner A & Partner B from your saved charts. 18+ is traditionally acceptable, 21–27 good, 28+ excellent. Don\'t stop at the score — compare both D1 charts too!',
      hi: 'दोनों कुंडलियाँ चुनें। 18+ सामान्य, 21–27 अच्छा, 28+ उत्तम माना जाता है। केवल अंक ही नहीं, दोनों की D1 कुंडली भी देखें।',
      te: 'ఇద్దరి జాతకాలను ఎంచుకోండి. 18+ సాధారణం, 21–27 మంచిది, 28+ అత్యుత్తమం. స్కోరుతో పాటు రెండు D1 చక్రాలను కూడా చూడండి.',
    },
    tip: {
      en: 'Many apparent "doshas" (Nadi, Bhakoot, Mangal) get cancelled by planetary lord friendship or both partners having them — read the notes column!',
      hi: 'कई बार नाड़ी, भकूट या मंगल दोष स्वतः रद्द हो जाते हैं — विवरण वाला कॉलम ज़रूर पढ़ें।',
      te: 'చాలా సార్లు నాడి, భకూట లేదా కుజ దోషాలు రద్దవుతాయి — వివరణ కాలమ్ తప్పక చదవండి.',
    },
  },
  {
    id: 'tools',
    title: { en: 'Tools (Life Events, Ram Shalaka, PDF)', hi: 'उपकरण (घटनाएँ, राम शलाका, PDF)', te: 'సాధనాలు (సంఘటనలు, రామ శలాక, PDF)' },
    what: {
      en: 'Everyday utilities: log real Life Events (auto-tagged with the running Dasha!), consult the 15×15 Ram Shalaka Prashna grid, convert degrees, generate A4 PDF reports, and back up JSON.',
      hi: 'दैनिक उपयोग के साधन: जीवन घटनाएँ (दशा के साथ), 15×15 राम शलाका प्रश्नावली, अंश परिवर्तक, A4 PDF रिपोर्ट और JSON बैकअप।',
      te: 'జీవిత సంఘటనల డైరీ (ఆనాటి దశతో), 15×15 రామ శలాక ప్రశ్న పట్టిక, డిగ్రీల మార్పిడి, PDF నివేదిక మరియు JSON బ్యాకప్.',
    },
    howToUse: {
      en: 'Use JSON Backup periodically to keep a safe copy of your saved charts on Google Drive or another phone.',
      hi: 'अपनी कुंडलियों को सुरक्षित रखने के लिए समय-समय पर JSON बैकअप डाउनलोड कर लें।',
      te: 'మీ జాతకాలన్నీ సురక్షితంగా ఉండటానికి అప్పుడప్పుడు JSON బ్యాకప్ సేవ్ చేసుకోండి.',
    },
    tip: {
      en: 'Logging 5–10 past life events is the single fastest way to actually learn how Vedic astrology works in real life!',
      hi: 'अपनी 5–10 पुरानी जीवन घटनाएँ दर्ज करना ज्योतिष सीखने का सबसे तेज़ तरीका है!',
      te: 'మీ పాత 5–10 ముఖ్య సంఘటనలను నమోదు చేస్తే జ్యోతిష్యం ఎలా పనిచేస్తుందో త్వరగా అర్థమవుతుంది!',
    },
  },
];

export const HOUSES_CHEATSHEET: Array<{ house: number; title: TrilingualText; topics: TrilingualText }> = [
  { house: 1, title: { en: 'Self (Lagna)', hi: 'तनु भाव (लग्न)', te: 'తను భావం (లగ్నం)' }, topics: { en: 'Body, health, appearance, personality, confidence, start of life', hi: 'शरीर, स्वास्थ्य, व्यक्तित्व, आत्मविश्वास', te: 'శరీరం, ఆరోగ్యం, వ్యక్తిత్వం, ఆత్మవిశ్వాసం' } },
  { house: 2, title: { en: 'Wealth & Voice', hi: 'धन भाव', te: 'ధన భావం' }, topics: { en: 'Savings, family, speech, food, values, early childhood', hi: 'संचित धन, परिवार, वाणी, भोजन', te: 'డబ్బు, కుటుంబం, మాట, ఆహారం' } },
  { house: 3, title: { en: 'Courage & Effort', hi: 'सहज भाव', te: 'సోదర భావం' }, topics: { en: 'Siblings, communication, writing, short trips, skills, willpower', hi: 'भाई-बहन, साहस, संचार, कौशल, छोटी यात्रा', te: 'తోబుట్టువులు, ధైర్యం, కమ్యూనికేషన్, చిన్న ప్రయాణాలు' } },
  { house: 4, title: { en: 'Home & Peace', hi: 'सुख भाव', te: 'సుఖ భావం' }, topics: { en: 'Mother, home, vehicles, property, inner peace, schooling', hi: 'माता, घर, वाहन, संपत्ति, मानसिक सुख', te: 'తల్లి, ఇల్లు, వాహనం, ఆస్తి, మానసిక శాంతి' } },
  { house: 5, title: { en: 'Mind & Children', hi: 'पुत्र भाव', te: 'పుత్ర భావం' }, topics: { en: 'Intelligence, children, creativity, romance, higher learning, merit', hi: 'बुद्धि, संतान, रचनात्मकता, प्रेम, पूर्व पुण्य', te: 'బుద్ధి, సంతానం, సృజనాత్మకత, ప్రేమ, విద్య' } },
  { house: 6, title: { en: 'Work & Health', hi: 'रिपु भाव', te: 'శత్రు/రోగ భావం' }, topics: { en: 'Daily routine, service/jobs, health, debts, competition, problem-solving', hi: 'दैनिक कार्य, नौकरी, रोग, ऋण, शत्रु पर विजय', te: 'రోజువారీ పని, ఉద్యోగం, ఆరోగ్యం, అప్పులు, పోటీ' } },
  { house: 7, title: { en: 'Partnerships', hi: 'कलत्र भाव', te: 'కళత్ర భావం' }, topics: { en: 'Spouse, marriage, business partners, contracts, public dealings', hi: 'विवाह, जीवनसाथी, व्यापार साझेदारी', te: 'వివాహం, జీవిత భాగస్వామి, వ్యాపార భాగస్వామ్యం' } },
  { house: 8, title: { en: 'Transformation', hi: 'आयु भाव', te: 'ఆయు భావం' }, topics: { en: 'Deep change, longevity, research, mysteries, inheritance, resilience', hi: 'गहरा परिवर्तन, आयु, शोध, रहस्य, उत्तराधिकार', te: 'మార్పులు, ఆయుష్షు, పరిశోధన, రహస్యాలు, వారసత్వం' } },
  { house: 9, title: { en: 'Fortune & Dharma', hi: 'भाग्य भाव', te: 'భాగ్య భావం' }, topics: { en: 'Luck, teachers/gurus, father, ethics, spirituality, long journeys', hi: 'भाग्य, गुरु, पिता, धर्म, लंबी यात्रा', te: 'అదృష్టం, గురువు, తండ్రి, ధర్మం, దూర ప్రయాణాలు' } },
  { house: 10, title: { en: 'Career & Status', hi: 'कर्म भाव', te: 'కర్మ భావం' }, topics: { en: 'Profession, reputation, leadership, public achievements, authority', hi: 'करियर, पद-प्रतिष्ठा, नेतृत्व, समाज में पहचान', te: 'ఉద్యోగం, కీర్తి, నాయకత్వం, సమాజంలో గౌరవం' } },
  { house: 11, title: { en: 'Gains & Network', hi: 'लाभ भाव', te: 'లాభ భావం' }, topics: { en: 'Income, friendships, communities, goals achieved, elder siblings', hi: 'आय, लाभ, मित्र, इच्छाओं की पूर्ति, बड़े भाई-बहन', te: 'ఆదాయం, లాభాలు, స్నేహితులు, కోరికల సిద్ధి' } },
  { house: 12, title: { en: 'Release & Beyond', hi: 'व्यय भाव', te: 'వ్యయ భావం' }, topics: { en: 'Expenses, rest/sleep, foreign lands, meditation, charity, letting go', hi: 'खर्च, विदेश, ध्यान, मोक्ष, नींद, त्याग', te: 'ఖర్చులు, విదేశీ ప్రయాణం, ధ్యానం, నిద్ర, త్యాగం' } },
];

export const PLANETS_CHEATSHEET: Array<{ key: string; symbol: string; title: TrilingualText; vibe: TrilingualText }> = [
  { key: 'Sun', symbol: '☉', title: { en: 'Sun (Surya)', hi: 'सूर्य', te: 'సూర్యుడు' }, vibe: { en: 'Soul, confidence, ego, father, government, vitality, leadership', hi: 'आत्मा, आत्मविश्वास, पिता, नेतृत्व, ऊर्जा', te: 'ఆత్మ, ఆత్మవిశ్వాసం, తండ్రి, నాయకత్వం, ఆరోగ్యం' } },
  { key: 'Moon', symbol: '☽', title: { en: 'Moon (Chandra)', hi: 'चन्द्र', te: 'చంద్రుడు' }, vibe: { en: 'Mind, feelings, mother, comfort, memory, intuition, sleep', hi: 'मन, भावनाएँ, माता, शांति, कल्पना', te: 'మనస్సు, భావాలు, తల్లి, శాంతి, జ్ఞాపకశక్తి' } },
  { key: 'Mars', symbol: '♂', title: { en: 'Mars (Mangala)', hi: 'मंगल', te: 'కుజుడు' }, vibe: { en: 'Energy, courage, action, siblings, engineering, sports, anger', hi: 'ऊर्जा, साहस, पराक्रम, भूमि, तकनीकी कौशल', te: 'శక్తి, ధైర్యం, పోరాటతత్వం, ఆస్తులు, టెక్నికల్ నైపుణ్యం' } },
  { key: 'Mercury', symbol: '☿', title: { en: 'Mercury (Budha)', hi: 'बुध', te: 'బుధుడు' }, vibe: { en: 'Logic, speech, math, writing, humor, business, learning speed', hi: 'बुद्धि, वाणी, व्यापार, गणित, लेखन', te: 'తెలివి, మాట, వ్యాపారం, గణితం, రచన' } },
  { key: 'Jupiter', symbol: '♃', title: { en: 'Jupiter (Guru)', hi: 'गुरु (बृहस्पति)', te: 'గురువు' }, vibe: { en: 'Wisdom, growth, luck, ethics, teachers, kids, wealth, optimism', hi: 'ज्ञान, भाग्य, धर्म, गुरु, संतान, विस्तार', te: 'జ్ఞానం, అదృష్టం, ధర్మం, సంతానం, అభివృద్ధి' } },
  { key: 'Venus', symbol: '♀', title: { en: 'Venus (Shukra)', hi: 'शुक्र', te: 'శుక్రుడు' }, vibe: { en: 'Love, marriage, art, beauty, luxury, music, vehicles, harmony', hi: 'प्रेम, विवाह, कला, सौंदर्य, सुख-सुविधाएँ', te: 'ప్రేమ, వివాహం, కళ, అందం, సౌకర్యాలు' } },
  { key: 'Saturn', symbol: '♄', title: { en: 'Saturn (Shani)', hi: 'शनि', te: 'శని' }, vibe: { en: 'Discipline, patience, karma, hard work, delays that mature well, service', hi: 'अनुशासन, धैर्य, कर्म, परिश्रम, स्थिर सफलता', te: 'క్రమశిక్షణ, సహనం, కర్మ, కష్టపడి సాధించే విజయం' } },
  { key: 'Rahu', symbol: '☊', title: { en: 'Rahu (North Node)', hi: 'राहु', te: 'రాహువు' }, vibe: { en: 'Ambition, desire, tech, foreign things, sudden breaks, unconventional path', hi: 'महत्वाकांक्षा, तकनीक, विदेश, अचानक बदलाव', te: 'ఆశయం, టెక్నాలజీ, విదేశాలు, అసాధారణ మార్గం' } },
  { key: 'Ketu', symbol: '☋', title: { en: 'Ketu (South Node)', hi: 'केतु', te: 'కేతువు' }, vibe: { en: 'Detachment, intuition, spirituality, mastery from past habits, minimalism', hi: 'वैराग्य, आध्यात्म, अंतर्ज्ञान, शोध', te: 'వైరాగ్యం, ఆధ్యాత్మికత, అంతర్జ్ఞానం, పరిశోధన' } },
];

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    term: 'Lagna (Ascendant / As)',
    category: 'Basics',
    short: {
      en: 'The zodiac sign rising on the eastern horizon at the exact minute you were born. It sets House 1 and anchors your entire chart.',
      hi: 'आपके जन्म के ठीक समय पूर्वी क्षितिज पर उगती हुई राशि। यही पहला भाव (भाव 1) बनती है।',
      te: 'మీ జన్మ సమయంలో తూర్పు దిశలో ఉదయించే రాశి. ఇదే మీ జాతకంలో 1వ భావం అవుతుంది.',
    },
    example: {
      en: 'It changes roughly every 2 hours — that is why accurate birth time matters so much!',
      hi: 'लग्न लगभग हर 2 घंटे में बदल जाता है, इसलिए सही जन्म समय ज़रूरी है।',
      te: 'లగ్నం ప్రతి 2 గంటలకు మారుతుంది, అందుకే ఖచ్చితమైన జన్మ సమయం ముఖ్యం!',
    },
  },
  {
    term: 'Rashi (Zodiac Sign)',
    category: 'Basics',
    short: {
      en: 'One of the 12 equal 30° slices of the sky (Aries to Pisces). Think of signs as the "costume" or style a planet wears.',
      hi: 'आकाश के 12 बराबर 30° भाग (मेष से मीन)। राशि ग्रह का "स्वभाव या वेशभूषा" बताती है।',
      te: 'ఆకాశంలోని 12 సమాన 30° భాగాలు (మేషం నుండి మీనం వరకు). రాశి ఒక గ్రహం యొక్క స్వభావాన్ని చూపుతుంది.',
    },
    example: {
      en: 'Moon Rashi = the sign where the Moon sits; it describes your emotional style.',
      hi: 'चन्द्र राशि = वह राशि जहाँ चन्द्रमा हो; यह आपका मन बताती है।',
      te: 'చంద్ర రాశి = చంద్రుడు ఉన్న రాశి; ఇది మీ మనస్తత్వాన్ని తెలియజేస్తుంది.',
    },
  },
  {
    term: 'Bhava (House 1–12)',
    category: 'Basics',
    short: {
      en: 'The 12 departments of life (Self, Wealth, Career, Marriage, etc.). Think of houses as the "stage" where planets act.',
      hi: 'जीवन के 12 क्षेत्र (स्वयं, धन, करियर, विवाह आदि)। भाव वह "मंच" है जहाँ ग्रह अपना काम करते हैं।',
      te: 'జీవితంలోని 12 విభాగాలు (ఆరోగ్యం, డబ్బు, ఉద్యోగం, వివాహం మొదలైనవి).',
    },
    example: {
      en: 'House 10 = career stage; a strong planet in House 10 highlights professional visibility.',
      hi: '10वाँ भाव = करियर का मंच; यहाँ मजबूत ग्रह पहचान दिलाता है।',
      te: '10వ భావం = ఉద్యోగ స్థానం; ఇక్కడ బలమైన గ్రహం మంచి గుర్తింపునిస్తుంది.',
    },
  },
  {
    term: 'Nakshatra & Pada',
    category: 'Basics',
    short: {
      en: '27 lunar star constellations (13°20′ each). Each Nakshatra has 4 quarters called Padas (3°20′ each). Much finer detail than zodiac signs.',
      hi: '27 चंद्र नक्षत्र (प्रत्येक 13°20′)। हर नक्षत्र के 4 पद (3°20′) होते हैं। यह राशि से भी सूक्ष्म जानकारी देता है।',
      te: '27 నక్షత్రాలు (ఒక్కోటి 13°20′). ప్రతి నక్షత్రానికి 4 పాదాలు ఉంటాయి. ఇది రాశి కంటే సూక్ష్మమైన విశ్లేషణ ఇస్తుంది.',
    },
    example: {
      en: 'Your Moon\'s Nakshatra decides your starting Vimshottari Dasha and traditional naming syllable.',
      hi: 'चन्द्रमा का नक्षत्र आपकी जन्म दशा और नाम अक्षर तय करता है।',
      te: 'చంద్రుని నక్షత్రమే మీ జన్మ దశను మరియు నామాక్షరాన్ని నిర్ణయిస్తుంది.',
    },
  },
  {
    term: 'Ayanamsha (Lahiri / Raman / KP)',
    category: 'Basics',
    short: {
      en: 'The slow ~24° angle difference between Western (Tropical) and Vedic (Sidereal) zodiacs due to Earth\'s axial wobble.',
      hi: 'पाश्चात्य (सायन) और वैदिक (निरयन) राशि चक्र के बीच का ~24° अंतर। भारत में "लाहिड़ी" सबसे मानक है।',
      te: 'పాశ్చాత్య మరియు వైదిక రాశి చక్రాల మధ్య ఉన్న సుమారు 24° తేడా. "లాహిరి" భారతదేశంలో అత్యంత ప్రామాణికం.',
    },
    example: {
      en: 'Keep Lahiri (default) unless you are specifically studying KP or B.V. Raman.',
      hi: 'जब तक आप विशेष रूप से KP या रमन न पढ़ रहे हों, लाहिड़ी ही रखें।',
      te: 'ప్రత్యేకంగా KP లేదా రామన్ చదవనట్లయితే లాహిరి (డిఫాల్ట్) నే ఉంచండి.',
    },
  },
  {
    term: 'Retrograde (R) / Combust (^)',
    category: 'Basics',
    short: {
      en: 'Retrograde (R) = planet appears to move backward from Earth (intense, inward, reflective). Combust (^) = too close to the Sun\'s glare (internalized or pressured).',
      hi: 'वक्री (R) = पृथ्वी से उलटा चलता दिखता है (गहरा व पुनरावर्ती असर)। अस्त (^) = सूर्य के बहुत करीब होना।',
      te: 'వక్రం (R) = భూమి నుండి వెనుకకు కదులుతున్నట్లు కనిపించడం (లోతైన ఫలితం). అస్తంగతం (^) = సూర్యునికి చాలా దగ్గరగా ఉండటం.',
    },
    example: {
      en: 'Rahu and Ketu are almost always labeled retrograde by nature.',
      hi: 'राहु और केतु स्वभाव से ही सदा वक्री रहते हैं।',
      te: 'రాహువు, కేతువు ఎల్లప్పుడూ వక్రగతిలోనే ఉంటాయి.',
    },
  },
  {
    term: 'Dignity (Exalted / Own / Debilitated)',
    category: 'Strength',
    short: {
      en: 'How comfortable a planet feels in a sign. Exalted = VIP guest; Own = at home; Friend = comfortable; Enemy = uneasy; Debilitated = weak / needs growth.',
      hi: 'कोई ग्रह किसी राशि में कितना सहज है: उच्च = बहुत मजबूत, स्वराशि = अपने घर में, मित्र = सहज, नीच = कमजोर (परंतु नीचभंग से मजबूत बन सकता है)।',
      te: 'ఒక రాశిలో గ్రహం ఎంత సౌకర్యంగా ఉందో తెలుపుతుంది: ఉచ్చ = చాలా బలం, స్వక్షేత్రం = సొంత ఇల్లు, నీచ = బలహీనం.',
    },
    example: {
      en: 'Even a debilitated planet can turn powerful via Neecha Bhanga Raja Yoga.',
      hi: 'नीच ग्रह भी नीचभंग राजयोग होने पर शानदार फल दे सकता है।',
      te: 'నీచ గ్రహం కూడా నీచభంగ రాజయోగం ఉంటే అద్భుతమైన ఫలితాన్ని ఇస్తుంది.',
    },
  },
  {
    term: 'Vargottama (V)',
    category: 'Charts',
    short: {
      en: 'When a planet lands in the EXACT same sign in both D1 (Rashi) and D9 (Navamsha). It acts like a double confirmation of strength.',
      hi: 'जब कोई ग्रह D1 (राशि) और D9 (नवांश) दोनों में एक ही राशि में हो। यह बहुत शुभ और मजबूत माना जाता है।',
      te: 'ఒక గ్రహం D1 (రాశి) మరియు D9 (నవాంశ) రెండింటిలో ఒకే రాశిలో ఉంటే దాన్ని వర్గోత్తమం అంటారు. ఇది అదనపు బలాన్నిస్తుంది.',
    },
    example: {
      en: 'Marked with a green "V" in the Planets table and Vargas tab.',
      hi: 'ग्रह तालिका और वर्ग टैब में यह हरे "V" से दिखता है।',
      te: 'గ్రహాల పట్టిక మరియు వర్గాలలో ఆకుపచ్చ "V" తో కనిపిస్తుంది.',
    },
  },
  {
    term: 'Shodashavarga (16 Vargas)',
    category: 'Charts',
    short: {
      en: 'The classical 16 divisional charts taught in Brihat Parashara Hora Shastra (D1, D2, D3, D4, D7, D9, D10, D12, D16, D20, D24, D27, D30, D40, D45, D60).',
      hi: 'बृहत् पाराशर होरा शास्त्र के 16 मुख्य वर्ग चार्ट।',
      te: 'బృహత్ పరాశర హోరా శాస్త్రంలోని 16 ప్రధాన వర్గ చక్రాలు.',
    },
    example: {
      en: 'Use D9 for marriage & maturity, D10 for career, D12 for parents, D24 for education.',
      hi: 'विवाह हेतु D9, करियर हेतु D10, माता-पिता हेतु D12 और शिक्षा हेतु D24 देखें।',
      te: 'వివాహానికి D9, ఉద్యోగానికి D10, తల్లిదండ్రులకు D12, విద్యకు D24 చూడండి.',
    },
  },
  {
    term: 'Vimshottari (MD / AD / PD)',
    category: 'Timing',
    short: {
      en: 'The most widely used 120-year timing cycle. MD = Mahadasha (major era), AD = Antardasha (sub-period), PD = Pratyantardasha (short trigger window).',
      hi: 'सबसे प्रचलित 120 वर्षीय दशा चक्र। MD = महादशा, AD = अंतरदशा, PD = प्रत्यंतरदशा।',
      te: 'అత్యంత ప్రసిద్ధమైన 120 ఏళ్ల దశ చక్రం. MD = మహాదశ, AD = అంతర్దశ, PD = ప్రత్యంతర దశ.',
    },
    example: {
      en: 'Example: "Jupiter / Venus / Sun" means Jupiter sets the overall theme, Venus colors the months, Sun triggers the weeks.',
      hi: 'जैसे "गुरु / शुक्र / सूर्य" = गुरु मुख्य विषय, शुक्र माह का रंग, सूर्य सप्ताह का ट्रिगर।',
      te: 'ఉదా: "గురు / శుక్ర / సూర్య" = గురువు ప్రధాన కాలం, శుక్రుడు నెలల ఫలితం, సూర్యుడు వారాల ఫలితం.',
    },
  },
  {
    term: 'Shadbala (Virupas & Rupas)',
    category: 'Strength',
    short: {
      en: 'A 6-factor math score measuring how capable a planet is (position, direction, time, motion, natural brightness, aspects). 60 Virupas = 1 Rupa.',
      hi: '6 कारकों से बना ग्रह का कुल शक्ति स्कोर। 60 विरूप = 1 रूप। अनुपात ≥ 1.0x हो तो ग्रह मजबूत है।',
      te: '6 అంశాల ఆధారంగా గ్రహం యొక్క మొత్తం శక్తి స్కోరు. 60 విరూపాలు = 1 రూపం. నిష్పత్తి ≥ 1.0x అయితే బలమైన గ్రహం.',
    },
    example: {
      en: 'Green bar in Strengths → Shadbala means the planet meets or beats its required Rupa minimum.',
      hi: 'षड्बल में हरी पट्टी बताती है कि ग्रह अपने न्यूनतम बल से अधिक मजबूत है।',
      te: 'షడ్బలంలో ఆకుపచ్చ బార్ అంటే గ్రహానికి అవసరమైన కనీస బలం ఉందని అర్థం.',
    },
  },
  {
    term: 'Ashtakavarga (BAV & SAV = 337)',
    category: 'Strength',
    short: {
      en: 'A point system giving 0–8 points (bindus) per sign for each planet (BAV) and combining all 7 planets into SAV (which ALWAYS totals 337).',
      hi: 'हर ग्रह के लिए हर राशि में 0–8 बिंदु (BAV), और सभी 7 का योग = SAV (कुल योग हमेशा 337)।',
      te: 'ప్రతి గ్రహానికి రాశిలో 0–8 బిందువులు (BAV), మొత్తం 7 గ్రహాల కూడిక SAV (ఎప్పుడూ 337).',
    },
    example: {
      en: '28+ in SAV = supportive sign; 30+ = thriving; <25 = requires more patience.',
      hi: 'SAV में 28+ अनुकूल, 30+ बहुत अच्छा, 25 से कम थोड़ा कठिन।',
      te: 'SAV లో 28+ మంచిది, 30+ చాలా బలం, 25 కంటే తక్కువ కొంచెం కష్టం.',
    },
  },
  {
    term: 'Panchang (Tithi, Vara, Nakshatra, Yoga, Karana)',
    category: 'Basics',
    short: {
      en: 'The 5 "limbs" of the Vedic calendar for any day & place: lunar day (Tithi), weekday (Vara), moon star (Nakshatra), Sun+Moon combo (Yoga), half-tithi (Karana).',
      hi: 'वैदिक पंचांग के 5 अंग: तिथि, वार, नक्षत्र, योग और करण।',
      te: 'వైదిక పంచాంగంలోని 5 అంగాలు: తిథి, వారం, నక్షత్రం, యోగం మరియు కరణం.',
    },
    example: {
      en: 'Rahu Kaal is a daily ~1.5-hour window traditionally avoided for starting brand-new auspicious ventures.',
      hi: 'राहु काल दिन का ~1.5 घंटे का समय है जिसमें नए शुभ कार्य टाले जाते हैं।',
      te: 'రాహు కాలంలో సాధారణంగా కొత్త శుభ కార్యాలను ప్రారంభించరు.',
    },
  },
  {
    term: 'Sade Sati & Dhaiya',
    category: 'Transits',
    short: {
      en: 'Sade Sati = Saturn transiting the 12th, 1st, or 2nd sign from your natal Moon (~7.5 years of maturity & restructuring). Dhaiya = Saturn in 4th or 8th from Moon (~2.5 yrs).',
      hi: 'साढ़ेसाती = जन्म चन्द्र से 12वीं, 1ली या 2री राशि में शनि का गोचर (~7.5 वर्ष)। ढैय्या = 4थे या 8वें में (~2.5 वर्ष)।',
      te: 'ఏలినాటి శని = జన్మ చంద్రుని నుండి 12, 1, 2 రాశులలో శని సంచారం (~7.5 ఏళ్లు). అర్ధాష్టమ/అష్టమ శని = 4 లేదా 8లో (~2.5 ఏళ్లు).',
    },
    example: {
      en: 'It is NOT a curse — it builds discipline, realism, and long-term foundations.',
      hi: 'यह कोई श्राप नहीं है — यह अनुशासन और परिपक्वता सिखाता है।',
      te: 'ఇది శాపం కాదు — జీవితంలో క్రమశిక్షణ మరియు స్థిరత్వాన్ని నేర్పుతుంది.',
    },
  },
  {
    term: 'Vedha (Transit Obstruction)',
    category: 'Transits',
    short: {
      en: 'When a planet is in a favorable transit house, another planet sitting in a specific opposing house can temporarily block ("pierce") its good effect.',
      hi: 'जब कोई शुभ गोचर में गया ग्रह किसी अन्य ग्रह द्वारा विशेष भाव से अवरुद्ध हो जाए, तो उसे वेध कहते हैं।',
      te: 'ఒక గ్రహం శుభ గోచారంలో ఉన్నప్పుడు మరొక గ్రహం దాని ఫలితాన్ని అడ్డుకునే స్థితిని వేధ అంటారు.',
    },
    example: {
      en: 'Shown in Gochar → Transit Details table automatically.',
      hi: 'गोचर तालिका में वेध अपने आप दिख जाता है।',
      te: 'గోచార పట్టికలో వేధ వివరాలు ఆటోమేటిక్‌గా కనిపిస్తాయి.',
    },
  },
  {
    term: 'Ashtakoota (36 Gunas) & Mangal Dosha',
    category: 'Matching',
    short: {
      en: 'Traditional 8-factor marriage compatibility score (total 36 points). Mangal Dosha checks if Mars sits in houses 1, 2, 4, 7, 8, or 12 (with mutual cancellation checks).',
      hi: 'विवाह मिलान की 8-चरणीय 36 गुण पद्धति। मंगल दोष 1, 2, 4, 7, 8, 12 भाव में मंगल से जाँचा जाता है।',
      te: 'వివాహ పొంతన కోసం 36 గుణాల అష్టకూట పద్ధతి. కుజ దోషం 1, 2, 4, 7, 8, 12 భావాలలో కుజుడు ఉంటే చూస్తారు.',
    },
    example: {
      en: 'Scores 18+ are generally acceptable; check Nadi/Bhakoot cancellation notes too.',
      hi: '18+ अंक सामान्यतः स्वीकार्य हैं; नाड़ी/भकूट परिहार भी देखें।',
      te: '18+ గుణాలు సాధారణంగా మంచివే; నాడి/భకూట రద్దు గమనికలు కూడా చూడండి.',
    },
  },
  {
    term: 'Atmakaraka (AK) & Arudha Padas (AL, UL)',
    category: 'Jaimini',
    short: {
      en: 'AK = planet with the highest degree inside its sign (represents core soul lessons). AL = how the world perceives you; UL = marriage & spouse manifestation.',
      hi: 'AK = सबसे अधिक अंश वाला ग्रह (आत्मा का पाठ)। AL = समाज में आपकी छवि; UL = विवाह का संकेत।',
      te: 'AK = రాశిలో అత్యధిక డిగ్రీ ఉన్న గ్రహం (ఆత్మ పాఠం). AL = ప్రపంచం మిమ్మల్ని చూసే తీరు; UL = వివాహ సూచన.',
    },
    example: {
      en: 'Visible right on the Workbench chart when "AL / UL Badges" is toggled ON.',
      hi: 'कार्यपटल पर "AL / UL चिह्न" चालू करके सीधे देख सकते हैं।',
      te: 'వర్క్‌బెంచ్‌లో "AL / UL గుర్తులు" ఆన్ చేసి నేరుగా చూడవచ్చు.',
    },
  },
  {
    term: 'Sphutas & Upagrahas (Gulika / Mandi)',
    category: 'Strength',
    short: {
      en: 'Calculated mathematical sensitive points (like Bhrigu Bindu, Beeja/Kshetra Sphutas) and shadow sub-planets (Gulika, Mandi) used by experienced astrologers for fine timing.',
      hi: 'गणितीय संवेदनशील बिंदु (भृगु बिंदु, बीज/क्षेत्र स्फुट) और छाया उपग्रह (गुलिक, मांदी) जो सूक्ष्म फलित में काम आते हैं।',
      te: 'గణిత ఆధారిత సున్నిత బిందువులు (భృగు బిందువు, బీజ/క్షేత్ర స్ఫుటాలు) మరియు ఉపగ్రహాలు (గుళిక, మాంది).',
    },
    example: {
      en: 'Beginners can safely ignore these at first and revisit them once comfortable with D1, D9 & Dashas.',
      hi: 'शुरुआती लोग पहले D1, D9 और दशा समझ लें, फिर इन्हें देखें।',
      te: 'మొదట D1, D9 మరియు దశలు అర్థం చేసుకున్న తర్వాత వీటిని నేర్చుకోవచ్చు.',
    },
  },
  {
    term: 'Pushkara Navamsha & Mrityu Bhaga',
    category: 'Strength',
    short: {
      en: 'Pushkara (PN) = nourishing degree zone that helps a planet heal & flourish. Mrityu Bhaga (MB) = sensitive degree point suggesting extra care during that planet\'s period.',
      hi: 'पुष्कर (PN) = पोषण देने वाला शुभ अंश। मृत्यु भाग (MB) = संवेदनशील अंश जहाँ सावधानी अपेक्षित है।',
      te: 'పుష్కర (PN) = శుభ పోషణ ఇచ్చే డిగ్రీ. మృత్యు భాగం (MB) = జాగ్రత్త అవసరమైన సున్నిత డిగ్రీ.',
    },
    example: {
      en: 'Never judge a chart from a single MB mark alone — look at the whole chart balance.',
      hi: 'केवल एक MB चिह्न देखकर निर्णय न लें — पूरी कुंडली का संतुलन देखें।',
      te: 'ఒక్క MB గుర్తును చూసి భయపడకండి — మొత్తం జాతక బలాన్ని చూడండి.',
    },
  },
  {
    term: 'Prarabdha Graha',
    category: 'Timing',
    short: {
      en: 'Lord of the 6th Nakshatra from your birth Moon. Often highlights a prominent karmic theme or catalyst planet in your life.',
      hi: 'जन्म चन्द्र नक्षत्र से 6ठे नक्षत्र का स्वामी — जीवन के प्रमुख कर्मिक विषयों को उजागर करता है।',
      te: 'జన్మ చంద్ర నక్షత్రం నుండి 6వ నక్షత్రానికి అధిపతి — జీవితంలోని ముఖ్యమైన కర్మ ఫలితాలను సూచిస్తుంది.',
    },
    example: {
      en: 'Shown right above the Workbench charts and inside Strengths → Special Points.',
      hi: 'कार्यपटल के ऊपर और बल → विशेष बिंदु में दिखता है।',
      te: 'వర్క్‌బెంచ్ పైన మరియు బలాలు → విశేష బిందువులలో కనిపిస్తుంది.',
    },
  },
  {
    term: 'Birth-Time Rectification (±t)',
    category: 'Timing',
    short: {
      en: 'Adjusting an approximate birth time by seconds/minutes to see when Lagna or divisional charts shift, helping match real past life events.',
      hi: 'अनुमानित जन्म समय को सेकंड/मिनट आगे-पीछे कर लग्न व वर्गों का बदलाव देखना ताकि वास्तविक जीवन घटनाओं से मिलान हो सके।',
      te: 'అంచనా జన్మ సమయాన్ని సెకన్లు/నిమిషాలు జరిపి లగ్నం & వర్గ చక్రాల మార్పును చూసి నిజ జీవిత సంఘటనలతో సరిపోల్చడం.',
    },
    example: {
      en: 'Nothing is overwritten until you press Save; Reset always brings back your original saved time.',
      hi: 'Save दबाने से पहले कुछ भी नहीं बदलता; Reset दबाते ही पुराना समय वापस आ जाता है।',
      te: 'Save నొక్కేవరకు ఏదీ మారదు; Reset నొక్కితే పాత సమయం తిరిగి వస్తుంది.',
    },
  },
];

export const DEV_GUIDE_SECTIONS = {
  title: {
    en: 'Developer & Contributor Guide (Extend This App)',
    hi: 'डेवलपर मार्गदर्शिका (नए फ़ीचर कैसे जोड़ें)',
    te: 'డెవలపర్ గైడ్ (కొత్త ఫీచర్లు ఎలా జోడించాలి)',
  },
  subtitle: {
    en: 'Everything in JyotishSutra is modular TypeScript so you can learn, experiment, and add Phase 2 modules cleanly.',
    hi: 'पूरा कोड मॉड्यूलर TypeScript में है ताकि आप आसानी से नए वर्ग, दशा, योग या भाषा जोड़ सकें।',
    te: 'మొత్తం కోడ్ మాడ్యులర్ TypeScript లో ఉంది కాబట్టి కొత్త వర్గాలు, దశలు, యోగాలు సులభంగా జోడించవచ్చు.',
  },
};
