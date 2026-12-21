import React, { useMemo, useRef, useState } from 'react';
import { BirthData, CityEntry, LanguageCode } from '../engine/types';
import { formatCityDisplay, searchCities } from '../engine/atlas';
import { parseJhdFile } from '../engine/jhdParser';
import { t } from '../i18n/labels';
import { MapPin, Upload, X } from 'lucide-react';

interface ChartModalProps {
  initial?: BirthData | null;
  language?: LanguageCode;
  onSave: (data: BirthData) => void;
  onClose: () => void;
}

export const ChartModal: React.FC<ChartModalProps> = ({ initial, language = 'en', onSave, onClose }) => {
  const [name, setName] = useState(initial?.name ?? '');
  const [gender, setGender] = useState<'M' | 'F' | 'O'>(initial?.gender ?? 'M');
  const [date, setDate] = useState(initial?.date ?? '1995-05-15');
  const [time, setTime] = useState(initial?.time ?? '08:30:00');
  const [placeQuery, setPlaceQuery] = useState(initial?.placeName ?? '');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [latitude, setLatitude] = useState(String(initial?.latitude ?? 17.385));
  const [longitude, setLongitude] = useState(String(initial?.longitude ?? 78.4867));
  const [timezone, setTimezone] = useState(initial?.timezone ?? 'Asia/Kolkata');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const suggestions = useMemo(() => searchCities(placeQuery, 10), [placeQuery]);

  const selectCity = (city: CityEntry) => {
    setPlaceQuery(formatCityDisplay(city));
    setLatitude(String(city.lat));
    setLongitude(String(city.lon));
    setTimezone(city.tz);
    setShowSuggestions(false);
  };

  const handleJhdImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseJhdFile(text, file.name);
      setName(parsed.name);
      setDate(parsed.date);
      setTime(parsed.time);
      setPlaceQuery(parsed.placeName);
      setLatitude(String(parsed.latitude));
      setLongitude(String(parsed.longitude));
      setTimezone(parsed.timezone);
      setNotes(parsed.notes || '');
      setError(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to parse .jhd file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);
    if (!name.trim()) return setError('Please enter a chart name.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return setError('Use date format YYYY-MM-DD.');
    if (Number.isNaN(lat) || lat < -66 || lat > 66) return setError('Latitude must be between −66° and +66°.');
    if (Number.isNaN(lon) || lon < -180 || lon > 180) return setError('Longitude must be between −180° and +180°.');

    const normalizedTime = time.length === 5 ? `${time}:00` : time;
    const now = new Date().toISOString();
    onSave({
      id: initial?.id ?? `chart_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      gender,
      date,
      time: normalizedTime,
      timezone: timezone.trim() || 'Asia/Kolkata',
      tzOffsetMinutes: undefined,
      placeName: placeQuery.trim() || `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
      latitude: lat,
      longitude: lon,
      notes: notes.trim(),
      events: initial?.events ?? [],
      createdAt: initial?.createdAt ?? now,
      updatedAt: now,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-4">
      <div className="surface-card w-full max-w-lg rounded-2xl shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-4 py-3 border-b border-theme sticky top-0 surface-card rounded-t-2xl z-10">
          <h2 className="text-base font-bold" style={{ color: 'var(--saffron)' }}>
            {initial ? t(language, 'editBirthChart') : t(language, 'newBirthChart')}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-theme hover:opacity-80 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{t(language, 'importJhd')}</span>
            </button>
            <input ref={fileRef} type="file" accept=".jhd,.txt" className="hidden" onChange={handleJhdImport} />
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:opacity-75 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3.5">
          {error && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-800 px-3 py-2 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2.5">
            <div className="col-span-2">
              <label className="block text-xs font-semibold mb-1 text-muted-theme">{t(language, 'fullName')}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Arjun Sharma"
                className="w-full px-3 py-2 rounded-xl border border-theme bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/40"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-muted-theme">{t(language, 'gender')}</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'M' | 'F' | 'O')}
                className="w-full px-2.5 py-2 rounded-xl border border-theme surface-card text-sm focus:outline-none"
              >
                <option value="M">{t(language, 'male')}</option>
                <option value="F">{t(language, 'female')}</option>
                <option value="O">{t(language, 'other')}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold mb-1 text-muted-theme">{t(language, 'birthDate')}</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-theme bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/40"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-muted-theme">{t(language, 'birthTime')}</label>
              <input
                type="time"
                step="1"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-theme bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/40"
                required
              />
            </div>
          </div>

          {/* Offline Atlas Search */}
          <div className="relative">
            <label className="block text-xs font-semibold mb-1 text-muted-theme">
              {t(language, 'birthPlace')} <span className="font-normal opacity-75">(2,796)</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3 top-2.5 text-muted-theme" />
              <input
                type="text"
                value={placeQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setPlaceQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Type city (e.g., Hyderabad, Tirupati, Varanasi, London)..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-theme bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/40"
              />
            </div>
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 mt-1 surface-card rounded-xl shadow-xl border border-theme max-h-48 overflow-y-auto z-20">
                {suggestions.map((c, idx) => (
                  <button
                    key={`${c.n}-${c.c}-${idx}`}
                    type="button"
                    onClick={() => selectCity(c)}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-amber-500/10 flex items-center justify-between gap-2 border-b border-theme last:border-b-0 cursor-pointer"
                  >
                    <span className="font-medium truncate">{formatCityDisplay(c)}</span>
                    <span className="text-[10px] text-muted-theme shrink-0">
                      {c.lat.toFixed(2)}°, {c.lon.toFixed(2)}° · {c.tz}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-muted-theme">{t(language, 'latitude')}</label>
              <input
                type="number"
                step="0.0001"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl border border-theme bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-muted-theme">{t(language, 'longitude')}</label>
              <input
                type="number"
                step="0.0001"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl border border-theme bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-muted-theme">{t(language, 'timezoneIana')}</label>
              <input
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                placeholder="Asia/Kolkata or +05:30"
                className="w-full px-2.5 py-1.5 rounded-xl border border-theme bg-transparent text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1 text-muted-theme">Notes (optional)</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Chart source, birth-time accuracy note, or observation..."
              className="w-full px-3 py-2 rounded-xl border border-theme bg-transparent text-xs focus:outline-none focus:ring-2 focus:ring-amber-600/40"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium border border-theme hover:opacity-80 cursor-pointer"
            >
              {t(language, 'cancel')}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold text-amber-50 bg-maroon hover:opacity-90 transition cursor-pointer"
            >
              {t(language, 'saveChart')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
