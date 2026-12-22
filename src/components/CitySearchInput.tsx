import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CityEntry, LanguageCode } from '../engine/types';
import {
  findNearestCity,
  formatCityDisplay,
  geocodeCityOnline,
  searchCities,
} from '../engine/atlas';
import { Globe, Loader2, LocateFixed, MapPin, Navigation } from 'lucide-react';

interface CitySearchInputProps {
  value: string;
  onChangeValue?: (val: string) => void;
  onSelectCity: (city: CityEntry) => void;
  language: LanguageCode;
  placeholder?: string;
  inputClassName?: string;
  showLeadingIcon?: boolean;
  limit?: number;
}

const NEARBY_FALLBACKS: CityEntry[] = [
  { n: 'Hyderabad', s: 'Telangana', c: 'India', lat: 17.385, lon: 78.4867, tz: 'Asia/Kolkata' },
  { n: 'Mahbubnagar', s: 'Telangana', c: 'India', lat: 16.7488, lon: 78.0035, tz: 'Asia/Kolkata' },
  { n: 'Warangal', s: 'Telangana', c: 'India', lat: 17.9689, lon: 79.5941, tz: 'Asia/Kolkata' },
  { n: 'Vijayawada', s: 'Andhra Pradesh', c: 'India', lat: 16.5062, lon: 80.648, tz: 'Asia/Kolkata' },
  { n: 'Tirupati', s: 'Andhra Pradesh', c: 'India', lat: 13.6288, lon: 79.4192, tz: 'Asia/Kolkata' },
  { n: 'Visakhapatnam', s: 'Andhra Pradesh', c: 'India', lat: 17.6868, lon: 83.2185, tz: 'Asia/Kolkata' },
];

export const CitySearchInput: React.FC<CitySearchInputProps> = ({
  value,
  onChangeValue,
  onSelectCity,
  language,
  placeholder,
  inputClassName = 'w-full h-10 px-3 rounded-lg border border-theme surface-card text-xs',
  showLeadingIcon = false,
  limit = 12,
}) => {
  const [open, setOpen] = useState(false);
  const [onlineResults, setOnlineResults] = useState<CityEntry[]>([]);
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [onlineError, setOnlineError] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const offlineMatches = useMemo(() => searchCities(value, limit), [value, limit]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleFindOnline = async () => {
    const q = value.trim();
    if (q.length < 2) return;
    setOnlineLoading(true);
    setOnlineError(null);
    try {
      const hits = await geocodeCityOnline(q);
      setOnlineResults(hits);
      if (hits.length === 0) {
        setOnlineError(
          language === 'te'
            ? 'ఆన్‌లైన్‌లో ఈ పేరుతో నగరం దొరకలేదు.'
            : language === 'hi'
              ? 'ऑनलाइन इस नाम का स्थान नहीं मिला।'
              : 'No online matches found — try adding state/country or pick a nearby hub below.',
        );
      }
    } catch {
      setOnlineError(
        language === 'te'
          ? 'ఇంటర్నెట్ అందుబాటులో లేదు — దగ్గరి నగరాన్ని ఎంచుకోండి.'
          : language === 'hi'
            ? 'ऑफ़लाइन हैं — कृपया निकटतम शहर चुनें।'
            : 'Offline / network unavailable — please pick a nearby city below.',
      );
    } finally {
      setOnlineLoading(false);
    }
  };

  const handleUseGps = () => {
    if (!('geolocation' in navigator)) {
      setOnlineError('GPS is not supported on this device/browser.');
      return;
    }
    setGpsLoading(true);
    setOnlineError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Math.round(pos.coords.latitude * 10000) / 10000;
        const lon = Math.round(pos.coords.longitude * 10000) / 10000;
        const { city, distanceKm } = findNearestCity(lat, lon);
        const picked: CityEntry = {
          n: distanceKm < 15 ? city.n : `GPS (${city.n})`,
          s: city.s,
          c: city.c,
          lat,
          lon,
          tz: city.tz,
        };
        setGpsLoading(false);
        setOpen(false);
        onSelectCity(picked);
      },
      () => {
        setGpsLoading(false);
        setOnlineError('Location permission denied or unavailable.');
      },
      { timeout: 8000 },
    );
  };

  const chooseNearbyKeepingName = (hub: CityEntry) => {
    const label = value.trim() ? `${value.trim()} (near ${hub.n})` : hub.n;
    setOpen(false);
    setOnlineResults([]);
    setOnlineError(null);
    onSelectCity({
      n: label,
      s: hub.s,
      c: hub.c,
      lat: hub.lat,
      lon: hub.lon,
      tz: hub.tz,
    });
  };

  const pick = (c: CityEntry) => {
    setOpen(false);
    setOnlineResults([]);
    setOnlineError(null);
    onSelectCity(c);
  };

  const trimmed = value.trim();

  return (
    <div ref={containerRef} className="relative">
      {showLeadingIcon && (
        <MapPin
          className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-theme pointer-events-none"
          aria-hidden="true"
        />
      )}
      <input
        type="text"
        value={value}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChangeValue?.(e.target.value);
          setOnlineResults([]);
          setOnlineError(null);
          setOpen(true);
        }}
        placeholder={placeholder}
        className={inputClassName}
        autoComplete="off"
      />

      {open && (
        <div className="absolute left-0 right-0 top-full mt-1 surface-card border border-theme rounded-xl shadow-2xl max-h-72 overflow-y-auto z-30">
          {/* Action bar: Online Lookup + GPS */}
          <div className="p-2 border-b border-theme surface-muted flex flex-wrap gap-1.5">
            {trimmed.length >= 2 && (
              <button
                type="button"
                onClick={handleFindOnline}
                disabled={onlineLoading}
                className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-lg bg-maroon text-amber-50 text-[11px] font-semibold cursor-pointer disabled:opacity-60"
              >
                {onlineLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {language === 'te' ? 'ఆన్‌లైన్‌లో వెతకండి' : language === 'hi' ? 'ऑनलाइन खोजें' : 'Find Online'}
              </button>
            )}
            <button
              type="button"
              onClick={handleUseGps}
              disabled={gpsLoading}
              className="inline-flex items-center justify-center gap-1 min-h-[32px] px-2.5 py-1 rounded-lg border border-theme surface-card text-[11px] font-semibold cursor-pointer disabled:opacity-60"
            >
              {gpsLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <LocateFixed className="w-3.5 h-3.5" style={{ color: 'var(--kumkum)' }} aria-hidden="true" />
              )}
              GPS
            </button>
          </div>

          {onlineError && (
            <div className="px-3 py-2 text-[11px] bg-amber-500/10 text-amber-900 dark:text-amber-200 border-b border-theme">
              {onlineError}
            </div>
          )}

          {/* Online matches (when user explicitly searched online) */}
          {onlineResults.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-theme surface-muted border-b border-theme">
                Online Matches (OpenStreetMap)
              </div>
              {onlineResults.map((c, idx) => (
                <button
                  key={`on_${idx}_${c.lat}`}
                  type="button"
                  onClick={() => pick(c)}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-amber-500/10 flex items-center justify-between gap-2 border-b border-theme cursor-pointer"
                >
                  <span className="font-semibold truncate">{formatCityDisplay(c)}</span>
                  <span className="text-[10px] text-muted-theme shrink-0 tabular-nums">
                    {c.lat.toFixed(2)}°, {c.lon.toFixed(2)}°
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Offline fuzzy matches */}
          {offlineMatches.length > 0 ? (
            <div>
              {onlineResults.length > 0 && (
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-theme surface-muted border-b border-theme">
                  Offline Atlas
                </div>
              )}
              {offlineMatches.map((c, idx) => (
                <button
                  key={`off_${c.n}_${c.s}_${idx}`}
                  type="button"
                  onClick={() => pick(c)}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-amber-500/10 flex items-center justify-between gap-2 border-b border-theme last:border-b-0 cursor-pointer"
                >
                  <span className="font-medium truncate">{formatCityDisplay(c)}</span>
                  <span className="text-[10px] text-muted-theme shrink-0 tabular-nums">
                    {c.lat.toFixed(2)}°, {c.lon.toFixed(2)}°
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="p-3 space-y-2 text-xs">
              <div className="text-muted-theme">
                {language === 'te'
                  ? `"${trimmed}" ఆఫ్‌లైన్ జాబితాలో లేదు. పైన "ఆన్‌లైన్‌లో వెతకండి" నొక్కండి లేదా దగ్గరి నగరాన్ని ఎంచుకోండి:`
                  : language === 'hi'
                    ? `"${trimmed}" ऑफ़लाइन सूची में नहीं है। ऑनलाइन खोजें या निकटतम शहर चुनें:`
                    : `"${trimmed}" isn’t in the offline atlas yet. Tap “Find Online” above, or use a nearby city while keeping your town name:`}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {NEARBY_FALLBACKS.map((hub) => (
                  <button
                    key={hub.n}
                    type="button"
                    onClick={() => chooseNearbyKeepingName(hub)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-theme surface-muted text-[11px] font-semibold hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    <Navigation className="w-3 h-3 opacity-75" aria-hidden="true" />
                    {hub.n}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
