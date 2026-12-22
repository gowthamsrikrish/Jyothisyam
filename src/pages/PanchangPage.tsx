import React, { useMemo, useState } from 'react';
import { AppPreferences, CityEntry, HoroscopeChart } from '../engine/types';
import { calculateHoroscope } from '../engine/horoscope';
import { formatCityDisplay, searchCities } from '../engine/atlas';
import { computeChandrabala, computeTarabala } from '../engine/nakshatraProfile';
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
import { Calendar, Clock, MapPin, Sun, Sunrise, Sunset } from 'lucide-react';

interface PanchangPageProps {
  activeChart: HoroscopeChart;
  preferences: AppPreferences;
  onUpdatePref: (patch: Partial<AppPreferences>) => void;
  onOpenGuide?: () => void;
}

export const PanchangPage: React.FC<PanchangPageProps> = ({
  activeChart,
  preferences,
  onUpdatePref,
  onOpenGuide,
}) => {
  const lang = preferences.language;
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

  const pickCity = (c: CityEntry) => {
    setPlace({ name: formatCityDisplay(c), lat: c.lat, lon: c.lon, tz: c.tz });
    setQuery('');
    setShowCities(false);
  };

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}

      {/* Date, Time, City & Amanta/Purnimanta Controls */}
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

      {/* Samvatsara & Masa Banner */}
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

      {/* 5 Limbs with Exact End Times */}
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

      {/* Personal Tarabala & Chandrabala */}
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

      {/* Auspicious & Inauspicious Telugu / Vedic Muhurta Timings */}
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
    </div>
  );
};
