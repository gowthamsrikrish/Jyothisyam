import React, { useEffect, useMemo, useState } from 'react';
import { AppPreferences, BirthData, CityEntry, HoroscopeChart } from '../engine/types';
import { calculateHoroscope } from '../engine/horoscope';
import { formatCityDisplay, searchCities } from '../engine/atlas';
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
  Calendar,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Hourglass,
  MapPin,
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
}) => {
  const lang = preferences.language;
  const [subTab, setSubTab] = useState<PanchangTab>(initialSubTab ?? 'daily');
  const [dateStr, setDateStr] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeStr, setTimeStr] = useState('06:30:00');
  const [place, setPlace] = useState<{ name: string; lat: number; lon: number; tz: string }>({
    name: activeChart.birth.placeName,
    lat: activeChart.birth.latitude,
    lon: activeChart.birth.longitude,
    tz: activeChart.birth.timezone,
  });
  const [query, setQuery] = useState('');
  const [showCities, setShowCities] = useState(false);

  // Monthly state
  const [monthYear, setMonthYear] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  });

  // Live clock for Ghati tab
  const [nowTick, setNowTick] = useState(() => new Date());
  const [customClock, setCustomClock] = useState(() => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  });

  useEffect(() => {
    if (initialSubTab) setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (subTab !== 'ghati') return;
    const id = setInterval(() => setNowTick(new Date()), 1000);
    return () => clearInterval(id);
  }, [subTab]);

  const suggestions = useMemo(() => searchCities(query, 8), [query]);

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
    () => computeGhatiTime(nowTick, p.sunriseUTC),
    [nowTick, p.sunriseUTC],
  );

  const customGhati = useMemo(() => {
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
    setPlace({ name: formatCityDisplay(c), lat: c.lat, lon: c.lon, tz: c.tz });
    setQuery('');
    setShowCities(false);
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

      {/* Sub-tab bar */}
      <div className="flex flex-wrap gap-1.5">
        {(['daily', 'monthly', 'muhurtham', 'choghadiya', 'hora', 'ghati'] as PanchangTab[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
              subTab === id ? 'bg-maroon text-amber-50 border-maroon' : 'surface-card border-theme hover:border-amber-500/60'
            }`}
          >
            {TAB_LABELS[lang][id]}
          </button>
        ))}
      </div>

      {/* Shared Date, Time, City & Amanta/Purnimanta Controls */}
      <div className="surface-card rounded-2xl p-3.5 grid grid-cols-1 md:grid-cols-4 gap-2.5 items-end text-xs">
        <div>
          <label className="block font-semibold text-muted-theme mb-1 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> Date
          </label>
          <input
            type="date"
            value={dateStr}
            onChange={(e) => setDateStr(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-theme surface-card"
          />
        </div>
        <div>
          <label className="block font-semibold text-muted-theme mb-1 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Ref Time
          </label>
          <input
            type="time"
            step="1"
            value={timeStr}
            onChange={(e) => setTimeStr(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-theme surface-card"
          />
        </div>
        <div className="relative">
          <label className="block font-semibold text-muted-theme mb-1 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" /> City ({place.name.split(',')[0]})
          </label>
          <input
            type="text"
            value={query}
            onFocus={() => setShowCities(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowCities(true);
            }}
            placeholder="Change city..."
            className="w-full px-2.5 py-1.5 rounded-lg border border-theme surface-card"
          />
          {showCities && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-1 surface-card border border-theme rounded-xl shadow-xl max-h-48 overflow-y-auto z-20">
              {suggestions.map((c, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => pickCity(c)}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-amber-500/10 border-b border-theme last:border-b-0 cursor-pointer"
                >
                  {formatCityDisplay(c)}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex gap-1">
          {(['amanta', 'purnimanta'] as const).map((ms) => (
            <button
              key={ms}
              type="button"
              onClick={() => onUpdatePref({ masaSystem: ms })}
              className={`flex-1 py-1.5 rounded-lg border font-bold cursor-pointer capitalize ${
                preferences.masaSystem === ms ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
              }`}
            >
              {ms === 'amanta' ? (lang === 'te' ? 'అమాంత' : 'Amanta') : (lang === 'hi' ? 'पूर्णिमांत' : 'Purnimanta')}
            </button>
          ))}
        </div>
      </div>

      {/* DAILY TAB */}
      {subTab === 'daily' && (
        <>
          <div className="surface-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-lg font-black flex items-center gap-2" style={{ color: 'var(--saffron)' }}>
                <Sun className="w-5 h-5" />
                <span>
                  {p.samvatsaraName} · {p.isAdhikaMasa ? 'Adhika ' : ''}{MASA_NAMES[lang][p.masaIndex]}
                </span>
              </div>
              <div className="text-xs text-muted-theme mt-0.5">
                {p.paksha} Paksha · {p.ayana} · {p.masaSystem.toUpperCase()} · {VARA_NAMES[lang][p.varaIndex]}
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="inline-flex items-center gap-1"><Sunrise className="w-4 h-4 text-amber-600" /> {p.sunriseLocal}</span>
              <span className="inline-flex items-center gap-1"><Sunset className="w-4 h-4 text-orange-600" /> {p.sunsetLocal}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="surface-card rounded-2xl p-3.5 space-y-1">
              <div className="text-[10px] uppercase font-bold text-muted-theme">{t(lang, 'tithi')}</div>
              <div className="text-sm font-bold">{TITHI_NAMES[lang][p.tithiIndex]}</div>
              <div className="text-[11px] text-muted-theme">
                {p.tithiEndLocal ? `Ends ${p.tithiEndLocal}` : `${p.tithiPercentLeft}% left`} · {planetLabel(lang, p.tithiLord)}
              </div>
            </div>
            <div className="surface-card rounded-2xl p-3.5 space-y-1">
              <div className="text-[10px] uppercase font-bold text-muted-theme">{t(lang, 'nakshatra')}</div>
              <div className="text-sm font-bold">{nakshatraLabel(lang, p.nakshatraIndex)} (P{p.nakshatraPada})</div>
              <div className="text-[11px] text-muted-theme">
                {p.nakshatraEndLocal ? `Ends ${p.nakshatraEndLocal}` : `${p.nakshatraPercentLeft}% left`} · {planetLabel(lang, p.nakshatraLord)}
              </div>
            </div>
            <div className="surface-card rounded-2xl p-3.5 space-y-1">
              <div className="text-[10px] uppercase font-bold text-muted-theme">Nitya Yoga</div>
              <div className="text-sm font-bold">{NITYA_YOGA_NAMES[lang][p.yogaIndex]}</div>
              <div className="text-[11px] text-muted-theme">
                {p.yogaEndLocal ? `Ends ${p.yogaEndLocal}` : `${p.yogaPercentLeft}% left`}
              </div>
            </div>
            <div className="surface-card rounded-2xl p-3.5 space-y-1">
              <div className="text-[10px] uppercase font-bold text-muted-theme">Karana · Moon Rashi</div>
              <div className="text-sm font-bold">{p.karanaName}</div>
              <div className="text-[11px] text-muted-theme">Moon: {signLabel(lang, p.moonSign)} · Sun: {signLabel(lang, p.sunSign)}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className={`surface-card rounded-2xl p-3.5 border-l-4 ${tarabala.favorable ? 'border-l-emerald-600' : 'border-l-amber-600'}`}>
              <div className="text-[10px] uppercase font-bold text-muted-theme">
                Personal Tarabala ({activeChart.birth.name})
              </div>
              <div className="text-sm font-bold mt-0.5">
                {tarabala.name} Tara (#{tarabala.taraIndex})
              </div>
              <div className="text-xs text-muted-theme">{tarabala.meaning[lang]}</div>
            </div>
            <div className={`surface-card rounded-2xl p-3.5 border-l-4 ${chandrabala.favorable ? 'border-l-emerald-600' : 'border-l-amber-600'}`}>
              <div className="text-[10px] uppercase font-bold text-muted-theme">
                Personal Chandrabala ({activeChart.birth.name})
              </div>
              <div className="text-sm font-bold mt-0.5">{chandrabala.label}</div>
              <div className="text-xs text-muted-theme">
                {signLabel(lang, activeChart.moonSign)} → {signLabel(lang, p.moonSign)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="surface-card rounded-2xl p-4 space-y-2">
              <div className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-400">
                {lang === 'hi' ? 'शुभ मुहूर्त' : lang === 'te' ? 'శుభ ముహూర్తాలు' : 'Auspicious Muhurtas'}
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="surface-muted rounded-xl px-3 py-2 flex justify-between">
                  <span>Brahma Muhurta</span>
                  <strong className="font-mono">{p.brahmaMuhurta[0]} – {p.brahmaMuhurta[1]}</strong>
                </div>
                <div className="surface-muted rounded-xl px-3 py-2 flex justify-between">
                  <span>Abhijit Muhurta</span>
                  <strong className="font-mono">{p.abhijitMuhurta[0]} – {p.abhijitMuhurta[1]}</strong>
                </div>
                <div className="surface-muted rounded-xl px-3 py-2 flex justify-between">
                  <span>Amrit Kalam</span>
                  <strong className="font-mono">{p.amritKalam[0]} – {p.amritKalam[1]}</strong>
                </div>
              </div>
            </div>

            <div className="surface-card rounded-2xl p-4 space-y-2">
              <div className="text-xs font-bold uppercase text-red-700 dark:text-red-400">
                {lang === 'hi' ? 'अशुभ / त्याज्य काल' : lang === 'te' ? 'వర్జ్య / అశుభ కాలాలు' : 'Cautionary Windows (Avoid New Starts)'}
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="surface-muted rounded-xl px-3 py-2 flex justify-between">
                  <span>{t(lang, 'rahuKaal')}</span>
                  <strong className="font-mono">{p.rahuKaal[0]} – {p.rahuKaal[1]}</strong>
                </div>
                <div className="surface-muted rounded-xl px-3 py-2 flex justify-between">
                  <span>Yamagandam</span>
                  <strong className="font-mono">{p.yamaganda[0]} – {p.yamaganda[1]}</strong>
                </div>
                <div className="surface-muted rounded-xl px-3 py-2 flex justify-between">
                  <span>Gulika Kaal</span>
                  <strong className="font-mono">{p.gulikaKaal[0]} – {p.gulikaKaal[1]}</strong>
                </div>
                <div className="surface-muted rounded-xl px-3 py-2 flex justify-between">
                  <span>Durmuhurtam</span>
                  <strong className="font-mono">{p.durmuhurtam.map(([a, b]) => `${a}–${b}`).join(', ')}</strong>
                </div>
                <div className="surface-muted rounded-xl px-3 py-2 flex justify-between">
                  <span>Varjyam</span>
                  <strong className="font-mono">{p.varjyam[0]} – {p.varjyam[1]}</strong>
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
                    const now = new Date();
                    setMonthYear({ year: now.getFullYear(), month: now.getMonth() + 1 });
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
              {liveGhati.formatted}
            </div>
            <div className="text-xs text-muted-theme">
              Relative to local Sunrise (<strong>{p.sunriseLocal}</strong>) · {place.name.split(',')[0]}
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
              <label className="block text-[11px] font-semibold text-muted-theme mb-1">
                Local Time on {dateStr}
              </label>
              <input
                type="time"
                step="1"
                value={customClock}
                onChange={(e) => setCustomClock(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-theme surface-card font-mono text-sm"
              />
            </div>
            <div className="surface-muted rounded-xl p-4 text-center">
              <div className="text-[10px] uppercase text-muted-theme font-bold">Converted Value</div>
              <div className="text-xl font-black font-mono mt-1" style={{ color: 'var(--saffron)' }}>
                {customGhati.formatted}
              </div>
              <div className="text-[11px] text-muted-theme mt-1">
                Ishtakala (Birth Ghati-Pal) format for classical records
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
