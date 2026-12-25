import * as Astronomy from 'astronomy-engine';
import { AppPreferences, AyanamshaType, LanguageCode } from './types';
import { norm360 } from './constants';
import { dateToJulianDay, localToUtcDate } from './julian';
import { getAyanamshaDeg } from './ayanamsha';
import { computeSunriseSunset } from './ephemeris';
import { computeExactLunarMasa } from './panchang';

export type VratamCategory = 'annual' | 'monthly';

export interface VratamEntry {
  id: string;
  key: string;
  category: VratamCategory;
  dateStr: string;
  varaIndex: number; // 0=Sun..6=Sat
  amantaMasaIndex: number; // 0..11
  tithiIndex: number; // 0..29
  nakshatraIndex: number;
  title: Record<LanguageCode, string>;
  deity: Record<LanguageCode, string>;
  significance: Record<LanguageCode, string>;
  altNote?: Record<LanguageCode, string>;
}

function sunMoonAt(utcDate: Date, ayanType: AyanamshaType) {
  const jd = dateToJulianDay(utcDate);
  const ayan = getAyanamshaDeg(jd, ayanType);
  const sunTrop = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Sun, utcDate, true)).elon;
  const moonTrop = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Moon, utcDate, true)).elon;
  const sunSid = norm360(sunTrop - ayan);
  const moonSid = norm360(moonTrop - ayan);
  const diff = norm360(moonSid - sunSid);
  const tithiIndex = Math.floor(diff / 12) % 30;
  const paksha: 'Shukla' | 'Krishna' = tithiIndex < 15 ? 'Shukla' : 'Krishna';
  const nakshatraIndex = Math.floor(moonSid / (360 / 27)) % 27;
  return { sunSid, moonSid, tithiIndex, paksha, nakshatraIndex };
}

function addDaysStr(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

/**
 * Fast yearly Telugu Amanta Vratam & Auspicious Observance scanner (100% offline).
 * Defaults follow Telugu AP/TS Amanta Smartha rules agreed with the user:
 * - Varalakshmi Vratam: Shravana Shukla Friday preceding Purnima
 * - Anantha Padmanabhaswamy Vratam: Bhadrapada Shukla Chaturdashi
 * - Kedareshwara Vratam: Ashwayuja Amavasya (Deepavali; notes Kartika Amavasya variant)
 * - Anaghastami: Margashirsha Krishna Ashtami (notes Shukla/monthly Krishna Ashtami variant)
 */
export function scanVratamsForYear(
  year: number,
  lat: number,
  lon: number,
  tz: string,
  prefs: Pick<AppPreferences, 'ayanamsha'>,
): VratamEntry[] {
  const ayan = prefs.ayanamsha;
  const out: VratamEntry[] = [];
  const days: Array<{
    dateStr: string;
    varaIndex: number;
    masaIndex: number;
    isAdhikaMasa: boolean;
    tithiIndex: number;
    eveningTithi: number;
    nakshatraIndex: number;
    sunSign: number;
  }> = [];

  const totalDays = new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1 ? 366 : 365;
  for (let i = 0; i < totalDays; i++) {
    const dateStr = addDaysStr(`${year}-01-01`, i);
    const noon = localToUtcDate(dateStr, '12:00:00', tz);
    const { sunriseUTC, sunsetUTC } = computeSunriseSunset(noon.utcDate, lat, lon, noon.tzOffsetMinutes);
    const udayaUTC = sunriseUTC ? new Date(sunriseUTC.getTime() + 2 * 60000) : noon.utcDate;
    const eveProbeUTC = sunsetUTC ?? new Date(noon.utcDate.getTime() + 6 * 3600000);
    const sm = sunMoonAt(udayaUTC, ayan);
    const smEve = sunMoonAt(eveProbeUTC, ayan);
    const masa = computeExactLunarMasa(udayaUTC, sm.paksha, 'amanta', ayan);
    const localDt = new Date(udayaUTC.getTime() + noon.tzOffsetMinutes * 60000);
    days.push({
      dateStr,
      varaIndex: localDt.getUTCDay(),
      masaIndex: masa.masaIndex,
      isAdhikaMasa: masa.isAdhikaMasa,
      tithiIndex: sm.tithiIndex,
      eveningTithi: smEve.tithiIndex,
      nakshatraIndex: sm.nakshatraIndex,
      sunSign: Math.floor(sm.sunSid / 30) % 12,
    });
  }

  const pushUnique = (entry: VratamEntry) => {
    if (!out.some((x) => x.key === entry.key && x.dateStr === entry.dateStr)) {
      out.push(entry);
    }
  };

  for (let i = 0; i < days.length; i++) {
    const d = days[i];
    const m = d.masaIndex;
    const t = d.tithiIndex;
    const nonAdhika = !d.isAdhikaMasa;

    // 1. Varalakshmi Vratam: Shravana Shukla Friday before Purnima
    if (nonAdhika && m === 4 && d.varaIndex === 5 && t >= 7 && t <= 14) {
      pushUnique({
        id: `varalakshmi_${d.dateStr}`,
        key: 'varalakshmi',
        category: 'annual',
        dateStr: d.dateStr,
        varaIndex: d.varaIndex,
        amantaMasaIndex: m,
        tithiIndex: t,
        nakshatraIndex: d.nakshatraIndex,
        title: { en: 'Varalakshmi Vratam', hi: 'वरलक्ष्मी व्रत', te: 'వరలక్ష్మీ వ్రతం' },
        deity: { en: 'Sri Mahalakshmi', hi: 'श्री महालक्ष्मी', te: 'శ్రీ మహాలక్ష్మి' },
        significance: {
          en: 'Shravana Shukla Friday immediately preceding Purnima — prosperity, harmony & grace.',
          hi: 'श्रावण शुक्ल पूर्णिमा से पूर्व आने वाला शुक्रवार — सुख-समृद्धि का व्रत।',
          te: 'శ్రావణ శుక్ల పౌర్ణమికి ముందు వచ్చే శుక్రవారం — సకల సౌభాగ్య వ్రతం.',
        },
      });
    }

    // 2. Shravana Mangala Gowri Vratam (every Tuesday in Shravana)
    if (nonAdhika && m === 4 && d.varaIndex === 2) {
      pushUnique({
        id: `mangalagowri_${d.dateStr}`,
        key: 'mangalagowri',
        category: 'annual',
        dateStr: d.dateStr,
        varaIndex: d.varaIndex,
        amantaMasaIndex: m,
        tithiIndex: t,
        nakshatraIndex: d.nakshatraIndex,
        title: { en: 'Shravana Mangala Gowri Vratam', hi: 'श्रावण मंगला गौरी व्रत', te: 'శ్రావణ మంగళ గౌరీ వ్రతం' },
        deity: { en: 'Sri Gowri Devi', hi: 'माँ गौरी', te: 'శ్రీ గౌరీ దేవి' },
        significance: {
          en: 'Every Tuesday in Shravana Masa — marital bliss & family well-being.',
          hi: 'श्रावण माह के प्रत्येक मंगलवार का सौभाग्य व्रत।',
          te: 'శ్రావణ మాసంలోని ప్రతి మంగళవారం — సౌభాగ్య & కుటుంబ క్షేమ వ్రతం.',
        },
      });
    }

    // 3. Anantha Padmanabhaswamy Vratam (Bhadrapada Shukla Chaturdashi)
    if (nonAdhika && m === 5 && t === 13) {
      pushUnique({
        id: `anantha_${d.dateStr}`,
        key: 'anantha',
        category: 'annual',
        dateStr: d.dateStr,
        varaIndex: d.varaIndex,
        amantaMasaIndex: m,
        tithiIndex: t,
        nakshatraIndex: d.nakshatraIndex,
        title: { en: 'Anantha Padmanabhaswamy Vratam', hi: 'अनंत चतुर्दशी / पद्मनाभ व्रत', te: 'అనంత పద్మనాభస్వామి వ్రతం' },
        deity: { en: 'Sri Anantha Padmanabha', hi: 'श्री अनंत पद्मनाभ', te: 'శ్రీ అనంత పద్మనాభస్వామి' },
        significance: {
          en: 'Bhadrapada Shukla Chaturdashi — sacred 14-knot thread (Toram) & protection.',
          hi: 'भाद्रपद शुक्ल चतुर्दशी — अनंत सूत्र व श्री विष्णु आराधना।',
          te: 'భాద్రపద శుక్ల చతుర్దశి — 14 ముడుల తోరం & శ్రీ మహావిష్ణు ఆరాధన.',
        },
      });
    }

    // 4. Kedareshwara Vratam (Ashwayuja Amavasya / Deepavali; notes Kartika Amavasya alt)
    if (nonAdhika && m === 6 && d.eveningTithi === 29) {
      pushUnique({
        id: `kedareshwara_${d.dateStr}`,
        key: 'kedareshwara',
        category: 'annual',
        dateStr: d.dateStr,
        varaIndex: d.varaIndex,
        amantaMasaIndex: m,
        tithiIndex: d.eveningTithi,
        nakshatraIndex: d.nakshatraIndex,
        title: { en: 'Kedareshwara Vratam (Deepavali)', hi: 'केदारेश्वर व्रत (दीपावली)', te: 'కేదారేశ్వర వ్రతం (దీపావళి)' },
        deity: { en: 'Lord Kedareshwara (Shiva)', hi: 'भगवान केदारेश्वर', te: 'శ్రీ కేదారేశ్వర స్వామి' },
        significance: {
          en: 'Evening of Ashwayuja Amavasya — traditional Telangana/Andhra Shiva-Shakti vratham.',
          hi: 'आश्विन अमावस्या (दीपावली) पर केदार गौरी-शिव पूजन।',
          te: 'ఆశ్వయుజ అమావాస్య (దీపావళి) నాడు శివశక్తి ఆరాధన.',
        },
        altNote: {
          en: 'Some families also observe Kedareshwara Vratam on Kartika Amavasya (shown below).',
          hi: 'कुछ परिवार कार्तिक अमावस्या को भी यह व्रत करते हैं।',
          te: 'కొన్ని కుటుంబాలు కార్తీక అమావాస్య నాడు కూడా ఈ వ్రతాన్ని ఆచరిస్తాయి.',
        },
      });
    }

    if (nonAdhika && m === 7 && d.eveningTithi === 29) {
      pushUnique({
        id: `kedareshwara_kartika_${d.dateStr}`,
        key: 'kedareshwara_alt',
        category: 'annual',
        dateStr: d.dateStr,
        varaIndex: d.varaIndex,
        amantaMasaIndex: m,
        tithiIndex: d.eveningTithi,
        nakshatraIndex: d.nakshatraIndex,
        title: { en: 'Kedareshwara Vratam (Kartika Alt)', hi: 'केदारेश्वर व्रत (कार्तिक विकल्प)', te: 'కేదారేశ్వర వ్రతం (కార్తీక సంప్రదాయం)' },
        deity: { en: 'Lord Kedareshwara (Shiva)', hi: 'भगवान केदारेश्वर', te: 'శ్రీ కేదారేశ్వర స్వామి' },
        significance: {
          en: 'Alternate Kartika Amavasya tradition observed by select Telugu households.',
          hi: 'कुछ परंपराओं में कार्तिक अमावस्या को मनाया जाता है।',
          te: 'కొన్ని తెలుగు సంప్రదాయాలలో కార్తీక అమావాస్య నాడు ఆచరిస్తారు.',
        },
      });
    }

    // 5. Karthika Somavaram (every Monday in Kartika Masa)
    if (nonAdhika && m === 7 && d.varaIndex === 1) {
      pushUnique({
        id: `karthika_mon_${d.dateStr}`,
        key: 'karthika_somavaram',
        category: 'annual',
        dateStr: d.dateStr,
        varaIndex: d.varaIndex,
        amantaMasaIndex: m,
        tithiIndex: t,
        nakshatraIndex: d.nakshatraIndex,
        title: { en: 'Karthika Somavaram', hi: 'कार्तिक सोमवार', te: 'కార్తీక సోమవారం' },
        deity: { en: 'Lord Shiva', hi: 'भगवान शिव', te: 'పరమశివుడు' },
        significance: {
          en: 'Sacred Mondays of Kartika — Rudrabhishekam, Deeparadhana & fasting.',
          hi: 'कार्तिक मास का पावन सोमवार — रुद्राभिषेक व दीपदान।',
          te: 'కార్తీక మాసంలో పరమ పవిత్ర సోమవారం — అభిషేకం & దీపారాధన.',
        },
      });
    }

    // 6. Nagula Chavithi (Kartika Shukla Chaturthi — Telugu primary)
    if (nonAdhika && m === 7 && t === 3) {
      pushUnique({
        id: `nagula_chavithi_${d.dateStr}`,
        key: 'nagula_chavithi',
        category: 'annual',
        dateStr: d.dateStr,
        varaIndex: d.varaIndex,
        amantaMasaIndex: m,
        tithiIndex: t,
        nakshatraIndex: d.nakshatraIndex,
        title: { en: 'Nagula Chavithi', hi: 'नागुला चविथि (कार्तिक चतुर्थी)', te: 'నాగుల చవితి' },
        deity: { en: 'Naga Devatas / Sri Subrahmanya', hi: 'नाग देवता / श्री सुब्रह्मण्य', te: 'నాగదేవతలు / శ్రీ సుబ్రహ్మణ్యస్వామి' },
        significance: {
          en: 'Kartika Shukla Chaturthi — widely celebrated in Andhra Pradesh & Telangana.',
          hi: 'आंध्र व तेलंगाना का प्रमुख कार्तिक शुक्ल चतुर्थी पर्व।',
          te: 'కార్తీక శుక్ల చవితి — తెలుగు రాష్ట్రాలలో విశేష పూజలు.',
        },
      });
    }

    // 7. Subrahmanya Shashti (Margashirsha Shukla Shashthi)
    if (nonAdhika && m === 8 && t === 5) {
      pushUnique({
        id: `subrahmanya_${d.dateStr}`,
        key: 'subrahmanya_shashti',
        category: 'annual',
        dateStr: d.dateStr,
        varaIndex: d.varaIndex,
        amantaMasaIndex: m,
        tithiIndex: t,
        nakshatraIndex: d.nakshatraIndex,
        title: { en: 'Subrahmanya Shashti', hi: 'सुब्रह्मण्य षष्ठी / स्कंद षष्ठी', te: 'సుబ్రహ్మణ్య షష్ఠి' },
        deity: { en: 'Lord Subrahmanya (Kartikeya)', hi: 'श्री सुब्रह्मण्य स्वामी', te: 'శ్రీ సుబ్రహ్మణ్య స్వామి' },
        significance: {
          en: 'Margashirsha Shukla Shashthi — courage, progeny & removing obstacles.',
          hi: 'मार्गशीर्ष शुक्ल षष्ठी — साहस, संतान व बाधा निवारण।',
          te: 'మార్గశిర శుక్ల షష్ఠి — సంతానం, ధైర్యం & దోష నివారణ.',
        },
      });
    }

    // 8. Anaghastami (Margashirsha Krishna Ashtami — AP/TS default)
    if (nonAdhika && m === 8 && t === 22) {
      pushUnique({
        id: `anaghastami_${d.dateStr}`,
        key: 'anaghastami',
        category: 'annual',
        dateStr: d.dateStr,
        varaIndex: d.varaIndex,
        amantaMasaIndex: m,
        tithiIndex: t,
        nakshatraIndex: d.nakshatraIndex,
        title: { en: 'Anaghastami Vratam', hi: 'अनघाष्टमी व्रत', te: 'అనఘాష్టమి వ్రతం' },
        deity: { en: 'Sri Anagha Devi & Dattatreya', hi: 'श्री अनघा देवी व दत्तात्रेय', te: 'శ్రీ అనఘాదేవి & దత్తాత్రేయ స్వామి' },
        significance: {
          en: 'Margashirsha Krishna Ashtami — removes hardships & brings peace (Ashta Siddhis).',
          hi: 'मार्गशीर्ष कृष्ण अष्टमी — संकट निवारण व अष्टसिद्धि कृपा।',
          te: 'మార్గశిర బహుళ అష్టమి — కష్టనివారణ, అష్టసిద్ధులు & మనశ్శాంతి.',
        },
        altNote: {
          en: 'Some Datta devotees also observe Anagha Vratam on every monthly Krishna Ashtami or Shukla Ashtami.',
          hi: 'कुछ भक्त प्रत्येक मास की कृष्ण/शुक्ल अष्टमी को भी अनघा व्रत रखते हैं।',
          te: 'కొందరు దత్త భక్తులు ప్రతి నెల బహుళ అష్టమి లేదా శుక్ల అష్టమి నాడు కూడా ఆచరిస్తారు.',
        },
      });
    }

    // 9. Vaikuntha Ekadashi (Dhanurmasa — Sun in Sagittarius (8) Shukla Ekadashi)
    if (d.sunSign === 8 && t === 10) {
      pushUnique({
        id: `vaikuntha_ek_${d.dateStr}`,
        key: 'vaikuntha_ekadashi',
        category: 'annual',
        dateStr: d.dateStr,
        varaIndex: d.varaIndex,
        amantaMasaIndex: m,
        tithiIndex: t,
        nakshatraIndex: d.nakshatraIndex,
        title: { en: 'Vaikuntha (Mukkoti) Ekadashi', hi: 'वैकुंठ (मोक्षदा/पुत्रदा) एकादशी', te: 'వైకుంఠ (ముక్కోటి) ఏకాదశి' },
        deity: { en: 'Sri Maha Vishnu', hi: 'श्री महाविष्णु', te: 'శ్రీ మహావిష్ణువు' },
        significance: {
          en: 'Dhanurmasa Shukla Ekadashi — Uttara Dwara darshan at Vishnu temples.',
          hi: 'धनुर्मास शुक्ल एकादशी — उत्तर द्वार दर्शन।',
          te: 'ధనుర్మాస శుక్ల ఏకాదశి — వైష్ణవ ఆలయాలలో ఉత్తర ద్వార దర్శనం.',
        },
      });
    }

    // 10. Ratha Saptami (Magha Shukla Saptami)
    if (nonAdhika && m === 10 && t === 6) {
      pushUnique({
        id: `ratha_saptami_${d.dateStr}`,
        key: 'ratha_saptami',
        category: 'annual',
        dateStr: d.dateStr,
        varaIndex: d.varaIndex,
        amantaMasaIndex: m,
        tithiIndex: t,
        nakshatraIndex: d.nakshatraIndex,
        title: { en: 'Ratha Saptami', hi: 'रथ सप्तमी (सूर्य जयंती)', te: 'రథ సప్తమి' },
        deity: { en: 'Sri Suryanarayana', hi: 'श्री सूर्यनारायण', te: 'శ్రీ సూర్యనారాయణ స్వామి' },
        significance: {
          en: 'Magha Shukla Saptami — health, vitality & sunrise worship with Jilledu leaves.',
          hi: 'माघ शुक्ल सप्तमी — आरोग्य व सूर्य उपासना।',
          te: 'మాఘ శుక్ల సప్తమి — ఆరోగ్యం & సూర్య ఆరాధన.',
        },
      });
    }

    // ===== Monthly Repeating Vratams =====
    // Satyanarayana / Purnima Vratam
    if (d.eveningTithi === 14) {
      pushUnique({
        id: `purnima_${d.dateStr}`,
        key: 'satyanarayana_purnima',
        category: 'monthly',
        dateStr: d.dateStr,
        varaIndex: d.varaIndex,
        amantaMasaIndex: m,
        tithiIndex: 14,
        nakshatraIndex: d.nakshatraIndex,
        title: { en: 'Satyanarayana / Purnima Vratam', hi: 'सत्यनारायण / पूर्णिमा व्रत', te: 'సత్యనారాయణ / పౌర్ణమి వ్రతం' },
        deity: { en: 'Sri Satyanarayana Swamy', hi: 'श्री सत्यनारायण', te: 'శ్రీ సత్యనారాయణ స్వామి' },
        significance: {
          en: 'Monthly Full Moon — ideal for Satyanarayana Katha & gratitude prayers.',
          hi: 'मासिक पूर्णिमा — सत्यनारायण कथा हेतु श्रेष्ठ।',
          te: 'మాసిక పౌర్ణమి — సత్యనారాయణ కథకు అత్యుత్తమ దినం.',
        },
      });
    }

    // Ekadashi (Shukla & Krishna)
    if (t === 10 || t === 25) {
      pushUnique({
        id: `ekadashi_${d.dateStr}`,
        key: 'ekadashi',
        category: 'monthly',
        dateStr: d.dateStr,
        varaIndex: d.varaIndex,
        amantaMasaIndex: m,
        tithiIndex: t,
        nakshatraIndex: d.nakshatraIndex,
        title: {
          en: t === 10 ? 'Shukla Ekadashi' : 'Krishna Ekadashi',
          hi: t === 10 ? 'शुक्ल एकादशी' : 'कृष्ण एकादशी',
          te: t === 10 ? 'శుక్ల ఏకాదశి' : 'బహుళ ఏకాదశి',
        },
        deity: { en: 'Sri Maha Vishnu', hi: 'श्री महाविष्णु', te: 'శ్రీ మహావిష్ణువు' },
        significance: {
          en: 'Traditional fasting & Vishnu Sahasranamam remembrance.',
          hi: 'एकादशी उपवास व श्री विष्णु स्मरण।',
          te: 'ఉపవాసం & శ్రీ విష్ణు సహస్రనామ పారాయణం.',
        },
      });
    }

    // Pradosham (evening Trayodashi)
    if (d.eveningTithi === 12 || d.eveningTithi === 27) {
      pushUnique({
        id: `pradosham_${d.dateStr}`,
        key: 'pradosham',
        category: 'monthly',
        dateStr: d.dateStr,
        varaIndex: d.varaIndex,
        amantaMasaIndex: m,
        tithiIndex: d.eveningTithi,
        nakshatraIndex: d.nakshatraIndex,
        title: { en: 'Pradosham (Evening Shiva Puja)', hi: 'प्रदोष व्रत (सायं शिव पूजन)', te: 'ప్రదోష వ్రతం (సంధ్యా శివ పూజ)' },
        deity: { en: 'Lord Shiva & Nandi', hi: 'भगवान शिव', te: 'పరమశివుడు & నందీశ్వరుడు' },
        significance: {
          en: 'Sunset twilight worship of Lord Shiva (Trayodashi Sandhya).',
          hi: 'सूर्यास्त के समय प्रदोष काल में शिव पूजन।',
          te: 'సూర్యాస్తమయ ప్రదోష వేళలో శివారాధన.',
        },
      });
    }

    // Sankatahara Chaturthi (evening Krishna Chaturthi)
    if (d.eveningTithi === 18) {
      pushUnique({
        id: `sankatahara_${d.dateStr}`,
        key: 'sankatahara',
        category: 'monthly',
        dateStr: d.dateStr,
        varaIndex: d.varaIndex,
        amantaMasaIndex: m,
        tithiIndex: 18,
        nakshatraIndex: d.nakshatraIndex,
        title: { en: 'Sankatahara Chaturthi', hi: 'संकष्टी चतुर्थी', te: 'సంకష్టహర చతుర్థి' },
        deity: { en: 'Lord Maha Ganapathi', hi: 'श्री महागणपति', te: 'శ్రీ మహాగణపతి' },
        significance: {
          en: 'Krishna Chaturthi evening moonrise fast to remove obstacles.',
          hi: 'कृष्ण चतुर्थी को चन्द्रोदय पर गणेश पूजन।',
          te: 'బహుళ చవితి — విఘ్న నివారణ కోసం చంద్రోదయ గణపతి పూజ.',
        },
      });
    }
  }

  return out.sort((a, b) => a.dateStr.localeCompare(b.dateStr));
}
