import React, { useEffect, useMemo, useState } from 'react';
import { AppPreferences, BirthData, CityEntry, HoroscopeChart } from '../engine/types';
import { calculateHoroscope } from '../engine/horoscope';
import { formatCityDisplay } from '../engine/atlas';
import { CitySearchInput } from '../components/CitySearchInput';
import { DateSelectInput } from '../components/DateSelectInput';
import { TimeSelectInput } from '../components/TimeSelectInput';
import { computeChandrabala, computeTarabala } from '../engine/nakshatraProfile';
import {
  computeChoghadiya,
  computeGhatiTime,
  computeHoraTable,
  computeMonthlyPanchang,
} from '../engine/monthlyPanchang';
import { MuhurthamEventType } from '../engine/muhurtham';
import { MuhurthamPanel } from '../components/MuhurthamPanel';
import {
  MASA_NAMES,
  NITYA_YOGA_NAMES,
  TITHI_NAMES,
  VARA_NAMES,
  nakshatraLabel,
  planetLabel,
  signLabel,
  t,
} from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';
import {
  AlertTriangle,
  Calendar,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Hourglass,
  MapPin,
  RotateCcw,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';

interface PanchangPageProps {
  activeChart: HoroscopeChart;
  charts: BirthData[];
  preferences: AppPreferences;
  onUpdatePref: (patch: Partial<AppPreferences>) => void;
  onOpenGuide?: () => void;
  initialSubTab?: PanchangTab;
  initialMuhurthamEvent?: MuhurthamEventType;
  initialPrimaryId?: string;
  initialSecondaryId?: string;
  simpleMode?: boolean;
  forcedSubTab?: PanchangTab;
}

export type PanchangTab = 'daily' | 'monthly' | 'muhurtham' | 'choghadiya' | 'hora' | 'ghati';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const TAB_LABELS: Record<'en' | 'hi' | 'te', Record<PanchangTab, string>> = {
  en: {
    daily: 'Daily',
    monthly: 'Monthly & Festivals',
    muhurtham: 'Muhurtham (AP/TS)',
    choghadiya: 'Choghadiya',
    hora: 'Hora (24)',
    ghati: 'Ghati Clock',
  },
  hi: {
    daily: 'दैनिक',
    monthly: 'मासिक एवं पर्व',
    muhurtham: 'मुहूर्त (AP/TS)',
    choghadiya: 'चौघड़िया',
    hora: 'होरा (24)',
    ghati: 'घटी घड़ी',
  },
  te: {
    daily: 'దైనందిన',
    monthly: 'మాసిక & పండుగలు',
    muhurtham: 'ముహూర్తం (AP/TS)',
    choghadiya: 'చోఘడియా',
    hora: 'హోర (24)',
    ghati: 'ఘటిక గడియారం',
  },
};

const KARANA_LABELS: Record<string, { hi: string; te: string }> = {
  Bava: { hi: 'बव', te: 'బవ' },
  Balava: { hi: 'बालव', te: 'బాలవ' },
  Kaulava: { hi: 'कौलव', te: 'కౌలవ' },
  Taitila: { hi: 'तैतिल', te: 'తైతిల' },
  Garaja: { hi: 'गरज', te: 'గరజ' },
  Vanija: { hi: 'वणिज', te: 'వణిజ' },
  'Vishti (Bhadra)': { hi: 'विष्टि (भद्रा)', te: 'విష్టి (భద్ర)' },
  Kimstughna: { hi: 'किंस्तुघ्न', te: 'కింస్తుఘ్న' },
  Shakuni: { hi: 'शकुनि', te: 'శకుని' },
  Chatushpada: { hi: 'चतुष्पाद', te: 'చతుష్పాద' },
  Naga: { hi: 'नाग', te: 'నాగ' },
};

const P_UI = {
  en: {
    date: 'Date', refTime: 'Ref Time', city: 'City', changeCity: 'Search city...',
    amanta: 'Amanta', purnimanta: 'Purnimanta', nowBtn: 'Now', sunriseBtn: 'At Sunrise',
    ends: 'Ends', left: 'left', nityaYoga: 'Nitya Yoga', karanaMoon: 'Karana · Rashi',
    moon: 'Moon', sun: 'Sun', shukla: 'Shukla Paksha', krishna: 'Krishna Paksha',
    uttarayana: 'Uttarayana', dakshinayana: 'Dakshinayana', adhika: 'Adhika ',
    tarabala: 'Personal Tarabala', chandrabala: 'Personal Chandrabala',
    brahma: 'Brahma Muhurta', abhijit: 'Abhijit Muhurta', amrit: 'Amrit Kalam',
    yamagandam: 'Yamagandam', gulika: 'Gulika Kaal', durmuhurtam: 'Durmuhurtam', varjyam: 'Varjyam',
    auspicious: 'Auspicious Muhurtas', cautionary: 'Cautionary Windows (Avoid New Starts)',
    tara: 'Tara',
    fromProfile: 'From birth profile',
    customLocation: 'Custom location',
    resetToProfile: 'Reset to profile',
    calcTz: 'Timezone',
    polarDayNotice: 'Polar day: the Sun does not set on this date at this latitude. Sunrise/sunset-dependent timings are unavailable.',
    polarNightNotice: 'Polar night: the Sun does not rise on this date at this latitude. Sunrise/sunset-dependent timings are unavailable.',
    solarUnavailableNotice: 'Sunrise/sunset could not be calculated for this date and location.',
    highLatNotice: 'High-latitude location (≥66°): Ascendant (Lagna) calculations become mathematically unstable near polar circles.',
    ghatiUnavailable: 'Unavailable without local sunrise',
  },
  hi: {
    date: 'तिथि (दिनांक)', refTime: 'संदर्भ समय', city: 'शहर', changeCity: 'शहर खोजें...',
    amanta: 'अमांत', purnimanta: 'पूर्णिमांत', nowBtn: 'अभी', sunriseBtn: 'सूर्योदय',
    ends: 'समाप्ति', left: 'शेष', nityaYoga: 'नित्य योग', karanaMoon: 'करण · राशि',
    moon: 'चन्द्र', sun: 'सूर्य', shukla: 'शुक्ल पक्ष', krishna: 'कृष्ण पक्ष',
    uttarayana: 'उत्तरायण', dakshinayana: 'दक्षिणायन', adhika: 'अधिक ',
    tarabala: 'व्यक्तिगत ताराबल', chandrabala: 'व्यक्तिगत चन्द्रबल',
    brahma: 'ब्रह्म मुहूर्त', abhijit: 'अभिजित मुहूर्त', amrit: 'अमृत काल',
    yamagandam: 'यमगंड', gulika: 'गुलिक काल', durmuhurtam: 'दुर्मुहूर्त', varjyam: 'वर्ज्यम',
    auspicious: 'शुभ मुहूर्त', cautionary: 'अशुभ / त्याज्य काल',
    tara: 'तारा',
    fromProfile: 'जन्म प्रोफ़ाइल से',
    customLocation: 'कस्टम स्थान',
    resetToProfile: 'प्रोफ़ाइल पर रीसेट करें',
    calcTz: 'समय क्षेत्र',
    polarDayNotice: 'ध्रुवीय दिन: इस अक्षांश और तिथि पर सूर्यास्त नहीं होता। सूर्योदय/सूर्यास्त आधारित समय उपलब्ध नहीं हैं।',
    polarNightNotice: 'ध्रुवीय रात: इस अक्षांश और तिथि पर सूर्योदय नहीं होता। सूर्योदय/सूर्यास्त आधारित समय उपलब्ध नहीं हैं।',
    solarUnavailableNotice: 'इस तिथि और स्थान के लिए सूर्योदय/सूर्यास्त की गणना नहीं की जा सकी।',
    highLatNotice: 'उच्च अक्षांश (≥66°): ध्रुवीय वृत्त के पास लग्न गणना अस्थिर हो सकती है।',
    ghatiUnavailable: 'स्थानीय सूर्योदय के बिना उपलब्ध नहीं',
  },
  te: {
    date: 'తేదీ', refTime: 'సమయం', city: 'నగరం', changeCity: 'నగరం వెతకండి...',
    amanta: 'అమాంతం', purnimanta: 'పూర్ణిమాంతం', nowBtn: 'ఇప్పుడు', sunriseBtn: 'సూర్యోదయం',
    ends: 'వరకు', left: 'మిగిలింది', nityaYoga: 'నిత్య యోగం', karanaMoon: 'కరణం · రాశి',
    moon: 'చంద్ర', sun: 'సూర్య', shukla: 'శుక్ల పక్షం', krishna: 'కృష్ణ పక్షం',
    uttarayana: 'ఉత్తరాయణం', dakshinayana: 'దక్షిణాయనం', adhika: 'అధిక ',
    tarabala: 'వ్యక్తిగత తారాబలం', chandrabala: 'వ్యక్తిగత చంద్రబలం',
    brahma: 'బ్రహ్మ ముహూర్తం', abhijit: 'అభిజిత్ ముహూర్తం', amrit: 'అమృత కాలం',
    yamagandam: 'యమగండం', gulika: 'గుళిక కాలం', durmuhurtam: 'దుర్ముహూర్తం', varjyam: 'వర్జ్యం',
    auspicious: 'శుభ ముహూర్తాలు', cautionary: 'వర్జ్య / అశుభ కాలాలు',
    tara: 'తార',
    fromProfile: 'జన్మ ప్రొఫైల్ నుండి',
    customLocation: 'అనుకూల ప్రదేశం',
    resetToProfile: 'ప్రొఫైల్‌కు రీసెట్ చేయండి',
    calcTz: 'సమయ మండలం',
    polarDayNotice: 'ధ్రువ దినం: ఈ అక్షాంశం మరియు తేదీన సూర్యాస్తమయం ఉండదు. సూర్యోదయ/సూర్యాస్తమయ ఆధారిత సమయాలు అందుబాటులో లేవు.',
    polarNightNotice: 'ధ్రువ రాత్రి: ఈ అక్షాంశం మరియు తేదీన సూర్యోదయం ఉండదు. సూర్యోదయ/సూర్యాస్తమయ ఆధారిత సమయాలు అందుబాటులో లేవు.',
    solarUnavailableNotice: 'ఈ తేదీ మరియు ప్రదేశానికి సూర్యోదయం/సూర్యాస్తమయం గణించలేకపోయాము.',
    highLatNotice: 'అధిక అక్షాంశం (≥66°): ధ్రువ వలయాల వద్ద లగ్న గణన అస్థిరంగా ఉండవచ్చు.',
    ghatiUnavailable: 'స్థానిక సూర్యోదయం లేకుండా అందుబాటులో లేదు',
  },
} as const;

type SolarEventStatusLike = 'calculated' | 'polar_day' | 'polar_night' | 'unavailable';
type AscendantStatusLike = 'calculated' | 'high_latitude_unstable';

function parseFixedOffsetMinutes(timezone: string): number | null {
  const m = /^([+-])(\d{1,2}):?(\d{2})$/.exec(timezone.trim());
  if (!m) return null;
  const sign = m[1] === '-' ? -1 : 1;
  return sign * (parseInt(m[2], 10) * 60 + parseInt(m[3], 10));
}

function formatUtcOffsetLabel(mins: number): string {
  const sign = mins >= 0 ? '+' : '-';
  const abs = Math.abs(Math.round(mins));
  return `UTC${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
}

// Uses local Intl helper; can reuse julian.ts getDateTimeInTimeZone after merge
function getNowInTimeZone(timezone: string, utcDate: Date = new Date()): { dateStr: string; timeStr: string } {
  const fixedOffset = parseFixedOffsetMinutes(timezone);
  if (fixedOffset !== null) {
    const shifted = new Date(utcDate.getTime() + fixedOffset * 60000);
    const iso = shifted.toISOString();
    return {
      dateStr: iso.slice(0, 10),
      timeStr: iso.slice(11, 19),
    };
  }
  try {
    const dtf = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const parts = dtf.formatToParts(utcDate);
    const part = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
    const hh = part('hour') === '24' ? '00' : part('hour').padStart(2, '0');
    return {
      dateStr: `${part('year')}-${part('month').padStart(2, '0')}-${part('day').padStart(2, '0')}`,
      timeStr: `${hh}:${part('minute').padStart(2, '0')}:${part('second').padStart(2, '0')}`,
    };
  } catch {
    const iso = utcDate.toISOString();
    return {
      dateStr: iso.slice(0, 10),
      timeStr: iso.slice(11, 19),
    };
  }
}

function getDeviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    return '';
  }
}

function addMinutesToClockStr(clockStr: string, minutesToAdd: number): string | null {
  const m = /^(\d{1,2}):(\d{2})/.exec(clockStr.trim());
  if (!m) return null;
  const totalMin = (Number(m[1]) * 60 + Number(m[2]) + minutesToAdd + 1440) % 1440;
  return `${String(Math.floor(totalMin / 60)).padStart(2, '0')}:${String(totalMin % 60).padStart(2, '0')}:00`;
}

function choghadiyaBadgeClass(nature: 'Best' | 'Good' | 'Neutral' | 'Avoid'): string {
  switch (nature) {
    case 'Best':
      return 'border-l-4 border-l-emerald-600 bg-emerald-500/8';
    case 'Good':
      return 'border-l-4 border-l-teal-500 bg-teal-500/8';
    case 'Neutral':
      return 'border-l-4 border-l-amber-500 bg-amber-500/8';
    case 'Avoid':
      return 'border-l-4 border-l-red-500 bg-red-500/8';
  }
}

export const PanchangPage: React.FC<PanchangPageProps> = ({
  activeChart,
  charts,
  preferences,
  onUpdatePref,
  onOpenGuide,
  initialSubTab,
  initialMuhurthamEvent,
  initialPrimaryId,
  initialSecondaryId,
  simpleMode = false,
  forcedSubTab,
}) => {
  const lang = preferences.language;
  const ui = P_UI[lang];
  const [subTab, setSubTab] = useState<PanchangTab>(forcedSubTab ?? initialSubTab ?? 'daily');
  const [placeSource, setPlaceSource] = useState<'profile' | 'custom'>('profile');
  const [place, setPlace] = useState<{ name: string; lat: number; lon: number; tz: string }>(() => ({
    name: activeChart.birth.placeName,
    lat: activeChart.birth.latitude,
    lon: activeChart.birth.longitude,
    tz: activeChart.birth.timezone,
  }));
  const [initialPlaceNow] = useState(() => getNowInTimeZone(activeChart.birth.timezone));
  const [dateStr, setDateStr] = useState(() => initialPlaceNow.dateStr);
  const [timeStr, setTimeStr] = useState(() => initialPlaceNow.timeStr);
  const [query, setQuery] = useState('');
  const deviceTz = useMemo(() => getDeviceTimeZone(), []);

  // Monthly state
  const [monthYear, setMonthYear] = useState(() => ({
    year: Number(initialPlaceNow.dateStr.slice(0, 4)),
    month: Number(initialPlaceNow.dateStr.slice(5, 7)),
  }));

  // Live clock for Ghati tab
  const [nowTick, setNowTick] = useState(() => new Date());
  const [customClock, setCustomClock] = useState(() => initialPlaceNow.timeStr);

  useEffect(() => {
    if (placeSource !== 'profile') return;
    setPlace((prev) => {
      if (
        prev.name === activeChart.birth.placeName &&
        prev.lat === activeChart.birth.latitude &&
        prev.lon === activeChart.birth.longitude &&
        prev.tz === activeChart.birth.timezone
      ) {
        return prev;
      }
      return {
        name: activeChart.birth.placeName,
        lat: activeChart.birth.latitude,
        lon: activeChart.birth.longitude,
        tz: activeChart.birth.timezone,
      };
    });
  }, [
    placeSource,
    activeChart.birth.id,
    activeChart.birth.placeName,
    activeChart.birth.latitude,
    activeChart.birth.longitude,
    activeChart.birth.timezone,
  ]);

  useEffect(() => {
    if (forcedSubTab) setSubTab(forcedSubTab);
    else if (initialSubTab) setSubTab(initialSubTab);
  }, [forcedSubTab, initialSubTab]);

  useEffect(() => {
    if (subTab !== 'ghati') return;
    const id = setInterval(() => setNowTick(new Date()), 1000);
    return () => clearInterval(id);
  }, [subTab]);

  const daily = useMemo(() => {
    return calculateHoroscope(
      {
        id: 'daily_panchang',
        name: 'Daily Panchang',
        date: dateStr,
        time: timeStr,
        timezone: place.tz,
        placeName: place.name,
        latitude: place.lat,
        longitude: place.lon,
        createdAt: '',
        updatedAt: '',
      },
      preferences,
    );
  }, [dateStr, timeStr, place, preferences]);

  const p = daily.panchang;
  const solarStatus: SolarEventStatusLike =
    (p as { solarStatus?: SolarEventStatusLike }).solarStatus ?? 'calculated';
  const ascendantStatus: AscendantStatusLike =
    (daily as { ascendantStatus?: AscendantStatusLike }).ascendantStatus ?? 'calculated';
  const hasSunriseTime = Boolean(p.sunriseUTC) && solarStatus === 'calculated';
  const sunriseJumpTime = hasSunriseTime ? addMinutesToClockStr(p.sunriseLocal, 2) : null;
  const tzDiffersFromDevice = Boolean(deviceTz) && deviceTz !== place.tz;

  const tarabala = computeTarabala(activeChart.planets.Moon.nakshatraIndex, p.nakshatraIndex);
  const chandrabala = computeChandrabala(activeChart.moonSign, p.moonSign, lang);

  const choghadiya = useMemo(() => computeChoghadiya(daily), [daily]);
  const horas = useMemo(() => computeHoraTable(daily), [daily]);

  const monthlyDays = useMemo(() => {
    if (subTab !== 'monthly') return [];
    return computeMonthlyPanchang(monthYear.year, monthYear.month, place.lat, place.lon, place.tz, preferences);
  }, [subTab, monthYear.year, monthYear.month, place.lat, place.lon, place.tz, preferences]);

  const monthFestivals = useMemo(
    () => monthlyDays.filter((d) => d.festivals.length > 0),
    [monthlyDays],
  );

  const liveGhati = useMemo(
    () => (p.sunriseUTC ? computeGhatiTime(nowTick, p.sunriseUTC) : null),
    [nowTick, p.sunriseUTC],
  );

  const customGhati = useMemo(() => {
    if (!p.sunriseUTC) return null;
    const [hh = 0, mm = 0, ss = 0] = customClock.split(':').map(Number);
    const localMs = Date.UTC(
      Number(dateStr.slice(0, 4)),
      Number(dateStr.slice(5, 7)) - 1,
      Number(dateStr.slice(8, 10)),
      hh,
      mm,
      ss,
    );
    const utcMs = localMs - daily.tzOffsetMinutes * 60000;
    return computeGhatiTime(new Date(utcMs), p.sunriseUTC);
  }, [customClock, dateStr, daily.tzOffsetMinutes, p.sunriseUTC]);

  const pickCity = (c: CityEntry) => {
    setPlaceSource('custom');
    setPlace({ name: formatCityDisplay(c), lat: c.lat, lon: c.lon, tz: c.tz });
    setQuery('');
  };

  const resetPlaceToProfile = () => {
    setPlaceSource('profile');
    setPlace({
      name: activeChart.birth.placeName,
      lat: activeChart.birth.latitude,
      lon: activeChart.birth.longitude,
      tz: activeChart.birth.timezone,
    });
    setQuery('');
  };

  const shiftMonth = (delta: number) => {
    setMonthYear((prev) => {
      let m = prev.month + delta;
      let y = prev.year;
      if (m < 1) {
        m = 12;
        y -= 1;
      } else if (m > 12) {
        m = 1;
        y += 1;
      }
      return { year: y, month: m };
    });
  };

  const firstWeekday = monthlyDays.length > 0 ? monthlyDays[0].varaIndex : 0;

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}

      {/* Sub-tab bar (hidden when standalone Muhurtham tab forces its view) */}
      {!forcedSubTab && (
        <div className="flex flex-wrap gap-1.5">
          {(simpleMode
            ? (['daily', 'monthly', 'choghadiya'] as PanchangTab[])
            : (['daily', 'monthly', 'muhurtham', 'choghadiya', 'hora', 'ghati'] as PanchangTab[])
          ).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                subTab === id ? 'bg-maroon text-amber-50 border-maroon' : 'surface-card border-theme hover:border-amber-500/60'
              }`}
            >
              {simpleMode && id === 'choghadiya'
                ? lang === 'te' ? 'శుభ ఘడియలు' : lang === 'hi' ? 'शुभ घंटे' : 'Good Hours'
                : TAB_LABELS[lang][id]}
            </button>
          ))}
        </div>
      )}

      {/* Shared Date, Time, City & Amanta/Purnimanta Controls — responsive & zero One-UI dial bugs */}
      <div className="surface-card rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 items-end text-xs">
        <div className="flex flex-col gap-1.5">
          <label className="font-semibold text-muted-theme inline-flex items-center gap-1.5 h-5">
            <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> {ui.date}
          </label>
          <DateSelectInput
            value={dateStr}
            onChange={setDateStr}
            language={lang}
            compact
            ariaLabelPrefix="Panchang date"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-1 h-5">
            <label className="font-semibold text-muted-theme inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> {ui.refTime}
            </label>
            <div className="flex items-center gap-2">
              {sunriseJumpTime && (
                <button
                  type="button"
                  onClick={() => setTimeStr(sunriseJumpTime)}
                  className="text-[11px] font-bold hover:underline cursor-pointer"
                  style={{ color: 'var(--saffron)' }}
                >
                  {ui.sunriseBtn}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const nowInZone = getNowInTimeZone(place.tz);
                  setDateStr(nowInZone.dateStr);
                  setTimeStr(nowInZone.timeStr);
                }}
                className="text-[11px] font-bold hover:underline cursor-pointer text-muted-theme"
              >
                {ui.nowBtn}
              </button>
            </div>
          </div>
          <TimeSelectInput
            value={timeStr}
            onChange={setTimeStr}
            showSeconds
            compact
            ariaLabelPrefix="Panchang time"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 h-5">
            <label className="font-semibold text-muted-theme inline-flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> {ui.city} ({place.name.split(',')[0]})
            </label>
            {placeSource === 'custom' && (
              <button
                type="button"
                onClick={resetPlaceToProfile}
                className="inline-flex items-center gap-1 text-[10.5px] font-bold hover:underline cursor-pointer whitespace-nowrap"
                style={{ color: 'var(--saffron)' }}
              >
                <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
                {ui.resetToProfile}
              </button>
            )}
          </div>
          <CitySearchInput
            value={query}
            onChangeValue={setQuery}
            onSelectCity={pickCity}
            language={lang}
            placeholder={ui.changeCity}
            inputClassName="w-full h-10 px-3 rounded-lg border border-theme surface-card text-xs"
            limit={10}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="h-5 font-semibold text-muted-theme hidden md:inline-flex items-center">
            {t(lang, 'masaSystemLabel')}
          </span>
          <div className="flex gap-1.5 h-10">
            {(['amanta', 'purnimanta'] as const).map((ms) => (
              <button
                key={ms}
                type="button"
                onClick={() => onUpdatePref({ masaSystem: ms })}
                aria-pressed={preferences.masaSystem === ms}
                className={`flex-1 h-10 px-2 rounded-lg border font-bold cursor-pointer whitespace-nowrap text-[11.5px] ${
                  preferences.masaSystem === ms ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
                }`}
              >
                {ms === 'amanta' ? ui.amanta : ui.purnimanta}
              </button>
            ))}
          </div>
        </div>
        {/* Location source & calculated timezone status strip */}
        <div className="md:col-span-2 xl:col-span-4 pt-2 border-t border-theme flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2 py-0.5 rounded-full font-semibold border ${
                placeSource === 'custom'
                  ? 'border-amber-500/50 bg-amber-500/10 text-amber-800 dark:text-amber-200'
                  : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
              }`}
            >
              {placeSource === 'custom' ? ui.customLocation : ui.fromProfile}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full surface-muted border border-theme font-mono font-semibold">
              <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
              {ui.calcTz}: {place.tz} ({formatUtcOffsetLabel(daily.tzOffsetMinutes)})
            </span>
          </div>
          {tzDiffersFromDevice && (
            <span className="text-muted-theme">
              {lang === 'te'
                ? `మీ పరికర సమయ మండలం ${deviceTz}; గణనలు ${place.tz} ప్రకారం చూపబడుతున్నాయి.`
                : lang === 'hi'
                  ? `आपके डिवाइस का समय क्षेत्र ${deviceTz} है; गणनाएँ ${place.tz} के अनुसार दिखाई जा रही हैं।`
                  : `Device timezone is ${deviceTz}; times shown in ${place.tz}.`}
            </span>
          )}
        </div>
      </div>

      {/* Polar / High-latitude Calculation Notice */}
      {(solarStatus !== 'calculated' || ascendantStatus === 'high_latitude_unstable') && (
        <div className="rounded-xl px-3.5 py-2.5 border border-amber-600/50 bg-amber-500/15 text-xs flex items-start gap-2 text-amber-950 dark:text-amber-100">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
          <div className="space-y-0.5">
            {solarStatus === 'polar_day' && <div>{ui.polarDayNotice}</div>}
            {solarStatus === 'polar_night' && <div>{ui.polarNightNotice}</div>}
            {solarStatus === 'unavailable' && <div>{ui.solarUnavailableNotice}</div>}
            {ascendantStatus === 'high_latitude_unstable' && <div>{ui.highLatNotice}</div>}
          </div>
        </div>
      )}

      {/* Clear Pre-Sunrise Explanation Pill (prevents confusion when Vedic Vara = previous night!) */}
      {subTab === 'daily' && hasSunriseTime && p.isBeforeSunrise && (
        <div className="rounded-xl px-3.5 py-2.5 border border-amber-600/40 bg-amber-500/10 text-xs flex flex-wrap items-center justify-between gap-2 text-amber-950 dark:text-amber-100">
          <span>
            {lang === 'te'
              ? `సూర్యోదయం (${p.sunriseLocal}) కు ముందు సమయం — క్యాలెండర్ ${VARA_NAMES.te[p.civilVaraIndex]}, వైదిక వారం ${VARA_NAMES.te[p.varaIndex]} రాత్రి.`
              : lang === 'hi'
                ? `सूर्योदय (${p.sunriseLocal}) से पूर्व का समय — अंग्रेज़ी दिन ${VARA_NAMES.hi[p.civilVaraIndex]}, वैदिक वार ${VARA_NAMES.hi[p.varaIndex]} रात्रि।`
                : `Selected time is before local sunrise (${p.sunriseLocal}) — civil day is ${VARA_NAMES.en[p.civilVaraIndex]}, while Vedic weekday is still ${VARA_NAMES.en[p.varaIndex]} night.`}
          </span>
          {sunriseJumpTime && (
            <button
              type="button"
              onClick={() => setTimeStr(sunriseJumpTime)}
              className="px-2.5 py-1 rounded-lg bg-maroon text-amber-50 font-semibold text-[11px] whitespace-nowrap cursor-pointer"
            >
              {ui.sunriseBtn} ({p.sunriseLocal}) →
            </button>
          )}
        </div>
      )}

      {/* DAILY TAB */}
      {subTab === 'daily' && (
        <>
          <div className="surface-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-display text-xl font-bold flex items-center gap-2" style={{ color: 'var(--saffron)' }}>
                <Sun className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  {p.samvatsaraName} · {p.isAdhikaMasa ? ui.adhika : ''}{MASA_NAMES[lang][p.masaIndex]}
                </span>
              </div>
              <div className="text-xs text-muted-theme mt-1">
                {p.paksha === 'Shukla' ? ui.shukla : ui.krishna} ·{' '}
                {p.ayana === 'Uttarayana' ? ui.uttarayana : ui.dakshinayana} ·{' '}
                {p.masaSystem === 'amanta' ? ui.amanta : ui.purnimanta} ·{' '}
                <strong className="text-[var(--text-main)]">{VARA_NAMES[lang][p.varaIndex]}</strong>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold tabular-nums">
              <span className="inline-flex items-center gap-1.5"><Sunrise className="w-4 h-4 text-amber-700 dark:text-amber-400" aria-hidden="true" /> {p.sunriseLocal}</span>
              <span className="inline-flex items-center gap-1.5"><Sunset className="w-4 h-4 text-orange-700 dark:text-orange-400" aria-hidden="true" /> {p.sunsetLocal}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="surface-card rounded-2xl p-4 space-y-1">
              <div className="text-[11px] uppercase font-bold text-muted-theme tracking-wide">{t(lang, 'tithi')}</div>
              <div className="text-sm font-bold">{TITHI_NAMES[lang][p.tithiIndex]}</div>
              <div className="text-xs text-muted-theme tabular-nums">
                {p.tithiEndLocal ? `${ui.ends} ${p.tithiEndLocal}` : `${p.tithiPercentLeft}% ${ui.left}`} · {planetLabel(lang, p.tithiLord)}
              </div>
            </div>
            <div className="surface-card rounded-2xl p-4 space-y-1">
              <div className="text-[11px] uppercase font-bold text-muted-theme tracking-wide">{t(lang, 'nakshatra')}</div>
              <div className="text-sm font-bold">{nakshatraLabel(lang, p.nakshatraIndex)} (P{p.nakshatraPada})</div>
              <div className="text-xs text-muted-theme tabular-nums">
                {p.nakshatraEndLocal ? `${ui.ends} ${p.nakshatraEndLocal}` : `${p.nakshatraPercentLeft}% ${ui.left}`} · {planetLabel(lang, p.nakshatraLord)}
              </div>
            </div>
            <div className="surface-card rounded-2xl p-4 space-y-1">
              <div className="text-[11px] uppercase font-bold text-muted-theme tracking-wide">{ui.nityaYoga}</div>
              <div className="text-sm font-bold">{NITYA_YOGA_NAMES[lang][p.yogaIndex]}</div>
              <div className="text-xs text-muted-theme tabular-nums">
                {p.yogaEndLocal ? `${ui.ends} ${p.yogaEndLocal}` : `${p.yogaPercentLeft}% ${ui.left}`}
              </div>
            </div>
            <div className="surface-card rounded-2xl p-4 space-y-1">
              <div className="text-[11px] uppercase font-bold text-muted-theme tracking-wide">{ui.karanaMoon}</div>
              <div className="text-sm font-bold">
                {lang === 'en' ? p.karanaName : (KARANA_LABELS[p.karanaName]?.[lang] ?? p.karanaName)}
              </div>
              <div className="text-xs text-muted-theme">
                {ui.moon}: {signLabel(lang, p.moonSign)} · {ui.sun}: {signLabel(lang, p.sunSign)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className={`surface-card rounded-2xl p-4 border-l-4 ${tarabala.favorable ? 'border-l-emerald-700' : 'border-l-amber-600'}`}>
              <div className="text-[11px] uppercase font-bold text-muted-theme tracking-wide">
                {ui.tarabala} ({activeChart.birth.name})
              </div>
              <div className="text-sm font-bold mt-0.5">
                {tarabala.name} {ui.tara} (#{tarabala.taraIndex})
              </div>
              <div className="text-xs text-muted-theme mt-0.5">{tarabala.meaning[lang]}</div>
            </div>
            <div className={`surface-card rounded-2xl p-4 border-l-4 ${chandrabala.favorable ? 'border-l-emerald-700' : 'border-l-amber-600'}`}>
              <div className="text-[11px] uppercase font-bold text-muted-theme tracking-wide">
                {ui.chandrabala} ({activeChart.birth.name})
              </div>
              <div className="text-sm font-bold mt-0.5">{chandrabala.label}</div>
              <div className="text-xs text-muted-theme mt-0.5">
                {signLabel(lang, activeChart.moonSign)} → {signLabel(lang, p.moonSign)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="surface-card rounded-2xl p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-400">
                {ui.auspicious}
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="surface-muted rounded-xl px-3.5 py-2.5 flex justify-between items-center">
                  <span className="font-medium">{ui.brahma}</span>
                  <strong className="font-mono tabular-nums">{p.brahmaMuhurta[0]} – {p.brahmaMuhurta[1]}</strong>
                </div>
                <div className="surface-muted rounded-xl px-3.5 py-2.5 flex justify-between items-center">
                  <span className="font-medium">{ui.abhijit}</span>
                  <strong className="font-mono tabular-nums">{p.abhijitMuhurta[0]} – {p.abhijitMuhurta[1]}</strong>
                </div>
                <div className="surface-muted rounded-xl px-3.5 py-2.5 flex justify-between items-center">
                  <span className="font-medium">{ui.amrit}</span>
                  <strong className="font-mono tabular-nums">{p.amritKalam[0]} – {p.amritKalam[1]}</strong>
                </div>
              </div>
            </div>

            <div className="surface-card rounded-2xl p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wide text-red-800 dark:text-red-400">
                {ui.cautionary}
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="surface-muted rounded-xl px-3.5 py-2.5 flex justify-between items-center">
                  <span className="font-medium">{t(lang, 'rahuKaal')}</span>
                  <strong className="font-mono tabular-nums">{p.rahuKaal[0]} – {p.rahuKaal[1]}</strong>
                </div>
                <div className="surface-muted rounded-xl px-3.5 py-2.5 flex justify-between items-center">
                  <span className="font-medium">{ui.yamagandam}</span>
                  <strong className="font-mono tabular-nums">{p.yamaganda[0]} – {p.yamaganda[1]}</strong>
                </div>
                <div className="surface-muted rounded-xl px-3.5 py-2.5 flex justify-between items-center">
                  <span className="font-medium">{ui.gulika}</span>
                  <strong className="font-mono tabular-nums">{p.gulikaKaal[0]} – {p.gulikaKaal[1]}</strong>
                </div>
                <div className="surface-muted rounded-xl px-3.5 py-2.5 flex justify-between items-center">
                  <span className="font-medium">{ui.durmuhurtam}</span>
                  <strong className="font-mono tabular-nums">{p.durmuhurtam.map(([a, b]) => `${a}–${b}`).join(', ')}</strong>
                </div>
                <div className="surface-muted rounded-xl px-3.5 py-2.5 flex justify-between items-center">
                  <span className="font-medium">{ui.varjyam}</span>
                  <strong className="font-mono tabular-nums">{p.varjyam[0]} – {p.varjyam[1]}</strong>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* MONTHLY & FESTIVALS TAB */}
      {subTab === 'monthly' && (
        <div className="space-y-4">
          <div className="surface-card rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-black text-base" style={{ color: 'var(--saffron)' }}>
                <CalendarDays className="w-5 h-5" />
                <span>{MONTH_NAMES[monthYear.month - 1]} {monthYear.year}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  className="p-1.5 rounded-lg surface-muted border border-theme cursor-pointer"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nowInZone = getNowInTimeZone(place.tz);
                    setMonthYear({
                      year: Number(nowInZone.dateStr.slice(0, 4)),
                      month: Number(nowInZone.dateStr.slice(5, 7)),
                    });
                  }}
                  className="px-2.5 py-1 rounded-lg surface-muted border border-theme text-xs font-semibold cursor-pointer"
                >
                  {t(lang, 'today')}
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  className="p-1.5 rounded-lg surface-muted border border-theme cursor-pointer"
                  aria-label="Next month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[540px]">
                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase text-muted-theme mb-1">
                  {WEEKDAYS_SHORT.map((w) => (
                    <div key={w} className="py-1">{w}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: firstWeekday }).map((_, i) => (
                    <div key={`pad_${i}`} className="min-h-[68px] rounded-xl bg-transparent" />
                  ))}
                  {monthlyDays.map((d) => {
                    const isSelected = d.dateStr === dateStr;
                    const hasFest = d.festivals.length > 0;
                    const isMajor = d.festivals.some(
                      (f) => !['Ekadashi', 'Pradosham', 'Purnima', 'Amavasya'].includes(f),
                    );
                    return (
                      <button
                        key={d.dateStr}
                        type="button"
                        onClick={() => {
                          setDateStr(d.dateStr);
                          setSubTab('daily');
                        }}
                        className={`min-h-[68px] rounded-xl p-1.5 text-left border flex flex-col justify-between transition cursor-pointer ${
                          isSelected
                            ? 'bg-maroon/10 border-maroon'
                            : isMajor
                              ? 'border-amber-500/60 bg-amber-500/10 hover:border-amber-500'
                              : hasFest
                                ? 'border-emerald-500/40 bg-emerald-500/5 hover:border-emerald-500'
                                : 'surface-muted border-theme hover:border-amber-500/50'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="text-xs font-black">{d.day}</span>
                          {d.isSankranti && (
                            <span className="text-[8px] px-1 rounded bg-orange-500 text-white font-bold">S</span>
                          )}
                        </div>
                        <div className="text-[9px] text-muted-theme leading-tight truncate">{d.tithiShort}</div>
                        {hasFest && (
                          <div className="text-[8.5px] font-bold leading-tight truncate" style={{ color: 'var(--saffron)' }}>
                            {d.festivals[0]}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="text-[11px] text-muted-theme">
              Tap any day cell to open its full Daily Panchang, Rahu Kaal, Durmuhurtam & Varjyam.
            </div>
          </div>

          {/* Festival & Observance List */}
          <div className="surface-card rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase" style={{ color: 'var(--saffron)' }}>
              <Sparkles className="w-4 h-4" />
              Festivals, Vrats & Sankrantis ({monthFestivals.length})
            </div>
            {monthFestivals.length === 0 ? (
              <div className="text-xs text-muted-theme py-3">No major festivals or vrats detected in this month.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                {monthFestivals.map((d) => (
                  <button
                    key={d.dateStr}
                    type="button"
                    onClick={() => {
                      setDateStr(d.dateStr);
                      setSubTab('daily');
                    }}
                    className="surface-muted rounded-xl p-2.5 text-left border border-theme hover:border-amber-500/60 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[11px]">{d.dateStr}</span>
                      <span className="text-[10px] text-muted-theme">{WEEKDAYS_SHORT[d.varaIndex]}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {d.festivals.map((f) => (
                        <span
                          key={f}
                          className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-200"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MUHURTHAM (TELUGU AP/TS) TAB */}
      {subTab === 'muhurtham' && (
        <MuhurthamPanel
          activeChart={activeChart}
          charts={charts}
          preferences={preferences}
          place={place}
          startDateStr={dateStr}
          initialEvent={initialMuhurthamEvent}
          initialPrimaryId={initialPrimaryId}
          initialSecondaryId={initialSecondaryId}
        />
      )}

      {/* CHOGHADIYA TAB */}
      {subTab === 'choghadiya' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="surface-card rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
                <Sunrise className="w-4 h-4" /> Day Choghadiya (8 Slots)
              </div>
              <span className="text-[11px] text-muted-theme">{p.sunriseLocal} → {p.sunsetLocal}</span>
            </div>
            <div className="space-y-1.5 text-xs">
              {choghadiya.day.map((slot, i) => (
                <div key={i} className={`rounded-xl px-3 py-2 flex items-center justify-between ${choghadiyaBadgeClass(slot.nature)}`}>
                  <div>
                    <div className="font-bold">
                      {slot.name}{' '}
                      <span className="text-[10px] font-normal text-muted-theme">({planetLabel(lang, slot.lord)})</span>
                    </div>
                    <div className="text-[10px] text-muted-theme">{slot.nature}</div>
                  </div>
                  <span className="font-mono font-bold">{slot.start} – {slot.end}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
                <Sunset className="w-4 h-4" /> Night Choghadiya (8 Slots)
              </div>
              <span className="text-[11px] text-muted-theme">Post-Sunset</span>
            </div>
            <div className="space-y-1.5 text-xs">
              {choghadiya.night.map((slot, i) => (
                <div key={i} className={`rounded-xl px-3 py-2 flex items-center justify-between ${choghadiyaBadgeClass(slot.nature)}`}>
                  <div>
                    <div className="font-bold">
                      {slot.name}{' '}
                      <span className="text-[10px] font-normal text-muted-theme">({planetLabel(lang, slot.lord)})</span>
                    </div>
                    <div className="text-[10px] text-muted-theme">{slot.nature}</div>
                  </div>
                  <span className="font-mono font-bold">{slot.start} – {slot.end}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* HORA (24) TAB */}
      {subTab === 'hora' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(['Day', 'Night'] as const).map((period) => (
            <div key={period} className="surface-card rounded-2xl p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
                {period === 'Day' ? <Sunrise className="w-4 h-4" /> : <Sunset className="w-4 h-4" />}
                {period} Horas (Unequal · Sunrise–Sunset)
              </div>
              <div className="space-y-1.5 text-xs">
                {horas
                  .filter((h) => h.period === period)
                  .map((h) => (
                    <div key={h.index} className="surface-muted rounded-xl px-3 py-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 text-[10px] font-mono text-muted-theme">#{h.index}</span>
                        <strong className="font-bold">{planetLabel(lang, h.lord)}</strong>
                      </div>
                      <span className="font-mono font-semibold">{h.start} – {h.end}</span>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* GHATI CLOCK TAB */}
      {subTab === 'ghati' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <div className="text-xs font-bold uppercase flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
              <Hourglass className="w-4 h-4" /> Live Hindu Ghati Clock
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono tracking-tight">
              {liveGhati ? liveGhati.formatted : '—'}
            </div>
            <div className="text-xs text-muted-theme">
              {liveGhati
                ? <>Relative to local Sunrise (<strong>{p.sunriseLocal}</strong>) · {place.name.split(',')[0]}</>
                : <>{ui.ghatiUnavailable} · {place.name.split(',')[0]}</>}
            </div>
            <div className="surface-muted rounded-xl p-3 text-[11px] text-muted-theme space-y-1">
              <div>• <strong>1 Day</strong> = 60 Ghatis (from sunrise to next sunrise)</div>
              <div>• <strong>1 Ghati</strong> = 24 minutes = 60 Vighatis (Pals)</div>
              <div>• <strong>1 Vighati</strong> = 24 seconds = 60 Vipals</div>
            </div>
          </div>

          <div className="surface-card rounded-2xl p-5 space-y-3">
            <div className="text-xs font-bold uppercase" style={{ color: 'var(--saffron)' }}>
              Clock Time → Ghati / Pal Converter
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-theme mb-1.5">
                Local Time on {dateStr}
              </label>
              <TimeSelectInput
                value={customClock}
                onChange={setCustomClock}
                showSeconds
                ariaLabelPrefix="Ghati converter time"
              />
            </div>
            <div className="surface-muted rounded-xl p-4 text-center">
              <div className="text-[10px] uppercase text-muted-theme font-bold">Converted Value</div>
              <div className="text-xl font-black font-mono mt-1" style={{ color: 'var(--saffron)' }}>
                {customGhati ? customGhati.formatted : '—'}
              </div>
              <div className="text-[11px] text-muted-theme mt-1">
                {customGhati
                  ? 'Ishtakala (Birth Ghati-Pal) format for classical records'
                  : ui.ghatiUnavailable}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
