import { PlanetId } from './types';

export interface RemedyItem {
  key: string;
  title: { en: string; hi: string; te: string };
  day: { en: string; hi: string; te: string };
  mantra: string;
  dana: { en: string; hi: string; te: string };
  habit: { en: string; hi: string; te: string };
}

export const PLANET_REMEDIES: Record<PlanetId, RemedyItem> = {
  Sun: {
    key: 'Sun',
    title: { en: 'Sun (Surya) Harmony', hi: 'सूर्य संतुलन', te: 'సూర్య శాంతి' },
    day: { en: 'Sunday', hi: 'रविवार', te: 'ఆదివారం' },
    mantra: 'Om Hraam Hreem Hraum Sah Suryaya Namah',
    dana: { en: 'Offer wheat, jaggery, or water to morning Sun (Arghya).', hi: 'सुबह सूर्य को जल दें; गेहूँ या गुड़ का दान करें।', te: 'ఉదయం సూర్యునికి అర్ఘ్యం ఇవ్వండి; గోధుమలు లేదా బెల్లం దానం చేయండి.' },
    habit: { en: 'Respect elders/father, wake near sunrise, keep promises.', hi: 'बड़ों का सम्मान करें, सूर्योदय पर जागें, वादे निभाएँ।', te: 'పెద్దలను గౌరవించండి, సూర్యోదయానికి లేవండి.' },
  },
  Moon: {
    key: 'Moon',
    title: { en: 'Moon (Chandra) Calmness', hi: 'चन्द्र शांति', te: 'చంద్ర శాంతి' },
    day: { en: 'Monday', hi: 'सोमवार', te: 'సోమవారం' },
    mantra: 'Om Shraam Shreem Shraum Sah Chandraya Namah',
    dana: { en: 'Share milk, rice, or white clothing with those in need.', hi: 'दूध, चावल या सफेद वस्त्र का दान करें।', te: 'పాలు, బియ్యం లేదా తెల్లటి వస్త్రాలు దానం చేయండి.' },
    habit: { en: 'Honor your mother, stay hydrated, protect calm sleep.', hi: 'माता का सम्मान करें, भरपूर जल पिएँ और अच्छी नींद लें।', te: 'తల్లిని గౌరవించండి, తగినంత నీరు తాగి ప్రశాంతంగా నిద్రపోండి.' },
  },
  Mars: {
    key: 'Mars',
    title: { en: 'Mars (Mangala) Balance', hi: 'मंगल संतुलन', te: 'కుజ శాంతి' },
    day: { en: 'Tuesday', hi: 'मंगलवार', te: 'మంగళవారం' },
    mantra: 'Om Kraam Kreem Kraum Sah Bhaumaya Namah',
    dana: { en: 'Share red lentils (masoor) or support blood donation.', hi: 'मसूर की दाल दान करें या रक्तदान में सहयोग करें।', te: 'కందిపప్పు/ఎర్ర పప్పులు దానం చేయండి లేదా రక్తదానం చేయండి.' },
    habit: { en: 'Channel energy into exercise, pause before reacting in anger.', hi: 'ऊर्जा को व्यायाम में लगाएँ, क्रोध में तुरंत प्रतिक्रिया न दें।', te: 'శక్తిని వ్యాయామంలో పెట్టండి, కోపాన్ని నియంత్రించుకోండి.' },
  },
  Mercury: {
    key: 'Mercury',
    title: { en: 'Mercury (Budha) Clarity', hi: 'बुध संतुलन', te: 'బుధ శాంతి' },
    day: { en: 'Wednesday', hi: 'बुधवार', te: 'బుధవారం' },
    mantra: 'Om Braam Breem Braum Sah Budhaya Namah',
    dana: { en: 'Donate books/stationery to students or green gram (moong).', hi: 'छात्रों को पुस्तकें या हरी मूँग दान करें।', te: 'విద్యార్థులకు పుస్తకాలు లేదా పెసర్లు దానం చేయండి.' },
    habit: { en: 'Speak truthfully, journal clearly, keep learning new skills.', hi: 'सत्य और स्पष्ट बोलें, नियमित अध्ययन व लेखन करें।', te: 'సత్యం & స్పష్టంగా మాట్లాడండి, కొత్త విషయాలు నేర్చుకోండి.' },
  },
  Jupiter: {
    key: 'Jupiter',
    title: { en: 'Jupiter (Guru) Grace', hi: 'गुरु कृपा', te: 'గురు అనుగ్రహం' },
    day: { en: 'Thursday', hi: 'गुरुवार', te: 'గురువారం' },
    mantra: 'Om Graam Greem Graum Sah Gurave Namah',
    dana: { en: 'Share yellow grains/turmeric or support teachers & education.', hi: 'चने की दाल/हल्दी दान करें या शिक्षा में सहायता करें।', te: 'శనగపప్పు/పసుపు దానం చేయండి లేదా విద్యా సహాయం చేయండి.' },
    habit: { en: 'Practice gratitude, mentor others, stay ethical in decisions.', hi: 'कृतज्ञता रखें, दूसरों का मार्गदर्शन करें और न्यायपूर्ण रहें।', te: 'కృతజ్ఞతతో ఉండండి, ధర్మబద్ధంగా వ్యవహరించండి.' },
  },
  Venus: {
    key: 'Venus',
    title: { en: 'Venus (Shukra) Harmony', hi: 'शुक्र संतुलन', te: 'శుక్ర శాంతి' },
    day: { en: 'Friday', hi: 'शुक्रवार', te: 'శుక్రవారం' },
    mantra: 'Om Draam Dreem Draum Sah Shukraya Namah',
    dana: { en: 'Share clean clothes, sweets, or meals with dignity.', hi: 'स्वच्छ वस्त्र, मिठाई या भोजन का सम्मानपूर्वक दान करें।', te: 'శుభ్రమైన వస్త్రాలు, తీపి పదార్థాలు లేదా అన్నదానం చేయండి.' },
    habit: { en: 'Keep surroundings tidy, appreciate art & respect your partner.', hi: 'आसपास स्वच्छता रखें और जीवनसाथी का सम्मान करें।', te: 'పరిసరాలు శుభ్రంగా ఉంచండి, భాగస్వామిని గౌరవించండి.' },
  },
  Saturn: {
    key: 'Saturn',
    title: { en: 'Saturn (Shani) Discipline', hi: 'शनि शांति', te: 'శని శాంతి' },
    day: { en: 'Saturday', hi: 'शनिवार', te: 'శనివారం' },
    mantra: 'Om Praam Preem Praum Sah Shanaischaraya Namah',
    dana: { en: 'Offer black sesame, mustard oil, or food to hardworking laborers.', hi: 'काले तिल, तेल या ज़रूरतमंद श्रमिकों को भोजन दान करें।', te: 'నల్ల నువ్వులు, నూనె లేదా శ్రమజీవులకు అన్నదానం చేయండి.' },
    habit: { en: 'Be punctual, patient, humble, and consistent with responsibilities.', hi: 'समय का पालन करें, विनम्र रहें और मेहनत में निरंतरता रखें।', te: 'సమయపాలన, సహనం, వినయం మరియు నిరంతర కృషి అలవాటు చేసుకోండి.' },
  },
  Rahu: {
    key: 'Rahu',
    title: { en: 'Rahu Grounding', hi: 'राहु संतुलन', te: 'రాహు శాంతి' },
    day: { en: 'Saturday', hi: 'शनिवार', te: 'శనివారం' },
    mantra: 'Om Bhraam Bhreem Bhraum Sah Rahave Namah',
    dana: { en: 'Support sanitation workers or share warm blankets/food.', hi: 'सफाई कर्मियों की मदद करें या कंबल/भोजन बाँटें।', te: 'అవసరంలో ఉన్నవారికి దుప్పట్లు లేదా భోజనం అందించండి.' },
    habit: { en: 'Avoid shortcuts, limit doom-scrolling, meditate for mental clarity.', hi: 'शॉर्टकट से बचें, मन को स्थिर रखने हेतु ध्यान करें।', te: 'తొందరపాటు మార్గాలు వద్దు, మనశ్శాంతి కోసం ధ్యానం చేయండి.' },
  },
  Ketu: {
    key: 'Ketu',
    title: { en: 'Ketu Stillness', hi: 'केतु शांति', te: 'కేతు శాంతి' },
    day: { en: 'Tuesday', hi: 'मंगलवार', te: 'మంగళవారం' },
    mantra: 'Om Sraam Sreem Sraum Sah Ketave Namah',
    dana: { en: 'Feed stray dogs/animals or donate multi-grain food.', hi: 'पशुओं को भोजन खिलाएँ या अनाज दान करें।', te: 'జంతువులకు ఆహారం పెట్టండి లేదా ధాన్యం దానం చేయండి.' },
    habit: { en: 'Spend quiet time unplugged, practice forgiveness & letting go.', hi: 'शांत समय बिताएँ और क्षमा व त्याग का अभ्यास करें।', te: 'ప్రశాంతంగా సమయం గడపండి, క్షమించే గుణం పెంచుకోండి.' },
  },
};

export const REMEDY_DISCLAIMER = {
  en: 'Traditional cultural & spiritual practices shared for calm reflection — optional, never a substitute for medical, legal, or financial advice.',
  hi: 'यह पारंपरिक सांस्कृतिक व आध्यात्मिक मार्गदर्शन केवल आत्मिक संतुलन हेतु है — चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं।',
  te: 'ఇవి మనశ్శాంతి కోసం అందించే సాంప్రదాయ సాంస్కృతిక సూచనలు మాత్రమే — వైద్య, న్యాయ లేదా ఆర్థిక సలహాలకు ప్రత్యామ్నాయం కాదు.',
};
