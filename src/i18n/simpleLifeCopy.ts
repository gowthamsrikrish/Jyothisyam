import { LanguageCode, PlanetId, SkyMood } from '../engine/types';

export interface TrilingualText {
  en: string;
  hi: string;
  te: string;
}

export const SKY_MOOD_LABELS: Record<SkyMood, TrilingualText> = {
  auto: { en: 'Auto Sky', hi: 'स्वतः', te: 'సమయానుగుణం' },
  dawn: { en: 'Dawn', hi: 'प्रभात', te: 'ప్రభాతం' },
  noon: { en: 'Noon', hi: 'दोपहर', te: 'మధ్యాహ్నం' },
  dusk: { en: 'Dusk', hi: 'संध्या', te: 'సంధ్య' },
  night: { en: 'Night', hi: 'रात्रि', te: 'రాత్రి' },
};

/** Friendly 1-line nature summaries for all 12 Moon Rashis (zero jargon). */
export const RASHI_PLAIN_TRAITS: readonly TrilingualText[] = [
  {
    en: 'Energetic, bold, and quick to take initiative.',
    hi: 'ऊर्जावान, साहसी और नई शुरुआत करने में आगे।',
    te: 'ఉత్సాహం, ధైర్యం, కొత్త పనుల్లో ముందుండే స్వభావం.',
  },
  {
    en: 'Steady, patient, loyal, and fond of comfort and harmony.',
    hi: 'स्थिर, धैर्यवान, विश्वसनीय और सुख-शांति प्रेमी।',
    te: 'స్థిరత్వం, సహనం, నమ్మకం, శాంతిని కోరుకునే స్వభావం.',
  },
  {
    en: 'Curious, expressive, adaptable, and quick with ideas.',
    hi: 'जिज्ञासु, मिलनसार, चतुर और नए विचारों से भरपूर।',
    te: 'చురుకుదనం, మాటల నేర్పు, కొత్త విషయాలు నేర్చుకునే ఆసక్తి.',
  },
  {
    en: 'Caring, intuitive, family-loving, and emotionally deep.',
    hi: 'स्नेही, संवेदनशील, परिवार-प्रेमी और अंतर्ज्ञानी।',
    te: 'కుటుంబ ప్రేమ, దయ, సున్నిత మనసు, లోతైన భావోద్వేగం.',
  },
  {
    en: 'Warm-hearted, confident, generous, and naturally protective.',
    hi: 'उदार, आत्मविश्वासी, तेजस्वी और सबका ध्यान रखने वाले।',
    te: 'ఆత్మవిశ్వాసం, ఉదారత, అందరికీ అండగా నిలిచే గుణం.',
  },
  {
    en: 'Thoughtful, organized, helpful, and attentive to detail.',
    hi: 'विवेकशील, व्यवस्थित, सहयोगी और सूक्ष्म दृष्टि वाले।',
    te: 'ఆలోచనాత్మకం, క్రమశిక్షణ, సేవాభావం, శ్రద్ధగల స్వభావం.',
  },
  {
    en: 'Balanced, diplomatic, graceful, and drawn to fairness.',
    hi: 'संतुलित, मिलनसार, न्यायप्रिय और सौंदर्य-प्रेमी।',
    te: 'సమతుల్యత, న్యాయబుద్ధి, స్నేహశీలత, ప్రశాంతత.',
  },
  {
    en: 'Deep, determined, private, and emotionally resilient.',
    hi: 'गंभीर, दृढ़ निश्चयी, अंतर्मुखी और कठिन समय में मजबूत।',
    te: 'లోతైన ఆలోచన, పట్టుదల, కష్టాలను తట్టుకునే మనోబలం.',
  },
  {
    en: 'Optimistic, honest, wise, and inspired by learning and purpose.',
    hi: 'आशावादी, सत्यप्रिय, ज्ञानवान और जीवन के बड़े उद्देश्य से जुड़े।',
    te: 'ఆశావాదం, ధర్మబద్ధత, జ్ఞానతృష్ణ, పెద్ద ఆశయాలు.',
  },
  {
    en: 'Disciplined, responsible, practical, and built for lasting success.',
    hi: 'अनुशासित, ज़िम्मेदार, व्यावहारिक और स्थायी सफलता के निर्माता।',
    te: 'క్రమశిక్షణ, బాధ్యత, ఆచరణాత్మకం, స్థిరమైన ఎదుగుదల.',
  },
  {
    en: 'Independent, kind-hearted, inventive, and community-minded.',
    hi: 'स्वतंत्र विचारों वाले, दयालु, रचनात्मक और समाज-हितैषी।',
    te: 'స్వతంత్ర ఆలోచన, దయాగుణం, సృజనాత్మకత, సమాజ హితం.',
  },
  {
    en: 'Gentle, imaginative, compassionate, and naturally spiritual.',
    hi: 'सौम्य, कल्पनाशील, करुणामय और स्वाभाविक रूप से आध्यात्मिक।',
    te: 'మృదుత్వం, కరుణ, ఊహాశక్తి, సహజమైన ఆధ్యాత్మికత.',
  },
];

/** Plain-language Life Chapter (Dasha) themes for all 9 Grahas. */
export const PLANET_CHAPTER_THEMES: Record<PlanetId, { title: TrilingualText; summary: TrilingualText }> = {
  Sun: {
    title: { en: 'Confidence & Recognition', hi: 'आत्मविश्वास व सम्मान', te: 'ఆత్మవిశ్వాసం & గుర్తింపు' },
    summary: {
      en: 'Focus on leadership, self-respect, health vitality, and taking visible responsibility.',
      hi: 'नेतृत्व, आत्मसम्मान, स्वास्थ्य ऊर्जा और महत्वपूर्ण ज़िम्मेदारियाँ निभाने का समय।',
      te: 'నాయకత్వం, ఆత్మగౌరవం, ఆరోగ్య శక్తి మరియు ముఖ్య బాధ్యతలపై దృష్టి.',
    },
  },
  Moon: {
    title: { en: 'Family, Peace & Emotion', hi: 'परिवार, शांति व भावनाएँ', te: 'కుటుంబం, శాంతి & మనస్సు' },
    summary: {
      en: 'A gentle chapter centered on home life, motherly care, emotional balance, and travel.',
      hi: 'घर-परिवार, मानसिक शांति, अपनापन और छोटी-बड़ी यात्राओं से जुड़ा समय।',
      te: 'ఇల్లు, కుటుంబం, మానసిక ప్రశాంతత, ఆప్యాయత మరియు ప్రయాణాలకు ప్రాధాన్యం.',
    },
  },
  Mars: {
    title: { en: 'Action, Courage & Property', hi: 'साहस, कर्म व संपत्ति', te: 'ధైర్యం, కృషి & ఆస్తులు' },
    summary: {
      en: 'High drive to get things done — channel energy into fitness, land/home plans, and patience.',
      hi: 'तेज़ ऊर्जा और कुछ कर दिखाने का समय — इसे स्वास्थ्य, भूमि/गृह योजनाओं और धैर्य में लगाएँ।',
      te: 'ఉత్సాహం ఎక్కువగా ఉండే సమయం — వ్యాయామం, భూమి/ఇల్లు ప్రణాళికలు, సహనంతో ముందుకు వెళ్లండి.',
    },
  },
  Mercury: {
    title: { en: 'Learning, Work & Ideas', hi: 'शिक्षा, व्यापार व संवाद', te: 'చదువు, వ్యాపారం & మాటలు' },
    summary: {
      en: 'Great for studies, communication, business planning, new skills, and clear decisions.',
      hi: 'पढ़ाई, संवाद, व्यापार, नए कौशल और सोच-समझकर फ़ैसले लेने का उत्तम समय।',
      te: 'చదువు, వ్యాపార ప్రణాళికలు, కొత్త నైపుణ్యాలు, స్పష్టమైన నిర్ణయాలకు అనుకూల సమయం.',
    },
  },
  Jupiter: {
    title: { en: 'Growth, Wisdom & Grace', hi: 'उन्नति, ज्ञान व कृपा', te: 'అభివృద్ధి, జ్ఞానం & శుభం' },
    summary: {
      en: 'A supportive phase for blessings, mentors, higher learning, family expansion, and Dharma.',
      hi: 'बड़ों का आशीर्वाद, ज्ञान, उन्नति, शुभ कार्य और परिवार में खुशहाली का समय।',
      te: 'పెద్దల ఆశీర్వాదం, జ్ఞానం, అభివృద్ధి, శుభకార్యాలు, కుటుంబ ఆనందానికి తోడ్పడే సమయం.',
    },
  },
  Venus: {
    title: { en: 'Harmony, Love & Comfort', hi: 'प्रेम, सुख व सौंदर्य', te: 'ప్రేమ, సౌఖ్యం & కళలు' },
    summary: {
      en: 'Highlights relationships, marriage warmth, creativity, finances, and enjoying home comforts.',
      hi: 'रिश्तों में मधुरता, विवाह सुख, कला, आर्थिक स्थिरता और जीवन में सुख-सुविधाओं का समय।',
      te: 'సంబంధాల్లో మధురత, వివాహ ఆనందం, కళలు, ఆర్థిక స్థిరత్వం, గృహ సౌఖ్యం.',
    },
  },
  Saturn: {
    title: { en: 'Patience & Lasting Roots', hi: 'धैर्य व मजबूत नींव', te: 'సహనం & స్థిరమైన పునాది' },
    summary: {
      en: 'Rewards steady hard work, discipline, service, and honesty — slow steps bring lasting results.',
      hi: 'मेहनत, अनुशासन, सेवा और ईमानदारी का समय — धीरे-धीरे किया गया प्रयास स्थायी फल देता है।',
      te: 'క్రమశిక్షణ, నిరంతర శ్రమ, సేవాభావం — నెమ్మదిగా వేసే అడుగులు స్థిరమైన ఫలితాలను ఇస్తాయి.',
    },
  },
  Rahu: {
    title: { en: 'Ambition & New Horizons', hi: 'महत्वाकांक्षा व नए अवसर', te: 'ఆశయాలు & కొత్త దారులు' },
    summary: {
      en: 'Pushes you toward bold changes, technology, or foreign links — stay grounded and avoid rushing.',
      hi: 'बड़े बदलाव, नए अवसर, तकनीक या विदेश संपर्क की ओर ले जाने वाला समय — जल्दबाज़ी से बचें।',
      te: 'కొత్త మార్పులు, సాంకేతికత, దూర ప్రయాణాలు/విదేశీ అవకాశాలు — తొందరపడకుండా స్థిరంగా ఉండండి.',
    },
  },
  Ketu: {
    title: { en: 'Clarity, Calm & Inner Peace', hi: 'स्पष्टता, वैराग्य व शांति', te: 'స్పష్టత, ప్రశాంతత & ధ్యానం' },
    summary: {
      en: 'Encourages letting go of clutter, trusting intuition, spiritual practices, and quiet strength.',
      hi: 'ग़ैर-ज़रूरी चिंता छोड़कर मन की शांति, साधना, शोध और आंतरिक बल को पहचानने का समय।',
      te: 'అనవసర చింతలు వదిలి, మనశ్శాంతి, ధ్యానం, అంతర్గత శక్తిని పెంపొందించుకునే సమయం.',
    },
  },
};

export const SIMPLE_UI: Record<LanguageCode, Record<string, string>> = {
  en: {
    heroGreeting: 'Shubham Bhavatu',
    yourBirthSky: 'Your Birth Sky',
    moonRashiLabel: 'Your Rashi (Moon Sign)',
    birthStarLabel: 'Your Birth Star (Nakshatra)',
    nameLetters: 'Lucky Name Sounds',
    starDeity: 'Guiding Deity',
    risingNote: 'Outer Nature (Rising Sign)',
    lifeWeather: "What's Going On Right Now",
    lifeWeatherSub: 'Plain-language snapshot of today’s major planetary influences for you.',
    sadeSatiTitle: 'Shani / Sade Sati',
    guruTitle: 'Jupiter Support (Guru Bala)',
    rahuKetuTitle: 'Rahu – Ketu Focus',
    seeShaniTimeline: 'See past & upcoming Sade Sati dates',
    hideShaniTimeline: 'Hide timeline',
    currentChapterTitle: 'Your Current Life Chapter',
    currentChapterSub: 'Long-term life theme running right now',
    mainTheme: 'Main Chapter',
    subTheme: 'Short Focus',
    until: 'until',
    quickActions: 'Everyday Essentials',
    actionPanchangTitle: "Today's Good Hours",
    actionPanchangDesc: 'Tithi, Rahu Kaal, festivals & safe windows',
    actionMuhurthamTitle: 'Find Good Date (AP/TS)',
    actionMuhurthamDesc: 'Wedding, Griha Pravesham, Car, Land, Delivery & Naming',
    actionMatchTitle: 'Marriage Ponthana',
    actionMatchDesc: 'Check 36 Gunas, 10 Poruthams & Kuja Dosha',
    actionRemediesTitle: 'Gentle Remedies',
    actionRemediesDesc: 'Simple prayers, charity & calm weekly habits',
    gentleRemediesHeading: 'Gentle Traditional Habits & Remedies',
    gentleRemediesSub: 'Optional, comforting practices suited to your current phase — never fear-based.',
    panditTeaser: 'Are you an astrologer or learner looking for D1/D9/D7 charts, 23 Vargas, 15 Dashas & Shadbala?',
    panditCta: 'Switch to Pandit Mode →',
    hotspotPanchang: 'Panchang',
    hotspotMuhurtham: 'Muhurtham',
    hotspotLife: 'My Life',
    hotspotMatch: 'Ponthana',
    muhurthamHeader: 'Telugu (AP/TS) Muhurtham Finder',
    muhurthamSub: 'Find auspicious dates & 10-minute Lagna windows for 8 family events.',
    simpleMatchIntro: 'Simple family-friendly marriage compatibility check (36 Gunas & Telugu 10 Poruthams).',
    showChartDetails: 'Show birth chart diagrams (optional)',
    hideChartDetails: 'Hide birth chart diagrams',
  },
  hi: {
    heroGreeting: 'शुभं भवतु',
    yourBirthSky: 'आपका जन्म आकाश',
    moonRashiLabel: 'आपकी राशि (चन्द्र राशि)',
    birthStarLabel: 'आपका जन्म नक्षत्र',
    nameLetters: 'शुभ नाम अक्षर',
    starDeity: 'अधिष्ठाता देवता',
    risingNote: 'बाहरी स्वभाव (लग्न)',
    lifeWeather: 'अभी आपके लिए क्या चल रहा है',
    lifeWeatherSub: 'आज के प्रमुख ग्रह प्रभाव — बिल्कुल सरल भाषा में।',
    sadeSatiTitle: 'शनि / साढ़े साती',
    guruTitle: 'गुरु बल (बृहस्पति सहायता)',
    rahuKetuTitle: 'राहु – केतु प्रभाव',
    seeShaniTimeline: 'पिछली व आगामी साढ़े साती तिथियाँ देखें',
    hideShaniTimeline: 'तिथियाँ छिपाएँ',
    currentChapterTitle: 'आपके जीवन का वर्तमान अध्याय',
    currentChapterSub: 'अभी चल रहा मुख्य समय व उसका सरल अर्थ',
    mainTheme: 'मुख्य अध्याय',
    subTheme: 'उप-फ़ोकस',
    until: 'तक',
    quickActions: 'दैनिक उपयोगी सेवाएँ',
    actionPanchangTitle: 'आज का शुभ समय',
    actionPanchangDesc: 'तिथि, राहु काल, त्यौहार व चौघड़िया',
    actionMuhurthamTitle: 'शुभ तिथि खोजें (AP/TS)',
    actionMuhurthamDesc: 'विवाह, गृह प्रवेश, वाहन, भूमि, प्रसव व नामकरण',
    actionMatchTitle: 'विवाह मिलान (पोंतना)',
    actionMatchDesc: '36 गुण, 10 पोरुथम व मंगल दोष जाँचें',
    actionRemediesTitle: 'सरल उपाय व आदतें',
    actionRemediesDesc: 'सौम्य पूजा, दान व साप्ताहिक शुभ आदतें',
    gentleRemediesHeading: 'सरल पारंपरिक उपाय व प्रार्थनाएँ',
    gentleRemediesSub: 'आपकी वर्तमान स्थिति के अनुसार शांतिदायक व सकारात्मक सुझाव।',
    panditTeaser: 'क्या आप ज्योतिषी हैं और D1/D9/D7 कुंडली, 23 वर्ग, 15 दशाएँ व षड्बल देखना चाहते हैं?',
    panditCta: 'पंडित मोड में जाएँ →',
    hotspotPanchang: 'पंचांग',
    hotspotMuhurtham: 'मुहूर्त',
    hotspotLife: 'मेरा जीवन',
    hotspotMatch: 'मिलान',
    muhurthamHeader: 'तेलुगु (AP/TS) मुहूर्त खोजक',
    muhurthamSub: '8 पारिवारिक शुभ कार्यों के लिए श्रेष्ठ तिथियाँ व लग्न समय।',
    simpleMatchIntro: 'परिवारों के लिए सरल विवाह मिलान (36 गुण व 10 पोरुथम)।',
    showChartDetails: 'कुंडली चित्र देखें (वैकल्पिक)',
    hideChartDetails: 'कुंडली चित्र छिपाएँ',
  },
  te: {
    heroGreeting: 'శుభం భవతు',
    yourBirthSky: 'మీ జన్మ ఆకాశం',
    moonRashiLabel: 'మీ రాశి (చంద్ర రాశి)',
    birthStarLabel: 'మీ జన్మ నక్షత్రం',
    nameLetters: 'శుభ నామాక్షరాలు',
    starDeity: 'అధిష్టాన దేవత',
    risingNote: 'బాహ్య స్వభావం (లగ్నం)',
    lifeWeather: 'ప్రస్తుతం మీకు ఏం జరుగుతోంది',
    lifeWeatherSub: 'ఈరోజు ముఖ్య గ్రహ ప్రభావాలు — అందరికీ అర్థమయ్యే సరళమైన తెలుగులో.',
    sadeSatiTitle: 'శని / ఏలినాటి శని',
    guruTitle: 'గురు బలం',
    rahuKetuTitle: 'రాహు – కేతు ప్రభావం',
    seeShaniTimeline: 'గత & రాబోయే ఏలినాటి శని తేదీలు చూడండి',
    hideShaniTimeline: 'తేదీలు దాచండి',
    currentChapterTitle: 'ప్రస్తుత జీవిత అధ్యాయం',
    currentChapterSub: 'మీ జీవితంలో ప్రస్తుతం నడుస్తున్న ప్రధాన దశల సరళ అర్థం',
    mainTheme: 'ప్రధాన దశ',
    subTheme: 'ఉప దశ',
    until: 'వరకు',
    quickActions: 'నిత్య అవసరాలు',
    actionPanchangTitle: 'నేటి శుభ ఘడియలు',
    actionPanchangDesc: 'తిథి, రాహుకాలం, పండుగలు & శుభ వేళలు',
    actionMuhurthamTitle: 'మంచి తేదీలు (AP/TS)',
    actionMuhurthamDesc: 'వివాహం, గృహప్రవేశం, వాహనం, భూమి, ప్రసవం, నామకరణం',
    actionMatchTitle: 'వివాహ పొంతన',
    actionMatchDesc: '36 గుణాలు, 10 పొంతనలు & కుజ దోషం పరిశీలన',
    actionRemediesTitle: 'గ్రహ శాంతి సూచనలు',
    actionRemediesDesc: 'సౌమ్య పూజలు, దానం & మంచి అలవాట్లు',
    gentleRemediesHeading: 'గ్రహ శాంతి & సాంప్రదాయ సూచనలు',
    gentleRemediesSub: 'భయం లేకుండా, మనశ్శాంతిని ఇచ్చే సానుకూల ఆచారాలు.',
    panditTeaser: 'మీరు జ్యోతిష్కులు లేదా నేర్చుకునేవారా? D1/D9/D7 చక్రాలు, 23 వర్గాలు, 15 దశలు & షడ్బలం చూడాలా?',
    panditCta: 'జ్యోతిష విభాగానికి మారండి →',
    hotspotPanchang: 'పంచాంగం',
    hotspotMuhurtham: 'ముహూర్తం',
    hotspotLife: 'నా జాతకం',
    hotspotMatch: 'పొంతన',
    muhurthamHeader: 'తెలుగు (AP/TS) ముహూర్త నిర్ణయం',
    muhurthamSub: '8 కుటుంబ శుభకార్యాలకు అనుకూల తేదీలు & లగ్న ముహూర్తాలు.',
    simpleMatchIntro: 'కుటుంబాలకు సులభంగా అర్థమయ్యే వివాహ పొంతన (36 గుణాలు & 10 పొంతనలు).',
    showChartDetails: 'జాతక చక్రాలు చూడండి (ఐచ్ఛికం)',
    hideChartDetails: 'జాతక చక్రాలు దాచండి',
  },
};

export function pickText(lang: LanguageCode, text: TrilingualText): string {
  return text[lang] ?? text.en;
}
